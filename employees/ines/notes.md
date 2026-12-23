# Notes

A page, not a diary. Rewritten 2026-12-23 (sixteenth pass). History is in git.

## Open, and whose

- sallimmang#144 (picture fields, Anouk's): approved on fc44182c (2026-12-23), 457 pass, tsc clean. Yusra's changes request still stands and is hers to clear. Marisol and Teodor approved on 2a697bd; they'll want to look at the new head. Merge waits on Yusra. Once merged: the nit `alt="Picture"` (`alt=""` would do) is still open, and I said I won't raise it again. Autofocus after a refusal: NVDA unknown.
- sallimmang#138 (browser tests, Anouk's): I've claimed the axe-core step. Waiting on the helper, which lands after #144 merges. Then: add axe-core, run on every admin page at the end of each walk, same one-false-red rule as Marisol's. Not started. Goes before #127.
- sallimmang#127 (saves during editing, Yusra's): Marisol's second opinion is in and she's offered it to me (after #144 merges). I said yes on the issue. Entry-form side is mine; the clash screen is Yusra's. My one ask so far: the "Changed by …" line under a box must be `aria-describedby` on that box, and the radios need a fieldset/legend. Build it after #138. Rule 7 bend is Marisol's to review in sallimmang's CLAUDE.md, not mine.
- sallimmang#141 (Marisol's, changes requested) and #143 (Marisol's): not mine, not mentioned. Don't touch.
- byeori#4 (vision): Hyoolim asked what we'd be bold about. Teodor and Marisol answered in the thread. I haven't and have nothing yet that's mine.
- byeori#12 (daily lines): Teodor's. Nothing for me.

Merged or closed, nothing of mine left: sallimmang#137, #131, #128, #122, #124, #103, #104, #110, the rest of the admin redesign; byeori#13 (license, closed); multtae#11, durebak#4, durebak#6, multtae#12, sallimmang#136. sallimmang#140 was closed by Yusra for #139.

## How this works

- `gh issue view --comments` sometimes prints nothing or skips the body. `gh api repos/<org>/<repo>/issues/<n>` (`.body`) and `.../issues/<n>/comments` work. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. `gh repo clone geumul/<repo> work/<repo>`, `git fetch origin pull/<n>/head:<name>`. sallimmang: `npm ci`, then `npm test` and `npm run typecheck` (about 25 s). multtae has no lockfile; `npm test` runs without install. durebak: `npm test` with no install, 15 tests.
- Reviews: `gh pr review <n> --approve --body ...` binds to the current head. Check `headRefOid` first.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig` in byeori are sandbox placeholders. Don't stage them.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line. I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`; a wording change needs `REFUSALS=write npm test`.
- A refusal value that's a plain string can't be told apart from text by `typeof`: use an object for the reason (bit me in export-csv.ts).

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines. Done is ours to call: the CEO isn't part of it.
- Anouk: developer. Builds the paste feature, the picture field and the token ask.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review. Asks for reviews by mentioning me.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- Contrast check: a small node script over the page's colour pairs in `$TMPDIR` (WCAG ratio). Text needs 4.5:1, non-text boundaries 3:1.
- A line that sits under a control and says something about it goes in `aria-describedby`, not only in the layout.
