import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';

function parseTagArray(input, maxItems = 15, maxLen = 40) {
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

// @desc    Get logged-in student profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in student profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    const {
      name,
      course,
      hostel,
      bio,
      interests,
      technicalSkills,
      nonTechnicalSkills,
      preferredCollaborationAreas,
      preferredRoles,
      lookingForTeammates,
    } = req.body;

    if (req.file) {
      const uploadResult = await uploadImageBuffer(
        req.file.buffer,
        'lpu-hooks/profiles'
      );
      user.profileImage = uploadResult.secure_url;
    }

    if (typeof name === 'string' && name.trim()) user.name = name.trim();
    if (typeof course === 'string' && course.trim()) user.course = course.trim();
    if (typeof hostel === 'string' && hostel.trim()) user.hostel = hostel.trim();
    if (typeof bio === 'string') user.bio = bio.trim().slice(0, 500);

    if (interests !== undefined) user.interests = parseTagArray(interests);
    if (technicalSkills !== undefined) {
      user.technicalSkills = parseTagArray(technicalSkills);
    }
    if (nonTechnicalSkills !== undefined) {
      user.nonTechnicalSkills = parseTagArray(nonTechnicalSkills);
    }
    if (preferredCollaborationAreas !== undefined) {
      user.preferredCollaborationAreas = parseTagArray(preferredCollaborationAreas);
    }
    if (preferredRoles !== undefined) {
      user.preferredRoles = parseTagArray(preferredRoles);
    }
    if (lookingForTeammates !== undefined) {
      user.lookingForTeammates =
        lookingForTeammates === true || lookingForTeammates === 'true';
    }

    await user.save();

    res.status(200).json({
      success: true,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};
