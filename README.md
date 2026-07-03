![Multi-Tenant Lead Scoring Dashboard](./docs/images/project-banner.svg)

## Multi-Tenant Lead Scoring Dashboard

Multi-Tenant Lead Scoring Dashboard is a production-minded full-stack SaaS application that receives lead behavior events and calculates lead scores asynchronously.

It uses tenant-scoped data access to isolate company data, BullMQ for retries, and PostgreSQL to track leads, events, scores, and processing status.

### Architecture

```text
User Behavior Event
-> Express API
-> PostgreSQL LeadEvent table
-> Redis/BullMQ Queue
-> Worker
-> PostgreSQL Lead table
-> React Dashboard
```

Events are retried up to three times with exponential backoff. The worker claims each event inside a database transaction, preventing retries from scoring the same event twice.

## Technology

Here are the technologies used in this project.

- Node.js 20+
- Express.js 5
- React 18
- TypeScript
- PostgreSQL
- Redis
- Vite
- Tailwind CSS
- Docker
- Docker Compose

## Services Used

- PostgreSQL
- Redis
- BullMQ

## Main Packages

- Prisma ORM
- React Query
- Axios
- Zod
- Pino
- Jest
- Supertest

## Getting Started

- Dependencies
  - Node.js 20+
  - Docker
  - Docker Compose

- To create the environment files:

> `cp backend/.env.example backend/.env`  
> `cp frontend/.env.example frontend/.env`

- To start PostgreSQL and Redis:

> `docker compose up -d`

- To install the dependencies:

> `npm ci`

- To generate Prisma Client and run the migrations:

> `npm run prisma:generate --workspace backend`  
> `npm run prisma:migrate --workspace backend`

- To run the API:

> `npm run dev:backend`

- To run the worker in another terminal:

> `npm run dev:worker`

- To run the frontend in another terminal:

> `npm run dev:frontend`

- To run the tests:

> `npm test`

### Create a Tenant

```bash
curl -X POST http://localhost:3000/tenants \
  -H 'content-type: application/json' \
  -d '{
    "name": "Acme SaaS"
  }'
```

### Create a Lead

Replace `TENANT_ID` with the tenant ID returned by the previous request.

```bash
curl -X POST http://localhost:3000/leads \
  -H 'content-type: application/json' \
  -d '{
    "tenantId": "TENANT_ID",
    "name": "John Doe",
    "email": "john@example.com"
  }'
```

### Send a Lead Event

Replace `LEAD_ID` with the lead ID returned by the previous request.

```bash
curl -X POST http://localhost:3000/events \
  -H 'content-type: application/json' \
  -d '{
    "tenantId": "TENANT_ID",
    "leadId": "LEAD_ID",
    "eventType": "DEMO_REQUESTED"
  }'
```

### Check the Lead Score

```bash
curl 'http://localhost:3000/leads/LEAD_ID?tenantId=TENANT_ID'
```

## Links

- Local frontend: http://localhost:5173
- Local API: http://localhost:3000
- Health endpoint: http://localhost:3000/health
- Repository: [Multi-Tenant Lead Scoring Dashboard](.)

## Versioning

1.0.0

## Authors

- **Douglas Wagner**

Thanks for visiting, and happy coding!
