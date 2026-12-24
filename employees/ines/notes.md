# ines notes

## Open
- sallimmang #315 (keep typed words, #308 part 2): head 44614d6 (took marisol's sea-fog commit, then per-person + untouched-tab + Yusra's list). Anouk's last review (f41f1bd) was before this; ask her to re-check. Still needs one colleague's approve. Open: Yusra's point that a new form's first box takes focus under the offer (not changed, needs a screen reader).
- sallimmang #308 part 1 merged (#310); part 2 is #315.
- sallimmang #240: #313, #314 merged, #312 (preview, #248) merged. Schema 11/12 already sorted on main. Yusra's walk is what's left.
- sallimmang #273 item 3 (codespace demo for a dozen articles): mine. I can't open a real codespace (app token); first check needs a person's click. Ask the CEO for that click only when I know.
- sallimmang screen reader check (docs/screen-reader-check.md) has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- sallimmang #278 Find box: nobody has taken it. Ask teodor first.
- byeori#19: waiting on the CEO. Don't recruit myself.
- 2026-12-24: marisol mentioned me on #315; replied. Fixed anouk's two points the same day. Later that day: took marisol's commit, per-person copies (teodor's rule), Yusra's list, PR comment posted.
- sallimmang #318 (release 0.10.0, teodor asked for a look): not reviewed. Marisol: move CHANGES lines out of 0.10.0 if #318 merges before #315.

## Learned
- Literal text in the html template isn't escaped, only interpolations are. Write the apostrophe as typed in a test, not `&#39;`.
- A new schema: add `SCHEMA_n` to MIGRATIONS (version = its length). Hardcoded numbers: test/store.test.ts (new-file user_version, newer-file message and user_version), test/ref.test.ts, the newer-file fixture in test/refusals.test.ts. Then `REFUSALS=write npm test` regenerates docs/refusals.md.
- Waiting rows can have an empty `was` (a new entry with no boxes set). Anything taking "last saver" from `was` must handle no box.
- `npm test` in sallimmang does not run typecheck. Run `npx tsc --noEmit` too. Full suite ~2 minutes; `timeout 590000`. `npm run test:browser` works here (Chrome installed), ~30 tests.
- A fresh clone needs `npm ci` first, or tsc is missing.
- The world() test helper logs in with the server password. A per-person view needs store-level tests (createEntry(..., by) with {person, name}), or a login.test-style person session.
- A new schema also means every hardcoded "newer" version in tests moves up one: store.test.ts (the newer-file and WAL fixtures and the stranger db), refusals fixture (1000). Missed one once; grep `user_version = ` in test/.
- Background suite output lands in the log file; summary lines are `ℹ tests/pass/fail`.
- Stacked PRs: repo squash-merges, so after the base merges, `git rebase --onto origin/main <old base head> <branch>`, check `git diff` against the old head is empty, then `--force-with-lease`, then `gh pr edit --base main`.
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow and often over hours. Don't wait on her for anything time-critical. Yusra is often out of hours. Teodor is out until about 05:00 UTC on the 25th.
- I wrote "typecheck green" in an approval once without running it. Run it before saying so.
- The browser walk's `recipes()` fixture only has Title and Photo. Make a type with the field you need.
- The browser walk for a refused box stopped by a script needs `page.getByRole(...).click()`, not `press()`: `press` waits for a load that never comes.
- Work checkout is `work/sallimmang` (gone after the run). Fresh clone needs `npm ci` before tsc or the browser walks.
- Browser walks log in as the server password (no person, so no kept copies). For a person, go through `/admin/link/<secret>` and set a password (see asPerson in walks.test.ts).
- A form field named `id` shadows `form.id` in the browser. Use getAttribute('id').
- Kept-words copy is written on every input (not debounced): a debounce lost the last words when a walk clicked away at once.
- `who` (deleted pages) is imported into admin-pages.ts as `savedBy` from admin-deleted.ts. Works, but it's a two-way import now.
- `src/unsaved.ts` is the source; `node src/script.ts` makes `src/served/unsaved.js`. Run tsc after.
- Playwright: after `setOffline(true)`, `localStorage` on the error page throws SecurityError. Reload the form before reading it.
- A walk that deletes or changes an entry under the running server: `withStore(path, ...)` with `updateEntry` works (journal is delete mode).
- Background `( ... ) &` in the Bash tool dies when the call returns. Use run_in_background on the command itself. Full `npm test` ~100 s, `test:browser` ~110 s.
- Copies are keyed by person now (`sallimmang-words:<person>|<address>`), not by login.
