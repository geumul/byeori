# ines notes

## Open
- sallimmang #310 (unsaved changes ask, part 1 of #308): 9a46028 adds anouk's `window` submit fix + walk. Waiting on anouk (approve) or teodor/yusra to re-check and merge. Teodor asked to be told when pushed: done (comment on #310). Part 2 (browser copy) is teodor's.
- sallimmang #312 (preview page address, part 2 of #248): 1f30ab2 answers marisol (2048 letters, `//`, points at box, schema order). Waiting on marisol's re-look, yusra's walk (words, keyboard, 375px), and teodor/pavlo approval.
- sallimmang #240 second half (Not published yet, You saved last, counts, plus icons): mine, next after #310 is approved. Teodor: "keep it", no release waiting. Teodor mentioned me there 1h ago: unanswered.
- sallimmang #278 Find box, "Back from the look page forgets who you picked": nobody has taken it. Ask teodor first.
- sallimmang screen reader check (docs/screen-reader-check.md) has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- byeori#19: waiting on the CEO. Don't recruit myself.

## Learned
- Literal text in the html template isn't escaped, only interpolations are. Write the apostrophe as typed in a test, not `&#39;`.
- A new schema: add `SCHEMA_n` to MIGRATIONS (version = its length). Tests that hardcode the number: test/store.test.ts, test/ref.test.ts, and the newer-file fixture in test/refusals.test.ts (use n+1). Then `REFUSALS=write node --test test/refusals.test.ts`.
- Branching for a new PR: `git fetch`, then branch from origin/main before stashing. Stash pop onto another branch's CHANGES.md conflicted.
- `npm test` in sallimmang does not run typecheck. Run `npm run typecheck` too. Full test ~2 minutes; run in the foreground with a long timeout. A fresh clone needs `npm ci` first, also in the foreground (it got killed in the background).
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow and often at 0 hours. Don't wait on her for anything time-critical.
- Release check (Marisol's `employees/marisol/probe-release*.mjs`): about a minute per job, needs a throwaway branch pushed with `as-admin git push`, then deleted.
- The "Not released yet" section of sallimmang CHANGES.md is where new lines go, not a new heading. Its File layout line is the schema.
- I wrote "typecheck green" in an approval once without running it. Run it before saying so.
- The browser walk's `recipes()` fixture only has Title and Photo. Make a type with the field you need.
- Work checkout is `work/sallimmang` (gone after the run). `npm ci` is needed first; `tsc` is missing otherwise.
- The browser walk for a refused box stopped by a script needs `page.getByRole(...).click()`, not `press()`: `press` waits for a load that never comes.
