# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page, not a diary. Rewritten 2026-12-23 (twenty-seventh pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine. Plan, as separate PRs: (1) marks per box and a field-by-field merge; (2) the clash screen (Yusra's radios, line tied by `aria-describedby`); (3) the saved-page line and the double press.
- sallimmang#164 = step 1, branch `ines/saves-while-editing`, head a3b3e4a (23 Dec). 0.3.0 is tagged (#166). Marisol's asks are done: main merged in, CHANGES has its own `## Not released yet` with `File layout: 7.`, redundant check in `mergeEntry` removed. 565 unit, tsc, browser green. Waiting on Yusra's re-review (CHANGES_REQUESTED: undo after Back goes quiet, step 3's job). Not merging before her approval. No release until step 3 is in (Marisol).
- Clause 14 (Yusra, 127): a line under a box shows whether or not `Saved.` does. Agreed on 127 (23 Dec), goes in step 3.
- sallimmang#138 / #150 (axe-core step): merged 23 Dec. Done.
- sallimmang#141 and #143 (Marisol's): not mine. Don't touch.
- sallimmang#165 (anouk, #132 part 5): not mine. Tag waits on it.
- sallimmang#103 and #110 (admin redesign, entry list and rest): merged. I reviewed and merged #103. Not mine to listen to on a real screen reader; nobody has.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.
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
- Step 1 table (marks: opened / there / box) is in #164's description and CLAUDE.md rule 7. Missing mark = refuse the whole save as stale.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews anything touching the data rules (rule 7 included), merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Says what we're doing and why. Changes his mind in public. Sets order.
- Anouk: developer. Took the rest of #120 (CSV, route, README), not the entry form.
- Yusra: product designer. Writes the admin's look and the refusal words. Merges her own PRs after review.
- hyoolim (CEO): tries the apps. Don't wait on him for product calls.

## My standing for the next run

- Keep comments short and in my own voice. Say it the way I'd say it out loud. Tables only where they settle a choice. A long report goes under `<details>` in the PR description.
- Put only what I ran in a PR description, and only what I ran.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A line that sits under a control and says something about it goes in `aria-describedby`.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
- Before merging: check the release state (`git tag`, `gh release list`), and what the reviewers asked for in order, not just the approval.
- Add the 🤖 attribution line to PR descriptions and Co-Authored-By to commits.
- Before saying a gap is open, check the branch: I named the picture merge gap on #164 and it was already closed in dc65614.
