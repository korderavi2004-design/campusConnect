import express from 'express';

export function createNotificationRouter({ notificationController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);

  router.get('/', notificationController.list);
  router.patch('/read-all', notificationController.markAllRead);
  router.patch('/:id/read', notificationController.markRead);

  return router;
}
