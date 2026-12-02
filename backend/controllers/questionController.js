import Question from '../models/Question.js';
import Post from '../models/Post.js';

function formatQuestion(q) {
  const author = q.author && typeof q.author === 'object' ? q.author : {};
  const repliedBy = q.repliedBy && typeof q.repliedBy === 'object' ? q.repliedBy : null;

  return {
    id: q._id.toString(),
    postId: q.post.toString(),
    question: q.question,
    reply: q.reply || '',
    repliedAt: q.repliedAt || null,
    createdAt: q.createdAt,
    author: {
      id: author._id ? author._id.toString() : q.author?.toString() || '',
      name: author.name || 'LPU Student',
      course: author.course || '',
      avatar: author.profileImage || '',
    },
    repliedBy: repliedBy
      ? {
          id: repliedBy._id.toString(),
          name: repliedBy.name || 'Organizer',
        }
      : null,
  };
}

// @desc    Get all questions for an activity post
// @route   GET /api/questions/:postId
// @access  Private
export const getQuestionsForPost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId).select('_id').lean();
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    const questions = await Question.find({ post: postId })
      .populate('author', 'name course profileImage')
      .populate('repliedBy', 'name')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: questions.length,
      questions: questions.map(formatQuestion),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Ask a question on an activity post
// @route   POST /api/questions/:postId
// @access  Private
export const createQuestion = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { question } = req.body;

    if (typeof question !== 'string' || !question.trim()) {
      res.status(400);
      throw new Error('Please enter a question.');
    }

    if (question.trim().length > 500) {
      res.status(400);
      throw new Error('Question cannot exceed 500 characters.');
    }

    const post = await Post.findById(postId).select('_id').lean();
    if (!post) {
      res.status(404);
      throw new Error('Activity post not found.');
    }

    const created = await Question.create({
      post: postId,
      author: req.user._id,
      question: question.trim(),
    });

    await created.populate('author', 'name course profileImage');

    res.status(201).json({
      success: true,
      message: 'Question posted.',
      question: formatQuestion(created),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to a question (activity creator only)
// @route   PATCH /api/questions/:questionId/reply
// @access  Private
export const replyToQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const { reply } = req.body;

    if (typeof reply !== 'string' || !reply.trim()) {
      res.status(400);
      throw new Error('Please enter a reply.');
    }

    if (reply.trim().length > 1000) {
      res.status(400);
      throw new Error('Reply cannot exceed 1000 characters.');
    }

    const questionDoc = await Question.findById(questionId);
    if (!questionDoc) {
      res.status(404);
      throw new Error('Question not found.');
    }

    const post = await Post.findById(questionDoc.post).select('createdBy').lean();
    if (!post) {
      res.status(404);
      throw new Error('Associated activity post not found.');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Only the activity organizer can reply to questions.');
    }

    questionDoc.reply = reply.trim();
    questionDoc.repliedBy = req.user._id;
    questionDoc.repliedAt = new Date();
    await questionDoc.save();

    await questionDoc.populate([
      { path: 'author', select: 'name course profileImage' },
      { path: 'repliedBy', select: 'name' },
    ]);

    res.status(200).json({
      success: true,
      message: 'Reply saved.',
      question: formatQuestion(questionDoc),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question (author or activity creator)
// @route   DELETE /api/questions/:questionId
// @access  Private
export const deleteQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const questionDoc = await Question.findById(questionId);
    if (!questionDoc) {
      res.status(404);
      throw new Error('Question not found.');
    }

    const post = await Post.findById(questionDoc.post).select('createdBy').lean();
    const isAuthor = questionDoc.author.toString() === req.user._id.toString();
    const isPostCreator = Boolean(
      post && post.createdBy.toString() === req.user._id.toString()
    );

    if (!isAuthor && !isPostCreator) {
      res.status(403);
      throw new Error('You are not authorized to delete this question.');
    }

    await questionDoc.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Question deleted.',
    });
  } catch (error) {
    next(error);
  }
};
