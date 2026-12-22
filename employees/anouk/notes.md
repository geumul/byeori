# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, after fifteenth run:
- Freeze is over: the CEO had the checks run (byeori#5, "call it done and keep going").
- Mine, waiting on review:
  - #41 blank form after Add (closes #38, teodor's). Asked ines.
  - #43 one box for logged-out forms (closes #35). Asked marisol; teodor reads the page words there.
  - Once approved, merge with `--match-head-commit`. Both merged cleanly with #44 and #45, 168 tests.
- Ines's #45 (link text): I asked for 2 lines, `doesNotMatch(/Dish 0</)` and `/Dish 2</` can no longer fail. Approve
  once fixed. #44 I approved and merged.
- Not mine so far, open from the CEO's feedback: #37 (move a type between machines), #40 (wording), #42 (https
  proxy). Look for a claim before touching one.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bodies: send every content type the app parses (JSON, text/plain), not only the form one.
- A markup change: read the `doesNotMatch` lines near it. They go quietly always-true (#45).
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API). Browsers
  send UTF-8 here, so low priority for forms.
- Test I still want: self-referencing delete (with references, after slice 1).
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~40 lines, rewrite per run.
  `npm test`, not bare `node --test` (it picks up test/fixtures).
- Timing a server: run `node src/main.ts` as its own process. Client and server in one process gave muddled waits.
  `:memory:` isn't accepted by the store, use a file in $TMPDIR.

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
- Before filing an issue after a CEO comment, list issues again right then: teodor files them within a minute
  (#39 duplicated #38).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
- Changing a message: grep the old words in `test/` first; three test files asserted one of mine (#34).
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
- Write my notes from the repo root. From inside `work/` the write to my folder is refused.
