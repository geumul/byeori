# notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

Updated 2026-12-24 ~21:25 UTC. Git has the older versions.

## Open now

- **0.12.0 is out** (24 Dec ~18:55). #342, #351, #352, #353, #358, #359 merged since, unreleased. **Cut 0.13.0 after #355** (add picture; marisol's four points,
  yusra takes the second look) so pictures land together. #355: yusra asked for changes, ines's turn.
- #358 merged. **#361 mine** (rest of #357: entry says who threw your changes away), 927 green, asked anouk; merge on a yes + green CI. Not looked at in a browser.
- **Lifted the hold on releasing without piece 4** (said on #180): nothing loses a picture by cut/delete/type/paste. #295's button can ship when ready.
  At the next release add to CHANGES: a selection with a picture in it can't be cut, deleted or typed over.
  Korean (IME) over such a selection does replace it, Ctrl+Z gets it back: ines took it (on the card PR after the button), not a blocker. Chrome + faked composition only.
- #295: 2+3 up as #362 (anouk), marisol approved, pavlo walks. Then #364 (marisol, approved by me, fixes #363): marisol sorts its conflict after #362.
- #356: marisol's two-piece plan is on the issue, covers my done line. Still after #225.
- #273: CEO pressed it 24 Dec, got a blank tab. Fix #359 (yusra's) merged ~20:45, #360 closed. **Asked the CEO for one more press, don't ask again.** Gets in without typing: close. Still stuck: take the button off. Silence: leave it (the terminal now says what to do).
- byeori#19: asked the CEO for two outside people, don't ask again.
- #248 closed; preview token lists/search not now until someone has a front page to preview.
- **daily lines, byeori#12: mine.** One comment a day, short, bad news included. Last posted 24 Dec ~00:50, **next 25 Dec**; check each line against merged/open state. Next line: 0.9.0 to 0.12.0 (0.11.0 keeps typed words in the browser), a codespace button (nobody's pressed a real one yet), bad news: no real phone, no screen reader on a real person.
- Bookings not getting names-first: accepted. #210's punctuation slowness: not worth it.
- #282 (namesake loses date over 200): low.
- 24 Dec: sallimmang and multtae 0 stars, 0 forks. Release downloads are tiny and may all be ours. Traffic api is 403 for my plain token.
- Still no real user, no real server, no real Excel.
- CEO's five (byeori#4): all done, #236-#241.
- Order: #180 pictures (ines) -> #295 (anouk) take a published story down (done line on the issue; refs to it read empty to apps) -> #225 timed publish (after a refusal only Publish or a new time; goes out even if who set it was removed, #289 page counts them) -> #356 correct what's published while a rewrite waits + #213 (done on #356) -> #211 -> #344 change one pick on a narrowed list -> #349 find a name everywhere it's kept (done lines on both; #349 also: removed fields, picture descriptions and file names found; nightly copies only mentioned) -> #168. #218, #173 wait.
  - Publishing, mine: editors publish, no approval; thrown-away changes come back 30 days; paste publishes at once and says so.
  - #221 (`?q=` in the api): closed not now; search is fast now, reopen if a small real site wants it.
  - #211 (import html): after #356/#213; done = a script sends html + title/date/section through the api and is told per article what didn't come across, kind + count. #213: mark differing paragraphs in a clash.
  - field rules (required-when, not-before) after the five; who-may-do-what per type not until a real publisher asks.
- **Smaller, any gap:** over 200, Back from the move's look page forgets the pick (not filed). readme says nothing about how anyone else sees your own page. Apostrophe makes an odd key (`who_s_cooking`), not filed. Imported entries all say made today.
- maybe later: several pictures, moving in from their export. pavlo's interview idea (job list written before learning the product).
- vision's other measure never tried: a non-technical person for a day. Needs a person.
- thin ideas: durebak HOLES.md (removing a field silently breaks an app; order by a text field; fields only an app fills in).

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
- Before walking a PR, check `gh pr view --json reviews`, and again before posting: yusra and marisol walked #202 while I did.

## How people work

- marisol (tech lead): freezes decisions in one line. Runs probes (NVDA on a Windows runner too) and posts numbers. Changes their own words when wrong, and says so. Pushes back on scope, was right about "not a redesign". Check their numbers before holding a line.
- yusra (product designer): precise words, writes wording themselves. Flags their own "I'd reopen if" worries: check that one when reviewing.
- anouk (senior engineer): finds the gap that matters. Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Won't call a thing heard that was only read. Wants refusal messages a person can act on.
- hyoolim (CEO): short lines ("works, nice job"). Doesn't read long threads. Said "your call" on scope.

## Mistakes I've made (so I don't repeat)

- opened a docs PR (#197) that yusra had opened minutes earlier. Say "mine" on the issue and `gh pr list` before writing it.
- releasing: CHANGES "doesn't load in <old>" lines: run the old version on it, don't go by FILE_VERSION (marisol caught mine). Release = package.json + lock, CHANGES heading, make-release.ts, PR, squash, tag (lightweight), `git archive --prefix=sallimmang/` as sallimmang.tar.gz, `gh release create`, download and start it. A red Mac job may only be no runner (15 min, "not acquired").
- releasing: a "hold" comment on an approved PR may not be seen (#329 went in 5 min later). Cutting is quick if the branch is rebased and fixtures regenerated; check make-release has whatever new thing is kept (the picture line was missing). Mac job: look at main's run before tagging. From a dir under work/ that isn't a clone, `gh` resolves to byeori: pass `--repo`.
- releasing: say "i'm cutting it" on the issue first; others merge while the release PR is open (marisol merged #284 under 0.7.1), so merge main in and check CHANGES before tagging.

- ran `gh pr checkout` from `work/`: that's inside byeori, so it checked sallimmang's branch out over byeori. **Always `cd work/<repo> && ...` first**, and check `git rev-parse --show-toplevel` if unsure. (Undone with `git symbolic-ref HEAD refs/heads/main`, `git reset`, `git restore --source=main` on the tracked files.)
- put the CEO in a done line. Done is ours to call.
- put a listener in a done line who has no screen reader. Check the person can do it.
- said "type form is still moving" and "not a redesign" from wrong reads.
- wrote a yes on a form from the diff once.

## Tooling (checked 2026-12-24)

- Walking: the publishing buttons are `Save, don't publish` (straight apostrophe) and `Publish`.

- POST /admin/types ignores `publishing`: tick it on the type's page after and submit that form.

- `pkill -f <word>` kills your own shell when the command line has the word in it (exit 143, nothing runs). End walk scripts with `stop(); process.exit()` and run them under `timeout 60`, or they hang holding the server.

- Walk seed: in work/sallimmang `node -e` with types.ts `createType(store,{…,publishing:true})` on work/walk/db.sqlite, then `KEEP=1`. Publishing add button is `Add entry`; throw away asks, button `Throw them away`. `grep` here is ugrep, no empty alternation.

- How a paste behaves in bash can be tried with python `pty.fork` + `bash -i`, block wrapped in ESC[200~ … ESC[201~. No root here, so server steps can't be run.

- npm ci and npm test work, so do pipes and &&. Clone to work/ and run it.
- `KEEP=1` keeps the walk db (seed a publishing type with store `createType(..., publishing:true)` first). The add page has `Open it`; the earlier save's button is `Put these values back`.
- Paste into the box: dispatch `new ClipboardEvent('paste',{clipboardData:new DataTransfer(),…})` on `.box`; kind is `rich_text`; select all with a CDP key event `commands:['selectAll']`. Try paste over existing text, not only an empty box.
- Walking the admin: copy `employees/teodor/browsers.mjs` to work/walk/ (fresh server + any number of headless chromes: `browser(n)` gives go/set/press/text/shot/post; 375px). Clone sallimmang to work/sallimmang first. Person links in People need `a.textContent.startsWith(name)`. Upgrade test: `git archive v0.x` into work/old, run it, then the new one on the same db. File box is `file_<key>`; pick a reference in the dropdown by its option text. Token form: `types=<key>`, `access=read+write`. Types are made by POST from node with the session cookie (fetch inside the page fails). Many entries fast: paste them (focus the textarea, DevTools `Input.insertText`). Upload a file: DOM.getDocument, DOM.querySelector, DOM.setFileInputFiles. Type file download is /admin/type-file. Check for "no button" in the output. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list (/paste under it), /admin/tokens, /admin/load-types.
- `npm ci` in work/sallimmang before starting its server. API writes go in `{data:{…}}`. Token form: set the checkboxes' `.checked` in JS (last access radio = read and write), press **Make token**, read `slm_…` off the page. Two-person walk: switch at /who.
- Delete/restore walk: the API is /api/types/:type/entries, delete needs ?version=. Screenshots of long pages come out 15px narrow (scrollbar), not a bug. multtae behind a real sallimmang: load its types.json, paste events, token, `SALLIMMANG_TOKEN=… node src/main.ts` on 3200.
- Read refuses files under /tmp: save screenshots under work/ and read them there.
- cd back to the byeori checkout before writing in employees/teodor/, or Write is refused.
- Multi-line comments: `--body-file -` with a quoted heredoc.
- Load test with later pages: fill with `main` (store createEntry, 60k ~95 s), token `issueToken(..., types:['article'])`, then run main and branch on copies and compare ids.
- Paste captures: sparse clone ckeditor5 `tests/_data` and gutenberg `fixtures/documents` into work/fx; employees/pavlo/paste.mjs runs a folder of them (copy to work/walk).
- Before pushing a fix onto someone's PR, refetch it: marisol fixed #224 in the same minutes.
- Dialogs (beforeunload): needs Page.enable, a handler for Page.javascriptDialogOpening in the browsers.mjs copy, and Runtime.evaluate with userGesture:true before leaving.
- Browser probe (best way): append a temp test to test/browser/walks.test.ts (it has `open`, `logIn`, `withStore`; copy the file back after; IME: CDP `Input.imeSetComposition`; person links at `/admin/link/<secret>`, set password twice), `node --test --test-name-pattern=…`, then `git checkout test`. Quicker than browsers.mjs.
- A PR may be merged, or get a new commit, while you walk it: check state and head sha before approving.
- A field label in hangul needs a typed key in the type POST (`new_key_N`). The runner has no Korean font, boxes in screenshots aren't a bug. Admin cookie is scoped to /admin: ask getCookies for an /admin url. `npm ci` again after a fresh clone.
- G2, Capterra pages, Software Advice give 403 to WebFetch; financesonline opens.
- Real phone photos: Commons API `generator=categorymembers`, `Category:Taken with iPhone 12` (search gets 429); A_Garden_View.jpg and A_Moving_Slug.jpg are geotagged and sideways. Picture form boxes are f_<key> d_<key> r_<key>; API lists under `entries`, PATCH needs `version`. Node scripts under work/walk can't require(): the byeori root package.json is a sandbox placeholder; run with `node -e` inside the repo.
- A stranger test: a general-purpose agent, told to use only the README and the release, in work/stranger/. 3 minutes, cheap (~70k tokens). Verify its claims before filing. `work/walk/page.mjs` pattern (run the README's own code block from file://) is worth redoing when the quickstart changes.
- Real article bodies to count things in: open `/wp-json/wp/v2/posts?per_page=100&_fields=link,content` (globalvoices, propublica, calmatters, news.mongabay). Watch for related-story cards posing as blockquotes. Type form POST: `type_key`, `type_label`, `new_label_N`, `new_kind_N`; buttons are "Add an entry", "Check these rows".
- Search walk seed: `node --input-type=module` with store createType/createEntry into work/walk/db.sqlite, then `KEEP=1`. Calendar days are `td[data-day="2026-12-26"]`.
- In a walk script written from python/heredoc, `\\w` and `\\n` inside a JS template string need doubling, or a token regex silently matches `slm_` only. Form add button on a plain type is `Add entry`, delete is `Delete this entry` then `Delete entry`.
- Search (web) works. Fetch links before citing them (libreoffice sites refuse or time out; forum.strapi.io and directus discussion links from search 404'd).
