# AI Support Triage & Recovery Hub (Option A)

Full-stack MVP using Next.js + Node.js (Express) + PostgreSQL + BullMQ + OpenAI.

## Requirements
- Docker + Docker Compose
- OpenAI API key (optional; fallback triage runs without it)

## Quick Start
1. Create environment file at backend/.env (used by Docker Compose):
   - `OPENAI_API_KEY=your_key_here`
   - `OPENAI_MODEL=gpt-4o-mini`
2. Start the stack:
   - `docker compose up --build`
3. Open:
   - Frontend: http://localhost:3001
   - API: http://localhost:8000/health

## What’s Implemented
- **POST /tickets** creates tickets and returns immediately (background triage via BullMQ).
- **Worker** processes triage in the background and updates DB fields with validated JSON.
- **Dashboard** lists tickets color-coded by urgency and supports editing draft + resolving.

## Local Development (No Docker)
### Backend
1. Copy backend/.env.example to backend/.env and set values.
2. Install dependencies: `npm install`
3. Initialize DB schema: `npx prisma db push`
4. Start API: `npm run dev`
5. Start worker: `npm run worker`

### Frontend
1. Copy frontend/.env.example to frontend/.env
2. Install dependencies: `npm install`
3. Start: `npm run dev`

## Notes for Reviewers
- Background processing is handled with BullMQ + Redis.
- AI output is validated with `zod` to ensure structured fields (category, sentiment, urgency).
- When OpenAI is unavailable, a deterministic fallback triage is applied.
