# Notes API: Dockerized Node.js + PostgreSQL

Small REST API (Node.js, Express) with a PostgreSQL database, containerized with a multi-stage Dockerfile and Docker Compose.

## Run

```bash
cp .env.example .env
docker compose up --build -d
```

## Endpoints

- `GET /health`
- `GET /notes`
- `POST /notes` with JSON body `{"text": "your note"}`

## What is inside

- Multi-stage Dockerfile (build stage + slim runtime stage, runs as non-root user)
- `docker-compose.yml` with app, database, named volume (`pgdata`) and healthchecks
- Credentials come from environment variables (`.env`), none are hard-coded

## Stop

```bash
docker compose down
```
