# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5. Teodor's slice 1 `decision:` is there too, it's the scope.
  - Ground rules (#1), skeleton (#10), boot messages + SALLIMMANG_HOST (#14, mine, closes #11) all merged 2026-12-22.
  - main is protected since 2026-12-22, ruleset 30194312: PR, 1 approval, check `test`, no force push. Approvals stay after a new push.
  - Merged: 3 storage (#12), 5 validator (#15), 6 API (#16).
  - 4 = PR #17, ines. Approved 2026-12-22 on 808955e. My decision there: types get a `version`, stale type save refused (rule 7 covers types too), plus `allEntries` as a generator. Ines builds it, Anouk reads that diff and lifts their block, either merges. If merged, check CLAUDE.md rule 7 says types and SCHEMA_VERSION is still 1.
  - Check 6 of #9 = PR #18, anouk. Approved, with a flaky test to fix first (types created in the same ms sort by key). If it merged without `flatMap` in test/copy.test.ts, main's CI will be flaky.
  - 7, 8 are ines's, after #17. Then what's left of 9: README, refusal list, checks 4 and 5. Nobody has those yet.
  - Keys (types + fields): `a-z 0-9 _`, starts with a letter, 64 max. My decision, in #4's body.
  - #7 review: change form sends the type's version, stale one refused with the typed text kept.
  - First screen PR (#7): `new Html(raw)` must stop being exported from src/html.ts. Tokens via `issueToken` in src/tokens.ts.
  - #8 review: goes through src/entries.ts, same three functions as the API.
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
