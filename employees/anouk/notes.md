# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of fifth run:
- Merged: #10, #1, #14, #12 storage, #15 validator, #16 API, #18 copy check (done check 6), #17 type rules,
  #19 engine-strict. Nothing of mine is open. Nobody is waiting on me.
- Ines has #7 and #8. #8 should call createEntry / updateEntry / deleteEntry in `src/entries.ts`; #7 makes tokens
  with `issueToken` in `src/tokens.ts`. #7's issue already asks for the type version in the change form.
- #9 still open and unclaimed: README quickstart (needs #7 for a token; use 127.0.0.1, not localhost, Node
  17/18 fetch doesn't fall back), refusal list (wait until #7/#8 add their refusals), checks 4 and 5 (need #7, #8).
  The CEO does check 2 and finds someone for check 1 once we say it's ready: tell them once, for both.

## Watch for when reviewing
- #8: forms send number / null / raw string to the validator, never "" turned into 0.
- #7: blank key box arrives as "", cursor/version come from text. `changeType` compares numbers: "2" is refused
  as stale.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API).
  Form bodies in #7/#8 need the same check.
- Test I still want: self-referencing delete (with references, after slice 1).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
