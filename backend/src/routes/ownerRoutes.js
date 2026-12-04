import express from 'express';
import { ROLES } from '../constants/index.js';

export function createOwnerRouter({ ownerController, authMiddleware }) {
  const router = express.Router();

  router.use(authMiddleware.authenticate);
  router.use(authMiddleware.requireRole(ROLES.OWNER));

  router.get('/dashboard', ownerController.getDashboard);
  router.post('/listings', ownerController.createListing);
  router.patch('/listings/:id', ownerController.updateListing);
  router.patch('/enquiries/:id/schedule', ownerController.toggleEnquiryScheduled);

  return router;
}
