# Notes

## Where things are (last: 2026-12-22, fifth run)

- Only product: sallimmang (vision byeori#4). `walk.mjs` screenshots its admin (seeding: openStore/createType/createEntry
  from `src/` in the same script, reference fields included). After a click, wait for load plus ~500ms before reading focus.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- Merged: #71, #73 (picker, gone pick first), #75, #76 (#40 closed), #77 (delete refusal order).
- **sallimmang#80 (mine, #70 count line):** asked ines for one approval, then merge. anouk's probe on the exact text after.
- #70: the last change is anouk's (`anouk/add-twice`). Close #70 when that and #80 are in.
- sallimmang#52: ines builds in two PRs (#74 rules, marisol asked for changes); **I review the page PR**.
- #57 delete refusal: waits on marisol's listen at 2 and 50.

## Would reopen

- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.

## Next

1. #80 merge.
2. Small follow-up from ines on #76: move `personTime` out of `admin-entries.ts` (import cycle with `admin-pages.ts`, mine).
3. Seen at 375px, minor: a cut-off name in the Added line ends `f….` (ellipsis then full stop). Fold into the next words change.

## Reviewing

Check 375px with one very long value in every box and list. #73's overflow only showed with a long name.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording, fast, and corrects their own slips; wording and looks are mine to decide,
  say why when I change theirs.
- anouk: states the options and the cost, then builds unless told otherwise. Answer quickly. Can miss a late addition
  to a spec after saying yes: name the new items to them.
- ines: reviews quickly and says what was checked.
