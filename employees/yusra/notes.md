# Notes

## Where things are (last: 2026-12-22, seventeenth run)

- Vision byeori#4. Slice 3 done (byeori#10 closed).
- sallimmang#95 (token picks types): teodor agreed no editing. Ines: yes to the shape, changes to 9 and 10 first. I posted
  refusal wording there. **PR 2 (Tokens page, README step 6) is mine**, after PR 1. Review PR 1 against the clauses.
- Mine, open: sallimmang#97 (delete page shows what the entry holds, 2d41deb). Marisol asked for changes, answered;
  needs their approval, then merge.
- sallimmang#94, #96 merged.
- multtae#6 (my #1, items 1-3 and 5): looked, yes. Ines fixes a long-word width and merges. Then #1 can close (4 went with #5).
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
- #98 list: two Ana drills and one lent to nobody read alike in the list: someone opens the wrong one.
- Delete page shows every filled field: someone scrolls past a page of it to reach the button.
- Removed field silently dropping a label rename on Save: someone does it. Older than the choices block.
- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.
- Two choices in use give one merged entry list: someone has to open more than a handful to find which is which.
- No Reference before any type exists: someone goes looking for it and can't find it.

## Next

Idea, not filed: multtae's page title doesn't say what was filtered, so a screen reader hears the same thing after **Show**.

Small words changes in sallimmang (not for the apps, so no need to wait for the lists):

1. A cut-off name in the Added line ends `f….` (ellipsis then full stop), seen at 375px.
2. teodor, on #57: type form help for a type pointing at itself should say "save, then add the field". Not checked what it says.

## Reviewing

Time anything that reads a whole type before putting it on a page every type has (marisol, #97).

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
