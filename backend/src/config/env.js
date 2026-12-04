import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const PROJECT_ROOT = path.resolve(BACKEND_ROOT, '..');

// Load backend/.env if present, then root .env without overwriting existing vars
const backendEnv = path.join(BACKEND_ROOT, '.env');
if (fs.existsSync(backendEnv)) {
  dotenv.config({ path: backendEnv });
}
const rootEnv = path.join(PROJECT_ROOT, '.env');
if (fs.existsSync(rootEnv)) {
  dotenv.config({ path: rootEnv });
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

function resolveSecret(envName, fallbackLabel) {
  const val = process.env[envName];
  if (val && val.trim().length >= 16) {
    return val.trim();
  }
  if (isProd) {
    throw new Error(`Missing required production secret: ${envName}`);
  }
  // Deterministic per-process ephemeral secret for dev/test when not configured
  return crypto.createHash('sha256').update(`${fallbackLabel}:${process.pid}`).digest('hex');
}

export function loadConfig(overrides = {}) {
  const dbPathRaw = overrides.databasePath ?? process.env.DATABASE_PATH ?? './data/campus_connect.db';
  const storageDirRaw = overrides.storageDir ?? process.env.STORAGE_DIR ?? './storage/private_docs';

  const databasePath =
    dbPathRaw === ':memory:'
      ? ':memory:'
      : path.isAbsolute(dbPathRaw)
        ? dbPathRaw
        : path.resolve(BACKEND_ROOT, dbPathRaw);

  const storageDir = path.isAbsolute(storageDirRaw)
    ? storageDirRaw
    : path.resolve(BACKEND_ROOT, storageDirRaw);

  const corsOriginRaw = overrides.corsOrigin ?? process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  const corsOrigins = corsOriginRaw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return {
    nodeEnv,
    isProd,
    port: Number(overrides.port ?? process.env.PORT ?? 4000),
    jwtSecret: overrides.jwtSecret ?? resolveSecret('JWT_SECRET', 'jwt-dev'),
    jwtExpiresInSec: Number(overrides.jwtExpiresInSec ?? process.env.JWT_EXPIRES_IN_SEC ?? 86400),
    docSigningSecret:
      overrides.docSigningSecret ?? resolveSecret('DOC_SIGNING_SECRET', 'doc-dev'),
    govIdHashSalt: overrides.govIdHashSalt ?? resolveSecret('GOV_ID_HASH_SALT', 'gov-id-dev'),
    databasePath,
    storageDir,
    corsOrigins,
    otpDevEcho:
      overrides.otpDevEcho !== undefined
        ? overrides.otpDevEcho
        : process.env.OTP_DEV_ECHO
          ? process.env.OTP_DEV_ECHO === 'true'
          : !isProd,
    seedDemoData:
      overrides.seedDemoData !== undefined
        ? overrides.seedDemoData
        : process.env.SEED_DEMO_DATA !== 'false',
    serveStatic: process.env.SERVE_STATIC === 'true',
    backendRoot: BACKEND_ROOT,
    projectRoot: PROJECT_ROOT,
  };
}

export const env = loadConfig();
