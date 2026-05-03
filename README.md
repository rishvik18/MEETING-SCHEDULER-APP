# Meeting Scheduler App (MERN + JWT)

Full-stack Meeting Scheduler with authentication and protected CRUD operations.

## Project Structure

- `frontend/` React + Vite + Tailwind CSS + React Router + Axios
- `backend/` Node.js + Express + MongoDB + Mongoose + JWT + bcrypt

## Setup

### 1) Backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Set values in `.env`:
- `MONGO_URI`
- `JWT_SECRET`
- `PORT`
- `CLIENT_URL`

### 2) Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` (default: `http://localhost:5000/api`).

## Auth + App Flow

1. Register user (`POST /api/auth/register`) with hashed password.
2. Login (`POST /api/auth/login`) and receive JWT token.
3. Store token in localStorage.
4. Access protected routes and CRUD APIs with `Authorization: Bearer <token>`.
5. Manage meetings (`/api/meetings`) from dashboard.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/meetings` (protected)
- `POST /api/meetings` (protected)
- `PUT /api/meetings/:id` (protected)
- `DELETE /api/meetings/:id` (protected)
