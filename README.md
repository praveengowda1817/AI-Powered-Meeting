# Cognitive AI - Meeting Intelligence Web Application

Cognitive AI is a full-stack AI-powered meeting intelligence platform with live audio transcription, AI analysis, and searchable meeting archives.

## Tech Stack

- Frontend: React + Tailwind CSS
- Backend: Node.js + Express + Socket.io
- AI Microservice: Python + FastAPI
- Database: MongoDB
- AI APIs: OpenAI Whisper + GPT

## Project Structure

```
client/      # React UI (dashboard, archive, settings, auth)
server/      # Express API, JWT auth, meeting persistence, websocket gateway
ai-service/  # FastAPI microservice for transcription + analysis
```

## Features Implemented

- JWT authentication (register/login/me)
- Protected API routes and UI routes
- Live command center:
  - Start/stop meeting
  - Browser microphone recording via MediaRecorder
  - Live recording status indicator
  - Recent meetings list
- Real-time pipeline:
  - Audio chunks -> backend Socket.io -> FastAPI `/transcribe`
  - Transcript -> FastAPI `/analyze` -> live summary/action/sentiment/entities
- Meeting repository:
  - Save transcript/summary/action-items/sentiment/entities/timestamps/user
  - Search by keyword and filter by date
- Settings page:
  - Model selection
  - Slack webhook mock field
  - Profile name update
- Dark theme responsive layout with sidebar/header/cards/live panels

## Setup Instructions

### 1) Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB running locally (or cloud URI)
- OpenAI API key (optional for live AI; app has graceful fallback text without key)

### 2) Configure environment variables

Copy and edit env files:

- Root example: `.env.example`
- Server: `server/.env.example` -> `server/.env`
- Client: `client/.env.example` -> `client/.env`
- AI service: `ai-service/.env.example` -> `ai-service/.env`

### 3) Install dependencies

```bash
cd server && npm install
cd ../client && npm install
cd ../ai-service && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
```

### 4) Run services

Terminal 1:
```bash
cd ai-service
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Terminal 2:
```bash
cd server
npm run dev
```

Terminal 3:
```bash
cd client
npm run dev
```

Open: [http://localhost:5173](http://localhost:5173)

## API Documentation

### Auth APIs

- `POST /api/auth/register`
  - body: `{ "name": "User", "email": "user@example.com", "password": "secret" }`
  - returns: `{ token, user }`

- `POST /api/auth/login`
  - body: `{ "email": "user@example.com", "password": "secret" }`
  - returns: `{ token, user }`

- `GET /api/auth/me` (Bearer token)
  - returns current user profile/settings

### Meeting APIs

- `POST /api/meetings` (Bearer token)
  - body: `{ "title": "Daily Sync" }`
  - creates a meeting session

- `GET /api/meetings` (Bearer token)
  - query params:
    - `q` keyword search (title/transcript/summary)
    - `from` date (ISO or yyyy-mm-dd)
    - `to` date
  - returns list of meetings

- `GET /api/meetings/:id` (Bearer token)
  - returns one meeting

- `PUT /api/meetings/:id` (Bearer token)
  - updates meeting data

### Settings API

- `PUT /api/settings` (Bearer token)
  - body: `{ "name": "...", "model": "gpt-4o", "slackWebhook": "..." }`

### AI API (backend proxy)

- `POST /api/ai/analyze` (Bearer token)
  - body: `{ "transcript": "...", "model": "gpt-4o-mini" }`

### FastAPI AI Microservice

- `GET /health`
- `POST /transcribe`
  - body: `{ "audio_base64": "<base64 webm>" }`
  - response: `{ "text": "transcribed text" }`

- `POST /analyze`
  - body: `{ "transcript": "...", "model": "gpt-4o-mini" }`
  - response:
    ```json
    {
      "summary": "....",
      "action_items": ["..."],
      "sentiment": "neutral",
      "entities": ["Alice", "Acme Corp"]
    }
    ```

## Socket.io Events

Client -> Server:
- `join_meeting`: `{ meetingId }`
- `audio_chunk`: `{ meetingId, audioBase64 }`
- `end_meeting`: `{ meetingId }`

Server -> Client:
- `transcript_update`: `{ transcript, summary, actionItems, sentiment, entities }`
- `meeting_error`: `{ message }`

## Notes

- Use HTTPS and secure cookies/token storage for production.
- Add rate limiting, validation, and background queues for large meetings.
- For production transcription, consider batching and chunk-size tuning.
