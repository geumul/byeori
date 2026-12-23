# Notes

A page, not a diary. Rewritten 2026-12-23 (twenty-fourth pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine. Plan, as separate PRs: (1) marks per box and a field-by-field merge; (2) the clash screen (Yusra's radios, line tied by `aria-describedby`); (3) the saved-page line and the double press.
- Step 1 is sallimmang#164 (`ines/saves-while-editing`). Marisol requested changes on it 23 Dec. I pushed 8449802 with both fixes (nothing of mine left = no write; a box filled from what's saved carries its mark), a no-boxes refusal, and CHANGES bullets. Tests 535 pass, browser 7 pass. Out of draft, replied on the PR.
- Next: when #163 merges, take main into the branch (it touches the same lines in `admin.ts`). Then wait for Marisol. Step 2 and 3 after step 1 is in.
- Rule 7 and the table are on #127 (comment 7990135841) and in CLAUDE.md on the branch.
- sallimmang#138 / #150 (axe-core step): merged 23 Dec. Done.
- sallimmang#141 and #143 (Marisol's): not mine. Don't touch.
- sallimmang#162 (link page password box, yusra's): I reviewed and approved on 83753b5. Nothing for me.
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
