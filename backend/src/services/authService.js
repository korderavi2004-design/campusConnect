import crypto from 'node:crypto';
import { ACCOUNT_STATUS, OTP_CONFIG } from '../constants/index.js';
import { toProfileDTO } from '../repositories/userRepository.js';
import { AppError } from '../utils/AppError.js';
import { generateNumericOtp, hashOtp, signJwt, verifyOtpHash } from '../utils/crypto.js';

export function createAuthService({ config, userRepo, otpRepo }) {
  return {
    requestMobileOtp({ mobile, role, name }) {
      const existingUser = userRepo.findByMobile(mobile);

      if (existingUser) {
        if (existingUser.account_status !== ACCOUNT_STATUS.ACTIVE) {
          throw AppError.forbidden(
            `Account is ${existingUser.account_status.replace('_', ' ')}`,
            'ACCOUNT_SUSPENDED'
          );
        }
        if (role && existingUser.role !== role) {
          throw AppError.conflict(
            `Mobile number is already registered as ${existingUser.role}`
          );
        }
      }

      const nowMs = Date.now();
      const latest = otpRepo.findLatestActive(mobile, 'mobile_auth');
      if (latest && nowMs - latest.last_sent_at < OTP_CONFIG.RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil(
          (OTP_CONFIG.RESEND_COOLDOWN_MS - (nowMs - latest.last_sent_at)) / 1000
        );
        throw AppError.rateLimited(`Please wait ${waitSec}s before requesting another OTP.`);
      }

      const sentLastHour = otpRepo.countChallengesInWindow(
        mobile,
        'mobile_auth',
        nowMs - 60 * 60 * 1000
      );
      if (sentLastHour >= OTP_CONFIG.MAX_RESENDS_PER_HOUR) {
        throw AppError.rateLimited('Maximum 5 OTP requests per hour exceeded.');
      }

      const challengeId = `otp-${crypto.randomUUID()}`;
      const otp = generateNumericOtp(6);
      const otpHash = hashOtp(otp, challengeId, config.jwtSecret);

      otpRepo.createChallenge({
        id: challengeId,
        purpose: 'mobile_auth',
        target: mobile,
        userId: existingUser ? existingUser.id : null,
        otpHash,
        maxAttempts: OTP_CONFIG.MAX_ATTEMPTS,
        expiresAt: nowMs + OTP_CONFIG.EXPIRY_MS,
        nowMs,
      });

      const resendsRemaining = Math.max(0, OTP_CONFIG.MAX_RESENDS_PER_HOUR - (sentLastHour + 1));

      return {
        challengeId,
        expiresInSec: Math.floor(OTP_CONFIG.EXPIRY_MS / 1000),
        resendCooldownSec: Math.floor(OTP_CONFIG.RESEND_COOLDOWN_MS / 1000),
        resendsRemaining,
        ...(config.otpDevEcho ? { devOtp: otp } : {}),
      };
    },

    verifyMobileOtp({ mobile, otp, role = 'student', name }) {
      const nowMs = Date.now();
      const challenge = otpRepo.findLatestActive(mobile, 'mobile_auth');

      if (!challenge) {
        throw AppError.unauthorized('No active OTP challenge found. Request a new OTP.');
      }
      if (challenge.expires_at <= nowMs) {
        throw AppError.unauthorized('OTP has expired. Please request a new one.');
      }
      if (challenge.attempts >= challenge.max_attempts) {
        throw AppError.rateLimited('Maximum OTP verification attempts exceeded.');
      }

      const isValid = verifyOtpHash(otp, challenge.id, challenge.otp_hash, config.jwtSecret);
      if (!isValid) {
        const updated = otpRepo.incrementAttempts(challenge.id);
        const remaining = Math.max(0, updated.max_attempts - updated.attempts);
        throw AppError.unauthorized(`Invalid OTP. ${remaining} attempt(s) remaining.`);
      }

      otpRepo.markConsumed(challenge.id, nowMs);

      let user = userRepo.findByMobile(mobile);
      if (!user) {
        if (!name || name.trim().length < 2) {
          throw AppError.unprocessable('Full name is required for new accounts.', [
            { field: 'name', message: 'Please enter your full name.' },
          ]);
        }
        if (role === 'admin') {
          throw AppError.forbidden('Cannot self-register as admin');
        }
        const prefix = role === 'owner' ? 'OWN' : 'USR';
        const userId = `${prefix}-${crypto.randomInt(1000, 9999)}${Date.now().toString().slice(-2)}`;
        user = userRepo.createUser({
          id: userId,
          role,
          name: name.trim(),
          mobile,
          mobileMasked: `+91 ••••••${mobile.slice(-4)}`,
        });
      } else {
        if (user.account_status !== ACCOUNT_STATUS.ACTIVE) {
          throw AppError.forbidden(
            `Account is ${user.account_status.replace('_', ' ')}`,
            'ACCOUNT_SUSPENDED'
          );
        }
        if (name && name.trim().length >= 2 && name.trim() !== user.name) {
          user = userRepo.updateProfile(user.id, { name: name.trim() });
        }
      }

      const token = signJwt(
        {
          sub: user.id,
          role: user.role,
          tokenVersion: user.token_version,
        },
        config.jwtSecret,
        config.jwtExpiresInSec
      );

      return {
        token,
        user: toProfileDTO(user),
      };
    },

    getCurrentUser(user) {
      return toProfileDTO(user);
    },

    logout(user) {
      userRepo.incrementTokenVersion(user.id);
      return { loggedOut: true };
    },
  };
}
