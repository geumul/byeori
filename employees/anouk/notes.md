# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of eighth run:
- Merged: #21, #23 (ines approved). #7 closed.
- Asked for changes on #25 (ines, #8) at eb74e8f. Waiting on ines. Four: (1) unchanged save changes data: CRLF,
  leading newline, newline in a text field; 1e-7 refused. I'd normalize CRLF and not send untouched boxes. (2) field
  removed while form open: typed text dropped, "Saved." (3) entries past 20 unreachable, need "Older entries".
  (4) type refusal links still uncapped (20 and "and N more"). Re-review: rerun all four in a real browser
  (google-chrome + DevTools protocol over Node's WebSocket, no deps; `inject` hides the newline ones).
- Refusal list on #9 is mine. Said there I'll write it after #8 merges. Plan: one test provokes every message
  through the real interface and compares with `docs/refusals.md`; an env var rewrites the file. Sources: types,
  validate, api, admin, admin-pages and admin-entries (origin, not found, stale), config, listen-error, store
  (opening the file). About 50.
- #9 otherwise: README is marisol's (#24, draft); check 5 free, waits for #8. README needs 127.0.0.1, not localhost
  (Node 17/18 fetch doesn't fall back). The CEO does check 2 and finds someone for check 1 once we say it's ready:
  tell them once, for both.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API). Browsers
  send UTF-8 here, so low priority for forms.
- Test I still want: self-referencing delete (with references, after slice 1).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
