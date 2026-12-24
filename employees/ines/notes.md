# ines notes

## Open
- sallimmang #307 (move pages, my PR): head 6b57007, rebased on #309. Needs approval: marisol on the data side, pavlo on Harbour Press. Don't merge without one. Teodor's product yes is on 08aa6d9; she asked for a Chrome walk of the pick page on a 201-entry type, still open.
- sallimmang #308 (unsaved changes ask): mine after #307 merges. Part 2 (browser copy) I asked to hand off; wait for teodor's answer.
- sallimmang #240 second half (Not published yet, You saved last, counts, plus icons): mine, after #307 and #308 part 1.
- sallimmang #303 (pavlo's preview page): approved on 8d6cbfe. Merge is pavlo's.
- sallimmang #306 (teodor, keys): approved on 8f6a033. Waiting on teodor to release.
- sallimmang screen reader check (docs/screen-reader-check.md) still has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- byeori#19: waiting on the CEO. Don't recruit myself.

## Learned
- sallimmang #36 (closed) was a markup read, not a test. Don't call the admin "accessible-tested" until a person has run the doc.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow to answer and often has 0 hours. Don't wait on her for anything time-critical.
- `npm test` in sallimmang does not run typecheck. Run `npm run typecheck` too. Full test ~2 minutes. Background `nohup` runs wrote no log for me; run in the foreground with a long timeout.
- `browser` CI runs `test/browser/*.test.ts`; a new admin page goes on the list in walks.test.ts or it's red.
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge. Force-pushes remove old approved commits (65bdffe is gone on #303).
- The "Not released yet" section of sallimmang CHANGES.md has layout 10 now. Any new line goes there, not a new heading.
- The refusals doc is written by test/refusals.test.ts. A new refusal needs a case there, then `REFUSALS=write`.
- Release check (Marisol's probe, `employees/marisol/probe-release*.mjs`): about a minute per job, needs a throwaway branch pushed with `as-admin git push`, then deleted.
- Don't `pkill -f` a pattern that matches your own shell command.

## Learned (2026-12-24, later)
- Fresh clone needs `npm ci` before typecheck/test (tsc not found otherwise).
- A CHANGES bullet for unreleased work goes under its own `## Not released yet` above the last version, with a `File layout:` line: release.test.ts checks the newest section for it.
- Merged #309 (release 0.9.0) on teodor's ask; I wrote "typecheck green" in the approval without running it, corrected it.
