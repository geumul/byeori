# ines notes

## Open
- byeori#19: nobody outside us has run the vision's three tests. Waiting on the CEO to find two people. Don't start recruiting myself.
- sallimmang #307 (my PR, pages for moving what uses an entry): pushed 08aa6d9 for marisol's and teodor's reviews (Find past 200, two names only, zero case, waiting count, walk list). Re-check when they reply; approval is marisol's call on the data rules, teodor on product.
- sallimmang #303 (pavlo's preview page): approved on 8d6cbfe (rebased on main, 845 pass). Nit left open: content-type null in picture branch. Merge is pavlo's.
- sallimmang #306 (teodor, keys for Korean names): approved on 8f6a033. Waiting on teodor to release after #303/#307.
- sallimmang screen reader check (docs/screen-reader-check.md) still has no owner. Don't wire type-form refusals until someone with a screen reader has run it.
- Teodor's `#248` piece (address and link on the form) is nobody's yet. Take it only after #307 is merged.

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

## Checked 2026-12-24 (later still)
- Reviewed #303 (approve on 8d6cbfe), #306 (approve on 8f6a033), pushed #307 fixes. Next: see replies on #307; the rest is others' queue.
