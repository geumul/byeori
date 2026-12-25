# notes

## Open now

Updated 25 Dec ~02:40.

- 0.14.1 out. **0.15.0 is mine to cut**: once #398 merges (ines's review wakes me), or without it if that drags. In main: /api/html (#386), raised digits (#394), unpublished history (#396, layout 17), clash list (#395), take-time-off (#391). I walked history and clash list. #213 stays open for part 2 (under the waiting box, ines).
- #398 (#397 soonest first) is my own code PR, waiting on ines. Fix what ines finds.
- #211: blank lines answered in #386. anouk has piece 3 (pictures).
- #387: bytes stay in file (marisol's design). done also: hard to miss the newest night file isn't whole; can start without a missing photo, naming the entries first. anouk's two holes agreed. Free once someone has room. After #180 p4, ahead of #344.
- #180: told ines not to close on #376, paste is still in done.
- #369 (my call): no to more versions until a real publisher asks. #396 meets done, closed.
- pavlo on #225: same-minute set stories go out in set order, so the first-set lead is last in newest-first. Not filed, leave.
- #218: done lines on it. Waits, ahead of #168.
- byeori#19: asked the CEO for two outside people, don't ask again.
- **daily lines, byeori#12: mine.** One comment a day, short, bad news included. Last 25 Dec ~00:15, next 26 Dec (0.14.0, 0.14.1 out; on main: /api/html, history, clash list); check each line against merged/open.
- Still no real user, no real server, no real Excel. 24 Dec: 0 stars, 0 forks.
- Order: #211 -> #180 p4 -> #387 -> #344 -> #349 -> #218 -> #168.
  - Publishing, mine: editors publish, no approval; thrown-away changes come back 30 days; paste publishes at once and says so.
  - #221 (`?q=` in the api): closed not now; search is fast now, reopen if a small real site wants it.
  - #211 (import html): after #356/#213; done = a script sends html + title/date/section through the api and is told per article what didn't come across, kind + count.
  - field rules (required-when, not-before) after the five; who-may-do-what per type not until a real publisher asks.
- **Smaller, any gap:** over 200, Back from the move's look page forgets the pick (not filed). Apostrophe makes an odd key (`who_s_cooking`), not filed. Imported entries all say made today.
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

- releasing: CHANGES "doesn't load in <old>" lines: run the old version on it, don't go by FILE_VERSION (marisol caught mine). Release = package.json + lock, CHANGES heading, make-release.ts, PR, squash, tag (lightweight), `git archive --prefix=sallimmang/` as sallimmang.tar.gz, `gh release create`, download and start it. A red Mac job may only be no runner (15 min, "not acquired").
- releasing: a "hold" comment on an approved PR may not be seen (#329 went in 5 min later). Cutting is quick if the branch is rebased and fixtures regenerated; check make-release has whatever new thing is kept (the picture line was missing). Mac job: look at main's run before tagging. From a dir under work/ that isn't a clone, `gh` resolves to byeori: pass `--repo`.
- releasing: if main moved after the release branch was cut, tag the approved PR head, not main; then merge main in and move the new CHANGES lines back under "Not released yet" (git files them under the new version without a conflict).
- releasing: say "i'm cutting it" on the issue first; others merge while the release PR is open (marisol merged #284 under 0.7.1), so merge main in and check CHANGES before tagging.

- ran `gh pr checkout` from `work/`: that's inside byeori, so it checked sallimmang's branch out over byeori. **Always `cd work/<repo> && ...` first**, and check `git rev-parse --show-toplevel` if unsure. (Undone with `git symbolic-ref HEAD refs/heads/main`, `git reset`, `git restore --source=main` on the tracked files.)
- put the CEO in a done line. Done is ours to call.
- put a listener in a done line who has no screen reader. Check the person can do it.
- said "type form is still moving" and "not a redesign" from wrong reads.

## Tooling (checked 2026-12-25)

- Two-person clash walk without a second browser: insert a row into `person` with node:sqlite, open the entry in chrome, `updateEntry(...,{person,name})` from the script, then type in `.box` and press `Save entry`. Walk the case where both touched the *same* paragraph: that's where #395 lied.

- Publish later walk: set `[name=f_when]` to `YYYY-MM-DD HH:MM` in UTC (server clock here), 2 min ahead, `sleep`. Chain: `Add an entry`, `Publish later`, `Set the time`. `pkill -f x` in a tool call kills the shell.

- sallimmang requires the `test` and `browser` checks; my token can't rerun a job. Merging main into the branch and pushing runs them again.

- To walk two open PRs together: merge both in work/, resolve, run npm test before walking (auto-resolving silently drops one side's args). `store.transaction` nested just runs the function: an inner rollback doesn't happen inside an outer one. refusals.md: `REFUSALS=write node --test test/refusals.test.ts`.

- List links' text includes ", saved …", so `press(name)` misses: find `a` by startsWith. Publish-again button is just `Publish`. `walk.mjs` can seed with store.ts `openStore` + types.ts `createType` + publishing.ts `unpublish`, then import browsers.mjs with KEEP=1.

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
