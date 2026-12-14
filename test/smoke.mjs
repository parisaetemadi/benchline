// Smoke test: runs the real flows against a running `wrangler dev` (BASE env, default http://127.0.0.1:8787).
// - create sheet -> sign up -> fill slot -> waitlist -> cancel promotes waitlist -> manage/CSV/ICS -> lock -> XSS escaped.
const BASE = process.env.BASE || 'http://127.0.0.1:8787';
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'} ${m}`); if (!c) fails++; };
const form = (o) => { const f = new URLSearchParams(); for (const [k, v] of Object.entries(o)) [].concat(v).forEach((x) => f.append(k, x)); return f; };
const post = (p, o) => fetch(BASE + p, { method: 'POST', body: form(o), redirect: 'manual' });

const home = await fetch(BASE + '/');
ok(home.status === 200 && (await home.text()).includes('Pricing'), 'home renders');

let r = await post('/new', { title: 'Bake <script>alert(1)</script> sale', description: 'Bring treats', location: 'Gym', accent: 'coral',
  organizer_name: 'Pat', waitlist: 'on', slot_label: ['Setup', 'Cleanup'], slot_start: ['2027-01-10T09:00', ''], slot_capacity: ['1', '3'] });
const created = await r.text();
const pub = created.match(/\/s\/([A-Za-z0-9]{10})"/)?.[1];
const key = created.match(/manage\?key=([A-Za-z0-9]{32})/)?.[1];
ok(r.status === 200 && pub && key, 'sheet created with share + manage links');

let page = await (await fetch(`${BASE}/s/${pub}`)).text();
ok(!page.includes('<script>alert(1)') && page.includes('&lt;script&gt;'), 'title is HTML-escaped');
const slotIds = [...page.matchAll(/data-slot="([^"]+)"/g)].map((m) => m[1]);
ok(slotIds.length === 2, 'two slots shown');

r = await post(`/s/${pub}/signup`, { slot: slotIds[0], name: 'Ann Lee', email: 'ann@example.com' });
const annTok = r.headers.get('location')?.match(/\/m\/(\w+)/)?.[1];
ok(r.status === 303 && annTok, 'first sign-up redirects to personal link');
let mine = await (await fetch(`${BASE}/m/${annTok}`)).text();
ok(mine.includes("You're in"), 'first person is in');

r = await post(`/s/${pub}/signup`, { slot: slotIds[0], name: 'Bo', email: '' });
const boTok = r.headers.get('location')?.match(/\/m\/(\w+)/)?.[1];
mine = await (await fetch(`${BASE}/m/${boTok}`)).text();
ok(mine.includes('waitlist'), 'second person on full slot goes to waitlist');

r = await post(`/s/${pub}/signup`, { slot: slotIds[0], name: 'X', email: 'not-an-email' });
ok(r.status === 400, 'bad email rejected');

r = await post(`/m/${annTok}/cancel`, {});
ok(r.status === 303, 'cancel works');
mine = await (await fetch(`${BASE}/m/${boTok}`)).text();
ok(mine.includes("You're in"), 'waitlisted person promoted after cancel');

r = await fetch(`${BASE}/s/${pub}/manage?key=wrong`);
ok(r.status === 403, 'manage rejects wrong key');
const man = await (await fetch(`${BASE}/s/${pub}/manage?key=${key}`)).text();
ok(man.includes('Organizer view') && man.includes('Bo'), 'manage page shows sign-ups');

const csv = await (await fetch(`${BASE}/s/${pub}/export.csv?key=${key}`)).text();
ok(csv.startsWith('Slot,Starts,Name') && csv.includes('Bo'), 'CSV export');

const ics = await (await fetch(`${BASE}/s/${pub}/calendar.ics`)).text();
ok(ics.includes('BEGIN:VEVENT') && ics.includes('DTSTART:20270110T090000\r'), 'calendar file has event');

r = await post(`/s/${pub}/lock`, { key });
ok(r.status === 303, 'lock sheet');
r = await post(`/s/${pub}/signup`, { slot: slotIds[1], name: 'Late' });
ok(r.status === 403, 'locked sheet refuses sign-ups');

ok((await fetch(BASE + '/nope')).status === 404, '404 page');
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
