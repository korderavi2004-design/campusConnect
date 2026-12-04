# PROJECT MEMORY

## Current State
- **Current backend status:** Complete, verified live on port 4000, and all 10 unit + integration tests pass.
- **Current module:** All modules implemented and verified (`auth`, `verification`, `profile`, `matches`, `classmates`, `housing`, `owner`, `conversations`, `notifications`, `reports`, `admin`).
- **Current implementation phase:** Production-ready Backend Complete.

## Completed
- `/docs` context system (14 files + `MEMORY.md`).
- `backend/` core config (`env.js`, `logger.js`, `database.js`), schema & seed (`schema.js`, `seed.js`), error handling, security headers, CORS, rate limiter.
- Auth & OTP module (`mobile_auth`, 5-min expiry, 30s cooldown, 5/hr limit, HS256 JWT + `token_version` revocation).
- Trust Verification module (private doc upload with magic-byte & 5 MB checks, Gov ID salted SHA-256 duplicate detection, college email OTP -> Level 3).
- Profile, Deterministic 0–100 Roommate Matching, and Classmates directory APIs.
- Housing Directory, Owner Portal (listing creation -> `Pending Verification`, owner-only edits, visit scheduling), 1:1 Chat & Bidirectional Blocking, and Notifications APIs.
- Reports (3 distinct reporters in 7 days -> `Auto-Suspended` + JWT revocation) & Admin Console (review queue, expiring signed doc URLs, ban/reinstate, append-only `audit_logs`).
- Frontend integration (`vite.config.ts` `/api` proxy, `src/api/client.ts`, `AppContext.tsx`, `SignUpOtpScreen.tsx`, `VerificationScreen.tsx`).

## In Progress
- `tsc --noEmit`, `vite build`, `npm.cmd test --prefix backend`, and live `/api/v1/health` + `/api/v1/housing` smoke check all verified passing.

## Important Decisions
- `DEC-001`: Node 24 built-in `node:sqlite` (`DatabaseSync`) with Repository isolation.
- `DEC-002`: HS256 JWT + DB `token_version` / `account_status` verification for immediate revocation.
- `DEC-003`: Native ESM JS in `backend/src/` matching Section 18 structure.
- `DEC-004`: Local private doc storage (`backend/storage/private_docs/`) with HMAC-signed expiring download URLs.
- `DEC-005`: `/docs` at repo root; `/api/v1/` prefix + Vite dev proxy.
- `DEC-006`: Cryptographic 6-digit OTPs with `OTP_DEV_ECHO` in dev/test only.

## Important Constraints
- PowerShell execution policy blocks `npm.ps1` on this Windows host; always use `npm.cmd`.
- Never expose `gov_id_hash`, `otp_hash`, `token_version`, `storage_key`, or stack traces in API responses.
- Verification documents must never be accessible to students or property owners.

## Known Issues
- None. All known requirements implemented and verified.

## Next Actions
- Run `npm.cmd run dev --prefix backend` and `npm.cmd run dev` for local full-stack development.

## Important Files
- `backend/src/app.js` — Express app composition and DI wiring
- `backend/src/models/schema.js` & `seed.js` — SQLite schema and seeded demo records
- `backend/src/middlewares/auth.js` — JWT, RBAC, and Trust Level middleware
- `backend/src/services/matchingService.js` — Deterministic 0–100 roommate scoring
- `backend/src/services/moderationService.js` — 3-in-7d auto-suspend, signed URLs, and audit log
- `src/api/client.ts` & `src/context/AppContext.tsx` — Frontend API integration
