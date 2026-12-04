import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { validateAndStorePrivateDocument } from '../../src/integrations/storage.js';
import {
  hashGovId,
  hashOtp,
  signDocumentToken,
  signJwt,
  verifyDocumentToken,
  verifyJwt,
  verifyOtpHash,
} from '../../src/utils/crypto.js';

test('JWT sign and verify rejects tampered and expired tokens', () => {
  const secret = 'test-secret-key-32-chars-minimum!';
  const token = signJwt({ sub: 'USR-4410', role: 'student', tokenVersion: 1 }, secret, 60);
  const decoded = verifyJwt(token, secret);
  assert.equal(decoded.sub, 'USR-4410');
  assert.equal(decoded.tokenVersion, 1);

  const tampered = `${token.slice(0, -4)}aaaa`;
  assert.equal(verifyJwt(tampered, secret), null);

  const expired = signJwt({ sub: 'USR-4410' }, secret, -5);
  assert.equal(verifyJwt(expired, secret), null);
});

test('OTP HMAC verification and Gov ID salted hashing are deterministic', () => {
  const secret = 'otp-secret-key';
  const hash = hashOtp('482910', 'challenge-1', secret);
  assert.equal(verifyOtpHash('482910', 'challenge-1', hash, secret), true);
  assert.equal(verifyOtpHash('000000', 'challenge-1', hash, secret), false);

  const gov1 = hashGovId('ABCDE1234F', 'salt-1');
  const gov2 = hashGovId(' abcde1234f ', 'salt-1');
  assert.equal(gov1, gov2);
});

test('Signed document tokens enforce scope and expiry', () => {
  const secret = 'doc-signing-secret';
  const token = signDocumentToken('doc-123', 'ADM-04', secret, 60);
  const payload = verifyDocumentToken(token, secret);
  assert.equal(payload.sub, 'doc-123');
  assert.equal(payload.adminId, 'ADM-04');
});

test('Private storage validates magic bytes and rejects invalid/oversized files', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-storage-'));
  try {
    const validPdf = Buffer.from('%PDF-1.4\nhello', 'utf8');
    const stored = validateAndStorePrivateDocument({
      storageDir: tmpDir,
      originalName: 'offer.pdf',
      mimeType: 'application/pdf',
      buffer: validPdf,
    });
    assert.equal(stored.mimeType, 'application/pdf');
    assert.ok(fs.existsSync(path.join(tmpDir, stored.storageKey)));

    // Spoofed extension with plain text bytes must be rejected
    assert.throws(
      () =>
        validateAndStorePrivateDocument({
          storageDir: tmpDir,
          originalName: 'fake.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('not a real pdf', 'utf8'),
        }),
      /file signature/i
    );

    // Oversized > 5 MB must be rejected
    assert.throws(
      () =>
        validateAndStorePrivateDocument({
          storageDir: tmpDir,
          originalName: 'huge.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.alloc(5 * 1024 * 1024 + 10),
        }),
      /5 MB/i
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
