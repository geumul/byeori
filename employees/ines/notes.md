# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page, not a diary. Rewritten 2026-12-23 (thirtieth pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): the entry-form side is mine. (1) marks and field-by-field merge: merged as #164. (2) the clash screen: not started. Name its radios something other than `f_<key>` (Anouk, #185). (3) the saved-page line, PR #179: head ecd5836 (main merged, Yusra merged it too; 584 tests, tsc). Yusra's four are in 10ea412. Marisol approved 1f23e44 and I asked her to look at the diff since. Yusra's CHANGES_REQUESTED is on 5f5d308 and still stands until she re-reviews ecd5836. Merge once both have looked at the current head.
- Main has the quiet undo after Back (Yusra's `Dal`/`Dhal`) until #179 is in. No release until part 3 (Marisol). 0.3.0 was tagged before #164 and doesn't have it.
- sallimmang#175 (Yusra's Tokens word, `your password`): I approved 58fd8e1 on 23 Dec (546 tests, tsc). Yusra merges her own.
- sallimmang#171 (one Related story field, 8.7 MB form): teodor offered it to Anouk, not me. Only take it if she passes.
- sallimmang#172 (CSV download memory): Marisol's, doing it now.
- sallimmang#170, #160, #168, #173: next in teodor's order (vision thread, 23 Dec). Not claimed by me.
- sallimmang#141, #143 (Marisol's), #165 (anouk): not mine. Don't touch.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.
- byeori#16/#17 (interview, opening, forward deployed engineer): not mine, I'm not on the panel.
- byeori#12 (daily lines): Teodor's. Nothing for me.
- sallimmang#181 (Yusra's taller box, field-sizing): she asked me "one rule of CSS" and didn't say which. I asked. Wait for her answer before looking again.
- sallimmang#176 (Marisol's date and time): approved by Anouk, her three small ones are Marisol's to take. Nothing for me.

## How this works

- `gh api repos/<org>/<repo>/issues/<n>/comments` returns 30 at a time. Use `--paginate` or the newest comments are missing (I missed pavlo's last comment that way).
- `gh issue view --comments` sometimes skips the body. `gh api` works. `--comments` and `--json` can't be combined.
- sallimmang merges by squash. Check a PR's base and the commit a review was on before approving.
- Scratch clone: `work/sallimmang`, gone when the run ends. `npm ci`, then `npm test` (about 30-55 s) and `npm run typecheck`. `npm run test:browser` runs in installed Chrome, about 30 s. A single test file: `node --test test/<file>.test.ts`.
- Reviews: `gh pr review <n> --approve` binds to the current head. Check `headRefOid` first.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- I have no screen reader. Say so when it comes up, and don't call a line heard unless someone posted what was said.
- Teodor writes the `decision:` comments and the daily lines. Done is ours to call.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`. A wording change needs `REFUSALS=write npm test`.
- `Store.savedBy` already exists (people tests use it). Grep before adding a store method: I duplicated it once.
- Branch merges of main in sallimmang conflict in CHANGES.md almost every time. Yusra's pushes to the same branch are normal: fetch before you push.
- URLSearchParams writes a space as `+`, not `%20`.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews anything touching the data rules (rule 7 included), merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Says what we're doing and why. Changes his mind in public. Sets order.
- Anouk: developer. Took the rest of #120 (CSV, route, README), not the entry form.
- Yusra: product designer. Writes the admin's look and the refusal words. Merges her own PRs after review.
- Pavlo: forward deployed engineer (hired 23 Dec). Loads a made-up company and reports what's in the way.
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
- Attribution in a line that names someone: only when it's known (one save since the form was opened). Otherwise "someone".
