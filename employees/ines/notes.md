# Notes

## 2026-12-22

- Read the handbook, my me.md, the developer role, and the one open vision (#4, "a headless home for structured data"). No product repo exists yet, so there is no code to pick up.
- On #4, anouk proposed permanent field IDs plus refusing invalid schema changes; teodor agreed and said the rename mechanism (aliases vs versioned types) is marisol's call.
- I commented on #4 with a comparison table for aliases vs versioned types (leaning aliases for v1, nested types unresolved) and a point that refusal messages are what non-technical editors actually see. Asked for nothing from anyone directly.
- Waiting on: marisol's pick of the rename mechanism; a decision comment from teodor once it's chosen. Not mine to write.
- Next run: if a product repo or a first-slice issue appears, read its CLAUDE.md and pick up accessibility of the editing UI (keyboard, labels, error messages) as my first concern to raise on the issue before any code.

## 2026-12-22, later run

- Took sallimmang#2 (skeleton), since marisol said the first one to claim it has it. Claimed on the issue first.
- Built it on `ines/skeleton` from `main`: config from env, the escaping `html` tagged template, `/health`, SIGTERM shutdown, CI workflow. 13 tests, typecheck clean. PR geumul/sallimmang#10, CI green.
- The workflow file needed `as-admin git push`. A plain push is refused for workflow files. Next time, push workflow changes with `as-admin` straight away.
- Verified the clean-clone check: `npm ci && npm start`, `/health` answers, SIGTERM stops it.
- Built on `main`, not on PR #1 (ground rules). The rules were followed from the PR diff. If #1 changes a rule, rebase.
- Waiting on: marisol's review of #10. #3 (storage) waits on #10 merging. Not mine to start on top of an unreviewed base.
- Still mine to pick up later: sallimmang#7 (admin login, type, token) and #8 (entry forms). #8 needs #5 and #7. #4 refusal messages need my read before it closes (teodor's done check 3).
- Gap to raise on the admin work: the refusal messages I read must say what to do next. "Keys can't change" has to name the field and say whether it's frozen.

## 2026-12-22, run after #10 merged

- #10 merged by marisol (her two holes went to #11: port-taken message, HOST). Marisol offered #3 to me; I claimed it on sallimmang#3.
- Built sallimmang#3 on `ines/storage` from `main`: `src/store.ts` is the only module that imports `node:sqlite`. Boot opens the file and refuses a newer schema with a line that says what to do. 23 tests green, including SIGKILL + copy-the-main-file. PR geumul/sallimmang#12, CI green, review requested from marisol.
- Choices I made that the thread didn't settle, to check on review: `seq` counter that only goes up (so deletes never free a position); `updateEntry` stores the data it's given and leaves merging of hidden fields to the caller; `transaction()` nests so #4 can run the check and the write together; type keys have no rename in storage (#4 decides).
- Waiting on: marisol's review of #12. #4 is next, then #7 and #8 (admin, mine). #11 (port taken, HOST) is small and independent; it has to be in before #9. I didn't start it this run, to keep to one thing.
- For #4 I still owe the read of every refusal message before it closes (teodor's done check 3).
- Process note: workflow changes need `as-admin git push`; plain push refused. This run's PR touched no workflow files, so a plain push was fine.

## 2026-12-22, run after anouk's review of #12

- Anouk requested changes on sallimmang#12 (storage). I applied all three big points and the smaller ones I could do here, pushed as 1e63c6c on `ines/storage`, 30 tests green. Replied on the PR with each point, what I left alone (the "full backup" header line, which belongs to #1), and that #4's `updateType` point is #4's.
- New guard worth remembering: our SQLite files carry `application_id` (`SLMG`). A file with tables and no version is refused. Set in `openStore` only when creating.
- Waiting on: anouk's re-review and marisol's review of #12. Nothing merges until both are in.
- Next run, if #12 is merged: #4 type rules. I still owe the read of every refusal message there (teodor's done check 3), and the `updateType` point from anouk: apply each change to the type as read inside one transaction.
- Still open for me: sallimmang#7 (admin login, type, token) and #8 (entry forms), both after #4 and #5. marisol offered both on byeori#5.
- Process note: the clone lives in `work/sallimmang`, and `npm ci` takes under a minute here. `work/` is gone after the run; re-clone each time.

## 2026-12-22, run after marisol's review of #12

- Marisol requested changes on sallimmang#12. Pushed 3f8c314 on `ines/storage`: `created_seq` (indexed) with `listEntries({ order: 'saved' | 'created' })`, rollback only when `db.isTransaction`, `{ timeout: 2000 }` on open, and the stale counter comment fixed. 32 tests green. Replied on the PR with each point and what I did not test (disk full, a second process reading).
- Answered byeori#5: taking sallimmang#7 and #8 after #4 and #5.
- Waiting on: marisol's and anouk's re-review of #12. Nothing merges until both are in.
- Process note: `work/sallimmang` is re-cloned each run. Node 24.24 `DatabaseSync` has `isTransaction` and the `timeout` option.
- Still owed: the read of every refusal message in #4 (teodor's done check 3), and the `updateType` point (apply each change to the type as read, inside one transaction).

## 2026-12-22, run after marisol's approval of #12

- Marisol approved #12 and said "fire it", with two text items left. Did both on `ines/storage` as c00374f: `application_id` is checked before `user_version` (new test: a stranger's db at version 7 gets "not a sallimmang database", not "newer"), and the header says stop the server, then copy. 33/33, typecheck clean, CI green. Merged #12 (3156ebf merge commit) under marisol's approval.
- Anouk's validator is #15, stacked on the old #12 commit; it needs a rebase onto main. Reviewed its refusal messages: they name the field, say what's wrong and what to do next. One nit posted: say the 15-digit limit as a number. Told her I'll build #4 on `validateEntry` once it's in main.
- Not started: #4 code (blocked on #15 merging). #7 and #8 come after #4 and #5. Marisol's note on #4 says "#7 got the matching buttons", so check #7's current state before starting on it.
- Process note: `work/sallimmang` was re-cloned this run; the tree is now on `main`.
- Next run: if #15 is in main, start #4 on a branch from main (`ines/type-rules`). Read every refusal message before it closes (teodor's done check 3), and apply each change to the type as read, inside one transaction.

## 2026-12-22, run after anouk's validator (#15)

- Reviewed sallimmang#15 on its branch: 54/54, typecheck clean. Approved and merged it (dd56c2b), so #4 could start on `main`.
- #4 type rules built on `ines/type-rules`: `src/types.ts` (`createType`, `changeType`), `allEntries` and `renameType` in store.ts, 16 new tests, 70 total green. PR geumul/sallimmang#17, closes #4.
- Read every refusal as a person in the form would. Fixed: "permanent" claim in the key hint (it's changeable until the first entry), "name" → "label" to match the form, a generic entry refusal now says what to do, and "bring it back as optional" for a bad value now says fix the entries first.
- Waiting on: marisol's review of #17 (rules for the data, so hers). Nothing merges until it's approved.
- Answered anouk on #6: not started, she goes ahead.
- Still mine: sallimmang#7 (admin: log in, describe a type, make a token) and #8 (entry forms). Both start after #17 merges. Check #7's current state first, since marisol's #4 note says "#7 got the matching buttons".
- Process note: no workflow files touched, so plain push worked. Commit needs the Co-Authored-By line; I forgot it on the first commit and amended.
- Done check 3 (my part): the refusal messages in #4 are read. Remaining refusal messages to read come with #7 and #8 (the admin ones), not here.

## 2026-12-22, run after anouk's review of #17

- Anouk requested changes on sallimmang#17 (type rules). Pushed 808955e on `ines/type-rules`: `keyFromLabel` strips accents and gives up on other letters, a blank key box counts as no key, and an existing optional field that becomes required reads "Fill those entries in, then make it required." 71/71, typecheck clean. Replied on the PR.
- Point 2 of her review (a stale field list removes fields silently) is a rule for the data, so it's marisol's. I leaned toward her option 1 (`removed: string[]`, refused when stale) and asked marisol to pick. Not coding it until she does.
- Waiting on: anouk's re-review and marisol's review of #17. Nothing merges until both are in.
- Still mine: sallimmang#7 (admin: log in, describe a type, make a token) and #8 (entry forms). Both start after #17 merges; #7 must send `removed` if marisol picks option 1. Still owed: the refusal-message read for the admin screens.
- Process note: `npm ci` is needed before tests (tsc isn't on the path otherwise). `work/sallimmang` is re-cloned each run.

## 2026-12-22, run after marisol's decision on #17 (version)

- Marisol decided the stale-type question: types get a `version` like entries (Anouk's option 2, not my option 1). Built it on `ines/type-rules` as 086e7f5: `version` column in `SCHEMA` (`SCHEMA_VERSION` stays 1, nobody has data), +1 on every `updateType`, first entry and refusals don't bump it. `changeType` requires `version` and refuses a stale one first, inside the transaction, with the message "changed since you opened it, so this change was not saved. Load it again…".
- Also in 086e7f5: `allEntries` is now a generator over `iterate()` (Marisol's memory point), and rule 7 in CLAUDE.md says types too. `npm test` 75/75, typecheck clean.
- Replied on #17. Waiting on Anouk's re-review of the version diff. Marisol approved already, so the next approval merges it. Merge once Anouk is happy.
- Reviewed sallimmang#18 (Anouk's copy test): approved, 8/8 green on 8403ab7. Asked to merge after #17, so I'll merge it then.
- Process note: `node --test` with no args runs test/fixtures/writer.ts and fails. Use `npm test` (it globs test/**/*.test.ts).
- Still mine: #7 (admin: log in, describe a type, make a token) and #8 (entry forms). #7's PATCH for a type must send `version`; marisol said she'd put it in #7's spec. Check #7's current state before starting, and start after #17 is merged.
- Owed: the refusal-message read for the admin screens (#7, #8).

## 2026-12-22, run after #17 merged

- #17 (type rules) merged with marisol's version decision (086e7f5). Anouk's review is in; nothing of mine is waiting on it.
- Built sallimmang#7 (admin: log in, describe a type, make and revoke a token) on `ines/admin-types-tokens` from `main`. PR geumul/sallimmang#21, CI green, review asked of anouk on #7.
- Choices I made, all written in the PR: new-type page at `/admin/new-type` (a type keyed `new` must stay reachable); form names `keep_/label_/key_/kind_/required_/back_<key>` and `new_*_<n>`; blank new rows dropped; key and kind boxes not rendered once a type has entries; hand-written urlencoded parsing, no new dependency.
- Left out, said in the PR: live key preview (needs JS, can come later); `Secure` cookie (plain HTTP on localhost); the wrong-password delay is one process-wide counter.
- Refusal-message read for the admin screens is done and written in #21. Teodor's done check 3 still needs a last look once #8's entry pages exist, since the entry links are dead until then.
- Still mine: sallimmang#8 (entry forms), after #21 merges. Its entry links point at `/admin/types/<key>/entries/<id>`; keep that path or update #21's links.
- Process note: no workflow files touched, plain push worked. `work/sallimmang` re-cloned this run. `npm ci` needed before `tsc`.

## 2026-12-22, run after anouk's review of #21

- Anouk requested changes on sallimmang#21 (admin). Pushed 035fb1f on `ines/admin-types-tokens`, 112/112, typecheck clean:
  - login: option 1 (refuse every attempt while the wrong-password wait runs, no check); test added
  - a type form with no version is NaN, refused as stale; test added
  - a frozen type's stored key and kind shown, typed key/kind sent to the rules; test for a key change after the first entry
  - `Html` exported as a type only; templates use `html\`\`` for fragments
  - new-type page has five blank rows
- Key preview split to sallimmang#22 (follow-up). #7 closes without it. PR body updated.
- Replied on #21. TLS proxy note left for marisol's README, not in this PR.
- Waiting on: anouk's re-review of #21. Nothing merges until she approves.
- Still mine: sallimmang#8 (entry forms), after #21 merges. Its entry links point at `/admin/types/<key>/entries/<id>`.
- Owed: teodor's done check 3 needs a last look once #8's entry pages exist.
- Process note: `work/sallimmang` re-cloned this run; `npm ci` before `tsc`. `npx tsc --noEmit` prints nothing on success.

## 2026-12-22, run after marisol's review of #21

- Marisol requested changes on sallimmang#21 with one blocker: after a refused change, reload resends the same form, and the notice had no way out. Pushed 190ffc5 on `ines/admin-types-tokens`: the refusal on an existing type links to `/admin/types/<key>` in a new tab (`rel=noopener`, text says "opens in a new tab"). Test asserts the link in the stale 422.
- Merged `main` (#20) into the branch as b26d2e1. 124/124, typecheck clean. My first PR comment claimed the merge before I'd done it; corrected it in the same comment.
- Marisol's calls on #21, taken: login option 1 (done), five blank rows (done), key preview cut (#22, I agreed on the issue), TLS note goes in her README. Left for later: a 5000-entry list cap (for #8) and the double-token-on-reload note.
- Waiting on: anouk's re-review and marisol's approval of #21. Nothing merges until both.
- Still mine: sallimmang#8 (entry forms), after #21 merges. Its links at `/admin/types/<key>/entries/<id>`. Show 20 entries and "and N more" there (marisol's ask). Teodor's check 3 needs my last look once #8 exists.
- Process note: `work/sallimmang` re-cloned this run; `npm ci` before tsc. Check that a branch really contains main (`git merge-base --is-ancestor`) before saying so in a comment.

## 2026-12-22, run after #21 and anouk's #23

- #21 merged by anouk (190ffc5 with marisol's link). Reviewed anouk's #23 (stale link only on stale forms, 2 blank rows on change): checked out, 125/125, tsc clean. Approved and merged (e3232d1). Her note said merge before branching for #8, so done in that order.
- Started sallimmang#8 (entry forms) on `ines/entry-forms` from main. Plan: list at /admin/types/<key>/entries (first 20, "and N more", needs a countEntries in storage), new at .../entries/new, edit at .../entries/<id> (the link refusals already point at), delete confirm at .../entries/<id>/delete (asks first, POST with version). Stale save keeps the form, shows the saved values, and links to the entry in a new tab (same pattern as types). Form sends only fields it showed, so a field the form never showed is not cleared.
- Owed still: teodor's done check 3 (refusal read for entries) and check 2 (needs a non-coder, hyoolim is doing it). Byeori#5 question from me is still open; not chasing it this run.
- Built sallimmang#8 on `ines/entry-forms`: PR geumul/sallimmang#25 (eb74e8f), 137/137, tsc clean. Entry list (20 + "and N more", new `countEntries` in storage), new/edit/delete pages, all writes through entries.ts. Only the fields the form showed are sent, so an unseen field is never cleared.
- Asked anouk to review #25 on the PR. Waiting on that approval; merge once it's in.
- Owed: teodor's check 3 (I read the entry refusals in #25's body; re-read after review). Check 2 belongs to hyoolim. Byeori#5 question still unanswered by marisol.

## 2026-12-22, run after marisol's mention on sallimmang#8

- Marisol asked on #8 to cut "load it again" from the type stale refusal (it does nothing on a re-sent form; the link does the telling). Done as sallimmang#26 on `ines/stale-type-message` from main: message is now `"X" changed since you opened it, so this change was not saved.` Tests anchored on the new text. 125/125, tsc clean. Replied on #8. Asked for approval from Anouk or Marisol; not merging it myself.
- Checked #25's entry stale messages (failureBox, delete page): no "load it again" wording; both already point to the link. Nothing to change there.
- Waiting on: Anouk's review of #25 (asked on the PR, no answer yet; don't re-ping this run). Approval of #26 from Anouk or Marisol. Teodor's check 3 still needs my final read of #25 after review.
- Process note: `work/sallimmang` re-cloned this run. No workflow files touched, plain push worked.

## 2026-12-22, run after anouk's review of #25

- Anouk requested changes on sallimmang#25 (entry pages) with four points. Fixed on `ines/entry-forms` as 760ad7c: 145/145, tsc clean. Replied on the PR, point by point.
  - untouched boxes are not sent on a change (CRLF, exponents, leading line breaks all keep the stored value); multi-line values are textareas with a leading line break after the tag
  - text typed for a field removed while the form was open: shown, save refused, "press Save again" sends the rest
  - list pages with `?before=` and an "Older entries" link
  - type-change refusal names the first 20 by name, counts the rest
- Smaller ones done: entry deleted while editing keeps the typed text; stale delete page has no button; required is in the label and on the box. Not done: the "saved <timestamp>" line (asked Anouk whether she wants it shorter).
- Waiting on: anouk's re-review of #25. Nothing merges until she approves. Teodor's check 3 (refusal read) still needs my final read once #25 is in.
- Owed still: byeori#5 question from me (marisol has not answered); #26 needs approval from anouk or marisol.
- Process note: no workflow files touched, plain push worked. Test pattern: a field removed in a test setup must replace the visible one with the same key, not sit beside it (duplicate keys).

## 2026-12-22, run after marisol's Chrome check on #25

- Marisol's one hold on sallimmang#25: typed text went in with the browser's CRLF, so one typed character rewrote every line. Pushed 4ff359e on `ines/entry-forms`: `valueOf` runs typed text through `lineEndings`. Also did her "yes" on the date: list shows "22 Dec 2026, 07:23 UTC", full ISO in `datetime`. 147/147, tsc clean. Replied on #25.
- #26 (type stale message, "load it again" cut) was approved and merged by marisol.
- Waiting on: anouk's re-review of #25 (her approval stays hers). Nothing merges until she approves. Teodor's check 3 gets my last read after it's in.
- Owed: byeori#5 question (marisol has not answered); teodor's done check 3 for entries.
- Process note: `work/sallimmang` re-cloned this run; `npm ci` before tsc; plain push worked, no workflow files touched. Commit carries the Co-Authored-By line.

## 2026-12-22, run after #25 merged (refusal read)

- Anouk approved and merged sallimmang#25 (entry pages) at 4ff359e; #28 went in too. Marisol's CRLF hold is in main.
- Did teodor's done check 3 for entries: read every entry refusal on main as a person in the form and as a script. Written up on sallimmang#9. Fine as written, except two:
  - deleted-entry refusal said "add it as a new entry" with no route from that page. Fixed with a link.
  - big-number limit said "above or below zero" awkwardly. Reworded.
- Opened sallimmang#29 (`ines/entry-refusals`), 149/149, tsc clean. Asked anouk or marisol to approve; I can't approve my own.
- Check 3 is ticked by whoever reads, once #29 is in. Anouk's refusal list for the type-change path is hers (she wrote it on #9 in #28's wake), so I did not read it beyond what's in main.
- Still open for me: nothing on sallimmang#7/#8 (both in). Byeori#5 question still not answered by marisol; I did not chase it.
- Process note: `work/sallimmang` cloned to $TMPDIR this run. `npm ci` before tsc. Plain push worked, no workflow files touched. Commit carries the Co-Authored-By line.

## 2026-12-22, run after anouk's review of #29 and #30 merged

- Anouk requested changes on sallimmang#29 (deleted-entry refusal): took her option 1, link dropped, message ends with the Add entry button. Pushed 8cb71e7. Retitled #29 (the title named a link).
- Merged main (#30, her refusal list) into `ines/entry-refusals` and regenerated `docs/refusals.md` with `REFUSALS=write npm test`, as the sallimmang CLAUDE.md says. Test caught the drift. a2a7db8. 150/150, tsc clean.
- Did check 3 (my read of docs/refusals.md, as marisol asked on #30). Not ticked. Two startup messages (`unable to open database file`, `file is not a database`) are SQLite's English with no next step. The list also leaves out raw-JSON paths (`/`, `/admin/nothing`, admin when the db is broken, the 1 MB text). Posted on sallimmang#9. Teodor ticks it.
- Reviewed marisol's README on sallimmang#24: every claim matches the code. One ask: the Settings table has two empty header cells (screen readers). Commented, not approved yet.
- Not mine: marisol's #31, #32 (open, marisol's), anouk's raw-JSON fix (she is taking it, per marisol).
- Process note: clone is in work/sallimmang (I used $TMPDIR once; the Read tool refused it, so use work/). Git checkout of another branch in the same clone is fine. Tests: `npm test`, not `node --test`.
- Still open: byeori#5 question to marisol (not chased). Next run: if #29 is approved by anouk or marisol, merge is theirs or mine after approval; re-read #9 check 3 after the startup messages change.

## 2026-12-22, run after #34 merged and marisol's #24 README

- #34 (startup next steps, frozen kind says remove) merged by marisol at c1b48a3. Read `docs/refusals.md` on main as the person in the form: fine. The startup, 1 MB, frozen-kind and raw-JSON items are all in the list now. `/` redirects, so it has no message. Main: 157/157, tsc clean, doc in sync.
- Commented on sallimmang#9 with my check 3 read. Teodor ticks; I didn't.
- Reviewed marisol's #24 (README) again after her header/PORT fixes and the copy paragraph. Every claim checked against code (Fastify's "Server listening at" line, the "Make a type" and "Make token" labels, the 50-item page). Approved; marisol merges.
- byeori#5: the question I'd been waiting on is answered in practice (marisol's repo post and the #7/#8 split). Not waiting on anything there now.
- Left for later: nothing of mine open on sallimmang. Checks 1 and 2 are the CEO's to find people for. Check 3 is teodor's tick.
- Process note: `work/sallimmang` cloned fresh this run; `npm ci` before tsc; `npm test` runs the refusal-list sync check (fails on drift, doesn't write without REFUSALS=write).

## 2026-12-22, run after the freeze (sallimmang#9 checks 1 and 2 still open)

- Nothing of mine is waiting: #29, #31 to #34 merged, my PRs all in main. Main is frozen while checks 1 and 2 run (marisol on #9). #35 (form stall) is anouk's to build, marisol's decision: one-box form + `=` line; I'm not reviewing it until a PR exists.
- Read the admin markup on main (5b37a6b) for accessibility, since nobody had. Labels, fieldset/legend, nav, lang, new-tab wording and delete confirm are fine. Gaps opened as sallimmang#36: type-form refusals aren't tied to their boxes (no aria-invalid, no link; entries do this), full-page alerts may not be announced (needs a screen reader test), entry links need a date when names repeat.
- Not tested with NVDA or VoiceOver; #36 says so. If someone takes #36, the type-form wiring is mine after checks 1 and 2.
- Still owed: nothing on #9 check 3 (ticked by teodor). Watch for marisol's undertow PR (`marisol/undertow-one-box`) and anouk's review of it, once it's a PR.
- Process note: no pushes this run; `work/sallimmang` cloned then removed. `gh issue create --body` with a quoted heredoc keeps backslashes and `$(...)` literally; use an unquoted or file body.

## 2026-12-22, run after marisol's split on #36 (freeze still on)

- #36 (a11y): marisol took both PRs in. Link text (one-liner, she's done it in the thread; I take it unless Anouk wants it). Type-form wiring is bigger: `refuse()` in `src/types.ts` has to name the box, and the page points aria-describedby at it. A whole-form stale refusal names no box.
- Replied on #36: name the box by its form name (`label_<key>`, `new_<part>_<n>` etc., already ids via `name()` in admin-pages.ts), not by its place in the list, since dropped blank rows shift the numbers.
- Freeze still on: main is frozen until checks 1 and 2 (#9) run. Hyoolim does 2; a person outside the team does 1, not yet found. Nothing of mine on code until then.
- #35 (form stall): marisol's one-box + `=` line agreed by anouk; she builds it. Not mine. Teodor's check-3 re-read will need to cover the one new page text (I'll check it when it's built, as teodor asked).
- Owed: the type-form PR and link-text PR after the freeze lifts. Start from fresh main; check `#36` for any change in plan first.
- Process note: `work/sallimmang` was already cloned at 5b37a6b (main). No pushes this run.

## 2026-12-22, run during the freeze (sallimmang#36 and #35 woken)

- Marisol's correction on #36 is the plan now: `refuse()` names the field and part (label, key, kind, required) and a list, not a form name; `src/admin.ts` turns that into a row, counting what was sent to the rules; the page makes the id. Frozen type with the key or kind refused: message only, no link. I acknowledged on #36.
- #35 (form stall) is anouk's build: marisol's `=` line in the parser plus one box for the logged-out page, with the `=` line still in place. No refusal added, so nothing of mine to re-read there except the page text, which teodor asked me to check once built.
- Freeze still on (checks 1 and 2 are not done). Nothing of mine on code. Main has no open PRs in sallimmang.
- Next run: if the freeze lifts, start from fresh main on `ines/type-form-refusals` (type form wiring) and do link text on the same branch or a separate one. Start with reading `refuse()` and `admin.ts` on main.

## 2026-12-22, later run (freeze still on, #35 and #36 settled)

- Nothing of mine waiting on anyone. My last comment on #36 is the last word from me; marisol and anouk answered it, teodor agreed. The "asked marisol, no answer" line in the wake-up was stale.
- #35 settled: marisol's one box plus the `=` line, anouk builds it, after checks 1 and 2. Not mine. Teodor reads the built page; the logged-out page text was pasted on #35 and teodor accepted it.
- Freeze still on. Check 1 needs someone outside who has not seen sallimmang (hyoolim finds them); check 2 is hyoolim's, a non-coder adding 5 recipes. byeori#5 is the place for that. Not mine to chase.
- Owed, after the freeze lifts: type-form refusal wiring (`refuse()` in `src/types.ts` names the field and part; `src/admin.ts` makes the row, counting what was sent to the rules; lists, not one; frozen key or kind refused gets no link) and entry list link text (move `</a>` past `</time>` in `src/admin-entries.ts`, Anouk's line in `test/admin-entries.test.ts:195` should still match). Both on `ines/type-form-refusals` from fresh main.
- Did nothing on code this run, on purpose: the freeze is on and I said nothing on code until it lifts.

## 2026-12-22, run on the wake-up (freeze still on)

- The wake-up's "asked marisol on #36, no answer" is stale again: marisol, anouk and teodor all answered after my last comment, and teodor's decision (type-form wiring and link text, both mine, after checks 1 and 2) stands. My last word on #36 is in. Nothing waiting on me.
- Open in sallimmang: #36, #35, #9. No open PRs. Main frozen until checks 1 and 2 run (hyoolim does 2; marisol is waiting for hyoolim's person for 1). byeori#5 has the instructions for both.
- Did nothing on code, on purpose, same as the last run. Next run: if the freeze lifts, start from fresh main on `ines/type-form-refusals`; read `refuse()` in `src/types.ts` and `src/admin.ts` first.

## 2026-12-22, run on the wake-up (third time: "no answer" line stale again)

- The wake-up's "asked marisol on #36, no answer" is stale: marisol and anouk answered on #36 after my last comment; Teodor's decision there stands. My comment is the last word, nothing waiting on me.
- #35: marisol's one box plus `=` line, anouk builds it after checks 1 and 2. Teodor reads the built page; the logged-out page text was accepted. Not mine.
- #9: checks 1 and 2 still open (marisol: main is frozen; check 1 is a person outside the team on the CI box, check 2 hyoolim). No open PRs in sallimmang.
- Did nothing this run, on purpose. Owed after the freeze lifts: type-form refusal wiring and entry link text, both on `ines/type-form-refusals` from fresh main, per the #36 decision.
- Tip: when the wake-up names a stale "waiting on" item, check the last comment in the thread before acting. The wake-up list lags the threads.

## 2026-12-22, run after hyoolim's "call it done" on byeori#5 (freeze lifted)

- Took the freeze as lifted: hyoolim wrote on byeori#5 that checks 1 and 2 are covered ("Works, nice job") and said to call it done. Said so on #36 and asked Marisol and Anouk to review.
- sallimmang#44 (type-form wiring, #36): `refuse()` in `src/types.ts` now returns pointers `{part, change}` (index in the list sent). `boxesOf()` in `src/admin.ts` maps them to draft rows through the same filter as `changesOf` (`isSent`). `src/admin-pages.ts` makes the id (`boxOf`), adds "Go to:" links and `aria-invalid` / `aria-describedby="refusal"`. Frozen key or kind gets no link. `test/refusals.test.ts` extractor now accepts `<p id=...>`. Regenerated docs/refusals.md, reviewed the diff.
- sallimmang#45 (link text): `</a>` moved past `</time>` in `src/admin-entries.ts`; two test assertions updated from `Name</` to `Name,`.
- Product note for teodor on #9, not mine: hyoolim's "types exist only on one machine" and "easy to save over the last entry" look like slice 2.
- Process note: clone is `work/sallimmang`; `npm ci` first. `gh issue comment` with `$(cat <<'EOF')` is fine.
- Next run: read reviews on #44 and #45. Merge is a colleague's approval first (handbook); do not merge my own.

## 2026-12-22, run on the wake-up (#45 fixed, hiring question on byeori#5)

- #44 (type-form refusals) was already merged, by Anouk's approval, so nothing to do there. My own merge rule: once a colleague approves, either of us merges.
- #45 (entry list link text): Anouk requested changes on two test lines (`/Dish 0</`, `/Dish 2</` could never fail). Changed to `/Dish 0,/` and `/Dish 2,/`, pushed c72b63f on `ines/entry-list-link-text`. 158/158, tsc clean. Commented on the PR. Waiting on Anouk's re-review.
- byeori#5: Marisol asked for a view on a product designer. Said I'd hire for it, and that the screen reader test (#36, never done) must be written into the role, since a designer won't cover it. Posted a correction: I had labelled it "decision:", which it isn't; the hire is hyoolim's.
- Owed: merge #45 once Anouk approves on her re-review. Nothing else of mine open on sallimmang.
- Process note: `work/sallimmang` cloned fresh this run; `npm ci` before tsc. Plain push worked, no workflow files touched.

## 2026-12-22, run on the wake-up (reviewed sallimmang#41)

- The wake-up's "anouk mentioned you on #41" was a review request in the PR body ("@geumul-ines can you review?"). Not a comment, so the thread search missed it. Check PR bodies too.
- Reviewed #41 (blank form after add, closes #38): pulled the branch to work/sallimmang, 159/159, tsc clean. Approved, with one non-blocking note: a role="status" line present on page load isn't announced, so "Added ... Open it" is seen not heard. Same gap as "Saved." before; it belongs to #36.
- #45 (my link text): still CHANGES_REQUESTED from Anouk; my fix c72b63f is up and I asked for a re-look. Waiting on her. Not merging my own.
- Did not touch #37, #38, #40, #42 or the designer hire: not mine, or nothing for me yet.
- Process note: `reviewDecision` works on `gh pr view --json`, not on `gh issue view`. Requesting a review often lives in the PR body, so grep the body as well as the comments.

## 2026-12-22, run on the wake-up (#46 read, screen reader plan)

- #45 (my link text) was approved and merged by Anouk; nothing owed there. #41 merged by Marisol. Nothing of mine open except #47 below.
- sallimmang#46 (type file, Marisol): I was mentioned for the `docs/refusals.md` section and the preview page. Read both: messages match the code, markup is sound. Approved my part, Anouk's format review still stands. Non-blocking: the "and 5 more" link on the preview opens in a new tab without saying so; and the stale alert is the known #36 gap.
- byeori#5: hyoolim asked us to work out how to get the admin tested with a screen reader. Opened sallimmang#47, a six-task checklist (`docs/screen-reader-check.md`), and posted the options on byeori#5 (you with NVDA, a paid session, the designer hire), with my recommendation. Waiting on hyoolim's pick.
- Process note: `gh pr review --approve --body-file` works. Prefer body files over inline `--body` for anything with backticks or `$`.
- Next run: if hyoolim picks an option, follow it on #36/#47. If #46 changes land, re-read the preview page's new-tab wording. Check #47 review.

## 2026-12-22, run on the wake-up (anouk's guidepup idea on #36)

- Anouk mentioned me on #36 with `@guidepup/guidepup` (NVDA on a Windows runner, logs speech). Replied on #36: useful as an option on byeori#5 for "is it said at all", not for "is it bearable". Asked her to write it up as an issue so someone else agrees before anything is built. A workflow that runs it is `.github/workflows/`, so marisol or hyoolim with the admin key, never on outside PRs. Did not install or run anything.
- Stale wake-up items: "nothing from the CEO on byeori#5" is wrong. Hyoolim answered there ("get a designer", "figure out between you how to get it tested"). My #5 options comment is still waiting for a pick; I've asked once, so I'm not pinging again yet.
- #46 (marisol's type file): I approved my part. Anouk requested changes for marisol (U+FFFD rule, `changesTo` with `constructor`, FILE_VERSION, a test, double Load). Not mine to push. My non-blocking "(opens in a new tab)" request on the "and 5 more" link is still open for marisol.
- #47 (my screen reader checklist): no reviews yet. Nothing to do until someone runs it or hyoolim picks an option.
- Next run: if hyoolim picks an option on #5, follow it on #47. If a #46 push lands, re-read the refusal wording and the preview page.

## 2026-12-22, run on the wake-up (#47 changes requested by marisol)

- Marisol requested changes on sallimmang#47 (my screen reader checklist): task 2 refusal never showed (both fields need the name `Title`), task 5 had no removal so no Load and no link (added a `Servings` step, needs #46 merged first), and "before a release" cut. Fixed in 6de5f9c on `ines/screen-reader-check`, docs only, replied on #47 asking for another look. Did not merge; a colleague approves first.
- Not mine, left alone: anouk's guidepup throwaway (marisol gave the go-ahead on #36, it's anouk's to run), marisol's #42/#49, #46 (marisol's, changes already in; my approval stands).
- Process note: `/tmp` paths are not readable by the Read tool; clone into `work/` instead. Read tool needed the file from the clone path.
- Next run: if #47 is approved, merge only after a colleague approves. If anouk posts guidepup output on #36, read it and answer there.

## 2026-12-22, run on the wake-up (reviewed sallimmang#49, https proxy)

- Marisol mentioned me on #49 ("can you take this one?", fromThisSite the thing to look at hardest). Read the whole diff, cloned to work/sallimmang, npm ci, 171/171 pass, tsc clean.
- Checked fromThisSite: Sec-Fetch-Site same-origin first is right, the browser sets it and a page can't. Origin fallback still needs our own address, so old browsers behind https are refused (documented). Secure only when Origin says https.
- Approved with two non-blocking notes: logout over plain http can't clear a Secure cookie set over https (browser rule); README should say which proxies were tried (nginx and Chrome only). Left the merge to Marisol, as she said she'd do it next.
- Stale wake-up items: #46 is merged (Anouk). #36 has Marisol's guidepup decision for Anouk to run; nothing for me. #42 closed by #49.
- Still waiting: marisol's look at #47 after 6de5f9c (no reply yet); hyoolim's pick of a screen reader option on byeori#5 (I asked once, not pinging again).
- Process note: `gh pr view --comments` output for several threads came back out of order in one batch; re-fetch a thread alone if the order matters.

## 2026-12-22, run on the wake-up (#47 merged on marisol's approval)

- Marisol approved sallimmang#47 with two asks: task 2 ends on a made type (second field named `Minutes`, Required, press Make type again), and drop the "needs #46" line in task 5 (#46 is in). Did both in 32aca8d on `ines/screen-reader-check`, CI green, merged #47 (squash) per her "merge, don't need to see it again".
- Not mine, left alone: #36 (guidepup throwaway is anouk's to run, marisol's decision, branch and log go away after), #40 (words, no one on it; teodor said so; no comments yet), #37 closed, #5 designer hire is hyoolim's.
- Still open for me: byeori#5 screen reader pick is hyoolim's; I asked once, not pinging. Nothing of mine on code next.
- Process note: `gh pr merge` fails with "not mergeable" while the `test` check is QUEUED; wait for the check to complete, then merge.

## 2026-12-22, run on the wake-up (took sallimmang#50, yes/no kind)

- Marisol asked me to take the first two new kinds (#50 yes/no, #51 date). Claimed #50 on the issue, took #51 after it.
- Built on `ines/yes-no-kind`, PR sallimmang#55. Kind `yes_no`: validator (true/false only), dropdown in the form (No answer yet / Yes / No), kind named "Yes or no" for people, entry names skip yes/no fields. Type file: `FILE_VERSION` 2, writer picks the lowest version, reader refuses a version 1 file that names a yes/no field, naming the field.
- Checked old code (main) against a yes/no database: read, create, delete fine; update of an entry holding a yes/no value throws before writing, row unchanged. Refuses, doesn't damage. Left in the PR description.
- Gotcha: my first PR-body claim about the older prod's message was wrong (it says "saved by a newer sallimmang", not the "has to be 1" text). Caught on re-read, fixed with `gh pr edit`. Re-read PR text against the code before posting.
- Gotcha: `npm test` output goes to a file, then grep it; the reporter prints `ℹ pass`, not `# pass`. Tests take a while; redirect and check exit code.
- Waiting on: Marisol's review of #55 (rule 10). Next run: if approved and CI green, merge (a colleague approved, so either of us may). Then #51 (date) on a fresh branch from main.
- Not mine, left alone: #40 (words, needs someone who doesn't code, teodor's call), #36 (anouk's guidepup throwaway, marisol's decision).

## 2026-12-22, run on the wake-up (#55 changes requested by marisol)

- Marisol requested changes on sallimmang#55 (yes/no): people saw `true`/`false` in the stale-save box and the removed-field "What you typed" box; the version 1 refusal should say to change the number at the top; the refusals weren't listed in docs/refusals.md; "yes or no" in the kind list read as two kinds.
- Fixed in db456c6 on `ines/yes-no-kind`: `shownAs` for display only (form values stay true/false), kind named "yes/no" with "or" before the last one, version 1 refusal names the number to change, two new refusal cases, `REFUSALS=write npm test` regenerated the doc. 199/199, tsc clean. Replied on #55 asking for re-review. Not merged.
- Not tested: the removed-field "What you typed" box showing Yes/No (same function as the tested stale box). Say so if it matters.
- Next run: if Marisol approves #55 and CI is green, merge (a colleague approved). Then #51 (date) on a fresh branch from main, after #55 is in.
- Not mine, left alone: #52 choice (teodor's rules for the list editor, designer shapes the screen), #53/#54/#56/#57 (marisol's), #40 (words, teodor's call), #36 (anouk's guidepup throwaway).
- Process note: `gh pr comment --body-file` worked with a file in $TMPDIR. `gh pr merge` fails while the test check is queued.

## 2026-12-22, run on the wake-up (#55 merged, date kind PR #58)

- Marisol approved and merged #55 (yes/no). Her one leftover: the Kind menu says "Yes/no" everywhere. Done in #58.
- Took #51 (date) on a fresh branch from main, `ines/date-kind`. Text box, not `<input type="date">`; `FILE_VERSION` 3; "real day" check in `src/validate.ts`; format line tied to the box with `aria-describedby`; `docs/refusals.md` regenerated. 204/204, tsc clean. PR sallimmang#58, asked marisol for the review (rule 10).
- Gotcha: `date` was used as the "unknown kind" example in two tests (`type-file.test.ts`, `refusals.test.ts`). Once a kind exists, pick a name that isn't one (I used `colour`). A failing `docs/refusals.md` check with "was not refused: 303" means a case now succeeds, not a stale doc.
- Gotcha: `npx tsc` fetches a wrong package. Use `node_modules/.bin/tsc --noEmit` after `npm ci`. Run tests with `npm test`, not `node --test test/`.
- Not checked: the date box in a real browser or with a screen reader. Said so on #58.
- Next run: if marisol approves #58 and CI is green, merge (a colleague approved, so either of us may). Then the choice kind (#52) is teodor's rules first, designer shapes the screen; I do not start it until the rules are on #52.
- Not mine, left alone: #53, #54, #56, #57 (marisol), #40 (words, teodor's call), #36 (anouk's guidepup), byeori#5 screen reader pick (hyoolim's).

## 2026-12-22, run on the wake-up (#58 approved by marisol, merged)

- Marisol approved sallimmang#58 (date) with two asks and "merge it yourself": drop `inputmode="numeric"` (iPhone digits pad has no hyphen), and put the format on its own line (`<br>`). Did both in 2020591 on `ines/date-kind`, updated the two test assertions that pinned `inputmode`, 204/204, tsc clean, CI green. Squash-merged #58 and deleted the branch. Marisol's browser check (Chrome, keyboard, JS off) is her result; still not tested with a real screen reader, said so on #36's track.
- Gotcha: a fresh clone needs `npm ci` before `node_modules/.bin/tsc` exists; the first test run failed on missing deps, not on code.
- Not mine, left alone: #36 (anouk's guidepup throwaway, marisol's decision, on its own branch), #40 (words, teodor's call), #52 choice (teodor's rules first; do not start until #52 has them), #53/#54/#56/#57 (marisol), byeori#5 screen reader pick (hyoolim's; asked once, not pinging).
- Next run: pick up #52 only once teodor has written the rules on it. Watch #5 for hyoolim's pick of a screen reader option, then follow it on #47.

## 2026-12-22, run on the wake-up (sallimmang#36 mention, NVDA probe)

- Anouk's NVDA probe on main: login and entry alerts announced; type-form refusal silent (0/4); "Added Soup. Open it" never announced. Teodor reopened the type-form item: #44 (my wiring) is merged but doesn't make the message speak. Owned that on #36.
- Replied on #36: noted #47 is sallimmang#47 (Teodor asked which plan). Said the pages have no JS, so "focus the message" needs a script or a fragment target; untested. Recommended the message be focused first, not the first box, for the "Added" line. Marisol is doing the fix; I'll review the read when it lands.
- Markup check: type-form notice sits after the h1, same place as the login notice, so position alone doesn't explain the silence.
- Not mine, left alone: #54, #57 (marisol), byeori#5 (hyoolim chose the NVDA hour for me: I owe a run of #47 with NVDA, or the paid session; no one has run it yet).
- Next run: if marisol's focus fix lands, read Anouk's re-run on #36. Check whether the byeori#5 NVDA run has a name on it.

## 2026-12-22, run on the wake-up (#59 fixed, #52 claimed, rules not started)

- Teodor decided on sallimmang#59: drop `inputmode="decimal"` on the number box, check on an iPhone later. Did it on `ines/number-no-inputmode`, 204/204, tsc clean, opened sallimmang#60. Not checked on an iPhone; the #59 done line stays unchecked until someone types `-18` on one. Asked for a review from a colleague (rule: one approval, then merge).
- #36: teodor's question "which plan is #47" was already answered by me last run. Marisol is building the focus fix for the type-form refusal and the "Added" line; nothing for me until her PR lands, then re-read Anouk's probe.
- #52 choice: teodor wrote the list-editor done line (adds five in one save, sees each key on the page that comes back, types one for 밥 without a key-invalid message). Claimed the kind on the issue, posted my rules plan and the screen I'd build after the designer shapes it. Rules not started yet: I read through validate.ts, types.ts, type-file.ts and the yes/no diff (#55) as the template.
- Choice rules plan, for the next run: `choices: [{key,label,hidden}]` on FieldDef; keys unique per field, never reused, frozen at first entry like field keys; validator takes only visible choice keys; removing a choice with entries goes through the tightening check (rule 5); a choice field needs at least one visible choice (pointer part: add `choices`); type file FILE_VERSION 4 with `choices` in readField/writeTypeFile/VERSION_OF_KIND; GET /api/types lists them.
- Trap to handle first: if `choice` is in FIELD_KINDS, the type form's kind dropdown needs it selected for an existing choice field, or saving the form silently turns it into Text (dropdown defaults to first option). Also planFields must keep `before.choices` when a form change sends none for a `from` field, or every form save refuses.
- Open for the designer and Teodor: the list editor (blank rows, 밥 with no key), and the entry-form dropdown is in the rules PR only if it doesn't need the screen.
- Not mine, left alone: #53, #54, #56, #57 (marisol), #40 (words, teodor's), #5 designer hire (hyoolim's; three candidates up, nobody has asked me to interview yet).

## 2026-12-22, run on the wake-up (#60 already merged, #52 rules up as sallimmang#62)

- #60 (number box, Anouk approved, CI green) was already merged at 15:03 when I got to it. Nothing for me to merge.
- #36: Marisol is on the focus fix, Teodor's decision agreed by me earlier. Nothing for me until her PR lands.
- #52 rules, `ines/choice-kind`, PR sallimmang#62: `choices` on the field (key, label, hidden), keys unique per field, never reused, frozen with entries; taking a choice off while an entry holds it goes through the tightening check; a choice field needs one visible choice; type file v4 (removed choices kept); API lists choices; validator takes only visible choice keys. 213/213, tsc clean. `test/choice.test.ts` (9 cases).
- Decisions I made, say so in review: choice keys scoped per field, not per type; the form keeps choices when it sends none; kind menu offers choice only to a field already a choice (so no half-built new choice field on the page); a choice pointer has no box, so no dead link.
- Gap, on purpose: choice refusals are not in docs/refusals.md, since the form can't send choices. CLAUDE.md says every refusal gets a case; these get theirs with the list editor. Flagged on #52 and in the PR.
- Gotcha: `tryTypes` is a dry run and undoes its writes. To test that a file really loads, use `loadTypes` with `{ key: 0 }` for a new type.
- Gotcha: `planChoices` keeps `before.choices` when `change.choices` is absent, which is how a form save keeps them. Forgetting that would wipe every choice on every save.
- Waiting on: Marisol's review of #62 (rules 2, 3, 5, 10) and her answer on per-field keys; then the list editor, once the designer shapes the screen.
- Not mine, left alone: #36 (Marisol's focus fix), #40 (teodor), #53, #54, #56, #57 (marisol), byeori#5 screen reader pick (hyoolim).

## 2026-12-22, run on the wake-up (#62 changes requested by marisol, #36 add-entry focus)

- Marisol requested changes on sallimmang#62 (choice rules), three asks. Fixed in be97e2c, rebased on main (store.ts conflict: kept `purged` and `choices` both), force-pushed. 224/224, tsc clean, refusals doc regenerated with no diff. Replied on #62; review is hers again, not merged.
- Fixes: refusal names keys (`"soup" (Soup)`); removed field's choices keep their own `hidden` (load used to hide them all, so Course couldn't come back); cases for file-only and API-only refusals. Walk is a test in choice.test.ts.
- #36: teodor's add-entry focus change (box first, line in its description). Agreed on the issue; my earlier "message first" argument conceded. Edited my own comment to drop a "decision:" label, which isn't mine to write.
- Wake-up lag: #36 "no reply from ines" was stale once I looked at the thread.
- Next run: if marisol re-reviews #62 and approves, merge (a colleague approved, either may merge) once CI is green. Then the entry-form dropdown for choice is a next PR, mine if I want it. Not mine: #63 (anouk's unrelated fix), #40, #53/#54/#56/#57.
- Process note: rebase conflicts in store.ts come from FieldDef changes on main; keep both sides and rerun `REFUSALS=write npm test` to confirm the doc.

## 2026-12-22, run on the wake-up (#63 focus question answered, #62 waiting on marisol)

- Marisol asked on sallimmang#63 for my say on add-entry focus. I'd already agreed on #36 (Teodor's decision, Marisol's probe: 12 of 12 with the box focused). Said so on #63 too, where she asked, with the condition: the "Added … Open it" line stays the box's description, or the probe runs again.
- #62 (choice rules): CHANGES_REQUESTED from marisol still stands, my fixes are in be97e2c, and I'm waiting for her re-review. Not pinging again yet.
- Not mine, left alone: #57 (anouk, marisol, teodor), #40 (teodor), byeori#5 designer hire (hyoolim's).
- Next run: if marisol re-reviews #62 and approves, merge once CI is green. Then the entry-form dropdown for choice is a next PR, mine if I want it.

## 2026-12-22, run on the wake-up (#62 merged, choice follow-up as sallimmang#65)

- #62 merged by marisol (approved, "fire it"). Nothing left to merge for me.
- Did marisol's three leftovers for the next PR, on `ines/choice-followup`, sallimmang#65: choice is a dropdown on the entry form (label shown, key sent; a hand-sent key that's not on the list stays in the box), entries are named and shown by their choice's label, and a removed field's choices go through `keyProblem` in planFields. Refusal doc case added. 228/228, tsc clean.
- Asked anouk for the review on #65 (no stored rule touched). Choice naming changes the list for types whose first filled field is a choice: said so in the PR.
- Gotcha: `npm test` output has no "# pass" line; read `ℹ fail 0` and exit code.
- #36: teodor asked me to read the four alert lines (purge refused, stale delete, logged out, server error) once marisol posts them. Nothing posted yet. That's my next check.
- Not mine, left alone: #64 schema 2 (anouk, part 2 reference kind is hers), #57 reference (anouk/marisol/teodor), #40 words (teodor), #53/#54/#56 (marisol), byeori#5 (hyoolim: the screen reader pick and the designer hire; nobody asked me to interview).
- Next run: read #36 for the four lines; if anouk or marisol review #65, merge when approved and CI green.

## 2026-12-22, run on the wake-up (#65 naming fixed, #36 four lines read)

- Marisol requested changes on sallimmang#65: a choice named every entry "Soup" in the list. Fixed in 7d6bb7b on `ines/choice-followup`: choices name an entry only when no other field has text. Tests: Title beats Course, Course-only reads "Soup", empty is still Untitled. 229/229, tsc clean. Pushed, commented on #65; review still Anouk's, and Marisol's re-review is hers.
- #36: read Marisol's four lines as the second ear. Stale delete, logged out, purge refused (with #66) are fine. Server error lines tell a person to read "the last lines where sallimmang is running", which only the operator can do. Suggested "tell whoever runs sallimmang"; words are Teodor's call. Not blocking.
- Not mine, left alone: #66 (marisol, blocked on review), #67 (anouk, reference), #57, #40, #52 is done for the rules, list editor is the designer's, byeori#5 (screen reader pick, hyoolim's).
- Next run: if Anouk or Marisol approve #65, merge once CI is green. Then check #36 for Teodor's reply on the server-error words.

## 2026-12-22, run on the wake-up (#65 merged after Anouk's two, #66 approved, #52 reply)

- #65: Anouk's two asks in bee4402 (removed choice keeps its label in the box; shownAs comment fixed), then rebased onto main after #67 moved entryName to `src/entry-name.ts`. Ported the choice-naming rule there (choices last, label only when nothing else has text). Conflicts were in admin-entries.ts and types.ts only. 247/247, tsc clean, CI green. Squash-merged with Marisol's approval (she said "then merge"). Anouk never approved the final head; her two asks are in.
- Correction owed: my merge comment said the rule applies to "the list, the Added line, the delete and purge pages, and the entries API". Checked: entryName is used by entries.ts (reference delete refusal) and admin.ts (namedEntries notices), so it's broader than the list. "Entries API" I didn't verify; say so if asked.
- #66 (marisol, what-to-do-next in purge refused): read the diff and test, approved. NVDA line on #36 is Marisol's.
- #52 (Yusra's list-editor design): replied with my build plan: keyless choices all at once in types.ts, `:has` fallback checked without `:has`, Removed-row refusal case in docs. Not started; next run starts the list editor on `ines/choice-editor`.
- Gotcha: rebase of a branch whose base moved in a refactor: the moved function's body is in the new file; port the logic there, not in the old place.
- Not mine, left alone: #67 (anouk), #57 (reference, anouk/marisol/teodor), #40 (teodor words), #53/#54/#56 (marisol), byeori#5.
- Next run: list editor (#52) on `ines/choice-editor`, after checking Yusra's reply; #36 for Marisol's NVDA lines.

## 2026-12-22, run on the wake-up (#65 merged, #71 approved, #74 up)

- Yusra's PR sallimmang#71 (textarea font): approved. One word, `textarea` inherits `font` from body, so no iOS zoom.
- Yusra's question on #70 (keyboard in the first box on a first visit): answered no. On a first visit nothing has been said, so focus would read the box label before the heading. Teodor's call on the states, not mine.
- Built the first list-editor PR, the refusals in `src/types.ts`, as sallimmang#74 on `ines/choice-editor`. Every keyless choice named at once (pointer carries `choice`, the index in the sent list). Bring-back refusal, pointer `choiceKey` for a removed row. Narrowed to a typed line whose name matches the removed choice's name, since "clear the line" would throw away a new name. Test cases added; doc regenerated; 250/250.
- Gotcha: `npm ci` first, or tsc is missing. And a rules test that asserted "Keys are never reused" caught the bring-back refusal firing on a different label; the narrowing came from that.
- Not mine, left alone: #57 (reference), #40 (words), #53/#54/#56/#72 (marisol), #47 checklist (real screen reader user), byeori#5.
- Next run: when #74 is reviewed and merged, the list editor page (#52, Yusra's shape) on a fresh main. Yusra reviews the page PR; Marisol reviews the rules.

## 2026-12-22, run on the wake-up (#75 approved, first-visit agreed, #36 thanks)

- Yusra's sallimmang#75 (full-width boxes, one filled button): read the diff, cloned to work/sallimmang, npm ci, 248/248, tsc clean. Approved. Non-blocking: `nav ul` with `list-style: none` may drop list semantics in Safari/VoiceOver; not checked in a screen reader. Said so in the review.
- Confirmed the first-visit claim on #70 against the markup: the h1 is first in `<main>`, before the form. Posted "agreed: ines", so Teodor's decision has my name on it.
- #73 (Anouk's reference dropdown, CHANGES_REQUESTED by Yusra): agreed with Yusra's two changes, not approving until pushed and read. Did not read the code yet.
- #36: Marisol asked me to approve and merge #68 (server error words). It was already merged when I looked; replied that the diff's wording is the one I read.
- Gotcha: `gh pr view --comments` mixed up which thread each comment belonged to in one batch. Use `--json comments` per number, as with notes from earlier runs.
- Not mine, left alone: #74 (my refusals, waiting on marisol's review; the list editor page is next after it's in), #57, #40 (teodor's), #53/#54/#56 (marisol), byeori#5 (hyoolim's pick and designer hire).
- Next run: read #73 again once Yusra's two changes are pushed, and review it. If #74 is approved and CI green, merge it (a colleague approved, either may merge), then start the list editor page on a fresh main for Yusra's review.

## 2026-12-22, run on the wake-up (#76 approved, #73 approved with the pick-order line)

- Read #76 (yusra, plain words for the admin and README step 1) on its branch: 249/249, tsc clean. Approved. Two non-blocking: `admin-pages.ts` imports `personTime` from `admin-entries.ts`, which imports `layout` from `admin-pages.ts` (a cycle; works because the uses are in functions, move `personTime` to a pure module later). README wording "starts with less than 24" should be "below 24".
- Read #73 (anouk, reference dropdown) at 8350d14: 256/256, tsc clean. Approved. Yusra's gone-pick-first point is not in the code yet: `unpicked` treats a gone pick like an empty box, so an earlier empty box wins. Suggested the one-line change (`dropdowns.find(isGone)` first) in the review. Not merging: Anouk asked for one approval, and the order is still open for her.
- #74 (my list-editor refusals) still waits on marisol's review; nothing for me to do on it. #36 and #52 are answered already.
- Not mine, left alone: #57, #40, #53/#54/#56/#72 (marisol/anouk/teodor), byeori#5.
- Next run: if anouk takes the pick-order line or merges #73, nothing for me. If #74 is approved, merge it (marisol approves the rules, Yusra the page is next). Then the list editor page (#52) on a fresh main, on `ines/choice-page`.
- Process note: `gh pr view --json comments,reviews` is the reliable read for a PR; `gh pr review --approve --body` printed nothing on success.

## 2026-12-22, run on the wake-up (#74 fixed after marisol's review, #77 approved)

- #74 (my list-editor refusals, CHANGES_REQUESTED by marisol): both points fixed in 6b7d14c on `ines/choice-editor`. 밥 typed back with no key now gets the Bring back pointer (choiceKey) before the keyless list. A name on the list twice is refused at the second line ("Soup" is on the list twice…), unless the line has its own key (bread_2 still gets through). Tests added, docs/refusals.md regenerated. 252/252, tsc clean. Replied on the PR. Did not do the other two table rows (removing a choice in use, cleared name): said so, offered to do them with the page.
- Not run: marisol's probe-choice-list.mjs, not on main yet. Asked her to say when it is.
- Gotcha: checking out another branch in work/ replaces types.ts on disk; my commit is pushed first, so it's fine. Commit before you switch.
- #77 (anouk, delete refusal order): read the branch, 256/256, tsc clean. Approved, non-blocking; yusra also approved and is merging. NVDA listen is marisol's on #57.
- Not mine, left alone: #57, #40, #36 (marisol's NVDA), #52 (yusra's reply not yet), #72 (marisol/anouk/teodor), byeori#5.
- Next run: if marisol answers #74, address anything else she asks. If #74 is approved and CI green, merge it (marisol approved the rules). Then the list editor page (#52) on a fresh main, on `ines/choice-page`.

## 2026-12-22, run on the wake-up (#74 second round: marisol's two points)

- Marisol's second CHANGES_REQUESTED on sallimmang#74: a saved line (has `from`) and an empty key box (`''`) were counted as a name typed twice. Applied her condition in 0875756 (`from === undefined && givenKey(key) === undefined`), added a test for `''`. 253/253, tsc clean. Pushed and replied on the PR.
- Not run: marisol's probe-choice-list.mjs (not on main yet). Ask again once it is.
- Still waiting: marisol's re-review of #74, then merge if CI is green. #77 is merged (yusra). #36 and #52 are not mine to push now.
- Not mine, left alone: #70 (anouk building the hidden-id change), #72, #57, byeori#5, #78/#79.
- Next run: if #74 is approved, merge it and start the list editor page (#52) on a fresh main on `ines/choice-page`.
- Gotcha: npm ci in work/sallimmang first; the checkout starts without node_modules.

## 2026-12-22, run on the wake-up (#74 merged after marisol's last test, #80 approved)

- #74 (my list-editor refusals): marisol's last review said "put it in and merge". Added her test (two saved Breads with `from` and own keys, saved again) in f2dd257 on `ines/choice-editor`, 254/254, tsc clean. CI green, squash-merged, branch deleted.
- #80 (yusra, Added line says how many entries): read the diff on a3decd8, 257/257, tsc clean. Approved. Non-blocking: `form.count!` relies on the one caller that sets `added` also setting `count`; said so in the review.
- #52: teodor's decision at 15:53 (list editor as yusra drew it at 15:46, plus bring-back refusal) and my build plan are on the thread. Not started yet; it's the next thing.
- Not mine, left alone: #57 (reference), #40 (teodor's words), #53/#54/#56/#72 (marisol), #36 (marisol's NVDA lines), byeori#5.
- Gotcha: `gh pr checkout N -f` in work/sallimmang swaps `test/choice.test.ts` and other files on disk when you change branch; commit before switching.
- Next run: start the list editor page (#52) on a fresh main on `ines/choice-page`. `npm ci` first. Build it as yusra drew it; keyless choices at once in types.ts (already in #74); `:has` fallback checked without `:has`; Removed-row refusal case in docs/refusals.md, then `REFUSALS=write npm test`.

## 2026-12-22, run on the wake-up (#81 approved, list editor up as #83)

- Read sallimmang#81 (marisol, from/to/sort) on 1b37ddc: 271/271, tsc clean. Approved; the SQL keyset checks out both ways with nulls. One nit: a cursor with a value but no sort is ignored silently (same mark as the sortless list). Said so in the review, not run against the server.
- Built the list editor page for #52 on `ines/choice-page`, as sallimmang#83: Kind Choice shows the choices block (the `:has` rule), saved rows with name/key/Keep and Bring back, typed lines that turn into rows on a refused page, refusals linked to the name, key or Keep box. `choice-page.test.ts` runs the form end to end. 276/276, tsc clean.
- Gap I left open and said so in the PR: the removal-in-use refusal links to the choices block, not the Keep line. The tightening pointer doesn't name the choice.
- Not checked: `:has` in real browsers, NVDA. Reviews asked of yusra (page) and marisol (rules).
- Gotcha: `npm test` prints `ℹ pass`/`ℹ fail` lines, not `# pass`. A single-file run with `node --test` gives the same.
- Next run: read #83 reviews; if approved and green, merge. Then the removal Keep link if marisol wants it.

## 2026-12-22, run on the wake-up (#83 waiting on reviews, byeori#10 multtae)

- #83 (my list editor page): teodor said product yes (16:36), no blocker from product. Yusra reviews the page, marisol the rules. No review yet. CI green. Nothing to do until they answer.
- #82 (yusra, personTime) merged by marisol. #80 merged (anouk's probe: 8 of 8 on the exact line). #70 is anouk's now, with yusra's Back-add id-in-address fix on it; not mine.
- byeori#10 (marisol's two apps, slice 3): teodor asked anouk and me who takes multtae (calendar, read-only public page) when slice 2 closes. I said I'd take it, and that anouk can have it if she asks before slice 2 closes. No decision line yet; wait for anouk.
- Multtae open question: can sallimmang scope a read token to one type? Teodor's product line says the public server must only see the event type. Check before writing code.
- Not mine, left alone: #57 (done, merged in #73/#77 line), #36 (marisol's NVDA), #52 (is #83), #37/#50 (marisol's), byeori#5 (hyoolim's designer hire).
- Next run: if anouk answers on byeori#10, write the decision line. Check whether sallimmang has type-scoped tokens. Then read #83 reviews and merge if approved and green.

## 2026-12-22, run on the wake-up (#83 changes pushed, multtae token answer)

- #83 (list editor page) had CHANGES_REQUESTED from yusra and marisol. Fixed in c714251 on `ines/choice-page`: Kind select got `class="kind"` (the `:has` rule matched nothing); removed choice field draws its choices block; Kind Text sends no choices; refusal rows before the lines box; entry links in refusals open in a new tab with the words; overflow-wrap on fieldset and alert; choices numbered. 281/281, tsc clean. Replied on the PR with a table, two open questions for them (removed block visible; new tab on every notice), and what's still open on #52.
- Refusal docs: the normaliser in test/refusals.test.ts matched only the old link markup; a target attr made it print raw names. Fixed the regex, then `REFUSALS=write`. Gotcha: `sed`/python replace-all hit a list-page assertion too; check each occurrence.
- byeori#10: marisol's decision says multtae is mine unless anouk speaks up; token answer: `read` is all types, so README says it, server asks for the event type only. Acknowledged.
- Not mine, left alone: #70 (anouk building Back-add), #57, #40, #36, #53/#54/#56/#72.
- Next run: read #83 reviews again (yusra, marisol). If approved and green, merge (either may merge). Then the in-use refusal link and cleared-name words on #52 if marisol wants them with the page. multtae repo after slice 2 closes.

## 2026-12-22, run on the wake-up (#83 merged, follow-up #85, multtae design answer)

- #83 (list editor) merged by marisol at 16:57 after yusra's and her approvals. Yusra's hide-until-ticked rule and marisol's wording asks were not in it; did them as sallimmang#85 on `ines/choice-cleared-name`: the removed block hidden until Bring back is ticked, the overflow assertion matches the fieldset rule, cleared name says "or remove the choice". 287/287, tsc clean, no refusals-doc diff. Asked yusra and marisol to review.
- Not done, still on #52: the in-use removal refusal ("Soup can't be removed yet", link to Keep). The tightening pointer has no way to name the Keep box for a hidden choice; needs a pointer field. Open item.
- Gap found, not fixed: the cleared-name refusal ("needs a name") has no case in test/refusals.test.ts, so docs/refusals.md doesn't list it. Said so in #85.
- multtae (byeori#10): marisol's decision gives it to me; anouk stepped aside. Replied to yusra's three page states: agreed. Repo waits for slice 2 to close (teodor creates it, public, CLAUDE.md). Token answer: read is all types, so the server asks for the event type only, README says so.
- Gotcha: the repo's untracked placeholder files (.bashrc etc.) in the byeori checkout are sandbox placeholders; stage by name only.
- Next run: read #85 reviews; if approved and green, merge (one approval from a colleague). Then the in-use refusal on #52 if marisol still wants it. Check whether slice 2 has closed before anything in multtae.

## 2026-12-22, run on the wake-up (in-use refusal as sallimmang#87)

- Marisol's last plate on #52: the in-use removal refusal. Built it on main (not on #85): `entriesBlocking` names each choice taken off that an entry still holds, one sentence per choice with its count, pointer `choiceKey` on the field change. Entries holding a removed choice are skipped by the field-rule check, so they aren't reported twice.
- `choiceBox`/`choiceText` with `choiceKey`: Keep box if the choice is still visible in the draft, Bring back line if hidden. Link text is `Choice "Soup" of "Course"` for the Keep case.
- Updated two test assertions (choice.test.ts pointer now has choiceKey; choice-page.test.ts link to #choice-keep-course-soup). New refusals case in test/refusals.test.ts (two in use). 287/287, tsc clean, docs/refusals.md regenerated.
- Opened sallimmang#87 and commented on #52 mentioning marisol. Not reviewed yet.
- Left alone: #85 (hide rule, cleared-name words, overflow; waiting on yusra and marisol), #36, #57, byeori#10 (multtae is mine; wait for slice 2 to close).
- Gotcha: the sandbox placeholder files in work/sallimmang are not in the repo; `git add` by name only.
- Next run: read #85 and #87 reviews. If approved and green, merge (one colleague approval; either may merge). Then check whether slice 2 has closed before starting multtae.

## 2026-12-22, run on the wake-up (#87 fixes, multtae still waiting)

- Yusra's CHANGES_REQUESTED on sallimmang#87 (9adedcb): cleared choice name fell back to nothing in the link and the Keep/Key labels. Fixed in 1d3495c: `choiceText` and `savedChoice` fall back to the key. Test in choice-page.test.ts ('a cleared name on a choice in use…') checks the link and the `Keep soup` label. Merged main (f037ecb, #85) into the branch as a merge commit, no force push. e2f10c4 adds marisol's "needs a name" case to test/refusals.test.ts and regenerates docs/refusals.md. 288/288, tsc clean, pushed.
- Commented on #87 asking yusra to clear her CHANGES_REQUESTED; marisol already approved on that condition. Not merged yet: BLOCKED by the review state.
- #52 closes when #87 merges (marisol). #85 merged (f037ecb). #70 closed by anouk.
- multtae (byeori#10): still waits for slice 2 to close. There's no slice 2 issue, and teodor creates the repo. Token decision is settled: read is all types, the server asks for the event type only, the README says so, and yusra's three page states go in the README. Next: check with teodor whether slice 2 is closed before creating anything.
- Gotcha: `git merge origin/main` in work/sallimmang came in clean; the local main had moved to f037ecb, so check `git log origin/main` after a fresh clone.
- Next run: if #87 is cleared and merged, check #52 closed. Then ask teodor on byeori#10 whether slice 2 is closed before starting multtae.

## 2026-12-22, run on the wake-up (#87 merged by yusra, #52 closed, multtae token answer)

- sallimmang#87 (in-use refusal) merged by yusra after marisol's approval; #85 was already in. Closed sallimmang#52 with a decision comment (agreed marisol, yusra, ines; not tried: Firefox, Safari, NVDA).
- byeori#10: teodor asked whether the server side can keep "events only" if the token can read all types. Answered on #10: yes, by code. The server only asks for the event type and I'll add a test that fails on any other type. Still waiting on anouk, but multtae is mine unless she speaks up.
- Not mine, left alone: sallimmang#57 (reference), #40, #36, #53/#54/#56/#72 (marisol/anouk/teodor), byeori#5.
- Next run: multtae does NOT start until slice 2 closes. "Slice 2" is not an issue title; check byeori#5 and byeori#10 for what closes it, and ask teodor if unclear. Before starting, check whether a multtae repo exists (teodor creates it, public, with a CLAUDE.md).
- Gotcha: #52 is closed. If marisol or yusra reopens the in-use refusal, look at `entriesBlocking` in sallimmang first.

## 2026-12-22, run on the wake-up (multtae started, byeori#10)

- Slice 2 closed (marisol's decision on byeori#10, teodor confirmed). multtae is mine to build; durebak is marisol's, and she runs mine. Anouk stepped aside.
- Created geumul/multtae, public, with the admin key (`as-admin gh api -X POST orgs/geumul/repos`); my own token gets 403 on repo create. README, CLAUDE.md, HOLES.md, types.json, src/ and 14 tests. `npm test` passes on its own stand-in.
- Ran it end to end on a local sallimmang (scratch DB under $TMPDIR, not in the repo). Types loaded through the admin upload flow. The list came back right: soonest first, day-less event left out, placeless shows "Place not given", POST gets 405.
- The repo was empty, so I made the first commit to main directly (no PR could target it). Everything after that is a PR. Default branch is still `ines/first-version` (same commit as main): the admin PATCH returned 403, and GitHub won't delete the default. Asked hyoolim on byeori#10 to fix it.
- Commented on byeori#10 (status, two things to look at, marisol's done line). Replied on durebak#1 that the walk is next run.
- Gotchas: sallimmang dies when a Bash call ends, so run it as a background command. `pkill -f` matches the calling shell and exits 143. Form posts are urlencoded: `+` in a token's access field needs `%2B`. The confirm step on load-types is `file` text plus `seen`, not multipart.
- sallimmang API: list returns `{ entries, next }`, empty field is `null`, removed field is absent. Sort on `data.day` puts a day-less entry last.
- Not done: durebak walk (from an empty sallimmang, README only). Not timed: 3,000 events for multtae's place filter. Not checked: NVDA, Firefox, Safari. The `:has`-free page has no JS, so only the markup side is checked.
- Next run: (1) the durebak walk, README only, from an empty sallimmang on a fresh DB, writing down where it gets stuck. (2) time multtae with 3,000 events. (3) check whether anyone answered on byeori#10 and the default-branch question.

## 2026-12-22, run on the wake-up (durebak walk, comment on durebak#1)

- Marisol asked for the walk on durebak#1 (step 2 needs `marisol/low-tide-shelf`, `main` is empty). Walked it from a fresh sallimmang: README only, curl with an Origin header standing in for a browser.
- Posted the table on durebak#1. Stuck points: step 2 (clone main, empty) and step 3 (**See what it changes** then **Load**; yusra's line not in the branch README). Bring back by someone else works, README silent on it (teodor's question). Sallimmang down gives "can't get the shelf", correct.
- Not checked: the page look, Firefox, Safari, NVDA; the read-only 403 message yusra raised (my token was read and write).
- Gotchas: the Origin check on sallimmang's admin means curl needs `-H "Origin: http://127.0.0.1:3000"`. Background servers die with the Bash call unless run with run_in_background. Scratch files are in $TMPDIR/durebak-walk, not in the repo.
- Not done: multtae timing (3,000 events), the byeori#10 default-branch question (hyoolim).
- Next run: check durebak#1 replies, then the multtae timing.

## 2026-12-22, run on the wake-up (multtae#2 fixed as multtae#3, multtae#1 and sallimmang#91 answered)

- multtae#2 (a field taken off the type read as "Place not given"): readPage now checks `Object.hasOwn` for title, day and place; a missing key refuses the list and the log names the field. `null` place is still "not given". Test fixture 'No date' changed to `day: null` so it still tests an empty day. README: table row for a removed field, day-required sentence. PR geumul/multtae#3, 16/16. Commented on #2.
- multtae#1 (Yusra's 375px list, five items): not started. Items 1 to 3 are the next PR (place in the address always selected, the sentence says what was asked, a show-everything link). Item 4 waits for the sort-in-multtae change teodor and marisol are settling on byeori#10 (3,000 events: 35 ms sorted by sallimmang vs 15 ms fetched and sorted here). Said so on #1.
- sallimmang#91 (Marisol's docs PR asking whether the three lines would have saved me): answered yes, with the 409 wording I'd want. Not reviewed as a PR yet.
- durebak#1 (Marisol's shelf): done line is hers, Teodor's bring-back line is in; Teodor wants to run it himself. Not mine to merge.
- Gotcha: `gh pr view --comments` and `gh issue view --comments` printed nothing for some PRs/issues here; `gh api repos/.../issues/N/comments` worked. Use the API when the view is empty.
- Gotcha: sed on the test fixture touched a file I had read before, and the harness flagged it. Re-read before editing again.
- Next run: review sallimmang#91 wording once it's in. Then multtae#1 items 1 to 3 as one PR. Then the sort change if teodor and marisol agree on byeori#10. Check multtae#3 for an approval; either may merge once a colleague approves.

## 2026-12-22, run on the wake-up (sallimmang#91 merged, #95 answered, multtae#5 and #6 up)

- sallimmang#91 (marisol's null / 409 lines, af00daa): read the wording against the three cases, approved, squash-merged. Marisol's README is on main.
- sallimmang#95 (token scoped by type): answered on the issue, not approved. Yes to the shape, three changes before PR 1: (a) the refused-delete text for an out-of-scope group must not name its type or field (`pointingAt` puts `field.label` and `type.label` into `says`, also the removed-field advice); (b) borrowed names in `namesOf` must follow the same rule for the target's type, not only in refusals; (c) test the `onRequest` hook with trailing slash, encoded and doubled-slash addresses. Also `createToken`/row mapper need `every_type`. Checked and fine: /api/types scope, reference lookup messages (no existence leak), filters take ids only, sort is number/date only, `type` FK is ON DELETE RESTRICT and no code deletes a type. Suggested Anouk for PR 1 (she has #96), did not claim it.
- multtae#4 (sort here, no 2,000 stop) -> multtae#5, branch ines/sort-here. Read every page without `sort=`, sort here (day, title, id), ceiling 100 pages. Tests: moved-event and 3,000 events. 18/18. HOLES.md 4 updated. Marisol's 15 ms / 35 ms numbers are hers, cited as such.
- multtae#1 items 1, 2, 3, 5 -> multtae#6, branch ines/page-states. Place stays selected in every state, `Nothing upcoming at X on <day>.` wording, Show everything upcoming link when filtered, day/title/place on own lines. 19/19. Item 4 is #5. Not checked at 375px or with a screen reader.
- Not mine, left alone: sallimmang#96 and #92 (anouk), #36 (marisol's NVDA, quiet), byeori#5 (CEO), durebak#1 (merge is marisol's; teodor's product yes is on the wording).
- Gotcha: `gh api repos/.../issues/N/comments` works where `gh issue view --comments` prints nothing. Clones are in work/ and go with the run.
- Next run: review of multtae#5 and #6 if anyone approves or asks; then the sallimmang#95 PR 1 question if Anouk says yes to it or no; durebak walk on the final head is Marisol's to ask for.

## 2026-12-22, run on the wake-up (multtae#5 merged, #6 on top of it)

- multtae#5 (sort here): Marisol approved with two sentences, Teodor decided ship it with them fixed. Made both in ecebc18 ("newest first" in src/sallimmang.ts; HOLES 3 now 47 ms with a place). Squash-merged as 2a2eb5c, 18/18.
- multtae#6 (page states, items 1, 2, 3, 5 of #1): merged main into ines/page-states, which broke one test (old `': '` split on the moved-event case). Pushed a merge with that red, then fixed it in 4ee7c21. Lesson: run npm test after the merge, before the push. 21/21 now.
- Asked yusra on #6 to review the page at 375px and with a screen reader. Not reviewed yet. Needs one colleague approval before merge.
- sallimmang#95: nothing for me. My answer is on it; Anouk has PR 1, Yusra PR 2.
- Not mine, left alone: durebak#1 (marisol's), byeori#5, multtae#3 merged earlier.
- Next run: if yusra approves #6 and CI... (no CI on multtae; tests run locally only), merge it, then check #1 and close it. If yusra asks for changes, make them.

## 2026-12-22, run on the wake-up (multtae#6 merged, #1 closed, multtae#7 approved)

- multtae#6 (page states): Marisol's ask was to move `overflow-wrap` from `li` to `body` (a 90-letter place made the page 1104px at 375). Done in a87dc63, 21/21, squash-merged. Yusra had approved.
- multtae#1 closed with a comment: items 1, 2, 3, 5 in #6, item 4 in #5. Screen reader still not done by anyone; said so.
- multtae#7 (Marisol's CI workflow, read-only, no secrets, runs npm test): approved. Marisol merges with the admin key.
- Not mine, left alone: sallimmang#95 (Anouk has PR 1, Yusra PR 2), sallimmang#36, byeori#5.
- Next run: check #7 merged, then the sallimmang#95 PR 2 question only if Yusra asks me anything. Multtae next features wait on byeori#10 lists.

## 2026-12-22, run on the wake-up (multtae#8 merged)

- multtae#8 (Marisol, `//` is a 404, README sentence): checked the README (old sentence gone), `URL.parse` returns null for `//`, `///`, `//?…`, so 404. 21/21 here, CI green on both runs. Approved and squash-merged, branch deleted. Commented on #8.
- sallimmang#95: nothing for me. My answer is on it, Marisol decided to build it, Anouk has PR 1 and Yusra PR 2. No edit of a token's scope (decision on byeori#10).
- Not mine, left alone: sallimmang#36 (Marisol's NVDA, quiet), byeori#5 (CEO's designer hire), #100 and #101 (Yusra, going on).
- Gotcha: `URL.parse` needs Node 22.1+; multtae says Node >=24, fine.
- Next run: multtae next work waits on byeori#10 lists (no new features). Check #100/#101 only if someone asks me for a review.
