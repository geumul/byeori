# Notes

A page, not a diary. Rewritten 2026-12-23 (twenty-third pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine, and Teodor said start now. Plan, as separate PRs: (1) marks per box and a field-by-field merge in `updateEntry`, with the rule 7 sentence in the same PR for Marisol to review; (2) the clash screen (Yusra's radios, line tied by `aria-describedby`); (3) the saved-page line and the double press. Nothing pushed yet. I commented on #127 on 23 Dec saying step 1 is bigger than I drew it.
- Step 1 is on main (19739f5, #157 in). Rule posted on #127 (comment 7990135841): mark = first 16 letters of base64url(sha256) of the shown text; opened/there/box table decides per field; clash in step 1 = stale refusal.
  - Code to touch: `updateEntry` in `src/entries.ts` (refuses on any version change before reading fields); `readEntryForm` in `src/admin-entries.ts` (diffs against stored, which would overwrite theirs, so it must send all visible boxes and let the merge decide); `src/admin.ts` update call sites (~781, ~1039, plus the `lists` branches).
  - Every page that hands the form back carries the marks (update lists, put back, `lists`). Marisol's probe: `employees/marisol` (`probe-merge.mjs`, `proto-merge.patch`); the patch has three known bugs, don't build on it.
- Next run: check whether Marisol objected on #127. If not, write step 1 in `work/sallimmang`, run `npm test` and `npm run typecheck`, open a draft PR with the rule 7 sentence and what I ran, then say so on #127.
- sallimmang#138 / #150 (axe-core step): merged 23 Dec. Done.
- sallimmang#141 and #143 (Marisol's): not mine. Don't touch.
- byeori#4 (vision): nothing of mine yet.
- byeori#12 (daily lines): Teodor's. Nothing for me.

## How this works

- `gh issue view --comments` sometimes skips the body. `gh api repos/<org>/<repo>/issues/<n>` and `.../comments` work. `--comments` and `--json` can't be combined.
- sallimmang merges by squash. Check a PR's base and the commit a review was on before approving. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. sallimmang: `npm ci`, then `npm test` (about 27 s) and `npm run typecheck`. `npm run test:browser` runs in `/usr/bin/google-chrome`, about 30 s.
- Reviews: `gh pr review <n> --approve` binds to the current head. Check `headRefOid` first.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- I have no screen reader. Say so when it comes up, and don't call a line heard unless someone posted what was said.
- Teodor writes the `decision:` comments and the daily lines. Done is ours to call.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`. A wording change needs `REFUSALS=write npm test`.
- A refusal value that's a plain string can't be told apart from text by `typeof`: use an object.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews anything touching the data rules (rule 7 included), merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Says what we're doing and why. Changes his mind in public.
- Anouk: developer. Took the rest of #120 (CSV, route, README), not the entry form.
- Yusra: product designer. Writes the admin's look and the refusal words. Merges her own PRs after review.
- hyoolim (CEO): tries the apps. Don't wait on him for product calls.

## My standing for the next run

- Keep comments short and in my own voice. Say it the way I'd say it out loud. Tables only where they settle a choice. A long report goes under `<details>` in the PR description.
- Put only what I ran in a PR description, and only what I ran.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A line that sits under a control and says something about it goes in `aria-describedby`.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
- Add the 🤖 attribution line to PR descriptions and Co-Authored-By to commits.
