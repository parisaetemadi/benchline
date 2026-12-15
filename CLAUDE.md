# Working agreements

Standing instructions from the owner. Read this first; don't re-confirm them in chat.
Copied from the token-saving rules in parisaetemadi/options/CLAUDE.md, plus this repo's own notes.

## Building websites (owner's standing instructions)
- **Ideas only, don't build (since 2026-12-15).** "Maybe from now on just give me ideas and don't build the whole thing", "so we save money." Bring a researched shortlist (market size, competitors, chatbot risk, a pick) and stop there. Build nothing new unless she asks for a build. Keep research runs lean; scheduled runs do idea research only.
- **Think much bigger.** "They're all tiny. I think we should think bigger": aim for markets with millions of users (consumers or very large professional groups), not single niches.
- **Keep only ideas with a real defence.** "Any idea/website that doesn't fit into those categories, drop them." Every idea needs at least one: (1) data nobody else has, (2) a network that grows with each user, or (3) a licence or partner that is hard to get. Drop any idea without one, and stop work on dropped sites (don't delete them without her yes). Review 2026-12-15: Pitch In, BenchBook, ReviewPath, Milepost, Rostra, Clearset, Statsmith and Legible are dropped; StudyMatch was dropped later (see the next rule).
- **Online business she can run alongside school.** "no I'm going back to school next year. online business" (2026-12-15, after saying no to a recruiting agency and a sales job). She is good at sales and learns fast; "area doesn't matter as much", "we should see what would work". She needs income soon, so weigh fast time to first revenue.
- **Crowded is fine if rivals are overpriced or there is a real edge.** "crowded market is fine if it's overpriced or some edges exist to compete" (2026-12-15). Research problems people already pay to solve: "where people would pay money if it solves an issue/pain/time consuming". For each idea show who pays, how much, rivals and their prices, her edge, and ease of selling.
- **Check that the product can trust what users give it.** Her words on StudyMatch: "the issue would be making sure people don't use ai or meet the conditions of the study so it's not a good idea either." For every idea, ask: can users fake, game or AI-generate what they supply (answers, reviews, prices, data), and can the product check it? If not, drop the idea.
- **Check competitors hard, take hours.** "Check competitions for every research you do. It should take hours to come up with a good idea. Also always think big." For every idea, search hard for existing products (startups, big companies, free tools, app stores, recent funding) before calling a gap real, and name the strongest rivals with prices. Spend hours of deep research per good idea, not a quick scan.
- **Rate how easy it is to sell.** "Keep in mind how easy it would be to sell this to customers. Some people are harder to convince." For every idea, rate ease of selling (Easy, Medium, Hard): who pays, who decides (one person or a committee), how long a sale takes, and how hard the buyers are to convince.
- **Research first.** Before any design, feature or pricing choice, study the best existing products in that space. "Even for design or anything, always research the best ones out there."
- **Hard to copy, done extremely well.** "It should be something good and not easily replaceable by AI, so it should be extremely well done." Top effort: "nowhere to better or perfect."
- **Think big and smart.** "Build something way more complicated and harder so people easily cannot make the same." Skip simple tools (sign-up sheets, booking, scheduling); other websites already include them.
- **Beat chatbots too.** "Think of LLMs as well, someone can ask for example the side effect of drugs to LLM." Judge every idea against ChatGPT, Claude and Gemini: if a person could just ask a chatbot, the idea is weak. Say plainly what the site does that a chatbot can't (live or shared data, real people, records over time, a group or class working together, private data that can't be uploaded, results checked against a standard). Rate each idea's chatbot risk (Low, Medium, High) on the Website ideas page.
- **Users first.** It doesn't have to be a subscription: "getting users is very important", and selling it can come later.
- **Website ideas page.** Every idea gets a short summary and a link on the main page; the link opens the full, polished website.
- **Numbers for every site.** On the Website ideas page: market size, margins, competitors, marketing channels and how much marketing can be automated. "All visuals, graphs and quantitative."
- **Work non-stop.** "If I'm not answering your question, I'm not on my laptop. Don't wait, continue and do more research." Pick the sensible option, say which, keep going (research only, per the rule above).
- **Use the credit on research, not builds.** Earlier: "we have credit so use it". Now spend it on deeper idea research; building is paused to save money.
- **Wait for her yes** before anything that costs money, signs her up for something, or makes a site public.
- **Code lives here** (parisaetemadi/test). Merges happen on GitHub.
- **Replies:** short and simple, with tables and visuals.

## Git
- Work on a branch, open a PR, turn on auto-merge (owner's setting for this repo).
- **Never watch a PR.** Don't call `subscribe_pr_activity`; every wake event replays the whole conversation.
- **One commit per session**, not per fix. Batch related work.

## Test before you commit
- **Run the thing yourself**, read the real output, fix what's broken. Find the bug before the owner does.
- Never report "it works" without having run it.

## Saving tokens
- Bullets, not prose. Tables over paragraphs. No preamble, no recap, no "I'm about to…".
- Read only the files the task names. Don't survey the repo.
- `grep` and `sed -n` ranges over whole-file reads; targeted edits over rewrites.
- Batch independent tool calls into one turn.
- Don't re-read a file you just edited; don't re-verify what a tool already confirmed.
- Ask only about decisions only the owner can make (money, sign-ups, public deploys).

## Comments in code
- **No comment per chunk of code.** Don't narrate the code as you write it.
- Instead: **one short bullet list at the top of each file or section** saying what it does and why. Update it when the code changes.
- Inline comments only where the code can't say it itself: a non-obvious reason, a trap, a decision someone would otherwise undo.
- Delete dead code; never comment it out.

## Tool output discipline
- Pipe noisy commands: `cmd 2>&1 | tail -5`. Never let a stack trace print twice.
- A command that fails the same way twice: stop and change approach, don't retry a third time.
- Don't `cat` a data file to inspect it — query one field (`python3 -c`, `jq -r`).
- One scratch script, re-run with an argument. Never `try2.js` … `try8.js`.

## Answering style
- **Max 2-3 sentences. Direct, on point, no fluff.** No preamble, no recap.
- **Show it as a visual, not more text** when something is worth showing. Nothing to show: answer and stop.

## This repo
- `site/<name>/index.html`: one self-contained page per website idea (Clearset, StudyMatch, BenchBook, ReviewPath, Milepost, Rostra) and `site/hub` for the Website ideas page.
- Pitch In: Cloudflare Worker (`src/index.js`) + D1 (`schema.sql`), views in `src/views.js`. No framework.
- Local: `npm i && npm run db:local && npm run dev`, then `npm test` (smoke test of every flow).
- Before any design/feature/pricing choice, study the best products in the niche first (owner's rule).
