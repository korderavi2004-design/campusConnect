export function createChatRepository(db) {
  return {
    findConversationById(id) {
      return db.prepare('SELECT * FROM conversations WHERE id = ?').get(id) || null;
    },

    findConversationByPair(userId1, userId2) {
      const [a, b] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];
      return (
        db
          .prepare('SELECT * FROM conversations WHERE user_a_id = ? AND user_b_id = ?')
          .get(a, b) || null
      );
    },

    createConversation({ id, userId1, userId2, contextBanner, lastTime, nowMs }) {
      const [a, b] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO conversations (id, user_a_id, user_b_id, context_banner, last_time, last_message_ms, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, a, b, contextBanner || 'Verified 1:1 Chat', lastTime, nowMs, now);
      return this.findConversationById(id);
    },

    listConversationsForUser(userId) {
      return db
        .prepare(`
          SELECT * FROM conversations
          WHERE user_a_id = ? OR user_b_id = ?
          ORDER BY last_message_ms DESC
        `)
        .all(userId, userId);
    },

    listMessages(conversationId) {
      return db
        .prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at_ms ASC')
        .all(conversationId);
    },

    addMessage({ id, conversationId, senderId, text, timestampLabel, nowMs }) {
      db.prepare(`
        INSERT INTO messages (id, conversation_id, sender_id, text, timestamp_label, status, created_at_ms)
        VALUES (?, ?, ?, ?, ?, 'Delivered', ?)
      `).run(id, conversationId, senderId, text, timestampLabel, nowMs);
      db.prepare('UPDATE conversations SET last_time = ?, last_message_ms = ? WHERE id = ?').run(
        timestampLabel,
        nowMs,
        conversationId
      );
      return db.prepare('SELECT * FROM messages WHERE id = ?').get(id);
    },

    isBlockedEitherDirection(userId1, userId2) {
      const row = db
        .prepare(`
          SELECT 1 FROM user_blocks
          WHERE (blocker_id = ? AND blocked_id = ?)
             OR (blocker_id = ? AND blocked_id = ?)
          LIMIT 1
        `)
        .get(userId1, userId2, userId2, userId1);
      return Boolean(row);
    },

    hasUserBlocked(blockerId, blockedId) {
      const row = db
        .prepare('SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?')
        .get(blockerId, blockedId);
      return Boolean(row);
    },

    setBlock(blockerId, blockedId, blocked) {
      if (blocked) {
        db.prepare(
          'INSERT OR IGNORE INTO user_blocks (blocker_id, blocked_id, created_at) VALUES (?, ?, ?)'
        ).run(blockerId, blockedId, new Date().toISOString());
      } else {
        db.prepare('DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?').run(
          blockerId,
          blockedId
        );
      }
    },
  };
}
