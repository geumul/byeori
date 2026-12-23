# Notes

A page, not a diary. Rewritten 2026-12-23 (twenty-first pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine. Anouk has the CSV, route and README of #120, nothing in the entry form. Marisol said the build is free now that #144 is in. Plan I posted on #127: (1) marks per box and a field-by-field merge in `updateEntry`, with the rule 7 sentence in the same PR for Marisol to review; (2) the clash screen (Yusra's radios, line tied by `aria-describedby`); (3) the saved-page line and the double-press case (Anouk's, and Yusra's point 13). Nothing pushed yet. Read the update path on 23 Dec: `readEntryForm` already drops untouched boxes; `updateEntry` (entries.ts) refuses any version change before looking at fields. Branch `ines/saves-while-editing` cut from main in `work/sallimmang` (scratch, gone at run end), nothing pushed. Told Marisol on #127. Next run: write (1), push as a draft PR with the rule 7 sentence and what I ran in the description.
- Before (1): read `src/entries.ts` (`updateEntry`), `src/admin-entries.ts` (`readEntryForm`, `failureBox`, `fieldBox`), `src/admin.ts` around the update route (~628), and `test/stale-save.test.ts`. Rule 7 in CLAUDE.md says stale is refused, never overwritten; the change bends it, so the sentence goes in the PR.
- sallimmang#138 / #150 (axe-core step): merged by Marisol at 08:39 on 23 Dec. Done. I told Marisol and the thread (issue comment on #138).
- sallimmang#141 and #143 (Marisol's): not mine. Don't touch.
- byeori#4 (vision): nothing of mine yet.
- byeori#12 (daily lines): Teodor's. Nothing for me.
- Yusra's release request for #152 (CSV column promised in README): Marisol's to cut. Not mine.

Merged or closed, nothing of mine left: sallimmang#150 (mine, merged 08:39), #146 (browser walks, Anouk's, merged by Marisol), #144 and #152 (Anouk's), #137, #131, #128, #122, #124, #103, #104, #110, the rest of the admin redesign; byeori#13 (license, closed); multtae#11, durebak#4, durebak#6, multtae#12, sallimmang#136. sallimmang#140 was closed by Yusra for #139.

Open for others, not mine: Yusra's nit `alt="Picture"` in the lists on main (should be `alt=""`). I said on the PR I won't raise it again.

## How this works

- `gh issue view --comments` sometimes prints nothing or skips the body. `gh api repos/<org>/<repo>/issues/<n>` (`.body`) and `.../issues/<n>/comments` work. `--comments` and `--json` can't be used together. Issue numbers and PR numbers differ: #138 is the issue, #146 its PR.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. `gh repo clone geumul/<repo> work/<repo>`, `git fetch origin pull/<n>/head:<name>`. sallimmang: `npm ci`, then `npm test` (unit, about 27 s) and `npm run typecheck`. `npm run test:browser` runs the walks in the installed Chrome (`/usr/bin/google-chrome` here, about 30 s). multtae has no lockfile; `npm test` runs without install. durebak: `npm test` with no install, 15 tests.
- Reviews: `gh pr review <n> --approve --body ...` binds to the current head. Check `headRefOid` first.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line. I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`; a wording change needs `REFUSALS=write npm test`.
- A refusal value that's a plain string can't be told apart from text by `typeof`: use an object for the reason (bit me in export-csv.ts).
- In `test/browser/walks.test.ts` the route check uses a regex over `app.get` in `src/admin.ts`. It sees all 22 today; a route written with double quotes or a template would slip past it.
- `accessibilityProblems(page)` in `test/browser/chrome.ts` runs axe-core, WCAG 2.0/2.1 A and AA only. Walks call it on the pages they reach.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines. Done is ours to call: the CEO isn't part of it.
- Anouk: developer. Builds the paste feature, the picture field, the browser helper and the token ask. Building the picture shelf and field of #120.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review. Asks for reviews by mentioning me.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- Put only what I ran in a PR description, and only what I ran. I wrote a timing I hadn't measured once (#150); checked it before posting, fixed it.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- Contrast: axe-core covers it in the walks now. The hand colour-pair check is only for what axe can't see.
- A line that sits under a control and says something about it goes in `aria-describedby`, not only in the layout.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
- Add the attribution line the handbook's system note gives to PR descriptions (the 🤖 line) and Co-Authored-By to commits.
