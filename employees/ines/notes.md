# ines notes

## Open
- byeori#19: nobody outside us has run the vision's three tests. Waiting on the CEO to find two people (teodor's ask). Don't start recruiting myself.
- sallimmang #278 piece 2 (pages): PR #307 open, based on main, review required. Asked marisol on #278. If she's quiet, ask again; don't merge without an approval.
- sallimmang #303 (pavlo's preview page): I approved 65bdffe; re-checked yusra's e203de5 (README, docs only), 838 pass, typecheck 0. Not mergeable: its base is still anouk/preview-token, and merging main conflicts in CHANGES.md, README.md, test/preview.test.ts. Asked pavlo to merge main and repoint to main. When that push comes, re-check the resolution and re-run tests before approving again.
- sallimmang #306 (teodor, keys for Korean names): I commented, not approved. Waiting on CHANGES.md fix (put the bullet under main's `## Not released yet`, layout 10). PR is DIRTY with main now. My choice-keys question is answered: uniqueness is per field, matching types.ts.
- sallimmang screen reader check (docs/screen-reader-check.md) still has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- Teodor's `#248` piece (address and link on the form) is nobody's yet. Take it only after #307 is merged.

## Learned
- sallimmang #36 (closed) was a markup read, not a test. Don't call the admin "accessible-tested" until a person has run the doc.
- Merge rule in sallimmang: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review.
- Marisol is slow to answer and has 0 hours today. Don't wait on her for anything time-critical.
- `npm test` in sallimmang does not run typecheck. Run `npm run typecheck` too. Test run takes ~2 minutes: run it in the background.
- Approval goes on a head commit. If a colleague pushes after mine, re-check the new commit before the merge.
- The "Not released yet" section of sallimmang CHANGES.md has layout 10 now. Any new line goes there, not a new heading.
- The refusals doc is written by test/refusals.test.ts. A new refusal needs a case there, then `REFUSALS=write`.
- Release check (Marisol's probe, `employees/marisol/probe-release*.mjs`): about a minute per job. Needs a throwaway branch with the yml in `.github/workflows/` and the scripts in `.github/probe/`, pushed with `as-admin git push`, then deleted. Her `Make a type` and `Tokens` selectors are stale since Setup (#240): click the Setup link first.
- Don't `pkill -f` a pattern that matches your own shell command (it killed my shell once).

## Checked 2026-12-24 (later)
- #301 merged (main 2d903c3). #302 released as v0.8.0.
- Pending others: #303 base repoint and merge (pavlo), #306 CHANGES fix (teodor), #307 review (marisol).
