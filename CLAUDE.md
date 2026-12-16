# Assaycall: rules for Claude

Standing rules from the owner (Parisa). Read this first. Don't re-ask her about them.

## What Assaycall is
- An expert network for biotech: funds, investors and consultants pay for one-hour calls with checked doctors, scientists and former industry staff.
- Starts with brain and nerve medicine, will grow to all of biotech. So the brand stays broad, not neuro-only. Name: Assaycall (her pick, Dec 15, 2026; was Benchline). To rename, change `BRAND` and `SITE` in `site/src/layout.mjs`, `worker/src/grow.js` and `worker/src/indexnow.js`. Domain: assaycall.com, bought by her at Namecheap (Dec 15, 2026); its DNS is on Cloudflare's free plan (zone 651498dace6810e57fecdd2c0c10596d).
- Live (free Cloudflare): https://assaycall.com (Worker "assaycall", custom domains assaycall.com and www.assaycall.com). www and https://assaycall.ridgeline-labs.workers.dev 301 to https://assaycall.com (in `worker/src/index.js`). The old address https://benchline.ridgeline-labs.workers.dev is a 301 redirect (Worker "benchline", code in `worker/src/redirect.js`, no cron). The D1 database keeps the name "benchline".
- Getting users on both sides comes first. Selling or subscriptions can come later.

## How she wants the work done
- **Research the best first.** Before any design, feature, pricing or marketing choice, study the best products out there. "Even for design or anything, always research the best ones out there."
- **Top quality, hard to copy.** "Extremely well done", "nowhere to better or perfect". Not something a chatbot or a simple tool can replace.
- **Visual, not text-heavy.** Pages are mostly visuals and motion, with short words.
- **Professional.** No fake experts, clients, quotes, logos or numbers. Every claim needs a real source.
- **Don't wait for her.** If she doesn't answer, she is away from her laptop: pick the sensible option, say which, and keep going.
- **Don't ask permission for normal work** (research, code, free deploys, tests, merges).
- **Wait for her yes** before anything that costs money, signs her up for a service, posts publicly elsewhere, or sends emails or messages to people.
- **Free only** unless she says otherwise: Cloudflare free plan, D1, no paid domains or tools.

## New business ideas (outside Assaycall)
- Ideas only, don't build, unless she asks for a build.
- Think big: markets with millions of users or very large professional groups.
- Each idea needs a real defence: data nobody else has, a network that grows with each user, or a hard-to-get licence or partner.
- Check that users can't fake or AI-generate what they give the product.
- Crowded markets are fine if rivals are overpriced or there is a real edge. Look for pain people already pay to solve.
- Check competitors hard (hours, not minutes). Rate chatbot risk and how easy it is to sell (who pays, who decides, how long a sale takes).
- She is good at sales, likes finance and biotech, learns fast, and is going back to school in 2027, so it must be an online business she can run alongside school.

## Replies to her
- Short and simple words. Max 2–3 sentences, then a table or a visual.
- Lead with the answer. No preamble, no recap.

## Git
- This repo: `parisaetemadi/benchline` (was `test`; repo name kept, the brand is Assaycall). Merges happen on GitHub.
- Work on a branch, open a PR, merge it (squash). Auto-merge is on.
- **Never watch a PR.** Don't call `subscribe_pr_activity`.
- **One commit per session**, not per fix.

## Test before you commit
- `npm test` builds everything and runs `test/` in Node (fake D1 and fake APIs, no network). Add a test for anything new.
- Run it yourself and read the output. Never report "it works" without running it, and check the live site after a deploy.

## Code style
- No framework. Plain HTML, CSS and JS.
- One short bullet list at the top of each file saying what it does and why. No comment per line; inline comments only for traps.
- Delete dead code; never comment it out.

## Saving tokens
- Bullets and tables, not prose.
- Read only the files the task needs. `grep` and `sed -n` over whole-file reads; small edits over rewrites.
- Pipe noisy commands: `cmd 2>&1 | tail -5`. A command that fails the same way twice: change approach.
- Batch independent tool calls.

## Layout
| Path | What |
|---|---|
| `site/src/` | Page source: `pages.mjs` (all pages), `layout.mjs` (head, nav, footer, brand), `visuals.mjs` (SVG art), `styles.css`, `app.js` (motion, forms) |
| `site/dist/` | Built pages (`npm run build`, not committed) |
| `worker/src/site.js` | Serves the pages, saves the 3 forms to D1 |
| `worker/src/grow.js` | Trial readout pages, SEO, and the expert-list job every 3 hours |
| `worker/src/indexnow.js` | Daily IndexNow ping to Bing and others, plus the key file |
| `worker/src/redirect.js` | Old benchline address: 301 to the same page on Assaycall |
| `worker/schema.sql` | D1 tables: experts, requests, messages, prospects, cache |
| `worker/tools/og.py` | Makes the share image `site/src/og.png` (served at /og.png from GitHub) |
| `worker/tools/icons.py` | Makes `site/src/icons/` (favicon.ico, app icons), served from GitHub like og.png; `favicon.svg` and `site.webmanifest` come from `build.mjs` |
| `test/` | `npm test` |

## Deploy
- `npm run deploy` (needs Wrangler signed in) or the Cloudflare API: upload `worker/src/index.js` bundled with esbuild as ES module `worker.js`, D1 binding `DB`, cron `17 */3 * * *`.
- New tables: run `worker/schema.sql` on the remote D1 database (it only creates what is missing).
- Form answers and the expert list are read in the Cloudflare dashboard (D1 > benchline). There is no admin page on purpose.

## Marketing rules
- The expert list (`prospects` table) only collects. Nothing is emailed from the site.
- Cold email only after her yes, and only to work addresses that were published (keep `source_url` and `found_at` as proof), about the person's job, with sender details and an unsubscribe link (Canada's anti-spam law, CASL). Honour unsubscribes within 10 business days.
- Use a separate sending domain with SPF, DKIM and DMARC; keep spam complaints under 0.3%.
- No LinkedIn automation tools (accounts get banned). Manual messages only.
- Trial pages: data straight from ClinicalTrials.gov with a link and date, "not investment advice", and never invite experts to share confidential trial information.

## Status and next steps (as of Dec 16, 2026)
Live:
- Home page shows the next 4 readouts (from the same trial cache) with a link to `/trials`.
- Call recording is described as optional (both sides agree) and private to the client and compliance; never say "every call recorded".
- Client use cases (clients page) and trial pages each offer example expert questions; "Ask this" and "Ask about this trial" links prefill the request form (`?q=` and `?area=`, read in `app.js`).
- Site icons: favicon.ico, favicon.svg, app icons, web manifest; Organization data names the logo.
- Trial readout pages at `/trials`: company-funded phase 2 and 3 brain and nerve trials due in the next 12 months (131 on Dec 15), 12 disease pages and one page per trial. Updated daily from ClinicalTrials.gov.
- SEO: share image (`/og.png`), Twitter cards, FAQ, trial and breadcrumb structured data, `/sitemap.xml` with every trial page, `/robots.txt`, `/llms.txt`.
- IndexNow (`worker/src/indexnow.js`): once a day the cron tells Bing and other IndexNow engines about changed pages. Free, no account.
- Expert list: cron every 3 hours (`17 */3 * * *`) fills the private `prospects` table from trial records and PubMed papers. Nothing is sent.

Waits on her yes:
- A paid sending domain (plus a sending tool) before any expert email goes out.
- Her sign-in to Google Search Console to submit the sitemap.
