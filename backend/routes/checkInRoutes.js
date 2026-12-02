import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  generateCheckInQR,
  getCheckInPreview,
  submitCheckIn,
  getPostAttendance,
} from '../controllers/checkInController.js';

const router = express.Router();

router.post('/:postId/generate', protect, generateCheckInQR);
router.get('/:postId/attendance', protect, getPostAttendance);
router.get('/:token', protect, getCheckInPreview);
router.post('/:token', protect, submitCheckIn);

export default router;
