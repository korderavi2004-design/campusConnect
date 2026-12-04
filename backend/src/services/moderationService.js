import crypto from 'node:crypto';
import { withTransaction } from '../config/database.js';
import { ACCOUNT_STATUS, AUTO_SUSPEND_THRESHOLD, LISTING_STATUS } from '../constants/index.js';
import { readPrivateDocument } from '../integrations/storage.js';
import { AppError } from '../utils/AppError.js';
import { signDocumentToken, verifyDocumentToken } from '../utils/crypto.js';
import { formatNowTimestamp } from '../utils/response.js';

function toReviewQueueDTO(row) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    badgeText: row.badge_text,
    badgeVariant: row.badge_variant,
    subtitle: row.subtitle,
    targetId: row.target_id,
    docPreviewTitle: row.doc_preview_title,
    docPreviewDetails: row.doc_preview_details,
    status: row.status,
    resolutionNote: row.resolution_note || undefined,
    relatedListingId: row.related_listing_id || undefined,
    documentId: row.document_id || undefined,
  };
}

function toReportDTO(row) {
  return {
    id: row.id,
    accountId: row.account_id,
    accountLabel: row.account_label,
    status: row.status,
    summary: row.summary,
    reporterCount: row.reporter_count,
  };
}

function toAuditDTO(row) {
  return {
    id: row.id,
    timestamp: row.timestamp,
    adminId: row.admin_id,
    target: row.target,
    decision: row.decision,
    decisionTone: row.decision_tone,
    reason: row.reason,
  };
}

