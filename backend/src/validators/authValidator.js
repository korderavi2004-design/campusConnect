import { AppError } from '../utils/AppError.js';

export function validateOtpRequest(body) {
  const errors = [];
  const mobile = String(body?.mobile || '').trim();
  const role = body?.role !== undefined ? String(body.role).trim() : undefined;
  const name = body?.name !== undefined ? String(body.name).trim() : undefined;

  if (!/^\d{10}$/.test(mobile)) {
    errors.push({ field: 'mobile', message: 'Please enter a valid 10-digit mobile number.' });
  }
  if (role !== undefined && role !== 'student' && role !== 'owner' && role !== 'admin') {
    errors.push({ field: 'role', message: 'Role must be student or owner.' });
  }
  if (name !== undefined && (name.length < 2 || name.length > 80)) {
    errors.push({ field: 'name', message: 'Full name must be between 2 and 80 characters.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return { mobile, role, name };
}

export function validateOtpVerify(body) {
  const errors = [];
  const mobile = String(body?.mobile || '').trim();
  const otp = String(body?.otp || '').trim();
  const role = body?.role !== undefined ? String(body.role).trim() : 'student';
  const name = body?.name !== undefined ? String(body.name).trim() : '';

  if (!/^\d{10}$/.test(mobile)) {
    errors.push({ field: 'mobile', message: 'Please enter a valid 10-digit mobile number.' });
  }
  if (!/^\d{6}$/.test(otp)) {
    errors.push({ field: 'otp', message: 'Please enter the 6-digit OTP.' });
  }
  if (role !== 'student' && role !== 'owner' && role !== 'admin') {
    errors.push({ field: 'role', message: 'Role must be student or owner.' });
  }
  if (name && (name.length < 2 || name.length > 80)) {
    errors.push({ field: 'name', message: 'Full name must be between 2 and 80 characters.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return { mobile, otp, role, name };
}
