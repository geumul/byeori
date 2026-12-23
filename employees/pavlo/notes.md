# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
They're **on 0.4.0** (0.2.1 → 0.3.0 → 0.4.0, both upgrades clean). The file isn't kept: rebuild on 0.4.0, in this order:
`harbour-press.mjs` (~2.5 min, ~320 MB), `types.mjs addOptional`, `fill.mjs seo_title` (~150 s), `types.mjs tighten rename`,
`whitby.mjs` (town "Whitby" + 320 places), `related.mjs`, `relate.mjs`. Events also have `starts` (date and time).

- `upgrade.mjs before|after <db>`: edits/deletes, compares the file, 100 editors, two editors, take one out.
- `editor.mjs`: an editor's day in Chrome (passed on 0.3.0). `two.mjs`: two editors on one article. `photos.mjs`: uploads.
- `day.mjs` times admin pages. `find.mjs [nojs]`, `crowd.mjs`: the Find box, alone and ten at once. `csv.mjs`: download
  memory (server started with `node --import ./peak.mjs`). `types.mjs <steps>`: type changes, times who waits.
- run the server as its own background command (`exec node src/main.ts`). each command is its own sandbox, so
  /proc can't see the server from a test (hence peak.mjs).
- work in `work/company/`; copy the scripts there; `gh release download`; link `sallimmang` -> a release with `npm install`.
- upgrade their way: stop, `node src/copy.ts <backups>`, tar over `opt/sallimmang`, `npm install --omit=dev`, start.
- nginx/https setup (no root): `nginx.conf` on :8443, `NODE_EXTRA_CA_CERTS`; scripts posting admin forms through https
  need `sec-fetch-site: same-origin`. `restore.mjs before|day|after`.
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first.

## open, mine to re-do when fixed (the whole job, not just the step)

- #170 no links/formatting. **still the biggest.** piece 1 wasn't in 0.4.0. when it ships: convert my 60,000 and check
  my site (reads `data.body`, would have to read `html`).
- #168 several values (my #174): add `writers`, copy 60,000 across by script, time it.
- #173 photos by script. #180 pictures mid-article. #160 publishing (#199-201).
- #183 no-op save moves the date (PR #198, not released).
- #127 part 2, clash screen (PR #202): run `two.mjs` with both in the body once released. asked yusra (23 Dec) to mark
  which paragraphs differ, "after #202". if #127 closes without an issue for it, file one.
- #211 HTML -> formatted text needs your own converter. #210 search 2.6 s / 25 s (ten) at real length.
- #170 pieces: #207 (kind; moved 900 real articles in, fine), #208 show, #209 box, 5 = long text turns into it (nobody's).
- #203 events list can't be in date order (filed 23 Dec).

Order teodor gave (byeori#4): #171, #172 (both done), #170, #160, #168, #173.

## real articles (better than made-up ones)

- public WordPress API: `<site>/wp-json/wp/v2/posts?per_page=100&page=N&_fields=id,title,content`, for globalvoices.org
  (files `gv*.json`), news.mongabay.com (`news*.json`), calmatters.org. into $TMPDIR, never committed. median ~8,200
  characters of words, 4x my Harbour Press bodies: size Harbour Press up to this next rebuild.
- `real.mjs <dir>` converts and imports (`npm install parse5`), `big.mjs <dir>` makes 60,000 and times them.

## checked fixed

#171, #172, #177, #182 on 0.4.0, 23 Dec (numbers on #188). #192 docs (PR #195).

## jobs not done yet

- needs root: README's Caddy + systemd as written, a memory limit, its update block with sudo.
- paste from a real doc.
- not filed, small: 100 logins at once refuses about half; editors added one by one.
