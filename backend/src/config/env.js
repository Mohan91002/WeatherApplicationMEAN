/**
 * Centralised runtime configuration, read once from the environment so the rest
 * of the app never reaches into `process.env` directly. Everything here has a
 * safe default, so the API boots with zero configuration for local dev.
 */

/** Angular dev server (ng serve) origin — the default allowed SPA origin. */
const DEFAULT_SPA_ORIGIN = 'http://localhost:4200';

export const env = {
  /** Port the API listens on (8080 in a container, 5135 in local dev). */
  port: Number(process.env.PORT) || 5135,

  /**
   * Allowed SPA origins for CORS. Comma-separated in production, e.g.
   * `CORS_ALLOWED_ORIGINS=https://app.example.com,https://www.example.com`.
   * Never `*` — the browser only needs the real SPA origin(s).
   */
  corsOrigins: (process.env.CORS_ALLOWED_ORIGINS || DEFAULT_SPA_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  /**
   * MongoDB connection string. Unset/unreachable → the API runs on the bundled
   * in-memory country seed (see config/db.js).
   */
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/weather',
};
