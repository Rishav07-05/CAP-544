import express from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/profile')
  .get(getUserProfile)
  .put(upload.single('profileImage'), updateUserProfile);

export default router;
