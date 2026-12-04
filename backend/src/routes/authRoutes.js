import express from 'express';

export function createAuthRouter({ authController, authMiddleware, otpRateLimiter }) {
  const router = express.Router();

  router.post('/otp/request', otpRateLimiter, authController.requestOtp);
  router.post('/otp/verify', otpRateLimiter, authController.verifyOtp);
  router.get('/me', authMiddleware.authenticate, authController.me);
  router.post('/logout', authMiddleware.authenticate, authController.logout);

  return router;
}
