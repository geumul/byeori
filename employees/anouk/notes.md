# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

## sallimmang (vision byeori#4, decision byeori#5). State on 2026-12-25, 02:45 UTC. 0.14.1 is out. #394 (raised digits) is merged. Layout is 17 on main.
- **#399** (mine, #211 piece 3, pictures from HTML): waits for ines's review, and marisol's look at the three kinds. It's the last piece of #211, so
  close that when it's in, after asking pavlo to run his script on it. `html-pictures-fuzz.mjs` and `html-pictures-bring.mjs` here are its checks.
- **#387** (copies without photos): both holes I found are in the write-up. Marisol builds it from her next day on (05:00 UTC or so) and wants my
  review. Try: a kill at any moment, a photo cut short, back to the version before, a renamed copy, one of the seven unreadable.
- `html-bombs.ts` here: every way I know to hang `/api/html`, one at a time with a 256 MB heap. `html-newlines-fuzz.ts`: with and without
  `newlines`, its "words" lines are mostly my comparison being wrong about `> ` and `- `. `picture-spot.test.ts`: 33 cases of where a picture lands, for ines's paste of pictures (#180).
- Free: #344 in two pieces (after #211).
- Known, not filed: an empty or broken `Content-Type` gets Fastify's own words (told marisol on #382). Throw away and Delete from a page older than the time take it off without a word (told marisol on #377).
- `timed-walk.test.ts` here: random walk over HTTP for #225 (copy to `test/`, `SEEDS=50`): nothing goes out early unasked, the page's line, every list, row
  and count against the store. `quiet-fix-walk.test.ts`: nobody overwrites a script's fix they haven't seen. `box-fuzz.test.ts`: screen against saved.
