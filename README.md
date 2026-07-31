# World Weather (MEAN)

A full-stack weather dashboard that plots **253 countries and territories** as
live weather stations — each showing local time, temperature, sky conditions,
air quality, and a live currency exchange rate — over an **interactive world-map
backdrop** that pans and zooms to whichever station you hover.

Built on the **MEAN stack** (MongoDB · Express · Angular · Node.js) with one
strict architectural rule: **all business logic lives in the Node/Express
backend; the Angular frontend is presentation-only.**

---

## What it does

- **Live weather + air quality** for every country (via Open-Meteo) — fetched,
  chunked, retried, merged, and cached server-side (1-hour shared cache).
- **Live currency exchange rates** (open.er-api.com), USD-based, cached.
- **Server-side classification** — WMO code → description, AQI → category,
  °C → °F — never in the client.
- **MongoDB-backed country dataset** — seeded on first run; the API reads it from
  Mongo (and falls back to a bundled seed if the database is unavailable).
- **Interactive world map** that pans/zooms to the hovered station.
- Sort (country / capital / AQI / year), search, favourites, India pinned first,
  infinite scroll.
- **Resilient by design** — if the backend can't reach the upstream APIs, the
  browser relays the raw responses back and the API *still* performs all
  merging / classification. The browser holds no domain logic.

---

## Stack & skills

| Area | Technologies |
| ---- | ------------ |
| Database | **MongoDB** (via **Mongoose**) — seeded country collection, graceful in-memory fallback |
| Backend | **Node.js** + **Express** (ES modules) — REST API, thin controllers, typed-JSDoc services, in-memory TTL cache, CORS, native `fetch` |
| Frontend | **Angular 19** (standalone components + **signals**), **TypeScript**, **SCSS** — presentation only |
| Testing | **node:test** + **supertest** (API); **Jest** + jest-preset-angular (SPA, headless jsdom — no browser) |

**Design:** a vibrant "ethereal-glass / aurora" system — deep space-navy
background with drifting aurora orbs, glassmorphic station cards, an electric
cyan → violet → pink accent, and a meteorological-instrument feel (monospace
readouts). Fonts: **Space Grotesk** (display), **Plus Jakarta Sans** (body),
**JetBrains Mono** (data). Respects `prefers-reduced-motion`.

---

## Project structure

```
WeatherApplicationMEAN/
├── backend/                     # Node.js + Express + MongoDB API — ALL business logic
│   ├── src/
│   │   ├── server.js                 # host bootstrap: DB connect + listen
│   │   ├── app.js                    # Express app factory (also used by tests)
│   │   ├── config/
│   │   │   ├── env.js                 # centralised runtime config (port, CORS, Mongo URI)
│   │   │   └── db.js                  # Mongo connection + country seeding + fallback
│   │   ├── controllers/
│   │   │   └── weatherController.js   # thin HTTP handlers
│   │   ├── routes/weatherRoutes.js    # route → controller map
│   │   ├── models/Country.js          # Mongoose schema
│   │   ├── data/countries.js          # 253 countries/territories seed dataset
│   │   ├── services/                  # weather/FX integration, classification, cache
│   │   └── scripts/seed.js            # standalone (re-)seed script
│   ├── tests/                         # node:test unit + supertest integration tests
│   └── package.json
├── frontend/                    # Angular 19 SPA — presentation only
│   ├── src/
│   │   ├── main.ts · index.html · styles.scss   # bootstrap + global design tokens
│   │   └── app/
│   │       ├── app.component.*        # root: aurora + world map + dashboard
│   │       ├── core/                  # models, i18n, visuals, signal services, API client
│   │       └── components/            # world-map, dashboard, region-card
│   ├── proxy.conf.json                # dev proxy: /api → API on :5135
│   ├── angular.json · package.json
├── package.json                 # npm workspaces root → one shared node_modules
├── ARCHITECTURE.md · PROJECT_PLAN.md · CONTRIBUTING.md · PROMPTS*.md
└── .github/workflows/ci.yml     # CI: install once (workspaces) → test + build
```

---

## Backend responsibilities

Everything that isn't purely visual is server-side:

