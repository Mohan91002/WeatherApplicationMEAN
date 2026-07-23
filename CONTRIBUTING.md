# Contributing

This project uses a **feature-branch workflow**. `main` is always green; all work
happens on short-lived branches merged via pull request.

## 1. Branch off `main`

```bash
git checkout main
git pull
git checkout -b feature/my-change
```

Name branches by type + short kebab description:

| Prefix | Use for | Example |
| ------ | ------- | ------- |
| `feature/` | new functionality | `feature/hourly-forecast` |
| `fix/`     | bug fixes | `fix/aqi-rounding` |
| `docs/`    | documentation only | `docs/api-examples` |
| `chore/`   | tooling, deps, refactors | `chore/bump-angular` |

## 2. Develop & test locally

See [README → Getting started](README.md#getting-started) to run the apps. Run
the checks before pushing:

```bash
cd backend && npm test          # node:test unit + supertest integration
cd frontend && npm test          # Jest (headless jsdom, no browser needed)
cd frontend && npm run build     # type-check + production build
```

## 3. Commit

- Keep commits focused; use imperative subject lines ("Add hourly forecast").
- Reference issues where relevant.

## 4. Open a pull request

1. Push your branch and open a PR against `main`.
2. CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs the
   **backend tests + frontend build on every push and PR**.
3. Get a review, keep your branch up to date with `main`, then squash-merge when
   green and delete the branch.

## Architectural rule

Keep **all business logic in the Node/Express backend** (`backend/`). The Angular
frontend (`frontend/`) is presentation-only — it renders what the API returns and
holds no domain logic.

## First-time remote (optional)

This repository is currently local. To enable pull requests, add a remote and push:

```bash
git remote add origin <your-repo-url>
git push -u origin main
```
