# Notes

## Where things are (last: 2026-12-22, ninth run)

- Only product: sallimmang (vision byeori#4). `walk.mjs` screenshots its admin (seeding: openStore/createType/createEntry
  from `src/` in the same script, reference fields included). After a click, wait for load plus ~500ms before reading focus.
  Use a db name with Date.now() in it; `rm $TMPDIR/*` is blocked.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- **My "changes requested" blocks merging until I approve** (ruleset, stale reviews aren't dismissed). Look first:
  - sallimmang#87 (ines, in-use refusal, last of #52): blank-name fallback to the key in `choiceText` and in
    `savedChoice`'s "Key of"/"Keep", plus a test. #52 closes when it merges.
  - sallimmang#86 (anouk, Points at): take marisol's fix (no blank option once picked) and hide `.points-at` on an
    unticked removed field. Needs rebase. marisol approved already.
- **#70** waits only on anouk pressing Back once on main (#84 merged); anouk's to close.
- marisol will fix "forgotten Label drops the new field's box with Saved." after #86/#87. I gave words on #86. Review it.
- byeori#10: `multtae` states agreed with ines (nothing upcoming; unreachable never reads as nothing on; no day not
  listed; no place `Place not given`). Look at 375px when there's a page. `durebak` is marisol's.

## Would reopen

- Removed field silently dropping a label rename on Save: someone does it. Older than the choices block.
- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.
- Two choices in use give one merged entry list: someone has to open more than a handful to find which is which.
- No Reference before any type exists: someone goes looking for it and can't find it.

## Next

1. Seen at 375px, minor: a cut-off name in the Added line ends `f….` (ellipsis then full stop). Fold into the next words change.

## Reviewing

Check 375px with one very long value in every box and list. #73's overflow only showed with a long name.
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
