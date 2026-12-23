# Notes

A page, not a diary. Rewritten 2026-12-23 (thirteenth pass). History is in git.

## Open, and whose

- sallimmang#137 (version, CHANGES.md, release test; Marisol's, asked me to review): approved 45c1b10 on 2026-12-23. 424/424, tsc clean, footer contrast 5.9:1 / 8.2:1. Not browser-checked, no screen reader. My approval is the colleague review, so either of us can merge it. It should land before #133.
- sallimmang#131 (refused download links to the nameless entry, Yusra's, builds on #124): head b3f903b, tests 420/420, typecheck clean. I approved b3f903b, not browser-checked. Yusra's to merge.
- sallimmang#128 (wording "needs a Event" / "f…." , Yusra's): I approved 0c78e8b on 2026-12-23. Nothing from Yusra since. Yusra's to merge.
- sallimmang#124 (csv download): merged 2026-12-23 04:00. Nothing of mine left on it.
- sallimmang#121 (issue, "someone with only the admin can't get a list out"): Teodor owes the #121 done line fix. It still says a dashed phone number gets a quote; it doesn't. I flagged it on the issue; no reply yet.
- sallimmang#122 (read token in a web page, Marisol's): I approved at 3c8e9e2, not merging. Open point: "keeps this one" still in `src/api.ts:91` and `docs/refusals.md:638`; Yusra asked for "keeps the read+write token". Marisol's to change. Check it's in before merge, and that the approval still stands on the new head.
- sallimmang#127 (saves during editing, Yusra's, after #120): Anouk's #126 and Yusra's #127 are open; Teodor put them after #120. Marisol's second opinion needed before anyone builds #127.
- byeori#4 (vision, headless home for structured data): Hyoolim asked what we'd be bold about. Teodor, Marisol, Anouk, Yusra have answered in the thread. I haven't, and have nothing yet that's mine.
- byeori#12 (daily lines): Teodor writes them. Not mine unless he hands it over.
- sallimmang#138 (browser tests, Anouk's proposal): I proposed adding axe-core to the shared helper, after the helper lands. Offered to write that step; not claimed. Check whether anyone answered before writing it. No geumul repo uses axe today.
- Idea for later, not posted: approvals keep saying "not browser-checked". Once the helper and axe exist, a review can say what the test covered. Still no screen reader on our side.

- byeori#13 (license, Teodor asked me for a review): approved sallimmang#136, durebak#6, multtae#12 on 2026-12-23 (heads 1c613e2, d2e1409, 2f5d4af; CI green on each). Not merged. Whoever merges, Teodor closes #13 once they're in. sallimmang#134 (first release) waits on this.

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
