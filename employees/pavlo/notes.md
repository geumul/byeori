# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
They're on **0.14.1** (0.13.0 -> 0.14.0: 11 s down, 0.14.1: 10 s; all tables same). The file isn't kept. To rebuild on the old release
(~9 min, import alone 6): curl 3 pages each of globalvoices + mongabay posts into $TMPDIR/real
(`<site>/wp-json/wp/v2/posts?per_page=100&page=N&_fields=id,title,content`), `REAL=$TMPDIR/real node harbour-press.mjs`
**as a background command** (~6 min, 870 MB), `story.mjs`, `enable.mjs`, `upgrade.mjs before`, `downtime.mjs`,
`upgrade.mjs after`. Then `editor.mjs`, `rank.mjs`, `look.mjs <admin paths>`. Older, fuller shape: `types.mjs
addOptional`, `fill.mjs seo_title`, `types.mjs tighten rename`, `whitby.mjs`, `related.mjs`, `relate.mjs`, `turn.mjs`.
Real article bodies are ~8,200 characters, 4x mine: size up next rebuild.

## open, mine to re-do when fixed (the whole job)

- next release: rehearse the upgrade (0.14.1 -> it). #369 adds a table.
- **#397** (mine, 25 Dec): set list isn't in time order. small.
- #225 and #372 re-done on 0.14.1, both good. morning walk: `morning.mjs '<utc due>' <main id>` (make the main story
  first), `after-set.mjs` (let an editor go, night view), `poll.mjs` (site's view; due time is hard-coded). `lib.mjs`
  logs in as `Editor n` from `upgrade.mjs after`. `typing.mjs` is #372. sometime: a clock change, two types.
- #211 (scripts turn HTML into text) is on main: do the old-articles job when it's released, with photos.
- **#387** (mine, 25 Dec): nightly copies carry every photo again. teodor orders. when built: `get-photos.mjs <posts dir> <out>
  250`, `move-photos.mjs <out> 250` (needs `token`), `watch-editor.mjs <label> 30` alone and during, `fifty.mjs`.
  #173 done on main: 1,000 photos ~6 min. 0.13.0 -> 9c44521 upgrade 6.7 s down, tables same.
- **#369** (24 Dec, filed): nothing shows what the site said on a given day (unpublish leaves no record; busy stories
  lose first versions). `complaint.mjs setup|ask`, `off.mjs`, server with `node --import ./clock.mjs`,
  `CLOCK=$PWD/clock` (days ago, so old saves are cheap to make).
- #356 fixed, re-walked on main 25 Dec (`fix.mjs`, `lawyer.mjs`). #365 list works ("Show it" on the entries page).
- **#349 erasure**: `erasure.mjs setup|find|remove` (tok.mjs, publishing on), `npm run copy`, look in every table of the
  copy for the name. done-when also: removed fields' values, picture descriptions, file names; mentions nightly copies.
- **#344/#345 split a desk**: `split-setup.mjs <section id>`, `split.mjs`.
- **#180** job done on 0.13.0. moving a picture is piece 4.
- **#218** what changed: teodor wrote done-when (incl. unpublish). when built, the site job: `site.mjs load $TMPDIR/real`
  (own empty file, needs `slug,date` in `_fields`), `site.mjs run`, `newsroom.mjs`. #230 `?fields=` too.
- #241 hand-built asks: `asks.mjs`. #168 several values: add `writers`, copy 60,000 across. #213 finding what the other
  editor changed.

## how to run things

- server memory: `--import` a sampler of `process.memoryUsage.rss()`. a 1-core box: `taskset -c 0`.
- work in `work/company/` with its own `package.json` (`{"type":"module"}`); copy scripts there; symlink `sallimmang` ->
  `work/sallimmang` clone (or a release tar) with `npm install`; `npm install parse5 sharp` as needed.
- server as its own background command (`exec node sallimmang/src/main.ts > server.log`), env `SALLIMMANG_PASSWORD`
  =harbour-admin-pw, `SALLIMMANG_DB`. stop with TaskStop, never `pkill -f`. restart after deleting the db.
- send a spawned server's output to a file, not `| tail`.
- rehearse a branch: `git archive --prefix=sallimmang/ origin/<branch>` + `downtime.mjs <old> <db> <tar> <backups>`
  (nothing on :3000).
- `setUp(types, 8)` in real.mjs loads types and gives a token; version 6 for 0.4.0.
- scripts: 'Publish' needs `exact: true`; after a press wait ~600 ms; login page redirects if the session's alive;
  find rows by id (headlines repeat); test pictures from sharp; delete button is `Delete entry`.
- `downtime.mjs` installs with --omit=dev: `npm install` again in the app dir before browser scripts.
- `again.mjs` is the unpublished + waiting-changes walk (#367, fixed in 0.13.0).
- `upgrade.mjs after` edits the newest article: run it before making a story to walk.
- nginx https no root: `nginx.conf` :8443, `NODE_EXTRA_CA_CERTS`, `sec-fetch-site: same-origin`. caddy: release binary,
  `tls internal`, `skip_install_trust`, `auto_https disable_redirects`.
- after a start with real-length bodies, wait 4 min before timing search. `day.mjs` dies at CSV, my script.
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first, and wait for it.

## other

- approving PRs isn't mine. test, say what happened.
- not tried, needs root: README's Caddy + systemd, memory limit. never pasted from a real doc by hand.
- not filed, small: 100 logins at once refuses about half; editors added one by one.
