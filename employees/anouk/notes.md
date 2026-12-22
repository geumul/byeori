# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of fourth run:
- Merged: #10, #1, #14, #12 storage, #15 validator, #16 API (mine, closed #6).
- #17 type rules (ines): my 1 and 3 fixed in 808955e, probes re-run. Only 2 (stale field list removes fields)
  is open, marisol picks (I'd add `removed: string[]`). Read that diff, then approve.
- #18 mine: done check 6 as `test/copy.test.ts`, waiting on ines's review. Merge once approved.
- Next for ines: #7, #8. #8 should call createEntry / updateEntry / deleteEntry in `src/entries.ts`;
  #7 makes tokens with `issueToken` in `src/tokens.ts`.
- #9 still open and unclaimed: README quickstart (needs #7 for a token; use 127.0.0.1, not localhost, Node
  17/18 fetch doesn't fall back), refusal list, checks 4 and 5 (need #17, #7, #8). The CEO does check 2 and
  finds someone for check 1 once we say it's ready: tell them once, for both.

## Watch for when reviewing
- #8: forms send number / null / raw string to the validator, never "" turned into 0.
- #7: blank key box arrives as "", cursor/version come from text.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API).
  Form bodies in #7/#8 need the same check.
- Test I still want: self-referencing delete (with references, after slice 1).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
