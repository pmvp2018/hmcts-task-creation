# HMCTS Developer Challenge - Task Manager

This repository contains a straightforward task management system built for the HMCTS developer challenge. It allows caseworkers to create, track, update, and remove tasks.

## Tech stack

- Frontend: Angular 20
- Backend: Node.js + Express
- Database: SQLite (better-sqlite3)
- Tests: Node test runner + Supertest (backend)

## Features

- Create task (title, optional description, status, due date/time)
- Retrieve task by ID
- Retrieve all tasks
- Update task status
- Delete task
- Validation and error handling
- Unit/integration tests for API endpoints

## Project structure

- `frontend` - Angular UI
- `backend` - Express API + SQLite

## Run locally

### 1) Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on `http://localhost:3001`.

### 2) Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:4200`.

## API Endpoints

### Health

- `GET /health`

### Create task

- `POST /tasks`
- Body:

```json
{
  "title": "Prepare hearing bundle",
  "description": "Optional",
  "status": "TODO",
  "dueDateTime": "2026-06-01T09:30:00.000Z"
}
```

### Get all tasks

- `GET /tasks`

### Get task by ID

- `GET /tasks/:id`

### Update task status

- `PATCH /tasks/:id/status`
- Body:

```json
{
  "status": "DONE"
}
```

### Delete task

- `DELETE /tasks/:id`

## Validation rules

- `title`: required, non-empty string
- `description`: optional string
- `status`: one of `TODO`, `IN_PROGRESS`, `DONE`
- `dueDateTime`: required valid date-time string

## Run tests

```bash
cd backend
npm test
```

## Notes

- SQLite database file is created as `backend/tasks.db` when backend starts.
- CORS is enabled for local frontend/backend development.
- No personal information is included in this repository to support name-blind assessment.
