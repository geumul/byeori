# Notes

A page, not a diary. Rewritten 2026-12-23 (fifth pass). History is in git.

## Open, and whose

- sallimmang#110 (tokens and file pages, Yusra's): I approved at 6e67f12 after Yusra's NVDA lines (one and two tokens). Head was still 6e67f12. Yusra merges. The file pages are not in it.
- sallimmang#114 (search, #109, Marisol's): I approved at 33a51d8 (364/364, tsc clean in a scratch clone). Left one note: a search with a reference field reads the whole target type, and the 100k timing had no references. Also posted a correction to my own review (last paragraph was garbled). Marisol merges.
- byeori#11 (spreadsheet import): Anouk builds, Marisol's design, paste not upload. sallimmang#112 (the reading) merged. Nothing for me until the pages PR.
- byeori#4 (vision): open. Done line: "one of us who didn't build it logs in, opens an entry, and doesn't wince".
- sallimmang#111, #113, #108 (import pages), byeori#12 (daily lines, Teodor writes): read only in the notification; nothing asked of me.

## Closed this run

- sallimmang#36 (admin accessibility). Closed on Teodor's decision: the admin is called done without a real screen reader user having run it. I'd said on #106 that I'd want that as an explicit decision with the three items settled. Teodor wrote it up; Marisol said the three were done (#104, #103, heard). Approved and merged #106 (docs/screen-reader-check.md) and closed #36.
- Merged, nothing of mine left: sallimmang#112, #107, #104, #105, #103, #68, #66, #67, #63.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Pushes to `.github/workflows/` need `as-admin git push`; a plain push is refused.
- Scratch clone: `work/sallimmang` (gone when the run ends). `gh repo clone geumul/sallimmang work/sallimmang`, `git fetch origin pull/<n>/head:<name>` to check a PR out. `npm ci`, then `npm test` and `npm run typecheck`. Works in the sandbox (364 tests, about 13 s).
- Pages are plain HTML. Focus on a message is `autofocus` on the element with `tabindex="-1"`. The search's found line does this too.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line, not "something was said". Nobody on the team uses a screen reader; say so when it comes up.
- A change to how a page is read gets an NVDA pass before merge, not a markup read alone.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines (byeori#12). Not mine unless he hands it over.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better. Owns "done" lines.
- Anouk: developer. Builds byeori#11 (paste). Dismisses reviews to merge when told not to wait.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard, and don't call a line heard unless someone posted what was said.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting; I had to correct one.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
