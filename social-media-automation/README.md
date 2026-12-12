# SocialPilot AI

An AI-assisted social media content generation, approval, scheduling, and mock publishing platform built with React, Node.js, PostgreSQL, Redis, BullMQ, and OpenAI.

## Features

- JWT authentication and protected APIs
- AI-assisted captions, hashtags, and CTAs
- Fallback local generation when `OPENAI_API_KEY` is not configured
- Unsupported-claim screening
- Draft, edit, approve, reject, and regenerate workflows
- Facebook and Instagram mock publishing
- Immediate and scheduled publishing
- BullMQ background worker with retries and exponential backoff
- Idempotent publishing requests
- Dashboard statistics and publishing history
- Docker Compose deployment

## Architecture

- `frontend/`: React + Vite user interface
- `backend/`: Express API and Prisma/PostgreSQL access
- `backend/src/queues/`: BullMQ publishing queue
- `backend/src/workers/`: background publishing worker
- `backend/src/services/`: OpenAI and mock publishing providers

## Demo Credentials

- Email: `demo@socialpilot.ai`
- Password: `Demo@123`

The demo user is created automatically by the backend Docker startup command and by `npm run seed`.

## Run with Docker

```bash
docker compose up --build
```

Open the application at `http://localhost:3000`.

The API health endpoint is `http://localhost:5000/api/health`.

Stop the stack:

```bash
docker compose down
```

To remove database data:

```bash
docker compose down -v
```

Set `OPENAI_API_KEY` in the shell or a root `.env` file to enable real OpenAI generation. Without a key, the application uses a safe deterministic fallback so it remains testable.

## Local Development

Requirements: Node.js 22+, PostgreSQL, and Redis.

1. Copy `backend/.env.example` to `backend/.env`.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. Install and migrate:

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

4. Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
npm test
```

Frontend build:

```bash
cd frontend
npm run build
```

## Publishing Behavior

Actual Facebook/Instagram API credentials are optional. Publishing is labelled as a mock provider and returns a mock provider post ID. Publishing jobs are created only for approved posts.

Idempotency is enforced using an `Idempotency-Key` request header/body field or a deterministic key derived from post, platform, and scheduled time.

BullMQ retries failed jobs up to three attempts with exponential backoff.