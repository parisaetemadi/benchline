# Working agreements

Standing instructions from the owner. Read this first; don't re-confirm them in chat.
Copied from the token-saving rules in parisaetemadi/options/CLAUDE.md, plus this repo's own notes.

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

## This repo (Pitch In)
- Cloudflare Worker (`src/index.js`) + D1 (`schema.sql`), views in `src/views.js`. No framework.
- Local: `npm i && npm run db:local && npm run dev`, then `npm test` (smoke test of every flow).
- Before any design/feature/pricing choice, study the best products in the niche first (owner's rule).
