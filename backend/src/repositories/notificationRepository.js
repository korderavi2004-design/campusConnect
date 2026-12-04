export function createNotificationRepository(db) {
  return {
    listByUser(userId) {
      return db
        .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at_ms DESC')
        .all(userId);
    },

    findById(id) {
      return db.prepare('SELECT * FROM notifications WHERE id = ?').get(id) || null;
    },

    create({ id, userId, title, subtitle, timeLabel = 'Just now', targetScreen }) {
      const nowMs = Date.now();
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, subtitle, time_label, read, target_screen, created_at_ms)
        VALUES (?, ?, ?, ?, ?, 0, ?, ?)
      `).run(id, userId, title, subtitle, timeLabel, targetScreen, nowMs);
      return this.findById(id);
    },

    markRead(id, userId) {
      db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?').run(id, userId);
      return this.findById(id);
    },

    markAllRead(userId) {
      const result = db
        .prepare('UPDATE notifications SET read = 1 WHERE user_id = ? AND read = 0')
        .run(userId);
      return result.changes;
    },
  };
}
