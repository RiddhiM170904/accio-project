# Krikbuzz Live

Stage 1 foundation for the Krikbuzz Live cricket match centre.

## Structure

- `server/` — Express REST API, Prisma schema, JWT authentication and role authorization.
- `client/` — React + Vite authentication UI and protected dashboard routes.

## Local setup

1. Install Node.js 18+ and PostgreSQL.
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` and `JWT_SECRET`.
3. Install dependencies with `npm install`.
4. Generate Prisma Client and create the database migration:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Start both apps with `npm run dev`.

The API runs on `http://localhost:5000`; the Vite client runs on `http://localhost:5173`.

## API contracts

- `GET /api/health` returns exactly `{ "status": "ok" }`.
- `POST /api/auth/signup` accepts `{ name, email, password }` and always creates a `FAN`.
- `POST /api/auth/login` returns `{ token, user }`.
- `GET /api/auth/me` requires `Authorization: Bearer <token>`.

Admin credentials are read only from environment variables by the seed script; they are never accepted from public signup.
