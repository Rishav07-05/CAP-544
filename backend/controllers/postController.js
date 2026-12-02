import Post, { POST_CATEGORIES } from '../models/Post.js';
import Registration from '../models/Registration.js';
import Bookmark from '../models/Bookmark.js';
import Question from '../models/Question.js';
import EventCheckIn from '../models/EventCheckIn.js';
import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import { getTodayIST, isValidDateString } from '../utils/dateUtils.js';

function parsePostTagArray(input, maxItems = 15, maxLen = 40) {
  let items = [];
  if (Array.isArray(input)) {
    items = input;
  } else if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      items = Array.isArray(parsed) ? parsed : input.split(',');
    } catch {
      items = input.split(',');
    }
  }
  const seen = new Set();
  const result = [];
  for (const raw of items) {
    const clean = String(raw).trim().slice(0, maxLen);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}

function addDaysToYYYYMMDD(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function formatPost(postDoc, registrations = [], includePrivateParticipantInfo = false) {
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
      ...(includePrivateParticipantInfo
        ? {
            email: u.email || '',
            registrationId: u.registrationId || '',
          }
        : {}),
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
    lookingForTeammates: Boolean(postDoc.lookingForTeammates),
    requiredSkills: postDoc.requiredSkills || [],
    teamSize: Number(postDoc.teamSize) || 0,
    availableTeamPositions: Number(postDoc.availableTeamPositions) || 0,
    preferredRoles: postDoc.preferredRoles || [],
    teamDescription: postDoc.teamDescription || '',
    checkInActive: Boolean(postDoc.checkInActive),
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

export async function attachRegistrationsToPosts(posts, viewerUserId = null) {
  if (!posts.length) return [];

  const postIds = posts.map((p) => p._id);
  const registrations = await Registration.find({
    post: { $in: postIds },
    status: 'registered',
  })
    .populate('user', 'name email registrationId course hostel profileImage')
    .sort({ createdAt: 1 })
    .lean();

  const grouped = new Map();
  for (const reg of registrations) {
    const key = reg.post.toString();
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(reg);
  }

  return posts.map((post) => {
    const creatorId =
      post.createdBy && typeof post.createdBy === 'object' && post.createdBy._id
        ? post.createdBy._id.toString()
        : post.createdBy?.toString();
    const isCreator = Boolean(viewerUserId && creatorId === viewerUserId.toString());
    return formatPost(post, grouped.get(post._id.toString()) || [], isCreator);
  });
}

// @desc    Get public landing page stats and featured activities (no participant PII exposed)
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
          .limit(3)
          .lean(),
      ]);

    const withCounts = await attachRegistrationsToPosts(recentPosts);
    const featuredPosts = withCounts.map(({ participants: _hidden, ...safePost }) => ({
      ...safePost,
      participants: [],
    }));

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

