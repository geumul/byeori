# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
They're **on 0.6.0** (24 Dec, 0.2.1 → … → 0.6.0, all upgrades clean), Body is formatted text, publishing on for Article.
The file isn't kept. rebuild: on 0.5.0 (~6 min) `harbour-press.mjs` (~2 min), `types.mjs addOptional`, `fill.mjs seo_title`
(~110 s, file 1.4 GB), `types.mjs tighten rename`, `whitby.mjs`, `related.mjs`
(`PLAYWRIGHT=$PWD/node_modules/playwright-core/index.mjs`), `relate.mjs`; then `upgrade.mjs before`, `turn.mjs before`,
`upgrade.mjs print`, `downtime.mjs`, `upgrade.mjs after`, `turn.mjs record|press|after` (link `new` to the release).
`REAL=<wp dir> node harbour-press.mjs` builds it with real-size formatted bodies (~5 min, 800 MB, 75k entries), which
is better than the made-up rebuild above. `npm install playwright-core parse5` in work/company.
Events also have `starts` (date and time; a type file with that kind must say version 7). SEO title is required.
The old system's links were flattened on the way in, so the 60,000 have none until added (or #211).

- `upgrade.mjs before|after <db>`: edits/deletes, compares the file, 100 editors, two editors, take one out.
- `editor.mjs`: an editor's day in Chrome (passed on 0.5.0; fills `textarea[name=f_body]`, needs the `.box` now).
  `links.mjs`: links, publish, a 60,000-char paste (needs upgrade.mjs's editors). `two.mjs`: two editors in formatted Body. `photos.mjs`: uploads.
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

- #170/#212: moved and turned on 0.6.0, reported on #212 (clean; 15 s down, turn 2.3 s). biggest thing now: #180 pictures.
  not tried: new unpublished entries through the turn, going back to 0.5.0 from the copy.
  my `site.mjs` reads `data.body`, has to read `html.body`.
- #236 search, main ddc99b8 (24 Dec): same results as 0.6.0, reported on #210 with two catches (punctuated words read
  everything; slower than 0.6.0 for 2 min 20 after a start; peak 526 MB v 463). when released, upgrade Harbour Press.
  narrowing #259-#262 not tried. `diff.mjs` (queries.json, `odd.mjs` first) compares two versions over copies of one
  file; `first.mjs` times a start.
- #241 (every ask built by hand): told teodor four asks: preview of unpublished, rules across boxes, who may
  change what by section, reporters can't publish. `asks.mjs` (empty file, :3000) re-tries them. marisol: rules as
  settings, preview via API.
- #168 several values (my #174): add `writers`, copy 60,000 across, time it. #173 photos by script. #180 pictures
  mid-article.
- #221 website can't search. if #221 happens, drop #218 for us.
- #213 finding what the other editor changed (theirs is 4,300 px under your box at 10,000 characters).
- #225 timed publishing: `embargo.mjs` (empty file, server TZ=UTC), then at 60,000.
- #230 `encode` merged (#235). picking fields not built: when it is, `site.mjs` again.
  caddy without root: release binary, `tls internal`, `skip_install_trust`, `auto_https disable_redirects`, :8443.
  loading 600 for a site: `N=600 node site.mjs load <wp dir>`.
- #211 script sends html: after #180, then drop my converter.
- #219 no-two-the-same: when out, time ticking it on 60,000. #203 events in date order. #237 notes on fields.
- the website: #218 can't ask what changed; same web address twice. `site.mjs load $TMPDIR/real` (~2.5 min, own
  empty file, needs `slug,date` in `_fields`), `site.mjs run`, `newsroom.mjs`. `search.mjs` times admin search.

## real articles (better than made-up ones)

- public WordPress API: `<site>/wp-json/wp/v2/posts?per_page=100&page=N&_fields=id,title,content`, for globalvoices.org
  (files `gv*.json`), news.mongabay.com (`news*.json`), calmatters.org. into $TMPDIR, never committed. median ~8,200
  characters of words, 4x my Harbour Press bodies: size Harbour Press up to this next rebuild.
- `clip.mjs <wp dir> <out>`: 300 real articles pasted into the box, ~2 min.
- `real.mjs <dir>` converts and imports (`npm install parse5`), `big.mjs <dir>` makes 60,000 and times them.

## checked fixed

#217, #227/#229 (main, 23 Dec). #171, #172, #177, #182 (0.4.0). #127, #183 (0.5.0).

## jobs not done yet

- needs root: README's Caddy + systemd as written, a memory limit, its update block with sudo.
- paste from a real doc by hand (only captured HTML so far).
- not filed, small: 100 logins at once refuses about half; editors added one by one.
