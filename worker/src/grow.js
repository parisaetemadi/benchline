// Assaycall growth layer: wraps the site Worker (site.js) with free, automatic marketing.
// - Trial readout pages from ClinicalTrials.gov (public registry), refreshed every 12 hours:
//   /trials, /trials/<disease>, /trials/NCT00000000. Written for Google and AI search.
// - SEO on every page: share image (/og.png), structured data (FAQ, website, breadcrumbs, trial),
//   robots.txt, llms.txt for AI search, a sitemap with every trial page, nav and footer links.
// - Expert list: every 3 hours the cron adds possible experts to the D1 table "prospects", from
//   PubMed papers (authors whose published affiliation shows an email) and trial investigators.
//   Each row keeps its source link and the date found, as proof for Canada's anti-spam law (CASL).
//   Nothing is ever emailed from here. The owner reads the list in the Cloudflare dashboard.
// - Caches live in the D1 table "cache" (works on workers.dev, unlike the Cache API).
// - /og.png and the icons (favicon.ico, icon-192/512.png, apple-touch-icon.png) are served from the
//   public GitHub repo (site/src/) so the images needn't be bundled.

const SITE = 'https://assaycall.com';
const BRAND = 'Assaycall';
const CT = 'https://clinicaltrials.gov/api/v2/studies';
const RAW = 'https://raw.githubusercontent.com/parisaetemadi/benchline/main/site/src/';
const IMGS = { '/og.png': ['og.png', 'image/png'], '/favicon.ico': ['icons/favicon.ico', 'image/x-icon'], '/icon-192.png': ['icons/icon-192.png', 'image/png'], '/icon-512.png': ['icons/icon-512.png', 'image/png'], '/apple-touch-icon.png': ['icons/apple-touch-icon.png', 'image/png'] };
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const UA = { 'user-agent': `Assaycall/1.0 (+${SITE})` };
const H = 3600e3;
const LIST_FIELDS = 'NCTId,BriefTitle,Acronym,LeadSponsorName,Phase,Condition,PrimaryCompletionDate,PrimaryCompletionDateType,OverallStatus,EnrollmentCount,EnrollmentType,InterventionName,LastUpdatePostDate,OverallOfficialName,OverallOfficialAffiliation,OverallOfficialRole';
const ONE_FIELDS = LIST_FIELDS + ',PrimaryOutcomeMeasure,PrimaryOutcomeTimeFrame,BriefSummary,LocationCountry';

export const DISEASES = [
  { slug: 'alzheimers', name: "Alzheimer's disease", q: 'Alzheimer', re: /alzheimer/i, mesh: 'Alzheimer Disease', area: "Alzheimer's and dementia" },
  { slug: 'parkinsons', name: "Parkinson's disease", q: 'Parkinson', re: /parkinson/i, mesh: 'Parkinson Disease', area: "Parkinson's and movement disorders" },
  { slug: 'als', name: 'ALS', q: '"amyotrophic lateral sclerosis"', re: /amyotrophic|\bALS\b|motor neuron disease/i, mesh: 'Amyotrophic Lateral Sclerosis', area: "ALS" },
  { slug: 'multiple-sclerosis', name: 'Multiple sclerosis', q: '"multiple sclerosis"', re: /multiple sclerosis/i, mesh: 'Multiple Sclerosis', area: "Multiple sclerosis" },
  { slug: 'epilepsy', name: 'Epilepsy and seizures', q: 'epilepsy OR seizure', re: /epilep|seizure|dravet|lennox/i, mesh: 'Epilepsy', area: "Epilepsy" },
  { slug: 'migraine', name: 'Migraine', q: 'migraine', re: /migraine|cluster headache/i, mesh: 'Migraine Disorders', area: "Migraine and headache" },
  { slug: 'huntingtons', name: "Huntington's disease", q: 'Huntington', re: /huntington/i, mesh: 'Huntington Disease', area: "Parkinson's and movement disorders" },
  { slug: 'schizophrenia', name: 'Schizophrenia', q: 'schizophrenia', re: /schizophren/i, mesh: 'Schizophrenia', area: "Schizophrenia and bipolar" },
  { slug: 'depression', name: 'Depression', q: '"major depressive disorder" OR "treatment resistant depression"', re: /depressive disorder|treatment[- ]resistant depression|major depression/i, mesh: 'Depressive Disorder, Major', area: "Depression and anxiety" },
  { slug: 'sma', name: 'Spinal muscular atrophy', q: '"spinal muscular atrophy"', re: /spinal muscular atrophy/i, mesh: 'Muscular Atrophy, Spinal', area: "Rare neurological diseases" },
  { slug: 'myasthenia-gravis', name: 'Myasthenia gravis', q: '"myasthenia gravis"', re: /myasthenia/i, mesh: 'Myasthenia Gravis', area: "Rare neurological diseases" },
  { slug: 'neuropathy', name: 'Neuropathy and nerve pain', q: 'neuropathy OR "neuropathic pain"', re: /neuropath/i, mesh: 'Peripheral Nervous System Diseases', area: "Pain" },
];

