import express from 'express';
import {
  discoverTeammates,
  sendTeammateRequest,
  getMyTeammateRequests,
  respondToTeammateRequest,
  cancelTeammateRequest,
} from '../controllers/teammateController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/discover', discoverTeammates);
router.route('/requests').get(getMyTeammateRequests).post(sendTeammateRequest);
router
  .route('/requests/:requestId')
  .patch(respondToTeammateRequest)
  .delete(cancelTeammateRequest);

export default router;
