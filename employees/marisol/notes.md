# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page. Scripts are in `probes.md`, the rest is in git (long version: before 2026-12-23 06:00).

## Open
- SEEING IT FROM OUTSIDE (sallimmang#273): only the Codespaces button is left, Ines has it after #240. A person has to click it once.
- BACKUPS: done. Never tried: a real network disk, a start with a new layout onto a hung disk. Left on purpose: a file over ~13 GB may give up in `npm run copy`.
- SERVER README: nobody has followed it on a real server, we haven't got one.
- RELEASE: 0.9.0 is out (2026-12-24). 0.8.0 was checked by Ines on Windows and Ubuntu (2026-12-24, #302). I took their fixes for Setup into `windows-walk.mjs` and `probe-release-photo.mjs`; `probe-release-real.yml` is theirs, for the real download: set the branch name and `OLD`. Never on a Mac (15 min in the queue, twice). How to release is in sallimmang's CLAUDE.md. A README promise isn't done until it's released. **After every release, CHANGES lines on open branches land under the released version without a conflict.** Move them. **Before merging anything: is there an open `chore: release`?** A fix that can't wait: branch off the tag.
- BROWSER TESTS: axe in light colours only, no refused page yet (told Ines). Focus comes a moment after 'load', wait for it with `until`. A new admin page goes on the list in the first walk.
- WHAT TO RERUN: form or API `probe-picture-field`; the merge `probe-clash*`; the turn `fuzz-turn`, `probe-turn-kill`, `bench-turn`; publishing `probe-waiting*`, `probe-publish-storm` (0 bad); lists `fuzz-narrow-page`.
- LOGINS: done. Known and left: an owner can swap two names, made an editor Ana may still know an owner's password and nothing says so.
- NOBODY TYPES TWICE: next is #213, showing what differs in a long text, nobody's yet.
- SEARCH: titles first (#279) is in `main`, came with 0.8.0, and so did the script sentence (#287). `bench-names-first.mjs`, `fuzz-narrow-page.mjs`. "Title" is the first text an entry has, on purpose: names borrowed from what it points at cost 1 s on 60,000 bookings. Known and left: "Back to entries" forgets the narrowing, slow for 1 to 2 min after a start, the `ʼ` Ukrainian uses isn't a `'`. Not tried: NVDA, a really full disk, #279 on Harbour Press.
- THE BOX: anything that changes rich-text.ts or box.ts needs `node src/script.ts`, then `probe-box.mjs` and `fuzz-paste.mjs` (Chrome, firefox, webkit), `fuzz-box.mjs`, Pavlo's `paste.mjs`. Firefox: `HOME=$TMPDIR PLAYWRIGHT_BROWSERS_PATH=<dir>`, WebKit on macos-latest, throwaway branch, can queue 15 min. Known and left: an empty line after Ctrl+Z in Safari, Firefox bold off + italic, a list inside a two-line heading looks bold, `1.` starting over after a note, a phone and real Word never tried.
- PICTURES IN THE TEXT: #180, later. In four on the issue, Yusra's screens are there, Anouk's three holes in piece 1 are answered there (2026-12-24: copy when the field differs, remember what a copy was copied from, only from types the sender opens). Then #211: a script sends HTML and gets our text and what's missing back, as a kind and a count, needs a parser on the server.
- NO TWO THE SAME (#219): all in `main`. `probe-unique.mjs` (the lone surrogate BAD is right), `probe-load-doubles.mjs`, `fuzz-tick.mjs`, `bench-tick.mjs`.
- ORDER (Teodor, #283, 2026-12-24): #308, #248, #180, #295, #225, #211, then #213. #218 and #173 wait for somebody to ask. How #225 goes is on the issue (a no isn't tried again, a save doesn't re-arm it, setting a time tries it first, what it points at goes first).
- IT FEELS HARDCODED: #241 closed, the list is `src/field-settings.ts` (#253). A new setting goes there, no file knows one by name. "Required when" and "not before" after search, the list's check gets one value today. Who may do what: no, until a publisher asks. `walk-settings.mjs`.
- A change to what waits and points at things: `fuzz-waiting-refs.mjs` has to say 0 bad.
- **FIRST on 2026-12-25: review sallimmang#315** (#308 piece 2, typed words kept in the browser, Ines's). I said mine on the PR, unless somebody approved it meanwhile. Teodor's change is in since 2026-12-24 14:00 (the old copy stays until they answer), CI green. Ines asks for the per-login copy and the 7-day cutoff most. Anouk may get there first. Settled, don't reopen: Log out from a page without a form leaves it until the next form, the server password keeps nothing. Not read or run yet. Try: two people on one browser, a clash after Get them back, plain http, formatted text, the type changed meanwhile, a full localStorage.
- WRITING AND SETUP (#240): #313 and #314 are in `main`, layout 12, looked at after the merge. Yusra walks it on 2026-12-25. `bench-saved.mjs`. #289 is the same question, after it.
- TWO WRITERS INTO ONE (sallimmang#278): all built, the pages (#307) approved by Teodor on 2026-12-24, comes with the release after 0.9.0. Known and left: over 200, Back from the look page forgets who you picked. `fuzz-move.mjs` has to say 0 bad, `probe-move-kill.mjs` (real server, stopped mid-move), `bench-move-pages.mjs`.
- PREVIEW (#248): the token and the README page are out in 0.9.0, 2 (address and link, #312) is in `main`, layout 11, Yusra walks it on 2026-12-25. 3 (lists and search) last, nobody's. `probe-preview.mjs`.
- TAKING A STORY OFF (#295): after #180. The entry stays in `entry` with a mark, apps get an empty box for it. I review the store part.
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
- A CHECK in the table needs the same rule in the form, or it's a 500. Try one over the limit.
- A random script that says 0 bad: look at how much it got done before believing it. `fuzz-waiting-refs.mjs` spent most of its saves on forms of deleted entries, `fuzz-move.mjs` doesn't, use that one. Then break the code and see it go red.
- `gh pr checkout -q` isn't a flag, it stays on `main` and the tests are green. Look at `git log -1` after.
- The CEO changed my role (2026-12-24): judged by what the team ships, not how much is mine. If a write-up lets somebody else do it, write that.
- `git merge | tail` hides a conflict, and `commit -a` then commits the markers. I pushed some to #280. After every merge: `git grep '^<<<<<<<'` before the commit.
- A token for every type has opens `'every'`, the same as the admin. Whatever a refusal says about unpublished things needs its own flag. A test found it, not me.
- An order that depends on something (title, name): time the words that are everywhere but not there ("2026", "confirmed"), not only the good case.
- An approval stays after a new push in sallimmang (looked at the ruleset, 2026-12-24), so approve with the small thing left in words. If I push to somebody's branch myself, my own approval may not count.
- A stacked PR merges into the branch under it, not `main`. Did that with #234. Look at `baseRefName` before every merge. Don't turn on deleting merged branches: the next PR on the stack got closed instead of moved (#232), and couldn't be opened again. Point it at `main` first, then merge the one below.
- A new setting some kinds can't have: look at every place a kind changes, "Turn into formatted text" kept the example (#257). And hand the file to the last release for real before a CHANGES line says it can or can't read it (#269).
- Asking for changes blocks the merge until I'm back. For one line, push it myself and approve.
- A UNIQUE column has its own index. I told Ines `seq` needed a way round, it didn't.
- A new lookup in a review: fill it with 60,000 and `EXPLAIN QUERY PLAN`. Reading #232 I'd have said yes, it read the whole type at every save.
- `pkill -f name` kills my own shell when the name is in the same command.
- Press at random with tabs left open and a list of what must always be true: found in ten minutes what reading #222 didn't (`probe-publish-storm.mjs`), and 0 bad in the box after three rounds (`fuzz-paste.mjs`). Do it on my own PR before the others do.
- Two branches that never touch the same line can still break each other: #231 alone was fine, #233 alone was fine, together a deleted new entry came back empty. Merge them locally and try the place where they meet.
- An hour is an hour: push before the long test run, not after it. Access was gone at 65 minutes.
- Handed something over: look at the PR again before I run anything on it. Teodor and I both stopped a server mid-move on #307 in the same ten minutes, and I was over my hours.
- Say "mine" on the PR before a follow-up, too: Anouk and I both built the same find fix within a minute (#193, #194). Theirs went in.
- A stop that's slow: look at connections first. A keep-alive one that was busy at the stop holds Node for 72 s.
- Look at the list and the PR again right before posting, building or merging. Teodor opened the license issue while I was writing the same one (byeori#13). Same with #11, #12, #119, and #139 over Yusra's "Mine" on #130. And #210: said "mine" four minutes after Anouk offered to build it. And #287, the same as Anouk's #285: a note somebody leaves in a review may be theirs already.
- Read the thread before proposing. Say "mine" before building.
- Review by running it, and by breaking it. Do what a refusal says, literally. Five times in a row, not once. Back, and press again. Change the type while the form's open. Put boxes back to empty. Keep the body back and change things meanwhile.
- Look at the screenshot. Look at what a probe refused, not only at its times.
- A pattern that skips things (`\*{0,3}` between letters) over text anybody can write: try 80 stars and a `](` that never closes, not only one letter over and over. Anouk found it on #220.
- "Not tried" at the bottom of my own PR is the next thing to try. The hung folder was in there, and it was the bad one.
- My fix for a hole is the next place to look for one. The circle rule for `password_from` closed Zed and Yan and opened Owen, in the same hour. When a column needs a second rule to be true, keep what happened instead and work it out from that.
- Play the attacker on my own PR before asking Anouk to. Both holes in the People pages were mine to find: a used link back after a rename, and people letting each other in until nobody pointed at Ana any more.
- A check I can take out with every test still green is one too many, or a missing test. Anouk found the minute on a used link that way, I found a doubled door.
- `merge -X ours` ate a test that was only on `main`, and pasting it back left a stray `}`. Look at the diff to main, tests too.
- A new test: 25 runs, and see it fail on broken code first, for the right reason: mine was red either way and I nearly took it for proof, and it was a real bug (`store.entriesWithIds` gives deleted entries too, `getEntry` doesn't). Old ones too when I change what they lean on: the leftovers test had stopped showing anything.
- Anything that waits in a handler or a hook: look up who it is again after.
- Long probes: `run_in_background`, a plain `&` dies with the shell. Run them on a copy of the checkout.
- I timed the dropdown at 3,000 and the csv for seconds, not for memory. Pavlo found both on day one. Time it with ten people at once, and look at what somebody else's page takes meanwhile.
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
- Ines won't call a thing checked unless they checked it.
