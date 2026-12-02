import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getMyPassport,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/passportController.js';

const router = express.Router();

router.get('/me', protect, getMyPassport);
router.post('/projects', protect, createProject);
router.put('/projects/:projectId', protect, updateProject);
router.delete('/projects/:projectId', protect, deleteProject);

export default router;
