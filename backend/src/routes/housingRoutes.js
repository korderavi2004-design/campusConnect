import express from 'express';
import { ROLES, TRUST_LEVELS } from '../constants/index.js';

export function createHousingRouter({ housingController, authMiddleware }) {
  const router = express.Router();

  router.get('/', authMiddleware.optionalAuthenticate, housingController.listPublic);
  router.get('/:id', authMiddleware.optionalAuthenticate, housingController.getDetail);

  router.post(
    '/:id/save',
    authMiddleware.authenticate,
    authMiddleware.requireRole(ROLES.STUDENT),
    authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC),
    housingController.toggleSave
  );

  router.post(
    '/:id/enquire',
    authMiddleware.authenticate,
    authMiddleware.requireRole(ROLES.STUDENT),
    authMiddleware.requireTrustLevel(TRUST_LEVELS.BASIC),
    housingController.enquire
  );

  return router;
}
