import { DIET_SMOKING_OPTIONS, SLEEP_SCHEDULES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

export function validateProfilePatch(body) {
  const errors = [];
  const patch = {};

  const strFields = ['name', 'city', 'campus', 'branch', 'batch', 'college', 'hometown', 'moveInTarget'];
  for (const key of strFields) {
    if (body?.[key] !== undefined) {
      const val = String(body[key]).trim();
      if (val.length === 0 || val.length > 120) {
        errors.push({ field: key, message: `${key} must be between 1 and 120 characters.` });
      } else {
        patch[key] = val;
      }
    }
  }

  if (body?.bio !== undefined) {
    const bio = String(body.bio).trim();
    if (bio.length > 500) {
      errors.push({ field: 'bio', message: 'Bio must not exceed 500 characters.' });
    } else {
      patch.bio = bio;
    }
  }

  if (body?.budgetMonthly !== undefined) {
    const budget = Number(body.budgetMonthly);
    if (!Number.isFinite(budget) || budget < 3000 || budget > 200000) {
      errors.push({ field: 'budgetMonthly', message: 'Budget must be between ₹3,000 and ₹2,00,000.' });
    } else {
      patch.budgetMonthly = Math.round(budget);
    }
  }

  if (body?.sleepSchedule !== undefined) {
    if (!SLEEP_SCHEDULES.includes(body.sleepSchedule)) {
      errors.push({ field: 'sleepSchedule', message: 'Invalid sleep schedule option.' });
    } else {
      patch.sleepSchedule = body.sleepSchedule;
    }
  }

  if (body?.dietSmoking !== undefined) {
    if (!DIET_SMOKING_OPTIONS.includes(body.dietSmoking)) {
      errors.push({ field: 'dietSmoking', message: 'Invalid dietary & smoking option.' });
    } else {
      patch.dietSmoking = body.dietSmoking;
    }
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return patch;
}
