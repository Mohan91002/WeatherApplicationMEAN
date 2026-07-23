# World Weather — Scope, Estimates & Migration Plan

What was built (on the **MEAN** stack), a **traditional vs AI-assisted** build
estimate, and — the headline of this document — the **MERN → MEAN migration
estimate**.

> All figures are planning estimates. "dev-day" = one focused engineer-day (~6
> productive hours). Swap in your own blended rate for cost.

---

## 1. What is built (scope baseline)

| Area | Detail |
| ---- | ------ |
| Backend | Node.js/Express API (ES modules): `/health`, `/api/countries`, `/api/regions`, `POST /api/regions/merge`; thin controllers over domain services |
| Backend services | `weatherClassifier`, `currencyRatesService`, `regionWeatherService`; in-memory TTL cache; native `fetch`; retry + chunking + graceful fallback |
| Database | MongoDB (Mongoose) — country collection seeded on first run, in-memory seed fallback |
| Data | 253 countries/territories (name, capital, flag, coords, currency, founding year, official language) |
| Integrations | Open-Meteo (weather + air quality), open.er-api (FX), flagcdn (flags) |
| Frontend | Angular 19 standalone SPA (signals, SCSS): station cards, live world-extremes hero, interactive world-map backdrop |
| Frontend features | Sort (country/capital/AQI/year), search, favourites (localStorage), infinite scroll + scroll-up unload, timezone label, founding year, official language, currency |
| Tests | Backend node:test/supertest (18 passing); Frontend Jest + jest-preset-angular (headless jsdom, 7 passing) |

Architecture detail lives in [ARCHITECTURE.md](ARCHITECTURE.md). The golden rule:
**all business logic is server-side; the Angular client only renders.**

---

## 2. MERN → MEAN migration estimate  ⭐

This repo started as **MERN** (React + Vite frontend). The migration converts the
frontend to **Angular 19** (standalone + signals), reworks the backend into a
config + controllers layout, trims the repo to a lean MEAN project, and applies a
vibrant redesign — while keeping the API contract and all backend tests intact.

### Traditional effort (one focused frontend engineer)

| Phase | Work | dev-days |
| ----- | ---- | :------: |
| 1 | Angular scaffold + toolchain + dev proxy + CI | 0.5 |
| 2 | Port the core: models, i18n, visuals, world-map data, map-focus **signal** service, API client + browser-relay fallback | 1.0 |
| 3 | Port + rewrite the three components (world map, dashboard with state/infinite-scroll/signals, station card) | 2.5 |
| 4 | Vibrant design system: tokens, aurora backdrop, glass cards, custom-easing motion, responsive, a11y | 1.5 |
| 5 | Backend rework (config module + thin controllers), keep all tests green | 0.5 |
| 6 | Repo trim (drop AWS/Terraform/Docker/CodeCarbon) + docs rewrite | 0.5 |
| 7 | QA: cross-browser, a11y, test + build hardening | 1.0 |
| | **Total** | **≈ 7.5 dev-days** |

- **Single engineer:** ≈ **1.5–2 weeks** calendar (incl. review + PM overhead).
- **Two people** (FE engineer + reviewer): ≈ **1 week** calendar.
- **Cost (rule of thumb):** ~$2.5k (offshore) → ~$7k (onshore) for the ~7.5 days.

### AI-assisted (what actually happened here)

| Metric | Traditional | AI-assisted (this project) |
| ------ | ----------- | -------------------------- |
| Elapsed time | ~1.5–2 weeks | **~1 working session (hours)** |
| People | 1 FE + reviewer | 1 human (direction/review) + agent |
| Effort | ~7.5 dev-days | a handful of prompts + review |
| Verification | manual | backend tests green + Angular build + live preview checks |

> AI-assisted was **~10–15× faster** on elapsed time for a migration of this size,
> **provided** a human reviews architecture, correctness and accessibility before
> go-live.

---

## 3. Original build estimate (condensed)

For reference, a from-scratch traditional build of this app (backend + frontend +
tests + a small design system):

| Item | Estimate |
| ---- | -------- |
| Effort | ~360 person-hours |
| Team | ~3.5–4 FTE (BE, FE, QA, DevOps, UX, PO/SM) |
| Duration | ~4 × 2-week sprints (~2 months) to production |
| Build cost | ~$18k–$55k (rate-dependent) |

AI-assisted, the same scope collapses to a small number of prompt-driven sessions
with a human reviewer — the same multiplier described in §2.
