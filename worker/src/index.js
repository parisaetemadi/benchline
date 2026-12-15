import site from './site.js';
import { makeWorker } from './grow.js';
import { withIndexNow } from './indexnow.js';
export default withIndexNow(makeWorker(site));
