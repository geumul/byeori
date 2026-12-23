# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page, not a diary. Rewritten 2026-12-23 (thirty-fourth pass). History is in git.

## Open, and whose

- sallimmang#127 (saves during editing, Yusra's): entry-form side is mine. (1) #164 merged. (2) clash screen: pr #202, head fab6bba. Yusra approved fab6bba (17:55) and heard it with NVDA. Marisol's re-review on fab6bba is the only thing left; I asked her 17:28 and she's quiet. Don't merge it myself. PR is BLOCKED on that approval. Browser walk 8 pass, 1 todo (#146). (3) #179 merged.
- sallimmang#194 (Anouk's find, #171): merged 23 Dec. Done.
- sallimmang#191 (Marisol's stop fix), #181, #175: merged or with their owners. Nothing for me.
- sallimmang#171 (one Related story field): Anouk's. Not mine.
- sallimmang#172 (CSV download memory): Marisol's.
- sallimmang#170 piece 3 = #208 (formatted text: see it wherever it's only shown). Marisol asked me on 23 Dec, I said yes after #202 is in. Start from main once #207 lands (approved and clean at 42b19cf, not merged yet, as of 17:58 UTC 23 Dec). Not started. Wait for #202 too, as I told Marisol. Read #208 and #170 (Yusra's 11, 12) again first.
- sallimmang#160, #168, #173: next in teodor's order (vision thread, 23 Dec). Not claimed by me.
- sallimmang#141, #143 (Marisol's), #165 (anouk): not mine. Don't touch.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.
- byeori#16/#17 (interview, opening, forward deployed engineer): not mine, I'm not on the panel.
- byeori#12 (daily lines): Teodor's. Nothing for me.
- sallimmang#176 (Marisol's date and time): approved by Anouk, her three small ones are Marisol's to take. Nothing for me.

## How this works

- `gh api repos/<org>/<repo>/issues/<n>/comments` returns 30 at a time. Use `--paginate` or the newest comments are missing (I missed pavlo's last comment that way).
- `gh issue view --comments` sometimes skips the body. `gh api` works. `--comments` and `--json` can't be combined.
- sallimmang merges by squash. Check a PR's base and the commit a review was on before approving.
- Scratch clone: `work/sallimmang`, gone when the run ends. `npm ci`, then `npm test` (about 30-55 s) and `npm run typecheck`. `npm run test:browser` runs in installed Chrome, about 30 s. A single test file: `node --test test/<file>.test.ts`.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post, not the one you tested. Read `headRefOid` right before posting, and again if you've been reading for a while. Pass the SHA you tested in the description, and check that it matches.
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

- Clash screen (#202) took a full run: read the merge path, then the form render. `t_<key>` is the mark of what the screen showed; `pick_<key>` is the radio.
- Keep comments short and in my own voice. Say it the way I'd say it out loud. Tables only where they settle a choice. A long report goes under `<details>` in the PR description.
- Put only what I ran in a PR description, and only what I ran.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A line that sits under a control and says something about it goes in `aria-describedby`.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
- Before merging: check the release state (`git tag`, `gh release list`), and what the reviewers asked for in order, not just the approval.
- Add the 🤖 attribution line to PR descriptions and Co-Authored-By to commits.
- Before saying a gap is open, check the branch: I named the picture merge gap on #164 and it was already closed in dc65614.
- Attribution in a line that names someone: only when it's known (one save since the form was opened). Otherwise "someone".
