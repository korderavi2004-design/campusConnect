import { AppError } from '../utils/AppError.js';

export function validateSubmitReport(body) {
  const errors = [];
  const targetId = String(body?.targetId || '').trim();
  const targetName = String(body?.targetName || '').trim();
  const reason = String(body?.reason || '').trim();
  const alsoBlock = Boolean(body?.alsoBlock);

  if (!targetId || targetId.length > 80) {
    errors.push({ field: 'targetId', message: 'targetId is required.' });
  }
  if (!targetName || targetName.length > 120) {
    errors.push({ field: 'targetName', message: 'targetName is required.' });
  }
  if (reason.length < 3 || reason.length > 500) {
    errors.push({ field: 'reason', message: 'Report reason must be 3–500 characters.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return { targetId, targetName, reason, alsoBlock };
}

export function validateResolveReviewItem(body) {
  const allowedStatuses = new Set(['approved', 'rejected', 'suspended', 'cleared']);
  const allowedTones = new Set(['secondary', 'error', 'neutral']);
  const errors = [];

  const status = String(body?.status || '').trim();
  const decision = String(body?.decision || '').trim();
  const reason = String(body?.reason || '').trim();
  const tone = body?.tone ? String(body.tone).trim() : status === 'rejected' || status === 'suspended' ? 'error' : 'secondary';

  if (!allowedStatuses.has(status)) {
    errors.push({ field: 'status', message: 'Invalid review resolution status.' });
  }
  if (!decision || decision.length > 120) {
    errors.push({ field: 'decision', message: 'Decision label is required.' });
  }
  if (reason.length < 3 || reason.length > 500) {
    errors.push({ field: 'reason', message: 'Reason must be 3–500 characters.' });
  }
  if (!allowedTones.has(tone)) {
    errors.push({ field: 'tone', message: 'Invalid decision tone.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return { status, decision, reason, tone };
}

export function validateResolveReport(body) {
  const errors = [];
  const status = String(body?.status || '').trim();
  const decision = String(body?.decision || '').trim();
  const reason = String(body?.reason || '').trim();

  if (status !== 'Banned' && status !== 'Reinstated') {
    errors.push({ field: 'status', message: 'Status must be Banned or Reinstated.' });
  }
  if (!decision || decision.length > 120) {
    errors.push({ field: 'decision', message: 'Decision label is required.' });
  }
  if (reason.length < 3 || reason.length > 500) {
    errors.push({ field: 'reason', message: 'Reason must be 3–500 characters.' });
  }

  if (errors.length > 0) {
    throw AppError.unprocessable('Validation failed', errors);
  }
  return { status, decision, reason };
}
