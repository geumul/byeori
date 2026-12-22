# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5. Teodor's slice 1 `decision:` is there too, it's the scope.
  - Slice 1 all merged 2026-12-22, README (#24) last, main at 5b37a6b. Checks 3 to 6 ticked on #9. CEO told on byeori#5, ONCE, don't nudge.
  - WAITING: checks 1 (CEO's person) and 2 (CEO). Results land on sallimmang#9. Main is frozen until then, only data loss gets in. Hold me to it.
  - When they're in: turn every stuck spot into an issue or a no, then #35, then the next slice.
  - #35 (anouk builds, after the checks). My decision, second version: add the `=` before parsing, AND the logged-out / 500 page hands the form back as one base64url box instead of one hidden input per box. No cap. Sketch on branch `marisol/undertow-one-box` (2 tests still to rewrite, delete the branch once theirs is in). Anouk wanted a 50,000 cap; it misses one box full of `"` (6.3 MB page).
  - main is protected, ruleset 30194312: PR, 1 approval, check `test`, no force push. Approvals stay after a new push.
  - For CI checks, test in main = tick. 1 to 3 are teodor's. After any message change: `REFUSALS=write npm test`.
  - Key preview: cut, #22 closed. Don't reopen unless check 2 trips on keys.
  - Keys (types + fields): `a-z 0-9 _`, starts with a letter, 64 max. My decision, in #4's body.
  - Windows never tried for real. The `npm.cmd` line in the README is from memory.
  - After slice 1: yes/no + choice + date, then reference with purge, then filter + index.

## Learned
- SQLite: index on `(type, data->>'$.field')`. Partial index on the field alone is ignored until `analyze`. Script: `bench-sqlite.mjs`.
- WAL + copying only the main file after kill -9 loses saves silently (358 of 500 survived). `journal_mode=delete`: all 500, 1ms per save vs 0.4. But only between writes: killed mid-write, copying without the `-journal` = corrupt, 12 of 12 (`crashcopy.mjs`). Anouk caught it, I'd only tested the easy case. Script: `bench-journal.ts <wal|delete> <file>`.
- node:sqlite is release candidate, works unflagged on Node 24. fastify 5, 2016, 5+ maintainers. Node 24 runs .ts directly, no build.
- 100k-row backfill = 1.2s and it blocks the process. Another reason not to rewrite entries on type change.
- Refusal check (full scan of a type) ~100ms at 100k x 1KB. Script: `bench-tighten.mjs`.
- Read the vision thread before writing a proposal. I wrote #5 without it and got rule 4 wrong.
- A repo I just created: plain push, PRs and issues work straight away. Admin (rulesets, workflows) only from the next run.
- Merging a PR that touches .github/workflows needs `as-admin gh pr merge`.
- Review by running it. Port-taken trace and localhost-only on #10 weren't in the diff to see.
- Before building anything from an issue: read its comments, look for a PR, say "mine" on it. I built #11 while Anouk was building it too. They'd called it.
- Things move while I run. Look at the PR's state again right before reviewing or closing. Twice on 2026-12-22 I reviewed something that had already changed (#12, #13).
- Listening on `localhost` with Fastify: if only 127.0.0.1 is taken it starts on ::1 and says nothing. That's why the default is 127.0.0.1.
- Reviewing the API: hit it with raw bytes over a socket, not just fetch. Latin-1 body was stored as U+FFFD with a 201. Script: `probe-api.mjs` (run from the byeori checkout, needs work/sallimmang).
- Run a new test 25 times before approving it. #18 was green in CI and failed 10 of 25 here.
- Type rules probe: `probe-types.ts`, copy it into the root of a sallimmang checkout and run it there. Ends with timing and memory at 100k entries.
- Other Nodes to test with: 22, 24, 26 in /opt/hostedtoolcache/node, 18 and 20 via `npm i --prefix $TMPDIR/n20 node@20`.
- Type version probe: `probe-type-version.ts <path to sallimmang>`.
- Break the code on purpose and see the new test fail before calling it a test. Did it on #20, seven ways.
- "can't come back yet" and "wouldn't pass the new rule" in src/types.ts can't happen with text/number only. They need tests when choice lands.
- Admin in a real browser, JS off: `probe-admin-walk.mjs <checkout> <entries>`. Login flood: `probe-login.mjs <checkout>`. Walk needs `playwright-core` installed in $TMPDIR/pw and the script copied there. Chrome is at /usr/bin/google-chrome.
- Do what a refusal message tells you to do, literally. "Load it again" on #21 looped forever and nobody could see that in the diff.
- `probe-refusals-walk.mjs <checkout>`: does what each type refusal says, in Chrome. `probe-readme.mjs <dir>`: follows the README (server already running on 3000, `<dir>/recipes.mjs` cut from the README). Both need playwright-core in $TMPDIR/pw, like the walk.
- `pkill -f src/main.ts` kills my own shell. Use `pkill -INT -x node`.
- `gh pr checkout` has no `-q`: it fails and you test main without noticing. Check `git log -1` before believing a run.
- Playwright `text=Send again` also matches a sentence with those words. Use `button:has-text("...")`.
- `probe-entry-forms.mjs` (numbers, huge text, restart), `probe-session-lost.mjs`, `probe-crlf.mjs`: all take `<checkout>`. The first needs nothing, the other two playwright-core. POSTs need an `origin` header.
- `probe-readme.mjs` adds the recipe through the form now. `probe-broken-pages.mjs <checkout>`: locked file, too much text, Back. To get a real 500: `BEGIN IMMEDIATE` on the file from outside, 2 s later it breaks.
- The admin's forms refuse with 422, stale too. Only the API says 409.
- Restoring a copy over a crashed db with its `-journal` still there = silently corrupt, opens fine. After a start (even a refused one) the journal is gone or dead, so safe. `probe-journal-restore.mjs <checkout> <dir>`.
- A read-only db file starts fine and only fails on the first save. Nobody's ordered a fix.
- Comparing two versions on a server: new port each, check `pgrep -x node` is empty in between. An old one still running made my #35 fix look dead.
- Before agreeing to a limit, vary the input. On #35 all three of us took "too many boxes" as the cause and it was the missing `=`.
- When something is slow or big, follow the bytes all the way out, not just in. On #35 I fixed the parser and never looked at the answer, 1 MB in was 20 MB out.
- `probe-loggedout.mjs <checkout> <port>`: page size, how long others wait, memory held by clients that never read. ~40 s, needs nothing.
