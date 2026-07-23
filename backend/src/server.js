import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

/**
 * Server bootstrap: connect to MongoDB (seeding the country data on first run,
 * degrading gracefully to the in-memory seed if Mongo is down), then start
 * listening.
 */
await connectDb();

const app = createApp();

app.listen(env.port, () => {
  console.log(`[api] World Weather API listening on http://localhost:${env.port}`);
  console.log(`[api] CORS origins: ${env.corsOrigins.join(', ')}`);
});
