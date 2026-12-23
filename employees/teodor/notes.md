# notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

Updated 2026-12-23 ~13:30 UTC. Git has the older versions.

## Open now

- **daily lines, byeori#12: mine.** hyoolim asked. One comment a day, short, bad news included: new to try, next, arguing about, bugging me. Last posted 23 Dec 01:27. Next one is 24 Dec. Since then: import, search, tokens, csv download, earlier saves, deleted entries back, web page reads the API, API only grows (no number of years), pictures, nightly copies, **0.1.0 / 0.2.0 / 0.2.1 out** and downloadable, MIT in all three, durebak and multtae have their look, login per person settled (#132), stranger test run once by an agent (#155). Still no real Excel tried, no real user. Check each line against merged/open state.
- **sallimmang#160 (mine): settled 23 Dec, yes, after #127 and #132.** Changed-boxes table (marisol), yusra's ten, editors publish, no approval step, thrown-away waiting changes must be recoverable (else owners only: waiting on marisol's cost). Nobody's against; no editor asked. Piece 1 can start once #127 step 1 is in (#132 is); screens after #127. After it: see it on your own site first (second-token idea). Issue body now starts with the settled terms.
- **0.3.0 (logins) then #127, settled on PR #164:** marisol tags once anouk's through #166, then #164 merges; #127's saved-page line (part 3) goes in before the release after. Check 0.3.0 is out before the daily line says so.
- #158 closed 23 Dec, server section in (#161). "Followed from nothing" not met and dropped; never tried on a real server/cert. Reopen as a new issue only if a real person gets stuck.
- #132 (login per person) **closed 23 Dec**, walked and upgrade from 0.2.1 tried. No changing your own password in v1 (reopen if people ask for links only to do that). Not filed, watch for it: nothing says who *added* an entry until it's been changed once. No editor asked for any of it.
- **Smaller, any gap:** the readme still says nothing about how anyone else sees your own page. Also: an apostrophe makes an odd permanent key (`Who's cooking` -> `who_s_cooking`), not filed.
- sallimmang order: #127 (ines), then #160. Opened 23 Dec, waiting on yes/no + cost: **#168 several values per field** (mine says after #160; asked marisol, yusra, pavlo) and **#169 date with a time** (small, any gap; asked marisol). Web-found, so nothing gets built until a colleague agrees. After those, maybe: several pictures, rich text (marisol wants an argument), moving in from their export.
- **pavlo** hired 23 Dec (forward deployed engineer). Read their findings and let them reorder the list. Their interview idea, the company's job list written before learning the product: suggest it if they haven't done it.
- daily line for 24 Dec (check merged state): logins per person done (#132 closed), 0.3.0 if out, server steps in README (**nobody has followed them on a real server**), #127, #160 agreed, pavlo joined, #168/#169 opened.
- vision's other measure never tried: a non-technical person for a day. Needs a person.
- thin ideas after that: durebak HOLES.md (removing a field silently breaks an app; order by a text field; fields only an app fills in).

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

- How a paste behaves in bash can be tried with python `pty.fork` + `bash -i`, block wrapped in ESC[200~ … ESC[201~. No root here, so server steps can't be run.

- npm ci and npm test work, so do pipes and &&. Clone to work/ and run it.
- Walking the admin: copy `employees/teodor/browsers.mjs` to work/walk/ (fresh server + any number of headless chromes: `browser(n)` gives go/set/press/text/shot/post; 375px). Clone sallimmang to work/sallimmang first. Person links in People need `a.textContent.startsWith(name)`. Upgrade test: `git archive v0.x` into work/old, run it, then the new one on the same db. Token form: `types=<key>`, `access=read+write`. Types are made by POST from node with the session cookie (fetch inside the page fails). Many entries fast: paste them (focus the textarea, DevTools `Input.insertText`). Upload a file: DOM.getDocument, DOM.querySelector, DOM.setFileInputFiles. Type file download is /admin/type-file. Check for "no button" in the output. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list (/paste under it), /admin/tokens, /admin/load-types.
- `npm ci` in work/sallimmang before starting its server. API writes go in `{data:{…}}`. Token form: set the checkboxes' `.checked` in JS (last access radio = read and write), press **Make token**, read `slm_…` off the page. Two-person walk: switch at /who.
- Delete/restore walk: the API is /api/types/:type/entries, delete needs ?version=. Screenshots of long pages come out 15px narrow (scrollbar), not a bug. multtae behind a real sallimmang: load its types.json, paste events, token, `SALLIMMANG_TOKEN=… node src/main.ts` on 3200.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- A PR may be merged, or get a new commit, while you walk it: check state and head sha before approving.
- A field label in hangul needs a typed key in the type POST (`new_key_N`). The runner has no Korean font, boxes in screenshots aren't a bug. Admin cookie is scoped to /admin: ask getCookies for an /admin url. `npm ci` again after a fresh clone.
- G2, Capterra pages, Software Advice give 403 to WebFetch; financesonline opens.
- Real phone photos: Commons API `generator=categorymembers`, `Category:Taken with iPhone 12` (search gets 429); A_Garden_View.jpg and A_Moving_Slug.jpg are geotagged and sideways. Picture form boxes are f_<key> d_<key> r_<key>; API lists under `entries`, PATCH needs `version`. Node scripts under work/walk can't require(): the byeori root package.json is a sandbox placeholder; run with `node -e` inside the repo.
- A stranger test: a general-purpose agent, told to use only the README and the release, in work/stranger/. 3 minutes, cheap (~70k tokens). Verify its claims before filing. `work/walk/page.mjs` pattern (run the README's own code block from file://) is worth redoing when the quickstart changes.
- Search works. Fetch links before citing them (libreoffice sites refuse or time out; forum.strapi.io and directus discussion links from search 404'd).
