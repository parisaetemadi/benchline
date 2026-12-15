// Tells Bing, Yandex and other IndexNow search engines about new or changed pages, for free.
// Serves the public key file at /<KEY>.txt and, once a day from the cron, sends the trial pages
// that changed since the last send. Google does not use IndexNow; it reads /sitemap.xml.
import { DISEASES } from './grow.js';

const SITE = 'https://assaycall.ridgeline-labs.workers.dev';
export const KEY = '20a2b30598e8974180c7977538ef20c7';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export function withIndexNow(w) {
  return {
    async fetch(req, env, ctx) {
      if (new URL(req.url).pathname === `/${KEY}.txt`) {
        return new Response(KEY, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
      }
      return w.fetch(req, env, ctx);
    },
    async scheduled(ev, env, ctx) {
      await w.scheduled(ev, env, ctx);
      ctx.waitUntil(ping(env, new Date(ev.scheduledTime || Date.now())).catch((e) => console.error('indexnow', e)));
    },
  };
}

// Sends at most once a day. Returns the number of pages sent, or null when nothing was due.
export async function ping(env, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const last = await env.DB.prepare('SELECT body FROM cache WHERE key=?').bind('indexnow:last').first('body');
  if (last === today) return null;
  const row = await env.DB.prepare('SELECT body FROM cache WHERE key=?').bind('ct:list').first('body');
  if (!row) return null;
  const trials = JSON.parse(row).trials || [];
  const since = last || '';
  const urlList = [
    `${SITE}/trials`,
    ...DISEASES.map((d) => `${SITE}/trials/${d.slug}`),
    ...trials.filter((t) => (t.updated || '') >= since).map((t) => `${SITE}/trials/${t.id}`),
  ].slice(0, 10000);
  const r = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  });
  if (!r.ok) throw new Error('indexnow ' + r.status);
  await env.DB.prepare('INSERT OR REPLACE INTO cache (key, body, fetched_at) VALUES (?,?,?)').bind('indexnow:last', today, now.getTime()).run();
  console.log(JSON.stringify({ job: 'indexnow', sent: urlList.length }));
  return urlList.length;
}
