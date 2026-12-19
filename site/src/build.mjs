// Builds the site into site/dist: node site/src/build.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { page, SITE, BRAND, FAVICON_SVG } from './layout.mjs'; import { PAGES } from './pages.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../dist');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const p of PAGES) fs.writeFileSync(path.join(out, p.file), page(p));
fs.writeFileSync(path.join(out, '404.html'), page({ file: '404.html', title: 'Page not found', desc: 'This page does not exist.', body: `<section class="hero"><div class="wrap narrow"><div class="eyebrow">404</div><h1>We couldn't find that page</h1><p class="lede">The link may be old or mistyped.</p><div class="ctas"><a class="btn" href="/">Go to the home page</a><a class="btn ghost" href="/contact">Contact us</a></div></div></section>` }));
fs.copyFileSync(path.join(here, 'styles.css'), path.join(out, 'styles.css'));
fs.copyFileSync(path.join(here, 'app.js'), path.join(out, 'app.js'));
{ // cache-bust assets by content hash
  const { createHash } = await import('node:crypto');
  const v = (f) => createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 10);
  const vs = v('styles.css'), va = v('app.js');
  for (const f of fs.readdirSync(out).filter((f) => f.endsWith('.html'))) {
    const fp = path.join(out, f);
    fs.writeFileSync(fp, fs.readFileSync(fp, 'utf8').replace('href="styles.css"', `href="styles.css?v=${vs}"`).replace('src="app.js"', `src="app.js?v=${va}"`));
  }
}
fs.writeFileSync(path.join(out, 'favicon.svg'), FAVICON_SVG);
fs.writeFileSync(path.join(out, 'site.webmanifest'), JSON.stringify({ name: BRAND, short_name: BRAND, start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#0b2545',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }));
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
const built = new Date().toISOString().slice(0, 10); // lastmod tells Google which pages are worth re-crawling
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `<url><loc>${SITE}${p.file === 'index.html' ? '/' : '/' + p.file.replace('.html', '')}</loc><lastmod>${built}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(fs.readdirSync(out).map((f) => f + ' ' + fs.statSync(path.join(out, f)).size).join('\n'));
