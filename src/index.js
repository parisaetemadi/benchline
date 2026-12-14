// Pitch In: Cloudflare Worker entry.
// - Routes: landing, create sheet, public sheet, sign up, organizer manage (secret key link),
//   personal edit link (/m/:token), CSV export, .ics calendar.
// - Storage: D1 (binding DB), schema in schema.sql.
// - No accounts in v1: organizers hold a secret key (only its SHA-256 is stored); volunteers get an edit token.
// - Free-plan cap: FREE_SIGNUP_CAP sign-ups per sheet. Paid plans come with Stripe later.

import * as V from './views.js';

const FREE_SIGNUP_CAP = 50;
const MAX_SLOTS = 100;

const HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  // Manage and edit links carry secrets in the URL; never leak them to other sites.
  'referrer-policy': 'no-referrer',
};
const html = (body, status = 200) => new Response(body, { status, headers: HEADERS });
const redirect = (to) => new Response(null, { status: 303, headers: { location: to, 'referrer-policy': 'no-referrer' } });
const msg = (t, x, c) => { const m = V.message(t, x, c); return html(m.html, c); };

const rand = (n) => {
  const abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => abc[x % abc.length]).join('');
};
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const isEmail = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

async function loadSheet(db, id) {
  const sheet = await db.prepare('SELECT * FROM sheets WHERE id = ?').bind(id).first();
  if (!sheet) return null;
  const [{ results: slots }, { results: ups }] = await db.batch([
    db.prepare('SELECT * FROM slots WHERE sheet_id = ? ORDER BY position').bind(id),
    db.prepare('SELECT id, slot_id, name, email, note, status, created_at FROM signups WHERE sheet_id = ? ORDER BY created_at').bind(id),
  ]);
  for (const s of slots) {
    s.ins = ups.filter((u) => u.slot_id === s.id && u.status === 'in');
    s.waits = ups.filter((u) => u.slot_id === s.id && u.status === 'waitlist');
  }
  return { sheet, slots };
}

async function isAdmin(sheet, key) {
  return !!key && (await sha(key)) === sheet.admin_hash;
}

// Move the oldest waitlisted person into a freed spot.
async function promote(db, slotId) {
  await db
    .prepare(`UPDATE signups SET status = 'in' WHERE id = (
      SELECT id FROM signups WHERE slot_id = ?1 AND status = 'waitlist' ORDER BY created_at LIMIT 1)
      AND (SELECT COUNT(*) FROM signups WHERE slot_id = ?1 AND status = 'in') < (SELECT capacity FROM slots WHERE id = ?1)`)
    .bind(slotId)
    .run();
}

