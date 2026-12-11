# QuickOrder

QuickOrder is a Node.js 24, Express, React, Prisma, and PostgreSQL ordering system. It supports customer ordering and cancellation, persisted receipts and pickup codes, atomic stock reservation, staff kitchen operations, menu CRUD, and staff sales analytics. The current `final-delivery` worktree extends baseline `54756d6`; the F-07/F-10 changes are not yet merged or deployed. See the [Sprint 2 persistence contract](docs/sprints/sprint-2/persistence-spec.md), [F-07 contract](docs/sprints/deliverable-2/f07-menu-crud-contract.md), and [F-10 contract](docs/sprints/sprint-3/f10-sales-analytics-contract.md).

## Run with Docker Compose

From the repository root, run:

```powershell
docker compose up --build -d
```

Compose starts PostgreSQL, applies the Prisma migrations, seeds demo users and menu fixtures, and then starts the API and client. Check the API at `http://localhost:3000/api/health` and `http://localhost:3000/api/ready`; the client is at `http://localhost:5173` by default. If port 5173 is already in use, set `$env:CLIENT_PORT = '5174'` before running Compose.

## Run the backend locally

Start PostgreSQL 16 and set `DATABASE_URL` to that database. From `server/`, generate the client, apply migrations, seed fixtures, and start the server:

```powershell
$env:DATABASE_URL = 'postgresql://USER:PASSWORD@localhost:5432/quickorder?schema=public'
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

The seed is safe to rerun: existing user passwords and menu stock are preserved. Apply migrations before the first seed run.

## Verify the backend

Run the backend tests with `DATABASE_URL` set and the schema migrated and seeded:

```powershell
npm test
npm run build
```

The PostgreSQL integration tests run when `DATABASE_URL` is set. The GitHub Actions `test-and-docker` job starts PostgreSQL 16, applies migrations, seeds fixtures, runs backend tests, and then checks the client and Docker build.

Staff menu changes are available at `POST/PATCH/DELETE /api/menu`; menu items referenced by order history return `409 ITEM_IN_USE` on delete. Staff sales reports are available at `GET /api/reports/sales?from=YYYY-MM-DD&to=YYYY-MM-DD`, with inclusive Bangkok dates and a 31-day maximum range. See the [final delivery status](Final/final_delivery_status.md) for the current local verification and release gates.
