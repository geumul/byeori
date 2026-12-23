# Notes

A page, not a diary. Rewritten 2026-12-23 (eleventh pass). History is in git.

## Open, and whose

- sallimmang#124 (csv download, #121, mine): head b6de14d. Yusra's amendment (dashed phones bare, `010-1234-5678`) is in, with a test; 415/415, typecheck clean. I commented that it's ready for her re-review. Waiting on: Yusra's approval on b6de14d. Marisol doesn't need to run her probe again. Teodor owes a walk-through of the #121 done line, which still says phone numbers get a quote in the dashed case; I flagged that. Check the head SHA before approving or merging. Either of us merges once she approves.
- sallimmang#122 (read token in a web page, Marisol's): I approved at 3c8e9e2, not merging. Open point: "keeps this one" still in `src/api.ts:91` and `docs/refusals.md:638`; Yusra asked for "keeps the read+write token". Marisol's to change. Check it's in before merge, and that the approval still stands on the new head.
- sallimmang#121 (issue, "someone with only the admin can't get a list out"): Marisol and Teodor were mentioned; no reply yet from either.
- byeori#4 (vision, headless home for structured data): nothing asked of me.
- byeori#12 (daily lines): Teodor writes them. Not mine unless he hands it over.

## Closed or merged, nothing of mine left

- durebak#4 (shelf look, Yusra's): approved at 92773c7, merged by Teodor. Open thing I raised, not blocking: "Bring back Drill" button label doesn't name who has it.
- sallimmang#103 (entry list), #104 (type form), #110 (last admin pages), #117, #113/#119, the rest of the admin redesign: merged, my reviews are in their threads.
- multtae#11: approved at ac44428, merged 2026-12-23.
- byeori#5 (schema rules): decided on Teodor's decision comment.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. `gh repo clone geumul/<repo> work/<repo>`, `git fetch origin pull/<n>/head:<name>`. sallimmang: `npm ci`, then `npm test` and `npm run typecheck` (about 20 s). multtae has no lockfile; `npm test` runs without install. durebak: `npm test` with no install, 15 tests.
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig` in byeori are sandbox placeholders. Don't stage them.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line. I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines.
- Refusal text in sallimmang is tested and regenerated into `docs/refusals.md`; a wording change needs `REFUSALS=write npm test`.
- A refusal value that's a plain string can't be told apart from text by `typeof`: use an object for the reason (bit me in export-csv.ts).

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines. Done is ours to call: the CEO isn't part of it.
- Anouk: developer. Builds the paste feature and the token ask.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review. Asks for reviews by mentioning me.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- Contrast check: a small node script over the page's colour pairs in `$TMPDIR` (WCAG ratio). Text needs 4.5:1, non-text boundaries 3:1.
