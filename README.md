# Campus Connect

Verified student roommate matching, future classmates directory, and owner-verified housing platform.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **Backend:** Node.js 24 (ESM), Express 4, SQLite (`node:sqlite`), `dotenv`

## Requirements
- Node.js 24+

## Installation & Environment Setup
```bash
npm.cmd install
npm.cmd install --prefix backend
```
Copy `.env.example` / `backend/.env.example` to `.env` / `backend/.env` when deploying to production (never commit `.env` files).

## Running Locally
```bash
# Terminal 1: Backend API (http://localhost:4000)
npm.cmd run dev --prefix backend

# Terminal 2: Frontend SPA (http://localhost:3000, proxies /api -> localhost:4000)
npm.cmd run dev
```

## Testing
```bash
npm.cmd test --prefix backend
npm.cmd run lint
npm.cmd run build
```

## Project Structure & Documentation
- `/docs` — Persistent AI context system (`CONTEXT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE.md`, `DECISIONS.md`, `BUSINESS_RULES.md`, `SECURITY.md`, `ERROR_HANDLING.md`, `VALIDATION.md`, `TESTING.md`, `DEPLOYMENT.md`, `CHANGELOG.md`, `TODO.md`)
- `/src` — React + Vite frontend
- `/backend` — Express + SQLite layered backend (`config`, `routes`, `controllers`, `services`, `repositories`, `models`, `middlewares`, `validators`, `integrations`, `utils`, `constants`, `tests`)
