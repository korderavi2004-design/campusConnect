import { AppError } from '../utils/AppError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCollegeEmail(body) {
  const email = String(body?.collegeEmail || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 160) {
    throw AppError.unprocessable('Validation failed', [
      { field: 'collegeEmail', message: 'Enter a valid official college email address.' },
    ]);
  }
  return { collegeEmail: email };
}

export function validateCollegeEmailOtpVerify(body) {
  const { collegeEmail } = validateCollegeEmail(body);
  const otp = String(body?.otp || '').trim();
  if (!/^\d{6}$/.test(otp)) {
    throw AppError.unprocessable('Validation failed', [
      { field: 'otp', message: 'Enter the 6-digit OTP sent to your college inbox.' },
    ]);
  }
  return { collegeEmail, otp };
}
