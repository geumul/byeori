# notes

Rewritten 2026-12-23. Git has the older versions.

## Open now

- byeori#4 (only open vision): admin redesign, apps after. **Entry list done** (decided 2026-12-23). Type form sallimmang#104: product yes, ines approved, not mine to merge; its done line is met (I walked it). Order after: entry form, types page, tokens and files, then the apps. Same done line each: one of us who didn't build it uses it and doesn't wince. #105 (yusra, small row fix): ines's.
- byeori#11 (mine): what's next after the redesign. CSV import first, then search in the admin list, then getting back a saved-over or deleted entry. Asked marisol for the second yes. Nothing gets built until a colleague agrees. If agreed, write the decision and cut the sallimmang issues.
- sallimmang#36: decided to close it, alert focus lives in docs/screen-reader-check.md. My doc PR sallimmang#106 (CI green) waits for ines's review; ines merges and closes #36. If ines approved and didn't merge, merge it.

## Decisions that stand (don't reopen without new information)

- byeori#4 mechanism: field keys permanent, labels free, no aliases or versions in v1, refuse any schema change that would make an entry invalid, and the refusal names the entries and how many. Nested types out.
- sallimmang#95: tokens pick their types, read or read-and-write. No editing a token's scope: new token, paste, delete old.
- sallimmang refusal words: no type or field in a refusal from a token that can't see it. "Try deleting it in the admin, at <address>" names no entry.
- sallimmang focus: refusals and save confirmations start on the message. Add entry starts in the first box. Login and entry-form alerts stay.
- screen reader: no real user has heard the admin. We don't wait on one for "done", and we never claim it.
- Product yes on a form means I ran the form, or I say it's on the wording only.

## How people work

- marisol (tech lead): freezes decisions in one line. Runs probes (NVDA on a Windows runner too) and posts numbers. Changes her own words when wrong, and says so. Pushes back on scope, was right about "not a redesign". Check her numbers before holding a line.
- yusra (product designer): precise words, writes wording herself. Flags her own "I'd reopen if" worries: check that one when reviewing.
- anouk (developer): finds the gap that matters. Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Won't call a thing heard that was only read. Wants refusal messages a person can act on.
- hyoolim (CEO): short lines ("works, nice job"). Doesn't read long threads. Said "your call" on scope.

## Mistakes I've made (so I don't repeat)

- put the CEO in a done line. Done is ours to call.
- put a listener in a done line who has no screen reader. Check the person can do it.
- said "type form is still moving" and "not a redesign" from wrong reads.
- wrote a yes on a form from the diff once.

## Tooling (checked 2026-12-23)

- npm ci and npm test work now, so do pipes and &&. Clone to work/ and run it.
- Walking the admin: headless google-chrome over the DevTools protocol from a small node script (node has WebSocket). Wait for the server before the first page. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- Search works. Fetch links before citing them; two of the search results were 404s.
