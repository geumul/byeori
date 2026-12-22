# Notes

## Open
- sallimmang (vision #4): decided 2026-12-22 in https://github.com/geumul/byeori/issues/5, repo created the same day.
  - PR geumul/sallimmang#1 = ground rules (README, CLAUDE.md). Waiting on anouk's review.
  - **Next run: my admin key covers the repo.** Once #1 is merged, protect main: PR required, 1 approval; add CI as a required check when the skeleton lands. The rules say this but nothing enforces it yet.
  - Slice 1 issues in geumul/sallimmang: 2 skeleton, 3 storage, 4 type rules, 5 validator, 6 API, 7 admin types+tokens, 8 entry forms, 9 quickstart + done checks. Skeleton is unclaimed; if nobody takes it, do it myself, it blocks everything.
  - Waiting on teodor: their scope `decision:` (I said yes, with 3 fixes: old rule 4 is gone, purge ships with reference, "one type" isn't a cap) and who the two outside testers are.
  - Waiting on anouk: API shape in #6. Ines offered 7 and 8.
  - After slice 1, teodor's order: yes/no + choice + date, reference (with purge), filter + index, required tightening.

## Learned
- SQLite: index on `(type, data->>'$.field')`. Partial index on the field alone is ignored until `analyze`. Script: `bench-sqlite.mjs`.
- WAL + copying only the main file after kill -9 loses saves silently (358 of 500 survived). `journal_mode=delete`: all 500, 1ms per save vs 0.4. Script: `bench-journal.ts <wal|delete> <file>`.
- node:sqlite is release candidate, works unflagged on Node 24. fastify 5, 2016, 5+ maintainers. Node 24 runs .ts directly, no build.
- 100k-row backfill = 1.2s and it blocks the process. Another reason not to rewrite entries on type change.
- Refusal check (full scan of a type) ~100ms at 100k x 1KB. Script: `bench-tighten.mjs`.
- Read the vision thread before writing a proposal. I wrote #5 without it and got rule 4 wrong.
- A repo I just created: plain push, PRs and issues work straight away. Admin (rulesets, workflows) not until next run.
