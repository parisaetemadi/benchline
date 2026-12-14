// Views: server-rendered HTML for every page.
// - Design borrows from best-in-class event pages (Luma, Partiful): one big title, soft gradient,
//   rounded cards, generous spacing, mobile-first, light + dark mode.
// - Zero ads, zero trackers, no client framework. Only small inline scripts where a page needs them.
// - Every user value goes through esc() before it reaches HTML.

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const ACCENTS = {
  violet: ['#7c3aed', '#c4b5fd'],
  coral: ['#f43f5e', '#fda4af'],
  ocean: ['#0284c7', '#7dd3fc'],
  forest: ['#059669', '#6ee7b7'],
  sun: ['#d97706', '#fcd34d'],
};
export const accentNames = Object.keys(ACCENTS);

const CSS = `
:root{--bg:#fafafa;--card:#fff;--ink:#111827;--muted:#6b7280;--line:#e5e7eb;--soft:#f3f4f6;--a:#7c3aed;--a2:#c4b5fd;--ok:#059669;--warn:#b45309;--r:18px}
@media(prefers-color-scheme:dark){:root{--bg:#0b0b10;--card:#15151d;--ink:#f3f4f6;--muted:#9ca3af;--line:#262633;--soft:#1d1d28}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:16px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Inter,Roboto,sans-serif;color:var(--ink);background:var(--bg)}
a{color:var(--a)}
.glow{position:fixed;inset:-30vh -10vw auto;height:70vh;background:radial-gradient(60% 60% at 50% 0%,var(--a2),transparent 70%);opacity:.35;pointer-events:none;z-index:-1}
nav{display:flex;justify-content:space-between;align-items:center;max-width:960px;margin:0 auto;padding:18px 20px}
.brand{font-weight:800;letter-spacing:-.02em;text-decoration:none;color:var(--ink);font-size:20px}.brand span{color:var(--a)}
main{max-width:720px;margin:0 auto;padding:8px 20px 80px}
main.wide{max-width:960px}
h1{font-size:clamp(32px,6vw,52px);line-height:1.05;letter-spacing:-.03em;margin:.3em 0 .25em}
h2{font-size:22px;letter-spacing:-.01em;margin:1.6em 0 .6em}
p.lead{font-size:19px;color:var(--muted);margin:0 0 1.2em}
.muted{color:var(--muted)}.small{font-size:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:20px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.stack>*+*{margin-top:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;padding:12px 20px;font:600 15px/1 inherit;background:var(--a);color:#fff;text-decoration:none;cursor:pointer}
.btn.ghost{background:var(--soft);color:var(--ink)}.btn.sm{padding:8px 14px;font-size:14px}.btn.danger{background:transparent;color:#e11d48;border:1px solid var(--line)}
.btn:disabled{opacity:.5;cursor:not-allowed}
input,textarea,select{width:100%;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:11px 13px}
input:focus,textarea:focus,select:focus{outline:2px solid var(--a);outline-offset:1px;border-color:transparent}
label{display:block;font-weight:600;font-size:14px;margin-bottom:6px}
.row{display:flex;gap:10px;align-items:center}.row>*{flex:1}.row .fit{flex:0 0 auto}
.slot{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:16px 0;border-top:1px solid var(--line)}
.slot:first-child{border-top:0;padding-top:0}
.slot h3{margin:0;font-size:17px}.slot .when{font-size:14px;color:var(--muted)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chip{font-size:13px;background:var(--soft);border-radius:999px;padding:3px 10px}
.bar{height:6px;background:var(--soft);border-radius:9px;overflow:hidden;margin-top:8px;max-width:220px}.bar i{display:block;height:100%;background:var(--a)}
.pill{font-size:12px;font-weight:700;border-radius:999px;padding:4px 10px;white-space:nowrap}
.pill.full{background:var(--soft);color:var(--muted)}.pill.open{background:color-mix(in srgb,var(--a) 14%,transparent);color:var(--a)}
.meta{display:flex;flex-wrap:wrap;gap:18px;color:var(--muted);margin-bottom:18px}
.notice{border-radius:14px;padding:12px 16px;background:color-mix(in srgb,var(--ok) 12%,transparent);color:var(--ok);font-weight:600}
.notice.warn{background:color-mix(in srgb,var(--warn) 12%,transparent);color:var(--warn)}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.price{font-size:38px;font-weight:800;letter-spacing:-.03em}.price small{font-size:15px;color:var(--muted);font-weight:500}
.card.hl{border:2px solid var(--a)}
ul.ticks{list-style:none;padding:0;margin:12px 0}ul.ticks li{padding:4px 0 4px 26px;position:relative}ul.ticks li:before{content:"✓";position:absolute;left:0;color:var(--a);font-weight:800}
table{width:100%;border-collapse:collapse;font-size:15px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line)}th{font-size:13px;color:var(--muted);font-weight:600}
td.yes{color:var(--ok);font-weight:700}td.no{color:var(--muted)}
.copy{display:flex;gap:8px}.copy input{font-size:14px}
dialog{border:0;border-radius:var(--r);padding:0;max-width:420px;width:calc(100% - 32px);background:var(--card);color:var(--ink)}
dialog::backdrop{background:rgba(0,0,0,.45)}
footer{max-width:960px;margin:0 auto;padding:30px 20px;color:var(--muted);font-size:14px}
`;

