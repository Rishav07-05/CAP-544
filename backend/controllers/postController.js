import Post, { POST_CATEGORIES } from '../models/Post.js';
import Registration from '../models/Registration.js';
import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function formatPost(postDoc, registrations = []) {
  const isPopulatedCreator =
    postDoc.createdBy &&
    typeof postDoc.createdBy === 'object' &&
    postDoc.createdBy._id;
  const creator = isPopulatedCreator ? postDoc.createdBy : {};

  const participants = registrations.map((reg) => {
    const isPopulatedUser = reg.user && typeof reg.user === 'object' && reg.user._id;
    const u = isPopulatedUser ? reg.user : {};
    return {
      id: u._id ? u._id.toString() : reg.user?.toString() || '',
      name: u.name || 'Student',
      course: u.course || '',
      hostel: u.hostel || '',
      avatar: u.profileImage || '',
      registeredAt: reg.createdAt,
    };
  });

  const requiredParticipants = Number(postDoc.requiredParticipants) || 0;
  const registrationCount = participants.length;
  const availableSlots = Math.max(0, requiredParticipants - registrationCount);

  return {
    id: postDoc._id.toString(),
    _id: postDoc._id.toString(),
    title: postDoc.title || '',
    description: postDoc.description || '',
    category: postDoc.category || 'Other',
    image: postDoc.image || '',
    date: postDoc.date || '',
    time: postDoc.time || '',
    location: postDoc.location || '',
    hostel: postDoc.hostel || postDoc.location || '',
    requiredParticipants,
    registrationDeadline: postDoc.registrationDeadline || '',
    deadline: postDoc.registrationDeadline || '',
    status: postDoc.status || 'open',
    createdAt: postDoc.createdAt,
    creator: {
      id: creator._id ? creator._id.toString() : postDoc.createdBy?.toString() || '',
      name: creator.name || 'LPU Student',
      course: creator.course || '',
      hostel: creator.hostel || '',
      avatar: creator.profileImage || '',
    },
    registrationCount,
    availableSlots,
    participants,
  };
}

async function attachRegistrationsToPosts(posts) {
  if (!posts.length) return [];

  const postIds = posts.map((p) => p._id);
  const registrations = await Registration.find({
    post: { $in: postIds },
    status: 'registered',
  })
    .populate('user', 'name course hostel profileImage')
    .sort({ createdAt: 1 });

  const grouped = new Map();
  for (const reg of registrations) {
    const key = reg.post.toString();
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(reg);
  }

  return posts.map((post) => formatPost(post, grouped.get(post._id.toString()) || []));
}

