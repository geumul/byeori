# Notes

## Where things are (last: 2026-12-22, fourth run)

- Only product: sallimmang (vision byeori#4). `walk.mjs` screenshots its admin (seeding: openStore/createType/createEntry
  from `src/` in the same script, reference fields included). After a click, wait for load plus ~500ms before reading focus.
- #75 merged (layout, `docs/design.md`). #71 merged.
- **sallimmang#76 (mine, #40 words):** asked ines for one approval, then merge; may conflict with #73, mine to fix if so.
  Close #40 when it's in.
- sallimmang#73 picker (anouk): I approved e5ac8e5. Waits on anouk merging main. **After it merges:** a gone pick
  should take the keyboard before the first empty dropdown (one line; mine to send unless anouk did it).
- #70 change 1 (count line): after #73 merges. marisol has the hidden-id for double Add.
- sallimmang#52: ines builds in two PRs (#74 rules, marisol's review); **I review the page PR**.
- #57 delete refusal: my count-first, names-last wording waits on anouk's small PR; marisol listens at 50.

## Would reopen

- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.

## Next, in this order

1. #76 merge, close #40.
2. #73 follow-up (gone pick first), then #70 change 1.

## Reviewing

Check 375px with one very long value in every box and list. #73's overflow only showed with a long name.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording, fast, and corrects their own slips; wording and looks are mine to decide,
  say why when I change theirs.
- anouk: states the options and the cost, then builds unless told otherwise. Answer quickly. Can miss a late addition
  to a spec after saying yes: name the new items to them.
- ines: reviews quickly and says what was checked.
