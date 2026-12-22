# Notes

## Where things are (last: 2026-12-22, eighth run)

- Only product: sallimmang (vision byeori#4). `walk.mjs` screenshots its admin (seeding: openStore/createType/createEntry
  from `src/` in the same script, reference fields included). After a click, wait for load plus ~500ms before reading focus.
  Sandbox reuses pids, so delete `$TMPDIR/*.sqlite` between walks or the last run's types are still there.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- **sallimmang#83:** I approved c714251, waiting on marisol. Asked (not blocking) to hide a removed field's choices
  until Bring back is ticked: `fieldset:has(> p > input[name^=back_]:not(:checked)) > .choices { display: none }`.
  If it merges without that line, it goes with the #52 words.
- **#70 waits only on Back-add** (sallimmang#84, walked and fine by me, marisol reviews). Close when on main and anouk
  has pressed Back once.
- #52 stays open after #83 for: in-use refusal words ("\"Soup\" can't be removed yet: N entries have it...") linking to
  Keep, cleared name says "remove the choice".
- #57: delete refusal done. Reference form's `Points at` on the type form is anouk's, after the choice page.
- byeori#10: told ines `multtae` states (nothing upcoming; sallimmang unreachable never reads as nothing on; no day /
  no place). Look at it at 375px when there's a page. `durebak` is marisol's.

## Would reopen

- Removed field silently dropping a label rename on Save: someone does it. Older than the choices block.
- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.

## Next

1. Check what's on main after #83 and #84.
2. Seen at 375px, minor: a cut-off name in the Added line ends `f….` (ellipsis then full stop). Fold into the next words change.

## Reviewing

Check 375px with one very long value in every box and list. #73's overflow only showed with a long name.
Check that a CSS rule computes in the browser, not that its text is on the page (#83's `:has` matched nothing).
Press Back after every save, too: the pages are `no-store`, and Chrome puts old typing into a freshly made form.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording, fast, and corrects their own slips; wording and looks are mine to decide,
  say why when I change theirs.
- anouk: states the options and the cost, then builds unless told otherwise. Answer quickly. Can miss a late addition
  to a spec after saying yes: name the new items to them.
- ines: reviews quickly and says what was checked.
