import { HOUSING_TYPES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

export function validateCreateListing(body) {
  const errors = [];
  const title = String(body?.title || '').trim();
  const type = String(body?.type || '').trim();
  const rentMonthly = Number(body?.rentMonthly);
  const deposit = Number(body?.deposit ?? 0);
  const distance = String(body?.distance || '').trim();
  const locality = String(body?.locality || '').trim();
  const roomSummary = String(body?.roomSummary || '').trim();
  const bedsAvailable = Number(body?.bedsAvailable);
  const description = String(body?.description || '').trim();

  if (title.length < 3 || title.length > 120) {
    errors.push({ field: 'title', message: 'Property name must be 3–120 characters.' });
  }
  if (!HOUSING_TYPES.includes(type)) {
    errors.push({ field: 'type', message: 'Type must be PG, Hostel, or Flat.' });
  }
  if (!Number.isFinite(rentMonthly) || rentMonthly < 2000 || rentMonthly > 200000) {
    errors.push({ field: 'rentMonthly', message: 'Monthly rent must be ₹2,000–₹2,00,000.' });
  }
  if (!Number.isFinite(deposit) || deposit < 0 || deposit > 500000) {
    errors.push({ field: 'deposit', message: 'Deposit must be ₹0–₹5,00,000.' });
  }
  if (!Number.isInteger(bedsAvailable) || bedsAvailable < 1 || bedsAvailable > 500) {
    errors.push({ field: 'bedsAvailable', message: 'Beds available must be an integer >= 1.' });
  }
  if (!distance || distance.length > 160) {
    errors.push({ field: 'distance', message: 'Distance from campus is required.' });
  }
  if (!locality || locality.length > 160) {
    errors.push({ field: 'locality', message: 'Locality is required.' });
  }
  if (!roomSummary || roomSummary.length > 120) {
    errors.push({ field: 'roomSummary', message: 'Room format summary is required.' });
  }
  if (description.length > 1000) {
    errors.push({ field: 'description', message: 'Description must not exceed 1000 chars.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }

  return {
    title,
    type,
    rentMonthly: Math.round(rentMonthly),
    deposit: Math.round(deposit),
    distance,
    locality,
    roomSummary,
    bedsAvailable,
    description,
  };
}

export function validateUpdateListing(body) {
  const errors = [];
  const patch = {};

  if (body?.rentMonthly !== undefined) {
    const rent = Number(body.rentMonthly);
    if (!Number.isFinite(rent) || rent < 2000 || rent > 200000) {
      errors.push({ field: 'rentMonthly', message: 'Monthly rent must be ₹2,000–₹2,00,000.' });
    } else {
      patch.rentMonthly = Math.round(rent);
    }
  }
  if (body?.bedsAvailable !== undefined) {
    const beds = Number(body.bedsAvailable);
    if (!Number.isInteger(beds) || beds < 0 || beds > 500) {
      errors.push({ field: 'bedsAvailable', message: 'Beds available must be >= 0.' });
    } else {
      patch.bedsAvailable = beds;
    }
  }
  if (body?.roomSummary !== undefined) {
    const summary = String(body.roomSummary).trim();
    if (!summary || summary.length > 120) {
      errors.push({ field: 'roomSummary', message: 'Room summary must be 1–120 characters.' });
    } else {
      patch.roomSummary = summary;
    }
  }
  if (body?.description !== undefined) {
    const desc = String(body.description).trim();
    if (desc.length > 1000) {
      errors.push({ field: 'description', message: 'Description must not exceed 1000 chars.' });
    } else {
      patch.description = desc;
    }
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return patch;
}
