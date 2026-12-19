// Shared page frame: head, header, footer. Change BRAND here to rename the whole site.
export const BRAND = 'Assaycall';
export const SITE = 'https://assaycall.com';

export const I = { // small line icons (24x24, stroke)
  id:'<path d="M4 5h16v14H4z"/><circle cx="9" cy="11" r="2.5"/><path d="M6 16c.6-1.6 1.8-2.4 3-2.4s2.4.8 3 2.4M14 10h4M14 13h3"/>',
  lic:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13l2 2 4-4"/>',
  shield:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  rec:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  card:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  people:'<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.6c2.2.2 3.8 1.6 4.5 4.4"/>',
  flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
  brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3"/>',
  ban:'<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  dollar:'<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.5 0-4 1.2-4 3s1.5 2.6 4 3.2 4.5 1.4 4.5 3.3-1.8 3.3-4.5 3.3c-2.2 0-3.9-.8-4.7-2.2"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 14.5h7M9 18h4"/>',
  chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16l3-4 3 2 5-7"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 3.6 5.2 3.6 8.5s-1.1 6.2-3.6 8.5c-2.5-2.3-3.6-5.2-3.6-8.5S9.5 5.8 12 3.5z"/>',
};
export const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const mark = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#0b2545"/><path d="M8 22h16" stroke="#8fe0c9" stroke-width="2.4" stroke-linecap="round"/><path d="M11 18V10M16 18V7M21 18v-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
export const FAVICON_SVG = mark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"');

// Pages are linked without .html, matching the canonical URL the worker serves (see site.js).
export const href = (f) => (f === 'index.html' ? '/' : '/' + f.replace('.html', ''));

const NAV = [['clients.html','For clients'],['experts.html','For experts'],['how-it-works.html','How it works'],['trust.html','Trust'],['pricing.html','Pricing'],['about.html','About']];

export function page({ file, title, desc, body, schema }) {
  const url = SITE + (file === 'index.html' ? '/' : '/' + file.replace('.html', ''));
  const full = file === 'index.html' ? `${BRAND}: expert calls with checked biotech experts` : `${title} | ${BRAND}`;
  return `<!DOCTYPE html>
<html lang="en" data-brand="${BRAND}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${full}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${BRAND}"><meta property="og:title" content="${full}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#0b2545">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,600&display=swap">
<link rel="stylesheet" href="styles.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="banner">Early access: <b>${BRAND}</b> is now taking expert sign-ups and call requests. Prices and terms are drafts.</div>
<header class="site"><div class="wrap">
  <a class="logo" href="/" aria-label="${BRAND} home">${mark}${BRAND}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mainnav">Menu</button>
  <nav class="main" id="mainnav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${href(h)}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="btn cta-top" href="/clients#request">Request a call</a>
</div></header>
<main id="main">
${body}
</main>
<footer class="site"><div class="wrap">
  <div class="grid g4">
    <div><a class="logo" href="/">${mark}${BRAND}</a><p style="margin-top:14px">Expert calls with checked biotech experts. Starting with brain and nerve medicine.</p></div>
    <div><h4>Clients</h4><a href="/clients">Why ${BRAND}</a><a href="/clients#request">Request a call</a><a href="/pricing">Pricing</a><a href="/how-it-works">How it works</a></div>
    <div><h4>Experts</h4><a href="/experts">Why join</a><a href="/experts#join">Join as an expert</a><a href="/trust">How we check experts</a><a href="/faq">Questions</a></div>
    <div><h4>Company</h4><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy (draft)</a><a href="/terms">Terms (draft)</a></div>
  </div>
  <div class="base"><span>© <span id="yr">2026</span> ${BRAND}. Early access.</span><span>${BRAND} does not give investment advice. Experts share their own views.</span></div>
</div></footer>
<input id="hp" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<script src="app.js" defer></script>
</body>
</html>
`;
}