export function layout({ title, body, accent = 'violet', wide = false, desc = '' }) {
  const [a, a2] = ACCENTS[accent] || ACCENTS.violet;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc || 'Free sign-up sheets with no ads.')}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc || 'Sign up in seconds. No account, no ads.')}">
<style>${CSS}:root{--a:${a};--a2:${a2}}</style></head>
<body><div class="glow"></div>
<nav><a class="brand" href="/">Pitch<span>In</span></a><a class="btn sm" href="/new">Create a sheet</a></nav>
<main class="${wide ? 'wide' : ''}">${body}</main>
<footer>Pitch In · No ads, ever · <a href="/#pricing">Pricing</a></footer></body></html>`;
}

export function home() {
  const cmp = [
    ['No ads for organizers or volunteers', 'yes', 'Paid plans only'],
    ['No account needed to create or sign up', 'yes', 'no'],
    ['Waitlist when a slot fills', 'yes', 'Top plan ($59.99/mo)'],
    ['Edit or cancel your own sign-up from one link', 'yes', 'Clunky'],
    ['Add to calendar (.ics)', 'yes', 'yes'],
    ['CSV export', 'yes', 'Paid plans'],
    ['Price for unlimited sheets', '$5/mo', '$11.99 to $59.99/mo'],
  ];
  return layout({
    title: 'Pitch In: sign-up sheets without the ads',
    wide: true,
    body: `
<section style="padding:30px 0 10px;max-width:720px">
  <h1>Sign-up sheets people actually enjoy.</h1>
  <p class="lead">Volunteer shifts, potlucks, carpools, bake sales, parent-teacher slots. Make a sheet in a minute, share one link, and people sign up in seconds. No accounts. No ads. Ever.</p>
  <div class="row" style="max-width:420px"><a class="btn" href="/new">Create a free sheet</a><a class="btn ghost" href="#pricing">See pricing</a></div>
</section>
<div class="grid" style="margin-top:36px">
  <div class="card"><h3>⚡ Fast for everyone</h3><p class="muted">One page, loads instantly on any phone. Signing up takes a name and a tap.</p></div>
  <div class="card"><h3>🙌 Fair when it fills</h3><p class="muted">Full slots move people to a waitlist, and the next person moves up when someone cancels.</p></div>
  <div class="card"><h3>✏️ Changes without chaos</h3><p class="muted">Everyone gets a private link to change or cancel their own spot. No emailing the organizer.</p></div>
