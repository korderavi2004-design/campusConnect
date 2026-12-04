export function createAdminRepository(db) {
  return {
    listReviewQueue(search = '') {
      const q = search.trim().toLowerCase();
      if (!q) {
        return db.prepare('SELECT * FROM review_queue ORDER BY created_at DESC').all();
      }
      const like = `%${q}%`;
      return db
        .prepare(`
          SELECT * FROM review_queue
          WHERE LOWER(title) LIKE ?
             OR LOWER(subtitle) LIKE ?
             OR LOWER(badge_text) LIKE ?
             OR LOWER(target_id) LIKE ?
          ORDER BY created_at DESC
        `)
        .all(like, like, like, like);
    },

    findReviewItemById(id) {
      return db.prepare('SELECT * FROM review_queue WHERE id = ?').get(id) || null;
    },

    createReviewItem({
      id,
      kind,
      title,
      badgeText,
      badgeVariant,
      subtitle,
      targetUserId = null,
      targetId,
      documentId = null,
      relatedListingId = null,
      docPreviewTitle,
      docPreviewDetails,
    }) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO review_queue (
          id, kind, title, badge_text, badge_variant, subtitle, target_user_id, target_id,
          document_id, related_listing_id, doc_preview_title, doc_preview_details, status, resolution_note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, ?)
      `).run(
        id,
        kind,
        title,
        badgeText,
        badgeVariant,
        subtitle,
        targetUserId,
        targetId,
        documentId,
        relatedListingId,
        docPreviewTitle,
        docPreviewDetails,
        now
      );
      return this.findReviewItemById(id);
    },

    resolveReviewItem(id, status, resolutionNote) {
      db.prepare('UPDATE review_queue SET status = ?, resolution_note = ? WHERE id = ?').run(
        status,
        resolutionNote,
        id
      );
      return this.findReviewItemById(id);
    },

    listReports(search = '') {
      const q = search.trim().toLowerCase();
      if (!q) {
        return db.prepare('SELECT * FROM moderation_reports ORDER BY updated_at DESC').all();
      }
      const like = `%${q}%`;
      return db
        .prepare(`
          SELECT * FROM moderation_reports
          WHERE LOWER(account_id) LIKE ?
             OR LOWER(account_label) LIKE ?
             OR LOWER(summary) LIKE ?
          ORDER BY updated_at DESC
        `)
        .all(like, like, like);
    },

    findReportById(id) {
      return db.prepare('SELECT * FROM moderation_reports WHERE id = ?').get(id) || null;
    },

    findReportByAccountId(accountId) {
      return (
        db.prepare('SELECT * FROM moderation_reports WHERE account_id = ?').get(accountId) || null
      );
    },

    upsertReport({ id, accountId, accountLabel, status, summary, reporterCount }) {
      const now = new Date().toISOString();
      const existing = this.findReportByAccountId(accountId);
      if (existing) {
        db.prepare(`
          UPDATE moderation_reports
          SET status = ?, summary = ?, reporter_count = ?, updated_at = ?
          WHERE id = ?
        `).run(status, summary, reporterCount, now, existing.id);
        return this.findReportById(existing.id);
      }
      db.prepare(`
        INSERT INTO moderation_reports (id, account_id, account_label, status, summary, reporter_count, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, accountId, accountLabel, status, summary, reporterCount, now);
      return this.findReportById(id);
    },

    updateReportStatus(id, status) {
      const now = new Date().toISOString();
      db.prepare('UPDATE moderation_reports SET status = ?, updated_at = ? WHERE id = ?').run(
        status,
        now,
        id
      );
      return this.findReportById(id);
    },

    addReportEvent({ id, reportId, reporterId, targetAccountId, reason, nowMs }) {
      db.prepare(`
        INSERT INTO report_events (id, report_id, reporter_id, target_account_id, reason, created_at_ms)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, reportId, reporterId, targetAccountId, reason, nowMs);
    },

    countDistinctReportersInWindow(targetAccountId, sinceMs) {
      const row = db
        .prepare(`
          SELECT COUNT(DISTINCT reporter_id) AS count
          FROM report_events
          WHERE target_account_id = ? AND created_at_ms >= ?
        `)
        .get(targetAccountId, sinceMs);
      return row.count;
    },

    appendAuditLog({ id, timestamp, adminId, target, decision, decisionTone, reason, nowMs }) {
      db.prepare(`
        INSERT INTO audit_logs (id, timestamp, admin_id, target, decision, decision_tone, reason, created_at_ms)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, timestamp, adminId, target, decision, decisionTone, reason, nowMs);
      return db.prepare('SELECT * FROM audit_logs WHERE id = ?').get(id);
    },

    listAuditLogs(search = '') {
      const q = search.trim().toLowerCase();
      if (!q) {
        return db.prepare('SELECT * FROM audit_logs ORDER BY created_at_ms DESC').all();
      }
      const like = `%${q}%`;
      return db
        .prepare(`
          SELECT * FROM audit_logs
          WHERE LOWER(target) LIKE ?
             OR LOWER(admin_id) LIKE ?
             OR LOWER(decision) LIKE ?
             OR LOWER(reason) LIKE ?
          ORDER BY created_at_ms DESC
        `)
        .all(like, like, like, like);
    },
  };
}
