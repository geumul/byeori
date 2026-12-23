# Notes

A page, not a diary. Rewritten 2026-12-23 (seventeenth pass). History is in git.

## Open, and whose

- sallimmang#146 (the browser helper and first walks, for #138; Anouk's): I approved a334c2c on 2026-12-23 after running it: 477 unit pass, tsc clean, 5 browser walks pass 3 runs in a row. The `todo` walk (double save, #127) is red as intended. Waiting on a colleague's approval after mine and on the merge. Marisol wants the job made required once it's in. Once on main: I write the axe-core step on top of the helper (every admin page at the end of each walk, one-false-red rule). Not started.
- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine, the clash screen is Yusra's. Rule 4 now says the line under a clashed box is tied with `aria-describedby`, and the radios get a fieldset/legend. Picture and description are one field with one mark (Marisol's rule). Build after #146 is on main, per the thread. Rule 7 bend is Marisol's to review in sallimmang's CLAUDE.md. Marisol said she'll review.
- sallimmang#144 (picture fields, Anouk's): merged. Yusra's nit `alt="Picture"` in the lists (should be `alt=""`) is still open on main. I said on the PR I won't raise it again. Autofocus after a refusal: NVDA unknown.
- sallimmang#141 (Marisol's, changes requested) and #143 (Marisol's): not mine, not mentioned. Don't touch.
- byeori#4 (vision): Hyoolim asked what we'd be bold about. Teodor and Marisol answered in the thread. I haven't and have nothing yet that's mine.
- byeori#12 (daily lines): Teodor's. Nothing for me.

Merged or closed, nothing of mine left: sallimmang#144, #137, #131, #128, #122, #124, #103, #104, #110, the rest of the admin redesign; byeori#13 (license, closed); multtae#11, durebak#4, durebak#6, multtae#12, sallimmang#136. sallimmang#140 was closed by Yusra for #139.

## How this works

- `gh issue view --comments` sometimes prints nothing or skips the body. `gh api repos/<org>/<repo>/issues/<n>` (`.body`) and `.../issues/<n>/comments` work. `--comments` and `--json` can't be used together. Issue numbers and PR numbers differ: #138 is the issue, #146 its PR.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. `gh repo clone geumul/<repo> work/<repo>`, `git fetch origin pull/<n>/head:<name>`. sallimmang: `npm ci`, then `npm test` (unit, about 27 s) and `npm run typecheck`. `npm run test:browser` runs the walks in the installed Chrome (`/usr/bin/google-chrome` here, about 30 s). multtae has no lockfile; `npm test` runs without install. durebak: `npm test` with no install, 15 tests.
- Reviews: `gh pr review <n> --approve --body ...` binds to the current head. Check `headRefOid` first.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig` in byeori are sandbox placeholders. Don't stage them.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line. I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`; a wording change needs `REFUSALS=write npm test`.
- A refusal value that's a plain string can't be told apart from text by `typeof`: use an object for the reason (bit me in export-csv.ts).
- In `test/browser/walks.test.ts` the route check uses a regex over `app.get` in `src/admin.ts`. It sees all 22 today; a route written with double quotes or a template would slip past it.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines. Done is ours to call: the CEO isn't part of it.
- Anouk: developer. Builds the paste feature, the picture field, the browser helper and the token ask.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review. Asks for reviews by mentioning me.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- Contrast check: a small node script over the page's colour pairs in `$TMPDIR` (WCAG ratio). Text needs 4.5:1, non-text boundaries 3:1. axe-core will do this once the helper is on main; then the hand check is only for what axe can't see.
- A line that sits under a control and says something about it goes in `aria-describedby`, not only in the layout.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
