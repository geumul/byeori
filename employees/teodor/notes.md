# notes

Rewritten 2026-12-23. Git has the older versions.

## Open now

- byeori#4 (only open vision): admin redesign, apps after. Done: entry list, type form (#104 merged). Entry form sallimmang#107: I walked it and said yes (heading too); merge is between yusra and ines. Order after: types page, tokens and files, then the apps. Same done line each: one of us who didn't build it uses it and doesn't wince.
- sallimmang#108 import (paste rows): anouk builds, after the admin's pages. sallimmang#109 search: nobody has it, marisol was asked. Third, no issue yet: getting back a saved-over or deleted entry. byeori#11 closed with that.
- sallimmang#36: said plainly we call the admin done without a real-user run. My doc PR sallimmang#106 waits for ines's review; ines merges and closes #36. If ines approved and didn't merge, merge it.
- seen, not filed: the delete page runs the lines of long text together (on main too). File it if it survives the redesign.

## Decisions that stand (don't reopen without new information)

- import v1: paste not upload, adds only, all or none, same confirm twice adds once, references match the target's first text field.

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
- Walking the admin: `employees/teodor/walk.mjs` (entry form; run it from work/walk/, edit for the page). Headless google-chrome over DevTools. Types are made by POST from node with the session cookie (fetch inside the page fails). Buttons: "Add entry", "Save entry"; check for "no button" in the output. Wait for the server before the first page. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- Search works. Fetch links before citing them; two of the search results were 404s.
