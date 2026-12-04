# Changelog

## [2026-12-04]
- **Added:** Initial `/docs` AI context system (`CONTEXT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE.md`, `DECISIONS.md`, `BUSINESS_RULES.md`, `SECURITY.md`, `ERROR_HANDLING.md`, `VALIDATION.md`, `TESTING.md`, `DEPLOYMENT.md`, `TODO.md`).
- **Added:** Complete layered Express + SQLite (`node:sqlite`) backend in `/backend` covering Auth/OTP, Trust Verification (Levels 1–3, private doc uploads, Gov ID duplicate hash detection, signed URLs), Profile, Deterministic Roommate Matching & Classmates, Housing & Owner Portal, 1:1 Chat & Bidirectional Blocking, Notifications, and Reports (3-in-7d auto-suspend) + Admin Audit Console.
- **Added:** Automated unit and integration test suites (`backend/tests/unit/*.test.js`, `backend/tests/integration/*.test.js`).
- **Changed:** Configured Vite `/api` proxy and integrated frontend `src/api/client.ts`, `src/context/AppContext.tsx`, `SignUpOtpScreen.tsx`, and `VerificationScreen.tsx` with `/api/v1` endpoints.
