# Campus Connect Backend

Production-oriented REST API (`/api/v1`) for **Campus Connect** — verified student roommate matching, future classmates directory, owner-verified housing, 1:1 chat, and admin moderation.

## Tech Stack
- Node.js 24 (ESM) + Express 4
- SQLite (`node:sqlite` `DatabaseSync`) with foreign keys and WAL mode
- Zero-bloat security: HMAC-SHA256 JWT with session revocation (`tokenVersion`), salted Gov ID SHA-256 duplicate detection, magic-byte file upload validation, private document storage with expiring signed URLs, and sliding-window rate limiting

## Running Locally
```bash
npm.cmd install --prefix backend
npm.cmd run dev --prefix backend
```

## Running Tests
```bash
npm.cmd test --prefix backend
```

## Documentation
All architecture, requirements, API contracts, database schema, business rules, and decisions are maintained in [`../docs/`](../docs/CONTEXT.md).