/* ---------------- entry ---------------- */
export function makeWorker(site) {
  return {
    async fetch(req, env, ctx) {
      const url = new URL(req.url);
      const get = req.method === 'GET' || req.method === 'HEAD';
      const p = url.pathname.replace(/\/+$/, '') || '/';
      if (get) {
        if (IMGS[p]) {
          const r = await fetch(RAW + IMGS[p][0], { cf: { cacheTtl: 86400, cacheEverything: true } });
          return r.ok ? plain(req, r.body, IMGS[p][1], 86400) : new Response('not found', { status: 404 });
        }
        if (p === '/robots.txt') return plain(req, ROBOTS, 'text/plain; charset=utf-8');
        if (p === '/llms.txt') return plain(req, llms(await trialList(env, ctx)), 'text/plain; charset=utf-8');
        if (p === '/sitemap.xml') return plain(req, await sitemap(site, req, env, ctx), 'application/xml');
        if (p === '/trials' || p.startsWith('/trials/')) return trials(site, req, env, ctx, p);
      }
      const res = await site.fetch(req, env, ctx);
      if (req.method === 'GET' && (res.headers.get('content-type') || '').startsWith('text/html')) {
        const list = p === '/' ? await trialList(env, ctx) : null; // home shows the next readouts
        return new Response(enhance(await res.text(), p, list), { status: res.status, headers: res.headers });
      }
      return res;
    },
    async scheduled(ev, env, ctx) {
      ctx.waitUntil(daily(env, new Date(ev.scheduledTime || Date.now())));
    },
  };
}

const BASE_HEAD = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'strict-transport-security': 'max-age=31536000' };
const plain = (req, body, type, age = 3600) =>
  new Response(req.method === 'HEAD' ? null : body, { headers: { ...BASE_HEAD, 'content-type': type, 'cache-control': `public, max-age=${age}` } });

const ROBOTS = `# Search and AI search crawlers are welcome.
User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`;

/* ---------------- D1 cache ---------------- */
async function cached(env, ctx, key, maxAge, load) {
  let row = null;
  try { row = await env.DB.prepare('SELECT body, fetched_at FROM cache WHERE key=?').bind(key).first(); } catch (e) { console.error('cache read', e); }
  if (row && Date.now() - row.fetched_at < maxAge) return JSON.parse(row.body);
  const refresh = async () => {
    const v = await load();
    if (v != null) await env.DB.prepare('INSERT OR REPLACE INTO cache (key, body, fetched_at) VALUES (?,?,?)').bind(key, JSON.stringify(v), Date.now()).run();
    return v;
  };
  if (row) { // serve stale, refresh in the background
    const job = refresh().catch((e) => console.error('refresh', key, e));
    if (ctx?.waitUntil) ctx.waitUntil(job); else await job;
    return JSON.parse(row.body);
  }
  return refresh();
}

/* ---------------- ClinicalTrials.gov ---------------- */
const day = (d) => d.toISOString().slice(0, 10);
export function listUrl(now) {
  const to = new Date(now.getTime() + 365 * 24 * H);
  const adv = `AREA[Condition](${DISEASES.map((d) => d.q).join(' OR ')}) AND AREA[LeadSponsorClass]INDUSTRY AND (AREA[Phase]PHASE2 OR AREA[Phase]PHASE3) AND AREA[PrimaryCompletionDate]RANGE[${day(now)},${day(to)}]`;
  const q = { format: 'json', pageSize: '400', 'filter.advanced': adv, 'filter.overallStatus': 'RECRUITING|ACTIVE_NOT_RECRUITING|ENROLLING_BY_INVITATION', sort: 'PrimaryCompletionDate:asc', fields: LIST_FIELDS };
  return CT + '?' + Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}
export function norm(s) {
  const p = s.protocolSection || {};
  const id = p.identificationModule || {}, st = p.statusModule || {}, sp = p.sponsorCollaboratorsModule || {}, d = p.designModule || {};
  const ai = p.armsInterventionsModule || {}, o = p.outcomesModule || {}, cl = p.contactsLocationsModule || {}, ds = p.descriptionModule || {};
  const t = {
    id: id.nctId, title: id.briefTitle || '', acronym: id.acronym || '', sponsor: sp.leadSponsor?.name || '',
    phases: d.phases || [], conditions: p.conditionsModule?.conditions || [],
    date: st.primaryCompletionDateStruct?.date || '', dateType: st.primaryCompletionDateStruct?.type || '',
    status: st.overallStatus || '', enroll: d.enrollmentInfo?.count ?? null, enrollType: d.enrollmentInfo?.type || '',
    drugs: [...new Set((ai.interventions || []).map((i) => i.name).filter((n) => n && !/placebo/i.test(n)))].slice(0, 6),
    updated: st.lastUpdatePostDateStruct?.date || '',
    officials: (cl.overallOfficials || []).map((x) => ({ name: x.name || '', aff: x.affiliation || '', role: x.role || '' })),
  };
  if (o.primaryOutcomes) t.outcomes = o.primaryOutcomes.slice(0, 4).map((x) => ({ m: x.measure || '', t: x.timeFrame || '' }));
  if (ds.briefSummary) t.summary = ds.briefSummary.slice(0, 1200);
  if (cl.locations) t.countries = [...new Set(cl.locations.map((l) => l.country).filter(Boolean))];
  t.dz = DISEASES.filter((x) => x.re.test(t.conditions.join(' | ') + ' | ' + t.title)).map((x) => x.slug);
  return t;
}
async function loadList(now) {
  const r = await fetch(listUrl(now), { headers: UA });
  if (!r.ok) throw new Error('trial list ' + r.status);
  const j = await r.json();
  return { at: now.toISOString(), trials: (j.studies || []).map(norm).filter((t) => t.id && t.dz.length && !t.phases.includes('PHASE1')) };
}
async function loadOne(nct) {
  const r = await fetch(`${CT}/${nct}?format=json&fields=${ONE_FIELDS}`, { headers: UA });
  if (r.status === 404 || r.status === 400) return null;
  if (!r.ok) throw new Error('trial ' + r.status);
  return norm(await r.json());
}
async function trialList(env, ctx) {
  try { return await cached(env, ctx, 'ct:list', 12 * H, () => loadList(new Date())); }
  catch (e) { console.error('trial list', e); return null; }
}

