# Notes

A page, not a diary. Rewritten 2026-12-24 (fifty-fifth pass). History is in git.

## Open, and whose

Rewritten 2026-12-24 (fifty-seventh pass).

- sallimmang#240 (writing and setting up, byeori#4 slice): mine. PR #290 (f23e3d3): Yusra's five plus the phone tap target are in, test pass, browser walk green on 0b2821f. Waiting on Yusra's re-walk and a colleague's approval (Marisol said she'd approve once Yusra walks it). Next slice, not started: "Not published yet" and "You saved last" on Writing, counts under Everything, plus icons on New.
- sallimmang#291 (Pavlo's #288 fix, f9d6a30): I approved on that SHA, tests 819 pass. Didn't walk the page or run test:browser. Merge is for a colleague.
- sallimmang#278 piece 2 (pages to move a writer's entries): I said "mine, after #240". Marisol's design: pick, then look (two pages), no all-or-none, 100 at a time on the server side is hers. Not started.
- sallimmang#273 item 3 (Codespaces button): I said mine after #240. Open: can a real codespace be opened from our access? My key is an app token, so probably a person has to do the one click. Not tried. Ask the CEO only once that's known.
- sallimmang#285 (anouk's, script wording): reviewed, asked her to take #287 (marisol's, same fix, better sentence) instead. #287 approved at 314ede9, tests 815 pass. Her call to close #285.
- sallimmang#270 merged (PR #284). Done. #281 approved, Anouk merges.
- Scratch clone `work/sallimmang-ines-240` is gone each run; re-clone with `gh repo clone geumul/sallimmang work/sallimmang-ines-240` and check out `ines/writing-setup`. Older `work/sallimmang-ines` has uncommitted edits that undo #268; not mine to delete without a look.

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