</div>
<h2 id="compare">How we compare to SignUpGenius</h2>
<div class="card"><table><tr><th></th><th>Pitch In</th><th>SignUpGenius</th></tr>
${cmp.map(([f, us, them]) => `<tr><td>${f}</td><td class="${us === 'no' ? 'no' : 'yes'}">${us === 'yes' ? '✓' : esc(us)}</td><td class="${them === 'yes' ? 'yes' : 'no'}">${them === 'yes' ? '✓' : them === 'no' ? '✗' : esc(them)}</td></tr>`).join('')}
</table><p class="small muted">SignUpGenius prices from its Capterra pricing page, December 2026.</p></div>
<h2 id="pricing">Pricing</h2>
<div class="grid">
  <div class="card"><h3>Free</h3><div class="price">$0</div><ul class="ticks"><li>3 active sheets</li><li>50 sign-ups per sheet</li><li>Waitlists and calendar links</li><li>No ads, ever</li></ul><a class="btn ghost" href="/new">Start free</a></div>
  <div class="card hl"><h3>Pro</h3><div class="price">$5<small>/month</small></div><p class="small muted">or $40/year</p><ul class="ticks"><li>Unlimited sheets and sign-ups</li><li>Email reminders</li><li>Your colors and logo</li><li>CSV export</li></ul><button class="btn" disabled>Coming soon</button></div>
  <div class="card"><h3>Team</h3><div class="price">$12<small>/month</small></div><ul class="ticks"><li>Everything in Pro</li><li>5 organizers</li><li>Shared contacts</li><li>Volunteer hours report</li></ul><button class="btn ghost" disabled>Coming soon</button></div>
</div>`,
  });
}

export function newSheet(error = '') {
  return layout({
    title: 'Create a sign-up sheet · Pitch In',
    body: `
<h1>New sign-up sheet</h1><p class="lead">No account needed. You get a private link to manage it.</p>
${error ? `<div class="notice warn">${esc(error)}</div>` : ''}
<form method="post" action="/new" class="stack" id="f">
  <div class="card stack">
    <div><label for="title">What is it for?</label><input id="title" name="title" required maxlength="120" placeholder="Spring bake sale volunteers"></div>
    <div><label for="description">Details</label><textarea id="description" name="description" rows="3" maxlength="2000" placeholder="What to bring, where to park, who to call"></textarea></div>
    <div class="row"><div><label for="location">Where</label><input id="location" name="location" maxlength="200" placeholder="Gym, 123 Main St"></div>
    <div><label for="accent">Color</label><select id="accent" name="accent">${accentNames.map((a) => `<option>${a}</option>`).join('')}</select></div></div>
  </div>
  <div class="card stack">
    <label>Slots</label><p class="small muted" style="margin:0">A shift, a time or an item. Set how many people each one needs.</p>
    <div id="slots"></div>
    <button type="button" class="btn ghost sm" id="add">+ Add a slot</button>
  </div>
  <div class="card stack">
    <div class="row"><div><label for="organizer_name">Your name</label><input id="organizer_name" name="organizer_name" maxlength="80"></div>
    <div><label for="organizer_email">Your email (optional)</label><input id="organizer_email" name="organizer_email" type="email" maxlength="200"></div></div>
    <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" name="waitlist" checked style="width:auto"> Waitlist when a slot is full</label>
  </div>
  <button class="btn" style="width:100%">Create sheet</button>
</form>
<template id="tpl"><div class="row slotrow" style="align-items:end">
  <div><input name="slot_label" placeholder="Setup crew" maxlength="120" required></div>
  <div><input name="slot_start" type="datetime-local" aria-label="Starts"></div>
  <div class="fit" style="width:84px"><input name="slot_capacity" type="number" min="1" max="500" value="2" aria-label="People needed"></div>
  <button type="button" class="btn ghost sm fit rm" aria-label="Remove slot">✕</button></div></template>