/* ---------------- formatting ---------------- */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function fmtDate(s, short) {
  const [y, m, d] = String(s).split('-').map(Number);
  if (!y || !m) return s || 'not given';
  const mo = short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1];
  return d ? `${mo} ${d}, ${y}` : `${mo} ${y}`;
}
const phase = (ps) => (ps.length ? 'Phase ' + ps.map((x) => x.replace(/^PHASE/, '').replace('EARLY_1', 'Early 1')).join('/') : 'Phase not given');
const STATUS = { RECRUITING: 'Recruiting', ACTIVE_NOT_RECRUITING: 'Active, not recruiting', ENROLLING_BY_INVITATION: 'Enrolling by invitation', NOT_YET_RECRUITING: 'Not yet recruiting', COMPLETED: 'Completed', TERMINATED: 'Stopped early', SUSPENDED: 'Paused', WITHDRAWN: 'Withdrawn' };
const SCHEMA_STATUS = { RECRUITING: 'Recruiting', ACTIVE_NOT_RECRUITING: 'ActiveNotRecruiting', ENROLLING_BY_INVITATION: 'EnrollingByInvitation', NOT_YET_RECRUITING: 'NotYetRecruiting', COMPLETED: 'Completed', TERMINATED: 'Terminated', SUSPENDED: 'Suspended', WITHDRAWN: 'Withdrawn' };
const dzName = (slug) => DISEASES.find((d) => d.slug === slug)?.name || slug;
const label = (t) => (t.acronym ? `${t.acronym}: ` : '') + t.title;
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

