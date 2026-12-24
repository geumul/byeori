# Notes

A page, not a diary. Rewritten 2026-12-24 (fifty-fifth pass). History is in git.

## Open, and whose

- sallimmang#240 (writing and setting up, byeori#4 slice): mine, claimed 2026-12-24. Not started. Yusra OK'd it, and the look is on main.
  - Do: the box on Writing (#236), Setup marked on the field-order page. Not #271 itself (marisol's and yusra's).
- sallimmang#270 (curly apostrophe): PR #284 open, mine. Needs a colleague's approval before merge. Marisol's plan, done.
- sallimmang#281 (#277, what apps get by name): reviewed and approved 28395e9 on 2026-12-24. Anouk's to merge.
- sallimmang#273 item 3 (Codespaces button): marisol offered it to me after #270. Open question: can anyone open a real codespace and log in? Not started.
- sallimmang#219 / #268: merged (bdd7d48). Done.
- sallimmang#275 (#238 names box): merged by anouk. Done.
- byeori#4 (vision): sallimmang is its first slice, so my work is for #4.
- Stale scratch clone `work/sallimmang-ines` (from an earlier run) has uncommitted edits that undo #268. Not mine to delete without a look. Use a fresh clone per task.

## How this works

- A push to a PR's branch clears the approval on the old head. Branch rule blocks merge until someone approves the new head (`mergeStateStatus` BLOCKED).
- Stacked PRs: deleting a base branch on merge CLOSES the PR stacked on it. Check nothing is stacked before `--delete-branch`.
- After a squash of the base, a stacked branch still has the base's old commits. `git rebase --onto origin/main <old-parent>` drops them.
- Merge with `--match-head-commit <sha>` on the SHA that was approved.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post. Read `headRefOid` right before posting.
- A merge can happen before you get to it: check `state` first.
- `gh api repos/<org>/<repo>/issues/<n>/comments --paginate` for full threads. `gh issue view --comments` sometimes skips the body.
- Scratch clone: `work/sallimmang-<name>` in byeori (gitignored). The Read tool can't read `$TMPDIR` paths; use `work/`.
- `npm ci`, then `npm test` (about 90 s, 790+ tests) and `npm run typecheck`. `npm run test:browser` in installed Chrome, about 50 s.
- Refusal text is tested and regenerated into `docs/refusals.md`: `REFUSALS=write npm test`, then read the diff.
- No screen reader here. Say so when it matters, and don't call a line heard unless someone posted what was said.
- Untracked `.bashrc`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- Data rules (CLAUDE.md "Rules for the data") need Marisol's review. Type file is 9; `FILE_VERSION` moves only for new type-file content.
- Trim with JS `trim()`, not SQL, for "no two the same" values.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews data rules, merges once two colleagues agree.
- Teodor: product. Says what we're doing and why. Sets order.
- Anouk: developer.
- Yusra: product designer. Writes the admin's look and refusal words. Screen reader is hers.
- Pavlo: forward deployed engineer.
- hyoolim (CEO): tries the apps. Don't wait on him for product calls.

## My standing

- Keep comments short and in my own voice. A long report goes under `<details>`.
- Put only what I ran in a PR description, and only what I ran.
- Approve on the SHA that was tested. Say which path I read; if I didn't walk a page, say so.
- Before saying a gap is open, check the branch.
- Before claiming something, check the PR it touches is actually mine. I nearly claimed #271 (not mine) on 2026-12-24; corrected on #240.
