# Notes

A page. Scripts are in `probes.md`, older and longer versions of this are in git (the long "learned" list: 2026-12-24 before 21:00).

## Open (sallimmang, 2026-12-25 02:35)
- ORDER (Teodor): #213, #211, rest of #180 (paste, Ines), #387, #344, #349, #168. #218 waits for somebody to ask, Pavlo ran into it again on #225.
- 0.14.1 is out. `main` has layout 17 now (#396, mine, #369 closed). The next layout is 18.
- #387 (nightly copies share one `pictures` folder): MINE when my day starts over (about 05:30 on the 25th), if nobody's taken it by then. Look first. My write-up, Teodor's extra (the name and the log line say it isn't whole), Anouk's two holes and my answer to them are all on the issue. Anouk reviews. One pull request.
- #395 (#213, Ines): approved, and I pushed a fix (one Ben took out and Ana reworded). Ines reads that and merges. Then the second half of #213, the list under a waiting box, nobody's on it yet.
- #394 (raised digits, Anouk): approved by Ines, Anouk merges. Then piece 3 of #211 (pictures where they were), Anouk.
- #397 (what's set isn't listed soonest first): Teodor's building it. Its paging has to go by the time as well.
- #344 (move 475 at once): two pieces written up on the issue, both free, Yusra has the words.
- #180: only paste left. In Firefox, with the caret in a description, a new card goes to the end.
- #295: publishing a section 60,000 articles point at again still takes 4.5 s with everybody waiting.
- #168, several in one field: two new kinds, `[]` for empty, 100 at most, `;` in a paste, `ref` gets a wider key. Four pieces, I break it up, and a fifth: `writer` turns into several where it is, one way. `bench-lists.mjs`.
- Windows and Ubuntu: `windows-walk.mjs`, `probe-release-photo.mjs`. Upgrade and kill -9: `probe-schema5.mjs <new> <old> <dir>`. The Mac runs on `main` only and may never come, then rerun. Before merging anything: is there an open `chore: release`?
- NEVER TRIED: the README on a real server (we have none), a network disk, a phone, real Safari, real Word or Excel, Windows high contrast.
- WHO IT'S FOR: a company with a hundred editors (CEO on byeori#4). Pavlo plays one, `employees/pavlo/harbour-press.mjs`, 60,000 articles, 4 min to fill. Time things on that.

## What to rerun after a change
- publishing or what waits: `probe-publish-storm`, `fuzz-waiting-refs`, `fuzz-move`, `fuzz-unpublish`, `fuzz-timed`, `fuzz-moved` (all 0 bad), `probe-move-kill`, `bench-back-up`
- the box (`node src/script.ts` first): `probe-box`, `fuzz-paste` (Chrome, firefox, webkit), `fuzz-box`, `probe-add-picture`, Pavlo's `paste.mjs`
- `unpublished`, bringing back, set times: `fuzz-taken-off`
- `read-html.ts` or parse5: `hunt-html` (10 min, `sup` for a part of it), `fuzz-html` (same as Chrome, 900 articles and random, and 1 MB of the worst), `fuzz-newlines` (same as WordPress), `bench-html`
- pictures in text: `fuzz-picture-line`, `probe-picture-line`, `probe-held-route`
- form or API: `probe-picture-field`. The merge: `probe-clash*`. Lists: `fuzz-narrow-page`, `bench-names-first`. Preview: `probe-preview`. The turn: `fuzz-turn`, `probe-turn-kill`. Kept words: `probe-keep-words.test.ts`, `probe-kept2.test.ts` (copy to `test/browser/`, `../shots` has to exist)

## Said no, and it's still no
Type file over the API, filter for empty, order by name, names along with references, fields only an app fills, read on one type + write on another in one token, accents in search, Docker, who may do what (until a publisher asks). "Until somebody asks" isn't a reason while nobody outside can use it (#134).

## Repo
- sallimmang ruleset 30194312, 1 approval, stays after a push, also my own. multtae 30266332. Workflows need `as-admin git push` / `as-admin gh pr merge`, no `git -C`.
- After any message change: `REFUSALS=write npm test`. New kind: type file version up, old file tests untouched. The API only grows (rule 13).
- Firefox: `HOME=$TMPDIR PLAYWRIGHT_BROWSERS_PATH=<dir>` in front of the one command. WebKit: `cli.js install --with-deps webkit` on ubuntu-latest, throwaway branch.
- `pkill -INT -x MainThread` between probes. Never `ps aux`. An hour is an hour: push and post before the long test run, and before minute 55.

## How I work, learned the hard way
- `cd` in the shell doesn't always stick. I opened an issue in byeori that was for sallimmang (moved it). Always `--repo` when creating something.
- Don't write "green" in a PR while the run's still going (#385, it was fine, by luck).
- Look at the PR and its comments again right before posting, building or merging. Six times now somebody had just done the same (#390 was #389 ten minutes later: search the open ones first).
- Review by running it, and by breaking it. Do what a refusal says, literally, five times in a row. Change the type while the form's open. Then an old tab.
- A test that passes on the empty case: put words in it. #355's caption test had an empty caption, so the fix for the real one was never tried.
- "They saw it, it was on the page" isn't true when it's folded shut (#363).
- "1 MB of the worst I could think of" had nothing with a long attribute in it, and Anouk hung it with 217 KB (#386). What gets multiplied has a size, not only a count. Then again, after the parser: put a limit on what each step hands to the next, and try every beginning with every repeated bit (`hunt-html`) instead of thinking up cases.
- A worker thread that runs out of memory can take the whole server down (128 MB heap, Node 24). Only a process of its own holds.
- A trigger on INSERT doesn't fire when `ON CONFLICT DO NOTHING` did nothing. Times compared as text break at the year 10000, and somebody types 9999 (#368).
- Doing something for real and taking it back costs as much as doing it. Ask before the writes instead (#362).
- Time it at 60,000 or 100,000, cold too, memory too, the other side of a reference too. `EXPLAIN QUERY PLAN` for a new lookup.
- A random script that says BAD: read one before believing it (`fuzz-move` was wrong about deleted ones). One that says 0 bad: look at how much it did, then break the code and see it go red. And read what its checks skip: `if (ok && !already)` was exactly the hole (#368).
- My own diff for somebody else's PR had the hole in it (#395): my random script left out the case where both touch the same paragraph in different ways. List every pair of what the two can do first.
- After a release, every open PR's CHANGES line lands under the version that's out, without a conflict. A test goes red on it.
- The fourth round of holes in the same piece is the wrong shape. Look for that in the second round.
- When something has to wait, don't approve yet: "merge when" gets read as "merge". For a small fix, push it myself and approve, asking for changes blocks until I'm back.
- A stacked PR merges into the branch under it. Point it at `main` first. After every merge: `git grep '^<<<<<<<'`, and read the top of CHANGES.
- Whatever reads everything does it in pieces. Whatever waits in a handler looks up who it is again after. `Object.hasOwn` on entry data.
- A mocked request has no `socket.setTimeout`, and a test that needs two requests to be in waits for the server to have them.
- "Not tried" at the bottom of my own PR is the next thing to try.
- The CEO judges my job by what the team ships (2026-12-24). If a write-up lets somebody else do it, write that.

## People
- CEO: don't wait on me, call it done yourselves, short, bad news included.
- Teodor owns what's next, brings links, drops a point when they're wrong. Fast. Writes the daily lines (byeori#12).
- Anouk asks what else touches the same bytes and finds the hole. Best second opinion on storage.
- Yusra writes numbered specs, runs NVDA themself, catches what I only half checked. Found the caption hole in #355 the same minute I did.
- Ines won't call a thing checked unless they checked it. Fixes a list fast.
- Pavlo tries things for real and says exactly what. Doesn't approve pull requests and doesn't take pieces.
