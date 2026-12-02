import Bookmark from '../models/Bookmark.js';
import Post from '../models/Post.js';
import { attachRegistrationsToPosts } from './postController.js';

// @desc    Bookmark an activity post
// @route   POST /api/bookmarks/:postId
// @access  Private
export const addBookmark = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId).lean();
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    const existing = await Bookmark.findOne({
      user: req.user._id,
      post: postId,
    }).lean();

    if (existing) {
      res.status(400);
      throw new Error('Activity is already saved in your bookmarks.');
    }

    const bookmark = await Bookmark.create({
      user: req.user._id,
      post: postId,
    });

    res.status(201).json({
      success: true,
      message: 'Activity saved to your bookmarks.',
      bookmark,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a bookmark
// @route   DELETE /api/bookmarks/:postId
// @access  Private
export const removeBookmark = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const deleted = await Bookmark.findOneAndDelete({
      user: req.user._id,
      post: postId,
    });

    if (!deleted) {
      res.status(404);
      throw new Error('Bookmark not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Removed from saved activities.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in student's bookmarked activities
// @route   GET /api/bookmarks/my
// @access  Private
export const getMyBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'post',
        populate: { path: 'createdBy', select: 'name course hostel profileImage' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const validPosts = bookmarks.map((b) => b.post).filter(Boolean);
    const posts = await attachRegistrationsToPosts(validPosts);

    res.status(200).json({
      success: true,
      count: posts.length,
      posts,
    });
  } catch (error) {
    next(error);
  }
};
