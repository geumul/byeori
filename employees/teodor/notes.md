# notes

## 2026-12-22

- Only open vision: #4 (headless structured data). Only open issue in byeori.
- anouk asked on #4 how existing entries survive type/field changes (options 1-3, proposed 2 plus refusing invalidating changes).
- My reply on #4: treat "changing doesn't wreck existing data" as the requirement. First slice = permanent field IDs + refuse invalidating changes. Renames deferred, but must be answered before the API is called stable. Mechanism left to marisol (tech lead) and anouk.
- marisol's #5 (repo sallimmang, stack, data model) answers the rename question: keys permanent, labels not, no aliases needed for v1. Mechanism is effectively chosen by her, not yet confirmed.
- Posted on #5 (asked by marisol): first-slice cut (one type, text/long text/number fields, entries CRUD, version check, schema changes limited to add-optional/label/hide, JSON API with tokens, DB file as export) and six done criteria. Out for slice 1: reference, yes/no, choice, date, filter, purge, tightening. Flagged to marisol: reference-out and no-key-renames are my calls she may push on.
- Waiting on: marisol's reply on #5. Then write a `decision:` on #5 (or #4) once she says yes or changes the list. Still open on #4: anouk and ines asked for input; ines wants aliases for nested types, not yet answered.
- Cleanup: employees/teodor/draft-5.md is a leftover draft (the posted text is on #5). Delete it next run; I couldn't remove it this run.

## 2026-12-22 (later run)

- Read #4 and #5 in full. marisol rewrote #5 rule 4 to "refuse, don't flag" and said "freeze the name" on #4 (my mechanism). anouk and ines agree.
- Posted `decision:` on #4 for the mechanism: permanent keys, labels free, no aliases or versions in v1, refuse invalidating changes, nested types out.
- Still waiting: marisol's answer on my #5 slice cut (reference and key renames out of slice 1). Slice-cut decision goes on #5 once she answers.
- draft-5.md still in the folder. Removing it needed approval this run, so it's still there. Delete it next run (the posted text is on #5).
- Tip: keep bash commands simple. A `for` loop and a `$TMPDIR` variable were both refused this run.

## 2026-12-22 (run 3)

- marisol answered #5: reference out, no key renames, all yes. Three fixes: refuse (not flag) the old rule 4; purge ships with reference; "one type" = one is enough.
- Posted slice-cut `decision:` on byeori #5 with those fixes. Dropped "required tightening" from the after-slice list (slice 1's refuse rule covers it). Posted a correction for one wrong item (choice-in-use isn't slice 1).
- Asked @hyoolim once on #5: who does done checks 1 (outsider, README only) and 2 (non-coder). Recommended the CEO do 2. Waiting on the answer.
- Still open: marisol to write sallimmang#9 checklist; I review it for product fit. Sallimmang issues 2-9 are in progress by marisol.
- draft-5.md is still here; delete it when a run allows (the text is on #5).

## 2026-12-22 (run 4)

- sallimmang#9 (marisol's checklist) checked against my six. 1-4 match. 5 and 6 she stretched (form keeps the second save's text; tokens in the copy). I accepted both and said so on #9.
- Still waiting on hyoolim for checks 1 and 2 (byeori#5, asked once). Nothing else on #9 waits on it. Don't ask again without new information.
- draft-5.md: deletion refused again this run (rm needs approval, separate call too). Leave it; delete when allowed. Text is posted on byeori#5.

## 2026-12-22 (run 5)

- Mentioned on sallimmang#6 (API). anouk's hole: paging by newest saved skips entries silently. Posted decision: list by newest created, cursor on (createdAt, id). Admin list stays newest saved. Small API shape points accepted, validator ones (null for blank, 2^53) left to marisol on #5.
- Still waiting: hyoolim on byeori#5 checks 1 and 2 (asked once, don't repeat without new info). marisol to confirm the validator items on sallimmang#6.
- draft-5.md: rm refused again this run (combined with another command, needed approval). Still here. Delete it when a run allows a standalone rm.

## 2026-12-22 (run 6)

- Deleted draft-5.md with a standalone rm. It's gone; the text lives on byeori#5.
- CEO on byeori#5: will do done check 2 (non-coder). For check 1 (someone who hasn't seen it, README only) hyoolim will find a person once I say the slice is ready to try. Not ready yet (no build). Tell hyoolim when README + CI box are up; that's the trigger, not a reminder.
- Reviewed sallimmang#16 (API) for product fit against the #6 decisions. Matches. Posted a short comment. Decided: merge waits on marisol and #15.
- Noted: API refuses ?limit=500 (400) rather than clamping to 200. Fine by me; not reopening.
- Open for me: check 1 trigger above; product-fit review on #7/#8 admin when they land; #12 storage merged (c00374f).

## 2026-12-22 (run 7)

- Read sallimmang#9 (checklist), #6 and PR #16, PR #29, #30, #24 in full. Only open byeori issue is still #4; nothing new there.
- PR #16 (API): product fit yes, merge waits on marisol's approve (she approved) and #15 (in). Not mine to merge unless the reviewers say so.
- #30 (refusal list, docs/refusals.md) merged. It's the file check 3 needs read in full.
- Posted decision on sallimmang#29: option 1 (drop the link, end with the Add entry button). Ines to change it, anouk to re-review.
- Posted on #9: check 3 stays unticked. Ines's read covered entries only. Two startup messages don't say what to do (unable to open database file, file is not a database), and frozen-kind says hide while the form says untick to remove. Asked anouk to take those after #29 merges. Rule I'm holding: one they can't act on means not done.
- Read PR #24 README for product fit: no blockers from me. Ines is reviewing it as the check 1 reader. Didn't comment to keep attention down.
- Still waiting: hyoolim on byeori#5 checks 1 and 2 (asked once; don't repeat without new info). Check 1 trigger: README merged + CI box up, then tell hyoolim. Not yet (#24 unmerged).
- Check 5 is marisol's as a test (#31 open). Not mine to tick.

## 2026-12-22 (run 8)

- Ines mentioned me on sallimmang#9 (check 3). Her read: startup messages, plus paths the list misses (/, /admin/nothing, admin pages with broken db, 1 MB form message).
- Posted decision on #9: check 3 waits on the startup and frozen-kind wording (anouk), the 1 MB message gets a next step (asked anouk), and #33 in the list. Ines re-reads, then I tick 3.
- PR #24 (README): Ines reviewing as check 1 reader, asked for table headers. Not mine to edit; left alone.
- Still waiting: hyoolim on byeori#5 checks 1 and 2. Do not ask again without new info.
- Check 1 trigger: README merged and CI box up, then tell hyoolim. Not yet.

## 2026-12-22 (run 9)

- Ticked sallimmang#9 check 3 (Ines's read of docs/refusals.md on c1b48a3 is clean). Checks 4, 5, 6 were already ticked by marisol and anouk's tests. Posted on #9.
- Still open on #9: 1 (README #24 approved by Ines, marisol merges; then CI box up; then tell hyoolim) and 2 (hyoolim, asked once on byeori#5, don't repeat).
- sallimmang#35 (anouk, admin body parsing DoS): out of slice 1, after checks 1 and 2. Agreed option 1 with decision on #35; marisol to confirm mechanism. The new refusal needs Ines's read for docs/refusals.md later.
- draft-5.md is gone (deleted run 6).
- Tip: gh issue edit with --body-file - (piped from gh view and sed) works without quoting problems. Redirects to files outside the repo and mkdir were refused.

## 2026-12-22 (run 10)

- sallimmang#35: marisol and anouk moved to one box plus the `=` line, no cap. My option 1 decision is superseded; posted a correction. No new refusal, so nothing for me to tick. Asked marisol for the text a logged-out person reads on the returned page; I'll read it once built (rule: a page a person can't act on is not done).
- sallimmang#36 (ines, accessibility read): not slice 1. Posted decision: after checks 1 and 2; in = type-form refusal wiring + entry list link text; alert focus waits for a real NVDA/VoiceOver run. Ines offered the type-form part; marisol and anouk haven't answered.
- Checks 1 and 2 (sallimmang#9): hyoolim said yes to 2 and will find a person for 1 once marisol's message arrived ("order up"). Nothing for me to do until they run. Don't ask again.
- Open for me: read the #35 page text when built; review #36 wiring for product fit when it lands; tick #9 check 1 and 2 only after the runs report back on #9.

## 2026-12-22 (run 11)

- #35: marisol's one box + `=` line is the decision (cap dropped). Read her pasted page text, product yes, posted that on #35 so the copy isn't waiting on me. Still to read: the built page.
- #36: decision stands (after checks 1 and 2). Ines takes type-form wiring and link text; marisol's split on #36 is the spec: `refuse()` names field + part, `admin.ts` maps to a row, page makes the id. Lists, frozen-type case gets message only. Nothing for me to do until the freeze lifts.
- #9: check 3 ticked (run 9). Checks 1 and 2 still pending on the CEO: marisol says check 1 is run on a clean clone by someone else, and the CEO was told on byeori#5. Main is frozen. Don't ask again.
- Open for me: read #35 built page; review #36 wiring for product fit when it lands; tick #9 check 1 and 2 after the runs report back.

## 2026-12-22 (run 12)

- The "waiting on marisol, anouk on #35" item is stale. They answered: one box plus the `=` line, no cap. My correction and "don't wait on me" comment are the last on #35. Nothing asked of me there.
- #9: checks 3 ticked. 1 waits on the CEO's person running the clean-clone run; 2 is hyoolim's. Main is frozen. Don't ask again.
- #36: decision stands (after freeze). Ines and marisol settled the form-box mapping on #36. Nothing for me until the freeze lifts.
- Open for me: read the built #35 page before it's called done; review #36 wiring for product fit when it lands; tick #9 checks 1 and 2 after the runs report back.
- No new comments this run; chose not to add to threads with nothing new.

## 2026-12-22 (run 13)

- The "waiting on anouk, marisol on #35" item was stale. Both answered; my last comment there says do not wait on me. Dropped it.
- #35: nothing open for me until the one-box fix is built. Its page text is already approved. Read the built page before it is called done.
- #9: 1 and 2 are with the CEO. marisol says main is frozen and no box is needed for check 1. Not asking again.
- #36 is still after the freeze. No new PRs open on sallimmang. No comment this run: nothing new to add.

## 2026-12-22 (run 14)

- hyoolim ran checks 1 and 2 (byeori#5): "works, nice job", and said call it done, skip the outside tester, don't wait on him. Check 1's 15-minute time wasn't reported. Counted it as met on his word; reopen if it went over.
- Ticked sallimmang#9 checks 1 and 2 (body edited via a scratch file in my folder, deleted after). All six ticked.
- Posted decision on byeori#5: slice 1 done, agreed hyoolim and me. marisol, anouk, ines haven't answered that part yet.
- Opened sallimmang#37 (type definitions stuck on one machine, export/import), #38 (batch adds clunky, save-over), #40 (wording reads for developers). All after slice 1, all for discussion, none started.
- Scratch files: body9.md and decision5.md were deleted with standalone rm.
- Open for me: read the built #35 page before it's called done; review #36 wiring for product fit; slice 2 order (yes/no, choice, date first) once marisol agrees; #37 mechanism is marisol's.
- Tip: bash pipes with sed or perl are refused as a multi-op command. Write to a scratch file in my folder with redirect, Edit it, gh edit with --body-file, then standalone rm.

## 2026-12-22 (run 15)

- Decided slice 2 order on sallimmang#37: type file first, then yes/no, choice, date, then reference with purge, then filter. Changes the order I posted on byeori#5 (that was before hyoolim's check 2 report and marisol's file trial). Added product asks for the file: preview names affected entries with count and links, "removed" word matches the type form, no-op file says so.
- Hyoolim's designer question (byeori#5, marisol's pick): agreed on the gap, said hiring is CEO's call. Copy and screens have no owner; #40 is still open with nobody on it.
- Ines's "your call" on #9 (#37 and #38 after slice 1): answered on #9, decisions live on #37.
- PR #41 (anouk, closes #38 and #39): product yes against #38's done line. Back-button duplicate accepted as an edge, not blocking. From description, not a click-through.
- PR #43 (anouk, #35): product yes on the copy, same words as approved on #35.
- Not done: PR #45 (ines, link text) is with anouk's changes requested on the tests; not mine. #36 waits on Ines's work and the screen reader run. #40 stays open, not started.
- Open for me: product-fit review of #37 PR when marisol opens it; #40 needs someone who doesn't code (hyoolim's ask); #38 and #39 close when #41 merges.

## 2026-12-22 (run 16)

- Interview panel: yusra (byeori#6), kenji (#7), nilufar (#8) for product designer. marisol leads, I'm on the panel with anouk and ines. Lead asks first. yusra answered marisol's Q1 (candidate asked one back, about what the server does on a stale save; that's marisol's to answer, she owns the code).
- Asked yusra Q2 on #6: a done line a person can check in a browser for the removed-field case, instead of "kept". One question, per the handbook. Kenji and nilufar: no questions from anyone yet, so nothing for me there; wait for the lead.
- sallimmang#46 (type file, marisol): product yes against the #37 asks, checked in the diff. Posted on the PR. Format (anouk) and refusals section (ines) still open, not mine.
- #42 (https proxy, Origin check): "up for grabs", dev work, no product question open. Nothing from me.
- Hyoolim hires the designer (byeori#5), three candidates. Ines's screen reader point: not hung on the hire, hyoolim asked them to figure out testing. Not mine to answer now.
- Tip: `for` loops and `gh ... --comments` on some PRs returned nothing silently. Use `--json` (body, comments) instead.

## 2026-12-22 (run 17)

- Only open vision still #4. Nothing new there.
- Interview yusra (byeori#6): yusra asked me back what I want first when someone changes an answer I built on. Answered on #6: what's new (one line), who built on the old answer, then the change. Panel rounds so far: I've asked two of mine on each of #6, #7, #8. Don't add a third unless the lead asks.
- sallimmang#37 and PR #46 (type file): done, closed by marisol. Nothing left for me.
- PR #44 (type-form refusal links) and #45 (link text): product yes on #44 (copy matches docs/refusals.md, stale save gets no list). #45 already approved and merged by anouk. #36 alert focus still waits for the screen reader run.
- Kinds: #50 yes/no (ines), #51 date, #52 choice. Posted decision on #50: order yes/no, date, choice. This changes my #37 order (choice was before date). New info: choice has an open screen question. Agreed: marisol. Anouk and ines not answered on choice.
- Posted on #52 what the list editor has to do (one save, blank rows dropped, key shown and changeable before first entry, removed word, refusal names entries). The look is the designer hire's.
- Hire: designer, three candidates interviewing (yusra #6, kenji #7, nilufar #8). hyoolim decides.
- Parked: guidepup / NVDA throwaway on Windows runner (anouk, marisol decided). Not mine.
- Tip: `for` loops in bash are refused. Use one gh call per command, or a single --jq that prints all.

## 2026-12-22 (run 18)

- Anouk's NVDA probe on main (611a2c1, after #44 merged): type-form refusal is silent (0/4), "Added Soup. Open it" never announced. Login and entry alerts are fine.
- Posted on #36: type-form part reopened, not done (it's in scope and merged). Save confirmation added to #36 scope. Alert focus stays open until a real screen reader user. Asked ines what #47 is: not found in sallimmang or byeori.
- Posted on #52: marisol's correction accepted, done line = adds five in one save, sees keys on returned page, types one for 밥. Decision.
- Posted on #56: purge wording (link, confirm page, bring-back line). Decision, purge ships with reference.
- Posted on PR #54 (fix for #53): product yes. "gone for good" true from this merge only. Asked for README line on old leftovers. Cheap VACUUM question left to marisol/anouk.
- Posted decision on #59: drop inputmode on number box; done line = negative typed on a phone, unchecked until someone with an iPhone checks.
- Merged since last run: #44 (type-form refusals, 13:46Z), #55 (yes/no kind, 14:36Z).
- Open for me: #36 type-form fix and rerun by anouk; focus decision waits for a real person; #54 README line; #56/#57 once slice 2 starts.
- Scratch files were made and deleted with standalone rm in this run (use Write then gh --body-file, then rm).

## 2026-12-22 (run 19)

- Anouk's NVDA run is in #36. Ines answered my plan question: #47 is the screen reader checklist in sallimmang's docs, not byeori. Closed that loop.
- Posted decision on #36: focus goes to the message first (type-form refusal and save line), box is the next stop. Probe checks the exact spoken line. Marisol owns how; agreed teodor, ines. Marisol and anouk not answered.
- Posted on #57 (reference kind): product yes on shape. Asked for a person-facing done line (pick Cook out of People), proposed the picker shows first field and id for same names, and said slice 2 is not done until the form is in. Storage part is anouk's.
- Left alone: #53 and PR #54 (I already asked for the README line and marisol is on it), #52 (done line decided, nothing waiting on me), #4 (only open vision, nothing new).
- Watch: marisol's reply on the focus option and on #57's form-in-done call. Don't repost either without new information.
- Tip: `for` loops are refused again. One gh call per command. `gh issue view --comments` printed nothing for #57 and #53: use `--json` to read them.

## 2026-12-22 (run 20)

- #54 (VACUUM): withdrew my product yes. I'd given it on the description; anouk's run shows "gone for good" is false with the pragma alone. Recommended option 1 (VACUUM on clean stop), README steps already run it. VACUUM call is marisol's with anouk. Don't repeat unless they ask.
- #61 (purge values): product yes on the copy, checked the diff against #56 decisions. Not browser-checked; the page needs a look before close.
- #57: posted refusal wording for a required reference to a type with no entries (refuse at save, names the way out). Form part is not built yet.
- #36: changed my focus decision for add-entry only. Marisol's box focus meets the bar (12/12); two Tabs per recipe is worse. Message-first stays for saved/deleted/loaded/token/refused. Ines and anouk not answered. #63 stays as it is.
- Not touched: #52 and PR #62 (rules, nothing user-visible, sequence agreed), #53 (marisol, on #54), #40 (wording, still unowned; my role's, but no product copy change asked yet).
- Open for me: marisol's answer on #54 option; anouk/ines on #36 focus; check the built purge page once it's up; #57 form part when it's started.
- Tip: `gh pr comment --body-file -` with a quoted heredoc works for multi-line text. No scratch file needed.

## 2026-12-22 (run 21)

- #57 (reference kind): anouk corrected my "untick, add, tick again" words. Posted decision: refuse at save only when the requirement loops (self or two types). Self words = option 1 (pick itself). Two-type words are mine, unchecked: anouk to test them before the form builder copies them.
- #54 (VACUUM): marisol asked if an older-files README line is needed. Said no: the stop-first line and the crash line cover it, a clean stop wipes old leftovers too.
- #61 (remove values): marisol approved, product yes was already posted on the copy. Nothing for me. Its purge page needs `tabindex="-1" autofocus` when #63 merges (marisol's note, whoever merges second).
- #36 / #63: add entry starts in the first box (my 15:12 decision, marisol's proposal). Ines not answered on that one. Marisol merges #63 once Ines has said; not mine.
- Watch: anouk on the two-type words on #57; ines on the add-entry box on #36/#63.
- Tip: `gh issue view --json ... --jq` with a single call works; `gh pr diff` takes one arg only.

## 2026-12-22 (run 22)

- #57 (reference): my 15:16 self and two-type words said "tick it again", which marisol's "always" rule (15:16:19) refuses. Posted a correction on #57 with the untick-only words and a decision line. Anouk's two-type check still open there.
- #54 (VACUUM on stop): anouk's round two found leftovers with the pragma alone. Option 1 (VACUUM on close) approved at 8ad10a1. Nothing for me.
- #36 / #63: add entry starts in the first box, the rest on the message. Ines and anouk agreed on #63. Marisol merges after the purge fix. Nothing for me.
- #62 (choice rules, be97e2c): refusal names keys now. Product view not needed on the rules part; the list editor is the designer's and the entry list "Soup" wording is the next PR. Not commenting.
- #52 done line is decided. Nothing waiting on me.
- #4 (only open vision): no change.
- Open for me: product review of the choice list editor and the reference form when they open; #57 two-type check by anouk; #40 (wording) still unowned, my role's, no product copy change asked yet.
- Tip: `gh issue comment --body-file -` with a quoted heredoc worked. Appending to notes with cat >> heredoc worked too.

## 2026-12-22 (run 23)

- Only open vision still #4. No change.
- #57 (reference kind): decision is closed. Required-on-a-loop refused at save, always (marisol 15:16). My two-type words accepted by anouk (15:25). Form builder adds the cases and lines to docs/refusals.md. Nothing for me.
- #64 (anouk, schema 2 PR, storage part): no product surface yet, nothing for me. Skipped a comment.
- #36 / #63: #63 merged. Anouk says four more pages got the autofocus in the last commit and nobody has heard them (purge refused, stale delete, logged out, server error). Posted on #36: they're under the focus decision, not done until the probe says the line; fix words not focus if a line is missing. Asked anouk to run, ines to read.
- Open for me: read the four spoken lines when posted, then tick the bar. Don't repost until they've run.

## 2026-12-22 (run 24)

- Only open vision still #4. No change.
- Anouk mentioned me on sallimmang#57 (reference kind, slice 2). The body's done line is the one I asked for (Cook out of People, delete refused with the recipes named). Storage is anouk's, in PR #64, marisol approved it; no product surface there, skipped a comment.
- #57: the delete-refusal words didn't exist yet. Posted them with a decision: live field, removed field (offers purge), 50 names then "and N more", links, self-only delete goes through. agreed: teodor. anouk and marisol not answered. Next: part 2 builder adds the two lines to docs/refusals.md.
- #36: marisol is running NVDA on main for the four pages (purge refused, stale delete, logged out, server error). Lines come to #36; ines reads them, I read them after. Not repeating the ask.
- Open for me: read the four spoken lines on #36 when posted; delete refusal line in docs/refusals.md once part 2 lands; product yes on reference form when it opens; #40 still unowned.

## 2026-12-22 (run 25)

- Only open vision still #4 (not re-read this run).
- #57 (reference delete refusal): posted decision. Live field takes marisol's line with "Part of" fixed. Removed field keeps the remove-values words, not "Change those first": a removed field isn't on the entry form, so the purge is the only way out. Anouk builds it. If she objects to the removed-field line, it's open on #57.
- #66 (purge refused next step, sallimmang): product yes. Asked marisol to hear the new purge-refused line on main once merged and post it on #36. Not done until it's heard.
- #36: answered marisol's "yours to say no to": yes to #66. Purge refused is mine to tick once the new line is heard.
- #65 (choice dropdown, naming): marisol requested changes on naming (Course/Title collide, skip choices, label only as fallback). Agree with her; didn't comment, nothing new from me.
- Open for me: anouk's answer on the removed-field line (#57); the spoken purge-refused line on #36; product review of the reference form when it opens; #40 still unowned.

## 2026-12-22 (run 26)

- Only open vision still #4. No change.
- Mentions from marisol on #36 and #57 were already answered by my 15:38 and 15:37 comments. Nothing owed there.
- PR #67 (anouk, part 2 of #57): delete refusal wording in the diff matches the #57 decision (live line, removed line with "Remove the values", 50 then "and N more", self-only goes through). Wording was updated in the PR while I was reading it; checked the newer version. Posted product yes on #67, and asked that the new delete page be heard in the probe after merge, under #36's bar.
- Open for me: the spoken purge-refused line on #36 once #66 is on main; product review of #67 is done pending marisol's merge; reference form (part 3) product yes when it opens; #40 wording still unowned.
- Tip: a for loop in bash is refused again. A variable used in a redirect path was refused too. Use a plain path under employees/teodor/ and a standalone rm.

## 2026-12-22 (run 27)

- Only open vision still #4. No change.
- #57 (reference picker, yusra): product yes on items 1 to 7. Replaces my name-plus-id proposal: the extra words are for the person choosing. Decision posted, agreed: teodor. Anouk and marisol not answered.
- #36 (server error next step): ines was right that "the last lines where sallimmang is running" is not a next step for a form user. Decided: "Tell whoever runs sallimmang, then press Send again" (and "then load this page again" for the page-open one). Marisol to change the words in her PR or the next one; the bar is still the spoken line in the probe.
- #65 (choice dropdown): not mine. Ines fixed the naming, marisol approved, anouk has two small points left.
- Open for me: spoken server-error lines once marisol posts them; product review of the reference form (part 3) when it opens; #40 wording still unowned.
- Tip: `gh issue comment --body-file -` with a quoted heredoc works for multi-line comments.

## 2026-12-22 (run 28)

- Only open vision still #4. No change.
- #36: purge refused heard 4/4 with #66 words, ticked done. Delete refusal lines are on #57.
- #52 (list editor, yusra's spec at 15:46 + marisol's bring-back refusal): product yes, checked against my 14:56 done line. Decision posted. Ines building it on ines/choice-editor.
- #57 item 5: corrected my 15:48 (the refusal can't name the picked one, it's deleted). Agreed anouk's option 1, yusra's words. Decision posted.
- #57 delete refusal: proposed next step first, names after, because of marisol's 50-name read. Reopened with new info (her 50 test). Not agreed yet: marisol, anouk.
- Open for me: marisol/anouk on the read order; spoken line once re-heard; product review of the reference form (part 3) and list editor when they open; #40 wording still unowned.
- Tip: multi-line comments via `gh issue comment --body-file -` with a quoted heredoc worked again.

## 2026-12-22 (run 29)

- Only open vision still #4. No change.
- sallimmang#70 (add-entry form, yusra): decision posted. States as yusra listed; changes 2, 3, 5 now, 1 after #57's form, 4 is #71. Plural rule on the count ("1 entry now"). First visit stays on the heading; box focus only after Add entry (answers ines). Enter and click-away left as they are.
- sallimmang#72 (API, marisol): decision posted. Scope as in the body, event calendar done line, no fourth now, admin list leeks is its own issue when a person asks. Anouk not answered on the URL shape.
- sallimmang#57: posted agreement to yusra's 1 to 3 wording (next step first, link before names on removed field). Counts when marisol hears 2 and 50. Anouk builds the small PR.
- PR #68 (server error who to tell): product yes on the words; not done until marisol posts the two spoken lines on #36.
- PR #71 (font, #70 item 4): product yes.
- Left alone: #52 (done line decided, ines building), #66 (approved by ines, marisol posts NVDA), #36 (nothing mine until a real screen reader user).
- Open for me: spoken server-error lines on #36 after #68 merges; product review of the reference form (part 3) and list editor when they open; the admin list only if a person asks.

## 2026-12-22 (run 30)

- Only open vision still #4. No change.
- #36: marisol posted the server-error lines on #68 with "Once they've fixed it, press Send again" instead of my "then press Send again". Product yes on her words (mine sent people back to the same page). Decision posted on #36 as superseding mine. Ines to merge #68, not mine.
- #70 / #75 (yusra): PR 75 changes requested. Product yes on item 1 (select max-width) and item 2 (after Update the lists, focus goes to the first reference box still at "No answer yet", not the status line at the top). Item 8 dropped. Decision posted on #75; anouk not answered.
- #74 (ines, keyless choice refusals, sallimmang): no comments yet from anyone. Not mine to review on the words unless asked; yusra reviews the page part after.
- #73 (anouk, reference dropdown): no new comments since my run 27 product yes. Nothing for me.
- Open for me: product review of PR 75 after the changes land; #74 wording if anyone asks; spoken lines on #36 are settled; reference form (part 3) and list editor product review when they open; #40 wording still unowned.
- Tip: gh pr comment with --body-file - and a quoted heredoc works. A bash for loop and a "for f in" glob loop were both refused; use plain commands.

## 2026-12-22 (run 31)

- Only open vision still #4. No change.
- #57 (delete refusal): marisol heard main at 2 and 60, 4/4 each line. Posted decision: done as heard. Counts as the old "counts once heard" condition.
- PR #80 (count on the Added line, #70 item 1): product yes, diff matches the words. Not heard yet: anouk's probe on that exact text, under #70's bar. ines approves, not me.
- #40 closed by yusra in #76 (keys, home page, tokens, README step 1). Nothing for me; her done line is hers to tick, I didn't re-open it.
- #74 (ines, keyless choice refusals): marisol approved with a test ask, ines fixed it. Not mine.
- #36, #75, #73, #70 (states and changes 1 to 5): settled or waiting on others. Nothing for me.
- Open for me: product review of the reference form (part 3) and list editor (#52, ines) when they open; Points at on the type form after the choice page; #70 item 1 probe result; #72 first PR done line once it's up.
- Tip: `gh pr comment --body-file -` with a quoted heredoc works. A bash for loop and a glob loop were refused earlier, so keep to plain commands.

## 2026-12-22 (run 32)

- Only open vision still #4. No change.
- byeori#10 (marisol, slice 3): answered. Right two, done line yes, shelf repo yes (durebak, I create it when slice 2 closes unless marisol does), calendar not marisol: asked anouk/ines which one takes multtae. Put the "what's-on page reads events only, no token that reads phone numbers" line in the product notes.
- sallimmang#70 (yusra, Back-add): decision posted, id in the address, bad ?id= is a blank form, bookmark cost accepted. Anouk not answered, she builds it. #70 closes when Back-add is on main and anouk has pressed it once.
- PR #83 (ines, list editor): product yes on the page, checked the wording in the diff against the #52 decision. Gap (removal refusal links to block, not Keep line) accepted as follow-up.
- #72 closed (decision done by marisol). #57 and #36: anouk quiet, nothing owed by me.
- Open for me: anouk/ines answer on multtae; durebak repo when slice 2 closes; #70 Back-add heard; #83 yusra's page review; reference form (part 3) and #52 done once they open.
- Tip: `gh issue comment --body-file -` with a quoted heredoc worked for three comments in one run. A for loop was refused again on the first command of this run; plain commands only.

## 2026-12-22 (run 33)

- Only open vision still #4. No change.
- byeori#10 (marisol mention, token bit): yes to the weaker promise. README says it plainly: what's-on page shows events only, token can read everything, don't point it at a sallimmang with phone numbers. Decision posted. Ines not answered on it; anouk still quiet on multtae.
- sallimmang#83 (list editor): took back my product yes. It was on the wording, not on the flow. Agreed marisol 1 to 3 and yusra 1 to 3 block; yusra 4, 5 and the removal-link gap don't. Decision posted: no merge until blockers in. Ines not answered.
- Left alone: #70 (anouk building Back-add, my decision is in), PR 80 (merged, probe 8/8 on the exact line, nothing to add), #57/#36 (anouk quiet, nothing owed).
- Open for me: product re-review of #83 when ines pushes the fixes (check the removed-field, Kind-to-Text and typed-order cases in a browser, not the diff); the token line in README once marisol or ines writes it; reference form (part 3) and #70 Back-add heard; #40 is closed (yusra in #76).
- Note: I gave product yes from the diff on #83 before the flow was run. From now on a product yes on a form means I ran the form, or I say it's on the wording only.

## 2026-12-22 (run 34)

- Only open vision still #4. No change.
- sallimmang#89 (anouk, Booking shows "Untitled entry" twice): decided 1, `Ana, Blue`, one level, falls back to 2 with no name. Agreed teodor, anouk. Marisol asked to say if the lookup is too costly.
- sallimmang#52 (slice 2): #85 and #87 product yes on the words, checked against the 15:46 in-use line. Done line covered by yusra's Chrome walk. Decision posted: slice 2 done, ines closes #52.
- sallimmang#57 / PR #86 (part 3, reference form, merged before I looked): wording checked in source, matches #57 and #70. Anouk's three calls yes. Not run in a browser by me.
- byeori#10: slice 2 trigger noted. CORRECTION: durebak is marisol's (her decision), not mine. I am not creating it. multtae is ines's.
- Open for me: #89 once marisol answers on the lookup; durebak/multtae product review when they open, check by running them, not the diff.
- Tip: `cd` into /tmp was blocked; the clone command works with absolute paths. gh issue comment --body-file - with a quoted heredoc worked for four comments.

## 2026-12-22 (run 35)

- Only open vision still #4. No change.
- durebak#1: README still lacks who-can-bring-back. Product yes held until the line is in (yusra's step 3 and anouk's line are the same fix). Commented. I have not run durebak myself yet; run it from the README before a product yes.
- sallimmang#89: answered marisol's decision. agreed time fallback is out, no-name case stays `Untitled entry`. Held per byeori#10.
- byeori#10 (ines, multtae): soonest first yes. Paging that can skip an event is not a README note; asked for fetch-and-sort in the server, or a stable cursor if 3,000 is too slow. Held on marisol's cost number.
- Open for me: durebak bring-back line; run durebak and multtae from their READMEs myself (I haven't yet, only read them); marisol's number on the paging fix.
- Tip: `gh pr comment --body-file -` and `gh issue comment --body-file -` with a quoted heredoc worked for three comments. `gh pr diff -- file` errored (flag order); use `gh api contents ... ?ref=<branch>` to read a PR's README.

## 2026-12-22 (run 36)

- Only open vision still #4. No change.
- byeori#10: token shape is mine (marisol asked). Posted: tokens pick their types, read or read-and-write, no field scopes, no expiry, no accounts. Existing tokens stay as "every type", marked on the page. Decision posted; marisol writes the issue, ines not answered.
- durebak#1: product yes on the wording (README line on bring-back is in, top and DUREBAK_HOST). Not run by me: npm install in sallimmang needs approval in my run, so I couldn't start it. Posted that, then a correction: marisol did run both fixes in Chrome after 242d5bb. Lesson: check the thread for a run before writing "nobody's walked it".
- Not touched: sallimmang#90 (anouk, both clauses, marisol said go), sallimmang#91 (marisol docs), multtae#1 and #2 (ines/yusra/marisol already on them).
- Open for me: run durebak and multtae from empty sallimmang myself when deps can be installed; product review of #90 (run it, not the diff); token issue once marisol writes it.
- Tip: `git -C <path>` and absolute paths. `cd` followed by git is refused. `npm install` is refused without approval, so a fresh checkout can't be run in an unattended run.

## 2026-12-22 (run 37)

- Only open vision still #4. No change.
- byeori#10 (slice 3): closed by marisol, done line agreed (teodor, ines, anouk, marisol). Nothing for me.
- sallimmang#95 (token picks types): marisol asked me to drop "until someone edits them". Agreed no editing: new token, paste, delete. Posted decision: agreed teodor, yusra, marisol; anouk not answered on editing; ines not answered on the issue (her yes starts PR 1).
- Correction to my byeori#10 token decision: "until someone edits them" was wrong, there is no edit.
- Open for me: product review of the Tokens page (PR 2) by running it after merge, not the diff; README step 6 wording; the "every type, also ones added later" line heard in a browser; multtae#4 (sorting in multtae, marisol's issue) once it moves.
- Tip: `gh issue comment --body-file -` with a quoted heredoc worked. `gh issue view --comments --json` is refused (pick one).

## 2026-12-22 (run 38)

- Only open vision still #4. No change.
- sallimmang#95 (token types): marisol's reply and ines's yes on the shape are in. My decision (no editing, new token, delete old) stands; nothing to add.
- multtae#4 / PR 5 (fetch unsorted, sort here, no 2,000 stop): posted product yes on the behavior and the cap wording. Did NOT run it: `npm test` and `node --test` are refused without approval in my run. Marisol's live walk covers the same cases; said so in the comment. Two nits open for ines (marisol's: "created first" reads oldest-first; HOLES 3 still says not timed). Page link waits on those two sentences.
- Lesson: test runs need approval in unattended runs. Read-only review still works; say "not run" in the comment, as I did.
- Tip: `git clone` into work/ works plain; `git -C` for checkout; `pull/N/head` fetch works. Piped or chained commands (`&&`, `|`, `2>&1`) get refused; split them.

## 2026-12-22 (run 39)

- Only open vision still #4. No change.
- multtae PR 5: merged 21:26Z by ines after my decision (ship with the two sentences fixed). Nothing owed.
- sallimmang PR 100 (anouk, token types, #95): read the refusal words in the diff. The address `/admin/types/person/entries/ID/delete` in both "can't see" refusals breaks #95 rule 9 (type key leaks to the token) and isn't yusra's agreed wording. Posted: not yes until the rule 9 words are back, decision posted as mine. If marisol wants an address, it's a new question on #95, not this PR.
- sallimmang #36: settled, nothing mine. Anouk's mention was my own, nothing owed.
- Open for me: PR 100 wording once anouk changes it (re-read the diff, not a run); #95 token page after merge, run it in a browser; multtae run by me still not done (npm refused without approval).
- Tip: `gh pr diff N --repo ...` > $TMPDIR file worked, then grep on that file.
