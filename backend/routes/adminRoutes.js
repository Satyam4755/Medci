import express from 'express';
import { getDashboardStats } from '../controllers/adminController.js';
import {
  getPendingVerifications,
  getVerificationByToken,
  reviewVerification,
  reviewVerificationByToken,
} from '../controllers/verificationController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, admin, getDashboardStats);

router.get('/verification/pending', protect, admin, getPendingVerifications);
router.get('/verification/token/:token', protect, admin, getVerificationByToken);
router.post('/verification/review/:doctorId', protect, admin, reviewVerification);
router.post('/verification/review-by-token', protect, admin, reviewVerificationByToken);

export default router;
