import express from 'express';
import { ROLES, TRUST_LEVELS } from '../constants/index.js';

export function createClassmatesRouter({ matchingController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.STUDENT));
  router.use(authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC));

  router.get('/', matchingController.listClassmates);

  return router;
}
