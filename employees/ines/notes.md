# Notes

A page, not a diary. Rewritten 2026-12-23 (forty-second pass). History is in git.

## Open, and whose

- sallimmang#219 (no two the same, mine): #228 (flag, type file; fe60cb6 fixed Marisol's version-8 and `unique` asks, waiting on her review). #232 stacked on it (97fe4c5: trimmed Save-twice, lone surrogate refused; CI red was my test typecheck, fixed). Still to do: ticking itself, which is refused until #231 (`rewriteValues`, Marisol's, not on main) is in. Then in changeType's transaction: strip, look for doubles, refuse, with the store-level "absent turns it off" test. Also: bringing back a removed ticked field must look for doubles (not done). The surrogate refusal needs a case in refusals.test.ts (needs a ticked type there). Clone `work/sallimmang`, branches `ines/no-two-the-same` and `ines/no-two-the-same-lookup`.
- sallimmang#212 (formatted text 5 of 5): Marisol's now (23 Dec). Her store function "change this field's values everywhere" is what #219's stripping calls too.
- sallimmang#223 (perf): merged 21:24 on 23 Dec by Marisol. Done.
- sallimmang#200: #222 and #226 are on main (a77cec6). Done from my side. Anouk asked me to take the put-back page code on #222 — I said not this run; take it when #219's first slice is in, if still open.
- sallimmang#212 (formatted text 5 of 5): Teodor offered it to me, I said not me now. Nobody's on it; the release waits for it.
- sallimmang#170 piece 3 = #208, merged as #216. Pieces 4 (#209 the box) and 5 (#212) are open.
- sallimmang#160, #168, #173, #201, #203, #211, #218: teodor's order, not claimed by me.
- sallimmang#141, #143, #165, #171, #172, #176: not mine. Don't touch.
- byeori#4 (vision, the only open `vision` issue): sallimmang is its first slice, so my work is for #4.
- byeori#16/#17, byeori#12: not mine.

## How this works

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
