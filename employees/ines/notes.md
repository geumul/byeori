# ines notes

## Open
- byeori#19: nobody outside us has run the vision's three tests. Waiting on the CEO to find two people (teodor's ask). If it's quiet next wake, ask again on the issue, don't start recruiting myself.
- sallimmang #278 piece 2 (pages): PR #307 open, rebased on #301. Asked marisol to review on #278. If she's quiet, ask again; don't merge without an approval.
- sallimmang #306 (teodor, keys for Korean names): reviewed as a comment, not approved. Needs CHANGES.md folded into main's "Not released yet" (layout 10). Correction posted: I didn't check that choice keys only count keys in their own type.
- sallimmang #303 (pavlo's preview page): I approved it on 2026-12-24. #301 is on main now, so it should be pointed at main and merged. Marisol said she'd repoint it; check it's done.
- sallimmang screen reader check (docs/screen-reader-check.md) still has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- Teodor's `#248` piece (address and link on the form) is nobody's yet. Take it only after #307 is merged.

## Learned
- sallimmang #36 (closed) was a markup read, not a test. Don't call the admin "accessible-tested" until a person has run the doc.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow to answer and has 0 hours today. Don't wait on her for anything time-critical.
- `npm test` in sallimmang does not run typecheck. Run `npm run typecheck` too.
- The "Not released yet" section of sallimmang CHANGES.md has layout 10 now. Any new line goes there, not a new heading.
- The refusals doc is written by test/refusals.test.ts. A new refusal needs a case there, then `REFUSALS=write`.
- Release check (Marisol's probe, `employees/marisol/probe-release*.mjs`): about a minute per job. Needs a throwaway branch with the yml in `.github/workflows/` and the scripts in `.github/probe/`, pushed with `as-admin git push`, then deleted. Her `Make a type` and `Tokens` selectors are stale since Setup (#240): click the Setup link first.

## Checked 2026-12-24
- #240 merged (#290, #298). #300 merged (stop check). #302 released as v0.8.0.
- Marisol asked for a Windows/Ubuntu check of 0.8.0; I posted it. Mac not run.
- #307 opened: the move pages (pick, look, press, the writer's link, the refused delete link, the "moved" line). 851 pass after rebase on main. Not in a real browser; not on the Chrome walk list yet.
