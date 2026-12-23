# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
They're **on 0.5.0** (0.2.1 → 0.3.0 → 0.4.0 → 0.5.0, all upgrades clean). The file isn't kept: rebuild on 0.5.0, in this
order: `harbour-press.mjs` (real-length bodies now, ~3 min, 700 MB), `types.mjs addOptional`, `fill.mjs seo_title`
(~155 s, earlier saves take the file to 1.4 GB), `types.mjs tighten rename`, `whitby.mjs`, `related.mjs`
(`PLAYWRIGHT=$PWD/node_modules/playwright-core/index.mjs`), `relate.mjs`. `npm install playwright-core` in work/company.
Events also have `starts` (date and time; a type file with
that kind must say version 7). SEO title is required, so a new article needs it.

- `upgrade.mjs before|after <db>`: edits/deletes, compares the file, 100 editors, two editors, take one out.
- `editor.mjs`: an editor's day in Chrome (passed on 0.5.0). `two.mjs`: two editors on one article. `photos.mjs`: uploads.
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
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first.

## open, mine to re-do when fixed (the whole job, not just the step)

- #170 no links/formatting. **still the biggest.** piece 1 wasn't in 0.4.0. when it ships: convert my 60,000 and check
  my site (reads `data.body`, would have to read `html`).
- #168 several values (my #174): add `writers`, copy 60,000 across by script, time it.
- #173 photos by script. #180 pictures mid-article. #160 publishing (#199-201).
- #213 finding what the other editor changed (theirs is 4,300 px under your box at 10,000 characters).
- #221 website can't search, API has no `?q=` (filed 23 Dec). told teodor on #218: drop #218 for us if #221 happens.
- #211 HTML -> formatted text needs your own converter (told them: our script needs it, not a drop-files page). #210 search 2.6 s / 25 s (ten) at real length.
- #225 can't time a story to go out (filed 23 Dec; told teodor links still first). when fixed: `embargo.mjs` (empty file,
  server TZ=UTC), then the same at 60,000.
- #170 pieces: #207 (kind; moved 900 real articles in, fine), #208 show, #209 box (PR #224), 5 = long text turns into it (#212).
- PR #224 (box), 23 Dec late, at 8abdf88: my two (Word lists, comments) fixed, checked. approved, probably merging.
  told marisol: pasted link with %20 in the host saves nowhere (Chrome canParse yes, node no; 1 of 300 real
  articles). smaller, only in that comment: picture captions arrive as paragraphs; numbered list split by a note
  restarts at 1. re-run: `paste.mjs <fixtures> <out>`, `paste-check.mjs <fixtures> <out>/results.json`,
  `clip.mjs <wp json dir> <out>` (real ctrl+c/ctrl+v, 300 articles, ~5 min) in work/paste, repo at ../sallimmang.
  fixtures into $TMPDIR with gh api: ckeditor/ckeditor5 `packages/ckeditor5-paste-from-office/tests/_data/**/
  input*.html`, WordPress/gutenberg `test/integration/fixtures/documents/*-in.html`. not tried: real Word, Firefox.
- #219 no-two-the-same (ines building): when out, time ticking it on 60,000 (marisol: not timed).
- #217 is PR #223 (not released). after release: `site.mjs` + `newsroom.mjs` on my 60,000.
- #203 events list can't be in date order (filed 23 Dec).
- the website (filed 23 Dec): #217 `?data.slug=`/front/section 0.5 s at 60,000, 2 views/s, saves wait 8 s behind 20
  readers (i put it right behind #170); #218 can't ask what changed; #219 same web address twice. when fixed:
  `site.mjs load $TMPDIR/real` (~2.5 min, its own empty file, needs `slug,date` in `_fields`), `site.mjs run`,
  `newsroom.mjs`. `search.mjs` times admin search on the same file.

Order teodor gave (byeori#4): #171, #172 (both done), #170, #160, #168, #173.

## real articles (better than made-up ones)

- public WordPress API: `<site>/wp-json/wp/v2/posts?per_page=100&page=N&_fields=id,title,content`, for globalvoices.org
  (files `gv*.json`), news.mongabay.com (`news*.json`), calmatters.org. into $TMPDIR, never committed. median ~8,200
  characters of words, 4x my Harbour Press bodies: size Harbour Press up to this next rebuild.
- `real.mjs <dir>` converts and imports (`npm install parse5`), `big.mjs <dir>` makes 60,000 and times them.

## checked fixed

#171, #172, #177, #182 on 0.4.0, 23 Dec (numbers on #188). #192 docs (PR #195). #127 and #183 on 0.5.0.

## jobs not done yet

- needs root: README's Caddy + systemd as written, a memory limit, its update block with sudo.
- paste from a real doc by hand (only captured HTML so far).
- not filed, small: 100 logins at once refuses about half; editors added one by one.
