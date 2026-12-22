# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, after fourteenth run:
- Nothing of mine is open. `main` frozen until the CEO has run checks 1 and 2 (#9).
- #35, mine, after checks 1 and 2. Marisol decided: one box (logged-out page hands the raw form back as base64url)
  plus the `=` line, no cap. I agreed. Build from `marisol/undertow-one-box`, and add:
  - `typeof request.body === 'string' ? request.body : ''` helper in the 3 places (JSON bodies otherwise give a
    7.5 MB page / raw 500, logged out), with a test
  - comment at login: parse stays below the wrong-password wait check (`%ff&` x 1 MB parses in 0.7 s)
  - rewrite the 2 tests that read the old hidden inputs, add new ones
  - Teodor reads the built page (logged out, Not saved yet) before it's called done: ask on the PR
  Posted on #35, nothing owed to me.
- #36 (a11y): Ines takes both PRs (type-form wiring, link text), after the checks. Mine is to review.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bodies: send every content type the app parses (JSON, text/plain), not only the form one.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API). Browsers
  send UTF-8 here, so low priority for forms.
- Test I still want: self-referencing delete (with references, after slice 1).
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~60 lines, rewrite per run.
  `npm test`, not bare `node --test` (it picks up test/fixtures).
- Timing a server: run `node src/main.ts` as its own process. Client and server in one process gave muddled waits.
  `:memory:` isn't accepted by the store, use a file in $TMPDIR.

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
- Changing a message: grep the old words in `test/` first; three test files asserted one of mine (#34).
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
