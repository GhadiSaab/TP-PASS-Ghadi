# Todo API

A simple REST API for managing todos, built with Node.js, Express, and PostgreSQL. Includes real-time alerts via Server-Sent Events (SSE).

## Prerequisites

- Node.js 18+
- Docker (for local PostgreSQL)

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start a PostgreSQL database

```bash
docker run -d \
  --name todo-postgres \
  -e POSTGRES_USER=todo_user \
  -e POSTGRES_PASSWORD=todo_pass \
  -e POSTGRES_DB=todos \
  -p 5433:5432 \
  postgres:16-alpine
```

### 3. Configure environment

```bash
cp .env.example .env
```

The default `.env` matches the Docker container above and works out of the box:

```env
PORT=3000
POSTGRESQL_ADDON_URI=postgresql://todo_user:todo_pass@localhost:5433/todos
APP_NAME=MonApp
```

### 4. Start the server

```bash
npm start
```

The server will create the `todos` table automatically on first startup.

---

## Environment variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port to listen on | `3000` |
| `POSTGRESQL_ADDON_URI` | PostgreSQL connection URI | `postgresql://user:pass@host:5432/todos` |
| `APP_NAME` | Name returned by `/health` | `MonApp` |

---

## API endpoints

### `GET /health`
Returns app and database status.

```bash
curl http://localhost:3000/health
```

### `GET /todos`
List all todos. Filter by status with `?status=pending` or `?status=done`.

```bash
curl http://localhost:3000/todos
curl http://localhost:3000/todos?status=pending
```

### `POST /todos`
Create a new todo. `title` is required.

```bash
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "My task", "description": "Details", "due_date": "2026-12-01"}'
```

### `PATCH /todos/:id`
Partially update a todo (any combination of `title`, `description`, `due_date`, `status`).

```bash
curl -X PATCH http://localhost:3000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

### `DELETE /todos/:id`
Delete a todo.

```bash
curl -X DELETE http://localhost:3000/todos/1
```

### `GET /todos/overdue`
List pending todos whose `due_date` is in the past.

```bash
curl http://localhost:3000/todos/overdue
```

### `GET /alerts`
Subscribe to real-time SSE alerts. Keeps the connection open and receives `todo_alert` events when triggered. A `ping` event is sent every 30 seconds to keep the connection alive.

```bash
curl -N http://localhost:3000/alerts
```

### `POST /todos/:id/notify`
Push an SSE alert for a todo to all connected clients.

```bash
curl -X POST http://localhost:3000/todos/1/notify
```

---

## Deploying to Clever Cloud

1. Create a **Node.js** application in the Clever Cloud console.
2. Add a **PostgreSQL** add-on and link it to the app — `POSTGRESQL_ADDON_URI` is injected automatically.
3. Set the `APP_NAME` environment variable in the app's configuration.
4. Push your code:

```bash
git remote add clever <your-clever-git-url>
git push clever main
```
