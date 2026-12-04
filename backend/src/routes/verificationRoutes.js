import express from 'express';
import { ROLES, TRUST_LEVELS } from '../constants/index.js';

export function createVerificationRouter({
  verificationController,
  authMiddleware,
  otpRateLimiter,
}) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.STUDENT));

  router.post('/documents', verificationController.uploadDocument);

  router.post(
    '/college-email/otp',
    otpRateLimiter,
    authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC),
    verificationController.requestCollegeOtp
  );

  router.post(
    '/college-email/verify',
    otpRateLimiter,
    authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC),
    verificationController.verifyCollegeOtp
  );

  return router;
}
