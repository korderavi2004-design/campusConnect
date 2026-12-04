import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createNotificationController({ notificationService }) {
  return {
    list: asyncHandler(async (req, res) => {
      const result = notificationService.listForUser(req.user.id);
      return sendSuccess(res, result, 200);
    }),

    markRead: asyncHandler(async (req, res) => {
      const notification = notificationService.markOneRead({
        userId: req.user.id,
        notificationId: req.params.id,
      });
      return sendSuccess(res, { notification }, 200);
    }),

    markAllRead: asyncHandler(async (req, res) => {
      const result = notificationService.markAllRead(req.user.id);
      return sendSuccess(res, result, 200);
    }),
  };
}