<script>
const box=document.getElementById('slots'),tpl=document.getElementById('tpl');
function add(){const n=tpl.content.cloneNode(true);n.querySelector('.rm').onclick=e=>{if(box.children.length>1)e.target.closest('.slotrow').remove()};box.appendChild(n)}
document.getElementById('add').onclick=add;add();add();
</script>`,
  });
}

const fmtWhen = (s) => {
  if (!s) return '';
  const d = new Date(/Z$|[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z');
  if (isNaN(d)) return esc(s);
  return d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
};

function slotRow(sheet, slot, admin) {
  const taken = slot.ins.length;
  const full = taken >= slot.capacity;
  const pct = Math.min(100, Math.round((taken / slot.capacity) * 100));
  const people = admin
    ? [...slot.ins, ...slot.waits]
        .map((p) => `<span class="chip">${esc(p.name)}${p.status === 'waitlist' ? ' (waitlist)' : ''}${p.email ? ` · ${esc(p.email)}` : ''}
          <form method="post" action="/s/${sheet.id}/remove" style="display:inline"><input type="hidden" name="key" value="${esc(admin)}"><input type="hidden" name="signup" value="${p.id}"><button style="border:0;background:none;color:var(--muted);cursor:pointer" aria-label="Remove ${esc(p.name)}">✕</button></form></span>`)
        .join('')
    : slot.ins.map((p) => `<span class="chip">${esc(p.name.split(' ')[0])}</span>`).join('');
  const canJoin = !sheet.locked && (!full || sheet.waitlist);
  return `<div class="slot"><div style="flex:1;min-width:0">
    <h3>${esc(slot.label)}</h3>${slot.starts_at ? `<div class="when">${fmtWhen(slot.starts_at)}</div>` : ''}
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="small muted">${taken} of ${slot.capacity} filled${slot.waits.length ? ` · ${slot.waits.length} waiting` : ''}</div>
    <div class="chips">${people}</div></div>
    <div class="fit">${admin ? '' : canJoin ? `<button class="btn sm join" data-slot="${slot.id}" data-label="${esc(slot.label)}" data-full="${full ? 1 : 0}">${full ? 'Join waitlist' : 'Sign up'}</button>` : `<span class="pill full">Full</span>`}</div></div>`;
}

export function sheetPage(sheet, slots, flash = '') {
  return layout({
    title: `${sheet.title} · Pitch In`,
    accent: sheet.accent,
    desc: sheet.description.slice(0, 150),
    body: `
${flash ? `<div class="notice">${esc(flash)}</div>` : ''}
<h1>${esc(sheet.title)}</h1>
<div class="meta">${sheet.organizer_name ? `<span>👤 ${esc(sheet.organizer_name)}</span>` : ''}${sheet.location ? `<span>📍 ${esc(sheet.location)}</span>` : ''}<span><a href="/s/${sheet.id}/calendar.ics">📅 Add to calendar</a></span></div>
${sheet.description ? `<p style="white-space:pre-wrap">${esc(sheet.description)}</p>` : ''}
${sheet.locked ? '<div class="notice warn">The organizer closed this sheet.</div>' : ''}
<div class="card" style="margin-top:18px">${slots.map((s) => slotRow(sheet, s, null)).join('')}</div>
<dialog id="dlg"><form method="post" action="/s/${sheet.id}/signup" class="stack" style="padding:22px">
  <h2 style="margin:0" id="dlgTitle">Sign up</h2><input type="hidden" name="slot" id="slotId">
  <div><label for="name">Your name</label><input id="name" name="name" required maxlength="80" autocomplete="name"></div>
  <div><label for="email">Email (for your change link and reminders)</label><input id="email" name="email" type="email" maxlength="200" autocomplete="email"></div>
  <div><label for="note">Note (optional)</label><input id="note" name="note" maxlength="200" placeholder="Bringing cupcakes"></div>
  <div class="row"><button type="button" class="btn ghost" onclick="dlg.close()">Cancel</button><button class="btn">Confirm</button></div>
