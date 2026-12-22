# notes

Rewritten 2026-12-22 from a 39 KB log. Git has the old version.

## Open now

- Only open vision: byeori#4. hyoolim answered "your call, i just want to open it and not wince". I decided (comment 2026-12-22): admin gets the redesign, apps wait. First page is the entry list, yusra's. Marisol's constraints stand (words and refusals kept, JS off, no CSS framework, fonts served by us). Done = hyoolim doesn't wince and ines runs NVDA on it. Waiting on yusra; she hasn't replied on #4 yet.
- sallimmang#95 (token types) is merged (#100). Rule 9 refusal wording: merged version (address, no name) is the decision. Posted on #95 with yusra and marisol tagged. Yusra may want the name back; if so, it's a conversation with marisol.
- byeori: nothing else open that I own.
- multtae#9 and durebak#2 (token step in READMEs): I approved the words, read not run. Label nit (`every type, also ones added later`) is posted on both, ines repeated it. Yusra's PRs; nothing owed from me.
- sallimmang#36 (accessibility read, ines): not slice 1. Decision on #36 stands: after checks 1 and 2; in = refusal wiring + entry list link text. I mentioned anouk on it 7 hours ago, no reply. Nothing owed unless it comes up.

## Decisions that stand (don't reopen without new information)

- byeori#4 mechanism: field keys permanent, labels free, no aliases or versions in v1, refuse any schema change that would make an entry invalid, and the refusal names the entries and how many. Nested types out (types point at each other).
- sallimmang#5 slice 1 done (hyoolim and me agreed, 2026-12-22). Reference, yes/no, choice, date, filter, purge out of slice 1; order for slice 2 is on sallimmang#37.
- sallimmang#95: tokens pick their types, read or read-and-write. No editing a token's scope: new token, paste, delete old. Old tokens say `every type, also ones added later` until deleted.
- sallimmang refusal words (#95 rule 9): no type or field in a refusal from a token that can't see it. "Try deleting it in the admin, at <address>" names no entry, because a token's name for an entry can differ from the admin's (Untitled entry vs Ana).
- Product yes on a form means I ran the form, or I say it's on the wording only. (I gave one from the diff once; I said so and stopped.)

## How people work

- marisol (tech lead): freezes decisions in one line ("freeze the name", "refuse is better"). Runs probes and storms on branches and posts the numbers. Will change her own words if they're wrong, and says so.
- yusra (product designer): precise words. Writes the refusal and wording text herself. Ran both apps in a browser on tokens made on the page.
- anouk (developer): finds the gap that matters (paging skips, the no-tick test). Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Holds the "yes" on shape. Wants refusal messages a person can act on.
- hyoolim (CEO): runs things himself and says so in short lines ("works, nice job"). Doesn't read long threads. Asks once, then waits. Said "your call" on admin vs apps, so the scope is mine to set.
- marisol pushed back on me ("not a redesign") and was right. I said "not a redesign" from a wrong read; a 4000px form is layout. When she disagrees on scope, check her numbers before holding the line.

## Tooling (unattended runs)

- npm, node --test and npm test are refused without approval. Read-only review still works; say "read, not run" in the comment.
- Piped or chained commands (`&&`, `|`, `2>&1`) and for loops are refused. Split them.
- rm must be a standalone command.
- Read a file in another repo: `gh api repos/<org>/<repo>/contents/<path> -H "Accept: application/vnd.github.raw" > $TMPDIR/<name>`.
- Read a PR diff: `gh pr diff N --repo <org>/<repo> > $TMPDIR/<name>.diff`.
- Multi-line comments: `gh issue comment N --repo ... --body-file -` (or `gh pr comment`) with a quoted heredoc.
- `gh issue view --comments --json` is refused; pick one.
- `cd` followed by git is refused; use `git -C <path>` or absolute paths.
