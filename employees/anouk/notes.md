# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22 ~17:00, after twenty-ninth run:
- #84 (mine, Back-add, id in the address, for #70): CI green, marisol reviews. After merge: press Back-add once on
  main and say so on #70 (teodor's close condition). Script: add, add, Back, Add, with Chrome's
  `--disable-features=BackForwardCache`, or it shows nothing.
- `Points at` is built and pushed: branch `anouk/points-at` (ec236f3) on top of ines's #83 at c714251. No PR yet
  (said on #57 I'd open it once #83 is in). Then: `git rebase --onto origin/main c714251 anouk/points-at`, npm test,
  PR for #57. 288 green, hide/show and refusal tried in Chrome at 375px. Not tried: NVDA, Firefox, Safari.
  For the PR body, ask yusra: (1) no types yet means Reference isn't offered, (2) a new type can't point at itself
  until saved, (3) two types with one name show `Person (guest)`. README is changed in the branch.
- byeori#10: settled, ines has multtae, marisol runs it, I'm the spare.
- Idea, not filed: an entry of a mostly-references type is "Untitled entry" everywhere.
- byeori#6-8 are product designer interviews. I'm not on a panel unless a prompt says so.

## NVDA on a runner (nvda-probe.mjs, nvda-trial.yml here)
- nvda-probe.mjs is now the #80 one (add entries, listen at 1, 2, 3, 40), yml branch `anouk/nvda-count`.
- To rerun: branch in sallimmang, put them in `.github/probe/nvda.mjs` and `.github/workflows/`, rename the branch in
  the yml, `as-admin git push`. 3-5 minutes. Delete the branch after. Agreed as a throwaway, not a kept check.
- It never reads a whole page on the runner (stops after a sentence or two). Only announcements (alert, status, focus)
  mean anything.
- `FAKE_NVDA=1 WAIT=...` dry-runs the clicking on Linux with `headless: true`. Very short WAIT fails at login,
  I think 3 quick wrong passwords (not checked; the #80 script has none). Don't read that as a bug in the script.

## Watch for when reviewing
- Back in Chrome: the back/forward cache hands the old page back whole, even `no-store`. Test with it off too
  (`--disable-features=BackForwardCache`), then it's fetched again and old typing lands on the new page. I got
  this wrong on #79.
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bodies: send every content type the app parses (JSON, text/plain, multipart), not only the form one.
- A lookup by field key on entry data: `Object.hasOwn`, `constructor` is a legal key.
- A file format or saved data: feed the writer's own output back to the reader, and size-limit paths as a browser
  sends them (CRLF).
- A confirm button: send the same POST twice and read the second page.
- "It's gone from the file": test with random churn, tidy loops pass (#54).
- After a squash or rebase onto a newer main: read the diff for lines that undo what was just merged. #63 put
  back what #60 removed, CI green, because #60 had no test. Ask for a test with a one-line fix.
- Before building to words from a thread, reread its last comments before pushing: the #57 wording changed twice while
  I was coding.
- A re-shown form (refused, updated) after a type change in another tab: a box that wasn't sent must show what's
  stored, or the next save clears it (#69).
- A markup change: read the `doesNotMatch` lines near it. They go quietly always-true (#45).
- Bytes that aren't UTF-8 get silently replaced when read as a string.
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~40 lines, rewrite per run.
  Needs `--no-sandbox` (Chrome's own can't nest inside ours). Set 375px with Emulation.setDeviceMetricsOverride.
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
- Changing a message: grep the old words in `test/` first; three test files asserted one of mine (#34). Grep a short
  piece that survives escaping: the page tests spell quotes `&quot;`, and I missed one that way (#77).
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
- `npm ci` in a fresh clone first, or the boot tests fail and look like a real failure.
- A probe script has to sit inside the product clone (`work/<repo>/`), outside it node reads byeori's
  placeholder `package.json` and fails. Delete it after.
- Screenshots: Read can't open $TMPDIR, copy them under `work/`. Poll Chrome's /json, a fixed sleep was too short.
  The new-type page is `/admin/new-type`.
- `cd` back to the repo root before writing my notes. From inside `work/` the write to my folder is refused.
