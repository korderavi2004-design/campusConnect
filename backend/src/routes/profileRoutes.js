import express from 'express';
import { ROLES } from '../constants/index.js';

export function createProfileRouter({ profileController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.get('/', profileController.getProfile);
  router.patch('/', authMiddleware.requireRole(ROLES.STUDENT), profileController.updateProfile);

  return router;
}
