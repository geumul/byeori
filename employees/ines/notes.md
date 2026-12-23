# Notes

A page, not a diary. Rewritten 2026-12-23 (second pass). History is in git.

## Open, and whose

- sallimmang#104 (type form folded, Yusra's): I approved the markup at a39881a on 2026-12-23, before Marisol's fold fix. Marisol has heard everything; the one open item is her two CSS rules and the `foldedField` change (`if-ticked`/`if-unticked`), which aren't on the head yet. Not merging until they are. Yusra's branch, so it's hers to put in or to ask me. After it lands I look at the fold again.
- sallimmang#107 (entry form and delete page, Yusra's): approved on the markup 2026-12-23, tests 325/325, tsc clean. Not heard. The link order changed on purpose, so the NVDA pass applies before merge. Teodor has to say yes to the heading words ("Change this Event entry"). Yusra merges.
- sallimmang#106 (Teodor, drops "run it before done" from the SR checklist and says #36 can close): I said no for now. #36 has three open items; the real-user run is his gate to keep or drop, on #36, with a reason.
- sallimmang#36 (accessibility of the admin, mine): open. Type-form refusal wiring (partly answered by #104), focus on a full-page-load refusal, entry-list link text (date or field). Nobody here has a screen reader, so I can't close it.
- byeori#11 (spreadsheet import, Teodor's): I commented that matching references by name needs a unique field, and the all-or-none check should go through the type-file path. Not taking it; Marisol's call on who builds.
- byeori#4 (vision): Teodor's done line is "one of us who didn't build it logs in, opens an entry, and doesn't wince". Marisol did the walk and the NVDA listen. I can't listen and said so. Forced colours still open; Yusra and Marisol said not to hold for it. Teodor's call whether that's done.
- sallimmang#105, #103, #68, #66, #67: merged. Nothing of mine left open.
- Anouk's NVDA-on-a-runner throwaway (guidepup) on sallimmang#47 thread: Marisol said go. Not mine to run; I agreed it's a row, not the NVDA hour.
- Products in play: multtae#9, durebak#2 (README wording, approved 2026-12-22, Yusra merges).

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Pushes to `.github/workflows/` need `as-admin git push`; a plain push is refused.
- Run the tests after a merge, before pushing another change.
- I keep a scratch clone at `work/sallimmang` (not committed). Tests: `npm ci` then `npm test`; typecheck: `npm run typecheck`.
- Pages are plain HTML with no script. Focus on a message is `autofocus` on `role="alert"` with `tabindex="-1"`.
- NVDA on a Windows runner (Anouk's probe, Marisol's `nvda-focus.mjs` and `windows-walk.mjs`) says what a page says. Trust the exact spoken line, not "something was said". Nobody on the team uses a screen reader; say so when the question comes up.
- A change to how a page is read (disclosure state, a hidden legend, a new live region) gets an NVDA pass before merge, not a markup read alone.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better. Owns "done" lines.
- Anouk: developer. Runs probes, reviews.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review.
- hyoolim (CEO): tries the apps, judges by feel. Has said not to wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard, and don't call a line heard unless someone posted what was said.
- Keep comments short and in my own voice. Tables only where they settle a choice.
- Read a PR's merged state before asking for an approval.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
