import { AppError } from '../utils/AppError.js';

function toNotifDTO(row) {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    time: row.time_label,
    read: Boolean(row.read),
    targetScreen: row.target_screen,
  };
}

export function createNotificationService({ notificationRepo }) {
  return {
    listForUser(userId) {
      const list = notificationRepo.listByUser(userId).map(toNotifDTO);
      const unreadCount = list.filter((n) => !n.read).length;
      return { notifications: list, unreadCount };
    },

    markOneRead({ userId, notificationId }) {
      const existing = notificationRepo.findById(notificationId);
      if (!existing) {
        throw AppError.notFound('Notification not found');
      }
      if (existing.user_id !== userId) {
        throw AppError.forbidden('Cannot modify another user notification');
      }
      const updated = notificationRepo.markRead(notificationId, userId);
      return toNotifDTO(updated);
    },

    markAllRead(userId) {
      const updatedCount = notificationRepo.markAllRead(userId);
      return { updatedCount };
    },
  };
}
