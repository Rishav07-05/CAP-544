import crypto from 'crypto';
import mongoose from 'mongoose';
import QRCode from 'qrcode';
import Post from '../models/Post.js';
import Registration from '../models/Registration.js';
import EventCheckIn from '../models/EventCheckIn.js';
import { getTodayIST } from '../utils/dateUtils.js';
import { awardAchievementsForUser } from '../services/achievementService.js';

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

/**
 * @desc    Generate or regenerate a creator-only QR check-in code for an activity
 * @route   POST /api/check-in/:postId/generate
 * @access  Private (creator only)
 */
export async function generateCheckInQR(req, res, next) {
  try {
    const { postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: 'Invalid activity ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the activity creator can generate check-in QR codes' });
    }

    if (post.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot generate check-in QR for a cancelled activity' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);

    post.checkInTokenHash = tokenHash;
    post.checkInActive = true;
    post.checkInGeneratedAt = new Date();
    await post.save();

    const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean);
    const requestOrigin = req.headers.origin?.replace(/\/+$/, '');
    const baseUrl =
      (requestOrigin && allowedOrigins.includes(requestOrigin)
        ? requestOrigin
        : allowedOrigins[0]) || 'http://localhost:5173';
    const checkInUrl = `${baseUrl}/check-in/${rawToken}`;
    const qrCodeDataUrl = await QRCode.toDataURL(checkInUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#303331',
        light: '#FFFFFF',
      },
    });

    res.json({
      message: 'Check-in QR code generated successfully',
      token: rawToken,
      checkInUrl,
      qrCodeDataUrl,
      checkInGeneratedAt: post.checkInGeneratedAt,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Preview an activity check-in page by raw QR token
 * @route   GET /api/check-in/:token
 * @access  Private
 */
export async function getCheckInPreview(req, res, next) {
  try {
    const { token } = req.params;
    if (!token || token.length < 16) {
      return res.status(400).json({ message: 'Invalid check-in token' });
    }

    const tokenHash = hashToken(token);
    const post = await Post.findOne({ checkInTokenHash: tokenHash }).populate(
      'createdBy',
      'name profileImage course'
    );

    if (!post || !post.checkInActive) {
      return res.status(404).json({ message: 'Check-in link is invalid or no longer active' });
    }

    const [registration, existingCheckIn] = await Promise.all([
      Registration.findOne({
        post: post._id,
        user: req.user._id,
        status: 'registered',
      }),
      EventCheckIn.findOne({
        post: post._id,
        user: req.user._id,
      }),
    ]);

    const todayIST = getTodayIST();
    const isEventToday = post.date === todayIST;

    res.json({
      activity: {
        _id: post._id,
        title: post.title,
        category: post.category,
        date: post.date,
        time: post.time,
        location: post.location,
        isCancelled: post.status === 'cancelled',
        author: post.createdBy
          ? {
              _id: post.createdBy._id,
              name: post.createdBy.name,
              course: post.createdBy.course,
              avatar: post.createdBy.profileImage,
            }
          : null,
      },
      todayIST,
      isEventToday,
      isRegistered: Boolean(registration),
      alreadyCheckedIn: Boolean(existingCheckIn),
      checkedInAt: existingCheckIn?.checkedInAt || null,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Submit verified student check-in via QR token
 * @route   POST /api/check-in/:token
 * @access  Private
 */
export async function submitCheckIn(req, res, next) {
  try {
    const { token } = req.params;
    if (!token || token.length < 16) {
      return res.status(400).json({ message: 'Invalid check-in token' });
    }

    const tokenHash = hashToken(token);
    const post = await Post.findOne({ checkInTokenHash: tokenHash });

    if (!post || !post.checkInActive) {
      return res.status(404).json({ message: 'Check-in link is invalid or no longer active' });
    }

    if (post.status === 'cancelled') {
      return res.status(400).json({ message: 'This activity has been cancelled' });
    }

    const todayIST = getTodayIST();
    if (post.date !== todayIST) {
      return res.status(400).json({
        message: `Check-in is only open on the event date (${post.date} IST). Today is ${todayIST}.`,
      });
    }

    const registration = await Registration.findOne({
      post: post._id,
      user: req.user._id,
      status: 'registered',
    });

    if (!registration) {
      return res.status(403).json({
        message: 'You must be registered for this activity to check in',
      });
    }

    const existingCheckIn = await EventCheckIn.findOne({
      post: post._id,
      user: req.user._id,
    });

    if (existingCheckIn) {
      return res.status(409).json({
        message: 'You have already checked in to this activity',
        checkedInAt: existingCheckIn.checkedInAt,
      });
    }

    const checkIn = await EventCheckIn.create({
      post: post._id,
      user: req.user._id,
      checkedInAt: new Date(),
    });

    const newlyEarnedAchievements = await awardAchievementsForUser(req.user._id);

    res.status(201).json({
      message: 'Check-in verified! Attendance recorded.',
      checkIn: {
        _id: checkIn._id,
        post: checkIn.post,
        checkedInAt: checkIn.checkedInAt,
      },
      newlyEarnedAchievements,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You have already checked in to this activity' });
    }
    next(error);
  }
}

/**
 * @desc    Get verified attendance list for an activity (creator only)
 * @route   GET /api/check-in/:postId/attendance
 * @access  Private (creator only)
 */
export async function getPostAttendance(req, res, next) {
  try {
    const { postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: 'Invalid activity ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the activity creator can view attendance records' });
    }

    const [checkIns, totalRegistered] = await Promise.all([
      EventCheckIn.find({ post: post._id })
        .populate('user', 'name registrationId course hostel profileImage')
        .sort({ checkedInAt: -1 }),
      Registration.countDocuments({ post: post._id, status: 'registered' }),
    ]);

    res.json({
      postId: post._id,
      title: post.title,
      date: post.date,
      checkInActive: Boolean(post.checkInActive),
      checkInGeneratedAt: post.checkInGeneratedAt || null,
      totalRegistered,
      totalCheckedIn: checkIns.length,
      attendees: checkIns.map((record) => ({
        _id: record._id,
        checkedInAt: record.checkedInAt,
        user: record.user
          ? {
              _id: record.user._id,
              name: record.user.name,
              registrationId: record.user.registrationId,
              course: record.user.course,
              hostel: record.user.hostel,
              avatar: record.user.profileImage,
            }
          : null,
      })),
    });
  } catch (error) {
    next(error);
  }
}
