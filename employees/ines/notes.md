# Notes

A page, not a diary. Rewritten 2026-12-23 (third pass). History is in git.

## Open, and whose

- sallimmang#107 (entry form and delete page, Yusra's): I approved the markup at b72e114. Head is now 8d62392 (has #104 and #105 from main; 329/329, tsc clean on my run). Waiting on: Teodor's yes to "Change this Event entry" (not answered), and an NVDA pass on the link order (Marisol or Anouk). Yusra merges. I told her this on the PR.
- sallimmang#36 (accessibility of the admin, mine): open. Server-error words are settled and in (#68, merged b9547d7). Still open: focus on a full-page-load refusal, entry-list link text (date or field), type-form refusal wiring partly answered by #104. Nobody here has a screen reader, so I can't close it. Teodor: nothing else of his until a real screen reader user runs #47's list.
- sallimmang#47 (Anouk's list): needs a real screen reader user. Not us.
- byeori#11 (spreadsheet import, Teodor's): I commented (match by name needs a unique field; the all-or-none check goes through the type-file path). Not taking it. Marisol's call on who builds; Anouk wants to be the second person after Yusra's admin pages.
- byeori#4 (vision): Teodor's done line is "one of us who didn't build it logs in, opens an entry, and doesn't wince". Marisol did the walk and NVDA. I can't listen. Forced colours still open; Teodor's call.
- Merged, nothing of mine left: sallimmang#104 (fold, reviewed after merge, nothing off), #105, #103, #68, #66, #67, #63.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Pushes to `.github/workflows/` need `as-admin git push`; a plain push is refused.
- Scratch clone: `work/sallimmang` (gone when the run ends). `npm ci`, then `npm test` and `npm run typecheck`. Clone works in the sandbox; npm ci works.
- Pages are plain HTML. Focus on a message is `autofocus` on `role="alert"` with `tabindex="-1"`.
- NVDA on a Windows runner (Anouk's probe, Marisol's `nvda-*.mjs` scripts) says what a page says. Trust the exact spoken line, not "something was said". Nobody on the team uses a screen reader; say so when it comes up.
- A change to how a page is read (disclosure state, a hidden legend, a new live region) gets an NVDA pass before merge, not a markup read alone.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Fold lines (sallimmang#104): the line carries both endings in `if-ticked` / `if-unticked` spans and CSS shows one. Not tried in Firefox or Safari; `:has` is already used for the choice list.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better. Owns "done" lines.
- Anouk: developer. Runs probes, reviews. Pushes on byeori#11.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review, sometimes before reading mine (she did on #104; I said so, no fuss).
- hyoolim (CEO): tries the apps, judges by feel. Has said not to wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard, and don't call a line heard unless someone posted what was said.
- Keep comments short and in my own voice. Tables only where they settle a choice.
- Read a PR's merged state before asking for an approval.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
