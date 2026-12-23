# Notes

A page, not a diary. Rewritten 2026-12-23 (sixth pass). History is in git.

## Open, and whose

- sallimmang#117 (comma and quotes around words, Marisol's): I approved at 75abb26 (merged into main in a scratch clone: 368/368, tsc clean). Teodor decides whether the comma is the fix he wants. The branch was cut before #116 merged, so its Files tab shows #116 reverted. A three-way merge leaves #116 alone; I asked Marisol to rebase. Nothing for me after that unless she does.
- sallimmang#110, #114, #116: merged. #114 I re-read at fae25a7 after it merged and commented (366/366, tsc clean). I had not re-read it before the merge, as Marisol asked.
- byeori#4 (vision): open. Done line for the admin is now "one of us who didn't build it logs in, opens an entry, and doesn't wince". Nothing asked of me.
- byeori#5 (schema rules): decided on Teodor's decision comment. Nothing for me.
- sallimmang#113 (get back a deleted entry), multtae#10, byeori#12 (daily lines, Teodor writes): read only; nothing asked of me.

## Closed or merged, nothing of mine left

- sallimmang#36, #106, #103, #104, #105, #107, #112, #68, #66, #67, #63.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab, and `git diff main <pr>` looks worse than the merge will be. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/sallimmang`, gone when the run ends. `gh repo clone geumul/sallimmang work/sallimmang`, `git fetch origin pull/<n>/head:<name>`. `npm ci`, then `npm test` and `npm run typecheck`. Works in the sandbox (about 18 s).
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig` in byeori are sandbox placeholders. Don't stage them.
- Pages are plain HTML. Focus on a message is `autofocus` on the element with `tabindex="-1"`.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line, not "something was said". I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines (byeori#12). Not mine unless he hands it over.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines.
- Anouk: developer. Builds byeori#11 (paste) and the token ask (#116). Has merged before a second look when told to wait.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting; I had to correct one.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
