# CRUD Task Management App

A minimal task management app with a Spring Boot (Java, MySQL, JWT) backend and React (Vite) frontend, dockerized for deployment.

## Features

- **Users**: Register, login (JWT).
- **Tasks**: Create, read, update, delete. Each task belongs to the logged-in user.
- **Auth**: Protected API; frontend stores JWT in localStorage.

## Tech stack

- **Backend**: Java 17, Spring Boot 3.x, Spring Data JPA, MySQL 8, Flyway, JWT (jjwt), BCrypt.
- **Frontend**: React 18, Vite, React Router, Axios.
- **Deploy**: Docker, docker-compose.

## Run locally (without Docker)

### Backend

1. Start MySQL 8 on `localhost:3306` with a database `taskdb` (or set `SPRING_DATASOURCE_*` and create the DB).
2. From project root:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. API runs at `http://localhost:8080`.

### Frontend

1. Create `frontend/.env` with:
   ```
   VITE_API_URL=http://localhost:8080
   ```
2. From project root:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`.

## Run with Docker

From project root:

```bash
docker compose up -d --build
```

- **Frontend**: http://localhost:3000  
- **Backend API**: http://localhost:8080  
- **MySQL**: localhost:3306 (user `root`, password from `MYSQL_ROOT_PASSWORD`, default `taskapp`)

Set `VITE_API_URL=http://localhost:8080` when building the frontend image so the browser calls the backend correctly (default in docker-compose).

Optional env file (e.g. `.env` in project root):

```env
MYSQL_ROOT_PASSWORD=your-secure-password
MYSQL_DATABASE=taskdb
JWT_SECRET=your-long-random-secret-at-least-256-bits
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
VITE_API_URL=http://localhost:8080
```

## Deploy

### Option A: Railway (or Render)

1. Push the repo to GitHub.
2. **Railway**: Create a project, add MySQL, then add Backend (root directory `backend`, Dockerfile) and Frontend (root directory `frontend`, Dockerfile or static build). Set env vars for backend: `SPRING_DATASOURCE_*`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS` (your frontend URL). For frontend set `VITE_API_URL` to the backend public URL. Generate domains for both services.
3. **Render**: Create Web Service (backend) and Static Site or Web Service (frontend). Add MySQL or use an external DB. Configure env vars and public URLs similarly.

### Option B: VPS (DigitalOcean / AWS EC2 / Linode)

1. Provision an Ubuntu 22.04 server; open ports 22, 80, 443 (and optionally 8080 if not using a reverse proxy).
2. Install Docker and Docker Compose v2.
3. Clone the repo, create `.env` with production values (`MYSQL_ROOT_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, `VITE_API_URL` if needed).
4. Run `docker compose up -d --build`. Optionally put Nginx in front: proxy `/` to frontend (port 80 or 3000) and `/api` to backend (port 8080), then set frontend API base URL to `/api` for same-origin. Use Certbot for HTTPS.

## API

- `POST /api/auth/register` — body `{ "username", "password" }` → 201 `{ "username" }`.
- `POST /api/auth/login` — body `{ "username", "password" }` → 200 `{ "token", "expiresAt" }`.
- `GET /api/tasks` — list tasks (JWT required).
- `GET /api/tasks/{id}` — get one task (JWT, must own).
- `POST /api/tasks` — body `{ "title", "description?" }` → 201 (JWT).
- `PUT /api/tasks/{id}` — body `{ "title?", "description?", "completed?" }` → 200 (JWT).
- `DELETE /api/tasks/{id}` — 204 (JWT).

Errors: `{ "message", "path" }`.

## Project layout

- `backend/` — Spring Boot (Maven). Packages: `controller`, `service`, `repository`, `entity`, `dto`, `util`, `security`, `exception`.
- `frontend/` — Vite + React. `src/api`, `src/pages`, `src/components`.
- `docker-compose.yml` — MySQL, backend, frontend.
