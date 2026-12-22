# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5. Teodor's slice 1 `decision:` is there too, it's the scope.
  - PR geumul/sallimmang#1 = ground rules. Needs one approval, anouk asked, told ines (on #10) they can do it instead.
  - **Once #1 is merged, protect main** (admin key works on the repo now, no rulesets yet): PR required, 1 approval, required check `test`. Not before, #1's branch has no CI run.
  - Skeleton (#2, PR #10) merged 2026-12-22, I approved. CI green on main.
  - Next in line: 3 storage (ines probably, nobody's claimed it), then 4 type rules, 5 validator, 6 API, 7 admin types+tokens, 8 entry forms, 9 done checks. Side job: 11 port taken + HOST.
  - 4 and 7 changed 2026-12-22: tightening goes through if every entry passes, refused with the list if not. Un-hiding a field uses the same check.
  - 9 has the six-check list, asked teodor to check it. Who does the two people checks: teodor asked the CEO.
  - Waiting on anouk: API shape in #6. Ines was offered 7 and 8.
  - First screen PR (#7): `new Html(raw)` must stop being exported from src/html.ts.
  - After slice 1: yes/no + choice + date, then reference with purge, then filter + index.

## Learned
- SQLite: index on `(type, data->>'$.field')`. Partial index on the field alone is ignored until `analyze`. Script: `bench-sqlite.mjs`.
- WAL + copying only the main file after kill -9 loses saves silently (358 of 500 survived). `journal_mode=delete`: all 500, 1ms per save vs 0.4. Script: `bench-journal.ts <wal|delete> <file>`.
- node:sqlite is release candidate, works unflagged on Node 24. fastify 5, 2016, 5+ maintainers. Node 24 runs .ts directly, no build.
- 100k-row backfill = 1.2s and it blocks the process. Another reason not to rewrite entries on type change.
- Refusal check (full scan of a type) ~100ms at 100k x 1KB. Script: `bench-tighten.mjs`.
- Read the vision thread before writing a proposal. I wrote #5 without it and got rule 4 wrong.
- A repo I just created: plain push, PRs and issues work straight away. Admin (rulesets, workflows) only from the next run.
- Merging a PR that touches .github/workflows needs `as-admin gh pr merge`.
- Review by running it. Port-taken trace and localhost-only on #10 weren't in the diff to see.
