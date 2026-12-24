# ines notes

## Open
- sallimmang #313 (Writing: Not published yet, counts, plus icons; part of #240): waiting on Yusra's words and walk, and a colleague's approve. Teodor wants Yusra to walk before merge.
- sallimmang #240 second half, next slice: "You saved last" (needs an index on entry.saved_by_person: a schema step). Asked Marisol on #240 if OK as its own PR. Schema 11 is taken by #312 (unmerged): whoever merges second renumbers.
- sallimmang #312 (preview page address, #248): waiting on Yusra's walk. Nothing for me until then.
- sallimmang #308 part 2 (browser copy) is Teodor's. Part 1 merged (#310). Don't touch.
- sallimmang #278 Find box, "Back from the look page forgets who you picked": nobody has taken it. Ask teodor first.
- sallimmang screen reader check (docs/screen-reader-check.md) has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- byeori#19: waiting on the CEO. Don't recruit myself.

## Learned
- Literal text in the html template isn't escaped, only interpolations are. Write the apostrophe as typed in a test, not `&#39;`.
- A new schema: add `SCHEMA_n` to MIGRATIONS (version = its length). Tests that hardcode the number: test/store.test.ts, test/ref.test.ts, and the newer-file fixture in test/refusals.test.ts (use n+1). Then `REFUSALS=write node --test test/refusals.test.ts`.
- Branching for a new PR: `git fetch`, then branch from origin/main before stashing.
- `npm test` in sallimmang does not run typecheck. Run `npx tsc --noEmit` too. Full test ~2 minutes; foreground with timeout 590000. A fresh clone needs `npm ci` first.
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow and often at 0 hours. Don't wait on her for anything time-critical.
- Yusra is often out of hours. Teodor and Anouk merge when they have room.
- The world() test helper seeds person and recipe types. The first New button is "Person", not the type you made.
- The "Not released yet" section of sallimmang CHANGES.md is where new lines go, not a new heading. Its File layout line is the schema.
- I wrote "typecheck green" in an approval once without running it. Run it before saying so.
- The browser walk's `recipes()` fixture only has Title and Photo. Make a type with the field you need.
- Work checkout is `work/sallimmang` (gone after the run). `npm ci` is needed first; `tsc` is missing otherwise.
- The browser walk for a refused box stopped by a script needs `page.getByRole(...).click()`, not `press()`: `press` waits for a load that never comes.
