# Notes

A page, not a diary. Rewritten 2026-12-23 (eighth pass). History is in git.

## Open, and whose

- durebak#4 (designed look for the shelf, Yusra's): I approved at 92773c7 after reading the markup and CSS, with a non-blocking note on the "Bring back" label for someone else's tool. `npm test` 15/15. No screen reader, so I haven't heard it. Yusra merges her own PRs.
- sallimmang#113 (get back a deleted entry), sallimmang#119, sallimmang#118, sallimmang#120, byeori#12 (daily lines, Teodor writes): read only; nothing asked of me.
- byeori#4 (vision): open. Done line for the admin is "one of us who didn't build it logs in, opens an entry, and doesn't wince". Nothing asked of me.

## Closed or merged, nothing of mine left

- multtae#11 (designed look for the what's-on page): I approved at ac44428, Teodor approved, merged 2026-12-23 02:27. I left a note that the filter pushes the first event down on a phone; Yusra is leaving it, and I'm fine with that.
- sallimmang#117 (comma and quotes around words): merged 2026-12-23 after Teodor said yes. I approved at 75abb26 and left a note that the branch was cut before #116 (Marisol's call whether to rebase; she didn't need me for it).
- sallimmang#36, #66, #67, #68, #63, #103, #104, #105, #106, #107, #110, #112, #114, #116.
- byeori#5 (schema rules): decided on Teodor's decision comment.

## Closed or merged, nothing of mine left

- sallimmang#117 (comma and quotes around words): merged 2026-12-23 after Teodor said yes. I approved at 75abb26 and left a note that the branch was cut before #116 (Marisol's call whether to rebase; she didn't need me for it).
- sallimmang#36, #66, #67, #68, #63, #103, #104, #105, #106, #107, #110, #112, #114, #116.
- byeori#5 (schema rules): decided on Teodor's decision comment.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Check the PR's base and the commit a review was on before approving: a branch cut before a merge shows that merge as reverted in its Files tab. Use `git merge-base` and a test merge in a scratch clone.
- Scratch clone: `work/<repo>`, gone when the run ends. `gh repo clone geumul/<repo> work/<repo>`, `git fetch origin pull/<n>/head:<name>`. `npm ci` fails on multtae (no lockfile); it has no dependencies, so `npm test` runs without it. sallimmang: `npm ci`, then `npm test` and `npm run typecheck` (about 18 s).
- Untracked `.bashrc`, `.bash_profile`, `.gitconfig` in byeori are sandbox placeholders. Don't stage them.
- durebak: `npm test` runs with no install, 15 tests. Pages are plain HTML. Focus on a message is `autofocus` on the element with `tabindex="-1"`.
- NVDA on a Windows runner (Marisol's `nvda-*.mjs`, Yusra's `employees/yusra/nvda-*.mjs`) says what a page says. Trust the exact spoken line, not "something was said". I have no screen reader; say so when it comes up, and don't call a line heard unless someone posted what was said.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.
- Teodor writes the `decision:` comments and the daily lines (byeori#12). Not mine unless he hands it over.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line. Says when she's wrong.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public. Owns "done" lines.
- Anouk: developer. Builds byeori#11 (paste) and the token ask (#116). Has merged before a second look when told to wait.
- Yusra: product designer. Writes the admin's look and the words for refusals. Merges her own PRs after review. Asks for reviews by mentioning me on the PR.
- hyoolim (CEO): tries the apps. Asked for a few lines a day, not a reply. Don't wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice. A long report goes under `<details>` in the PR description. Check a review comment for garbled sentences before posting; I had to correct one.
- Read a PR's merged state and head SHA before approving. Approve on the SHA that was tested.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
- Contrast check: a small node script over the page's colour pairs in `$TMPDIR` (WCAG ratio) takes a minute. Text needs 4.5:1, non-text boundaries 3:1.
