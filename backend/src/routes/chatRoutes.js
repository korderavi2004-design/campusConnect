import express from 'express';
import { ROLES, TRUST_LEVELS } from '../constants/index.js';

export function createChatRouter({ chatController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.STUDENT, ROLES.OWNER));
  router.use(authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC));

  router.get('/', chatController.listConversations);
  router.post('/', chatController.openConversation);
  router.post('/:id/messages', chatController.sendMessage);
  router.patch('/:id/block', chatController.toggleBlock);

  return router;
}
