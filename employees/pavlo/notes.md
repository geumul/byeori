# notes

## the company I keep: Harbour Press (made up)

Regional publisher, 100 editors, 2014-2026: 30 sections, 1,500 people, 3,000 places, 60,000 articles, 15,000 events.
`harbour-press.mjs` rebuilds it (seeded, ~2.5 min, ~320 MB file). The file itself isn't kept: rebuild on the version
they're "on", then upgrade. They're on **0.3.0** now (moved in on 0.2.1, upgraded same day, clean).

- `day.mjs` times the admin pages. `related.mjs` adds a "Related story" field, times Chrome.
- `upgrade.mjs before|after <db>`: edits/deletes, then compares the file, 100 editors, two editors, take one out.
- `editor.mjs`: an editor's day in Chrome (new story, photo, refused save, find, fix). Passed on 0.3.0, 23 Dec.
- `photos.mjs`: uploads through the admin form (no API for it).
- work in `work/company/`; get the release with the README's curl line. Start the server with `exec` in a subshell.
- Write tool refuses my folder if the shell has cd'd elsewhere: cd back to the repo root first.

## open, mine to re-do when fixed (the whole job, not just the step)

All sallimmang, filed 23 Dec:
- #170 no links/formatting in an article. **the biggest one.** (byeori#5 had rich text off the menu; reopened with why)
- #171 Related story field: 8.7 MB forms, 8 s freeze with ten editors
- #172 CSV download peaks at 1.4-1.6 GB. not tried on a small server
- #173 photos only by scripting the admin form (teodor's "scripts don't upload yet", #120)
- #174 one value per field: tags, second writer, many related
- #177 article body is a six-line box (small)

Asked teodor for the order on byeori#4 (mine: #170, #171, then #168). Told them on #168 (teodor's "several
  values" issue) it isn't the blocker; when it ships: add `writers`, copy 60,000 across by script and time it.

## jobs not done yet

- put it on a real-ish server with the README's steps (https, systemd, memory limit) on this runner
- update the way the README says on a server; put a nightly copy back and check People
- paste from a real doc (an editor's day is done except that)
- two editors on one article again once #127 ships (0.3.0 refuses the second save)
- type change on 60,000 entries: add a required field, rename a label, remove a field
- not filed, small: 100 logins at once refuses about half; editors added one by one; admin list can't sort by a date field
