import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getRecommendedActivities,
  getRecommendedTeammates,
} from '../controllers/matchingController.js';

const router = express.Router();

router.get('/activities', protect, getRecommendedActivities);
router.get('/teammates', protect, getRecommendedTeammates);

export default router;
