import Post from '../models/Post.js';
import Registration from '../models/Registration.js';
import { formatPost } from './postController.js';
import { getTodayIST } from '../utils/dateUtils.js';

// @desc    Register logged-in student for an activity post
// @route   POST /api/registrations/:postId
// @access  Private
export const registerForPost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);

    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    if (post.createdBy.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot register for your own activity.');
    }

    if (post.status !== 'open') {
      res.status(400);
      throw new Error('Registrations are closed for this activity.');
    }

    const today = getTodayIST();
    if (post.registrationDeadline && today > post.registrationDeadline) {
      res.status(400);
      throw new Error('The registration deadline for this activity has passed.');
    }

    const existing = await Registration.findOne({
      user: req.user._id,
      post: postId,
      status: 'registered',
    });

    if (existing) {
      res.status(400);
      throw new Error('You are already registered for this activity.');
    }

    const currentCount = await Registration.countDocuments({
      post: postId,
      status: 'registered',
    });

    if (currentCount >= post.requiredParticipants) {
      res.status(400);
      throw new Error('This activity has already reached its participant limit.');
    }

    const registration = await Registration.create({
      user: req.user._id,
      post: postId,
      status: 'registered',
    });

    // Guard against concurrent registrations exceeding capacity
    const orderedRegs = await Registration.find({
      post: postId,
      status: 'registered',
    })
      .select('_id')
      .sort({ createdAt: 1, _id: 1 });

    const regIndex = orderedRegs.findIndex(
      (r) => r._id.toString() === registration._id.toString()
    );
    if (regIndex === -1 || regIndex >= post.requiredParticipants) {
      await registration.deleteOne();
      res.status(400);
      throw new Error('This activity just reached its participant limit.');
    }

    const updatedCount = Math.min(orderedRegs.length, post.requiredParticipants);

    res.status(201).json({
      success: true,
      message: 'Successfully joined the activity.',
      registration,
      registrationCount: updatedCount,
      availableSlots: Math.max(0, post.requiredParticipants - updatedCount),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel registration for an activity post
// @route   DELETE /api/registrations/:postId
// @access  Private
export const cancelRegistration = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const deleted = await Registration.findOneAndDelete({
      user: req.user._id,
      post: postId,
    });

    if (!deleted) {
      res.status(404);
      throw new Error('You are not registered for this activity.');
    }

    const updatedCount = await Registration.countDocuments({
      post: postId,
      status: 'registered',
    });

    res.status(200).json({
      success: true,
      message: 'Registration cancelled.',
      registrationCount: updatedCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all activities joined by the logged-in student
// @route   GET /api/registrations/my
// @access  Private
export const getMyRegistrations = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [totalCount, myRegs] = await Promise.all([
      Registration.countDocuments({ user: req.user._id, status: 'registered' }),
      Registration.find({
        user: req.user._id,
        status: 'registered',
      })
        .populate({
          path: 'post',
          populate: { path: 'createdBy', select: 'name course hostel profileImage' },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const validPosts = myRegs.map((r) => r.post).filter(Boolean);
    const postIds = validPosts.map((p) => p._id);

    const allRegs = await Registration.find({
      post: { $in: postIds },
      status: 'registered',
    })
      .populate('user', 'name course hostel profileImage')
      .lean();

    const grouped = new Map();
    for (const reg of allRegs) {
      const key = reg.post.toString();
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(reg);
    }

    const posts = validPosts.map((post) =>
      formatPost(post, grouped.get(post._id.toString()) || [])
    );

    res.status(200).json({
      success: true,
      count: posts.length,
      totalCount,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get participants for a specific post
// @route   GET /api/registrations/:postId
// @access  Private
export const getPostRegistrations = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    const registrations = await Registration.find({
      post: postId,
      status: 'registered',
    })
      .populate('user', 'name email course hostel profileImage')
      .sort({ createdAt: 1 });

    const isCreator = post.createdBy.toString() === req.user._id.toString();
    const participants = registrations.map((reg) => ({
      id: reg.user._id.toString(),
      name: reg.user.name,
      ...(isCreator ? { email: reg.user.email } : {}),
      course: reg.user.course,
      hostel: reg.user.hostel,
      avatar: reg.user.profileImage,
      registeredAt: reg.createdAt,
    }));

    res.status(200).json({
      success: true,
      registrationCount: participants.length,
      availableSlots: Math.max(0, post.requiredParticipants - participants.length),
      participants,
    });
  } catch (error) {
    next(error);
  }
};
