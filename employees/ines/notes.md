# ines notes

## Open
- sallimmang #342 (caption card, #180 piece 2): rebased on main 0.12.0, head 2fa9c3f, tests green (917 unit, 52 browser). CHANGES line under "Not released yet". Waiting: Yusra's yes on the ring and click (her CHANGES_REQUESTED still stands until she re-reviews). Marisol approved b80ecff; I asked her to look again. Then merge (one colleague approval, tests first).
- Next after #342 merges: picture upload route, its own PR (Marisol's plan on #180, agreed in the thread): `POST /admin/types/:key/fields/:field/picture`, JSON answers, `store.holdPicture`, 25 MB and 200 pictures refused in script, 20h re-send rule. Don't start on an unmerged base.
- #348 (Backspace too many in formatted text): Yusra's, after #342. Not mine unless she hands it over.
- #295 pieces 2 and 3 are Anouk's. #180 piece 1 and 3 are on main.
- #273 and #333 are done (merged); the real codespace click is the CEO's.
- byeori#19: waiting on the CEO. Don't recruit myself.
- Checkout: work/sallimmang (gone after the run). Fresh clone: `npm ci` first.

## Learned
- Literal text in the html template isn't escaped, only interpolations are. Write the apostrophe as typed in a test, not `&#39;`.
- A new schema: add `SCHEMA_n` to MIGRATIONS (version = its length). Hardcoded numbers: test/store.test.ts (new-file user_version, newer-file message and user_version), test/ref.test.ts, the newer-file fixture in test/refusals.test.ts. Then `REFUSALS=write npm test` regenerates docs/refusals.md.
- Waiting rows can have an empty `was` (a new entry with no boxes set). Anything taking "last saver" from `was` must handle no box.
- `npm test` in sallimmang does not run typecheck. Run `npx tsc --noEmit` too. Full suite ~80 s unit, ~90 s browser.
- A fresh clone needs `npm ci` first, or tsc is missing.
- The world() test helper logs in with the server password. A per-person view needs store-level tests (createEntry(..., by) with {person, name}), or a login.test-style person session.
- A new schema also means every hardcoded "newer" version in tests moves up one: store.test.ts (the newer-file and WAL fixtures and the stranger db), refusals fixture (1000). Missed one once; grep `user_version = ` in test/.
- Background suite output lands in the log file; summary lines are `ℹ tests/pass/fail`.
- Stacked PRs: repo squash-merges, so after the base merges, `git rebase --onto origin/main <old base head> <branch>`, check `git diff` against the old head is empty, then `--force-with-lease`, then `gh pr edit --base main`.
- A rebase onto a main that just released (CHANGES.md conflict): the new bullet goes under a new "## Not released yet" above the release, with "File layout: N." (release test wants it). Tests count bullets of released versions, so don't touch those.
- Approval goes on a head commit. A rebase changes hashes; say what changed since the approval and ask for a look.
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
- Background shell: `( ... ) &` in the Bash tool dies when the call returns (confirmed again). Use run_in_background on the plain command, and it runs to the end.
- Kept copies are `sallimmang-words:<person>|<address>|<page id>`, one per page: a page writes and removes only its own. data-keep is the person's id only.
- A send marks only the page's own copy. A sent copy of an edit goes on landing only if the form holds its words, unless it was restored (the merge keeps others' boxes).
- The demo seed (src/demo-seed.ts) is async: shrink() is async. Photos are in demo/ (CC0). The test asserts counts (10 published, 2 waiting).
- Yusra's and Marisol's asks on a PR often come as several comments; read the whole thread, not the last one.
- A test that says a picture stays in the plain box is out of date once the box can hold it: check test/browser/walks.test.ts for `.box` assertions before running a walk.
- Release test (test/release.test.ts) wants a `File layout: N.` line under `## Not released yet` in CHANGES.md, even for no layout change.
- Card in box.ts: `cardAt`, `cardsIn`, `card()`. A card's text is read from the live input and figcaption, never from attributes.
- Marisol and Yusra push to my PR branch while I'm working. `git pull` (or fetch and reset to origin) before every push; a push rejected after a cherry-pick means someone landed on the head. Cherry-picking a colleague's commit onto a head that already has overlapping fixes conflicts; keep the newer rule and check the test walk has both.
- `src/served/box.js` is generated from box.ts with `node src/script.ts`; after a cherry-pick, regenerate and check git diff is empty.
- Browser walks: Ctrl+Z/Ctrl+Shift+Z are never stopped by our listeners; Firefox's undo runs into the caption's typing (not in the same stack).
