import express from 'express';
import { getDashboardStats } from '../controllers/adminController.js';
import {
  getPendingVerifications,
  getVerificationByToken,
  reviewVerification,
  reviewVerificationByToken,
  adminVerificationAuth,
  adminVerificationLogin,
  adminVerificationLogout,
  adminVerificationSession,
} from '../controllers/verificationController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, admin, getDashboardStats);

router.post('/verification/login', adminVerificationLogin);
router.post('/verification/logout', adminVerificationLogout);
router.get('/verification/session', adminVerificationAuth, adminVerificationSession);

router.get('/verification/pending', adminVerificationAuth, getPendingVerifications);
router.get('/verification/token/:token', adminVerificationAuth, getVerificationByToken);
router.post('/verification/review/:doctorId', adminVerificationAuth, reviewVerification);
router.post('/verification/review-by-token', adminVerificationAuth, reviewVerificationByToken);

export default router;
