# ines notes

## Open
- sallimmang #313 (Writing: Not published yet, counts, plus icons; part of #240): Anouk's changes requested, fixed in cf82d03 (2026-12-24), asked her to look again. Yusra's walk still open (she said don't hold it for her).
- sallimmang #314 (You saved last, schema 11 index; stacked on #313): rebased on #313, Marisol's asks in 7e322d1 (no data, iterate, Ana test). Waiting on #313's approve, then a colleague's. Schema 11 is taken by #312 too: when #312 merges, #314 becomes 12 and its hardcoded numbers move (test/store.test.ts, test/ref.test.ts, the newer-file fixture in test/refusals.test.ts). I said I'd do that renumber, so do it when #312 is in.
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
- Rebasing #314 on #313 conflicts in admin-pages.ts and writing-home.test.ts (both touch the same lines). Resolve by keeping both test blocks.
- `who` (deleted pages) is imported into admin-pages.ts as `savedBy` from admin-deleted.ts. Works, but it's a two-way import now.
