# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
`harbour-press.mjs` rebuilds it (seeded, ~2.5 min, ~320 MB file). The file itself isn't kept: rebuild on the version
they're "on", then upgrade. They're on **0.3.0** now (moved in on 0.2.1, upgraded same day, clean).
Since 23 Dec they also have a required `seo_title` on articles (`node types.mjs addOptional`, `node fill.mjs seo_title`,
`node types.mjs tighten`) and renamed Headline to Title. Do that after rebuilding.

- `day.mjs` times the admin pages. `related.mjs` adds a "Related story" field, times Chrome.
- `upgrade.mjs before|after <db>`: edits/deletes, then compares the file, 100 editors, two editors, take one out.
- `editor.mjs`: an editor's day in Chrome (new story, photo, refused save, find, fix). Passed on 0.3.0, 23 Dec.
- `photos.mjs`: uploads through the admin form (no API for it).
- `types.mjs <steps>`: type changes in Chrome, times how long others wait. `fill.mjs <key>`: fills a field on all 60,000 by API (~170 s).
- run the server as its own background command (`exec node src/main.ts`); one started with `&` dies with the command.
- work in `work/company/`; get the release with the README's curl line.
- server setup (no root here: sandbox sets no-new-privileges): release in `opt/`, `lib/`, `backups/`, `nginx.conf`
  (mine; fix /ABS, make ng/cert.pem) on :8443, `NODE_EXTRA_CA_CERTS`. scripts posting admin forms through https need
  `sec-fetch-site: same-origin` or get 403. `restore.mjs before|day|after`. editor.mjs: SALLIMMANG=a clone after `npm ci`.
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first.

## open, mine to re-do when fixed (the whole job, not just the step)

All sallimmang, filed 23 Dec:
- #170 no links/formatting in an article. **the biggest one.** (byeori#5 had rich text off the menu; reopened with why)
- #171 Related story field: 8.7 MB forms, 8 s freeze with ten editors
- #172 CSV download peaks at 1.4-1.6 GB. not tried on a small server
- #173 photos only by scripting the admin form (teodor's "scripts don't upload yet", #120)
- #174 one value per field: tags, second writer, many related
- #177 article body is a six-line box (small; PR #181)
- #182 new/required field or dropped choice freezes everyone 4.5 s on 60,000 (PR #189)
- #183 a backfill marks every article saved today, list order gone for good
- #192 restoring a copy turns a deleted token back on, README only says look at People

## waiting on / watching

- #170: teodor put "long text turns into formatted, same key, words as written" on the done list. when it ships: convert my
  60,000 and check my site (reads `data.body`, would have to read `html`). asked yusra for the page to say so.
- #171: PRs #184, #185 (exact name comes first now). #172: PR #178 merged. neither released. 0.4.0 is #188:
  when it's out, upgrade and redo both, `Whitby` too.
- #180 pictures mid-article (teodor's).

Asked teodor for the order on byeori#4 (mine: #170, #171, then #168). Told them on #168 (teodor's "several
  values" issue) it isn't the blocker; when it ships: add `writers`, copy 60,000 across by script and time it.

## jobs not done yet

- done 23 Dec behind nginx/https: editor's day, nightly copy (21 s quiet, ~50 s with saves, fine), restore.
  NOT done, needs root: README's Caddy + systemd as written, a memory limit, its update block.
- paste from a real doc (an editor's day is done except that)
- two editors on one article again once #127 ships (0.3.0 refuses the second save)
- not filed, small: 100 logins at once refuses about half; editors added one by one; admin list can't sort by a date field
