// End-to-end tests of the Worker in Node, with no network:
// - D1 is faked with node:sqlite and the real worker/schema.sql.
// - ClinicalTrials.gov and PubMed are faked with fixed sample answers.
// Covers: static pages + SEO, trial list/disease/trial pages, sitemap, robots, llms.txt, og.png, icons,
// the forms still saving, the expert-list job (dedupe, sponsor staff skipped, emails parsed) and IndexNow.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/src/index.js';
import { daily, parsePubmed, isPerson } from '../worker/src/grow.js';
import { ping, KEY } from '../worker/src/indexnow.js';

function d1() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async (col) => { const r = db.prepare(sql).get(...args); return r && col ? r[col] : r ?? null; },
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { db, prepare: (sql) => stmt(sql), batch: async (ss) => Promise.all(ss.map((s) => s.run())) };
}
const study = (id, cond, date, extra = {}) => ({ protocolSection: {
  identificationModule: { nctId: id, briefTitle: `A study of X in ${cond}`, acronym: extra.acronym },
  statusModule: { overallStatus: 'ACTIVE_NOT_RECRUITING', primaryCompletionDateStruct: { date, type: 'ESTIMATED' }, lastUpdatePostDateStruct: { date: '2026-11-02' } },
  sponsorCollaboratorsModule: { leadSponsor: { name: extra.sponsor || 'Acme Neuro Inc.' } },
  conditionsModule: { conditions: [cond] }, designModule: { phases: ['PHASE3'], enrollmentInfo: { count: 420, type: 'ESTIMATED' } },
  armsInterventionsModule: { interventions: [{ name: 'AX-101' }, { name: 'Placebo' }] },
  outcomesModule: extra.one ? { primaryOutcomes: [{ measure: 'Change in CDR-SB <score>', timeFrame: 'Week 78' }] } : undefined,
  descriptionModule: extra.one ? { briefSummary: 'Tests whether AX-101 slows decline.' } : undefined,
  contactsLocationsModule: { overallOfficials: [
    { name: 'Jane Q Smith, MD, PhD', affiliation: 'University of Calgary', role: 'PRINCIPAL_INVESTIGATOR' },
    { name: 'Medical Director', affiliation: 'Acme Neuro Inc.', role: 'STUDY_DIRECTOR' },
    { name: 'Bob Lee, MD', affiliation: 'Acme Neuro Inc.', role: 'PRINCIPAL_INVESTIGATOR' }],
    ...(extra.one ? { locations: [{ country: 'Canada' }, { country: 'United States' }, { country: 'Canada' }] } : {}) },
} });
const LIST = { studies: [study('NCT01234567', "Alzheimer's Disease", '2027-01-20', { acronym: 'TRAIL-1' }), study('NCT07654321', 'Parkinson Disease', '2027-03'), study('NCT05555555', 'Lung cancer', '2027-04')] };
const PUBMED = `<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID Version="1">41000001</PMID><Article><ArticleTitle>Tau &amp; decline in early <i>AD</i></ArticleTitle>
<AuthorList><Author ValidYN="Y"><LastName>Ng</LastName><ForeName>Amy</ForeName><AffiliationInfo><Affiliation>Dept of Neurology, McGill University, Montreal, Canada. Electronic address: amy.ng@mcgill.ca.</Affiliation></AffiliationInfo></Author>
<Author ValidYN="Y"><LastName>Roe</LastName><ForeName>Tim</ForeName><AffiliationInfo><Affiliation>Harvard, Boston, USA.</Affiliation></AffiliationInfo></Author></AuthorList></Article></MedlineCitation></PubmedArticle></PubmedArticleSet>`;
let calls = [];
let indexnowBody = null;
globalThis.fetch = async (u, init) => {
  u = String(u); calls.push(u);
  if (u === 'https://api.indexnow.org/indexnow') { indexnowBody = JSON.parse(init.body); return new Response(null, { status: 202 }); }
  const j = (o) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
  if (u.startsWith('https://clinicaltrials.gov/api/v2/studies?')) return j(LIST);
  if (u.startsWith('https://clinicaltrials.gov/api/v2/studies/NCT01234567')) return j(study('NCT01234567', "Alzheimer's Disease", '2027-01-20', { acronym: 'TRAIL-1', one: true }));
  if (u.startsWith('https://clinicaltrials.gov/api/v2/studies/')) return new Response('nf', { status: 404 });
  if (u.includes('esearch.fcgi')) return j({ esearchresult: { count: '40', idlist: ['41000001'] } });
  if (u.includes('efetch.fcgi')) return new Response(PUBMED);
  const raw = u.match(/\/main\/site\/src\/((?:icons\/)?[\w.-]+\.(?:png|ico))$/);
  if (raw) return new Response(fs.readFileSync(new URL('../site/src/' + raw[1], import.meta.url)));
  throw new Error('unexpected fetch ' + u);
};
const env = { DB: d1() };
const ctx = { waitUntil() {} };
const get = async (path, method = 'GET') => worker.fetch(new Request('https://assaycall.com' + path, { method }), env, ctx);

