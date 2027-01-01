# bloom.

**Grow into the person you want to become.**

Bloom is a mobile-first planner for faith, fitness, finances and personal wellbeing. This is a TypeScript + Python rewrite of the original browser-local Bloom prototype, using a real Expo/React Native frontend and a FastAPI service that connects to the OpenAI Responses API.

## What works

- Five persistent mobile tabs: **Home, Goals, Progress, Calendar, Coach**
- Weekly and monthly calendars, daily checklists, recurring and one-off goals, custom categories
- Goal start dates, milestones, streaks, dated activity and financial contribution timelines
- Traffic-light progress based on the pace elapsed so far, not just the end-of-period completion percentage
- Islamic or general inspiration, optional prayer and fasting widgets, custom quotes and journal prompts
- A minimal or full dashboard, with individually hideable cards
- Interactive week/month/year Bloom recaps, future-self projections, personal garden and guided journeys
- Real, opt-in AI coaching and personalised recaps when the backend is configured
- Free and Plus subscription **preview** (£5.99/month or £39.99/year), not real billing

The mobile application is local-first: it persists goals and activity using AsyncStorage, including sample data for a buyer demo. The Python service processes AI requests only and does not store chat/journal text. Its SQLite database stores only a daily request count.

## Stack and repository

```text
bloom/
├── frontend/                 Expo / React Native / TypeScript
│   ├── src/app/              Expo Router tabs, goal details, settings and membership
│   ├── src/components/       Shared UI and visualisations
│   ├── src/domain/           Typed business rules: goals, dates, progress, prayer estimates
│   ├── src/services/         Device persistence and API client
│   └── tests/                Domain tests
├── backend/                  Python / FastAPI
│   ├── app/                  API, Pydantic schemas, model client and persistent quota
│   ├── tests/                Mock provider integration tests
│   ├── Dockerfile
│   └── requirements.txt
├── compose.yaml
└── .github/workflows/ci.yml
```

```mermaid
flowchart LR
  A[Expo TypeScript app] --> B[AsyncStorage local activity]
  A -->|Opt-in HTTPS / JSON| C[FastAPI AI service]
  C -->|Authenticated provider request| D[OpenAI Responses API]
  C --> E[SQLite daily quota]
```

## Run locally

Requirements: Node.js 24, npm, Python 3.12, and Expo Go or an Android/iOS development device.

### 1. Frontend

```bash
cd frontend
npm ci
cp .env.example .env
npm start
```

Select your platform in Expo, or run `npm run web`. The planner itself works without an AI API key.

### 2. Python AI backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Generate a dev token and place it in backend/.env along with OPENAI_API_KEY.
python -c "import secrets; print(secrets.token_urlsafe(32))"
uvicorn app.main:app --host 127.0.0.1 --port 8000 --env-file .env
```

Alternatively, from the repository root after configuring `backend/.env`:

```bash
docker compose up --build
```

The development Compose configuration binds to localhost by default.

### 3. Connect the two

Set these values in `frontend/.env`:

```dotenv
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
EXPO_PUBLIC_DEV_TOKEN=the-same-development-token
```

For testing on a physical phone, use your computer's LAN IP address, bind the backend intentionally to your LAN, and restrict firewall access to trusted devices. Android emulators may use `http://10.0.2.2:8000`. Restart Expo after changing environment variables.

Never put the provider's `OPENAI_API_KEY` in frontend code, Expo public variables, or git. The shared frontend development token is visible to anyone who inspects the app bundle; **it is not production user authentication**.

In Bloom, go to Customise → AI companion & privacy and enable consent. Faith, finance, and journal access are individually off by default. Then use Coach or the AI reflection button in Bloom Wrapped.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health and whether AI is configured |
| POST | `/v1/coach` | Answer a user message using permissioned goal summaries |
| POST | `/v1/recap` | Generate encouraging, actionable period reflection |

The model defaults to `gpt-6-luna` and can be changed in `OPENAI_MODEL`. The service sends `store: false`, caps each response to 650 output tokens and enforces a persistent global daily request quota. Request a different model if unavailable to your API project. Provider-side usage logs and retention are governed by your OpenAI API account terms.

OpenAPI documentation: `http://localhost:8000/docs`.

## Tests

```bash
cd frontend
npm run typecheck
npm test
npm run export
```

```bash
cd backend
python -m unittest discover -s tests -v
```

Backend tests use a mock HTTP transport and do **not** spend API credits.

## Before a consumer release

This repository is a functional local-first MVP, not a fully production-hardened subscription service. Before publishing to the App Store or Play Store:

- Add real sign-in, server-side subscription entitlements, and per-account AI quotas; the shared development token must be replaced.
- Implement RevenueCat or native payments with verified webhooks. Membership buttons currently change preview state only.
- Add secure, user-controlled cloud sync (e.g. authenticated PostgreSQL), data export, account deletion, encrypted handling of sensitive reflections, and a privacy assessment.
- Add robust AI safety evaluation, monitoring and provider spend limits. AI can make mistakes.
- Verify prayer times against regional mosque timetables and add exact-location/adjustment support. Current locations and calculation methods generate approximate solar timings, including unavailable twilight indicated by —; no high-latitude adjustment is implemented.
- Test on physical iOS and Android devices, complete accessibility checks, and add production app icons.
- Add scheduled weekly recap notifications, cloud sync, and premium theme/widget integrations when validated.

No real secrets, users' data, or payment credentials belong in this repository. The demo includes synthetic activity only.

## Reference documentation

- [Expo Router](https://docs.expo.dev/router/introduction/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