export function createModerationService({
  db,
  config,
  userRepo,
  housingRepo,
  chatRepo,
  verificationRepo,
  adminRepo,
  notificationRepo,
}) {
  function appendAudit({ adminId, target, decision, decisionTone, reason }) {
    const nowMs = Date.now();
    const row = adminRepo.appendAuditLog({
      id: `aud-${nowMs}-${crypto.randomInt(100, 999)}`,
      timestamp: formatNowTimestamp(new Date(nowMs)),
      adminId,
      target,
      decision,
      decisionTone,
      reason,
      nowMs,
    });
    return toAuditDTO(row);
  }

  return {
    submitUserReport({ reporter, targetId, targetName, reason, alsoBlock }) {
      const normalizedTarget = targetId.trim();
      if (normalizedTarget === reporter.id) {
        throw AppError.badRequest('Cannot report your own account');
      }

      return withTransaction(db, () => {
        const nowMs = Date.now();
        const existingReport = adminRepo.findReportByAccountId(normalizedTarget);
        const reportId = existingReport ? existingReport.id : `rep-${nowMs}-${crypto.randomInt(100, 999)}`;

        // Ensure parent moderation_reports row exists before adding report_events FK
        if (!existingReport) {
          adminRepo.upsertReport({
            id: reportId,
            accountId: normalizedTarget,
            accountLabel: `${targetName} (#${normalizedTarget.toUpperCase()})`,
            status: 'Under Review',
            summary: `Student report filed by ${reporter.short_name}: "${reason}". Queued for moderator inspection.`,
            reporterCount: 1,
          });
        }

        adminRepo.addReportEvent({
          id: `re-${nowMs}-${crypto.randomInt(100, 999)}`,
          reportId,
          reporterId: reporter.id,
          targetAccountId: normalizedTarget,
          reason,
          nowMs,
        });

        const distinctCount = adminRepo.countDistinctReportersInWindow(
          normalizedTarget,
          nowMs - AUTO_SUSPEND_THRESHOLD.WINDOW_MS
        );

        const autoSuspended = distinctCount >= AUTO_SUSPEND_THRESHOLD.DISTINCT_REPORTERS;
        const nextStatus = autoSuspended ? 'Auto-Suspended' : 'Under Review';
        const summary = autoSuspended
          ? `${distinctCount} distinct student reporters within 7 days (${reason}). Active JWT sessions revoked.`
          : `Student report filed by ${reporter.short_name}: "${reason}". Queued for moderator inspection.`;

        const reportRow = adminRepo.upsertReport({
          id: reportId,
          accountId: normalizedTarget,
          accountLabel: existingReport
            ? existingReport.account_label
            : `${targetName} (#${normalizedTarget.toUpperCase()})`,
          status: nextStatus,
          summary,
          reporterCount: distinctCount,
        });

        const targetUser = userRepo.findById(normalizedTarget);
        if (autoSuspended && targetUser) {
          userRepo.setAccountStatus(targetUser.id, ACCOUNT_STATUS.AUTO_SUSPENDED, true);
        }

        let blocked = false;
        if (alsoBlock && targetUser) {
          chatRepo.setBlock(reporter.id, targetUser.id, true);
          blocked = true;
        }

        return {
          report: toReportDTO(reportRow),
          autoSuspended,
          blocked,
        };
      });
    },

    getAdminOverview({ q = '' }) {
      const reviewQueue = adminRepo.listReviewQueue(q).map(toReviewQueueDTO);
      const reports = adminRepo.listReports(q).map(toReportDTO);
      const auditLog = adminRepo.listAuditLogs(q).map(toAuditDTO);
      return { reviewQueue, reports, auditLog };
    },

    viewReviewDocument({ admin, itemId }) {
      const item = adminRepo.findReviewItemById(itemId);
      if (!item) {
        throw AppError.notFound('Review queue item not found');
      }

      const auditEntry = appendAudit({
        adminId: admin.id,
        target: item.target_id,
        decision: 'View Document',
        decisionTone: 'neutral',
        reason: `Signed URL opened (${item.badge_text})`,
      });

      let signedUrl = null;
      let expiresAt = null;
      if (item.document_id) {
        const token = signDocumentToken(item.document_id, admin.id, config.docSigningSecret, 120);
        signedUrl = `/api/v1/admin/documents/${item.document_id}/download?token=${encodeURIComponent(token)}`;
        expiresAt = new Date(Date.now() + 120 * 1000).toISOString();
      }

      return {
        item: toReviewQueueDTO(item),
        signedUrl,
        expiresAt,
        auditEntry,
      };
    },

    downloadSignedDocument({ docId, token }) {
      const payload = verifyDocumentToken(token, config.docSigningSecret);
      if (!payload || payload.sub !== docId) {
        throw AppError.unauthorized('Invalid or expired signed document URL');
      }
      const doc = verificationRepo.findDocumentById(docId);
      if (!doc) {
        throw AppError.notFound('Verification document not found');
      }
      const buffer = readPrivateDocument(config.storageDir, doc.storage_key);
      return {
        buffer,
        mimeType: doc.mime_type,
        originalName: doc.original_name,
      };
    },

    resolveReviewItem({ admin, itemId, status, decision, reason, tone }) {
      const item = adminRepo.findReviewItemById(itemId);
      if (!item) {
        throw AppError.notFound('Review queue item not found');
      }
      if (item.status !== 'pending') {
        throw AppError.conflict('Review queue item has already been resolved');
      }

      return withTransaction(db, () => {
        const updatedItem = adminRepo.resolveReviewItem(itemId, status, `${decision} · ${reason}`);

        if (item.kind === 'listing' && item.related_listing_id) {
          if (status === 'approved') {
            housingRepo.setListingStatus(item.related_listing_id, LISTING_STATUS.OWNER_VERIFIED, true);
          } else if (status === 'rejected') {
            housingRepo.setListingStatus(item.related_listing_id, LISTING_STATUS.REJECTED, false);
          }
        }

        if (item.kind === 'document' && item.document_id) {
          verificationRepo.updateDocumentStatus(
            item.document_id,
            status === 'approved' ? 'approved' : 'rejected'
          );
        }

        if (item.kind === 'document' && status === 'approved' && item.target_user_id) {
          const targetUser = userRepo.findById(item.target_user_id);
          if (targetUser && targetUser.trust_level < 2) {
            userRepo.setTrustLevel(targetUser.id, 2);
          }
          if (targetUser) {
            notificationRepo.create({
              id: `n-${Date.now()}-${crypto.randomInt(100, 999)}`,
              userId: targetUser.id,
              title: `Level 2 Admission Proof approved by ${admin.id}`,
              subtitle: 'Roommate matching and posting unlocked on your account',
              timeLabel: 'Just now',
              targetScreen: 'verification',
            });
          }
        }

        if (item.kind === 'duplicate_id' && status === 'suspended' && item.target_user_id) {
          const targetUser = userRepo.findById(item.target_user_id);
          if (targetUser) {
            userRepo.setAccountStatus(targetUser.id, ACCOUNT_STATUS.AUTO_SUSPENDED, true);
          }
        }

        const auditEntry = appendAudit({
          adminId: admin.id,
          target: item.target_id,
          decision,
          decisionTone: tone,
          reason,
        });

        return {
          item: toReviewQueueDTO(updatedItem),
          auditEntry,
        };
      });
    },

    resolveReport({ admin, reportId, status, decision, reason }) {
      const report = adminRepo.findReportById(reportId);
      if (!report) {
        throw AppError.notFound('Moderation report not found');
      }

      return withTransaction(db, () => {
        const updatedReport = adminRepo.updateReportStatus(reportId, status);
        const targetUser = userRepo.findById(report.account_id);
        if (targetUser) {
          if (status === 'Banned') {
            userRepo.setAccountStatus(targetUser.id, ACCOUNT_STATUS.BANNED, true);
          } else if (status === 'Reinstated') {
            userRepo.setAccountStatus(targetUser.id, ACCOUNT_STATUS.ACTIVE, false);
          }
        }

        const auditEntry = appendAudit({
          adminId: admin.id,
          target: report.account_id,
          decision,
          decisionTone: status === 'Banned' ? 'error' : 'secondary',
          reason,
        });

        return {
          report: toReportDTO(updatedReport),
          auditEntry,
        };
      });
    },
  };
}
