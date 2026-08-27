# Habit Flow

Habit Flow is a full-stack habit tracker built for people whose days do not follow a server's clock. It records check-ins by the user's local calendar day and calculates streaks on the server for consistent, timezone-correct results.

## Project overview and core features

- **Authentication:** Sign up and log in with JWT-based sessions and a selected IANA timezone.
- **Habits CRUD:** Create habits with optional descriptions, view them on the dashboard, and delete a habit and its check-ins together.
- **Server-side streaks:** The API computes current and longest streaks; the browser only displays the values it receives.
- **Backfilling:** Log a missed local day from the habit's creation date through today. Future dates and pre-creation dates are rejected.
- **History:** Open a habit's history dialog to see every completed local day, its original UTC timestamp, and completion status.
- **Duplicate protection:** PostgreSQL/Prisma enforces one check-in per habit per local day.

## Timezone and local-day modeling

Every user has an IANA timezone such as `Asia/Kolkata` or `America/Los_Angeles`. Every check-in keeps two complementary values:

| Field | Purpose |
| --- | --- |
| `utcTimestamp` | The exact, globally unambiguous instant the user logged the check-in. |
| `localDateStr` | The user's calendar day in `YYYY-MM-DD` form, used for duplicate checks and streaks. |

Streaks must represent calendar days, not elapsed 24-hour periods. Comparing UTC instants or subtracting 24 hours produces incorrect results around local midnight and daylight-saving transitions. By deriving and storing the local calendar day at check-in time, the server can compare adjacent dates with calendar arithmetic. This prevents a late-night check-in followed by a next-morning check-in from being treated as one day, and it remains correct on 23- and 25-hour DST days.

### Worked example: Asia/Kolkata

Asia/Kolkata is UTC+05:30.

1. A user checks in at **2026-08-26 23:30 IST** (`2026-08-26T18:00:00Z`). The saved local day is `2026-08-26`.
2. They check in again **20 hours later**, at **2026-08-27 19:30 IST** (`2026-08-27T14:00:00Z`). The saved local day is `2026-08-27`.
3. The timestamps are less than 24 hours apart, but the local days are consecutive. The correctly calculated current and longest streaks are both **2**.

## Server architecture

The React client calls the Express API. Express authenticates requests, uses Prisma to access PostgreSQL, and delegates all date/streak logic to Luxon-backed utilities. Prisma cascades check-in deletion when a habit is deleted.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account with timezone. |
| `POST` | `/api/auth/login` | Authenticate and receive a JWT. |
| `GET` | `/api/habits` | List a user's habits, check-in history, and computed streaks. |
| `POST` | `/api/habits` | Create a habit. |
| `DELETE` | `/api/habits/:id` | Delete an owned habit and cascade its check-ins. |
| `POST` | `/api/habits/:id/checkin` | Check in today or backfill a valid local date. |

## Local setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or Docker Desktop)

### Run locally

1. Create `backend/.env`:

   ```env
   DATABASE_URL="postgresql://habit_flow:habit_flow_dev@localhost:5432/habit_flow?schema=public"
   JWT_SECRET="replace-with-a-long-random-secret"
   PORT=5000
   ```

2. Install backend dependencies and initialize Prisma:

   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate dev
   ```

3. Install frontend and test dependencies:

   ```bash
   cd ../client
   npm install
   cd ..
   npm install
   ```

4. Start the API and frontend in separate terminals:

   ```bash
   cd backend && npm run dev
   cd client && npm run dev
   ```

   Open the Vite URL shown in the terminal, normally `http://localhost:5173`. The client defaults to `http://localhost:5000/api`; set `VITE_API_URL` to override it.

## Docker Compose

Docker Compose starts PostgreSQL and the API, applies the committed Prisma migrations, and exposes PostgreSQL on `5432` and the API on `5000`.

```bash
docker compose up --build
```

Run the Vite client separately with `cd client && npm run dev`. Stop the stack with `docker compose down`; add `-v` only if you explicitly want to remove the persisted local PostgreSQL volume.

## Tests

Run the timezone behavior suite from the project root:

```bash
npm test
```

The Vitest tests cover midnight-crossing local days, gaps that reset current streaks, backfill bridging, and duplicate same-day error handling.
