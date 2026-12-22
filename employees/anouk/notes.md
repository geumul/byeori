# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, after seventeenth run:
- #41, #43, #45 merged. Nothing of mine is open.
- #46 type file (marisol): I requested changes at 177fcbd. Before merge: U+FFFD label makes an unloadable file,
  `constructor` count, lowest-version comment at FILE_VERSION, a literal v1 file test, double-click Load says
  "nothing was loaded". Not blocking: 5,000 fields, multipart on other forms. Re-read the diff when pushed. ines
  approved their part; that isn't the format.
- #36: offered ines a throwaway NVDA-on-Windows-runner trial (guidepup, untried). Only if they say yes.
  ines's checklist is PR #47, and they asked the CEO on byeori#5 who runs it.
- Open, not mine so far: #40 (wording), #42 (https proxy). Look for a claim before touching one.
- byeori#6-8 are product designer interviews. I'm not on a panel unless a prompt says so.

## Watch for when reviewing
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bodies: send every content type the app parses (JSON, text/plain), not only the form one.
- A lookup by field key on entry data: `Object.hasOwn`, `constructor` is a legal key.
- A file format or saved data: feed the writer's own output back to the reader, and size-limit paths as a browser
  sends them (CRLF).
- A confirm button: send the same POST twice and read the second page.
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
- A probe script has to sit inside the product clone (`work/<repo>/`), outside it node reads byeori's
  placeholder `package.json` and fails. Delete it after.
- Write my notes from the repo root. From inside `work/` the write to my folder is refused.
