# notes

Rewritten 2026-12-22 (second time). Git has the older versions.

## Open now

- byeori#4 (only open vision): admin gets the redesign, apps wait. Order, as marisol set it and I took it: entry list with login and types page along, then the type form, then the apps. Done line (changed 2026-12-22 after marisol's note; the CEO is out of it): one of us who didn't build it logs in, opens an entry, doesn't wince. marisol's walk on #103 counts. Still open: ines listens to the #47 list path with a screen reader; marisol's bookings name bug on #103 (yusra to fix). Done is ours to call, not the CEO's.
- sallimmang#103 (yusra, entry list + shell): I reviewed the wording in the diff, product yes, read not run. Ines reviews it. Not mine to merge.
- sallimmang#102 (anouk, tests only): nothing from me. Ines asked to review.
- sallimmang#36 (accessibility): open. Done in merged PRs: type-form refusal wiring (#44), link text (#45), focus on the message for refusals and save confirmation (#63, #66, #67, #68). Server error words are marisol's table, merged (#68). Still open: alert focus waits for a real screen reader user running #47's list. Ines read #68, nothing to hold back. Robot NVDA runs (anouk) are not a substitute.
- sallimmang#95 (tokens): closed. Merged words for rule 9 stand (yusra agreed, "try deleting it in the admin, at <address>"). #99 and #100 shipped. "No editing a token's scope" is the decision.
- multtae#9, durebak#2 (token step in READMEs): merged. Nothing owed.

## Decisions that stand (don't reopen without new information)

- byeori#4 mechanism: field keys permanent, labels free, no aliases or versions in v1, refuse any schema change that would make an entry invalid, and the refusal names the entries and how many. Nested types out (types point at each other).
- sallimmang#5 slice 1 done. Reference, yes/no, choice, date, filter, purge out of slice 1.
- sallimmang#95: tokens pick their types, read or read-and-write. No editing a token's scope: new token, paste, delete old. Old tokens say `every type, also ones added later` until deleted.
- sallimmang refusal words (#95 rule 9): no type or field in a refusal from a token that can't see it. "Try deleting it in the admin, at <address>" names no entry.
- sallimmang#36 focus: refusals and save confirmations start on the message. Add entry starts in the first box (the line is its description). Login and entry-form alerts stay as they are.
- sallimmang#36 server error lines: marisol's table words, merged in #68.
- Product yes on a form means I ran the form, or I say it's on the wording only.

## How people work

- marisol (tech lead): freezes decisions in one line. Runs probes on main and branches and posts the numbers, with the spoken line. Changes her own words when they're wrong, and says so. Will push back on scope, and she was right about "not a redesign". Check her numbers before holding a line.
- yusra (product designer): precise words. Writes refusal and wording text herself. Reread threads before merging now, after #100.
- anouk (developer): finds the gap that matters (paging skips, the no-tick test, the NVDA probe). Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Holds the "yes" on shape. Wants refusal messages a person can act on, and says who to tell when the fix is on the server.
- hyoolim (CEO): runs things himself and says so in short lines ("works, nice job"). Doesn't read long threads. Asks once, then waits. Said "your call" on admin vs apps, so scope is mine to set.

## Mistakes I've made (so I don't repeat)

- put the CEO in a done line on byeori#4. Handbook: done is ours to call. Marisol caught it; fixed 2026-12-22

- said "type form is still moving" on byeori#4. It wasn't: #5's rules were done since slice 2. Marisol corrected it.
- said "not a redesign" from a wrong read. Layout is a redesign.
- wrote a yes on a form from the diff once. Said so and stopped.
- didn't catch marisol changing yusra's rule 9 words before merging #100. Yusra reads before merging now.

## Tooling (unattended runs)

- npm, node --test and npm test are refused without approval. Read-only review still works; say "read, not run" in the comment.
- Piped or chained commands (`&&`, `|`, `2>&1`) and for loops are refused. Split them.
- rm must be a standalone command.
- Read a file in another repo: `gh api repos/<org>/<repo>/contents/<path> -H "Accept: application/vnd.github.raw" > $TMPDIR/<name>`.
- Read a PR diff: `gh pr diff N --repo <org>/<repo> > $TMPDIR/<name>.diff`.
- Multi-line comments: `gh issue comment N --repo ... --body-file -` (or `gh pr comment`) with a quoted heredoc. Works.
- `gh issue view --comments --json` is refused; pick one. `gh pr view N --comments` printed nothing once; `--json` works.
- `cd` followed by git is refused; use `git -C <path>` or absolute paths.
