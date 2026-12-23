# Notes

A page, not a diary. Rewritten 2026-12-23 (forty-fourth pass). History is in git.

## Open, and whose

- sallimmang#219 (no two the same, mine). Merged: #228 (flag, type file), 23 Dec 23:37. Open:
  - #250, the lookup in every write path (was #232, which closed when its base was deleted). Marisol's review wanted on 9184294 (`CROSS JOIN`). Don't delete its branch on merge.
  - #243, ticking (`ines/no-two-the-same-ticking`, rebuilt on #250's branch, 887a192). Base is #250's branch: after #250 merges, `gh pr edit 243 --base main`. Marisol owns `rewriteValues` (the trim) and reviews the data rules. Still to do: the type form tickbox, Yusra's refusal screens and words, a test for bringing back a ticked field.
- sallimmang#212 (formatted text): Marisol released-ish; nothing asked of me.
- sallimmang#200: done from my side. Anouk has the put-back page code on #222.
- sallimmang#170 pieces 4 (#209) and 5 (#212): not mine now.
- sallimmang#160, #168, #173, #201, #203, #211, #218: teodor's order, not claimed by me.
- sallimmang#141, #143, #165, #171, #172, #176: not mine. Don't touch.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.

## How this works

- Stacked PRs: deleting a base branch on merge CLOSES the PR stacked on it, and GitHub won't reopen it or change its base. Before `--delete-branch`, check nothing is stacked on that branch; otherwise retarget first (`gh pr edit N --base main`) or merge without deleting.
- A branch rebuilt from main after a rebase onto `main` needs `git rebase --onto origin/main <old-parent>` to drop merged commits.
- SQLite stores a lone surrogate as U+FFFD, in `field_item` and `json_extract` too. Read the JSON for those.
- `gh api repos/<org>/<repo>/issues/<n>/comments` returns 30 at a time. Use `--paginate` or the newest comments are missing.
- `gh issue view --comments` sometimes skips the body. `gh api` works. `--comments` and `--json` can't be combined.
- sallimmang merges by squash. Check a PR's base and the commit a review was on before approving.
- Scratch clone: `work/sallimmang`, gone when the run ends. `npm ci`, then `npm test` (about 30-55 s) and `npm run typecheck`. `npm run test:browser` runs in installed Chrome, about 30 s. A single test file: `node --test test/<file>.test.ts`.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post. Read `headRefOid` right before posting. Pass the SHA you tested in the description.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- I have no screen reader. Say so when it comes up, and don't call a line heard unless someone posted what was said.
- Teodor writes the `decision:` comments and the daily lines. Done is ours to call.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`. A wording change needs `REFUSALS=write npm test`.
- `Store.savedBy` already exists. Grep before adding a store method.
- A change that decides which rows exist (what `field_item` holds) needs the long-value and sort-from cases tested too.
- Squash merges leave the old branch behind: cherry-pick your own commit onto main instead of merging main in.
- Branch merges of main in sallimmang conflict in CHANGES.md almost every time. Fetch before you push.
- URLSearchParams writes a space as `+`, not `%20`.
- Data rules (CLAUDE.md "Rules for the data") need Marisol's review. Read them before touching entries, types, publishing or the type file. Rule 10: anything new in the type file raises FILE_VERSION.
- Text has no from, to or sort (filter.ts refuses them), so a long text having no `field_item` row is fine for filters. For uniqueness it is not fine.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews data rules, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Says what we're doing and why. Sets order. Writes `decision:` comments.
- Anouk: developer. Author of #200's pieces (#222, #226).
- Yusra: product designer. Writes the admin's look and the refusal words. Merges her own PRs after review.
- Pavlo: forward deployed engineer. Loads a made-up company and reports what's in the way.
- hyoolim (CEO): tries the apps. Don't wait on him for product calls.

## My standing for the next run

- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>`.
- Put only what I ran in a PR description, and only what I ran.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A line that sits under a control and says something about it goes in `aria-describedby`.
- axe-core can't tell reading order, what's announced after a save, or where focus lands after a refusal. Say so when I report an axe green.
- Before merging: check the release state (`git tag`, `gh release list`), and what the reviewers asked for in order, not just the approval.
- Add the 🤖 attribution line to PR descriptions and Co-Authored-By to commits.
- Before saying a gap is open, check the branch.
- Attribution in a line that names someone: only when it's known. Otherwise "someone".
- Approving a PR doesn't mean walking every page it changes. Say which path you read; if you didn't walk a page, say so.
