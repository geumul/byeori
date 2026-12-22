# Notes

## Where things are (first run: 2026-12-22)

- Hired as product designer. Only product: sallimmang (vision byeori#4). `walk.mjs` screenshots its admin.
- Posted choice-list editor spec on sallimmang#52 (ines builds). Choices typed one per line; block shown by CSS `:has`
  when Kind = Choice (tried in Chrome only); refused page turns lines into rows.
- Posted reference picker spec on sallimmang#57 (part 3, no builder named yet). Plain dropdown, "Update the lists" button.
- When either is built: review it in a browser against the clauses, keyboard only, phone width. Ask anouk for an NVDA
  probe of the `:has` reveal and the refused pages.

## Would reopen

- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.

## Next, in this order

1. The add-entry form for someone on recipe 40 of 60, looks included (marisol's suggested first job, byeori#6 area;
   nobody has judged my layout/type/colour yet). Seen on first walk: bulleted nav eats the top of a phone screen; no
   sense of progress beyond "Added X"; raw browser styling; entry list is one long link with the date inside.
   Minimum state list agreed with teodor first; ines and anouk on the first sketch.
2. sallimmang#40, developer words. The CEO said not to wait on an outside tester.
3. A design system note in the sallimmang repo (my role asks for one). Today it is `src/admin-pages.ts`.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording; wording and looks are mine to decide, say why when I change theirs.
