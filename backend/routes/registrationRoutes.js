import express from 'express';
import {
  registerForPost,
  cancelRegistration,
  getMyRegistrations,
  getPostRegistrations,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/my', getMyRegistrations);
router
  .route('/:postId')
  .get(getPostRegistrations)
  .post(registerForPost)
  .delete(cancelRegistration);

export default router;
