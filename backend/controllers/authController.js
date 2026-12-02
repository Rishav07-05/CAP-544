import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, registrationId, email, password, course, hostel } = req.body;

    if (
      !isNonEmptyString(name) ||
      !isNonEmptyString(registrationId) ||
      !isNonEmptyString(email) ||
      typeof password !== 'string' ||
      !password ||
      !isNonEmptyString(course) ||
      !isNonEmptyString(hostel)
    ) {
      res.status(400);
      throw new Error(
        'Name, Registration ID, email, password, course, and hostel are all required.'
      );
    }

    if (password.length < 8) {
      res.status(400);
      throw new Error('Password must be at least 8 characters long.');
    }

    const normalizedRegId = registrationId.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existingRegId = await User.findOne({ registrationId: normalizedRegId }).lean();
    if (existingRegId) {
      res.status(400);
      throw new Error('An account with this Registration ID already exists.');
    }

    const existingEmail = await User.findOne({ email: normalizedEmail }).lean();
    if (existingEmail) {
      res.status(400);
      throw new Error('An account with this university email already exists.');
    }

    const user = await User.create({
      name: name.trim(),
      registrationId: normalizedRegId,
      email: normalizedEmail,
      password,
      course: course.trim(),
      hostel: hostel.trim(),
      bio: `LPU student in ${course.trim()} staying at ${hostel.trim()}.`,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login student using Registration ID, email, and password
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { registrationId, email, password } = req.body;

    if (
      !isNonEmptyString(registrationId) ||
      !isNonEmptyString(email) ||
      typeof password !== 'string' ||
      !password
    ) {
      res.status(400);
      throw new Error('Registration ID, university email, and password are required.');
    }

    const normalizedRegId = registrationId.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (
      !user ||
      !user.registrationId ||
      user.registrationId !== normalizedRegId ||
      !(await user.matchPassword(password))
    ) {
      res.status(401);
      throw new Error('Invalid Registration ID, university email, or password.');
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently authenticated student
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};
