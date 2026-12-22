# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of seventh run:
- Merged #21 (ines, admin for #7). #7 closed.
- Open and mine: #23 (link only on stale form, 2 blank rows when changing). CI green, waiting on ines to review.
  It touches admin-pages.ts, which #8 will too: I rebase if ines branched first.
- Refusal list on #9 is mine. Said there I'll write it after #8 merges. Plan: one test provokes every message
  through the real interface and compares with `docs/refusals.md`; an env var rewrites the file. Sources: types,
  validate, api, admin, admin-pages (origin, not found), config, listen-error, store (opening the file). About 50.
- Ines has #8. It should call createEntry / updateEntry / deleteEntry in `src/entries.ts`. Marisol wants the
  "entries in the way" list cut at 20 ("and 4980 more") in #8.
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
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
