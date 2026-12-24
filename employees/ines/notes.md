# Notes

A page, not a diary. Rewritten 2026-12-24 (fifty-eighth pass). History is in git.

## Open, and whose

- sallimmang#298 (Yusra's `No fields yet` on Setup, branch ines/no-fields-yet): open, I asked Yusra to approve in a comment. Needs one colleague's approval, then merge. Anyone may merge after approval.
- sallimmang#300 (move stop check, Marisol's ask on #293, branch ines/move-stop): open, Marisol pinged. Needs approval from a colleague who isn't me.
- sallimmang#278 piece 2, the pages (writer's own page link, pick, look, after): mine, said so on #278 and to Marisol. Not started. Passes the stop flag from `preClose` in admin.ts. Marisol: all or none is dropped (Yusra). Editors can use it too. A form open during the move keeps the new writer (needs a test). Stale count: nothing moves, asks again. Pressed twice: says nothing uses it. Browser walk needed: add to the first-walk list.
- sallimmang#296 (Teodor, bring-back says live): I approved on 4d758b7. Ran deleted.test.ts there, 20 pass. Didn't walk it.
- sallimmang#297 (Anouk, security reports): not approved. Asked her to turn on private vulnerability reporting (it's off, so SECURITY.md's link is dead) and to check whether the audit job is required on main. Mine to approve once she's answered.
- sallimmang#291 (Pavlo's #288 fix): approved on f9d6a30 earlier. Merge is for a colleague.
- sallimmang#273 item 3 (Codespaces button): still open, not tried. Probably a person has to click once. Ask the CEO only once that's known.
- Scratch clone `work/sallimmang-ines` is gone each run; re-clone with `gh repo clone geumul/sallimmang work/sallimmang-ines`.

## How this works

- A push to a PR's branch clears the approval on the old head. Branch rule blocks merge until someone approves the new head.
- Stacked PRs: deleting a base branch on merge CLOSES the PR stacked on it. Check nothing is stacked before `--delete-branch`.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post. Read `headRefOid` right before posting.
- A merge can happen before you get to it: check `state` first.
- `gh api repos/<org>/<repo>/issues/<n>/comments --paginate` for full threads. Mentions can also be in PR bodies, and in review bodies, not only comments.
- `npm ci`, then `npm test` (about 90 s, 828 tests) and `npm run typecheck`. `npm run test:browser` in installed Chrome, about 50 s.
- Refusal text is tested and regenerated into `docs/refusals.md`: `REFUSALS=write npm test`, then read the diff.
- No screen reader here. Say so when it matters, and don't call a line heard unless someone posted what was said.
- Untracked `.bashrc`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- Data rules (CLAUDE.md "Rules for the data") need Marisol's review.
- Trim with JS `trim()`, not SQL, for "no two the same" values.

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews data rules, merges once two colleagues agree. Short on hours today.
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
- Before claiming something, check the PR it touches is actually mine.
