export function createMatchingRepository(db) {
  return {
    listSentRequestIds(senderId) {
      const rows = db
        .prepare('SELECT receiver_id FROM roommate_requests WHERE sender_id = ?')
        .all(senderId);
      return rows.map((r) => r.receiver_id);
    },

    countIncomingRequests(receiverId) {
      const row = db
        .prepare("SELECT COUNT(*) AS count FROM roommate_requests WHERE receiver_id = ? AND status = 'pending'")
        .get(receiverId);
      return row.count;
    },

    findRequest(senderId, receiverId) {
      return (
        db
          .prepare('SELECT * FROM roommate_requests WHERE sender_id = ? AND receiver_id = ?')
          .get(senderId, receiverId) || null
      );
    },

    createRequest({ id, senderId, receiverId }) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO roommate_requests (id, sender_id, receiver_id, status, created_at)
        VALUES (?, ?, ?, 'pending', ?)
      `).run(id, senderId, receiverId, now);
      return db.prepare('SELECT * FROM roommate_requests WHERE id = ?').get(id);
    },
  };
}
