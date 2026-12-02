import express from 'express';
import {
  getQuestionsForPost,
  createQuestion,
  replyToQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/:postId').get(getQuestionsForPost).post(createQuestion);
router.patch('/:questionId/reply', replyToQuestion);
router.delete('/:questionId', deleteQuestion);

export default router;
