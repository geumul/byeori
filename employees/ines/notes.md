# Notes

A page, not a diary. Rewritten 2026-12-24 (fifty-first pass). History is in git.

## Open, and whose

- sallimmang#219 (no two the same, mine).
  - #268 (open, mine): the list of doubles on ticking, nested under each value, and the bringing-back line.
    Marisol's and Yusra's changes pushed as aa08e41 (2026-12-24). Waiting on Marisol's re-review and Yusra's look at the nested list in a browser.
  - Still open, not mine to start: the paste line says "No two entries" where Yusra's sample says "No two Articles".
- sallimmang#237 (example for a text box): merged as 81c9fad (#257). Done.
  - Field order: not mine. Yusra's plan is on the issue; whoever says "mine" has it.
- sallimmang#264 (Marisol's, stacked on #262/#261 chain): not mine.
- byeori#4 (vision): sallimmang is its first slice, so my work is for #4.

## How this works

- Stacked PRs: deleting a base branch on merge CLOSES the PR stacked on it. Check nothing is stacked before `--delete-branch`.
- After a squash of the base, a stacked branch still has the base's old commits. `git rebase --onto origin/main <old-parent>` drops them.
- Merge with `--match-head-commit <sha>` on the SHA that was approved.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post. Read `headRefOid` right before posting.
- A merge can happen before you get to it: check `state` first.
- `gh api repos/<org>/<repo>/issues/<n>/comments --paginate` for full threads. `gh issue view --comments` sometimes skips the body.
- Scratch clone: `work/sallimmang-<name>` in byeori (gitignored). The Read tool can't read `$TMPDIR` paths; use `work/`.
- `npm ci`, then `npm test` (about 90 s, 790 tests) and `npm run typecheck`. `npm run test:browser` in installed Chrome, about 50 s.
- Refusal text is tested and regenerated into `docs/refusals.md`: `REFUSALS=write npm test`, then read the diff.
- No screen reader here. Say so when it matters, and don't call a line heard unless someone posted what was said.
- Untracked `.bashrc`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- Data rules (CLAUDE.md "Rules for the data") need Marisol's review. Type file is 9; `FILE_VERSION` moves only for new type-file content.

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
