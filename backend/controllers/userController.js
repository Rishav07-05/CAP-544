import User from '../models/User.js';
import { uploadImageBuffer } from '../config/cloudinary.js';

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

    const { name, course, hostel, bio, interests } = req.body;

    if (req.file) {
      const uploadResult = await uploadImageBuffer(
        req.file.buffer,
        'lpu-hooks/profiles'
      );
      user.profileImage = uploadResult.secure_url;
    }

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (course !== undefined && course.trim()) user.course = course.trim();
    if (hostel !== undefined && hostel.trim()) user.hostel = hostel.trim();
    if (bio !== undefined) user.bio = bio.trim();

    if (interests !== undefined) {
      if (Array.isArray(interests)) {
        user.interests = interests.map((item) => String(item).trim()).filter(Boolean);
      } else if (typeof interests === 'string') {
        try {
          const parsed = JSON.parse(interests);
          if (Array.isArray(parsed)) {
            user.interests = parsed.map((item) => String(item).trim()).filter(Boolean);
          } else {
            user.interests = interests
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean);
          }
        } catch {
          user.interests = interests
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
        }
      }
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
