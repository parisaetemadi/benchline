// Benchline Worker entry.
// - site.js: the pages and the three forms (D1).
// - grow.js: trial readout pages, SEO, and the 3-hourly expert list job, wrapped around the site.
import site from './site.js';
import { makeWorker } from './grow.js';

export default makeWorker(site);
