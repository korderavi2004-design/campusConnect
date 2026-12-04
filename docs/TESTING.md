# Testing Strategy

Runner: **Node.js built-in test runner (`node --test`)** with `node:assert/strict` and isolated per-suite temporary SQLite databases.

## Test Tiers
1. **Unit Tests (`backend/tests/unit/`)**:
   - Deterministic roommate scoring algorithm (identical inputs, default profile parity, partial/missing preferences, boundary budgets).
   - Security utilities (JWT sign/verify, expired/tampered tokens, OTP HMAC hashing, Gov ID salted hashing, signed doc token verification).
   - File magic-byte & size validator.
2. **Integration / API Tests (`backend/tests/integration/`)**:
   - **Authentication & OTP:** Request OTP, 30s resend cooldown, 5-attempt lockout, verify OTP -> JWT issued, `/auth/me`, logout revocation.
   - **Trust Levels & Authorization:** Level 1 blocked from Level 2 matching (`403`), student blocked from owner/admin routes (`403`), owner IDOR check editing another owner's listing (`403`).
   - **Document Upload & Duplicate ID:** Reject invalid MIME/magic bytes/oversized (>5 MB), accept valid PDF, detect duplicate Gov ID hash collision -> Admin queue item created.
   - **Housing & Owner Workflow:** Owner creates listing -> `Pending Verification` hidden from public `/housing` -> Admin approves -> visible in `/housing` + audit log entry written.
   - **Chat & Blocking:** Level 1+ chat messaging -> block user -> immediate `403 USER_BLOCKED` in both directions -> unblock restores messaging.
   - **Auto-Suspend & Admin Audit:** 3 distinct student reports within 7 days -> target transitions to `Auto-Suspended` and existing JWT is immediately rejected (`403 ACCOUNT_SUSPENDED`); Admin document view + ban/reinstate writes append-only audit log entries.
