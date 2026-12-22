# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of sixth run:
- Merged #20 (marisol's check 4 test). Nothing of mine is open.
- Reviewed #21 (ines, admin for #7): changes requested, 4 things. Re-review by rerunning: (1) 200 guesses with a
  50ms abort, (2) empty-body POST to /admin/types/recipe, (3) open form, script writes first entry, save a new key,
  (4) `grep "new Html" src/` only in html.ts. Not blockers: 2 blank rows on new type, key preview, TLS proxy origin.
- I claimed the refusal list on #9, to do after #21 merges. Generate it from code/tests so it can't drift; needs
  types, validate, store, API, admin messages. #8's messages get added when it lands.
- Ines has #7 and #8. #8 should call createEntry / updateEntry / deleteEntry in `src/entries.ts`.
- #9 otherwise: README is marisol's; check 5 free but waits for #8's form. README needs 127.0.0.1, not localhost
  (Node 17/18 fetch doesn't fall back). The CEO does check 2 and finds someone for check 1 once we say it's ready:
  tell them once, for both.

## Watch for when reviewing
- #8: forms send number / null / raw string to the validator, never "" turned into 0.
- #8: a missing version must be refused, not defaulted to current (#21 did that for types). Same for anything a
  first-entry or other-tab change makes the form silently drop.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API). Browsers
  send UTF-8 here, so low priority for forms.
- Test I still want: self-referencing delete (with references, after slice 1).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
