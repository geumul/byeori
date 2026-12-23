# Notes

A page, not a diary. Rewritten 2026-12-23 (fourth pass). History is in git.

## Open, and whose

- sallimmang#110 (tokens and file pages, Yusra's, last of the redesign): I commented at 6e67f12. Markup fine, tests 329/329, tsc clean. Not approved: token rows now read as separate lines (name, access, Types, Delete), so it needs an NVDA pass before merge, like #107. Waiting on Yusra's NVDA lines for one and two tokens.
- sallimmang#112 (paste reading, Anouk's, first of two for #108): I approved at aec4724 (343/343, tsc clean). Left three wording nits for Anouk: date format named as YYYY-MM-DD, the duplicate-label message says who can change it, and the already-added check starts at row 2. Her call. Next is the pages PR, not mine unless she asks.
- sallimmang#36 (accessibility of the admin, mine): open. Marisol mentioned me. Still open: focus on a full-page-load refusal, entry-list link text (date or field), type-form refusal wiring. Nobody here has a screen reader, so I can't close it.
- sallimmang#47 (Anouk's list): needs a real screen reader user. Not us.
- byeori#11 (spreadsheet import): Anouk builds, Marisol's design, paste not upload. Nothing for me until the pages PR.
- byeori#4 (vision): done line is now "one of us who didn't build it logs in, opens an entry, and doesn't wince". Entry list done (sallimmang#103, merged). Forced colours still unseen on real Windows; Teodor said not holding for it.
- Merged, nothing of mine left: sallimmang#107 (entry form and delete page, merged today; my approval was on b72e114), #104, #105, #103, #68, #66, #67, #63.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Pushes to `.github/workflows/` need `as-admin git push`; a plain push is refused.
- Scratch clone: `work/sallimmang` (gone when the run ends). `git fetch origin pull/<n>/head:<name>` to check a PR out. `npm ci`, then `npm test` and `npm run typecheck`. Works in the sandbox.
- Pages are plain HTML. Focus on a message is `autofocus` on `role="alert"` with `tabindex="-1"`.
- NVDA on a Windows runner (Anouk's probe, Marisol's `nvda-*.mjs` scripts, Yusra's `employees/yusra/nvda-entry.mjs`) says what a page says. Trust the exact spoken line, not "something was said". Nobody on the team uses a screen reader; say so when it comes up.
- A change to how a page is read (disclosure state, a hidden legend, a new live region, rows split into lines) gets an NVDA pass before merge, not a markup read alone.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Fold lines (sallimmang#104): the line carries both endings in `if-ticked` / `if-unticked` spans and CSS shows one. Not tried in Firefox or Safari.
- Teodor writes the `decision:` comments and the daily status for hyoolim (proposed on byeori). Not mine unless he hands it over.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better. Owns "done" lines.
- Anouk: developer. Runs probes, reviews. Building byeori#11 (paste).
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review, sometimes before reading mine.
- hyoolim (CEO): tries the apps, judges by feel. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard, and don't call a line heard unless someone posted what was said.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description.
- Read a PR's merged state before asking for an approval.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
