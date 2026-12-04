import express from 'express';
import { ROLES, TRUST_LEVELS } from '../constants/index.js';

export function createMatchingRouter({ matchingController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.STUDENT));
  router.use(authMiddleware.requireTrustLevel(TRUST_LEVELS.DOC_REVIEWED));

  router.get('/', matchingController.listMatches);
  router.post('/:candidateId/request', matchingController.sendRequest);

  return router;
}