async function createSheet(req, db) {
  const f = await req.formData();
  const title = clip(f.get('title'), 120);
  if (!title) return html(V.newSheet('Give your sheet a title.'), 400);
  const labels = f.getAll('slot_label'), starts = f.getAll('slot_start'), caps = f.getAll('slot_capacity');
  const slots = labels
    .map((l, i) => ({ label: clip(l, 120), start: clip(starts[i], 40), cap: Math.max(1, Math.min(500, parseInt(caps[i], 10) || 1)) }))
    .filter((s) => s.label)
    .slice(0, MAX_SLOTS);
  if (!slots.length) return html(V.newSheet('Add at least one slot.'), 400);
  const email = clip(f.get('organizer_email'), 200);
  if (!isEmail(email)) return html(V.newSheet('That email looks wrong.'), 400);
  const accent = V.accentNames.includes(f.get('accent')) ? f.get('accent') : 'violet';

  const id = rand(10), key = rand(32);
  const stmts = [
    db.prepare('INSERT INTO sheets (id, admin_hash, title, description, location, organizer_name, organizer_email, accent, waitlist) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(id, await sha(key), title, clip(f.get('description'), 2000), clip(f.get('location'), 200), clip(f.get('organizer_name'), 80), email, accent, f.get('waitlist') ? 1 : 0),
    ...slots.map((s, i) => db.prepare('INSERT INTO slots (id, sheet_id, position, label, starts_at, capacity) VALUES (?,?,?,?,?,?)').bind(rand(12), id, i, s.label, s.start, s.cap)),
  ];
  await db.batch(stmts);
  const sheet = { id, accent };
  return html(V.created(sheet, key, new URL(req.url).origin));
}

async function signup(req, db, id) {
  const data = await loadSheet(db, id);
  if (!data) return msg('Not found', 'This sheet does not exist.', 404);
  const { sheet, slots } = data;
  if (sheet.locked) return msg('Sheet closed', 'The organizer closed sign-ups.', 403);
  const f = await req.formData();
  const slot = slots.find((s) => s.id === f.get('slot'));
  const name = clip(f.get('name'), 80), email = clip(f.get('email'), 200);
  if (!slot || !name) return msg('Missing details', 'Pick a slot and enter your name.', 400);
  if (!isEmail(email)) return msg('Check your email', 'That email looks wrong.', 400);
  const count = slots.reduce((n, s) => n + s.ins.length + s.waits.length, 0);
  if (count >= FREE_SIGNUP_CAP) return msg('Sheet is full', 'This sheet reached its sign-up limit. Ask the organizer to upgrade.', 403);

  // Status is decided inside one SQL statement so two people can't both take the last spot.
  const token = rand(32);
  const row = await db
    .prepare(`INSERT INTO signups (id, slot_id, sheet_id, name, email, note, edit_token, status)
      SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7,
        CASE WHEN (SELECT COUNT(*) FROM signups WHERE slot_id = ?2 AND status = 'in') < (SELECT capacity FROM slots WHERE id = ?2) THEN 'in' ELSE 'waitlist' END
      RETURNING status`)
    .bind(rand(12), slot.id, id, name, email, clip(f.get('note'), 200), token)
    .first();
  if (row.status === 'waitlist' && !sheet.waitlist) {
    await db.prepare('DELETE FROM signups WHERE edit_token = ?').bind(token).run();
    return msg('Slot is full', 'Someone just took the last spot. Pick another slot.', 409);
  }
  return redirect(`/m/${token}?ok=1`);
}

async function mine(db, token, url) {
  const s = await db.prepare('SELECT * FROM signups WHERE edit_token = ?').bind(token).first();
  if (!s) return msg('Not found', 'This sign-up was cancelled or the link is wrong.', 404);
  const [sheet, slot] = await Promise.all([
    db.prepare('SELECT * FROM sheets WHERE id = ?').bind(s.sheet_id).first(),
    db.prepare('SELECT * FROM slots WHERE id = ?').bind(s.slot_id).first(),
  ]);
  return html(V.mySignup(sheet, slot, s, url.searchParams.get('ok') ? 'Saved. Bookmark this page to change your spot later.' : ''));
}

async function cancel(db, token) {
  const s = await db.prepare('DELETE FROM signups WHERE edit_token = ? RETURNING slot_id, sheet_id, status').bind(token).first();
  if (!s) return msg('Not found', 'This sign-up was already cancelled.', 404);
  if (s.status === 'in') await promote(db, s.slot_id);
  return redirect(`/s/${s.sheet_id}?cancelled=1`);
}

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function csv(slots) {
  const rows = [['Slot', 'Starts', 'Name', 'Email', 'Note', 'Status', 'Signed up (UTC)']];
  for (const s of slots) for (const u of [...s.ins, ...s.waits]) rows.push([s.label, s.starts_at, u.name, u.email, u.note, u.status, u.created_at]);
  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

function ics(sheet, slots, origin) {
  const t = (s) => new Date(s).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const icsEsc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ev = slots
    .filter((s) => s.starts_at && !isNaN(new Date(s.starts_at)))
    .map((s) => {
      // Slot times are the organizer's local wall-clock time, so write "floating" times (no Z).
      const start = new Date(s.starts_at + 'Z');
      const end = s.ends_at ? new Date(s.ends_at + 'Z') : new Date(start.getTime() + 3600e3);
      const fl = (d) => t(d).replace('Z', '');
      return ['BEGIN:VEVENT', `UID:${s.id}@pitchin`, `DTSTAMP:${t(new Date())}`, `DTSTART:${fl(start)}`, `DTEND:${fl(end)}`,
        `SUMMARY:${icsEsc(`${sheet.title}: ${s.label}`)}`, `LOCATION:${icsEsc(sheet.location)}`, `URL:${origin}/s/${sheet.id}`, 'END:VEVENT'].join('\r\n');
    });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pitch In//EN', ...ev, 'END:VCALENDAR'].join('\r\n');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const db = env.DB;
    const p = url.pathname.split('/').filter(Boolean);
    const post = req.method === 'POST';
    try {
      if (!p.length) return html(V.home());
      if (p[0] === 'new' && p.length === 1) return post ? createSheet(req, db) : html(V.newSheet());
      if (p[0] === 'm' && p.length === 2 && !post) return mine(db, p[1], url);
      if (p[0] === 'm' && p.length === 3 && p[2] === 'cancel' && post) return cancel(db, p[1]);
      if (p[0] === 's' && p[1]) {
        const id = p[1];
        if (p.length === 2 && !post) {
          const d = await loadSheet(db, id);
          if (!d) return msg('Not found', 'This sheet does not exist.', 404);
          return html(V.sheetPage(d.sheet, d.slots, url.searchParams.get('cancelled') ? 'Your spot was cancelled.' : ''));
        }
        if (p[2] === 'signup' && post) return signup(req, db, id);
        if (p[2] === 'calendar.ics') {
          const d = await loadSheet(db, id);
          if (!d) return msg('Not found', 'This sheet does not exist.', 404);
          const only = url.searchParams.get('slot');
          const body = ics(d.sheet, only ? d.slots.filter((s) => s.id === only) : d.slots, url.origin);
          return new Response(body, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'attachment; filename="pitchin.ics"' } });
        }
        // Organizer routes: all need the secret key.
        const d = await loadSheet(db, id);
        if (!d) return msg('Not found', 'This sheet does not exist.', 404);
        const key = post ? (await req.clone().formData()).get('key') : url.searchParams.get('key');
        if (!(await isAdmin(d.sheet, key))) return msg('Wrong link', 'This manage link is not valid.', 403);
        if (p[2] === 'manage') return html(V.manage(d.sheet, d.slots, key));
        if (p[2] === 'export.csv')
          return new Response(csv(d.slots), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="signups.csv"', 'referrer-policy': 'no-referrer' } });
        if (p[2] === 'lock' && post) {
          await db.prepare('UPDATE sheets SET locked = 1 - locked WHERE id = ?').bind(id).run();
          return redirect(`/s/${id}/manage?key=${encodeURIComponent(key)}`);
        }
        if (p[2] === 'remove' && post) {
          const sid = (await req.formData()).get('signup');
          const s = await db.prepare('DELETE FROM signups WHERE id = ? AND sheet_id = ? RETURNING slot_id, status').bind(sid, id).first();
          if (s?.status === 'in') await promote(db, s.slot_id);
          return redirect(`/s/${id}/manage?key=${encodeURIComponent(key)}`);
        }
      }
      return msg('Not found', 'That page does not exist.', 404);
    } catch (e) {
      console.error(e);
      return msg('Something went wrong', 'Please try again in a moment.', 500);
    }
  },
};
