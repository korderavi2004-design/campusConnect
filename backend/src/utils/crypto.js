import crypto from 'node:crypto';

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64url');
}

function base64UrlDecode(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

export function signJwt(payload, secret, expiresInSec = 86400) {
  const nowSec = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: nowSec,
    exp: nowSec + expiresInSec,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${headerB64}.${payloadB64}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyJwt(token, secret) {
  if (!token || typeof token !== 'string') {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }
  const [headerB64, payloadB64, sigB64] = parts;
  const data = `${headerB64}.${payloadB64}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest();
  let actualSig;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }
  if (actualSig.length !== expectedSig.length || !crypto.timingSafeEqual(actualSig, expectedSig)) {
    return null;
  }
  try {
    const header = JSON.parse(base64UrlDecode(headerB64));
    if (header.alg !== 'HS256') return null;
    const payload = JSON.parse(base64UrlDecode(payloadB64));
    if (typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function generateNumericOtp(length = 6) {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, '0');
}

export function hashOtp(otp, challengeId, secret) {
  return crypto.createHmac('sha256', secret).update(`${challengeId}:${otp}`).digest('hex');
}

export function verifyOtpHash(otp, challengeId, expectedHash, secret) {
  const actualHex = hashOtp(otp, challengeId, secret);
  const actual = Buffer.from(actualHex, 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export function hashGovId(rawValue, salt) {
  return crypto
    .createHmac('sha256', salt)
    .update(String(rawValue).trim().toLowerCase())
    .digest('hex');
}

export function signDocumentToken(docId, adminId, secret, ttlSec = 120) {
  return signJwt({ sub: docId, adminId, scope: 'doc_download' }, secret, ttlSec);
}

export function verifyDocumentToken(token, secret) {
  const payload = verifyJwt(token, secret);
  if (!payload || payload.scope !== 'doc_download' || !payload.sub) {
    return null;
  }
  return payload;
}
