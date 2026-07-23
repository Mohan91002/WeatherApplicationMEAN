import { Router } from 'express';
import { getHealth, listCountries, listRegions, mergeRegions } from '../controllers/weatherController.js';

/**
 * Every HTTP route the API exposes, wired to its controller. Kept separate from
 * the app assembly (`app.js`) and the handler logic (`controllers/`) so the
 * route map reads at a glance.
 */
export const weatherRoutes = Router();

weatherRoutes.get('/health', getHealth);
weatherRoutes.get('/api/countries', listCountries);
weatherRoutes.get('/api/regions', listRegions);
weatherRoutes.post('/api/regions/merge', mergeRegions);
