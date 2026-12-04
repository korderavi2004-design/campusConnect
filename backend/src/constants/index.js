export const ROLES = Object.freeze({
  STUDENT: 'student',
  OWNER: 'owner',
  ADMIN: 'admin',
});

export const TRUST_LEVELS = Object.freeze({
  BASIC: 1,
  DOC_REVIEWED: 2,
  VERIFIED_STUDENT: 3,
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'active',
  AUTO_SUSPENDED: 'auto_suspended',
  BANNED: 'banned',
});

export const LISTING_STATUS = Object.freeze({
  OWNER_VERIFIED: 'Owner-Verified',
  PENDING: 'Pending Verification',
  REJECTED: 'Rejected',
});

export const HOUSING_TYPES = ['PG', 'Hostel', 'Flat'];

export const SLEEP_SCHEDULES = [
  'Early riser (6 AM – 10:30 PM)',
  'Flexible',
  'Night owl (After midnight)',
];

export const DIET_SMOKING_OPTIONS = [
  'Vegetarian · Non-smoker',
  'Any diet · Non-smoker',
  'No preference',
];

export const OTP_CONFIG = Object.freeze({
  EXPIRY_MS: 5 * 60 * 1000,
  RESEND_COOLDOWN_MS: 30 * 1000,
  MAX_RESENDS_PER_HOUR: 5,
  MAX_ATTEMPTS: 5,
});

export const UPLOAD_CONFIG = Object.freeze({
  MAX_BYTES: 5 * 1024 * 1024,
  ALLOWED_MIMES: new Set(['image/jpeg', 'image/png', 'application/pdf']),
  ALLOWED_EXTS: new Set(['.jpg', '.jpeg', '.png', '.pdf']),
});

export const AUTO_SUSPEND_THRESHOLD = Object.freeze({
  DISTINCT_REPORTERS: 3,
  WINDOW_MS: 7 * 24 * 60 * 60 * 1000,
});
