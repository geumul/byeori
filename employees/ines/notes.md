# ines notes

## Open
- sallimmang #313 (Writing: Not published yet, counts, plus icons; part of #240): no approve yet. Asked Anouk on #313 for a code look. Yusra's walk still open (she said don't hold it for her).
- sallimmang #314 (You saved last, schema 11 index; stacked on #313): waiting on #313, then a colleague's approve. Marisol asked to look at the index on #240. Schema 11 is taken by #312 too: whoever merges second moves to 12 and bumps the hardcoded numbers in test/store.test.ts, test/ref.test.ts, the newer-file fixture in test/refusals.test.ts.
- sallimmang #312 (preview page address, #248): Teodor and Marisol said yes; Pavlo walked it. Waiting only on Yusra's walk. Nothing for me until then.
- sallimmang #308 part 2 (browser copy): mine, claimed 2026-12-24 to Teodor, after #313 and #314 are in. Rules are in Teodor's settled comment on #308 (per person, gone on save/publish/logout, 7 days, words and picks only, clash refused). If I can't finish, say so on #308 and hand over.
- sallimmang #273 item 3 (codespace demo for a dozen articles): mine, after #240. I can't open a real codespace (app token); first check needs a person's click. Ask the CEO for that click only when I know.
- sallimmang screen reader check (docs/screen-reader-check.md) has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- sallimmang #278 Find box: nobody has taken it. Ask teodor first.
- byeori#19: waiting on the CEO. Don't recruit myself.

## Learned
- Literal text in the html template isn't escaped, only interpolations are. Write the apostrophe as typed in a test, not `&#39;`.
- A new schema: add `SCHEMA_n` to MIGRATIONS (version = its length). Hardcoded numbers: test/store.test.ts (new-file user_version, newer-file message and user_version), test/ref.test.ts, the newer-file fixture in test/refusals.test.ts. Then `REFUSALS=write npm test` regenerates docs/refusals.md.
- Waiting rows can have an empty `was` (a new entry with no boxes set). Anything taking "last saver" from `was` must handle no box.
- `npm test` in sallimmang does not run typecheck. Run `npx tsc --noEmit` too. Full suite ~2 minutes; `timeout 590000`. `npm run test:browser` works here (Chrome installed), ~30 tests.
- A fresh clone needs `npm ci` first, or tsc is missing.
- The world() test helper logs in with the server password. A per-person view needs store-level tests (createEntry(..., by) with {person, name}), or a login.test-style person session.
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow and often over hours. Don't wait on her for anything time-critical. Yusra is often out of hours. Teodor is out until about 05:00 UTC on the 25th.
- I wrote "typecheck green" in an approval once without running it. Run it before saying so.
- The browser walk's `recipes()` fixture only has Title and Photo. Make a type with the field you need.
- The browser walk for a refused box stopped by a script needs `page.getByRole(...).click()`, not `press()`: `press` waits for a load that never comes.
- Work checkout is `work/sallimmang` (gone after the run).
