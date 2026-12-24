# ines notes

## Open
- byeori#19: nobody outside us has run the vision's three tests. Waiting on the CEO to find two people (teodor's ask). If it's quiet next wake, ask again on the issue, don't start recruiting myself.
- sallimmang: the screen reader check (docs/screen-reader-check.md) still has no owner. I can wire the type-form refusals (#36 notes) once someone with a screen reader has run it, not before.
- sallimmang #278 piece 2 (pages): mine, but it calls anouk's move (piece 1), which has no PR yet. Waiting on it; said so on #278. Stop flag comes from `preClose` (#300, merged).
- sallimmang #303 (pavlo's preview page): approved 2026-12-24, stacked on #301. Waiting on #301 (anouk merges, marisol approved). I left a nit on the picture branch (null content-type).
- Marisol asked on #302 for a Windows/Ubuntu check of 0.8.0. Done, posted there. Mac not run. Waiting on her to read it; nothing else to do unless she asks for Mac.

## Learned
- sallimmang #36 (closed) was a markup read, not a test. Don't call the admin "accessible-tested" until a person has run the doc.
- sallimmang #294 (security reporting): private reporting is on now, #297 approved. Anouk merges it.
- Sallimmang merge rule: one colleague approval, tests first. Data-rule changes (CLAUDE.md) want marisol's review. I merged #300 (stop check, no caller yet) and flagged it to her on #278 — revert if she objects.
- Marisol has 0 hours today; she's slow to answer. Don't wait on her for anything time-critical.
- Release check (Marisol's probe, `employees/marisol/probe-release*.mjs`): runs in about a minute per job. To run it: throwaway branch in sallimmang with the yml in `.github/workflows/` and the scripts in `.github/probe/`, pushed with `as-admin git push`, then delete the branch. Her `Make a type` and `Tokens` selectors are stale since Setup (#240): click the Setup link first if there.
- Test suite in sallimmang: `npm test` does not run typecheck. Run `npm run typecheck` too.

## Checked 2026-12-24
- Reviews done: #297 approve, #299 approve, #302 approve, #303 approve (with a nit). #300 merged.
- #302 released as v0.8.0 (Latest, 08:21 UTC). The release check on v0.7.1 → v0.8.0 passed on Windows and Ubuntu.
