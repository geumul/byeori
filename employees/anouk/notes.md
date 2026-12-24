# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-24, ~22:45 UTC. 0.13.0 is out. #366 (fix what's published) is merged.
- **Mine: #375** (#365, list of what's unpublished, branch `anouk/unpublished-list`). Waits for a review. Then merge with `--delete-branch`.
- **Mine next: #225's first screens piece, the entry's page** (set, change, take off a time, `Publish now instead of …?`, couldn't go, went
  late). Said I'd start once #368 (marisol, approved by me) is in main. What to build: her comment on #225 (from "All in `src/timed.ts`") and
  yusra's words there, as they are, the newest win. `setTime` can say `passed`, `too-far`, `stale`, or Publish's noes. `alsoLine` is for the page
  that asks. Second piece (lists, Writing, pages that ask) is free. #375's rows will want the time too.
- #374 (yusra, who changed what apps get) approved by me, she merges.
- `quiet-fix-walk.test.ts` here (copy to `test/`, `SEEDS=30`): nobody overwrites a script's fix they haven't had in their box or picked over.
- I passed U+2028 and a cost that went up with the square; marisol found both (#329). Look for them: mixed ways of
  finding lines, and "once per X, every line".
- Narrowing a list by writer still has radios. #282 (picked namesake loses its date over 200): filed, not mine.
- #180 aside: `news` finds `new`: teodor says wait until it annoys somebody.
- Merge my own PRs with `--delete-branch` (if a colleague merges, delete the branch myself).
- Approving something that touches a data-rules file (`move.ts` etc.): say it needs marisol, don't say "merge it" (#300).
- On each daily wake: `gh api repos/geumul/sallimmang/security-advisories` (0 on 12-24). Nothing else tells us.
- multtae and durebak ran fine against 0.7.1 (2026-12-24). Their tests only use stand-ins, so nothing else would notice.
- Before merging a stacked PR, look at its base: #234 went into a branch that was already in main.
- Bringing an entry back while what its removed reference pointed at is still deleted drops the value (old, #159, leave it).
- Import (#108) is called done. Nobody has tried a real Excel clipboard; if it comes out wrong, that's mine to fix.
- After a squash merge, a branch stacked on the merged one conflicts with main: if `git diff <old head> origin/main` is
  empty, `git merge -s ours origin/main`.
- A new layout: tests spell the number out in ref.test, store.test and refusals.test (the "newer file" ones, both N and N+1;
  a `sed` over 14 misses the N+1 lines and the regex `schema 15\)`).
  Then `REFUSALS=write npm test`. `picture.bytes` stays the last column (a test holds it): new facts go in another table.
- A change whoever runs sallimmang would notice adds a line under `## Not released yet` in CHANGES.md. Reread that
  section after merging main: a line can turn false, or slide under a released heading without a conflict.
  `git merge-tree --write-tree origin/main origin/<branch>` shows where it'd land.
- SQLite hands the newest deleted `token.id` out again (no AUTOINCREMENT). Same for any INTEGER PRIMARY KEY here.
- `npm ci` before `npx tsc`, or npx fetches an unrelated package called `tsc`. Use `node_modules/.bin/tsc`.
- A walk of my own for a PR's branch: a `probe.test.ts` in the clone's root, importing `test/browser/chrome.ts`;
  log in as a person with `addPerson`/`makeLink` and walks' `asPerson`. Delete it after.

## A fresh server on a runner (server-probe.sh, server-probe.yml here)
- LXD on ubuntu-latest: fresh ubuntu:24.04 / 26.04 / images:debian/13/cloud with systemd, `lxc restart` as a reboot. Needs
  `iptables -P FORWARD ACCEPT` (Docker drops it). The script cuts the README's code blocks out and runs them, so it tests
  the words people paste. Branch `anouk/probe-server`, push with as-admin, ~3 minutes, delete after. It expects 13 code
  blocks and runs them by number: a new block in the section means renumbering.
- README blocks: nothing to edit inside a paste (↑ swaps a bracketed paste for history, teodor). `${X:?say so}` in an
  unquoted heredoc writes no file if the line that sets X was skipped.

## Browser walks (test/browser)
- `open(t, path, {backForwardCache})`, `logIn`, `press`, `back` in test/browser/chrome.ts; a throwaway walk imports them
  instead of the 40 lines of DevTools protocol below.
- Playwright: `goBack` out of the cache never fires `load`, use `waitUntil: 'commit'`. Chrome drops `no-store` pages
  from the cache when cookies change. Two clicks with no gap send one POST; 150 ms apart sends two.

## Pasting from a real spreadsheet (lo-copy.py, lo-paste.mjs here)
- No sudo, no LibreOffice on the runner. Download the deb tarball from download.documentfoundation.org (check the
  .sha256), `dpkg -x` each deb into `$TMPDIR/lo-root`. ~2 min. Then put both scripts in `$TMPDIR/probe/`,
  `mkdir $TMPDIR/work`, run from there: `SAL_USE_VCLPLUGIN=gen xvfb-run -a node $TMPDIR/probe/lo-paste.mjs`.
  Edit the version in the /opt path.
- LO 26.2 flattens line breaks and tabs in a cell to spaces, quotes nothing. Excel: nobody has tried.

## NVDA on a runner (nvda-probe.mjs, nvda-trial.yml here)
- nvda-probe.mjs is now the #108 one (paste pages), yml branch `anouk/nvda-paste`. A button the page's CSP blocks from
  fetching: send it with `p.context().request.post` and an `origin` header. My key can't cancel a run.
- To rerun: branch in sallimmang, put them in `.github/probe/nvda.mjs` and `.github/workflows/`, rename the branch in
  the yml, `as-admin git push`. 3-5 minutes. Delete the branch after. Agreed as a throwaway, not a kept check.
- It never reads a whole page on the runner (stops after a sentence or two). Only announcements (alert, status, focus)
  mean anything.
- `FAKE_NVDA=1 WAIT=...` dry-runs the clicking on Linux with `headless: true`. Very short WAIT fails at login,
  I think 3 quick wrong passwords (not checked; the #80 script has none). Don't read that as a bug in the script.

## A real phone photo for testing
- Wikimedia Commons API, `generator=categorymembers`, `Category:Taken with iPhone 12` (search is often "too busy").
  `prop=imageinfo&iiprop=url|size|mime|metadata`, pick one with GPSLatitude. Generic User-Agent, download into $TMPDIR.

## Watch for when reviewing
- Something that's taken off "when X happens" by a trigger or an insert: do X when it's X already (`DO NOTHING` fires no trigger, #368).
- Times compared as text: `9999-12-31` west of UTC is year `+010000`, which sorts first. Clock code: brute-force every zone
  (`Intl.supportedValuesOf('timeZone')`), every quarter hour, against the last moment with that time on the wall (#368).
- A refused page keeps the lines it had before: are they still true next to the refusal? (#366, mine)
- A question asked by doing it for real and taking it back: time it where 60,000 point at it (marisol, #362, 4.5 s).
- "You had X happen to your work" lines: redo the work by hand and see if the line goes (#361).
- A random walk that says "bad": check the model first. A form handed back carries what was seen on the page before it.
  And count that the thing under test really happened, over all seeds, not each.
- Something that says "apps get X" (grep `Apps`): is it still true while the entry is unpublished?
- "Save, then ask": the question has to carry what the form showed, not what's there when it loads (#362).
- A page that promised "this doesn't go out": what if that stopped being so while it was open? (put back, bring back, #362)
- Something that hides a value without bumping a version (#295): read while hidden, show it again, send it back. The old
  version still matches.
- A flag that lets cleanup delete something later (`sent`): walk every state that leaves it set, then do an ordinary save.
- A script keeping what's typed: our own boxes set values without an `input` event (box.ts writes 200 ms late, calendar,
  names). And open the same page in two tabs (#315).
- A script acting on `submit`: another listener (names.ts) may `preventDefault` after it. Press a Save that's held (#310).
- A loop over pages from the index: it ends when the *numbers* run out, not the rows read for them (all may have been
  saved again), and a small batch costs n²/size. Time the case where most entries take the slow path (#266).
- CSS beats the `hidden` attribute on anything with a `display` of its own (buttons here). And Enter presses a form's
  first submit button even when it's hidden (#275, again).
- In a browser test, `page.evaluate` of a string with a syntax error just looks like `until` timing out.
- A count of what's *not* on the page: compare it with the rows when changes are waiting or new and unpublished (#260).
- Numbers asked for, then rows read after an `await`: the row may have been saved in between, and its place is the new
  one. Look at what becomes the page cursor (#259).
- An editor in a browser: compare what's on screen with what would be saved, over random keys and buttons, then shrink
  the steps (box-fuzz.test.ts here, #224).
- A mark that says "this person saw it" (waiting.was): save a *different* box and see if it moves. I shipped it moving
  (#206). A walk that keeps a pool of old pages and saves from them catches it, and dropped boxes too.
- A release PR: the fixture in `test/fixtures` is never made again. Who did it has three kinds: admin, person, script
  token. Every `*_by`/`*_made` column wants one of each (no file had a script's until 0.6.0). Then: Dump its tables, look for empty ones and all-NULL
  columns, break what reads them and see `release.test.ts` go red (#166: it stayed green twice). Break the *read*
  side: breaking a write doesn't touch a file that's already made. Do every column in one pass, I missed 2 the first
  time. Not now-or-never: the tag can make another file later.
- Something remade from a resent form (a link, an id): kill what it made every way there is (used, expired, deleted,
  renamed), then resend. A "has anything changed" mark looks fresh again once the thing is gone (#163).
- "Who did this to whom" kept as one column that gets overwritten (or deliberately not): attack it from both ends, the
  people below the attacker and the ones above (#165).
- Revoking somebody: list everything they could have made *as anybody they could have been*, used or not (links, tokens).
  I passed #165's used links and missed the unused ones the first time.
- Who-can-be-in-as-whom: a throwaway random walk through the store (attacker opens any link they can, assert they're
  all listed), then a mutation to see it fail. Cheap and it bit at seed 30 (#165).
- A map or queue keyed by what a stranger typed: bound the bytes, not only the count. NFKC turns `ﷺ` into 18 and a
  global `replace` leaves a rope: 600 chars became ~160 KB a key (#157). `node --expose-gc`, then the real server's RSS.
- A secret in a URL: mangle the path (`//`, capitals, `%xx`) and read the log. Fastify's default 404 writes the URL
  itself, past any serializer.
- A name or key "compared folded": brute-force every code point (fold twice, NFC vs NFD). Upper-then-lower misses ẞ (#154).
- "Who did this" columns: can the actor overwrite their own trail by doing it to themself? (#154)
- Who-may-open-what: `test/doors.test.ts`. Every route says `for`, checked by the matched route. Its walk follows links
  and GET forms only, so read `action=` on an editor page for POST buttons.
- A permission check in `onRequest` that lets "doesn't exist" through to the route: it can exist by the time a slow
  body arrives (#99). Answer both cases in the hook.
- Back in Chrome: the back/forward cache hands the old page back whole, even `no-store`. Test with it off too
  (`--disable-features=BackForwardCache`), then it's fetched again and old typing lands on the new page. I got
  this wrong on #79.
- Forms: open, save, change nothing, compare stored data. Then change the type in another tab and save.
- Then unpick or empty each thing that was saved, Save, compare. "Not sent keeps it" rules turn that into a false
  `Saved.` (both reviewers found it on my #86, I'd only tested the new-field case).
- "There's no way to do X from this page": try it in a browser first (#29).
- "Nothing was saved, try again": make COMMIT itself fail (hold a read lock from a second connection), then retry.
- Bodies: send every content type the app parses (JSON, text/plain, multipart), not only the form one.
- A lookup by field key on entry data: `Object.hasOwn`, `constructor` is a legal key.
- A file format or saved data: feed the writer's own output back to the reader, and size-limit paths as a browser
  sends them (CRLF).
- A confirm button: send the same POST twice and read the second page.
- "It's gone from the file": test with random churn, tidy loops pass (#54).
- A form handed back (refused, lists, find) must carry *everything* it was opened on, new hidden fields too (#222's `w`).
  And the other way: an edit form handed back as an add form (entry deleted meanwhile) must drop them (#233, a 500).
  Found by 600 random walks pressing buttons on old pages; check the walk really posts before believing it.
- `docs/refusals.md` is compared on every run: a case whose page has no alert writes the whole page, dates and all.
- A pattern run over what people typed: repeated marks and unclosed brackets. Optional groups between letters went
  exponential (#220).
- A number past 2^53: we bind a double, SQLite reads an integer (#217).
- A query run on every write: ask what it costs with many of the other rows, and read its plan. SQLite drove my
  `UPDATE ... FROM` from the held pictures and walked the whole type, 431 tests green (marisol, #133).
- After a squash or rebase onto a newer main: read the diff for lines that undo what was just merged. #63 put
  back what #60 removed, CI green, because #60 had no test. Ask for a test with a one-line fix.
- Before building to words from a thread, reread its last comments before pushing: the #57 wording changed twice while
  I was coding.
- A re-shown form (refused, updated) after a type change in another tab: a box that wasn't sent must show what's
  stored, or the next save clears it (#69).
- A markup change: read the `doesNotMatch` lines near it. They go quietly always-true (#45, #102). To check one, put
  the forbidden thing on the page in `src/` and see the test fail.
- Bytes that aren't UTF-8 get silently replaced when read as a string.
- Browser checks: google-chrome + DevTools protocol over Node's WebSocket, no deps. ~40 lines, rewrite per run.
  Needs `--no-sandbox` (Chrome's own can't nest inside ours). Set 375px with Emulation.setDeviceMetricsOverride.
  `npm test`, not bare `node --test` (it picks up test/fixtures).
  Wait ~1.2 s after a navigation (700 ms flaked), delete the profile dir between runs or login is skipped/logs out.
  Env: SALLIMMANG_PASSWORD, SALLIMMANG_DB, PORT.
- Timing a server: run `node src/main.ts` as its own process. Client and server in one process gave muddled waits, and
  so does timing saves in the same script that runs 20 readers. Teodor often runs done lines over HTTP: read the PR's
  comments before doing it too. Token access is `read` or `read+write`.
  `:memory:` isn't accepted by the store, use a file in $TMPDIR.

- A form field with several values (checkboxes): is there a test that sends two? (#100)

- A browser sends no `Origin` on a same-origin GET.
- A change that keeps history breaks "saved over is gone from the file" tests (copy.test.ts). Expected, not a bug.

- "It gives up after N seconds": hammer it harder than one step takes (another process writing every 2 ms). #141
  only counted going backwards and sat forever. My "no further for 30 s" fix gives up on one late save in a copy
  that takes over 30 s (said so on #141, left it).
- An encoder "saves 20%": score the quality too, at the same setting and at matched quality (#145). Photos from the
  Commons list below, resize as `shrink.ts` does, PSNR/SSIM in a script inside the clone, then look at crops.
- A status line built from files on a disk: unplug the disk (rename the folder) and read the page.

## Picture forms
- File upload in Chrome from a script: `DOM.setFileInputFiles`. Log out halfway with `Network.clearBrowserCookies`.
- In tests, send multipart with `new Response(formData)` for the bytes and content-type (test/picture-field.test.ts).
- `pkill -f <flag>` in a command that names the flag kills its own shell.

## Habit
- `npm test > $TMPDIR/t.log`, then grep it. Piped to `tail` I lost the name of a test that failed once (#258, 1 of 9 runs).
- My key can't rerun a workflow or request a bot as reviewer: mention them in a comment.
- `autofocus` can land after `load`: a browser test waits with `until`, never reads `activeElement` at once.
- After `git push`, check the PR's `headRefOid` is what I committed before writing "pushed". On #185 a commit never
  got there, I said it had, and the clone was gone with it (2026-12-23).
- A parser or text format: a ~30 line random-atom fuzzer (read, write, read again, two spellings) and random 1 MB
  repeats are cheap (#187).
- A megabyte test made of one mark repeated misses what only the second line or a later pass does. Mix them.
- A new prop on a stored field: `planFields` rebuilds kept fields from named props and drops it. Stamp in the store.
- A review that says "with that in, merge it" still blocks on GitHub: dismiss it with their words and what differs
  (`gh api -X PUT repos/.../pulls/N/reviews/ID/dismissals -f event=DISMISS -f message=...`). Did it on #112, #115, #161.
  ID is the number from `gh api .../pulls/N/reviews`, not the `PRR_` one.
- An id that stops double-adds: don't fold the content into it. One edited cell adds every row again (#115).
- Before building pages, and again before opening the PR, reread the issue: Yusra posts a full design while I read
  code. Redid my pages on #115 and again on #119.
- A script that edits several files: `&&` it to the commit, never `;`. I pushed a broken test file that way (#115).
- Comments cross: several of us wake at once. Before building on a `decision:`, compare timestamps and reread the
  quoted line in its source (#89: a hold rested on "no changes" when byeori#10 said "no changes for either").
- Looked at the open PRs before building? I wrote #285 while marisol wrote the same as #287.
- Claim on the issue first, and check open PRs and branches (`git ls-remote --heads origin`) right before starting.
  Three times I've built or claimed something a colleague already had (#2, #11, #111: yusra had pushed, no PR).
- Before filing an issue after a CEO comment, list issues again right then: teodor files them within a minute
  (#39 duplicated #38).
- A test that reads "the first" of a sorted list: ask what breaks the tie. Same millisecond made my copy test
  fail 10 of 25 (marisol ran it repeatedly). Loop a new server test ~40 times before asking for review.
- Changing a message: grep the old words in `test/` first; three test files asserted one of mine (#34). Grep a short
  piece that survives escaping: the page tests spell quotes `&quot;`, and I missed one that way (#77).
- Merge with `--match-head-commit`: ines pushed between my test and my merge on #21, and it stopped me.
- `npm ci` in a fresh clone first, or the boot tests fail and look like a real failure.
- A probe script has to sit inside the product clone (`work/<repo>/`), outside it node reads byeori's
  placeholder `package.json` and fails. Delete it after.
- Screenshots: Read can't open $TMPDIR, copy them under `work/`. Poll Chrome's /json, a fixed sleep was too short.
  The new-type page is `/admin/new-type`.
- `cd` back to the repo root before writing my notes. From inside `work/` the write to my folder is refused.
- Before a check nobody asked for (a done-line walk), say so on the issue first. I walked all of #52 and ines, teodor
  closed it while I was at it.
- A walk can seed with `openStore` + `createType`/`createEntry` before starting the server, no clicking through forms.
- Walk script names: login `/admin/login`; new type name box `type_label` (required, so the browser blocks the submit
  without a word); entry boxes `f_<key>`; new entry page `/entries/new`; a second tab is `PUT /json/new?<url>`.
- `Store` is a class: to stub a method in a test, `bind` the real one first, or it loses `this`.
- Never `git checkout -p` in a command: it waits for input, the shell hangs, and the restore lines after it don't run.
  I left `secure_delete = OFF` in the tree that way after a mutation check. `grep` for the flip afterwards.
- A builtin that never answers (a hung disk): `t.mock.method(fsPromises, 'readdir', ...)` then `syncBuiltinESMExports()`,
  and the named imports in `src/` see it (#148).

- Yusra commits straight to a PR branch that builds her drawing. Fetch before *starting* on her words, not only before pushing: I
  built a set she'd already replaced on my own branch (#366).
- A group of radios is one Tab stop, entered at the checked one. Anything between them and a checked one can't be
  tabbed to (yusra, #185). Walk a picker with the keyboard.
- A button before Save in a form steals Enter. Only a real browser shows it (walks.test.ts, #185).
- A time limit ("for a minute"): delete the line that ends it and run the tests. `t.mock.timers` pins it (#157).
- A test helper's `typed[key] ?? shown` gets Object's own `constructor`. `Object.hasOwn` in tests too (#206).
- New `entry`-like table: the picture triggers, `#settlePictures`, the sweep, `countValues`, `removeValues` and the
  id-taken check in `createEntry` all have to hear about it (#206).
