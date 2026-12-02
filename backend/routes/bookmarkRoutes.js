import express from 'express';
import {
  addBookmark,
  removeBookmark,
  getMyBookmarks,
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/my', getMyBookmarks);
router.route('/:postId').post(addBookmark).delete(removeBookmark);

export default router;
