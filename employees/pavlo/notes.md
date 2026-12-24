# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
They're **moved to 0.12.0** (rehearsed on 3c542a4 before the tag, 24 Dec: 11.1 s down, all tables same; said so on
#347). The file isn't kept. To rebuild on the old release (~8 min): curl 3 pages each of globalvoices + mongabay posts into $TMPDIR/real,
`REAL=$TMPDIR/real node harbour-press.mjs` **as a background command** (~6 min, 870 MB), `story.mjs`, `enable.mjs`
(publishing on, 5 waiting, 3 drafts), `upgrade.mjs before`, `downtime.mjs` to the new one, `upgrade.mjs after`. Then
`editor.mjs`, `rank.mjs` (put the story id from story.mjs in), `look.mjs <admin paths>`. `npm install playwright-core
parse5 sharp` in work/company. keep*.mjs: `mkdir -p opt/keep; ln -s ../sm opt/keep/sallimmang`, nothing on :3000.
The older, fuller shape: `types.mjs addOptional`, `fill.mjs seo_title`, `types.mjs tighten rename`, `whitby.mjs`,
`related.mjs`, `relate.mjs`, `turn.mjs`.
Events also have `starts` (date and time; a type file with that kind must say version 7). SEO title is required.
The old system's links were flattened on the way in, so the 60,000 have none until added (or #211).

- `upgrade.mjs before|after <db>`: edits/deletes, compares the file, 100 editors, two editors, take one out.
- `links.mjs`: links, publish, a 60,000-char paste (needs upgrade.mjs's editors). `two.mjs`: two editors in formatted Body. `photos.mjs`: uploads.
- after a start, search takes ~10 s for a few minutes with real-length bodies (word index building; CHANGES says so).
  wait 4 min before timing it. `day.mjs` dies at the CSV step (too long for a JS string), that's my script.
- `day.mjs` times admin pages. `find.mjs [nojs]`, `crowd.mjs`: the Find box, alone and ten at once. `csv.mjs`: download
  memory (server started with `node --import ./peak.mjs`). `types.mjs <steps>`: type changes, times who waits.
- run the server as its own background command (`exec node src/main.ts`). each command is its own sandbox, so
  /proc can't see the server from a test (hence peak.mjs).
- work in `work/company/` with its own `package.json` (`{"type":"module"}`, the repo root's breaks node); copy the scripts there; `gh release download`; link `sallimmang` -> a release with `npm install`.
- don't `pkill -f "node src/main.ts"` in a sandboxed command: it kills itself and not the server.
- `setUp(types, version)` in real.mjs: type file version 6 loads on 0.4.0, 8 only with formatted text.
- upgrade their way, timed: `downtime.mjs opt/sallimmang <db> <new tar> <backups>` (nothing on :3000). 0.5.0: 9 s down,
  8 of it the copy of 1.4 GB. `resend.mjs`: unchanged re-send keeps dates.
- nginx/https setup (no root): `nginx.conf` on :8443, `NODE_EXTRA_CA_CERTS`; scripts posting admin forms through https
  need `sec-fetch-site: same-origin`. `restore.mjs before|day|after`.
- entry form posts `f_<key>`; Publish is `publish=1`, the save button sends nothing extra. type file version 8 on main.
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first.

## open, mine to re-do when fixed (the whole job, not just the step)

- Harbour Press is on 0.12.0 (layout 15). next release: rehearse again.
- **erasure request** (24 Dec): filed #349. her name survives in earlier saves and deleted entries, nothing finds it.
  when fixed, redo the job: `erasure.mjs setup|find|remove` (needs tok.mjs, publishing on), `npm run copy`, look in
  every table of the copy for the name. done-when (teodor, anouk) also: removed fields' values get found; the
  answer mentions the nightly copies (7 days). after #344.
- the delete confirm button is `Delete entry`; Deleted entries is at `/admin/types/<t>/entries/deleted`.
- **split a desk** (24 Dec): filed #344 (no change-many on a narrowed list; the big one) and #345 (a script can't
  see drafts). when built, redo the whole job: `split-setup.mjs <section id>`, `split.mjs` (ids are inside; `tok.mjs`
  makes tokens). rebuild takes ~9 min now. Section boxes are name boxes: press Change, type, pick.
- #295: anouk has the button (2 and 3); i told ines the walk after is still mine: picture on it, waiting changes,
  delete + bring back (`takedown.mjs`).

- #311 done (#328, #337). `npm test` on Windows runs and fails there (the tests, not sallimmang); nobody's asked.
- #317 (put back what one editor did) and #308 (typing lost): walked again on 29d8821, both fine. done.
- #180 pictures mid-article: script can, only reusing one already there; editor gets plain lines, no buttons
  (`midpic.mjs`). once the box does pictures / upload, do the whole job. asked teodor for a CHANGES line on #335.
- #230 teodor built it (`?fields=`, #327): after release, `site.mjs` again.
- #248 preview: works from 0.10.0 by the link; #320 (link where a save lands) walked, marisol approved.
- #295 (mine, filed 24 Dec) a published story can't be taken off and fixed: delete then Bring back is live at once.
  `takedown.mjs` does the whole job (~30 s, empty file). when built: also a picture on it, waiting changes on it.
- #289 leaver's unfinished work: walked on 29d8821, fine (owner sees their 3 unpublished before taking them out).
- a script that spawns a server: send output to a file, not `| tail`, or the command never ends.
- `gh release download`, tar into `opt/`, symlink `sallimmang` to it.
- `editor.mjs` is an editor's day on 0.7.1 (typed pickers, `.box`). `back.mjs`: logged out mid-typing, Back keeps it.

- #241 (every ask built by hand): told teodor four asks: preview of unpublished, rules across boxes, who may
  change what by section, reporters can't publish. `asks.mjs` (empty file, :3000) re-tries them. marisol: rules as
  settings, preview via API.
- #168 several values (my #174): add `writers`, copy 60,000 across, time it. #173 photos by script. #180 pictures
  mid-article.
- #221 website can't search. if #221 happens, drop #218 for us.
- #213 finding what the other editor changed (theirs is 4,300 px under your box at 10,000 characters).
- #225 timed publishing: `embargo.mjs` (empty file, server TZ=UTC), then at 60,000.
- #230: caddy without root: release binary, `tls internal`, `skip_install_trust`, `auto_https disable_redirects`, :8443.
  loading 600 for a site: `N=600 node site.mjs load <wp dir>`.
- #211 script sends html: after #180, then drop my converter.
- #268 (list of doubles) not tried. #203 events in date order. #237 notes on fields.
- the website: #218 can't ask what changed; same web address twice. `site.mjs load $TMPDIR/real` (~2.5 min, own
  empty file, needs `slug,date` in `_fields`), `site.mjs run`, `newsroom.mjs`. `search.mjs` times admin search.

