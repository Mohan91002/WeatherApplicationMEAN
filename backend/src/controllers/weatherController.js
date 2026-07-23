import { getCountries } from '../config/db.js';
import { getLiveRegions, mergeRelayed } from '../services/regionWeatherService.js';

/**
 * HTTP controllers: thin adapters between Express and the domain services. They
 * only translate requests/responses — every piece of business logic (the
 * country dataset, Open-Meteo integration, FX rates, classification) lives in
 * the services and config layers. Keeping controllers this thin means the
 * routes read like a table of contents and the logic stays unit-testable
 * without HTTP.
 */

/** Liveness/readiness probe for the load balancer / platform health check. */
export function getHealth(_req, res) {
  res.json({ status: 'healthy' });
}

/**
 * The country dataset, owned by the backend (Mongo-backed, seed fallback). Also
 * used by the browser relay to know which coordinates to query.
 */
export async function listCountries(_req, res, next) {
  try {
    res.json(await getCountries());
  } catch (err) {
    next(err);
  }
}

/**
 * Live weather + air quality for every country, fetched and merged server-side.
 * Returns placeholder rows if the host cannot reach Open-Meteo (the client then
 * falls back to relaying the data itself).
 */
export async function listRegions(_req, res, next) {
  try {
    const countries = await getCountries();
    res.json(await getLiveRegions(countries));
  } catch (err) {
    next(err);
  }
}

/**
 * Fallback: the browser relays raw Open-Meteo results and the backend performs
 * all merging and classification. No business logic in the client.
 */
export async function mergeRegions(req, res, next) {
  try {
    const countries = await getCountries();
    res.json(mergeRelayed(countries, req.body ?? {}));
  } catch (err) {
    next(err);
  }
}
