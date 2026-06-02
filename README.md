# Traffic Dashboard

A small full-stack dashboard for viewing and managing traffic data by country and vehicle type.

## Tech stack

- Frontend: React, Vite, Recharts
- Backend: Node.js, Express
- Database: PostgreSQL
- Testing: Vitest (frontend), Jest + Supertest (backend)
- Deployment: Docker Compose

## Project structure

Single repo at the root with separate frontend and backend apps:

```
traffic-dashboard/
├── frontend/          React + Vite dashboard
├── backend/           Express API + PostgreSQL
├── docker-compose.yml Orchestrates all services
├── package.json       Root scripts (Docker, tests)
└── README.md
```

## Setup (Docker)

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Steps

1. Clone the repo and open a terminal in the project root.

2. Start Docker Desktop and wait until it shows as running.

3. Build and start all services from the repo root:

```bash
docker compose up --build
```

Or use the root script:

```bash
npm run docker:up
```

4. Wait until the logs show the backend is listening on port 3001.

5. Open the app:

   - Frontend: http://localhost:8080
   - Backend API: http://localhost:3001
   - PostgreSQL (host access): localhost:5433

6. Stop the stack when finished:

```bash
docker compose down
```

The backend creates the database schema and seeds sample data on startup.

## Environment variables

| Variable | Service | Description |
|----------|---------|-------------|
| `PORT` | backend | HTTP port (default: 3001) |
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `NODE_ENV` | backend | `development`, `production`, or `test` |
| `VITE_API_URL` | frontend | API base URL. Empty in Docker (nginx proxies `/api`). |

Docker Compose sets these automatically. See `docker-compose.yml` and `backend/.env.example` for defaults.

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/traffic` | List all traffic records |
| GET | `/api/traffic/countries` | Aggregated totals by country |
| GET | `/api/traffic/vehicle-types` | Aggregated totals by vehicle type |
| POST | `/api/traffic` | Create a record |
| PUT | `/api/traffic/:id` | Update a record |
| DELETE | `/api/traffic/:id` | Delete a record |

### Create/update payload

```json
{
  "country": "USA",
  "vehicle_type": "car",
  "count": 100,
  "recorded_at": "2025-06-01T10:00:00.000Z"
}
```

`vehicle_type` must be one of: `car`, `truck`, `bus`, `motorcycle`, `bicycle`.

## Database schema

Table: `traffic_data`

| Column | Type | Notes |
|--------|------|-------|
| id | serial | Primary key |
| country | varchar(100) | Required |
| vehicle_type | varchar(50) | Required |
| count | integer | Non-negative |
| recorded_at | timestamptz | Defaults to now |
| created_at | timestamptz | Set on insert |
| updated_at | timestamptz | Updated on change |

Indexes exist on `country`, `vehicle_type`, and `recorded_at`.

## Running tests

Run with the Docker stack up so PostgreSQL is available on port 5433.

Backend:

```bash
cd backend
cp .env.example .env.test
npm install
npm test
```

Frontend:

```bash
cd frontend
npm install
npm test
```

## Seeding data

Data is seeded automatically when the backend container starts. To re-seed manually inside a running backend container:

```bash
docker compose exec backend node src/seed.js
```

This truncates existing records and inserts sample data for several countries and vehicle types.

## Scalability

### ~5 RPS

A single backend instance and one PostgreSQL database is enough. Connection count stays low, aggregate queries are fast on the seeded dataset, and no caching layer is needed.

### ~50 RPS

Add connection pooling (PgBouncer or `pg` pool tuning), keep the existing indexes, and cache aggregate chart responses in memory or Redis with a short TTL (30–60s). Run 2–3 backend instances behind a load balancer. Monitor slow queries on the aggregate endpoints.

### ~500 RPS

Run multiple stateless backend instances behind a load balancer. Use PostgreSQL read replicas for chart reads and direct writes to the primary. Cache `/api/traffic/countries` and `/api/traffic/vehicle-types` in Redis. If write volume grows, queue writes and process them asynchronously. Add structured logging, metrics, and tracing. Put rate limiting at the edge. Serve the frontend from a CDN.

## Tradeoffs and assumptions

- Aggregate endpoints compute totals on read rather than maintaining materialized views. Simpler to build; fine at low traffic, less ideal at very high read volume.
- Validation is handled in Express middleware, not a separate schema library.
- Seed data runs on backend container startup for demo convenience. In production you would run migrations and seeds as separate deployment steps.
- The frontend uses a simple form + table for CRUD instead of inline editing everywhere.
- Backend tests require PostgreSQL on `localhost:5433` (provided by Docker Compose).
