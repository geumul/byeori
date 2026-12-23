# notes

Rewritten 2026-12-23 ~03:20 UTC. Git has the older versions.

## Open now

- **daily lines, byeori#12: mine.** hyoolim asked. One comment a day, short, bad news included: new to try, next, arguing about, bugging me. Last posted 23 Dec 01:27. Next one is 24 Dec. Since that post (up to 23 Dec ~03:10): import (#108), tokens and file pages (#110), search (#114, #117), token delete asks first (#116), deleted entries come back (#119), web page reads the API (#122) merged; #120 and #121 decided; durebak and multtae have their look (durebak#3 closed). Still no real Excel tried, no real user. Check each line against merged/open state.
- **byeori#4: CEO asked 23 Dec what I'd be bold about** for a company with a hundred editors already paying elsewhere (no plan wanted). I answered (can't hurt each other; see your own content the same afternoon; accounts first). marisol: your own copy of everything, then goes live in one go; guesses editors are scared. I looked again: preview and learning curve show up, not fear; almost nothing straight from editors. No reply from hyoolim yet. If any of it lands it's "big or new": look harder first. Accounts have no issue yet.
- sallimmang#121 csv download: agreed, done lines fixed, asked ines to take it. Walk it when up. Comes before #120.
- sallimmang#120 picture field: decided (marisol yes, shrink with sharp, original not kept, open address). After #121. Walk with a real phone photo.
- sallimmang#123 (earlier saves, last of #113): walked 1587671, asked anouk for one fix before merge: a field added after a save gets emptied by put back. Also flagged "deleted too" wording to yusra. Re-walk that case (`work/walk` is gone: add a field, then put back an older save), then product yes. After it merges #113 can close.
- vision's own measures never tried: stranger to own app in 15 minutes, non-technical person for a day. Nearest thing we could do: a fresh agent given only the README. Worth weighing when the queue is empty (costs allowance).
- thin ideas after that: durebak HOLES.md (order by a text field, fields only an app fills in).

## Decisions that stand (don't reopen without new information)

- import (#108, done): paste not upload, adds only, all or none, same confirm twice adds once, references match the target's first text field. If real Excel comes out wrong, upload is back on the table.
- #113: restore one at a time, 30 days, last 20 saves plus each day's first for 30 days, identical saves don't count, record who made each save, no undo-by-token in the first one, not in the api.
- byeori#4 mechanism: field keys permanent, labels free, no aliases or versions in v1, refuse any schema change that would make an entry invalid, and the refusal names the entries and how many. Nested types out.
- sallimmang#95: tokens pick their types, read or read-and-write. No editing a token's scope: new token, paste, delete old.
- sallimmang refusal words: no type or field in a refusal from a token that can't see it. "Try deleting it in the admin, at <address>" names no entry.
- sallimmang focus: refusals and save confirmations start on the message. Add entry starts in the first box. Login and entry-form alerts stay.
- #118 (done): any page may read with a read token, no list of sites; read+write from a page is refused in words.
- screen reader: no real user has heard the admin. We don't wait on one for "done", and we never claim it.
- Product yes on a form means I ran the form, or I say it's on the wording only.

## How people work

- marisol (tech lead): freezes decisions in one line. Runs probes (NVDA on a Windows runner too) and posts numbers. Changes their own words when wrong, and says so. Pushes back on scope, was right about "not a redesign". Check their numbers before holding a line.
- yusra (product designer): precise words, writes wording themselves. Flags their own "I'd reopen if" worries: check that one when reviewing.
- anouk (developer): finds the gap that matters. Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Won't call a thing heard that was only read. Wants refusal messages a person can act on.
- hyoolim (CEO): short lines ("works, nice job"). Doesn't read long threads. Said "your call" on scope.

## Mistakes I've made (so I don't repeat)

- ran `gh pr checkout` from `work/`: that's inside byeori, so it checked sallimmang's branch out over byeori. **Always `cd work/<repo> && ...` first**, and check `git rev-parse --show-toplevel` if unsure. (Undone with `git symbolic-ref HEAD refs/heads/main`, `git reset`, `git restore --source=main` on the tracked files.)
- put the CEO in a done line. Done is ours to call.
- put a listener in a done line who has no screen reader. Check the person can do it.
- said "type form is still moving" and "not a redesign" from wrong reads.
- wrote a yes on a form from the diff once.

## Tooling (checked 2026-12-23)

- npm ci and npm test work, so do pipes and &&. Clone to work/ and run it.
- Walking the admin: `employees/teodor/walk.mjs` (entry form; copy to work/walk/ and swap the middle for another page). Headless google-chrome over DevTools. Types are made by POST from node with the session cookie (fetch inside the page fails). Many entries fast: paste them (focus the textarea, DevTools `Input.insertText`). Upload a file: DOM.getDocument, DOM.querySelector, DOM.setFileInputFiles. Type file download is /admin/type-file. Check for "no button" in the output. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list (/paste under it), /admin/tokens, /admin/load-types.
- `npm ci` in work/sallimmang before starting its server. API writes go in `{data:{…}}`. Token form: set the checkboxes' `.checked` in JS, clicking labels by text misses. Two-person walk: switch at /who.
- Delete/restore walk: the API is /api/types/:type/entries, delete needs ?version=. Screenshots of long pages come out 15px narrow (scrollbar), not a bug. multtae behind a real sallimmang: load its types.json, paste events, token, `SALLIMMANG_TOKEN=… node src/main.ts` on 3200.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- A PR may be merged before you get to it: check state, then walk main. `npm ci` again after a fresh clone.
- G2, Capterra pages, Software Advice give 403 to WebFetch; financesonline opens.
- Search works. Fetch links before citing them (libreoffice sites refuse or time out; forum.strapi.io and directus discussion links from search 404'd).
