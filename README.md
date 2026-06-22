# User Management — Full-Stack Application

A full-stack User Management app: a JWT-protected REST API and a React web client.

- **Backend:** TypeScript · Node.js · Express · Prisma · PostgreSQL
- **Frontend:** React · TypeScript · Vite
- **Deploy targets:** Backend → Render · Frontend → Vercel (free tiers)

Monorepo with two independently deployable apps:

```
/backend     # Express + Prisma API   (Render reads /backend)
/frontend    # React + Vite web app   (Vercel reads /frontend)
```

---

## Prerequisites

- Node.js 20+ (developed on v22), npm 10+
- A running PostgreSQL instance

---

## Backend — setup & run

```bash
cd backend
cp .env.example .env          # then edit values (see below)
npm install
npm run migrate:dev           # creates tables from the Prisma migration
npm run seed                  # optional: inserts 3 demo users
npm run dev                   # starts on http://localhost:4000
```

Production build:

```bash
npm run build                 # prisma generate + tsc
npm start                     # node dist/server.js
```

### Environment variables (`backend/.env`)

| Variable         | Description                                              |
| ---------------- | ------------------------------------------------------- |
| `DATABASE_URL`   | Postgres connection string                              |
| `JWT_SECRET`     | Secret used to sign/verify JWTs                          |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`)                               |
| `ADMIN_EMAIL`    | Seeded admin login email                                |
| `ADMIN_PASSWORD` | Seeded admin login password                             |
| `CORS_ORIGIN`    | Allowed origin(s), comma-separated, or `*` (set to the Vercel URL in prod) |
| `PORT`           | HTTP port (default 4000)                                |

### Seeded login credentials

There is no user-registration system — the API is gated by a **single admin** read
from env. Log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Defaults in `.env.example`:

```
admin@example.com / replace-with-a-strong-password
```

(The `npm run seed` command seeds sample **User records**, which is separate from the admin login.)

---

## Frontend — setup & run

```bash
cd frontend
cp .env.example .env          # set VITE_API_URL to the backend URL
npm install
npm run dev                   # starts on http://localhost:5173
```

Production build: `npm run build` (outputs `dist/`).

| Variable       | Description                                          |
| -------------- | ---------------------------------------------------- |
| `VITE_API_URL` | Base URL of the backend (e.g. the Render URL in prod) |

---

## API summary

All routes are under `/api/v1`. Everything except `auth/login` requires
`Authorization: Bearer <token>`.

| Method | Path               | Description                                  |
| ------ | ------------------ | -------------------------------------------- |
| POST   | `/auth/login`      | Issue a JWT (rate-limited)                   |
| POST   | `/users`           | Create a user                                |
| GET    | `/users`           | List (paginated, excludes soft-deleted)      |
| GET    | `/users/:id`       | Get one                                      |
| PATCH  | `/users/:id`       | Partial update                               |
| DELETE | `/users/:id`       | Soft delete                                  |

List query params: `page`, `pageSize`, `sortBy` (`createdAt`/`updatedAt`/`name`/`email`),
`order` (`asc`/`desc`). Response: `{ data, page, pageSize, total, totalPages }`.

> Aadhaar and PAN are validated and stored but **never returned** in any response.

---

## Running tests

```bash
cd backend
npm test                                         # unit + endpoint tests (Prisma mocked, no DB)
TEST_DATABASE_URL="postgresql://USER@localhost:5432/requip_users_test?schema=public" \
  npm run test:integration                       # opt-in: real Postgres test DB
```

For the integration suite, create the test DB and apply migrations once:

```bash
createdb requip_users_test
DATABASE_URL="postgresql://USER@localhost:5432/requip_users_test?schema=public" \
  npx prisma migrate deploy
```

---

## Deployment

### Backend → Render

- **Root directory:** `backend`
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Pre-deploy / release command:** `npm run migrate:deploy` (applies migrations)
- Set all backend env vars in the Render dashboard. Set `CORS_ORIGIN` to your Vercel URL.

### Frontend → Vercel

- **Root directory:** `frontend`
- **Build command:** `npm run build` · **Output directory:** `dist`
- Set `VITE_API_URL` to your Render backend URL.
- SPA routing is handled by `vercel.json`.

---

## Deployed URLs (fill in after deploying)

- **Frontend (Vercel):** `<https://your-frontend.vercel.app>`
- **Backend (Render):** `<https://your-backend.onrender.com>`

---

See [NOTES.md](./NOTES.md) for assumptions, learnings, and design rationale.