| Concern | Where |
| ------- | ----- |
| Country list + coordinates + currency + founding year | `backend/src/data/countries.js` → MongoDB → `GET /api/countries` |
| Live weather + air quality (fetch, chunk, retry, merge, cache) | `backend/src/services/regionWeatherService.js` → `GET /api/regions` |
| Live exchange rates (USD base, cached) | `backend/src/services/currencyRatesService.js` |
| WMO code → description, AQI → category, °C → °F | `backend/src/services/weatherClassifier.js` |
| Gradients, colours, layout, sorting, search, favourites, UI strings | `frontend/` (presentation only) |

### API endpoints

| Method | Route | Purpose |
| ------ | ----- | ------- |
| `GET`  | `/health` | Liveness probe |
| `GET`  | `/api/countries` | The country dataset (MongoDB-backed) |
| `GET`  | `/api/regions` | Live weather + air quality + currency, merged server-side |
| `POST` | `/api/regions/merge` | Fallback: merges raw Open-Meteo + FX results relayed by the browser |

---

## Getting started

**Prerequisites:** Node.js 18.17+ / 20+ / 22+. MongoDB is **optional** for local
dev — without it the API runs on the bundled in-memory country seed.

This is an **npm-workspaces monorepo** — one install at the repo root creates a
single shared `node_modules` for both apps:
```bash
npm install            # from the repo root — installs backend + frontend
```

### 1. Run the backend — http://localhost:5135
```bash
npm run dev:api        # or: npm run start:api
```
Optionally `cp backend/.env.example backend/.env` to set `MONGODB_URI`, `CORS_ALLOWED_ORIGINS` or `PORT`.

### 2. Run the frontend — http://localhost:4200
```bash
npm run start:web
```
`start:web` runs `ng serve`, which **proxies `/api/*` and `/health` to the API on
port 5135** (see [`frontend/proxy.conf.json`](frontend/proxy.conf.json)) — so
there's no CORS to configure in dev. Open <http://localhost:4200>. Both servers
must be running; if the API is down the UI shows a friendly error.

### Optional: local MongoDB
The API runs with **no database** (bundled in-memory seed), but you can point it
at a real MongoDB for persistence. It reads `MONGODB_URI` from `backend/.env` and
defaults to `mongodb://127.0.0.1:27017/weather`, so a **local instance needs no
config** — just have MongoDB running. The country collection is seeded
automatically on first connect (or run `npm run seed` from the repo root to force
a refresh).

**Install a local MongoDB toolchain:**

```bash
# Windows (winget) — tested with the versions below
winget install --id MongoDB.Server -e         # Community Server 8.3.x → auto-start Windows service on :27017
winget install --id MongoDB.Shell -e          # mongosh 2.9.x — the MongoDB shell (optional)
winget install --id MongoDB.Compass.Full -e   # Compass 1.49.x — the MongoDB GUI (optional)

# macOS (Homebrew)
brew tap mongodb/brew && brew install mongodb-community

# Any OS (Docker)
docker run -d -p 27017:27017 --name mongo mongo:8
```

The Windows Community Server installs as an **auto-start service**, so the API
connects on the default URI with no further setup. Inspect the data with the
shell or the GUI using the same connection string:

```bash
mongosh "mongodb://127.0.0.1:27017/weather"   # e.g. db.countries.countDocuments()  →  253
```

### Run the tests
```bash
npm test               # backend (node:test) + frontend (Jest, headless jsdom)
# …or individually:
npm run test:api
npm run test:web
```

### Production build
```bash
npm run build:web      # emits frontend/dist/frontend (serve behind any static host + reverse proxy)
```

---

## Branch workflow

This repo follows a **trunk-based, feature-branch workflow**. `main` is the only
long-lived branch — always green. All work happens on short-lived branches opened
as pull requests, squash-merged, then deleted.

| Prefix | Use for | Example |
| ------ | ------- | ------- |
| `feature/` | new functionality | `feature/hourly-forecast` |
| `fix/`     | bug fixes | `fix/aqi-rounding` |
| `docs/`    | documentation only | `docs/api-examples` |
| `chore/`   | tooling, deps, refactors | `chore/bump-angular` |

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs the **backend
tests + frontend build on every push and PR** to `main`. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the full workflow.

---

## Documentation

| Doc | Covers |
| --- | ------ |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Vendor-neutral architecture + diagram |
| [PROJECT_PLAN.md](PROJECT_PLAN.md) | Scope, estimates, and the MERN → MEAN migration estimate |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching / PR workflow |
