export function createOtpRepository(db) {
  return {
    countChallengesInWindow(target, purpose, sinceMs) {
      const row = db
        .prepare(
          'SELECT COUNT(*) AS count FROM otp_challenges WHERE target = ? AND purpose = ? AND created_at >= ?'
        )
        .get(target, purpose, sinceMs);
      return row.count;
    },

    findLatestActive(target, purpose) {
      return (
        db
          .prepare(`
            SELECT * FROM otp_challenges
            WHERE target = ? AND purpose = ? AND consumed_at IS NULL
            ORDER BY created_at DESC
            LIMIT 1
          `)
          .get(target, purpose) || null
      );
    },

    createChallenge({ id, purpose, target, userId = null, otpHash, maxAttempts, expiresAt, nowMs }) {
      db.prepare(`
        INSERT INTO otp_challenges (
          id, purpose, target, user_id, otp_hash, attempts, max_attempts,
          expires_at, last_sent_at, consumed_at, created_at
        ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, NULL, ?)
      `).run(id, purpose, target, userId, otpHash, maxAttempts, expiresAt, nowMs, nowMs);
      return db.prepare('SELECT * FROM otp_challenges WHERE id = ?').get(id);
    },

    incrementAttempts(id) {
      db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(id);
      return db.prepare('SELECT * FROM otp_challenges WHERE id = ?').get(id);
    },

    markConsumed(id, nowMs) {
      db.prepare('UPDATE otp_challenges SET consumed_at = ? WHERE id = ?').run(nowMs, id);
    },
  };
}
