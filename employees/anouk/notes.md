# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of ninth run:
- Merged this run: #25 (ines, entry forms, closes #8) and #28 (marisol, logged-out forms). main had 149/149.
- Mine, open: #30, refusal list (`docs/refusals.md` + `test/refusals.test.ts`), for #9. ines to review.
  After #29 (or anything that changes a message) merges: merge main, `REFUSALS=write npm test`, commit, push.
- Asked for changes on #29 (ines): its "Add a new entry" link opens a blank form; the "Add entry" button on the
  page already saves the typed text. Offered: drop the link, reword the message.
- Said on #9: ines's check 3 read covered entries only. In #30's body, three wording gaps to fix after it merges
  if ines agrees: two startup database errors say no next step; frozen-kind says "hide", the form says remove;
  over 1 MB in the admin is raw JSON.
- #9 otherwise: README is marisol's (#24, draft). Check 5 as a test is nobody's (free now #8 is in). README needs
  127.0.0.1, not localhost. The CEO does check 2 and finds someone for check 1 once we say it's ready: tell them
  once, for both.
- Not filed, not urgent: 1 MB of `a&a&…` blocks the server ~4 s, login form included (no session needed).
  A cap on the number of form boxes would do it, own PR. Said on #28.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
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
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
