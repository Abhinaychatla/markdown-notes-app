# Markdown Notes Application

A full-stack Markdown notes app with a React frontend, an Express backend, JWT authentication, and PostgreSQL storage.

## Features

- Register and login with JWT-based authentication
- Password hashing with bcrypt
- Each user can access only their own notes
- Create, update, delete, search, and auto-save notes
- Markdown editor with live preview
- Markdown toolbar for common formatting
- Dark mode toggle
- Loading and error states

## Project Structure

```text
backend/   Express API, PostgreSQL setup, auth, and notes routes
frontend/  React + Vite app with Axios API integration
```

The old Spring files remain in `backend/src/main` from the previous project, but the runnable backend for this app is the Node.js app defined by `backend/package.json`.

## API Endpoints

Auth:

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

Notes:

- `GET /notes`
- `POST /notes`
- `PUT /notes/:id`
- `DELETE /notes/:id`

The backend also exposes `/api/auth/*` and `/api/notes/*` aliases if you prefer an `/api` prefix.

## Database

This project uses PostgreSQL. Tables are created automatically when the backend starts.

Notes contain:

- `id`
- `title`
- `content`
- `created_at`
- `updated_at`

Users contain hashed passwords only; plain passwords are never stored.

## Local Setup

Requirements:

- Node.js 20+
- PostgreSQL, or Docker for the included Postgres service

Start PostgreSQL with Docker:

```bash
docker compose up -d postgres
```

Configure the backend:

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Default backend URL:

- `http://localhost:5000`

Configure and start the frontend:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Default frontend URL:

- `http://localhost:5173`

## Environment Variables

Backend `.env`:

```text
PORT=5000
DATABASE_URL=postgresql://notes_app:notes_app_password@localhost:5432/markdown_notes
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
DATABASE_SSL=false
```

Frontend `.env`:

```text
VITE_API_BASE_URL=http://localhost:5000
```

## Security Notes

- JWTs are required for all note routes.
- Every note query is scoped by `user_id`, so users cannot read, update, or delete someone else's notes.
- SQL queries use parameterized PostgreSQL statements.
- Helmet, CORS allow-listing, JSON body limits, and rate limiting are enabled.
- React Markdown renders Markdown without raw HTML plugins, so saved note content is not executed as HTML.
- Use a long random `JWT_SECRET` in production and enable `DATABASE_SSL=true` when your hosted database requires TLS.

## Useful Commands

Backend:

```bash
cd backend
npm run dev
npm start
```

Frontend:

```bash
cd frontend
npm run dev
npm run build
```
