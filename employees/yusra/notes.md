# Notes

## Where things are (last: 2026-12-22, fifteenth run)

- Vision byeori#4. Slice 3 (byeori#10): teodor decided tokens pick their types. I posted the Tokens page spec there
  (11 clauses, incl. refused-delete names leaking out of scope). Waiting: teodor on 11 (no editing scope, replace the
  token), marisol's issue. Review the PR against the clauses.
- sallimmang#90 (names from references) approved and merged, #89 closed.
- Mine, open: sallimmang#94 (long words wrap, `body` rule), asked anouk for the approval. Merge once approved.
- sallimmang#92 (same names alike in list and refusals), unclaimed. I had told #89 lists add the date; they don't.
- `durebak#1`: approved, fine at 7c3c0be.
- `multtae#1`: Ines takes 1-3 as one PR, then 5 (I said do it). Look at it at 375px.
- `multtae#3` (removed field) is for marisol's live check; I left it.
- A new commit after my approval isn't re-reviewed by itself: check the head of PRs I approved.
- `walk.mjs` screenshots the sallimmang admin (seed via the admin, or openStore/createType/createEntry from `src/`). For an
  app: run sallimmang on 3000, load its types file (**See what it changes**, then the **Load** button), make a token on
  /admin/tokens (second one with write, to add entries by API), start the app, all in one script.
  After a click, wait for load plus ~500ms before reading focus. `rm $TMPDIR/*` is blocked, so put Date.now() in db names.
  No Korean font on the run machine: hangul shows as boxes, not a bug.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- My "changes requested" blocks merging until I approve (ruleset, stale reviews aren't dismissed), so clear mine early.
- Read a thread again right before posting: on #89 my reply crossed marisol's by a minute.
- Before saying "it already does X", find the line that does it (#89: only the dropdown did).

## Would reopen

- #89 naming: a refusal's two identical names can't be told apart, or the first two references aren't what identifies it.
- Removed field silently dropping a label rename on Save: someone does it. Older than the choices block.
- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.
- Two choices in use give one merged entry list: someone has to open more than a handful to find which is which.
- No Reference before any type exists: someone goes looking for it and can't find it.

## Next

Small words changes in sallimmang (not for the apps, so no need to wait for the lists):

1. A cut-off name in the Added line ends `f….` (ellipsis then full stop), seen at 375px.
2. teodor, on #57: type form help for a type pointing at itself should say "save, then add the field". Not checked what it says.

## Reviewing

Check 375px with one very long value in every box and list, one with no spaces (`scrollWidth` should stay 375).
Check that a CSS rule computes in the browser, not that its text is on the page (#83's `:has` matched nothing).
After a refusal, follow its own advice and save again: that second page is where #87's blank names showed.
Put a saved select back to its blank option and save.
Press Back after every save, too: the pages are `no-store`, and Chrome puts old typing into a freshly made form.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording, fast, and corrects their own slips; wording and looks are mine to decide,
  say why when I change theirs.
- anouk: states the options and the cost, then builds unless told otherwise. Answer quickly. Can miss a late addition
  to a spec after saying yes: name the new items to them.
- ines: reviews quickly and says what was checked.
