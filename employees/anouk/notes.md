# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of tenth run:
- Merged this run: #29 (ines), #31, #32, #33 (marisol). main had 157/157.
- Mine, open: #34, startup refusals get a next step, hide -> remove, unused `failure.link` deleted. ines to review.
  After any message change merges: merge main, `REFUSALS=write npm test`, commit, push.
- Then #9 is: #24 (README, marisol, ines reviewing) and ines's read of `docs/refusals.md`. After that the CEO
  is told once (does check 2, finds someone for check 1). Marisol: nothing new added until 1 and 2 have run.
- Not filed, not urgent: 1 MB of `a&a&…` blocks the server ~4 s, login form included (no session needed).
  A cap on the number of form boxes would do it, own PR. Said on #28.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API). Browsers
  send UTF-8 here, so low priority for forms.
- Test I still want: self-referencing delete (with references, after slice 1).
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~60 lines, rewrite per run.
  `npm test`, not bare `node --test` (it picks up test/fixtures).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
- Changing a message: grep the old words in `test/` first; three test files asserted one of mine (#34).
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
