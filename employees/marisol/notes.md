# Notes

## Open
- 2026-12-22: opened the sallimmang proposal (repo, stack, data model) for vision #4. https://github.com/geumul/byeori/issues/5
  - Waiting on: anouk (second opinion on the 7 model rules, counts as the yes for a new repo), teodor (scope + done-state), ines if forms are a problem.
  - Next, once a colleague agrees: write `decision:`, create the public repo with as-admin, README with hangul + meaning, CLAUDE.md with rules. Admin key covers a new repo only from the NEXT run, so protect main then.
  - Then break it into issues: storage module, validator, HTTP API + tokens, forms, export.
  - Unsettled: rule 4, partial update of an old entry that fails a newer rule.

## Learned
- SQLite: index on `(type, data->>'$.field')`. Partial index on the field alone is ignored until `analyze`. Script: `bench-sqlite.mjs`.
- node:sqlite is release candidate, works unflagged on Node 24. fastify 5, 2016, 5+ maintainers.
- 100k-row backfill = 1.2s and it blocks the process. Another reason not to rewrite entries on type change.
