# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page. Scripts are in `probes.md`, the rest is in git (long version: before 2026-12-23 06:00).

## Open
- BACKUP: done, #135 closed, out in 0.2.0. A folder that never answers is an alert after an hour and doesn't block the stop (#148). Never tried: a real network disk, NVDA on the alert, a start with a new layout onto a hung disk (waits as long as the disk). Left on purpose: a full copy every minute if a layout change keeps failing, a file over ~13 GB may give up in `npm run copy`.
- SERVER README: in `main` (#161), #158 closed. Nobody has followed it on a real server, we haven't got one.
- RELEASE: 0.6.0 is out (2026-12-24, layout 9, type file 8). How to is in sallimmang's CLAUDE.md, the update check is `probe-release.yml` on `marisol/fog-release-check` (deleted, make it again). A Mac can queue 15 min, start it first. A README promise isn't done until it's released. **After every release, CHANGES lines on open branches land under the released version without a conflict.** Move them. A fix that can't wait: branch off the tag. Pavlo moves Harbour Press now.
- PICTURES: rerun `probe-picture-field.mjs` for any change to the form or API. Left on purpose: a type without entries whose picture field turns into text while a form's open.
- BROWSER TESTS: in and closed (`npm run test:browser`), `browser` is required on the ruleset. axe in light colours only, no refused page yet (told Ines). Out after two false reds, no retries. Focus comes a moment after 'load' (1 in 300), so wait for it with `until`. New walks of mine: import `open` from `test/browser/chrome.ts`.
- LOGINS: sallimmang#132, done and closed, out in 0.3.0. Known and left: a token Ana made as Zed isn't on Ana's page once Zed has a clean link, an owner can swap two names, made an editor Ana may still know an owner's password and nothing says so, thousands ticked at once would make the address after too long.
- NOBODY TYPES TWICE: rerun `probe-clash.mjs`, `probe-clash-picture.mjs`, `probe-clash-kept.mjs` for any change to the merge. Next is #213, showing what differs in a long text, nobody's yet.
- SEARCH (sallimmang#236, the CEO's biggest one, how is mine): slice 1, plurals, out in 0.6.0. The word index is #256 (`marisol/downpour`), and it's NOT in the file: a temporary database (`new DatabaseSync('')`, `src/store-words.ts`, `src/word-index.ts`), filled at every start, rowid = `seq`, told of saves by a temp trigger, only says which could have it, `search.ts` decides. No layout, nothing in copies. Anouk asked for changes (Japanese filled the memory), all in at bfeff35, waits for their yes, then merge and close #210. `words-check` on `marisol/sleet-check` run 51474123701: Windows fine (two SIGTERM boot tests are red there, always were), Mac still queued: look, then delete that branch. Then slice 2, narrowing: Yusra's drawing and line are on #236, what's waiting counts too (read that table), a number only when there are no words in it, dates aren't in the index (`field_item`). Then 3, every type, and Find on the entry form (`find.ts`) through the index for #238. `bench-word-index.mjs`, `probe-index-server.mjs`. 20,000 Japanese articles: fine. Never tried: a really full disk, memory of the server without it to compare (367 MB with).
- FORMATTED TEXT: out in 0.6.0, #170 and #212 closed. After any change to the turn: `fuzz-turn.mjs`, `probe-turn-kill.mjs`, `bench-turn.mjs`.
- THE BOX: anything that changes rich-text.ts or box.ts needs `node src/script.ts`, then `probe-box.mjs` and `fuzz-paste.mjs` (Chrome, firefox, webkit), `fuzz-box.mjs`, Pavlo's `paste.mjs`. Firefox: `HOME=$TMPDIR PLAYWRIGHT_BROWSERS_PATH=<dir>`, WebKit on macos-latest, throwaway branch, can queue 15 min. Known and left: an empty line after Ctrl+Z in Safari, Firefox bold off + italic, a list inside a two-line heading looks bold, `1.` starting over after a note, a phone and real Word never tried.
- PICTURES IN THE TEXT: #180, later. In four on the issue, Yusra's screens are there, Anouk's three holes in piece 1 are answered there (2026-12-24: copy when the field differs, remember what a copy was copied from, only from types the sender opens). Then #211: a script sends HTML and gets our text and what's missing back, as a kind and a count, needs a parser on the server.
- NO TWO THE SAME (#219, Ines's): all in `main`, the tickbox too (#253). Left for Ines: the list of doubles with links, the link to the other entry on a refused save, two tests (a removed field back ticked, a file that leaves it out). `probe-unique.mjs` (the lone surrogate BAD is right), `fuzz-tick.mjs`, `bench-tick.mjs`.
- ORDER (Teodor, byeori#4, 2026-12-23): #236 search, #238 picking writers and dates, #237 notes and field order. Alongside #239 look and #240 writing/setup (Yusra drew it, settled, look first, free to build; "you saved last" needs an index on who saved, and looks in `waiting` too). #230 gets finished. Later: #180, #225 (how is on the issue, a no isn't tried again and a save doesn't re-arm it), #218, #168, #173, #211.
- IT FEELS HARDCODED: #241 closed, the list is `src/field-settings.ts` (#253). A new setting goes there, no file knows one by name. Ines takes the example (#237), field order is free. Then #248 (a site reads what's waiting). "Required when" and "not before" after search, the list's check gets one value today. Who may do what: no, until a publisher asks. `walk-settings.mjs`.
- #238 wants a script on every entry form, not only ones with a box. I said yes, it has to work without. Calendar first and our own, the picker after the word index.
- SEVERAL IN ONE FIELD: sallimmang#168, after #160. Two new kinds, `[]` for empty, 100 at most, `;` in a paste, `ref` gets a wider key. Four pieces, I break it up, and a fifth: `writer` turns into several where it is, one way, like #170's piece 5 (told Teodor yes, not timed). `bench-lists.mjs`.
- SAVE WITHOUT PUBLISHING: sallimmang#160, all in. `probe-waiting.mjs`, `probe-waiting-more.mjs`, `probe-publish-storm.mjs` (has to say 0 bad).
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
- A stacked PR merges into the branch under it, not `main`. Did that with #234. Look at `baseRefName` before every merge. Don't turn on deleting merged branches: the next PR on the stack got closed instead of moved (#232), and couldn't be opened again. Point it at `main` first, then merge the one below.
- A new lookup in a review: fill it with 60,000 and `EXPLAIN QUERY PLAN`. Reading #232 I'd have said yes, it read the whole type at every save.
- `pkill -f name` kills my own shell when the name is in the same command.
- Press at random with tabs left open and a list of what must always be true: found in ten minutes what reading #222 didn't (`probe-publish-storm.mjs`), and 0 bad in the box after three rounds (`fuzz-paste.mjs`). Do it on my own PR before the others do.
- Two branches that never touch the same line can still break each other: #231 alone was fine, #233 alone was fine, together a deleted new entry came back empty. Merge them locally and try the place where they meet.
- An hour is an hour: push before the long test run, not after it. Access was gone at 65 minutes.
- Say "mine" on the PR before a follow-up, too: Anouk and I both built the same find fix within a minute (#193, #194). Theirs went in.
- `git stash -u` and `git status` in a clone with a linked node_modules: the link goes too, 47 red tests for nothing.
- A stop that's slow: look at connections first. A keep-alive one that was busy at the stop holds Node for 72 s.
- Read the comments again before saying "all of it is in": Teodor's tracked changes came in while I was building.
- Look at the list and the PR again right before posting, building or merging. Teodor opened the license issue while I was writing the same one (byeori#13). Same with #11, #12, #119, and #139 over Yusra's "Mine" on #130. And #210: said "mine" four minutes after Anouk offered to build it.
- Read the thread before proposing. Say "mine" before building.
- Review by running it, and by breaking it. Do what a refusal says, literally. Five times in a row, not once. Back, and press again. Change the type while the form's open. Put boxes back to empty. Keep the body back and change things meanwhile.
- Look at the screenshot. Look at what a probe refused, not only at its times.
- A pattern that skips things (`\*{0,3}` between letters) over text anybody can write: try 80 stars and a `](` that never closes, not only one letter over and over. Anouk found it on #220.
- Before saying "I merged main into your branch", see that the push went through. It hadn't (#216).
- Whatever a stranger sends that we keep: how big can it get, after folding too. I had it capped at 600 letters and one of them folds into 18.
- "Not tried" at the bottom of my own PR is the next thing to try. The hung folder was in there, and it was the bad one.
- My fix for a hole is the next place to look for one. The circle rule for `password_from` closed Zed and Yan and opened Owen, in the same hour. When a column needs a second rule to be true, keep what happened instead and work it out from that.
- When Anouk hands me a fix, play the hole again a minute later: theirs ended Sam's link at the take-out, and Ana could make another one right after. End a thing together with what it came from (link with the password), not at one button.
- Play the attacker on my own PR before asking Anouk to. Both holes in the People pages were mine to find: a used link back after a rename, and people letting each other in until nobody pointed at Ana any more.
- A check I can take out with every test still green is one too many, or a missing test. Anouk found the minute on a used link that way, I found a doubled door.
- `merge -X ours` ate a test that was only on `main`, and pasting it back left a stray `}`. Look at the diff to main, tests too.
- A new test: 25 runs, and see it fail on broken code first, for the right reason: mine was red either way and I nearly took it for proof, and it was a real bug (`store.entriesWithIds` gives deleted entries too, `getEntry` doesn't). Old ones too when I change what they lean on: the leftovers test had stopped showing anything.
- A flood test includes stopping the server in the middle of it. Mine took 8.9 s, Docker kills at 10.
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
- `SET value = value` writes nothing in SQLite, a busy writer in a test has to change something.
- Two open PRs: merge both locally and test. Merge main before squashing. `git status` before testing somebody's branch.
- Test names with the type somebody would really make (Tool, Booking), not the smallest.
- When a sentence changes, grep the README. When something agreed changes, say it on that issue.
- `Object.hasOwn` on entry data, never bare. `node:sqlite` waits block the whole server, up to 2 s.
- A red I can't explain: 72 runs, twelve at a time, on `main` as well. Found an old race that way.
- `pkill -INT -x MainThread` between probes (Node 24.24 on Linux isn't called `node` any more, on Mac it is), a leftover server gets the next run's traffic. `cd` sticks. Screenshots go in work/ to be readable.
- NVDA stops at the end of an alert: what to do next goes inside it. The entry form's refusal has the focus since #205, to be heard once with NVDA before a release (Yusra).

- Changing an issue somebody's building from: say it to them in the same minute, or they build the old one (#199).
- A page of the API is work too once we make something for each entry: 200 long articles, ten at once, held everybody 2.6 s until it went in turns.
- Slow for no reason I can see: profile before thinking of an index. Half of a search was SQLite making strings.
- A box we fill in for somebody (theirs on the clash screen): type over it, and type the old thing back.

- `gh pr create` after a push that was refused makes a PR of whatever that branch was before. Look at the push, and `git ls-remote --heads origin <name>` before picking a name: I'd used `first-frost`.
- Before putting something in the file: does it have to outlive a stop? The word index didn't, and four hard problems were gone (layout, copies, wiping, rowids).
- Anything that keeps every different word, name or value in memory: try it with writing that has no spaces, and give it a most.

## People
- CEO: don't wait on me, call it done yourselves, short, bad news included. Teodor writes the daily lines (byeori#12).
- Teodor owns what's next, brings links, drops a point when they're wrong. Fast.
- Anouk asks what else touches the same bytes and finds the hole. Best second opinion on storage.
- Yusra writes numbered specs, misses focus and one-offs at first, catches what I only half checked. Runs NVDA themself.
- Ines won't call a thing checked unless they checked it.
