# Pitch In: product plan (v1)

**One line:** sign-up sheets for volunteers, potlucks, schools and teams that are fast, pretty and never show ads.

## Why this niche
| Niche | Competitor prices | Weakness | AI-replaceable? | Verdict |
|---|---|---|---|---|
| **Group sign-up sheets** | SignUpGenius $11.99–$59.99/mo; SignUp.com $8.34–$41.66/mo | Ads on free tiers, dated design, slow/glitchy, waitlist only on top tier | **Low**: shared live state many people touch, reminders, network effect | **Pick** |
| Music/tutor studio software | My Music Staff $16.95/mo; TutorBird | Well reviewed (support 4.8/5) | Low: payments, calendars | Skip |
| Systematic review screening | Covidence $339 per review/yr; Rayyan $4.99–$8.33/seat/mo | Crowded with AI tools, institutions buy | **High**: AI screens papers | Skip |
| Shift scheduling | When I Work $2.50–$5/user/mo; Homebase free | Crowded, strong free tiers | Low | Skip |
| Grad application tracker | Free apps and templates | Students won't pay | **High**: a chatbot + Notion does it | Skip |

Sources: Capterra pricing pages (SignUpGenius, SignUp.com, My Music Staff, When I Work), Trustpilot SignUpGenius (4.4, complaints: pop-ups, glitches, app), covidence.org/pricing, paperguide.ai Covidence vs Rayyan.

## How we win
- **No ads, ever**, on free too (the #1 complaint about SignUpGenius and SignUp.com).
- **No accounts** to create or sign up; secret manage link + personal edit link.
- **Waitlist with auto-promote** on every plan (SignUpGenius keeps it for its top plan).
- **Best-in-class look**: event-page style borrowed from Luma/Partiful; fast on phones; light/dark.
- **Cheaper**: Pro $5/mo vs $11.99+.

## v1 features (built)
- Create sheet: title, details, place, color, slots with time + capacity.
- Public page: progress bars, first names, one-tap sign-up dialog.
- Waitlist and auto-promote when someone cancels or is removed.
- Personal link to cancel; .ics calendar per slot or whole sheet.
- Organizer page: totals, names + emails, remove person, close/reopen, CSV export.
- Free cap: 50 sign-ups per sheet.

## Next
1. Email reminders + "you moved off the waitlist" emails (needs an email sender).
2. Stripe subscriptions for Pro ($5/mo, $40/yr) and Team ($12/mo).
3. Organizer accounts (magic link) to list all their sheets; templates; duplicate a sheet.
4. Swaps, recurring sheets, volunteer hours report, custom logo.

## Pricing
| Plan | Price | Includes |
|---|---|---|
| Free | $0 | 3 sheets, 50 sign-ups each, waitlists, calendar, no ads |
| Pro | $5/mo or $40/yr | Unlimited, email reminders, branding, CSV |
| Team | $12/mo | Pro + 5 organizers, shared contacts, hours report |

## Clickable previews
- `site/hub`: main page listing every idea. `site/pitchin`, `site/studymatch`: single-file clickable websites (data saved in the browser).
- `site/benchbook`: booking and billing for shared lab instruments. Beats iLab (Capterra 3.3/5, ease of use 2.7, quote only) and Calira (quote only, no free plan) on self-serve price and ease. Pricing: Lab $0 (5 instruments), Core $49/mo, Institute $299/mo, no per-user fees.
