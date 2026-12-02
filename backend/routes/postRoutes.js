import express from 'express';
import {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  updatePostStatus,
  deletePost,
  getMyCreatedPosts,
  getPublicLandingData,
  getCampusLive,
} from '../controllers/postController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/public/landing', getPublicLandingData);
router.get('/public/campus-live', getCampusLive);

router.use(protect);

router.get('/my/created', getMyCreatedPosts);
router.route('/').get(getPosts).post(upload.single('image'), createPost);
router.patch('/:id/status', updatePostStatus);
router
  .route('/:id')
  .get(getPostById)
  .put(upload.single('image'), updatePost)
  .delete(deletePost);

export default router;
