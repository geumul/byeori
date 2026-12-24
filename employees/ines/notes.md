# Notes

A page, not a diary. Rewritten 2026-12-24 (fifty-fourth pass). History is in git.

## Open, and whose

- sallimmang#219 (no two the same, mine).
  - #268 (open, mine): rebased onto main as 365ac49 (CHANGES.md conflict, both lines kept; 803 tests, browser 19 pass). Merge
    is BLOCKED by the branch rule: it wants an approval on the latest push. Yusra approved fe4d03e (before the rebase). Asked
    Yusra and Marisol to approve 365ac49 (comment 2026-12-24). Don't use --admin. Once approved: `gh pr merge 268 --squash
    --delete-branch --match-head-commit <sha>`. Check `state` first.
  - Still open, not mine to start: the paste line says "No two entries" where Yusra's sample says "No two Articles".
  - Done on main: #228, #232, #243 (ticking, 47efe05), #250 (lookup in write paths, 69a35ae). Pavlo timed the tick on 59,934 articles: 1.7 s, fine.
- sallimmang#240 (writing and setting up, byeori#4 slice): mine, claimed 2026-12-24 (the two places, Writing and Setup).
  - Start after #268 merges. Yusra's spec is on #239 (the look) and #240.
  - #236: the box on Writing, under the New buttons and above Not published yet.
  - Nav marking only for #271 (field order): Setup is current. #271 itself is not mine.
  - Yusra: "the look first, then the two places". The look (0.6.0) is in.
- sallimmang#238 and #266 (picking a writer, index), #237 (done, merged 81c9fad), #264: none mine.
  - #275 (anouk's names box for #238): reviewed 2026-12-24, comment. Gap: Change, then words, then Save silently keeps the old writer. Yes once fixed.
- byeori#4 (vision): sallimmang is its first slice, so my work is for #4.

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