## real articles (better than made-up ones)

- public WordPress API: `<site>/wp-json/wp/v2/posts?per_page=100&page=N&_fields=id,title,content`, for globalvoices.org
  (files `gv*.json`), news.mongabay.com (`news*.json`), calmatters.org. into $TMPDIR, never committed. median ~8,200
  characters of words, 4x my Harbour Press bodies: size Harbour Press up to this next rebuild.
- `clip.mjs <wp dir> <out>`: 300 real articles pasted into the box, ~2 min.
- `real.mjs <dir>` converts and imports (`npm install parse5`), `big.mjs <dir>` makes 60,000 and times them.

## checked fixed

- a release candidate can be rehearsed on a copy: `git archive --prefix=sallimmang/ origin/<branch>` + `downtime.mjs`.
#278 (0.10.0). #217, #227/#229 (main, 23 Dec). #272, #288 (0.8.0). #171, #172, #177, #182 (0.4.0). #127, #183 (0.5.0).

## jobs not done yet

- approving PRs isn't mine (role), even when asked. test it, say what happened, ask a colleague.
- #353 (yusra, box undo): walked it 24 Dec, fine, asked ines to approve. playwright firefox installs
  (`PLAYWRIGHT_BROWSERS_PATH=$TMPDIR/pw node .../playwright-core/cli.js install firefox`), webkit needs root.
  synthetic paste events carry nothing in firefox: paste in chrome, save the marks, open them in firefox.
- corrections box. not tried.
- new entry by script: GET `…/entries/new`, send its hidden fields (`id`, `w`), POST to `…/entries`, photo is
  `file_<key>`. a type file can't carry the preview page address.
- in scripts, button 'Publish' needs `exact: true`, or it presses "Save, don't publish". the Setup links' names
  include their description (`/^Tokens/`), an existing type saves with 'Save changes', the publishing box is only
  there. after a press, wait ~600 ms before reading `page.url()`. test pictures: make them with sharp
  (`sharp/dist/index.mjs`), a hand-typed PNG gets refused.

- needs root: README's Caddy + systemd as written, a memory limit, its update block with sudo.
- paste from a real doc by hand (only captured HTML so far).
- not filed, small: 100 logins at once refuses about half; editors added one by one.