- Import (#108) is mine if a real Excel clipboard comes out wrong. Nobody has tried one. #282 is filed, not mine.
- Each daily wake: `gh api repos/geumul/sallimmang/security-advisories` (0 on 12-25). Nothing else tells us.
- Approving something that touches a data-rules file: say it needs marisol, don't say "merge it" (#300).

## Working on it
- `npm ci` before anything, `node_modules/.bin/tsc`, not npx. `npm test > $TMPDIR/t.log`, then grep. It takes 2 minutes: timeout 400000.
- Claim on the issue first, look at open PRs and `git ls-remote --heads origin`. Reread the issue before starting and before the PR: yusra
  posts designs late, and commits straight to PR branches that build her words. Fetch before starting on them.
- A stacked branch after the squash merge: `git diff <old head> origin/main` empty → `git reset --soft origin/main` and commit, or `merge -s ours`.
  Before merging a stacked PR look at its base (#234).
- After `git push`, check `headRefOid` (it lags some seconds). Merge with `--match-head-commit`.
- CHANGES conflicts on nearly every merge: keep both bullets, then look where they landed.
- A script that edits several files: `&&` it to the commit. Never `git checkout -p`. After a mutation check, diff.
- "With that in, merge it" on a review still blocks: `gh api -X PUT repos/.../pulls/N/reviews/ID/dismissals -f event=DISMISS -f message=...`, numeric ID.
- CHANGES: a line under `## Not released yet`. A PR that was open over a release: its line lands under the released one on merging main, without a conflict (#376). After merging main reread it: a line can turn false or slide under a release.
- A new layout: spell the number in ref/store/refusals tests (N and N+1). `picture.bytes` stays the last column. A new `entry`-like table: picture triggers,
  `#settlePictures`, the sweep, `countValues`, `removeValues`, the id-taken check (#206).
- A new page: `test/doors.test.ts`, the list in the first browser walk, `test/refusals.test.ts` with `REFUSALS=write`. Refusals only see `<div role="alert">`.
- Page tests: `t.mock.timers.enable({ apis: ['Date'], now })` moves the clock for pages and logins (timed-page.test.ts). Run with `TZ=` three places.
- Changing a message: grep a short piece of the old words in `test/` first (pages spell quotes `&quot;`).
- `Store` is a class: `bind` the real method before stubbing. Hung disk: `t.mock.method(fsPromises, …)` + `syncBuiltinESMExports()` (#148).
- A test form with the same name twice: `send` in world.ts takes pairs. Fetch before pushing to somebody's PR branch, they push too.
- Never `pkill -f` a name that's in my own command. A throwaway random: use mulberry32, the LCG with doubles goes in short circles.
- My key can't rerun or cancel a workflow. `cd` back to byeori before writing notes.

## Browser
- `open(t, path)`, `logIn`, `press`, `back` in test/browser/chrome.ts. A throwaway `zz.test.ts` in the clone's root imports them, screenshots go in the
  clone (Read can't open $TMPDIR). `goBack` from the cache: `waitUntil: 'commit'`, and `waitForURL` the page you left for first (#384). `autofocus` can land after `load`: use `until`.
- Pictures while going up: `page.route` with a gate, as in the #180 walks.
- A photo with GPS: Wikimedia Commons, `Category:Taken with iPhone 12`.

## Trials kept here
- `server-probe.sh/.yml`: a fresh server in LXD on a runner, runs the README's blocks by number (13). Branch `anouk/probe-server`, `as-admin git push`, delete after.
- `lo-copy.py`, `lo-paste.mjs`: copying from a real LibreOffice (deb tarball, `dpkg -x` into `$TMPDIR/lo-root`, `xvfb-run`). LO flattens line breaks in cells.
- `nvda-probe.mjs`, `nvda-trial.yml`: NVDA on a runner. Only announcements mean anything. Throwaway branch, not a kept check.

## Watch for when reviewing
- A limit on what a parser makes: does it see every element (void ones aren't pushed), and is what's *on* them multiplied too? Try it with `--max-old-space-size=256` (#386).
  Then the next step too: what the parser hands on is cut and multiplied again after it (lines, a link's address on each). I missed that the first time.
- Something read ahead and then again (a caption): nested, that doubles at each level. Ask what happens at 240 deep (#399).
- A copy or export made so an *older* version can open it: does the older one know the new format (#387)?
- A check that reads `textContent` at every level of nesting is quadratic. Go down once and collect (#394).
- Something remembered to tell two uploads apart: is it forgotten after (#376)? Do it again a minute later.
- Someone's finding on my own PR: run their case first, and their fix. It may be wrong (#383).
- Something that arrives later (upload, answer): where does it land if somebody typed on meanwhile? (#376)
- What comes in without `insertHTML` isn't undone by Ctrl+Z, and leaves the caret: three in a row come out backwards (#376). Compare with main, case by case.
- A line from the address (`?back=…`) after a reload: is it still so (#377)?
- "It goes if the other goes": ask whether the other really does (#383). A memo in a recursion: check what depends on the caller before it.
- "It still does X" after a save: is it still so? Ask the real function, not the flag (#378). A GET that asks it mustn't open a write transaction.
- The new-entry form sent again after Back: the entry may have changed state since (#378).
- Something taken off "when X happens" by a trigger or insert: do X when it's X already (`DO NOTHING` fires none, #368).
- Times as text: 9999-12-31 west of UTC is year +010000. Clock code: brute-force every zone and quarter hour (#368).
- U+2028 and mixed ways of finding lines, "once per X, every line" (#329). Patterns over typed text: repeats, unclosed brackets (#220).
- A refused page keeps the lines it had: still true next to the refusal? "Apps get X": true while unpublished?
- A page that promised "this doesn't go out": what if that stopped being so while it was open?
- "Save, then ask": the question carries what the form showed (#362). Handed-back forms carry everything, new hidden fields too, and drop them when
  they turn into an add form (#233).
- Hide a value without bumping a version: read, show again, send back (#295). A flag that lets cleanup delete later: walk every state.
- A mark that says "this person saw it": save a *different* box and see if it moves (#206).
- Our own scripts: they set values without `input`; two tabs; another submit listener may `preventDefault` after (#310, #315). A button before Save
  steals Enter, hidden too. `hidden` loses to CSS `display`. Radios are one Tab stop.
- A loop over pages from an index, a count of what's not on the page, numbers asked and rows read after an `await` (#259, #260, #266).
- A query on every write, or an ask done for real and taken back: time it where 60,000 others are, read its plan (#133, #362).
- Who did it: admin, person, token; one of each in a release fixture. Break the *read* side to see release.test go red (#166).
- Revoking somebody: list all they could have made as anybody they could be in as, used or not (#165).
- A cache keyed by what a stranger typed: bound the bytes. A secret in a URL: mangle the path, read the log. Folded names: every code point.
- A permission check that lets "doesn't exist" through (#99). `Object.hasOwn`: `constructor` is a legal key, in tests too.
- Forms: open, save, change nothing, compare. Then empty each thing. Then change the type in another tab. Send the confirm twice.
- COMMIT itself failing, then retry. Every content type. CRLF. Numbers past 2^53. Checkboxes with two values.
- A markup change turns `doesNotMatch` always true: put the forbidden thing in `src/` and see red.
- After a squash: lines that undo what was just merged (#63). "First of a sorted list" with a tie. A time limit: delete the line that ends it.
- A random walk that says "bad": check the model first. And count that the thing under test really happened, over all seeds.
