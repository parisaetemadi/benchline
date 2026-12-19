// Assaycall site: serves the pages and saves its three forms to D1. Wrapped by grow.js (see index.js).
// - GET /, /clients ...   pages from site/dist (packed into src/files.js by worker/build.mjs)
//   /clients.html and /index.html 301 to the one canonical URL, so Google indexes each page once.
// - POST /api/experts, /api/requests, /api/messages   save a form; JSON in, JSON out
// - Nothing is ever read back out over the web: the owner reads submissions in the
//   Cloudflare dashboard (D1 > benchline), so there is no admin page to break into.
// - Spam guards: same-origin check, size cap, hidden honeypot field, 10 sends per hour per network.
import FILES from './files.js';

const SEC = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000',
  'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
};
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml', svg: 'image/svg+xml', webmanifest: 'application/manifest+json' };
function serve(name, method, status = 200) {
  const ext = name.split('.').pop();
  const cache = ext === 'html' ? 'public, max-age=300' : 'public, max-age=3600';
  return new Response(method === 'HEAD' ? null : FILES[name], { status, headers: { ...SEC, 'content-type': TYPES[ext], 'cache-control': cache } });
}
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...SEC, 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sha = async (s) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const HOURLY_LIMIT = 10;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'GET' || req.method === 'HEAD') {
      // One URL per page: /clients.html and /index[.html] 301 to /clients and /. Two live URLs for
      // one page splits Google's signals and wastes crawl budget on a new site.
      const asked = url.pathname.slice(1); // '' for the home page, which is already canonical
      if (asked === 'index' || asked === 'index.html') return Response.redirect(url.origin + '/' + url.search, 301);
      if (asked.endsWith('.html') && asked !== '404.html' && FILES[asked] !== undefined)
        return Response.redirect(url.origin + '/' + asked.slice(0, -5) + url.search, 301);
      let name = url.pathname === '/' ? 'index.html' : asked;
      if (FILES[name + '.html'] !== undefined) name += '.html';
      if (FILES[name] !== undefined && name !== '404.html') return serve(name, req.method);
      return serve('404.html', req.method, 404);
    }
    if (req.method === 'POST' && ['/api/experts', '/api/requests', '/api/messages'].includes(url.pathname)) {
      try { return await save(req, env, url.pathname.slice(5)); }
      catch (e) { console.error(e); return json({ error: 'server' }, 500); }
    }
    return json({ error: 'not found' }, 404);
  },
};

async function save(req, env, kind) {
  const url = new URL(req.url);
  const origin = req.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'origin' }, 403);
  if (!(req.headers.get('content-type') || '').includes('application/json')) return json({ error: 'type' }, 415);
  const text = await req.text();
  if (text.length > 20000) return json({ error: 'too big' }, 413);
  let b;
  try { b = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'bad body' }, 400);
  if (clip(b.website, 50)) return json({ ok: true }); // honeypot filled: a bot. Pretend it worked.

  const now = new Date();
  const ipHash = (await sha((req.headers.get('cf-connecting-ip') || '') + '|benchline|' + now.toISOString().slice(0, 10))).slice(0, 32);
  const since = new Date(now - 3600e3).toISOString();
  const recent = await env.DB.prepare(
    'SELECT (SELECT count(*) FROM experts WHERE ip_hash=?1 AND created_at>?2)+(SELECT count(*) FROM requests WHERE ip_hash=?1 AND created_at>?2)+(SELECT count(*) FROM messages WHERE ip_hash=?1 AND created_at>?2) AS n'
  ).bind(ipHash, since).first('n');
  if (recent >= HOURLY_LIMIT) return json({ error: 'busy' }, 429);
  const at = now.toISOString();

  if (kind === 'requests') {
    const r = { name: clip(b.name, 200), firm: clip(b.firm, 200), email: clip(b.email, 200), who: clip(b.who, 100), area: clip(b.area, 100), when: clip(b.when, 50), topic: clip(b.topic, 2000) };
    if (!r.name || !r.firm || !r.topic || !EMAIL.test(r.email)) return json({ error: 'missing' }, 400);
    await env.DB.prepare('INSERT INTO requests (created_at,name,firm,email,expert_type,area,timing,question,ip_hash) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(at, r.name, r.firm, r.email, r.who, r.area, r.when, r.topic, ipHash).run();
    return json({ ok: true });
  }

  if (kind === 'messages') {
    const m = { name: clip(b.name, 200), email: clip(b.email, 200), topic: clip(b.topic, 100), message: clip(b.message, 3000) };
    if (!m.name || !m.message || !EMAIL.test(m.email)) return json({ error: 'missing' }, 400);
    await env.DB.prepare('INSERT INTO messages (created_at,name,email,topic,message,ip_hash) VALUES (?,?,?,?,?,?)')
      .bind(at, m.name, m.email, m.topic, m.message, ipHash).run();
    return json({ ok: true });
  }

  const g = (k, n = 300) => clip(b[k], n);
  const areas = Array.isArray(b.areas) ? b.areas.slice(0, 30).map((a) => clip(a, 100)).filter(Boolean) : [];
  const rate = Math.round(Number(b['ex-rate']));
  if (!g('ex-name') || !EMAIL.test(g('ex-email')) || !areas.length || !g('ex-emp') || !g('ex-pub') || !g('ex-trial') || !g('ex-gov')) return json({ error: 'missing' }, 400);
  if (!(rate >= 100 && rate <= 2000)) return json({ error: 'rate' }, 400);
  if (b['ex-ok'] !== true) return json({ error: 'terms' }, 400);
  await env.DB.prepare(
    'INSERT INTO experts (created_at,name,email,role,link,areas,years,could_speak_on,employer,company_ties,runs_trial,government,licence_body,licence_no,id_check_time,rate_usd,calls_per_month,ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).bind(at, g('ex-name', 200), g('ex-email', 200), g('ex-role', 100), g('ex-link', 500), areas.join(', '), g('ex-years', 50), g('ex-what', 2000),
    g('ex-emp', 200), g('ex-pub', 500), g('ex-trial', 10), g('ex-gov', 10), g('ex-lic', 200), g('ex-licno', 100), g('ex-slot', 50), rate, g('ex-hours', 50), ipHash).run();
  return json({ ok: true });
}