/* ---------------- page frame ---------------- */
async function shell(site, req, env, ctx) {
  const r = await site.fetch(new Request(new URL('/', req.url), { method: 'GET' }), env, ctx);
  return { html: await r.text(), headers: r.headers };
}
const absolutize = (h) => h.replace(/\b(href|src)="(?![a-z][a-z0-9+.-]*:|\/|#)/gi, '$1="/');
export function frame(sh, { path, title, desc, body, ld }) {
  const full = `${title} | ${BRAND}`, url = SITE + path;
  const set = (re, v) => (h) => h.replace(re, (m, a) => a + v);
  let h = sh.html;
  for (const f of [
    (x) => x.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(full)}</title>`),
    set(/(<meta name="description" content=")[^"]*/, esc(desc)),
    set(/(<link rel="canonical" href=")[^"]*/, url),
    set(/(<meta property="og:title" content=")[^"]*/, esc(full)),
    set(/(<meta property="og:description" content=")[^"]*/, esc(desc)),
    set(/(<meta property="og:url" content=")[^"]*/, url),
    (x) => x.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '').replace(/ aria-current="page"/g, ''),
    (x) => x.replace(/<main id="main">[\s\S]*<\/main>/, () => `<main id="main">\n${body}\n</main>`),
  ]) h = f(h);
  h = absolutize(h);
  return ld ? h.replace('</head>', () => ldTag(ld) + '\n</head>') : h;
}
const ldTag = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

// Runs on every HTML page: links to the trial pages, share image, extra structured data.
export function enhance(html, path, list) {
  let h = html;
  const next = path === '/' ? homeTrials(list) : '';
  if (next) h = h.replace('<section class="tight"><div class="wrap"><div class="cta-band">', (m) => next + m);
  const cur = path === '/trials' || path.startsWith('/trials/');
  h = h.replace(/(<nav class="main" id="mainnav"[^>]*>[\s\S]*?)(<\/nav>)/, (m, a, b) =>
    a.includes('/trials"') ? m : `${a}<a href="/trials"${cur ? ' aria-current="page"' : ''}>Trial readouts</a>${b}`);
  h = h.replace('<h4>Clients</h4>', '<h4>Clients</h4><a href="/trials">Trial readouts</a>');
  h = h.replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">');
  const head = [
    `<meta property="og:image" content="${SITE}/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${BRAND}: expert calls with checked biotech experts">`,
    `<meta name="twitter:image" content="${SITE}/og.png">`,
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">',
  ];
  if (path === '/') head.push(ldTag({ '@context': 'https://schema.org', '@type': 'WebSite', name: BRAND, url: SITE + '/', description: 'Expert calls with checked biotech experts. Starting with brain and nerve medicine.' }));
  const qa = [...h.matchAll(/<details><summary>([\s\S]*?)<\/summary><div>([\s\S]*?)<\/div><\/details>/g)].map(([, q, a]) => ({ q: strip(q), a: strip(a) })).filter((x) => x.q && x.a);
  if (qa.length) head.push(ldTag({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }));
  return h.replace('</head>', () => head.join('\n') + '\n</head>');
}

/* Home page: the next four readouts, so the free trial data is the first content people (and search engines) find. */
function homeTrials(list) {
  const all = list?.trials || [], month = day(new Date()).slice(0, 7);
  const ts = all.filter((t) => t.date >= month).sort((a, b) => a.date.localeCompare(b.date));
  if (!ts.length) return '';
  return `${STYLE}<section class="soft"><div class="wrap narrow">
<div class="head rv"><div class="eyebrow">Trial readouts · updated daily</div><h2>The next brain and nerve readouts</h2><p class="muted">${all.length} company-funded phase 2 and 3 trials are due in the next 12 months. Talk to an expert before the data lands.</p></div>
${ts.slice(0, 4).map(row).join('')}
<div class="ctas"><a class="btn" href="/trials">See all ${all.length} readouts</a></div>${NOTE(list.at)}
</div></section>`;
}

/* ---------------- trial pages ---------------- */
async function trials(site, req, env, ctx, p) {
  const seg = p.split('/')[2] || '';
  if (/^nct\d{8}$/i.test(seg) && seg !== seg.toUpperCase()) return Response.redirect(new URL('/trials/' + seg.toUpperCase(), req.url).toString(), 301);
  const [sh, list] = await Promise.all([shell(site, req, env, ctx), trialList(env, ctx)]);
  let out = null;
  if (!seg) out = listPage(list);
  else if (/^NCT\d{8}$/.test(seg)) {
    let t = null;
    try { t = await cached(env, ctx, 'ct:' + seg, 24 * H, () => loadOne(seg)); } catch (e) { console.error(e); }
    if (t) out = trialPage(t, list);
  } else {
    const d = DISEASES.find((x) => x.slug === seg);
    if (d) out = diseasePage(d, list);
  }
  if (!out) {
    const nf = await site.fetch(new Request(new URL('/__none', req.url), { method: 'GET' }), env, ctx);
    return new Response(req.method === 'HEAD' ? null : enhance(absolutize(await nf.text()), p), { status: 404, headers: nf.headers });
  }
  const headers = new Headers(sh.headers);
  headers.set('cache-control', 'public, max-age=900');
  return new Response(req.method === 'HEAD' ? null : enhance(frame(sh, out), p), { headers });
}

const STYLE = `<style>
.tr-top{background:linear-gradient(180deg,#06152b,#0b2545);color:#dbe6f3;padding:64px 0 48px}
.tr-top h1{color:#fff;max-width:860px}.tr-top .lede{color:#c7d6e8}.tr-top .eyebrow{color:#8fe0c9}.tr-top a{color:#8fe0c9}
.tr-crumbs{font-size:14px;margin-bottom:14px;color:#9fb3cc}.tr-crumbs a{color:#9fb3cc}
.tr-bars{display:flex;align-items:flex-end;gap:6px;height:170px;margin:34px 0 8px;padding-bottom:22px;border-bottom:1px solid #244873}
.tr-bar{flex:1;position:relative;height:var(--h);min-height:4px;background:linear-gradient(180deg,#3fd6ad,#0e7c66);border-radius:4px 4px 0 0;text-decoration:none;transition:filter .15s}
.tr-bar:hover{filter:brightness(1.2)}
.tr-bar b{position:absolute;top:-22px;left:0;right:0;text-align:center;color:#fff;font-size:13px}
.tr-bar span{position:absolute;bottom:-22px;left:0;right:0;text-align:center;color:#9fb3cc;font-size:12px}
.tr-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}
.tr-chips a{border:1px solid #244873;border-radius:999px;padding:6px 12px;font-size:14px;color:#dbe6f3;text-decoration:none}
.tr-chips a:hover,.tr-chips a[aria-current]{background:#123563;border-color:#8fe0c9;color:#fff}
.tr-chips a small{color:#8fe0c9;margin-left:4px}
.tr-month{margin:40px 0 10px;font-size:22px}
.tr-row{display:grid;grid-template-columns:96px 1fr 20px;gap:16px;align-items:center;padding:14px 16px;border:1px solid var(--line);border-radius:10px;margin-bottom:8px;text-decoration:none;color:var(--body);background:#fff;transition:border-color .15s,transform .15s}
.tr-row:hover{border-color:var(--accent);transform:translateX(3px)}
.tr-row b{color:var(--ink);display:block;line-height:1.35}.tr-row .muted{font-size:14px}
.tr-date{font-weight:600;color:var(--accent);font-size:14px}.tr-go{color:var(--accent)}
.tr-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:28px}
.tr-fact{background:rgba(255,255,255,.06);border:1px solid #244873;border-radius:10px;padding:14px 16px}
.tr-fact span{display:block;font-size:13px;color:#9fb3cc}.tr-fact b{color:#fff;font-size:18px}
.tr-grid{display:grid;grid-template-columns:1fr 320px;gap:40px;align-items:start}
.tr-cta{position:sticky;top:90px;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:24px}
.tr-cta h3{margin-top:0}.tr-qs{margin:0 0 18px;padding-left:18px;font-size:15px}.tr-qs li{margin-bottom:8px}.tr-src{font-size:14px;color:var(--muted);border-top:1px solid var(--line);padding-top:14px;margin-top:28px}
.tr-band{background:var(--tint);padding:48px 0;text-align:center}
@media (max-width:820px){.tr-grid{grid-template-columns:1fr}.tr-cta{position:static}.tr-row{grid-template-columns:1fr}.tr-go{display:none}.tr-bar span{font-size:10px}}
</style>`;

const CTA_BAND = `<section class="tr-band"><div class="wrap narrow"><h2>Talk to an expert before the data lands</h2>
<p class="lede" style="margin:0 auto 20px">Book a one-hour call with a checked neurologist, trialist or former industry scientist. Pay per call.</p>
<div class="ctas center"><a class="btn" href="/clients#request">Request a call</a><a class="btn ghost" href="/experts#join">I'm an expert</a></div></div></section>`;
const NOTE = (at) => `<p class="tr-src">Data from <a href="https://clinicaltrials.gov" rel="nofollow">ClinicalTrials.gov</a>${at ? `, checked ${fmtDate(at.slice(0, 10))}` : ''}. Dates are the sponsor's own estimates and often move. Results are usually shared after this date, not on it. This page is not investment advice.</p>`;
const row = (t) => `<a class="tr-row" href="/trials/${t.id}"><span class="tr-date">${esc(fmtDate(t.date, true))}</span><span><b>${esc(label(t))}</b><span class="muted">${esc(t.sponsor)} · ${phase(t.phases)} · ${esc(t.dz.map(dzName).join(', '))}</span></span><span class="tr-go">→</span></a>`;

function bars(ts) {
  const by = new Map();
  for (const t of ts) { const k = t.date.slice(0, 7); by.set(k, (by.get(k) || 0) + 1); }
  const keys = [...by.keys()].sort();
  const max = Math.max(1, ...by.values());
  return `<div class="tr-bars" role="img" aria-label="Trials due each month">${keys.map((k) => {
    const n = by.get(k), [y, m] = k.split('-');
    return `<a class="tr-bar" href="#m-${k}" style="--h:${Math.round((n / max) * 100)}%" title="${n} trials due in ${MONTHS[m - 1]} ${y}"><b>${n}</b><span>${MONTHS[m - 1].slice(0, 3)}${m === '01' ? ' ' + y.slice(2) : ''}</span></a>`;
  }).join('')}</div>`;
}
function months(ts) {
  const by = new Map();
  for (const t of ts) { const k = t.date.slice(0, 7); (by.get(k) || by.set(k, []).get(k)).push(t); }
  return [...by.keys()].sort().map((k) => `<h2 class="tr-month" id="m-${k}">${fmtDate(k)}</h2>${by.get(k).map(row).join('')}`).join('');
}
function chips(list, cur) {
  const n = (slug) => (list?.trials || []).filter((t) => t.dz.includes(slug)).length;
  return `<nav class="tr-chips" aria-label="Diseases"><a href="/trials"${cur ? '' : ' aria-current="page"'}>All</a>${DISEASES.map((d) => `<a href="/trials/${d.slug}"${cur === d.slug ? ' aria-current="page"' : ''}>${esc(d.name)}<small>${n(d.slug)}</small></a>`).join('')}</nav>`;
}
const until = (list) => fmtDate(day(new Date(new Date(list.at).getTime() + 365 * 24 * H)));
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });
const EMPTY = `<p class="lede">Trial data is updating. Please check back in a few minutes.</p>`;

export function listPage(list) {
  const ts = list?.trials || [];
  const body = `${STYLE}<section class="tr-top"><div class="wrap">
<div class="eyebrow">Trial readouts · updated daily</div>
<h1>Brain and nerve trials due to read out in the next 12 months</h1>
${list ? `<p class="lede">${ts.length} company-funded phase 2 and 3 trials are due to finish their main measurement by ${until(list)}. Pick a month or a disease.</p>${bars(ts)}${chips(list)}` : EMPTY}
</div></section>
<section><div class="wrap">${months(ts)}${NOTE(list?.at)}</div></section>${CTA_BAND}`;
  return {
    path: '/trials', title: 'Neuro trial readouts in the next 12 months',
    desc: `${ts.length} company-funded phase 2 and 3 trials in Alzheimer's, Parkinson's, ALS, MS, epilepsy and more, sorted by expected completion date. Updated daily from ClinicalTrials.gov.`,
    body, ld: [crumbs([['Home', '/'], ['Trial readouts', '/trials']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Neuro trial readouts', itemListElement: ts.slice(0, 100).map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/trials/${t.id}`, name: label(t) })) }],
  };
}

export function diseasePage(d, list) {
  const ts = (list?.trials || []).filter((t) => t.dz.includes(d.slug));
  const sponsors = [...new Set(ts.map((t) => t.sponsor))];
  const body = `${STYLE}<section class="tr-top"><div class="wrap">
<div class="tr-crumbs"><a href="/trials">Trial readouts</a> / ${esc(d.name)}</div>
<h1>${esc(d.name)} trial readouts in the next 12 months</h1>
${list ? `<p class="lede">${ts.length ? `${ts.length} company-funded phase 2 and 3 ${ts.length === 1 ? 'trial is' : 'trials are'} due to finish by ${until(list)}, from ${sponsors.length} ${sponsors.length === 1 ? 'sponsor' : 'sponsors'}.` : 'No company-funded phase 2 or 3 trials are due in the next 12 months.'}</p>${ts.length ? bars(ts) : ''}${chips(list, d.slug)}` : EMPTY}
</div></section>
<section><div class="wrap">${months(ts)}${NOTE(list?.at)}</div></section>${CTA_BAND}`;
  return {
    path: '/trials/' + d.slug, title: `${d.name} trial readouts`,
    desc: `${ts.length} company-funded phase 2 and 3 ${d.name} ${ts.length === 1 ? 'trial' : 'trials'} due in the next 12 months${sponsors.length ? ` from sponsors such as ${sponsors.slice(0, 3).map((x) => x.replace(/\.$/, '')).join(', ')}` : ''}. Updated daily.`,
    body, ld: [crumbs([['Home', '/'], ['Trial readouts', '/trials'], [d.name, '/trials/' + d.slug]])],
  };
}

export function trialPage(t, list) {
  const dz = t.dz[0] ? DISEASES.find((d) => d.slug === t.dz[0]) : null;
  const passed = t.date && t.date < day(new Date()).slice(0, t.date.length);
  const related = (list?.trials || []).filter((x) => x.id !== t.id && dz && x.dz.includes(dz.slug)).slice(0, 5);
  const fact = (k, v) => `<div class="tr-fact"><span>${k}</span><b>${esc(v)}</b></div>`;
  const body = `${STYLE}<section class="tr-top"><div class="wrap">
<div class="tr-crumbs"><a href="/trials">Trial readouts</a>${dz ? ` / <a href="/trials/${dz.slug}">${esc(dz.name)}</a>` : ''} / ${t.id}</div>
<h1>${esc(label(t))}</h1>
<p class="lede">${esc(t.sponsor)} · ${phase(t.phases)} · ${esc(STATUS[t.status] || t.status)}</p>
<div class="tr-facts">
${fact(passed ? 'Main measurement finished' : t.dateType === 'ACTUAL' ? 'Main measurement finished' : 'Main measurement due (estimate)', fmtDate(t.date))}
${t.enroll != null ? fact(t.enrollType === 'ACTUAL' ? 'People enrolled' : 'People planned', Number(t.enroll).toLocaleString('en-US')) : ''}
${t.countries ? fact('Countries', String(t.countries.length)) : ''}
${fact('Registry updated', fmtDate(t.updated))}
</div></div></section>
<section><div class="wrap tr-grid"><div>
${t.outcomes?.length ? `<h2>What the trial measures</h2><ul class="ticks">${t.outcomes.map((o) => `<li>${esc(o.m)}${o.t ? ` <span class="muted">(${esc(o.t)})</span>` : ''}</li>`).join('')}</ul>` : ''}
${t.drugs.length ? `<h2>Treatments tested</h2><p>${esc(t.drugs.join(', '))}</p>` : ''}
<h2>Conditions</h2><p>${esc(t.conditions.join(', '))}</p>
${t.summary ? `<h2>Summary from the registry</h2><p>${esc(clip(t.summary.replace(/\s+/g, ' '), 900))}</p>` : ''}
${related.length ? `<h2>Other ${esc(dz.name)} readouts</h2>${related.map(row).join('')}` : ''}
<p class="tr-src">Source: ClinicalTrials.gov record <a href="https://clinicaltrials.gov/study/${t.id}" rel="nofollow">${t.id}</a>, last updated ${fmtDate(t.updated)}. Dates are the sponsor's own estimates and often move. Results are usually shared after this date. This page is not investment advice.</p>
</div><aside class="tr-cta">
<h3>${passed ? 'Ask about the results' : 'Before the data lands'}</h3>
<p>Questions a checked neurologist or trialist can answer:</p>
<ul class="tr-qs">${askList(t).map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
<a class="btn" href="${esc(askLink(t, dz, passed))}">Ask about this trial</a>
<p class="small muted" style="margin-top:14px">${BRAND} experts never share confidential trial information, and experts who help run a trial can't take calls about it. <a href="/trust">How we check experts</a></p>
</aside></div></section>${CTA_BAND}`;
  const dzText = dz ? dz.name : t.conditions[0] || 'neurology';
  return {
    path: '/trials/' + t.id, title: clip(`${t.acronym || t.sponsor} ${phase(t.phases)} ${dzText} trial readout`, 70),
    desc: clip(`${t.sponsor}'s ${phase(t.phases)} ${dzText} trial (${t.id}). Main measurement due ${fmtDate(t.date)}. What it measures, how many people, and expert calls before the readout.`, 160),
    body,
    ld: [crumbs([['Home', '/'], ['Trial readouts', '/trials'], ...(dz ? [[dz.name, '/trials/' + dz.slug]] : []), [t.id, '/trials/' + t.id]]),
      { '@context': 'https://schema.org', '@type': 'MedicalTrial', name: t.title, ...(t.acronym ? { alternateName: t.acronym } : {}), identifier: t.id, url: `${SITE}/trials/${t.id}`, sameAs: `https://clinicaltrials.gov/study/${t.id}`,
        sponsor: { '@type': 'Organization', name: t.sponsor }, phase: phase(t.phases), ...(SCHEMA_STATUS[t.status] ? { status: 'https://schema.org/' + SCHEMA_STATUS[t.status] } : {}),
        healthCondition: t.conditions.slice(0, 5).map((c) => ({ '@type': 'MedicalCondition', name: c })) }],
  };
}

/* Trial page call prompt: questions investors ask experts about a readout, and a request form link prefilled with this trial. */
function askList(t) {
  const qs = ['Which endpoint matters most, and what change would doctors call meaningful?', 'What placebo response should we expect in these patients?'];
  if (t.drugs[0]) qs.push(`If ${clip(t.drugs[0], 40)} works, which patients would get it first?`);
  return qs;
}
function askLink(t, dz, passed) {
  const name = t.acronym ? `${t.acronym} (${t.id})` : t.id;
  const q = passed ? `${name}: what do the results mean for patients and doctors?` : `${name}: what would a good result look like, and would it change how doctors treat ${dz ? dz.name : 'patients'}?`;
  return `/clients?q=${encodeURIComponent(q)}${dz?.area ? '&area=' + encodeURIComponent(dz.area) : ''}#request`;
}

/* ---------------- sitemap, llms.txt ---------------- */
async function sitemap(site, req, env, ctx) {
  const r = await site.fetch(new Request(new URL('/sitemap.xml', req.url), { method: 'GET' }), env, ctx);
  const base = await r.text();
  const list = await trialList(env, ctx);
  const u = (path, mod) => `<url><loc>${SITE}${path}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ''}</url>`;
  const extra = [u('/trials', list?.at?.slice(0, 10)), ...DISEASES.map((d) => u('/trials/' + d.slug, list?.at?.slice(0, 10))), ...(list?.trials || []).map((t) => u('/trials/' + t.id, t.updated))];
  return base.replace('</urlset>', () => extra.join('\n') + '\n</urlset>');
}

export function llms(list) {
  const n = (slug) => (list?.trials || []).filter((t) => t.dz.includes(slug)).length;
  return `# ${BRAND}

> ${BRAND} is an expert network for biotech. Investors, consultants and strategy teams book one-hour calls with checked doctors, scientists and former industry staff. It starts with brain and nerve medicine and will add the rest of biotech. Early access: prices and terms are drafts.

Every expert is checked on a live video ID call, licences are looked up, conflicts are screened, and calls are recorded only if both sides agree, with recordings kept private. Clients pay per call, with no prepaid credits. Experts set their own rate and never pay to join. ${BRAND} does not give investment advice.

## Main pages
- [For clients](${SITE}/clients): request a one-hour expert call, pay per call.
- [For experts](${SITE}/experts): get paid for calls about your field, at the rate you set.
- [How it works](${SITE}/how-it-works): request, screen, call, pay.
- [Trust and compliance](${SITE}/trust): ID checks, licence lookups, conflict screens, private calls.
- [Pricing](${SITE}/pricing): intro rate $600 an hour (draft), billed after the call.
- [Questions](${SITE}/faq)

## Neuro trial readouts (updated daily from ClinicalTrials.gov)
- [All readouts in the next 12 months](${SITE}/trials)${list ? `: ${list.trials.length} company-funded phase 2 and 3 trials` : ''}
${DISEASES.map((d) => `- [${d.name}](${SITE}/trials/${d.slug})${list ? `: ${n(d.slug)} ${n(d.slug) === 1 ? 'trial' : 'trials'}` : ''}`).join('\n')}
`;
}

/* ---------------- expert list (cron) ---------------- */
const BAD_NAME = /medical (director|monitor|lead)|study (director|physician|manager)|responsible|clinical (trial|development|operations|research)|call cent|sponsor|\b(inc|ltd|llc|gmbh|corp|ag|sa)\b\.?|pharma|trials? (team|information)|^dr\.?$/i;
export function isPerson(o, sponsor) {
  if (!['PRINCIPAL_INVESTIGATOR', 'STUDY_CHAIR'].includes(o.role)) return false;
  const name = cleanName(o.name);
  if (!name || name.split(' ').length < 2 || BAD_NAME.test(o.name)) return false;
  const key = sponsor.toLowerCase().split(/[\s,.-]+/).find((w) => w.length >= 4);
  return !(key && o.aff.toLowerCase().includes(key)); // sponsor staff are not independent experts
}
export const cleanName = (n) => n.split(',')[0].replace(/^(dr|prof|professor)\.?\s+/i, '').replace(/\s+/g, ' ').trim();

const XML_ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unxml = (s) => s.replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : XML_ENT[e] ?? m).replace(/\s+/g, ' ').trim();
const tag = (s, t) => unxml((s.match(new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '');
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/;
export function parsePubmed(xml) {
  const out = [];
  for (const art of xml.split('<PubmedArticle>').slice(1)) {
    const pmid = (art.match(/<PMID[^>]*>(\d+)<\/PMID>/) || [])[1];
    if (!pmid) continue;
    const title = tag(art, 'ArticleTitle');
    for (const a of art.match(/<Author\b[^>]*>[\s\S]*?<\/Author>/g) || []) {
      const last = tag(a, 'LastName');
      if (!last) continue;
      const affs = (a.match(/<Affiliation>[\s\S]*?<\/Affiliation>/g) || []).map(unxml);
      const email = affs.map((f) => (f.match(EMAIL_RE) || [])[0]).find(Boolean);
      if (!email) continue;
      const aff = affs.map((f) => f.replace(/\s*Electronic address:.*$/i, '').replace(new RegExp(EMAIL_RE.source, 'g'), '').replace(/[\s.;,]+$/, '').trim()).find(Boolean) || '';
      out.push({ pmid, title, name: [tag(a, 'ForeName'), last].filter(Boolean).join(' '), email: email.toLowerCase(), aff: aff.slice(0, 300) });
    }
  }
  return out;
}

const INSERT = 'INSERT OR IGNORE INTO prospects (found_at,name,email,affiliation,area,source,source_id,source_url,evidence) VALUES (?,?,?,?,?,?,?,?,?)';
async function insert(env, rows) {
  if (!rows.length) return 0;
  const res = await env.DB.batch(rows.map((r) => env.DB.prepare(INSERT).bind(r.at, r.name, r.email, r.aff, r.area, r.source, r.id, r.url, r.evidence)));
  return res.reduce((n, x) => n + (x.meta?.changes || 0), 0);
}

const PM_BATCH = 15;
async function pubmed(env, d, at) {
  const key = 'pm:' + d.slug;
  let offset = 0;
  try { offset = JSON.parse((await env.DB.prepare('SELECT body FROM cache WHERE key=?').bind(key).first('body')) || '0'); } catch {}
  const term = `"${d.mesh}"[majr] AND "last 2 years"[dp] AND english[la] AND hasabstract`;
  const s = await fetch(`${EUTILS}/esearch.fcgi?db=pubmed&retmode=json&tool=assaycall&sort=pub_date&retmax=${PM_BATCH}&retstart=${offset}&term=${encodeURIComponent(term)}`, { headers: UA });
  if (!s.ok) throw new Error('esearch ' + s.status);
  const sj = (await s.json()).esearchresult || {};
  const ids = sj.idlist || [];
  const next = ids.length && offset + PM_BATCH < Math.min(Number(sj.count) || 0, 600) ? offset + PM_BATCH : 0;
  await env.DB.prepare('INSERT OR REPLACE INTO cache (key, body, fetched_at) VALUES (?,?,?)').bind(key, String(next), Date.now()).run();
  if (!ids.length) return 0;
  const f = await fetch(`${EUTILS}/efetch.fcgi?db=pubmed&retmode=xml&tool=assaycall&id=${ids.join(',')}`, { headers: UA });
  if (!f.ok) throw new Error('efetch ' + f.status);
  return insert(env, parsePubmed(await f.text()).map((x) => ({ at, name: x.name, email: x.email, aff: x.aff, area: d.name, source: 'pubmed', id: 'PMID' + x.pmid, url: `https://pubmed.ncbi.nlm.nih.gov/${x.pmid}/`, evidence: clip(x.title, 300) })));
}

export async function daily(env, now = new Date()) {
  const at = now.toISOString();
  const d = DISEASES[Math.floor(now.getTime() / (3 * H)) % DISEASES.length]; // a new disease every 3 hours
  let list = null, fromTrials = 0, fromPapers = 0;
  try { list = await cached(env, null, 'ct:list', 11 * H, () => loadList(now)); } catch (e) { console.error('trial list', e); }
  try {
    fromTrials = await insert(env, (list?.trials || []).filter((t) => t.dz.includes(d.slug)).flatMap((t) => t.officials.filter((o) => isPerson(o, t.sponsor)).map((o) => ({
      at, name: cleanName(o.name), email: null, aff: o.aff.slice(0, 300), area: d.name, source: 'trial', id: t.id, url: `https://clinicaltrials.gov/study/${t.id}`,
      evidence: clip(`${o.role === 'STUDY_CHAIR' ? 'Study chair' : 'Principal investigator'}, ${t.title}`, 300),
    }))));
  } catch (e) { console.error('trial prospects', e); }
  try { fromPapers = await pubmed(env, d, at); } catch (e) { console.error('pubmed', e); }
  console.log(JSON.stringify({ job: 'prospects', disease: d.slug, fromTrials, fromPapers }));
  return { disease: d.slug, fromTrials, fromPapers };
}
