# GeM Vendor Intelligence Agent

Monorepo for tender intelligence and vendor analytics. Stack: Express + Prisma + PostgreSQL, Next.js (App Router), BullMQ workers, TypeScript, npm workspaces.

## Structure
- `apps/backend` — REST API (`/api/v1`), Prisma ORM
- `apps/frontend` — Next.js dashboard (React Query, Tailwind)
- `apps/worker` — BullMQ processors for AI, scoring, uploads, notifications
- `packages/shared` — Shared types, enums, validators

## Prerequisites
- Node.js 20+
- PostgreSQL & Redis (external per user request)
- npm (workspaces enabled)

## Setup
```bash
npm install
```

Copy `.env.example` to `.env` (and per app `.env.example` to `.env`) with your DATABASE_URL, REDIS_URL, JWT secrets, and SERVICE_TOKEN.

## Running (dev)
- Backend: `npm run dev:backend`
- Frontend: `npm run dev:frontend` (http://localhost:3000)
- Worker: `npm run dev:worker`

## Prisma
```bash
npm run prisma:generate
npm run prisma:migrate # writes migration using DATABASE_URL
npm --workspace apps/backend run prisma:studio
npm --workspace apps/backend run prisma db seed
```

## API (selected)
- Auth: `POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout`
- Org: `GET/PUT /api/v1/org`, `GET/PUT /api/v1/org/profile`
- Tenders: `GET /api/v1/tenders`, `GET /api/v1/tenders/:id`, `POST /api/v1/tenders/:id/analyse`, `POST|GET /api/v1/tenders/:id/score`, `PATCH /api/v1/tenders/:id/decision`
- Buyers: `GET /api/v1/buyers`, `GET /api/v1/buyers/:id`
- Uploads: `POST /api/v1/uploads` (multipart), `GET /api/v1/uploads/:id`
- Orders/Analytics: `GET /api/v1/org/orders`, `GET /api/v1/org/analytics/overview`
- Alerts/Notifications: `GET/PUT /api/v1/alerts/config`, `GET /api/v1/notifications`
- Documents: `POST /api/v1/tenders/:id/documents/checklist`, `POST /api/v1/tenders/:id/documents/generate`, `GET /api/v1/documents/:id`
- Admin/internal (service token): `POST /api/v1/admin/tenders/ingest`, `POST /api/v1/admin/tenders/:id/reindex`, `POST /api/v1/admin/internal/uploads/:id/parsed`, `GET /api/v1/admin/internal/digest/:orgId`

## n8n
See `docs/n8n.md` for sample HTTP node calls (ingestion, digest, upload parsing).

## Testing
Backend Jest:
```bash
npm --workspace apps/backend run test
```
Includes auth flow and tender scoring unit tests.

## Docker Compose
`docker-compose.yml` includes app containers (backend/frontend/worker) expecting external Postgres/Redis endpoints supplied via environment.

## Demo credentials
- Email: `demo1@gemint.local`
- Password: `Demo123!`

Run `npm --workspace apps/backend run prisma db seed` after migrations to load demo data (buyers, tenders, orders, notifications).

