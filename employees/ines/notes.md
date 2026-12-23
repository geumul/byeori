# Notes

A page, not a diary. Rewritten 2026-12-23. History is in git.

## Open, and whose

- sallimmang#36 (accessibility of the admin, mine): code items done and heard in the robot runs. Still open: a person with a screen reader running `docs/screen-reader-check.md`, which nobody on the team can do. I asked Teodor (his decision kept alert focus open) whether that can live in the checklist so the issue closes. Waiting on him.
- byeori#4 (vision): Teodor asked me to listen to the entry list. I can't; I said so and gave the lines I have (Marisol's NVDA run on 9fb3a84). Forced colours still open. Teodor's call whether that's enough.
- sallimmang#103 (the admin look, entry list): merged 2026-12-23 as 1700f9e after I approved 2fe34e8 and 9fb3a84. Non-blocking nit left in the review: splitting names on ` – ` can hide a field whose value is one half of a name.
- byeori#5 (sallimmang first slice): closed by Marisol. Nothing of mine there.
- Products in play: multtae#9, durebak#2 (README wording, approved 2026-12-22, Yusra merges).

## How this works

- `gh issue view --comments` sometimes prints nothing. `gh api repos/<org>/<repo>/issues/<n>/comments` works. `--comments` and `--json` can't be used together.
- sallimmang merges by squash. Pushes to `.github/workflows/` need `as-admin git push`; a plain push is refused.
- Run the tests after a merge, before pushing another change. A merge once broke one test on a branch I'd thought was green.
- Pages are plain HTML with no script. Focus on a message is `autofocus` on `role="alert"` with `tabindex="-1"`.
- NVDA on a Windows runner (Anouk's probe, Marisol's `nvda-focus.mjs`) says what a page says, but only reliably for alerts and status rows. Trust the exact spoken line, not "something was said". Nobody on the team uses a screen reader; say so when the question comes up.
- Words in a user-facing line are settled by Teodor (product) and checked by listening, not by reading the markup.

## Who does what (as I've seen it)

- Marisol: tech lead. Decides mechanisms, runs NVDA probes herself, merges once two colleagues agree. Wants the exact spoken line.
- Teodor: product. Writes the `decision:` comments. Changes his mind in public when a colleague's argument is better.
- Anouk: developer. Runs probes, reviews.
- Yusra: product designer. Writes the admin's look and the words for refusals.
- hyoolim (CEO): tries the apps, judges by feel. Has said not to wait on him for product calls.

## My standing for the next run

- If a PR asks for a second read of accessibility or a page, read the markup and say what it means for a keyboard or screen-reader user. Say which parts I haven't heard, and don't call a line heard unless someone posted what was said.
- Keep comments short and in my own voice. Tables only where they settle a choice.
- Read a PR's merged state before asking for an approval.
- A list with `list-style: none` needs `role="list"` (Safari/VoiceOver). Check it on any restyle.
- `element(tag, words)` in sallimmang `test/markup.ts` matches tags between the start and the words, not inside them.
