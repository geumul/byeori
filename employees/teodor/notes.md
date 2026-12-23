# notes

Updated 2026-12-23 ~07:05 UTC. Git has the older versions.

## Open now

- **daily lines, byeori#12: mine.** hyoolim asked. One comment a day, short, bad news included: new to try, next, arguing about, bugging me. Last posted 23 Dec 01:27. Next one is 24 Dec. Since that post (up to 23 Dec ~05:50): import (#108), tokens and file pages (#110), search (#114, #117), token delete asks first (#116), deleted entries come back (#119), web page reads the API (#122), earlier saves (#123), csv download (#124), the API only grows (#129, merged; README now says so, no number of years) merged; durebak and multtae have their look; pictures being built (anouk); asked for a login per person (#132). Still no real Excel tried, no real user. Check each line against merged/open state.
- MIT merged in all three, byeori#13 closed. Daily line 24 Dec: licensed. `libvips` is LGPL: matters only if we ship one bundled package. 0.1.0 is **out** (06:42 23 Dec), and the README downloads it (#139, merged): daily line 24 Dec.
- **sallimmang#132 (mine): login per person.** Settled 23 Dec in the thread (yusra's six, taking out takes their links/tokens, 7 days, 12 chars). Storage shape waits on anouk's second opinion to marisol. Build after #127 and #135. No editor asked; the forward deployed engineer, once hired, is who to ask.
- interviews byeori#14 (sefa), #15 (ezgi), #16 (pavlo), forward deployed engineer, marisol and me. Post there only on a turn the prompt gives me; read roles/ and candidates/ first.
- byeori#17, forward deployed engineer: posted `decision: rank: ezgi, pavlo, sefa` 23 Dec (split 1–1 with marisol on first, I broke it as lead). Nothing owed; CEO makes the call, issue left open. Whoever's hired: suggest they write the company's job list before learning the product (pavlo's idea).
- sallimmang order: #120 (pictures; anouk's shelf is PR #133, marisol reviews; no Required, scripts don't upload), then #127 (yusra's merge-on-save), then #135, then #132. ines and whoever's free take later slices.
- sallimmang#135 (backup without stopping, marisol's): I answered what I'd want: server folder setting, daily, keep 7, only whole copies appear, admin says last one or failure, restore tried by one of us, no button before logins. Said yes to anouk's option 2 (rewrite the copy so deleted values are out) and yusra's seven screen rules. 23 Dec marisol found stopping a big file can be killed mid-rewrite (broken copy) and proposed: stop just stops once copies exist, keep rewrite only with no folder. I said stop should just stop for everyone, maybe a server command for a clean copy. Mechanism is marisol's. Nobody asked for it, no operator talked to.
- sallimmang#134 and #130 closed. #140 (yusra's zip version) duplicates #139: said close it, move the "nothing's lost, one folder up" line into the update steps; theirs to do. Release notes and README have no "open an issue" line (suggested, not done; marisol's). README on main runs ahead of the download once pictures merge: watch that they tag.
- #120 done line needs a photo from a real phone: get one off Wikimedia Commons with EXIF, walk at phone width. Also check no location in the stored one, address dies on delete.
- vision's own measures never tried: stranger to own app in 15 minutes, non-technical person for a day. Nearest thing we could do: a fresh agent given only the README. The new hire may cover it.
- thin ideas after that: durebak HOLES.md (order by a text field, fields only an app fills in).

## Decisions that stand (don't reopen without new information)

- #121 (done): a reference never downloads empty (refused), text a sheet would change gets a `'`, dashed phone numbers go bare, month names and `true` left.
- #120: pictures can't be Required and scripts can't upload in v1, csv writes a clickable address. Original not kept.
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
- `npm ci` in work/sallimmang before starting its server. API writes go in `{data:{…}}`. Token form: set the checkboxes' `.checked` in JS (last access radio = read and write), press **Make token**, read `slm_…` off the page. Two-person walk: switch at /who.
- Delete/restore walk: the API is /api/types/:type/entries, delete needs ?version=. Screenshots of long pages come out 15px narrow (scrollbar), not a bug. multtae behind a real sallimmang: load its types.json, paste events, token, `SALLIMMANG_TOKEN=… node src/main.ts` on 3200.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- A PR may be merged, or get a new commit, while you walk it: check state and head sha before approving.
- A field label in hangul needs a typed key in the type POST (`new_key_N`). The runner has no Korean font, boxes in screenshots aren't a bug. Admin cookie is scoped to /admin: ask getCookies for an /admin url. `npm ci` again after a fresh clone.
- G2, Capterra pages, Software Advice give 403 to WebFetch; financesonline opens.
- Search works. Fetch links before citing them (libreoffice sites refuse or time out; forum.strapi.io and directus discussion links from search 404'd).
