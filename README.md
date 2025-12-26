# Yoga & Stretching Studio CRM
A minimal full-stack CRM for yoga studios with leads, schedule, memberships, payments, analytics, and AI agent integration.

## Tech Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- Prisma ORM + PostgreSQL
- NextAuth credentials auth with RBAC (Owner/Admin/Coach)
- Docker Compose for local dev

## Quick Start
```bash
cp .env.example .env
# start postgres and app
docker compose up --build
# run migrations and seed
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```
App runs on http://localhost:3000

### Demo Credentials
- Owner: owner@yoga.test / password123
- Admin: admin@yoga.test / password123
- Coach: coach1@yoga.test / password123
- Agent API key: `demo-agent-key`

## Seed Data
Seed script creates users, roles, class types, membership types, 50 clients, 60 leads, sessions for 2 weeks, bookings/payments, agent API key, webhook config.

## Tests
Run unit tests for capacity, waitlist, attendance deduction, duplicate booking prevention, and command router validation.
```bash
npm test
```

## Docs
- OpenAPI: `docs/openapi.yaml`
- Agent integration guide: `docs/agent-integration.md`
- Booking rules: `docs/booking-rules.md`

## Running with Docker
`docker compose up` launches Postgres and the Next.js app container. Adjust env vars in `.env` as needed.

## RBAC
- OWNER/ADMIN access to all routes; COACH limited to schedule and attendance. Agent keys scoped via `scopes` array.

## Audit Logs
Critical mutations create records in `AuditLog` including before/after snapshots for leads and bookings.
