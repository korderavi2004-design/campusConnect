import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_CONFIG } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';

function detectMagicMime(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  return null;
}

export function validateAndStorePrivateDocument({ storageDir, originalName, mimeType, buffer }) {
  if (!originalName || typeof originalName !== 'string') {
    throw AppError.badRequest('File name is required');
  }
  const safeOriginal = path.basename(originalName).replace(/[^\w.\-() ]+/g, '_');
  const ext = path.extname(safeOriginal).toLowerCase();
  if (!UPLOAD_CONFIG.ALLOWED_EXTS.has(ext)) {
    throw AppError.unprocessable(`Rejected "${safeOriginal}": only JPG, PNG, or PDF files are accepted.`);
  }
  if (mimeType && !UPLOAD_CONFIG.ALLOWED_MIMES.has(mimeType)) {
    throw AppError.unprocessable(`Rejected "${safeOriginal}": unsupported MIME type.`);
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw AppError.badRequest('Uploaded file is empty');
  }
  if (buffer.length > UPLOAD_CONFIG.MAX_BYTES) {
    throw AppError.unprocessable(`Rejected "${safeOriginal}": file exceeds the 5 MB size limit.`);
  }

  const detectedMime = detectMagicMime(buffer);
  if (!detectedMime || !UPLOAD_CONFIG.ALLOWED_MIMES.has(detectedMime)) {
    throw AppError.unprocessable(
      `Rejected "${safeOriginal}": file signature does not match JPG, PNG, or PDF.`
    );
  }

  fs.mkdirSync(storageDir, { recursive: true });
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.resolve(storageDir, storageKey);
  if (!fullPath.startsWith(path.resolve(storageDir) + path.sep)) {
    throw AppError.badRequest('Invalid storage path');
  }

  fs.writeFileSync(fullPath, buffer);
  const sha256Hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const sizeLabel = `${Math.max(0.1, buffer.length / (1024 * 1024)).toFixed(1)} MB`;

  return {
    originalName: safeOriginal,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
    sizeLabel,
    storageKey,
    sha256Hash,
  };
}

export function readPrivateDocument(storageDir, storageKey) {
  const safeKey = path.basename(storageKey);
  const fullPath = path.resolve(storageDir, safeKey);
  if (!fullPath.startsWith(path.resolve(storageDir) + path.sep) || !fs.existsSync(fullPath)) {
    throw AppError.notFound('Stored verification document not found');
  }
  return fs.readFileSync(fullPath);
}
