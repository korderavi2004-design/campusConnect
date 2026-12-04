# Deployment & Environment Guide

## Environment Variables
See root `.env.example` and `backend/.env.example`.

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `4000` | Backend HTTP port |
| `NODE_ENV` | No | `development` | `development` \| `production` \| `test` |
| `JWT_SECRET` | Yes (prod) | Dev ephemeral fallback | Secret for HS256 JWT signing (min 32 chars in prod) |
| `DOC_SIGNING_SECRET` | Yes (prod) | Dev ephemeral fallback | Secret for HMAC-signed document preview URLs |
| `GOV_ID_HASH_SALT` | Yes (prod) | Dev ephemeral fallback | Server-side salt for SHA-256 Gov ID duplicate detection |
| `DATABASE_PATH` | No | `./data/campus_connect.db` | SQLite database file path |
| `STORAGE_DIR` | No | `./storage/private_docs` | Private directory for uploaded verification files |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Comma-separated allowed frontend origins |
| `OTP_DEV_ECHO` | No | `true` (dev) / `false` (prod) | Returns `devOtp` in OTP responses in local dev/test |
| `SEED_DEMO_DATA` | No | `true` | Seeds demo users, listings, chats, and review queue on empty DB |

## Local Development
```bash
# Install dependencies
npm.cmd install --prefix backend
npm.cmd install

# Run backend (port 4000)
npm.cmd run dev --prefix backend

# Run frontend (port 3000, proxies /api -> localhost:4000)
npm.cmd run dev
```

## Production Build & Start
```bash
npm.cmd run build
NODE_ENV=production node backend/src/server.js
```
In production, `backend/src/app.js` can optionally serve the built `dist/` SPA when `SERVE_STATIC=true` or behind a reverse proxy (Nginx / Cloud Run / Caddy).

## Health Checks & Logging
- Health endpoint: `GET /api/v1/health` returns `{ success: true, data: { status: "ok", db: "connected", uptimeSec } }`.
- Structured JSON logs (stdout) include `timestamp`, `level`, `requestId`, `method`, `path`, `status`, `durationMs`, and `userId` (never passwords, OTPs, tokens, or secrets).
