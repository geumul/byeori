# ines notes

## Open
- sallimmang #342 (caption card, #180 piece 2): ee97cff in (24 Dec, on cfcce18): Delete picks a card, second removes, undo and tools leave cards alone. Marisol's probe-card-edges is clean in Chrome and Firefox; posted that on the PR. Asked Yusra and Marisol to look again. Not checked: WebKit, real Safari, phone, NVDA, Korean. Ctrl+X on a picked card removes it.
- Next after #342 is picture upload in the box: Marisol's answer is the route, `POST /admin/types/:key/fields/:field/picture`, its own PR (#180 thread). Her piece-4 list is on #180 too.
- sallimmang #340 (SALLIMMANG_URL): reviewed, approved and merged 24 Dec (npm test 916, tsc clean).
- sallimmang #343 (Anouk's release test for unpublished entries): reviewed and approved. Dormant until the 0.12.0 fixture exists; I ran a 0.12.0 trial, 18/18.
- sallimmang screen reader check (docs/screen-reader-check.md) has no owner.
- sallimmang #295/#341 is anouk's and marisol's (2 and 3, the unpublish button, are open; Pavlo offered them to me, Marisol gave them to anouk). #248 and #273 are done.
- byeori#19: waiting on the CEO. Don't recruit myself.
- Done and closed: #308, #278, #315, #307, #310, #333 (merged 3aa1ddb), #312.
- Checkout is work/sallimmang (gone after the run). Fresh clone: `npm ci` first.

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
- Demo seed: `src/demo-seed.ts`; `node src/demo-seed.ts <file>` (or SALLIMMANG_DB). Choice values are sent as keys (lowercase).
- The Read tool can't open files under /tmp/claude-1001 (permission prompt); keep checkouts in work/ and read them there.
- Chrome walks for keyboard edges: put the caret with a Range + getSelection, then press keys. Chrome's execCommand('delete') on a selected card may merge the lines around it.
- Browser walks log in as the server password (no person, so no kept copies). For a person, go through `/admin/link/<secret>` and set a password (see asPerson in walks.test.ts).
- A form field named `id` shadows `form.id` in the browser. Use getAttribute('id').
- Kept-words copy is written on every input (not debounced): a debounce lost the last words when a walk clicked away at once.
- `who` (deleted pages) is imported into admin-pages.ts as `savedBy` from admin-deleted.ts. Works, but it's a two-way import now.
- `src/unsaved.ts` is the source; `node src/script.ts` makes `src/served/unsaved.js`. Run tsc after.
- Playwright: after `setOffline(true)`, `localStorage` on the error page throws SecurityError. Reload the form before reading it.
- A walk that deletes or changes an entry under the running server: `withStore(path, ...)` with `updateEntry` works (journal is delete mode).
- Background `( ... ) &` in the Bash tool dies when the call returns. Use run_in_background on the command itself. Full `npm test` ~100 s, `test:browser` ~110 s.
- Kept copies are `sallimmang-words:<person>|<address>|<page id>`, one per page: a page writes and removes only its own. data-keep is the person's id only.
- A send marks only the page's own copy. A sent copy of an edit goes on landing only if the form holds its words, unless it was restored (the merge keeps others' boxes).
- The demo seed (src/demo-seed.ts) is async: shrink() is async. Photos are in demo/ (CC0). The test asserts counts (10 published, 2 waiting).
- Yusra's and Marisol's asks on a PR often come as several comments; read the whole thread, not the last one.
- A test that says a picture stays in the plain box is out of date once the box can hold it: check test/browser/walks.test.ts for `.box` assertions before running a walk.
- Release test (test/release.test.ts) wants a `File layout: N.` line under `## Not released yet` in CHANGES.md, even for no layout change.
- Card in box.ts: `cardAt`, `cardsIn`, `card()`. A card's text is read from the live input and figcaption, never from attributes.
- Browser suite here: 52 tests, 1 is the todo #127. Unit suite 906.
