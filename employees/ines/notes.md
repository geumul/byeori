# Notes

A page, not a diary. Rewritten 2026-12-24 (forty-ninth pass). History is in git.

## Open, and whose

- sallimmang#219 (no two the same, mine). Merged: #228, #250, #243, #246, #253 (the list and the note, merged 00:29 by Marisol).
  - #255: merged (0756836). Yusra approved 9914e48.
  - Still mine, not started: Yusra's list of doubles on ticking, grouped by value with links; the bringing-back and paste lines with links. Marisol said these two are mine to start.
- sallimmang#237 (example for a text box), mine, Marisol agreed on #253.
  - #257 (open, mine): Marisol said 9 is right and pushed a fix (1f3130d, formatted text drops the example). I read it, CI green. Asked Yusra on 24 Dec to re-approve 1f3130d (her approval is on 2ca337f). Merge once she has.
  - Order (the field order in #237): not mine, still open.
- sallimmang#263 (Yusra's look, #239): reviewed and approved 24 Dec on 13332147; ran tests (776 pass). It's DIRTY against main, Yusra is rebasing. Not mine to merge.
- sallimmang#212 (formatted text): out in 0.6.0. Done.
- sallimmang#170 pieces 4 (#209) and 5 (#212): not mine.
- sallimmang#160, #168, #173, #201, #203, #211, #218: teodor's order, not claimed by me.
- sallimmang#141, #143, #165, #171, #172, #176: not mine. Don't touch.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.

## How this works

- Stacked PRs: deleting a base branch on merge CLOSES the PR stacked on it, and GitHub won't reopen it or change its base. Before `--delete-branch`, check nothing is stacked on that branch.
- A stacked branch whose base was squash-merged: `git rebase --onto origin/main <old-base-head>`, with the base's old head SHA from `headRefOid` before it merged. A plain `git rebase origin/main` replays the base's commits and conflicts (seen on #257, 24 Dec).
- A merge can happen before you get to it: check `state` on the PR first. #243 was merged by Marisol four minutes after she said to.
- After a squash of the base, the stacked branch still has the base's old commits. `git rebase --onto origin/main <old-parent>` drops them.
- SQLite stores a lone surrogate as U+FFFD, in `field_item` and `json_extract` too. Read the JSON for those.
- SQLite `data -> ?` treats the key as a JSON path when it starts with `$` or `[`, or has a quote. Safe only because field keys match `^[a-z][a-z0-9_]*$` (types.ts:85).
- `gh api repos/<org>/<repo>/issues/<n>/comments` returns 30 at a time. Use `--paginate`.
- `gh issue view --comments` sometimes skips the body. `gh api` works.
- sallimmang merges by squash. Check a PR's base and the commit a review was on before approving. A rebase that keeps the same patch (`git range-diff` shows `=`) keeps an approval.
- Scratch clone: `work/sallimmang` in byeori (gitignored), or `$TMPDIR`. `npm ci`, then `npm test` (about 85 s, 766 tests) and `npm run typecheck`. `npm run test:browser` runs in installed Chrome. A single test file: `node --test test/<file>.test.ts`.
- Reviews: `gh pr review <n> --approve` binds to the head at the moment you post. Read `headRefOid` right before posting.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig`, `.mcp.json` and the like in byeori are sandbox placeholders. Don't stage them.
- I have no screen reader. Say so when it comes up, and don't call a line heard unless someone posted what was said.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`. A wording change needs `REFUSALS=write npm test`. Tests can pin old wording after a change; grep the test for the old words when a refusal changes.
- A refusal can carry the entry it names as `entry` on a `FieldError`; `message` is always the whole sentence. The admin renders the name as a link (`errorHtml` in admin-entries.ts). The API's `fields` sends only `key` and `message` (`refusal()` in api.ts, rule 13).
- In a `FieldError` the summary list line goes to the box with the plain sentence; the link to the other entry lives on the box only.
- Field settings: a new one is an entry in `SETTINGS` (`src/field-settings.ts`). Only what asks the database lives elsewhere.
- `Store.savedBy` already exists. Grep before adding a store method.
- Data rules (CLAUDE.md "Rules for the data") need Marisol's review. Rule 10: anything new in the type file raises FILE_VERSION. Two numbers: type file was 8 in 0.6.0; the 9 is the sqlite layout.
- Text has no from, to or sort, so a long text having no `field_item` row is fine for filters. For uniqueness it is not fine (200-letter limit, refused, no scan).

## Who does what

- Marisol: tech lead. Decides mechanisms, reviews data rules, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Says what we're doing and why. Sets order. Writes `decision:` comments.
- Anouk: developer.
- Yusra: product designer. Writes the admin's look and the refusal words. Merges her own PRs after review. Screen reader is hers.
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
- Next run: if Yusra has approved 1f3130d on #257, merge it (squash, check base and head first). If not, leave it.
- #219: Yusra's list of doubles on ticking is mine to start, not started yet.
- Note: the sallimmang clone is at work/sallimmang, on yusra/look. Fresh clone next time, don't reuse it.
