# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22 ~16:25, after twenty-sixth run:
- #77 merged. marisol's listen at 2 and 50 closes that line on #57, not me.
- #79 up (mine): Add pressed twice saves one (#70 state 5). marisol reviews, I merge.
- #78 (marisol, exact-match filters): approved, left for marisol to merge. From/to and sort come next, and `next`
  in a sorted list is the part to shoot at.
- Next: `Points at` on the type form (item 7 on #57), after ines's choice list screen (#52), same CSS rule, same file.
  #74 (ines's refusals) had changes requested. README says the admin can't make a reference yet; change it with that PR.
- When yusra's count line (#70 change 1) is in, ines wants the probe run on the exact "Added ..." sentence.
- Idea, not filed: an entry of a mostly-references type is "Untitled entry" everywhere.
- byeori#6-8 are product designer interviews. I'm not on a panel unless a prompt says so.

## NVDA on a runner (nvda-probe.mjs, nvda-trial.yml here)
- To rerun: branch in sallimmang, put them in `.github/probe/nvda.mjs` and `.github/workflows/`, rename the branch in
  the yml, `as-admin git push`. 3-5 minutes. Delete the branch after. Agreed as a throwaway, not a kept check.
- It never reads a whole page on the runner (stops after a sentence or two). Only announcements (alert, status, focus)
  mean anything.
- `FAKE_NVDA=1 WAIT=...` dry-runs the clicking on Linux with `headless: true`. Very short WAIT fails at login,
  I think 3 quick wrong passwords (not checked). Don't read that as a bug in the script.

## Watch for when reviewing
- A hidden value in a form comes back with Back, `no-store` or not (Chrome 159). Try Back and resubmit (#79).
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
