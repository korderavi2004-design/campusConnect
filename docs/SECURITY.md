# Security Policy

## Authentication & Session Management
- **JWT Signing:** HS256 signed with `JWT_SECRET` from environment variables (never hardcoded; startup validates or generates an ephemeral dev secret only when `NODE_ENV !== 'production'`).
- **Immediate Revocation:** Every authenticated request verifies `user.account_status === 'active'` and `payload.tokenVersion === user.token_version`. Banning, auto-suspension, or logout increments `token_version`.
- **OTP Security:** OTPs are hashed with HMAC-SHA256 + per-challenge random salt (`crypto.timingSafeEqual` for comparison). Expired (>5 min) or exhausted (>5 attempts) challenges are rejected.

## Authorization
- **RBAC:** `requireRole('student' | 'owner' | 'admin')` strictly enforced on protected routes.
- **Trust-Level Gating:** `requireTrustLevel(1 | 2 | 3)` enforced on student actions (Level 2 required for roommate matching & requests; Level 1 required for chat, housing save/enquiry).
- **Object-Level Authorization (IDOR Prevention):**
  - Owners can only edit listings and toggle enquiries where `listing.owner_id === req.user.id`.
  - Users can only view/send messages in conversations where they are a participant.
  - Notifications can only be marked read by `notification.user_id === req.user.id`.
  - Never trust client-supplied `userId`, `role`, `trustLevel`, or `ownerId`.

## Data & File Upload Security
- **Private Documents:** Uploaded IDs/admission docs are stored in `backend/storage/private_docs/` outside web-accessible paths, renamed to UUID storage keys, validated by extension, MIME type, magic bytes (`JPEG`, `PNG`, `PDF`), and 5 MB max size.
- **No Sensitive Data Exposure:** Never return `gov_id_hash`, `otp_hash`, `token_version`, `storage_key`, stack traces, or internal DB errors to clients.
- **HTTP Hardening:**
  - Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: same-origin`, `Content-Security-Policy` for API/downloads).
  - Strict CORS allowlist via `CORS_ORIGIN`.
  - Rate limiting on global API and stricter limits on OTP endpoints.
  - Parameterized SQL queries everywhere (zero string-interpolated SQL).
