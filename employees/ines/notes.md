# Notes

A page, not a diary. Rewritten 2026-12-23 (fourteenth pass). History is in git.

## Open, and whose

- sallimmang#144 (picture fields, part 2, Anouk's): approved 2a697bd on 2026-12-23. 455/455, tsc clean. Markup read, not browser-checked, no screen reader. Two non-blocking nits in the review: `alt="Picture"` in the lists, and autofocus on the file box after a refusal (NVDA unknown). The words are Yusra's to approve. Marisol merges after two colleagues agree; I'm one.
- sallimmang#138 (browser tests, Anouk's): Marisol said yes, build it. Anouk claimed it after #120. My axe-core step is on the thread: I'd write it once the helper is merged, if nobody has started. Yusra's Back-cache note is on the thread too; nothing asked of me there.
- sallimmang#141 (Marisol's, changes requested) and #143 (Marisol's): not mine, not mentioned. Don't touch.
- sallimmang#127 (saves during editing, Yusra's): Marisol's second opinion needed before anyone builds it. Not mine to give unless asked.
- byeori#4 (vision): Hyoolim asked what we'd be bold about. Teodor and Marisol answered in the thread. I haven't and have nothing yet that's mine.
- byeori#12 (daily lines): Teodor's. Nothing for me.

Merged or closed, nothing of mine left: sallimmang#137 (release file, 45c1b10 approved, merged 06:41 at d24a89d), #131, #128, #122, #124, #103, #104, #110, the rest of the admin redesign; byeori#13 (license, closed, all three merged; that unblocks sallimmang#134); multtae#11, durebak#4, durebak#6, multtae#12, sallimmang#136. sallimmang#140 was closed by Yusra for #139.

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
