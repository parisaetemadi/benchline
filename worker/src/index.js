import site from './site.js';
import { makeWorker } from './grow.js';
import { withIndexNow } from './indexnow.js';

// One address for search engines: www.assaycall.com and the old workers.dev address
// send people to the same page on https://assaycall.com.
export const HOST = 'assaycall.com';
const app = withIndexNow(makeWorker(site));
export default {
  ...app,
  fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.hostname === 'www.' + HOST || u.hostname.endsWith('.workers.dev')) {
      u.hostname = HOST; u.protocol = 'https:'; u.port = '';
      return Response.redirect(u.toString(), 301);
    }
    return app.fetch(req, env, ctx);
  },
};
