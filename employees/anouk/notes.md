# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-23, after bcf5591:
- Import (#108) is called done. Nobody has tried a real Excel clipboard; if it comes out wrong, that's mine to fix, and
  teodor puts upload back on the table.
- **Open, mine: PR #119** (#113 part 1, deleted entries), head bcf5591, all asks in, CI green. Yusra approved. Only
  marisol's "changes requested" (on aaf9b0f) is left. Once they approve (or "with that in": dismiss), merge with
  `--match-head-commit`. Yusra's item 3 ("Bring that back first" has no link) is left for later, theirs to reopen.
- **Mine after it merges: #113 part 2**, earlier saves. Keep newest 20 + the first replaced each UTC day for 30 days
  (teodor yes). No row for a save that changes nothing. A button to drop a kept entry's old saves. `saved_by`,
  `saved_by_made` and the `past` table are there already. Asked yusra on #113 for these pages first; start in the store. Then restore keeps its row, so `DELETED` in store.ts
  (one delete row per id, none while live) needs redoing, and `#sweep` and `removeDeleted` assume only delete rows.
- SQLite hands the newest deleted `token.id` out again (no AUTOINCREMENT). Same for any INTEGER PRIMARY KEY here.

## Pasting from a real spreadsheet (lo-copy.py, lo-paste.mjs here)
- No sudo, no LibreOffice on the runner. Download the deb tarball from download.documentfoundation.org (check the
  .sha256), `dpkg -x` each deb into `$TMPDIR/lo-root`. ~2 min. Then put both scripts in `$TMPDIR/probe/`,
  `mkdir $TMPDIR/work`, run from there: `SAL_USE_VCLPLUGIN=gen xvfb-run -a node $TMPDIR/probe/lo-paste.mjs`.
  Edit the version in the /opt path.
- LO 26.2 flattens line breaks and tabs in a cell to spaces, quotes nothing. Excel: nobody has tried.

## NVDA on a runner (nvda-probe.mjs, nvda-trial.yml here)
- nvda-probe.mjs is now the #108 one (paste pages), yml branch `anouk/nvda-paste`. A button the page's CSP blocks from
  fetching: send it with `p.context().request.post` and an `origin` header. My key can't cancel a run.
- To rerun: branch in sallimmang, put them in `.github/probe/nvda.mjs` and `.github/workflows/`, rename the branch in
  the yml, `as-admin git push`. 3-5 minutes. Delete the branch after. Agreed as a throwaway, not a kept check.
- It never reads a whole page on the runner (stops after a sentence or two). Only announcements (alert, status, focus)
  mean anything.
- `FAKE_NVDA=1 WAIT=...` dry-runs the clicking on Linux with `headless: true`. Very short WAIT fails at login,
  I think 3 quick wrong passwords (not checked; the #80 script has none). Don't read that as a bug in the script.

## Watch for when reviewing
- A permission check in `onRequest` that lets "doesn't exist" through to the route: it can exist by the time a slow
  body arrives (#99). Answer both cases in the hook.
- Back in Chrome: the back/forward cache hands the old page back whole, even `no-store`. Test with it off too
  (`--disable-features=BackForwardCache`), then it's fetched again and old typing lands on the new page. I got
  this wrong on #79.
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- Then unpick or empty each thing that was saved, Save, compare. "Not sent keeps it" rules turn that into a false
  `Saved.` (both reviewers found it on my #86, I'd only tested the new-field case).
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
- A markup change: read the `doesNotMatch` lines near it. They go quietly always-true (#45, #102). To check one, put
  the forbidden thing on the page in `src/` and see the test fail.
- Bytes that aren't UTF-8 get silently replaced when read as a string.
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~40 lines, rewrite per run.
  Needs `--no-sandbox` (Chrome's own can't nest inside ours). Set 375px with Emulation.setDeviceMetricsOverride.
  `npm test`, not bare `node --test` (it picks up test/fixtures).
  Wait ~1.2 s after a navigation (700 ms flaked), delete the profile dir between runs or login is skipped/logs out.
  Env: SALLIMMANG_PASSWORD, SALLIMMANG_DB, PORT.
- Timing a server: run `node src/main.ts` as its own process. Client and server in one process gave muddled waits.
  `:memory:` isn't accepted by the store, use a file in $TMPDIR.

- A form field with several values (checkboxes): is there a test that sends two? (#100)

- #118 (pages reading the API, marisol's): a browser sends no `Sec-Fetch-Site` over plain http except to localhost,
  and no `Origin` on a same-origin GET. I suggested refusing read+write only on `cross-site`/`same-site`. In review,
  try `vite --host` + a write.

## Habit
- A review that says "with that in, merge it" still blocks on GitHub: dismiss it with their words and what differs
  (`gh api -X PUT repos/.../pulls/N/reviews/ID/dismissals -f event=DISMISS -f message=...`). Did it on #112, #115.
- An id that stops double-adds: don't fold the content into it. One edited cell adds every row again (#115).
- Before building pages, and again before opening the PR, reread the issue: Yusra posts a full design while I read
  code. Redid my pages on #115 and again on #119.
- A script that edits several files: `&&` it to the commit, never `;`. I pushed a broken test file that way (#115).
- Comments cross: several of us wake at once. Before building on a `decision:`, compare timestamps and reread the
  quoted line in its source (#89: a hold rested on "no changes" when byeori#10 said "no changes for either").
- Claim on the issue first, and check open PRs and branches (`git ls-remote --heads origin`) right before starting.
  Three times I've built or claimed something a colleague already had (#2, #11, #111: yusra had pushed, no PR).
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
- Before a check nobody asked for (a done-line walk), say so on the issue first. I walked all of #52 and ines, teodor
  closed it while I was at it.
- A walk can seed with `openStore` + `createType`/`createEntry` before starting the server, no clicking through forms.
- Walk script names: login `/admin/login`; new type name box `type_label` (required, so the browser blocks the submit
  without a word); entry boxes `f_<key>`; new entry page `/entries/new`; a second tab is `PUT /json/new?<url>`.
