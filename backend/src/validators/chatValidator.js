import { AppError } from '../utils/AppError.js';

export function validateOpenConversation(body) {
  const participantId = String(body?.participantId || '').trim();
  if (!participantId) {
    throw AppError.unprocessable('Validation failed', [
      { field: 'participantId', message: 'participantId is required.' },
    ]);
  }
  const contextBanner = body?.contextBanner ? String(body.contextBanner).trim().slice(0, 160) : '';
  return { participantId, contextBanner };
}

export function validateSendMessage(body) {
  const text = String(body?.text || '').trim();
  if (!text || text.length > 2000) {
    throw AppError.unprocessable('Validation failed', [
      { field: 'text', message: 'Message must be between 1 and 2000 characters.' },
    ]);
  }
  return { text };
}

export function validateBlockToggle(body) {
  if (typeof body?.blocked !== 'boolean') {
    throw AppError.unprocessable('Validation failed', [
      { field: 'blocked', message: 'blocked must be a boolean.' },
    ]);
  }
  return { blocked: body.blocked };
}
