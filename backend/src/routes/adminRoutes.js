import express from 'express';
import { ROLES } from '../constants/index.js';

export function createAdminRouter({ moderationController, authMiddleware }) {
  const router = express.Router();

  // Signed URL download relies on short-lived HMAC token verification
  router.get('/documents/:docId/download', moderationController.downloadDoc);

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.ADMIN));

  router.get('/overview', moderationController.getOverview);
  router.post('/review-queue/:id/view-doc', moderationController.viewDoc);
  router.post('/review-queue/:id/resolve', moderationController.resolveQueueItem);
  router.post('/reports/:id/resolve', moderationController.resolveReport);

  return router;
}