</form></dialog>
<script>
const dlg=document.getElementById('dlg');
document.querySelectorAll('.join').forEach(b=>b.onclick=()=>{slotId.value=b.dataset.slot;dlgTitle.textContent=(b.dataset.full==='1'?'Waitlist: ':'Sign up: ')+b.dataset.label;dlg.showModal();document.getElementById('name').focus()});
</script>`,
  });
}

export function created(sheet, key, origin) {
  const pub = `${origin}/s/${sheet.id}`;
  const man = `${origin}/s/${sheet.id}/manage?key=${key}`;
  return layout({
    title: 'Your sheet is ready · Pitch In',
    accent: sheet.accent,
    body: `<h1>Your sheet is ready 🎉</h1>
<div class="card stack"><label>Share this link</label><div class="copy"><input readonly value="${esc(pub)}"><button class="btn sm fit" onclick="navigator.clipboard.writeText(this.previousElementSibling.value);this.textContent='Copied'">Copy</button></div>
<label>Your private manage link (save it, it's how you edit)</label><div class="copy"><input readonly value="${esc(man)}"><button class="btn ghost sm fit" onclick="navigator.clipboard.writeText(this.previousElementSibling.value);this.textContent='Copied'">Copy</button></div></div>
<p><a class="btn" href="/s/${sheet.id}">Open sheet</a> <a class="btn ghost" href="${esc(man)}">Manage</a></p>`,
  });
}

export function manage(sheet, slots, key) {
  const total = slots.reduce((n, s) => n + s.ins.length, 0);
  const cap = slots.reduce((n, s) => n + s.capacity, 0);
  return layout({
    title: `Manage: ${sheet.title}`,
    accent: sheet.accent,
    body: `<p class="small muted">Organizer view</p><h1>${esc(sheet.title)}</h1>
<div class="grid"><div class="card"><div class="price">${total}<small> / ${cap}</small></div><div class="muted">spots filled</div></div>
<div class="card"><div class="price">${slots.reduce((n, s) => n + s.waits.length, 0)}</div><div class="muted">on waitlists</div></div></div>
<div class="row" style="margin:18px 0;flex-wrap:wrap">
  <a class="btn sm" href="/s/${sheet.id}">View public page</a>
  <a class="btn ghost sm" href="/s/${sheet.id}/export.csv?key=${esc(key)}">Download CSV</a>
  <form method="post" action="/s/${sheet.id}/lock" class="fit"><input type="hidden" name="key" value="${esc(key)}"><button class="btn ghost sm">${sheet.locked ? 'Reopen sheet' : 'Close sign-ups'}</button></form>
</div>
<div class="card">${slots.map((s) => slotRow(sheet, s, key)).join('')}</div>`,
  });
}

export function mySignup(sheet, slot, signup, flash = '') {
  return layout({
    title: `Your sign-up · ${sheet.title}`,
    accent: sheet.accent,
    body: `${flash ? `<div class="notice">${esc(flash)}</div>` : ''}
<p class="small muted">${esc(sheet.title)}</p><h1>${signup.status === 'waitlist' ? "You're on the waitlist" : "You're in"}</h1>
<div class="card stack"><div><strong>${esc(slot.label)}</strong>${slot.starts_at ? ` · ${fmtWhen(slot.starts_at)}` : ''}</div>
<div class="muted">Name: ${esc(signup.name)}${signup.note ? ` · ${esc(signup.note)}` : ''}</div>
<p class="small muted">Bookmark this page. It's your private link to cancel.</p>
<div class="row"><a class="btn ghost" href="/s/${sheet.id}/calendar.ics?slot=${slot.id}">📅 Add to calendar</a>
<form method="post" action="/m/${signup.edit_token}/cancel" class="fit" onsubmit="return confirm('Cancel your spot?')"><button class="btn danger">Cancel my spot</button></form></div></div>
<p><a href="/s/${sheet.id}">Back to the sheet</a></p>`,
  });
}

export function message(title, text, code = 200) {
  return { html: layout({ title, body: `<h1>${esc(title)}</h1><p class="lead">${esc(text)}</p><a class="btn" href="/">Home</a>` }), code };
}
