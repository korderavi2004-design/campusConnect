import crypto from 'node:crypto';
import { withTransaction } from '../config/database.js';
import { OTP_CONFIG } from '../constants/index.js';
import { validateAndStorePrivateDocument } from '../integrations/storage.js';
import { toProfileDTO } from '../repositories/userRepository.js';
import { AppError } from '../utils/AppError.js';
import { generateNumericOtp, hashGovId, hashOtp, verifyOtpHash } from '../utils/crypto.js';

export function createVerificationService({
  db,
  config,
  userRepo,
  otpRepo,
  verificationRepo,
  adminRepo,
  notificationRepo,
}) {
  return {
    uploadDocument({ user, kind = 'admission_proof', originalName, mimeType, buffer, govIdNumber }) {
      const allowedKinds = new Set(['admission_proof', 'gov_id', 'selfie', 'property_deed']);
      if (!allowedKinds.has(kind)) {
        throw AppError.unprocessable('Invalid verification document kind');
      }

      const stored = validateAndStorePrivateDocument({
        storageDir: config.storageDir,
        originalName,
        mimeType,
        buffer,
      });

      return withTransaction(db, () => {
        const docId = `doc-${crypto.randomUUID()}`;
        const doc = verificationRepo.createDocument({
          id: docId,
          userId: user.id,
          kind,
          originalName: stored.originalName,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          sizeLabel: stored.sizeLabel,
          storageKey: stored.storageKey,
          sha256Hash: stored.sha256Hash,
        });

        let updatedUser = user;
        let reviewItem = null;

        if (kind === 'gov_id') {
          const rawIdKey = govIdNumber ? govIdNumber : stored.sha256Hash;
          const saltedHash = hashGovId(rawIdKey, config.govIdHashSalt);
          const duplicateUser = userRepo.findDuplicateGovId(saltedHash, user.id);
          userRepo.setGovIdHash(user.id, saltedHash);

          if (duplicateUser) {
            reviewItem = adminRepo.createReviewItem({
              id: `rev-${Date.now()}-${crypto.randomInt(100, 999)}`,
              kind: 'duplicate_id',
              title: 'Duplicate Gov ID Flagged',
              badgeText: 'Duplicate ID',
              badgeVariant: 'error',
              subtitle: `User #${user.id} matched hash of existing verified ID`,
              targetUserId: user.id,
              targetId: user.id,
              documentId: doc.id,
              docPreviewTitle: 'SHA-256 Government ID Hash Collision Alert',
              docPreviewDetails: `Account #${user.id} uploaded a government ID whose salted hash matches verified account #${duplicateUser.id}. Automated duplicate prevention triggered.`,
            });
          }
        }

        if (kind === 'admission_proof') {
          updatedUser = userRepo.updateAdmissionDocMeta(
            user.id,
            stored.originalName,
            `${stored.sizeLabel} · Uploaded just now`
          );

          reviewItem = adminRepo.createReviewItem({
            id: `rev-${Date.now()}-${crypto.randomInt(100, 999)}`,
            kind: 'document',
            title: `${user.name} · Updated Admission Document`,
            badgeText: stored.originalName,
            badgeVariant: 'neutral',
            subtitle: 'Submitted just now · Signed URL access logged',
            targetUserId: user.id,
            targetId: `${user.id} (${user.short_name})`,
            documentId: doc.id,
            docPreviewTitle: `Uploaded Student Verification Document — ${stored.originalName}`,
            docPreviewDetails: `Student: ${user.name} (${user.campus || user.college || 'Student'}) · File: ${stored.originalName} (${stored.sizeLabel}) · Stored encrypted in private object storage.`,
          });
        }

        return {
          document: {
            id: doc.id,
            kind: doc.kind,
            originalName: doc.original_name,
            sizeLabel: doc.size_label,
            status: doc.status,
            createdAt: doc.created_at,
          },
          reviewItem,
          profile: toProfileDTO(updatedUser),
        };
      });
    },

    requestCollegeEmailOtp({ user, collegeEmail }) {
      const nowMs = Date.now();
      const target = `${user.id}:${collegeEmail}`;

      const latest = otpRepo.findLatestActive(target, 'college_email');
      if (latest && nowMs - latest.last_sent_at < OTP_CONFIG.RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil(
          (OTP_CONFIG.RESEND_COOLDOWN_MS - (nowMs - latest.last_sent_at)) / 1000
        );
        throw AppError.rateLimited(`Please wait ${waitSec}s before resending college OTP.`);
      }

      const sentLastHour = otpRepo.countChallengesInWindow(
        target,
        'college_email',
        nowMs - 60 * 60 * 1000
      );
      if (sentLastHour >= OTP_CONFIG.MAX_RESENDS_PER_HOUR) {
        throw AppError.rateLimited('Maximum 5 college OTP requests per hour exceeded.');
      }

      const challengeId = `cotp-${crypto.randomUUID()}`;
      const otp = generateNumericOtp(6);
      const otpHash = hashOtp(otp, challengeId, config.jwtSecret);

      otpRepo.createChallenge({
        id: challengeId,
        purpose: 'college_email',
        target,
        userId: user.id,
        otpHash,
        maxAttempts: OTP_CONFIG.MAX_ATTEMPTS,
        expiresAt: nowMs + OTP_CONFIG.EXPIRY_MS,
        nowMs,
      });

      return {
        challengeId,
        collegeEmail,
        expiresInSec: Math.floor(OTP_CONFIG.EXPIRY_MS / 1000),
        resendCooldownSec: Math.floor(OTP_CONFIG.RESEND_COOLDOWN_MS / 1000),
        ...(config.otpDevEcho ? { devOtp: otp } : {}),
      };
    },

    verifyCollegeEmailOtp({ user, collegeEmail, otp }) {
      const nowMs = Date.now();
      const target = `${user.id}:${collegeEmail}`;
      const challenge = otpRepo.findLatestActive(target, 'college_email');

      if (!challenge) {
        throw AppError.unauthorized('No active college email OTP found. Request a new OTP.');
      }
      if (challenge.expires_at <= nowMs) {
        throw AppError.unauthorized('College OTP has expired. Request a new OTP.');
      }
      if (challenge.attempts >= challenge.max_attempts) {
        throw AppError.rateLimited('Maximum college OTP attempts exceeded.');
      }

      const isValid = verifyOtpHash(otp, challenge.id, challenge.otp_hash, config.jwtSecret);
      if (!isValid) {
        const updated = otpRepo.incrementAttempts(challenge.id);
        const remaining = Math.max(0, updated.max_attempts - updated.attempts);
        throw AppError.unauthorized(`Invalid college OTP. ${remaining} attempt(s) remaining.`);
      }

      return withTransaction(db, () => {
        otpRepo.markConsumed(challenge.id, nowMs);
        const updatedUser = userRepo.completeCollegeEmailVerification(user.id, collegeEmail);
        const notif = notificationRepo.create({
          id: `n-${Date.now()}-${crypto.randomInt(100, 999)}`,
          userId: user.id,
          title: 'Level 3 Verified Student unlocked',
          subtitle: `Verified ${collegeEmail} via 5-minute college OTP`,
          timeLabel: 'Just now',
          targetScreen: 'verification',
        });

        return {
          profile: toProfileDTO(updatedUser),
          notification: {
            id: notif.id,
            title: notif.title,
            subtitle: notif.subtitle,
            time: notif.time_label,
            read: Boolean(notif.read),
            targetScreen: notif.target_screen,
          },
        };
      });
    },
  };
}
