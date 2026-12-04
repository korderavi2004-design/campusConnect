# System Architecture

> Derived from the existing React/Vite frontend (`src/`) and `package.json` (`express`, `dotenv`). No standalone architecture diagram file existed in the repository.

## High-Level Components

- **Frontend (`src/`):** React 19 + TypeScript SPA served via Vite in development (`:3000`) and static build (`dist/`) in production, communicating with `/api/v1/*` over JSON/HTTP (with Vite proxy in dev).
- **Backend (`backend/`):** Node.js 24 + Express 4 REST API server (`:4000` default).
- **API Layer:** Versioned `/api/v1` routers with centralized security headers, CORS, rate limiting, request ID/logging, JWT auth, RBAC & trust-level middleware, and input validation.
- **Business Logic:** Service layer encapsulating deterministic roommate scoring, OTP lifecycle, trust-level transitions, housing verification workflow, chat blocking, 3-in-7d auto-suspension, and audit logging.
- **Database:** Embedded SQLite (`node:sqlite` `DatabaseSync`) with WAL mode, foreign keys, and parameterized queries inside dedicated repository modules.
- **Private Storage:** Local private directory (`backend/storage/private_docs/`) outside any public static root, accessed only via HMAC-signed short-lived download tokens that trigger audit log entries.
- **Authentication:** Stateless HS256 JWT access tokens backed by stateful `token_version` & `account_status` checks so bans/suspensions revoke active sessions immediately.
- **Caching / Queues:** Not required for MVP scale; OTP rate limits and sliding windows are persisted in SQLite (`otp_codes`, `rate_limits`) for determinism and restart safety.

## Request Data Flow

```text
Frontend (React SPA)
   ↓  HTTP/JSON + Bearer JWT
Express Middleware (Security headers -> CORS -> Request Logger -> Rate Limiter -> Auth/RBAC/Trust -> Validator)
   ↓
API Route (/api/v1/...)
   ↓
Controller (parse request, invoke service, format response & HTTP status)
   ↓
Service (enforce business rules, transactions, scoring, audit logging)
   ↓
Repository (parameterized SQL queries via node:sqlite)
   ↓
SQLite Database (backend/data/campus_connect.db) & Private File Storage
```