test('static pages get the trials link, share image and FAQ data', async () => {
  const home = await (await get('/')).text();
  assert.match(home, /<a href="\/trials">Trial readouts<\/a><\/nav>/);
  assert.match(home, /og:image" content="https:\/\/assaycall\.com\/og\.png/);
  assert.match(home, /"@type":"WebSite"/);
  const faq = await (await get('/faq')).text();
  assert.match(faq, /"@type":"FAQPage"/);
  assert.equal((faq.match(/Trial readouts/g) || []).length, 2); // nav + footer
});

test('trial list, disease and trial pages', async () => {
  const r = await get('/trials');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy') || '', /default-src/);
  const h = await r.text();
  assert.match(h, /<title>Neuro trial readouts in the next 12 months \| Assaycall<\/title>/);
  assert.match(h, /2 company-funded phase 2 and 3 trials/); // lung cancer dropped
  assert.match(h, /href="\/trials\/NCT01234567"/);
  assert.match(h, /href="\/styles\.css\?v=/); // relative links fixed for nested paths
  assert.match(h, /aria-current="page">Trial readouts/);
  assert.doesNotMatch(h, /Lung cancer/);
  const dz = await (await get('/trials/parkinsons')).text();
  assert.match(dz, /Parkinson&#39;s disease trial readouts/);
  assert.match(dz, /1 company-funded phase 2 and 3 trial is due/);
  const t = await (await get('/trials/NCT01234567')).text();
  assert.match(t, /TRAIL-1: A study of X in Alzheimer/);
  assert.match(t, /Change in CDR-SB &lt;score&gt;/); // escaped
  assert.match(t, /"@type":"MedicalTrial"/);
  assert.match(t, /<b>2<\/b>/); // countries
  assert.equal((await get('/trials/nct01234567')).status, 301);
  assert.equal((await get('/trials/NCT09999999')).status, 404);
  assert.equal((await get('/trials/nope')).status, 404);
});

test('sitemap, robots, llms.txt, og.png', async () => {
  const sm = await (await get('/sitemap.xml')).text();
  assert.match(sm, /\/trials\/NCT07654321<\/loc><lastmod>2026-11-02/);
  assert.match(sm, /\/trials\/als<\/loc>/);
  assert.match(sm, /\/pricing<\/loc>/);
  assert.match(await (await get('/robots.txt')).text(), /Disallow: \/api\//);
  assert.match(await (await get('/llms.txt')).text(), /\[Parkinson's disease\]\(.*\/trials\/parkinsons\): 1 trial$/m);
  const png = new Uint8Array(await (await get('/og.png')).arrayBuffer());
  assert.deepEqual([...png.slice(1, 4)].map((c) => String.fromCharCode(c)).join(''), 'PNG');
});

test('forms still save', async () => {
  const r = await worker.fetch(new Request('https://assaycall.com/api/messages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'A', email: 'a@b.co', message: 'hi' }) }), env, ctx);
  assert.deepEqual(await r.json(), { ok: true });
});

test('expert list job', async () => {
  assert.equal(isPerson({ name: 'Bob Lee, MD', aff: 'Acme Neuro Inc.', role: 'PRINCIPAL_INVESTIGATOR' }, 'Acme Neuro Inc.'), false);
  assert.deepEqual(parsePubmed(PUBMED).map((x) => [x.name, x.email, x.aff]), [['Amy Ng', 'amy.ng@mcgill.ca', 'Dept of Neurology, McGill University, Montreal, Canada']]);
  const alzSlot = new Date(0 * 3 * 3600e3 + 12 * 3 * 3600e3 * 1000); // slot index divisible by 12 -> alzheimers
  const r = await daily(env, alzSlot);
  assert.deepEqual(r, { disease: 'alzheimers', fromTrials: 1, fromPapers: 1 });
  const again = await daily(env, alzSlot);
  assert.deepEqual([again.fromTrials, again.fromPapers], [0, 0]); // no duplicates
  const rows = env.DB.db.prepare('SELECT name,email,source,source_url FROM prospects ORDER BY id').all();
  assert.deepEqual(rows.map((x) => x.name), ['Jane Q Smith', 'Amy Ng']);
  assert.equal(rows[1].source_url, 'https://pubmed.ncbi.nlm.nih.gov/41000001/');
});

test('IndexNow key file and daily ping', async () => {
  const k = await get(`/${KEY}.txt`);
  assert.equal(await k.text(), KEY);
  await get('/trials'); // fills the trial cache
  const day = new Date('2026-12-16T00:17:00Z');
  const n = await ping(env, day);
  assert.ok(n >= 15); // list + 12 disease pages + trials
  assert.equal(indexnowBody.host, 'assaycall.com');
  assert.ok(indexnowBody.urlList.includes('https://assaycall.com/trials/NCT01234567'));
  assert.equal(await ping(env, day), null); // once a day
  const next = await ping(env, new Date('2026-12-17T00:17:00Z'));
  assert.equal(next, 13); // nothing changed since: only the list pages
});

test('unknown trial path gives a 404 with working links', async () => {
  const r = await get('/trials/not-a-disease');
  assert.equal(r.status, 404);
  const h = await r.text();
  assert.doesNotMatch(h, /href="(index|clients|contact)\.html/);
});

test('each page has one URL: .html and /index.html redirect to the canonical path', async () => {
  for (const [from, to] of [['/clients.html', '/clients'], ['/index.html', '/'], ['/index', '/'], ['/terms.html', '/terms']]) {
    const r = await get(from);
    assert.equal(r.status, 301, from);
    assert.equal(new URL(r.headers.get('location')).pathname, to, from);
  }
  assert.equal((await get('/clients')).status, 200);
  const h = await (await get('/')).text();
  assert.doesNotMatch(h, /href="[a-z0-9-]+\.html/); // internal links point at the canonical URL
});

test('old benchline address sends people to the same page on the new address', async () => {
  const { default: old } = await import('../worker/src/redirect.js');
  const r = await old.fetch(new Request('https://benchline.ridgeline-labs.workers.dev/trials/als?x=1'));
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://assaycall.com/trials/als?x=1');
});

test('www and the workers.dev address send people to the same page on assaycall.com', async () => {
  for (const h of ['https://www.assaycall.com', 'https://assaycall.ridgeline-labs.workers.dev']) {
    const r = await worker.fetch(new Request(h + '/trials/als?x=1'), env, ctx);
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), 'https://assaycall.com/trials/als?x=1');
  }
});

test('site icons and web manifest', async () => {
  const home = await (await get('/')).text();
  for (const h of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/site.webmanifest']) assert.ok(home.includes(`href="${h}"`), h);
  assert.ok(home.includes('"logo":"https://assaycall.com/icon-512.png"'));
  const svg = await get('/favicon.svg');
  assert.equal(svg.headers.get('content-type'), 'image/svg+xml');
  assert.ok((await svg.text()).startsWith('<svg'));
  const man = await get('/site.webmanifest');
  assert.equal(man.headers.get('content-type'), 'application/manifest+json');
  assert.equal(JSON.parse(await man.text()).icons.length, 2);
  for (const [p, t] of [['/favicon.ico', 'image/x-icon'], ['/icon-192.png', 'image/png'], ['/icon-512.png', 'image/png'], ['/apple-touch-icon.png', 'image/png']]) {
    const r = await get(p);
    assert.equal(r.status, 200, p); assert.equal(r.headers.get('content-type'), t, p);
    assert.ok((await r.arrayBuffer()).byteLength > 1000, p);
  }
});

test('home page shows the next trial readouts', async () => {
  await get('/trials'); // fills the trial cache
  const home = await (await get('/')).text();
  assert.match(home, /The next brain and nerve readouts/);
  assert.match(home, /href="\/trials\/NCT01234567"/);
  assert.match(home, /See all \d+ readouts/);
  assert.ok(home.indexOf('next brain and nerve readouts') < home.indexOf('class="cta-band"'));
});

test('trial pages suggest expert questions and link to a prefilled request', async () => {
  const t = await (await get('/trials/NCT01234567')).text();
  assert.match(t, /What placebo response should we expect/);
  assert.match(t, /Ask about this trial/);
  assert.match(t, /href="\/clients\?q=TRAIL-1%20\(NCT01234567\)[^"]*&amp;area=Alzheimer&#39;s%20and%20dementia#request"/);
});

test('client use cases link to a prefilled request', async () => {
  const c = await (await get('/clients')).text();
  assert.match(c, /When clients call an expert/);
  assert.equal((c.match(/class="exq-go"/g) || []).length, 4);
  assert.match(c, /href="\/clients\?q=Would%20these%20results[^"]*#request"/);
  assert.match(c, /Biotech and pharma teams/);
});

test('recording is described as optional and private', async () => {
  for (const p of ['/', '/clients', '/faq', '/terms', '/trust', '/how-it-works', '/pricing']) {
    const h = await (await get(p)).text();
    assert.doesNotMatch(h, /every call (is )?recorded|calls are recorded|recorded calls|Every call<\/span>/i, p);
  }
  assert.match(await (await get('/faq')).text(), /Only if both sides agree/);
});
