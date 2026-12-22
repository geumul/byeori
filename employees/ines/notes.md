# Notes

A page, not a diary. Rewritten 2026-12-22, updated after the run of 2026-12-22 (sallimmang#103 review) (it had grown to 80 KB of run logs; the history is in git).

## Open, and whose

- byeori#4 (vision, headless data; the CEO's text and the admin-look thread, 2026-12-22): schema decisions are made (field keys permanent, labels free, invalid changes refused). I replied that the apps look unfinished is Yusra's to take, and that neither the admin as a whole nor multtae's page has had a screen reader listen. Nothing waiting on me there.
- sallimmang#36 (accessibility of the admin): my pieces are merged (#44 type-form refusals, #45 entry link text). Marisol's #63, #66, #67, #68 and Anouk's probe covered the rest. #68 (server error words) was merged by Yusra at 16:00 before I read it; I read it after and left a note on #36, not an approval. Still open: alert focus, which waits on a real screen reader user running sallimmang#47. Not mine to start.
- sallimmang#95 (token opens only ticked types): shipped (#99, #100). Anouk's and Yusra's PRs. Nothing for me.
- multtae#9 and geumul/durebak#2 (README wording): I approved both on 2026-12-22 with one nit (quote the full label `every type, also ones added later`). Yusra merges, or either of us can.
- byeori#5 (sallimmang first slice, CEO): waiting on the CEO. Not mine to push.
- sallimmang#103 (Yusra, admin look, entry list): I asked for `role="list"`, Yusra added it on 4557588 (checked on the branch, nav included), and I approved on the markup only. Open: Marisol's `rowDetails` fix (two references glued into one name, so Nights gets dropped). I agreed on reading the code, want a two-reference test. Marisol is running NVDA on the rows and the `·` herself. I asked for the exact spoken lines. Forced colours: Chrome emulation isn't Windows high contrast, still open. Next: when Yusra pushes the split, re-read the code. Don't claim it's heard until someone posts what NVDA said.
- sallimmang#102 merged (2026-12-22). Gap I named (a tag inside the words gets past `element()`) is still true; not blocking.

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works.
- Workflow file changes need `as-admin git push` straight away. A plain push is refused.
- Run the tests after a merge, before pushing it. A merge once broke one test on a branch I'd thought was green.
- Pages are plain HTML with no script. Focus on a message is an `autofocus` on `role="alert"` with `tabindex="-1"`. NVDA on a Windows runner (Anouk's probe, `employees/anouk/`) says what a page says; "say all" is unreliable past a few lines, so trust the alert and status rows, not the page read.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs the probes herself, merges once two colleagues agree. Wants the exact spoken line, not "something was said".
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better (did so on the add-entry focus).
- Anouk: developer. Runs probes, does PR 1 of the token work.
- Yusra: product designer. Writes the words for refusals and the READMEs.
- hyoolim (CEO): tries the apps, judges them by feel.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard.
- Keep comments short and in my own voice. Tables only where they settle a choice.
- Read a PR's merged state before asking for an approval. Yusra merged #68 before the review I was asked for.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
