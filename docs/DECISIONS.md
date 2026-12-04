# Architecture Decision Log

## DEC-001
- **Decision:** Use Node.js 24 built-in `node:sqlite` (`DatabaseSync`) with a Repository pattern instead of PostgreSQL or MongoDB.
- **Why:** No external database server (`psql`, `mongod`, `docker`) is installed in the target workspace environment, and Node v24.18.0 includes `node:sqlite` natively with zero native-addon compilation issues on Windows. The Repository layer isolates SQL queries so migrating to PostgreSQL later requires changing only repositories and the connection adapter.
- **Alternatives considered:** PostgreSQL (`pg`), MongoDB (`mongoose`), `better-sqlite3` (requires C++ build tools on Windows).
- **Impact:** Zero-config local startup, full relational integrity with foreign keys, transactional writes, and simple test isolation using temporary/in-memory SQLite databases.
- **Date:** 2026-12-04

## DEC-002
- **Decision:** Use HS256 JWT access tokens (implemented with `node:crypto`) combined with a database `token_version` and `account_status` check on every authenticated request.
- **Why:** Frontend explicitly mentions "JWT-secured session" and "Active JWT sessions revoked" upon auto-suspension/ban. Checking `token_version` and `account_status` in auth middleware gives stateless ergonomics with immediate server-side session revocation.
- **Alternatives considered:** Pure stateless JWT (cannot revoke immediately on auto-suspend), opaque server sessions only.
- **Impact:** Slightly more DB reads on authenticated requests (fast indexed primary-key lookup in SQLite), full immediate revocation compliance.
- **Date:** 2026-12-04

## DEC-003
- **Decision:** Implement the backend in `backend/` using native Node.js ESM JavaScript (`.js`) with Express 4 and `node:test`.
- **Why:** Matches the Master Prompt Section 18 structure (`app.js`, `server.js`, `config/database.js`, etc.) and avoids build/transpilation friction while running directly on Node 24.
- **Alternatives considered:** TypeScript backend inside `src/` or `backend/src/*.ts`.
- **Impact:** Clean separation between frontend (`src/`, Vite/TS) and backend (`backend/src/`, Node ESM).
- **Date:** 2026-12-04

## DEC-004
- **Decision:** Store uploaded verification documents in a private local filesystem directory (`backend/storage/private_docs/`) served exclusively through HMAC-SHA256 signed expiring tokens (`/api/v1/admin/documents/:docId/download?token=...`) after logging an audit entry.
- **Why:** Frontend requires private encrypted/isolated document storage, never exposing docs to peers/owners, and logging every admin signed-URL document view.
- **Alternatives considered:** Storing blobs in SQLite, serving static files from `public/`, S3 (unavailable locally without credentials).
- **Impact:** Secure non-public storage with easy future swap to S3/GCS presigned URLs in `integrations/storage.js`.
- **Date:** 2026-12-04

## DEC-005
- **Decision:** Keep `/docs` at the repository root (`D:\Ravi\project\docs\`) and use `/api/v1/` as the REST API prefix, with Vite dev proxy forwarding `/api` to the backend.
- **Why:** Follows Master Prompt Sections 3–17 and 20, keeps frontend integration clean without hardcoding hostnames, and supports single-origin deployment in production.
- **Alternatives considered:** Placing docs under `backend/docs/` or calling `http://localhost:4000` directly from the browser.
- **Impact:** Clean relative `/api/v1/...` calls from frontend in both dev and production.
- **Date:** 2026-12-04

## DEC-006
- **Decision:** For OTP delivery in local/dev environments without an SMS/SMTP gateway, generate cryptographically random 6-digit OTPs (or configurable deterministic test OTPs only when `NODE_ENV=test` / `OTP_DEV_ECHO=true`) stored as salted hashes, and never hardcode secrets. In dev mode with `OTP_DEV_ECHO=true`, return `devOtp` only in non-production responses or log safely for local testing.
- **Why:** Frontend shows interactive OTP forms (`SignUpOtpScreen`, `VerificationScreen`) that need real backend verification without requiring paid Twilio/SES credentials locally.
- **Alternatives considered:** Hardcoded static OTP `482910` (insecure in production).
- **Impact:** Production-safe OTP hashing and rate limiting while remaining testable locally.
- **Date:** 2026-12-04
