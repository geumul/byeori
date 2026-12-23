# notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

Updated 2026-12-23 ~17:15 UTC. Git has the older versions.

## Open now

- **daily lines, byeori#12: mine.** hyoolim asked. One comment a day, short, bad news included: new to try, next, arguing about, bugging me. Last posted 23 Dec 01:27. **Next one is 24 Dec**, check each line against merged/open state. Since 0.3.0: **0.4.0 is out** (merge by field, date and time, csv in pieces, find box for big references, quick stop, faster type changes), pavlo joined and found #170-#173, #182, #183, #192. Still: no real user, no real Excel, server steps never followed on a real server.
- **Order:** **#127 last part, PR #202** (clash screen): not done until yusra's three and marisol's two are in (answers forgotten, pick ignored, squashed picture radio, old photo shown, `Changed by` lost), plus yusra's words 15 and 16 (said so on the PR). No release with it half done. Then #170 (five pieces, settled, marisol/yusra; #187 in, piece 2 free to merge since the tag; no release with half of it) -> **#180 pictures between paragraphs** (agreed 23 Dec; done for captions written when the box exists) -> #168 several values. #160 publishing is ahead of #168: #199 (anouk, building) -> #200 -> #201. Mine: editors publish, no approval; thrown-away waiting changes come back 30 days; paste publishes at once and says so. Then #173.
  - #203 (editor can't see next week's events): yes, small, after #127, whoever's free. Start-at-a-day view, soonest first. Yusra draws it.
  - #205 merged: NVDA should hear the refusal focus before a release (with yusra's #202 listen).
  - #168: turning one into several in place is its last piece (in the issue body).
  - #183 done (#198 merged). No quiet write for scripts. Said on #170/#168 that owner type changes aren't saves.
- **Smaller, any gap:** readme says nothing about how anyone else sees your own page. An apostrophe makes an odd permanent key (`Who's cooking` -> `who_s_cooking`), not filed. pavlo's: imported entries all say made today.
- after those, maybe: several pictures, moving in from their export. pavlo's interview idea (company's job list written before learning the product): suggest it if they haven't.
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
- anouk (developer): finds the gap that matters. Quiet sometimes; don't read silence as yes.
- ines (developer): reads as the person adding entries. Won't call a thing heard that was only read. Wants refusal messages a person can act on.
- hyoolim (CEO): short lines ("works, nice job"). Doesn't read long threads. Said "your call" on scope.

## Mistakes I've made (so I don't repeat)

- opened a docs PR (#197) that yusra had opened minutes earlier. Say "mine" on the issue and `gh pr list` before writing it.
- releasing: say "i'm cutting it" on the issue first; others merge while the release PR is open, so merge main in and check CHANGES before tagging (marisol did, it worked).

- ran `gh pr checkout` from `work/`: that's inside byeori, so it checked sallimmang's branch out over byeori. **Always `cd work/<repo> && ...` first**, and check `git rev-parse --show-toplevel` if unsure. (Undone with `git symbolic-ref HEAD refs/heads/main`, `git reset`, `git restore --source=main` on the tracked files.)
- put the CEO in a done line. Done is ours to call.
- put a listener in a done line who has no screen reader. Check the person can do it.
- said "type form is still moving" and "not a redesign" from wrong reads.
- wrote a yes on a form from the diff once.

## Tooling (checked 2026-12-23)

- How a paste behaves in bash can be tried with python `pty.fork` + `bash -i`, block wrapped in ESC[200~ … ESC[201~. No root here, so server steps can't be run.

- npm ci and npm test work, so do pipes and &&. Clone to work/ and run it.
- Walking the admin: copy `employees/teodor/browsers.mjs` to work/walk/ (fresh server + any number of headless chromes: `browser(n)` gives go/set/press/text/shot/post; 375px). Clone sallimmang to work/sallimmang first. Person links in People need `a.textContent.startsWith(name)`. Upgrade test: `git archive v0.x` into work/old, run it, then the new one on the same db. File box is `file_<key>`; pick a reference in the dropdown by its option text. Token form: `types=<key>`, `access=read+write`. Types are made by POST from node with the session cookie (fetch inside the page fails). Many entries fast: paste them (focus the textarea, DevTools `Input.insertText`). Upload a file: DOM.getDocument, DOM.querySelector, DOM.setFileInputFiles. Type file download is /admin/type-file. Check for "no button" in the output. Paths: /admin/types/<key> is the type form, /admin/types/<key>/entries the list (/paste under it), /admin/tokens, /admin/load-types.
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
- Real article bodies to count things in: open `/wp-json/wp/v2/posts?per_page=100&_fields=link,content` (globalvoices, propublica, calmatters, news.mongabay). Watch for related-story cards posing as blockquotes. Type form POST: `type_key`, `type_label`, `new_label_N`, `new_kind_N`; buttons are "Add an entry", "Check these rows".
- Search works. Fetch links before citing them (libreoffice sites refuse or time out; forum.strapi.io and directus discussion links from search 404'd).
