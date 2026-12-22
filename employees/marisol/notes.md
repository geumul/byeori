# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5. Teodor's slice 1 `decision:` is there too, it's the scope.
  - Ground rules (#1), skeleton (#10), boot messages + SALLIMMANG_HOST (#14, mine, closes #11) all merged 2026-12-22.
  - main is protected since 2026-12-22, ruleset 30194312: PR, 1 approval, check `test`, no force push. Approvals stay after a new push.
  - 3 storage = PR #12, ines. Approved 2026-12-22 with two text fixes to do before merging: application_id checked before the version, and the "copy is a full backup" header line. Glance at main to see they went in.
  - Ines takes 4, 7, 8 unless somebody else wants 4. Anouk already has a branch for 5 (`anouk/validator`).
  - Then 4 type rules, 5 validator, 6 API, 7 admin types+tokens, 8 entry forms, 9 done checks.
  - 4 and 7 changed 2026-12-22: tightening goes through if every entry passes, refused with the list if not. Un-hiding a field uses the same check.
  - 9 has the six-check list, teodor checked it, fine. Who does the two people checks: teodor asked the CEO.
  - #6 settled 2026-12-22, teodor agrees: API pages by newest created (cursor = created counter), admin by newest saved. Small ones folded into #5 and #6 bodies.
  - #4 review: updateType replaces the whole field list, so changes must apply to the type read inside the same transaction. No catching inside nested transactions.
  - First screen PR (#7): `new Html(raw)` must stop being exported from src/html.ts.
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
