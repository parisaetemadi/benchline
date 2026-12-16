// Visual blocks: animated SVG and HTML mock-ups used instead of long paragraphs.
// Motion is driven by app.js and styles.css; everything still reads as a still picture
// when motion is off (prefers-reduced-motion) or scripts are blocked.
import { I, icon } from './layout.mjs';

const g = (k, x, y, s = 1) => `<g transform="translate(${x - 12 * s} ${y - 12 * s}) scale(${s})" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[k]}</g>`;

/* Hero: clients on the left, experts on the right, every request passes the check hub. */
const CLIENTS = [['chart', 'Fund', 110], ['doc', 'Consultant', 230], ['people', 'Strategy team', 350]];
const EXPERTS = [['brain', 'Neurologist', 70], ['flask', 'Researcher', 170], ['lic', 'Pharmacist', 290], ['card', 'Ex-pharma', 390]];
const HUB = [300, 230];
const curve = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2; return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`; };

export function heroNet() {
  const node = ([k, label, y], x, side, i) => `
    <g class="nn ${side}" data-i="${i}" transform="translate(${x} ${y})">
      <circle class="halo" r="34"/><circle class="core" r="26"/>${g(k, 0, 0, 0.92)}
      <text x="${side === 'c' ? -40 : 40}" y="5" text-anchor="${side === 'c' ? 'end' : 'start'}">${label}</text>
    </g>`;
  const cPaths = CLIENTS.map(([, , y], i) => `<path id="pc${i}" class="ln" d="${curve(96, y, HUB[0] - 52, HUB[1])}"/>`).join('');
  const ePaths = EXPERTS.map(([, , y], i) => `<path id="pe${i}" class="ln" d="${curve(HUB[0] + 52, HUB[1], 504, y)}"/>`).join('');
  return `<div class="netwrap" aria-hidden="true">
  <svg class="net" viewBox="-40 0 680 460" role="presentation">
    <defs>
      <radialGradient id="hubg"><stop offset="0" stop-color="#3fd6ad" stop-opacity=".55"/><stop offset="1" stop-color="#3fd6ad" stop-opacity="0"/></radialGradient>
      <linearGradient id="lng" x1="0" x2="1"><stop offset="0" stop-color="#7fb2e5" stop-opacity=".15"/><stop offset=".5" stop-color="#8fe0c9" stop-opacity=".5"/><stop offset="1" stop-color="#7fb2e5" stop-opacity=".15"/></linearGradient>
      <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#9fb7d4" opacity=".18"/></pattern>
    </defs>
    <rect x="-40" width="680" height="460" fill="url(#dots)"/>
    ${cPaths}${ePaths}
    <g class="pulses"></g>
    <g class="hub" transform="translate(${HUB[0]} ${HUB[1]})">
      <circle r="110" fill="url(#hubg)" class="hubglow"/>
      <circle r="62" class="ring"/>
      <circle r="48" class="hubcore"/>
      <path d="M-14 14h28" stroke="#8fe0c9" stroke-width="3" stroke-linecap="round"/>
      <path d="M-9 8V-8M0 8V-16M9 8V-1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <text y="88" text-anchor="middle" class="hubt">ID + licence checked</text>
    </g>
    ${CLIENTS.map((n, i) => node(n, 70, 'c', i)).join('')}
    ${EXPERTS.map((n, i) => node(n, 530, 'e', i)).join('')}
  </svg>
  <div class="fc fc-a"><div class="fc-h">${icon('chat')}New request</div><div class="type" data-type="How do neurologists see the new Alzheimer's drugs?">How do neurologists see the new Alzheimer's drugs?</div></div>
  <div class="fc fc-b"><div class="fc-h">${icon('check')}Expert matched</div><div class="fc-row"><span class="av">N</span><span>Neurologist<small>Example profile</small></span></div><div class="badges"><span>ID</span><span>Licence</span><span>Conflicts</span></div></div>
  <div class="fc fc-c">${icon('clock')}Call booked · 1 hour</div>
</div>`;
}

/* Scrolling strip of areas. Doubled so the loop is seamless. */
export function marquee(items) {
  const row = items.map(([k, t]) => `<span class="mq-i">${icon(k)}${t}</span>`).join('');
  return `<div class="mq" aria-label="Areas we cover"><div class="mq-t"><div class="mq-r">${row}</div><div class="mq-r" aria-hidden="true">${row}</div></div></div>`;
}

/* How it works: three small animated product views. */
export const stepAsk = `<div class="mock play-on-view">
  <div class="mock-bar"><i></i><i></i><i></i></div>
  <div class="mock-body">
    <div class="mlabel">Your question</div>
    <div class="mfield type" data-type="Who will switch to the new migraine drug, and why?">Who will switch to the new migraine drug, and why?</div>
    <div class="mchips"><span>Neurologist</span><span>Migraine</span><span>This week</span></div>
    <div class="mbtn">Send request</div>
  </div></div>`;

export const stepScreen = `<div class="mock play-on-view">
  <div class="mock-bar"><i></i><i></i><i></i></div>
  <div class="mock-body">
    <div class="mlabel">Matched experts <small>examples</small></div>
    ${[['A', 'Headache neurologist'], ['B', 'Pain researcher'], ['C', 'Former pharma, launch']].map(([a, r], i) => `
    <div class="prof" style="--d:${i * 0.35}s"><span class="av">${a}</span><span class="pr">${r}</span><span class="ticks3"><b>ID</b><b>Lic</b><b>COI</b></span></div>`).join('')}
  </div></div>`;

export const stepCall = `<div class="mock dark play-on-view">
  <div class="mock-bar"><i></i><i></i><i></i><span class="rec prv">Private</span></div>
  <div class="mock-body">
    <div class="tiles"><div class="tile"><span class="av">You</span></div><div class="tile talk"><span class="av">N</span><div class="wave">${'<i></i>'.repeat(9)}</div></div></div>
    <div class="tx"><span style="--w:92%"></span><span style="--w:74%"></span><span style="--w:83%"></span></div>
  </div></div>`;

/* Trust: an ID card being scanned, with the six checks lighting up in turn. */
export function idScan(checks) {
  return `<div class="trustvis play-on-view">
  <div class="idcard" aria-hidden="true">
    <div class="idtop"><span>Photo ID</span><span class="idok">${icon('check')}</span></div>
    <div class="idbody"><div class="idph">${icon('people')}</div><div class="idl"><i style="width:80%"></i><i style="width:55%"></i><i style="width:68%"></i><i style="width:40%"></i></div></div>
    <div class="scan"></div>
  </div>
  <ol class="chk">${checks.map(([k, t], i) => `<li style="--d:${0.5 + i * 0.45}s"><span class="ci">${icon(k)}</span>${t}<span class="cok">${icon('check')}</span></li>`).join('')}</ol>
