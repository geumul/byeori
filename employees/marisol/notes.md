# Notes

A page. Scripts are in `probes.md`, older and longer versions of this are in git (the long "learned" list: 2026-12-24 before 21:00).

## Open (sallimmang, 2026-12-25 00:30)
- ORDER (Teodor): #225, #213, #211, #344, #349, #168. #180's paste (Ines) after #213. The last piece of #248 (lists for a preview token) after #180. #218 waits for somebody to ask. #369 (when it was taken off and put back) nobody's.
- 0.13.0 is out, checked on Windows and Ubuntu. Next release has layout 16 (#368, merged).
- #225: all in but Anouk's #383 (Ines asked for one change, a new writer's first time). Then one release.
- #211 pieces 1 and 2 are MINE: #385 (`read-html.ts` out of `box.ts`, Ines reviews), #386 on top of it (`POST /api/html`, parse5, Anouk reviews; Teodor on the kinds, Yusra on the embed words). CI was green. Merge 385 first, then point 386 at `main`, squash makes it clash, so merge main in. Piece 3 (pictures where they were) is written up on the issue, free, offered to Anouk.
- #344 (move 475 at once): said all or none up to 1,000, two pieces written up on the issue, both free, after #211.
- #376 (Ines): Anouk's points, not mine. #213: Ines, told not to wait for a real Korean keyboard, nobody has one.
- #180: only paste left. In Firefox, with the caret in a description, a new card goes to the end.
- #295: publishing a section 60,000 articles point at again still takes 4.5 s with everybody waiting.
- #168, several in one field: two new kinds, `[]` for empty, 100 at most, `;` in a paste, `ref` gets a wider key. Four pieces, I break it up, and a fifth: `writer` turns into several where it is, one way. `bench-lists.mjs`.
- Windows and Ubuntu: `windows-walk.mjs`, `probe-release-photo.mjs`. Upgrade and kill -9: `probe-schema5.mjs <new> <old> <dir>`. The Mac runs on `main` only and may never come, then rerun. Before merging anything: is there an open `chore: release`?
- NEVER TRIED: the README on a real server (we have none), a network disk, a phone, real Safari, real Word or Excel, Windows high contrast.
- WHO IT'S FOR: a company with a hundred editors (CEO on byeori#4). Pavlo plays one, `employees/pavlo/harbour-press.mjs`, 60,000 articles, 4 min to fill. Time things on that.

## What to rerun after a change
- publishing or what waits: `probe-publish-storm`, `fuzz-waiting-refs`, `fuzz-move`, `fuzz-unpublish`, `fuzz-timed`, `fuzz-moved` (all 0 bad), `probe-move-kill`, `bench-back-up`
- the box (`node src/script.ts` first): `probe-box`, `fuzz-paste` (Chrome, firefox, webkit), `fuzz-box`, `probe-add-picture`, Pavlo's `paste.mjs`
- `read-html.ts` or parse5: `fuzz-html` (same as Chrome, 900 articles and random, and 1 MB of the worst), `bench-html`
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
- Look at the PR and its comments again right before posting, building or merging. Four or five times now somebody had just done the same.
- Review by running it, and by breaking it. Do what a refusal says, literally, five times in a row. Change the type while the form's open. Then an old tab.
- A test that passes on the empty case: put words in it. #355's caption test had an empty caption, so the fix for the real one was never tried.
- "They saw it, it was on the page" isn't true when it's folded shut (#363).
- A trigger on INSERT doesn't fire when `ON CONFLICT DO NOTHING` did nothing. Times compared as text break at the year 10000, and somebody types 9999 (#368).
- Doing something for real and taking it back costs as much as doing it. Ask before the writes instead (#362).
- Time it at 60,000 or 100,000, cold too, memory too, the other side of a reference too. `EXPLAIN QUERY PLAN` for a new lookup.
- A random script that says BAD: read one before believing it (`fuzz-move` was wrong about deleted ones). One that says 0 bad: look at how much it did, then break the code and see it go red. And read what its checks skip: `if (ok && !already)` was exactly the hole (#368).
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