// @desc    Get Campus Live sections (IST-aware, no participant PII)
// @route   GET /api/posts/public/campus-live
// @access  Public
export const getCampusLive = async (req, res, next) => {
  try {
    const todayIST = getTodayIST();
    const weekEndIST = addDaysToYYYYMMDD(todayIST, 7);
    const soonEndIST = addDaysToYYYYMMDD(todayIST, 3);

    const [postsCount, studentsCount, activePosts] = await Promise.all([
      Post.countDocuments({ title: { $exists: true, $ne: '' } }),
      User.countDocuments(),
      Post.find({
        title: { $exists: true, $ne: '' },
        status: { $ne: 'cancelled' },
        date: { $gte: todayIST },
      })
        .populate('createdBy', 'name course hostel profileImage')
        .sort({ createdAt: -1 })
        .limit(60)
        .lean(),
    ]);

    const withCounts = await attachRegistrationsToPosts(activePosts);
    const safePosts = withCounts.map(({ participants: _hidden, ...safe }) => ({
      ...safe,
      participants: [],
    }));

    const openNonExpired = safePosts.filter(
      (p) =>
        p.status === 'open' &&
        (!p.registrationDeadline || p.registrationDeadline >= todayIST)
    );

    const happeningToday = openNonExpired
      .filter((p) => p.date === todayIST)
      .slice(0, 6);

    const happeningThisWeek = openNonExpired
      .filter((p) => p.date >= todayIST && p.date <= weekEndIST)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 6);

    const closingSoon = openNonExpired
      .filter(
        (p) =>
          p.registrationDeadline &&
          p.registrationDeadline >= todayIST &&
          p.registrationDeadline <= soonEndIST
      )
      .sort((a, b) => a.registrationDeadline.localeCompare(b.registrationDeadline))
      .slice(0, 6);

    const recentlyAdded = safePosts.slice(0, 6);

    const trending = [...openNonExpired]
      .sort((a, b) => b.registrationCount - a.registrationCount)
      .slice(0, 6);

    res.status(200).json({
      success: true,
      todayIST,
      stats: {
        postsCount,
        studentsCount,
        openPostsCount: openNonExpired.length,
      },
      sections: {
        happeningToday,
        happeningThisWeek,
        closingSoon,
        recentlyAdded,
        trending,
      },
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
      lookingForTeammates,
      requiredSkills,
      teamSize,
      availableTeamPositions,
      preferredRoles,
      teamDescription,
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

    if (!isValidDateString(date) || !isValidDateString(registrationDeadline)) {
      res.status(400);
      throw new Error('Please provide valid dates in YYYY-MM-DD format.');
    }

    const todayIST = getTodayIST();
    if (date < todayIST) {
      res.status(400);
      throw new Error('Activity date cannot be in the past.');
    }

    if (registrationDeadline > date) {
      res.status(400);
      throw new Error('Registration deadline cannot be after the activity date.');
    }

    const parsedLimit = Number(requiredParticipants);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 500) {
      res.status(400);
      throw new Error('Required participants must be a whole number between 1 and 500.');
    }

    let imageUrl;
    if (req.file) {
      const uploadResult = await uploadImageBuffer(req.file.buffer, 'lpu-hooks/posts');
      imageUrl = uploadResult.secure_url;
    }

    const isTeamPost =
      lookingForTeammates === true || lookingForTeammates === 'true';

    const post = await Post.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      ...(imageUrl ? { image: imageUrl } : {}),
      date,
      time,
      location: location.trim(),
      hostel: (hostel || location).trim(),
      requiredParticipants: parsedLimit,
      registrationDeadline,
      createdBy: req.user._id,
      lookingForTeammates: isTeamPost,
      requiredSkills: isTeamPost ? parsePostTagArray(requiredSkills) : [],
      teamSize: isTeamPost ? Math.max(0, Number(teamSize) || 0) : 0,
      availableTeamPositions: isTeamPost
        ? Math.max(0, Number(availableTeamPositions) || 0)
        : 0,
      preferredRoles: isTeamPost ? parsePostTagArray(preferredRoles) : [],
      teamDescription:
        isTeamPost && typeof teamDescription === 'string'
          ? teamDescription.trim().slice(0, 500)
          : '',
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

// @desc    Get all activity posts with optional category, location/hostel, search, sort, and openOnly filters
// @route   GET /api/posts
// @access  Private
export const getPosts = async (req, res, next) => {
  try {
    const { category, location, hostel, search, sort = 'newest', openOnly } = req.query;
    const todayIST = getTodayIST();
    const filter = {
      title: { $exists: true, $ne: '' },
    };

    if (openOnly === 'true') {
      filter.status = 'open';
      filter.registrationDeadline = { $gte: todayIST };
    }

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

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const mongoSort =
      sort === 'upcoming' ? { date: 1, time: 1, createdAt: -1 } : { createdAt: -1 };

    // When filtering by available slots (openOnly) or sorting by available slots,
    // compute registration counts before paginating so results stay accurate.
    if (openOnly === 'true' || sort === 'slots') {
      const allPosts = await Post.find(filter)
        .populate('createdBy', 'name course hostel profileImage')
        .sort(mongoSort)
        .lean();

      let formattedAll = await attachRegistrationsToPosts(allPosts);

      if (openOnly === 'true') {
        formattedAll = formattedAll.filter((p) => p.availableSlots > 0);
      }

      if (sort === 'slots') {
        formattedAll.sort((a, b) => b.availableSlots - a.availableSlots);
      }

      const totalCount = formattedAll.length;
      const pagedPosts = formattedAll.slice(skip, skip + limit);

      return res.status(200).json({
        success: true,
        count: pagedPosts.length,
        totalCount,
        page,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
        posts: pagedPosts,
      });
    }

    const [totalCount, posts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter)
        .populate('createdBy', 'name course hostel profileImage')
        .sort(mongoSort)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const formatted = await attachRegistrationsToPosts(posts);

    res.status(200).json({
      success: true,
      count: formatted.length,
      totalCount,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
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
      .sort({ createdAt: -1 })
      .lean();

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

    const [formatted] = await attachRegistrationsToPosts([post], req.user._id);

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
      lookingForTeammates,
      requiredSkills,
      teamSize,
      availableTeamPositions,
      preferredRoles,
      teamDescription,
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
    if (lookingForTeammates !== undefined) {
      post.lookingForTeammates =
        lookingForTeammates === true || lookingForTeammates === 'true';
    }
    if (requiredSkills !== undefined) {
      post.requiredSkills = parsePostTagArray(requiredSkills);
    }
    if (teamSize !== undefined && teamSize !== '') {
      const parsedTeamSize = Number(teamSize);
      if (Number.isNaN(parsedTeamSize) || parsedTeamSize < 0 || parsedTeamSize > 50) {
        res.status(400);
        throw new Error('Team size must be between 0 and 50.');
      }
      post.teamSize = Math.floor(parsedTeamSize);
    } else if (teamSize === '') {
      post.teamSize = 0;
    }
    if (availableTeamPositions !== undefined && availableTeamPositions !== '') {
      const parsedPositions = Number(availableTeamPositions);
      if (Number.isNaN(parsedPositions) || parsedPositions < 0 || parsedPositions > 50) {
        res.status(400);
        throw new Error('Available team positions must be between 0 and 50.');
      }
      post.availableTeamPositions = Math.floor(parsedPositions);
    } else if (availableTeamPositions === '') {
      post.availableTeamPositions = 0;
    }
    if (post.teamSize > 0 && post.availableTeamPositions > post.teamSize) {
      res.status(400);
      throw new Error('Available team positions cannot exceed total team size.');
    }
    if (preferredRoles !== undefined) {
      post.preferredRoles = parsePostTagArray(preferredRoles);
    }
    if (teamDescription !== undefined && typeof teamDescription === 'string') {
      post.teamDescription = teamDescription.trim().slice(0, 500);
    }

    await post.save();
    await post.populate('createdBy', 'name course hostel profileImage');
    const [formatted] = await attachRegistrationsToPosts([post], req.user._id);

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

    await Promise.all([
      Registration.deleteMany({ post: post._id }),
      Bookmark.deleteMany({ post: post._id }),
      Question.deleteMany({ post: post._id }),
      EventCheckIn.deleteMany({ post: post._id }),
    ]);
    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Activity deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update activity registration status (open, closed, cancelled) — creator only
// @route   PATCH /api/posts/:id/status
// @access  Private
export const updatePostStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['open', 'closed', 'cancelled'];

    if (!allowedStatuses.includes(status)) {
      res.status(400);
      throw new Error('Status must be open, closed, or cancelled.');
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the activity creator can update its status.');
    }

    post.status = status;
    await post.save();
    await post.populate('createdBy', 'name course hostel profileImage');
    const [formatted] = await attachRegistrationsToPosts([post], req.user._id);

    res.status(200).json({
      success: true,
      message: `Activity status updated to ${status}.`,
      post: formatted,
    });
  } catch (error) {
    next(error);
  }
};