</div>`;
}

/* Ring chart: share of the fee that goes to the expert. Values are ranges from public sources. */
export function shareRing() {
  const C = 2 * Math.PI * 54, c2 = 2 * Math.PI * 38;
  return `<figure class="ring2 play-on-view" role="img" aria-label="Share of the fee paid to the expert: large networks 15 to 25 percent, Assaycall plan about 40 percent">
  <svg viewBox="0 0 140 140" aria-hidden="true">
    <circle cx="70" cy="70" r="54" class="trk"/><circle cx="70" cy="70" r="54" class="arc us" style="--len:${(C * 0.4).toFixed(1)};--c:${C.toFixed(1)}"/>
    <circle cx="70" cy="70" r="38" class="trk"/><circle cx="70" cy="70" r="38" class="arc them" style="--len:${(c2 * 0.2).toFixed(1)};--c:${c2.toFixed(1)}"/>
    <text x="70" y="68" text-anchor="middle" class="big">~40%</text><text x="70" y="86" text-anchor="middle" class="sm">to the expert</text>
  </svg>
  <figcaption><span class="lgi"><span class="lg us"></span>Assaycall plan: ~40%</span><span class="lgi"><span class="lg them"></span>Big networks: 15–25%</span></figcaption>
</figure>`;
}

/* Brain outline with firing points, for the "biotech first" tile. */
export const brainVis = `<svg class="brainvis" viewBox="0 0 200 150" aria-hidden="true">
  <path class="bo" d="M96 18c-14-10-38-6-44 10-16-2-30 12-26 28-14 8-14 30 2 38-4 18 12 32 30 28 6 14 26 18 38 8"/>
  <path class="bo" d="M104 18c14-10 38-6 44 10 16-2 30 12 26 28 14 8 14 30-2 38 4 18-12 32-30 28-6 14-26 18-38 8"/>
  <path class="bo" d="M100 20v112M58 52c14 4 22 14 24 28M142 52c-14 4-22 14-24 28M50 96c14-2 26 4 32 14M150 96c-14-2-26 4-32 14"/>
  ${[[64, 40], [140, 44], [44, 74], [156, 78], [80, 98], [122, 100], [70, 124], [132, 122], [100, 62]].map(([x, y], i) => `<circle class="fire" cx="${x}" cy="${y}" r="4" style="--d:${(i * 0.37).toFixed(2)}s"/>`).join('')}
</svg>`;

/* Small waveform for the private recording tile. */
export const waveVis = `<div class="wave big" aria-hidden="true">${'<i></i>'.repeat(18)}</div>`;

/* Receipt that prints line by line, for the "pay per call" tile. */
export const receiptVis = `<div class="receipt" aria-hidden="true"><div class="rc-h">Invoice · 1 call</div><div class="rc-l"><span>Expert call, 60 min</span><b>$600</b></div><div class="rc-l"><span>Prepaid credits</span><b>$0</b></div><div class="rc-l"><span>Yearly minimum</span><b>$0</b></div></div>`;

/* Horizontal timeline with a line that draws as you scroll. */
export function timeline(steps) {
  return `<ol class="tl play-on-view">${steps.map(([k, h, p], i) => `<li style="--d:${i * 0.18}s"><span class="tl-ic">${icon(k)}</span><b>${h}</b><span>${p}</span></li>`).join('')}</ol>`;
}

/* Icon tile grid with very short text. */
export const tiles = (rows, cls = 't3') => `<div class="tiles-g ${cls}">${rows.map(([k, h, p], i) => `<div class="tl2 rv" style="--d:${(i * 0.07).toFixed(2)}s"><span class="tl2-ic">${icon(k)}</span><b>${h}</b>${p ? `<span>${p}</span>` : ''}</div>`).join('')}</div>`;

/* Expert earnings: a rate that counts up, times the calls a month. */
export const earnVis = `<div class="earn play-on-view" aria-label="Example: at 350 dollars an hour, 4 calls a month comes to 1,400 dollars">
  <div class="earn-row"><span>Your rate</span><b><span class="count" data-to="350">350</span> $/h</b></div>
  <div class="earn-row"><span>Calls a month</span><b><span class="count" data-to="4">4</span></b></div>
  <div class="earn-bar"><i></i></div>
  <div class="earn-tot"><span>Example month</span><b>$<span class="count" data-to="1400" data-sep="1">1,400</span></b></div>
  <p>An example. You set your own rate and say yes only to calls you want.</p>
</div>`;
