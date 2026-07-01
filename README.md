# FinSight

Production-grade personal finance analytics platform. Track income and expenses, set monthly budgets by category, manage recurring transactions, and view spending analytics — all backed by a secure JWT-authenticated REST API.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL 16 (via Prisma ORM) |
| Cache | Redis 7 |
| Auth | JWT (access + refresh tokens) |
| Dev Infra | Docker, npm workspaces |

---

## Prerequisites

Make sure these are installed before you begin:

- [Node.js](https://nodejs.org) v18 or higher
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for PostgreSQL and Redis)

---

## Local Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd finsight
```

### 2. Install dependencies

```bash
npm install
```

This installs dependencies for both `apps/api` and `apps/web` via npm workspaces.

### 3. Start the databases

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL** on port `5432`
- **Redis** on port `6379`

### 4. Configure environment variables

The API `.env` file is already included at `apps/api/.env` with values that match the Docker setup. No changes needed for local development.

```
# apps/api/.env (already configured)
PORT=4000
DATABASE_URL="postgresql://finsight:finsight123@localhost:5432/finsight_db"
REDIS_URL="redis://localhost:6379"
JWT_ACCESS_SECRET=your_access_secret_change_this_in_production
JWT_REFRESH_SECRET=your_refresh_secret_change_this_in_production
```

The web app is also pre-configured at `apps/web/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

> **Note:** Change the JWT secrets before deploying to production.

### 5. Run database migrations

```bash
cd apps/api
npx prisma migrate dev
cd ../..
```

This creates all the required tables in the database.

### 6. Start the development servers

Open two terminals from the project root:

**Terminal 1 — API:**
```bash
npm run dev:api
```

**Terminal 2 — Web:**
```bash
npm run dev:web
```

---

## Running URLs

| Service | URL |
|---|---|
| Web app | http://localhost:3000 |
| API | http://localhost:4000/api |

---

## Project Structure

```
finsight/
├── apps/
│   ├── api/                  # Express + TypeScript backend
│   │   ├── prisma/           # Database schema and migrations
│   │   └── src/
│   │       ├── controllers/
│   │       ├── services/
│   │       ├── repositories/
│   │       ├── routes/
│   │       ├── middleware/
│   │       └── utils/
│   └── web/                  # Next.js frontend
│       ├── app/              # App Router pages
│       ├── components/
│       └── lib/
├── docker-compose.yml
└── package.json
```

---

## Stopping the Project

To stop the dev servers, press `Ctrl + C` in each terminal.

To stop the Docker containers:

```bash
docker-compose down
```

To stop Docker and also delete the database data:

```bash
docker-compose down -v
```
