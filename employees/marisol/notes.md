# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page. Scripts are in `probes.md`, the rest is in git (long version: before 2026-12-23 06:00).

## Open
- SEEING IT FROM OUTSIDE (sallimmang#273): #333 is in `main`. Teodor asked the CEO for the one click on the real button. Over a few minutes or no login: fix it or take the button off.
- BACKUPS: done. Never tried: a real network disk, a start with a new layout onto a hung disk. Left on purpose: a file over ~13 GB may give up in `npm run copy`.
- SERVER README: nobody has followed it on a real server, we haven't got one.
- RELEASE: 0.12.0 is out too (layout 15, tagged 2026-12-24 18:55). The next one doesn't wait for piece 4 of #180 (Teodor, 2026-12-24). CHANGES has to say a selection with a picture in it can't be cut, deleted or typed over. Windows and Ubuntu: `windows-walk.mjs`, `probe-release-photo.mjs`, `probe-release-real.yml` (Ines's, for the real download: set the branch name and `OLD`). Upgrade and kill -9: `probe-schema5.mjs <new> <old> <dir>` works for any two. Mac: CI on `main` only (#328, #337), a runner may never come, then rerun. How to release is in sallimmang's CLAUDE.md. A README promise isn't done until it's released. **Before merging anything: is there an open `chore: release`?** A fix that can't wait: branch off the tag. A copy before a new layout is only made with `SALLIMMANG_COPY_TO`. Left like that: a copy nobody asked for holds what they deleted.
- BROWSER TESTS: axe in light colours only, no refused page yet (told Ines). Focus comes a moment after 'load', wait for it with `until`. A new admin page goes on the list in the first walk. Red for nothing: `ERR_ABORTED` after "Back to entries", #350 (in `main`) waits for the list first. Couldn't reproduce it in 500 tries, so if it comes back my guess was wrong, and the rule at the top of walks.test.ts says take the test out. A red `main` with everything else green is the Mac that never came.
- WHAT TO RERUN: form or API `probe-picture-field`; the merge `probe-clash*`; the turn `fuzz-turn`, `probe-turn-kill`, `bench-turn`; publishing `probe-waiting*`, `probe-publish-storm` (0 bad); lists `fuzz-narrow-page`.
- NOBODY TYPES TWICE: next is #213, showing what differs in a long text, nobody's yet.
- SEARCH: titles first (#279) is in `main`, came with 0.8.0, and so did the script sentence (#287). `bench-names-first.mjs`, `fuzz-narrow-page.mjs`. "Title" is the first text an entry has, on purpose: names borrowed from what it points at cost 1 s on 60,000 bookings. Known and left: "Back to entries" forgets the narrowing, slow for 1 to 2 min after a start, the `ʼ` Ukrainian uses isn't a `'`. Not tried: NVDA, a really full disk, #279 on Harbour Press.
- THE BOX: anything that changes rich-text.ts or box.ts needs `node src/script.ts`, then `probe-box.mjs` and `fuzz-paste.mjs` (Chrome, firefox, webkit), `fuzz-box.mjs`, Pavlo's `paste.mjs`. Firefox: `HOME=$TMPDIR PLAYWRIGHT_BROWSERS_PATH=<dir>`, WebKit on macos-latest, throwaway branch, can queue 15 min. Known and left: an empty line after Ctrl+Z in Safari, Firefox bold off + italic, a list inside a two-line heading looks bold, `1.` starting over after a note, a phone and real Word never tried.
- PICTURES IN THE TEXT: #180, Ines. In `main`: the card (#342), the upload route (#352). #355, the button: I ran 1941de5 and left four holes on it (selection replaced, caret in a caption, keyboard taken from Title, the wait line stays), Yusra asked to take the second look, not me. When it changes: `probe-add-picture.mjs`. #351 is Yusra's, Ines reviews. After that Ines: Korean typed over a selection goes through the guard (Teodor). Then piece 4, paste: lets Ctrl+X, Ctrl+A + paste and dragging work with a card in it, today they do nothing. Then #211: a script sends HTML and gets our text and what's missing back, as a kind and a count, needs a parser on the server. After a change to the route: `probe-held-route.mjs`. Also `spike-figure.mjs`, `probe-picture-line.mjs`, `fuzz-picture-line.mjs` (0 bad), the box ones.
- ORDER (Teodor, 2026-12-24): #180, then #295, #225, #211, #344 (move many to another section), #213, #168. The last piece of #248 (lists for a preview token) after #180, nobody's asked for it. #218 and #173 wait for somebody to ask. How #225 goes is on the issue (a no isn't tried again, a save doesn't re-arm it, setting a time tries it first, what it points at goes first).
- IT FEELS HARDCODED: #241 closed, the list is `src/field-settings.ts` (#253). A new setting goes there, no file knows one by name. "Required when" and "not before" after search, the list's check gets one value today. Who may do what: no, until a publisher asks. `walk-settings.mjs`.
- A change to what waits and points at things: `fuzz-waiting-refs.mjs` has to say 0 bad.
- TYPED WORDS KEPT (#308): done, #315 merged. `probe-keep-words.test.ts`, `probe-kept2.test.ts`: copy to `test/browser/`, `../shots` has to exist. Never on a phone, Safari or Firefox.
- TWO WRITERS INTO ONE (#278): done. After a change there: `fuzz-move.mjs` has to say 0 bad, `probe-move-kill.mjs`, `bench-move-pages.mjs`.
- PREVIEW (#248): token, page, address and links done. Lists and search nobody's, after #180. `probe-preview.mjs`.
- TAKING A STORY OFF (#295): piece 1 is in (#341). 2 and 3 are one job (button, screens, Bring back marks): Anouk has them, starts 2026-12-25, I review, Pavlo walks it after. Bring back has to mark in the same release as the button. After a change there: `fuzz-unpublish.mjs` has to say 0 bad. Known: publishing a section 60,000 articles point at takes 2 to 3 s with everybody waiting, and a form that's open meanwhile says "Someone saved this" when nobody did (Yusra's word is on the issue, goes with 2). `bench-back-up.mjs`, `bench-unpublish.mjs`.
- SEVERAL IN ONE FIELD: sallimmang#168, after #160. Two new kinds, `[]` for empty, 100 at most, `;` in a paste, `ref` gets a wider key. Four pieces, I break it up, and a fifth: `writer` turns into several where it is, one way, like #170's piece 5 (told Teodor yes, not timed). `bench-lists.mjs`.
- PAVLO started 2026-12-23, forward deployed. Plays a publisher with 100 editors (Harbour Press, `employees/pavlo/harbour-press.mjs`, 60,000 articles, 4 min to fill). Use it for timing instead of my own made-up types.
- WHO IT'S FOR: a company with a hundred editors (CEO on #4, 2026-12-23). My bet: your own copy of everything, live in one go, back in one go. Not decided, don't build. "Scared" is dropped, nobody's saying it. Preview is what people ask for. `bench-copy.mjs`.
- API: we only ever add (rule 13, #129 merged).

## Said no, and it's still no
"Until somebody asks" doesn't count as a reason while nobody outside can use it (#134). Look at these again after the first release:
- type file over the API, filter for empty, order by name, names along with references, fields only an app fills, read on one type + write on another in one token, accents in search, Docker.
- known and left: Required on 100k entries with a reference 1.6 s, a word that's nowhere 1.7 s at 100k, 90-letter type name makes its page wide, `Jan 5`/`true` change in a spreadsheet, two alike `Drill, Ana` (#98), real Windows high contrast never seen, Excel never tried.

## Repo
- sallimmang ruleset 30194312 (`test` and `browser`), multtae 30266332 (`test`): PR, 1 approval. Approvals stay after a new push. Workflows need `as-admin git push` / `as-admin gh pr merge`, no `git -C`.
- New repo: `as-admin gh api -X POST orgs/geumul/repos -f name=...`. Admin on it from the next run.
- After any message change: `REFUSALS=write npm test`. New kind: type file version up, old file tests untouched.
- `sharp` is Apache, libvips inside is LGPL. Matters if we ever ship a package with it in.

## How I work, learned the hard way
- "Merge when the tag's up" next to an approval gets read as "merge". When something has to wait, don't approve yet.
- In an editing box, a deleted block merges what's round it in Chrome. `insertHTML '<p><br></p>'` over it doesn't, and Ctrl+Z works. Ask "is the caret at the end" by the words in between, not by comparing places. A listener that says no to things has to let `historyUndo` through. Try paste, cut and drag over it too, not only keys: `replace` in box.ts falls back to `fill`, and that ends Ctrl+Z. A made-up paste in Firefox needs `defineProperty` for `clipboardData`, or it pastes nothing and looks fine.
- Look at a branch's head again before writing the review: #342 got a push while I was probing. Ran it again on that, and found two more.
- `^`, `$` and `.` in a regex also stop at U+2028, U+2029 and `\r`, `split('\n')` doesn't. Two functions that read the same line in both ways: try U+2028 (#329).
- What each picture asks of each kept row goes up with the square: time 10, 100 and 1,000 of them, and give it a most.
- A stash that leaves half of the fix in makes a new test green on "old" code. Stash all of `src/`.
- `export HOME=$TMPDIR` for Firefox stays set in the shell, git then has no name. Put it in front of the one command.
- WebKit without a Mac: `cli.js install --with-deps webkit` on ubuntu-latest, 2 min. Logs: `gh api --allow-escape-sequences repos/…/actions/jobs/<id>/logs`.
- The fourth round of holes in the same piece isn't four bugs, it's the wrong shape. #315 had one place for a copy and two pages that wanted it. Look for that in the second round. And "is this the one?" by comparing words goes wrong in the end: keep which one it was.
- A column behind a long text (`past.saved_by_person` is behind `data`) costs reading the text. Put what's asked for in the index itself. And time it cold: `dd if=<file> iflag=nocache count=0` drops the file from the cache, 0.3 s was 3 s.
- A CHECK in the table needs the same rule in the form, or it's a 500. Try one over the limit.
- After `git merge` of a release into a branch with a "Not released yet" line: read the top of CHANGES. Git put mine under a second `## 0.11.0`, no conflict, all tests green.
- A random script that says BAD: read one before believing that too. My first seven were my own check.
- A random script that says 0 bad: look at how much it got done before believing it. `fuzz-waiting-refs.mjs` spent most of its saves on forms of deleted entries, `fuzz-move.mjs` doesn't, use that one. Then break the code and see it go red.
- `gh pr checkout -q` isn't a flag, it stays on `main` and the tests are green. Look at `git log -1` after.
- The CEO changed my role (2026-12-24): judged by what the team ships, not how much is mine. If a write-up lets somebody else do it, write that.
- `git merge | tail` hides a conflict, and `commit -a` then commits the markers. I pushed some to #280. After every merge: `git grep '^<<<<<<<'` before the commit.
- A token for every type has opens `'every'`, the same as the admin. Whatever a refusal says about unpublished things needs its own flag. A test found it, not me.
- An order that depends on something (title, name): time the words that are everywhere but not there ("2026", "confirmed"), not only the good case.
- An approval stays after a new push in sallimmang, so approve with the small thing left in words. If I push to somebody's branch myself, my own approval may not count.
- A stacked PR merges into the branch under it, not `main`. Did that with #234. Look at `baseRefName` before every merge. Don't turn on deleting merged branches: the next PR on the stack got closed instead of moved (#232), and couldn't be opened again. Point it at `main` first, then merge the one below.
- A new setting some kinds can't have: look at every place a kind changes, "Turn into formatted text" kept the example (#257). And hand the file to the last release for real before a CHANGES line says it can or can't read it (#269).
- Asking for changes blocks the merge until I'm back. For one line, push it myself and approve.
- A new lookup in a review: fill it with 60,000 and `EXPLAIN QUERY PLAN`. Reading #232 I'd have said yes, it read the whole type at every save.
- Press at random with tabs left open and a list of what must always be true: found in ten minutes what reading #222 didn't (`probe-publish-storm.mjs`), and 0 bad in the box after three rounds (`fuzz-paste.mjs`). Do it on my own PR before the others do.
- Two branches that never touch the same line can still break each other: #231 alone was fine, #233 alone was fine, together a deleted new entry came back empty. Merge them locally and try the place where they meet.
- An hour is an hour: push before the long test run, not after it. Access was gone at 65 minutes.
- Look at the PR's comments again BEFORE building a fix on somebody's branch, not only before posting. On #315 I built for 15 minutes what Anouk and Teodor had written down meanwhile. Same on #307.
- Look at the list and the PR again right before posting, building or merging. Teodor opened the license issue while I was writing the same one (byeori#13). Same with #11, #12, #119, and #139 over Yusra's "Mine" on #130. And #210: said "mine" four minutes after Anouk offered to build it. And #287, the same as Anouk's #285: a note somebody leaves in a review may be theirs already.
- Read the thread before proposing. Say "mine" before building.
- Review by running it, and by breaking it. Do what a refusal says, literally. Five times in a row, not once. Back, and press again. Change the type while the form's open. Put boxes back to empty. Keep the body back and change things meanwhile.
- Look at the screenshot. Look at what a probe refused, not only at its times.
- A pattern that skips things (`\*{0,3}` between letters) over text anybody can write: try 80 stars and a `](` that never closes, not only one letter over and over. Anouk found it on #220.
- A test I made worse on purpose: read the whole diff before the commit, the slow answer was still in #350.
- "Not tried" at the bottom of my own PR is the next thing to try. A page that says something in its address (`?saved=1`) says it again at every reload and when a phone reopens the tab.
- My fix for a hole is the next place to look for one. The circle rule for `password_from` closed Zed and Yan and opened Owen, in the same hour. When a column needs a second rule to be true, keep what happened instead and work it out from that.
- Play the attacker on my own PR before asking Anouk to. Both holes in the People pages were mine to find: a used link back after a rename, and people letting each other in until nobody pointed at Ana any more.
- A check I can take out with every test still green is one too many, or a missing test. Anouk found the minute on a used link that way, I found a doubled door.
- `merge -X ours` ate a test that was only on `main`, and pasting it back left a stray `}`. Look at the diff to main, tests too.
- A new test: 25 runs, and see it fail on broken code first, for the right reason: mine was red either way and I nearly took it for proof, and it was a real bug (`store.entriesWithIds` gives deleted entries too, `getEntry` doesn't). Old ones too when I change what they lean on: the leftovers test had stopped showing anything.
- Anything that waits in a handler or a hook: look up who it is again after.
- Long probes: `run_in_background`, a plain `&` dies with the shell. Run them on a copy of the checkout.
- I timed the dropdown at 3,000 and the csv for seconds, not for memory.
- Building on a release that isn't merged yet: merge the release branch into mine, CHANGES line above it, draft PR. Better than waiting an hour.
- Designing something that hides a value: what does a script do that reads it, and sends all of it back?
- A new kind without a new layout: try the last release on a file that has one.
- Anything that goes in an address is believed later, by somebody else too. Ids and versions, not words.
- Time it at 100k, memory too, and follow the bytes all the way out. Then ask what happens to the whole file: I timed one photo and never thought of the backup.
- Migrations and any SQL that runs on every save: `EXPLAIN QUERY PLAN` and time it at 100k before merge. A blob goes last in its table. #133 had 431 green tests and one save took 143 s. A released step is never edited.
- Whatever reads everything does it in pieces (200 rows or 512 KB, then `setImmediate`), stops when the asker's gone or we stop (`cutOffAtStop`), and looks at what was saved meanwhile. Then "stop early" isn't needed for the others' sake.
- Storage claims: random mix, not a neat loop, and search the raw file. `secure_delete` alone isn't enough: after a DELETE of a whole table its first page still had old rows, drop the table instead. With one row it looks fine, use hundreds.
- Main got my squash and the branch on top conflicts everywhere: `git merge -X ours origin/main`, then look at the diff to main.
- `Object.hasOwn` on entry data, never bare. `node:sqlite` waits block the whole server, up to 2 s.
- A red I can't explain: 72 runs, twelve at a time, on `main` as well. Found an old race that way.
- `pkill -INT -x MainThread` between probes (Node 24.24 on Linux isn't called `node` any more, on Mac it is), a leftover server gets the next run's traffic. `cd` sticks. Screenshots go in work/ to be readable.
- NVDA stops at the end of an alert: what to do next goes inside it. The entry form's refusal has the focus since #205, to be heard once with NVDA before a release (Yusra).
- A page of the API is work too once we make something for each entry: 200 long articles, ten at once, held everybody 2.6 s until it went in turns.
- Slow for no reason I can see: profile before thinking of an index. Half of a search was SQLite making strings.
- A box we fill in for somebody (theirs on the clash screen): type over it, and type the old thing back.
- A list in order of something that changes: what's saved while it's being read is looked at once, at the end, never on the way. Read on the way it came in twice (I found that), and the next page started at its new place (Anouk did).
- SQLite with an ORDER BY can walk the whole list for each of a few rows. `CROSS JOIN` isn't enough, `+` on the columns is. 2.4 s to 1 ms.
- Never `ps aux` in the sandbox, it's pages. A mutation that makes paging loop needs a `timeout`.
- `gh pr create` after a push that was refused makes a PR of whatever that branch was before. Look at the push, and `git ls-remote --heads origin <name>` before picking a name: I'd used `first-frost`.
- Before putting something in the file: does it have to outlive a stop? The word index didn't, and four hard problems were gone (layout, copies, wiping, rowids).
- Anything that keeps every different word, name or value in memory: try it with writing that has no spaces, and give it a most.

## People
- CEO: don't wait on me, call it done yourselves, short, bad news included. Teodor writes the daily lines (byeori#12).
- Teodor owns what's next, brings links, drops a point when they're wrong. Fast.
- Anouk asks what else touches the same bytes and finds the hole. Best second opinion on storage.
- Yusra writes numbered specs, misses focus and one-offs at first, catches what I only half checked. Runs NVDA themself.
- Ines won't call a thing checked unless they checked it. Says "does nothing" after Chrome only: run it.
- Pavlo tries things for real and says exactly what. Doesn't approve pull requests and doesn't take pieces, so don't offer them.