// @desc    Get public landing page stats and featured activities
// @route   GET /api/posts/public/landing
// @access  Public
export const getPublicLandingData = async (req, res, next) => {
  try {
    const validPostFilter = {
      status: 'open',
      title: { $exists: true, $ne: '' },
    };
    const [postsCount, studentsCount, registrationsCount, recentPosts] =
      await Promise.all([
        Post.countDocuments({ title: { $exists: true, $ne: '' } }),
        User.countDocuments(),
        Registration.countDocuments({ status: 'registered' }),
        Post.find(validPostFilter)
          .populate('createdBy', 'name course hostel profileImage')
          .sort({ createdAt: -1 })
          .limit(3),
      ]);

    const featuredPosts = await attachRegistrationsToPosts(recentPosts);

    res.status(200).json({
      success: true,
      stats: {
        postsCount,
        studentsCount,
        categoriesCount: POST_CATEGORIES.length,
        opportunitiesCount: postsCount + registrationsCount,
      },
      featuredPosts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new activity post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      hostel,
      requiredParticipants,
      registrationDeadline,
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !date ||
      !time ||
      !location?.trim() ||
      !requiredParticipants ||
      !registrationDeadline
    ) {
      res.status(400);
      throw new Error('All required activity fields must be provided.');
    }

    if (registrationDeadline > date) {
      res.status(400);
      throw new Error('Registration deadline cannot be after the activity date.');
    }

    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadImageBuffer(req.file.buffer, 'lpu-hooks/posts');
      imageUrl = uploadResult.secure_url;
    }

    const post = await Post.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      ...(imageUrl ? { image: imageUrl } : {}),
      date,
      time,
      location: location.trim(),
      hostel: (hostel || location).trim(),
      requiredParticipants: Number(requiredParticipants),
      registrationDeadline,
      createdBy: req.user._id,
    });

    await post.populate('createdBy', 'name course hostel profileImage');

    res.status(201).json({
      success: true,
      post: formatPost(post, []),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all activity posts with optional category, location/hostel, and search filters
// @route   GET /api/posts
// @access  Private
export const getPosts = async (req, res, next) => {
  try {
    const { category, location, hostel, search } = req.query;
    const filter = {
      title: { $exists: true, $ne: '' },
    };

    if (category && category !== 'all') {
      filter.category = category;
    }

    const locationQuery = hostel || location;
    if (locationQuery && locationQuery !== 'All Locations') {
      const safeLoc = escapeRegex(locationQuery.trim());
      filter.$or = [
        { location: { $regex: `^${safeLoc}$`, $options: 'i' } },
        { hostel: { $regex: `^${safeLoc}$`, $options: 'i' } },
      ];
    }

    if (search && search.trim()) {
      const regex = { $regex: escapeRegex(search.trim()), $options: 'i' };
      const searchFilter = [
        { title: regex },
        { description: regex },
        { location: regex },
        { hostel: regex },
        { category: regex },
      ];

      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchFilter }];
        delete filter.$or;
      } else {
        filter.$or = searchFilter;
      }
    }

    const posts = await Post.find(filter)
      .populate('createdBy', 'name course hostel profileImage')
      .sort({ createdAt: -1 });

    const formatted = await attachRegistrationsToPosts(posts);

    res.status(200).json({
      success: true,
      count: formatted.length,
      posts: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts created by the logged-in student
// @route   GET /api/posts/my/created
// @access  Private
export const getMyCreatedPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ createdBy: req.user._id })
      .populate('createdBy', 'name course hostel profileImage')
      .sort({ createdAt: -1 });

    const formatted = await attachRegistrationsToPosts(posts);

    res.status(200).json({
      success: true,
      count: formatted.length,
      posts: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single activity post by ID
// @route   GET /api/posts/:id
// @access  Private
export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      'createdBy',
      'name course hostel profileImage'
    );

    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    const [formatted] = await attachRegistrationsToPosts([post]);

    res.status(200).json({
      success: true,
      post: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an activity post (creator only)
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You are not authorized to edit this activity.');
    }

    const {
      title,
      description,
      category,
      date,
      time,
      location,
      hostel,
      requiredParticipants,
      registrationDeadline,
      status,
    } = req.body;

    const nextDate = date ?? post.date;
    const nextDeadline = registrationDeadline ?? post.registrationDeadline;
    if (nextDeadline > nextDate) {
      res.status(400);
      throw new Error('Registration deadline cannot be after the activity date.');
    }

    if (req.file) {
      const uploadResult = await uploadImageBuffer(req.file.buffer, 'lpu-hooks/posts');
      post.image = uploadResult.secure_url;
    }

    if (title !== undefined) post.title = title.trim();
    if (description !== undefined) post.description = description.trim();
    if (category !== undefined) post.category = category.trim();
    if (date !== undefined) post.date = date;
    if (time !== undefined) post.time = time;
    if (location !== undefined) post.location = location.trim();
    if (hostel !== undefined) post.hostel = hostel.trim();
    if (requiredParticipants !== undefined) {
      const nextLimit = Number(requiredParticipants);
      const currentRegistered = await Registration.countDocuments({
        post: post._id,
        status: 'registered',
      });
      if (nextLimit < currentRegistered) {
        res.status(400);
        throw new Error(
          `Participants limit cannot be less than the ${currentRegistered} already registered students.`
        );
      }
      post.requiredParticipants = nextLimit;
    }
    if (registrationDeadline !== undefined) {
      post.registrationDeadline = registrationDeadline;
    }
    if (status !== undefined) post.status = status;

    await post.save();
    await post.populate('createdBy', 'name course hostel profileImage');
    const [formatted] = await attachRegistrationsToPosts([post]);

    res.status(200).json({
      success: true,
      post: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an activity post (creator only)
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('You are not authorized to delete this activity.');
    }

    await Registration.deleteMany({ post: post._id });
    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Activity deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
