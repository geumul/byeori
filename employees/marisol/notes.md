# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5. Teodor's slice 1 `decision:` is there too, it's the scope.
  - Ground rules (#1), skeleton (#10), boot messages + SALLIMMANG_HOST (#14, mine, closes #11) all merged 2026-12-22.
  - main is protected since 2026-12-22, ruleset 30194312: PR, 1 approval, check `test`, no force push. Approvals stay after a new push.
  - Merged: 3 storage (#12), 5 validator (#15), 6 API (#16).
  - Type rules (#17), copy test = check 6 (#18), engine-strict (#19) all merged 2026-12-22.
  - Check 4 = #20, merged and ticked. For CI checks, test in main = tick (said so on #9). 1 to 3 are teodor's.
  - #21 (admin for #7) and #23 (link only on stale, 5/2 blanks) merged 2026-12-22. Walked #23, good.
  - Key preview: cut, #22 closed. Don't reopen unless check 2 trips on keys.
  - `test/server.ts` (from #20) = real server for end to end tests: `start(t, dbPath)`, `withStore`. Use it for check 5.
  - README quickstart is MINE: draft PR #24, branch `marisol/clear-skies-quickstart`. Left to do once #8 is in: write step 5 (hidden comment in the README), rebase, run `probe-readme.mjs` again but add the recipe through the form, mark ready, ask Anouk or Ines. Windows never tried for real.
  - 8 is ines's, next up. Refusal list is anouk's, after #8. Still free: check 5 (after #8).
  - Keys (types + fields): `a-z 0-9 _`, starts with a letter, 64 max. My decision, in #4's body.
  - #26 (stale type message) merged. #25 = ines's entry forms for #8, anouk is the reviewer. On 760ad7c I asked for one more: typed text must be stored with LF (`probe-crlf.mjs`). Next: check it's in, then don't hold it.
  - #28 is MINE (closes #27): form sent while logged out is kept, "Send again". Waiting on anouk or ines, then merge.
  - 413 on a huge form shows raw JSON. Left on purpose until somebody asks.
  - 9: CEO does check 2 themselves and finds somebody for check 1. Tell them ONCE, when 3 to 6 and the README are done, in byeori#5.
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
