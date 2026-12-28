# AthletiQ Pro

**Sports event operations, registration workflows and planning analytics.**

[Open the interactive public demo](https://athletiq-talent-intelligence.humanebull64.chatgpt.site) · [Architecture](docs/ARCHITECTURE.md) · [Pro release notes](docs/PRO-RELEASE.md)

The public demo is an independent, browser-only environment with fictional records and simulated one-second telemetry. It does not require a login or backend infrastructure. The full-stack organizer application uses real APIs and never substitutes simulated registration data.

## Project highlights

- React organizer workspace with live session clock, API synchronization age, measured sync duration, status filtering, registration totals and activity.
- Existing Spring Boot APIs for organizer authentication, events, versioned application forms, event applications and human review.
- FastAPI planning analytics: an ordinary least-squares model fitted on aggregate historical registration counts. Validated input, non-negative predictions, and in-sample RMSE.
- PostgreSQL persistence (including refresh sessions), JWT access tokens, and configured Redis infrastructure.
- Separate interactive demo for reviewers; no personal data required.
- Docker Compose local-development configuration and CI.

## Start locally (Windows)

1. Install and start Docker Desktop (Docker Compose v2). Open Command Prompt in the extracted project folder.
2. Run:

```cmd
powershell -NoProfile -ExecutionPolicy Bypass -File setup-local.ps1
```

The script creates a fresh ignored `.env` with random local database and JWT secrets if no file exists. The startup can take several minutes. Open http://localhost:5173 after the backend starts.

- Organizer: http://localhost:5173
- Reviewer demo: http://localhost:5173/demo/
- FastAPI docs: http://localhost:8000/docs
- Backend health: http://localhost:8080/actuator/health

Register a **fictional test organizer** using a test email address. The original local development verification service prints a token in the backend log; run `docker compose logs backend` and use the token corresponding to your own newly created account on the Verify screen. Log in after verification. This is a local development flow only; do not expose the development backend publicly.

To stop: `docker compose down`. Volumes preserve development data.

## Run the reviewer demo without Docker

Open the public demo link above, or serve the bundled browser demo:

```cmd
cd browser-demo
npm start
```

Open http://localhost:4173 (see the terminal for the actual URL). The demo runs entirely in the browser.

## Architecture

```text
React organizer UI ─── /api ─── Spring Boot ── PostgreSQL
         │                              └── Redis (configured)
         └── /planning ── FastAPI ── aggregate trend forecast

Reviewer demo ── browser-only simulated data, no backend
```

## Development and testing

```text
frontend/    npm ci && npm test && npm run build
backend/     mvnw.cmd -DskipTests package   (JDK 21)
ai-service/  python -m pip install -r requirements.txt
             python -m unittest -v
browser-demo/ npm test
```

For manual full-stack development, use the original backend and database settings documented under docs/. Start the analytics server from ai-service with `python -m uvicorn app:app --port 8000`, and use `npm run dev` in frontend. Vite proxies both APIs. Start PostgreSQL and Redis, and supply the required environment variables to the Spring process.

## Important limitations

- The historical Java candidate evaluation provider is a **mock**, not a trained model or an AI hiring/recruitment decision system. Its evaluation outputs are not validated for real selection decisions. The planning forecast is a real statistical model for aggregate workload, not a candidate-scoring model.
- The forecasting UI uses explicitly labeled sample counts; the live organizer metrics come from its own backend. The public demo uses fictional athletes and simulated telemetry.
- The local backend uses development token logging and in-memory email verification; production email delivery, hardened authentication/session handling, security review, and managed infrastructure would be required for public deployment.
- Docker configuration is for local development. Do not expose test data, credentials, or database ports publicly.
