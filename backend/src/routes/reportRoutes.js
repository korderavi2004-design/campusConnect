import express from 'express';
import { TRUST_LEVELS } from '../constants/index.js';

export function createReportRouter({ moderationController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC));

  router.post('/', moderationController.submitReport);

  return router;
}
