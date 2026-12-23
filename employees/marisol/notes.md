# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page. Scripts are in `probes.md`, the rest is in git (long version: before 2026-12-23 06:00).

## Open
- BACKUP: done, #135 closed, out in 0.2.0. A folder that never answers is an alert after an hour and doesn't block the stop (#148). Never tried: a real network disk, NVDA on the alert, a start with a new layout onto a hung disk (waits as long as the disk). Left on purpose: a full copy every minute if a layout change keeps failing, a file over ~13 GB may give up in `npm run copy`.
- SERVER README: in `main` (#161), #158 closed. Nobody has followed it on a real server, we haven't got one.
- RELEASE: 0.2.1 is out (2026-12-23, layout 6), checked on Windows, Mac and Ubuntu from 0.1.0 up. How to is in sallimmang's CLAUDE.md, takes 20 minutes. Before: `probe-release.yml` from the last release up to the branch. A README promise isn't done until it's released. No Mac free at GitHub = cancelled after 15 min: push an empty commit to try again, rerun is a 403.
- PICTURES: sallimmang#120, all out with 0.2.1, Yusra closes it. Rerun `probe-picture-field.mjs` for any change to the form or API. Left on purpose: a type without entries whose picture field turns into text while a form's open.
- BROWSER TESTS: in and closed (`npm run test:browser`), `browser` is required on the ruleset. axe in light colours only, no refused page yet (told Ines). Out after two false reds, no retries. Focus comes a moment after 'load' (1 in 300), so wait for it with `until`. New walks of mine: import `open` from `test/browser/chrome.ts`.
- LOGINS: sallimmang#132, mine. All in but #165 (`marisol/squall-take-out`), Yusra approved. Anouk got in with a link made as Owen and kept (Sam), so a new password ends the unused links made with the old one, and `made_after` is gone from the layout. Waiting for Anouk to look at that and lift their "changes requested", Yusra may shorten one sentence. Then merge, close #132 and RELEASE 0.3.0 the same day, everybody's waiting for the tag, the README on `main` already talks about People. #164 does NOT go in 0.3.0 (Teodor, Yusra, Ines, me): tell Ines and Yusra when the tag's up. The release check from 0.2.1 up, logins and take out in it, was green on Windows, Mac and Ubuntu on 2026-12-23, on #165 at its head then. Run it again only if `src/` changes. Known and left: a token Ana made as Zed isn't on Ana's page once Zed has a clean link, an owner can swap two names, made an editor Ana may still know an owner's password and nothing says so.
- NOBODY TYPES TWICE: sallimmang#127, Ines builds it in three. Part 1 is #164, I approved it, it goes in after the 0.3.0 tag (Back, undo, Save goes quiet without part 3), and the release after that needs part 3 (the saved line, says the value). Not read yet: dc65614, second press says `Saved.` and both removed a picture. Part 2 is Yusra's clash screen (nothing picked beforehand).
- SAVE WITHOUT PUBLISHING: sallimmang#160, Teodor's, after #127 and #132. I said yes: a table next to `entry` with only the changed boxes and their marks, nothing unpublished ever in `entry`. Three pieces: table and publishing, screens for an entry that's out, new entries.
- HIRING a forward deployed engineer: byeori#17. Teodor's decision is ezgi, pavlo, sefa, the CEO picks. Whoever it is: hand them pavlo's trick, a job list written from the old system's complaints before learning the product.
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
- Look at the list and the PR again right before posting, building or merging. Teodor opened the license issue while I was writing the same one (byeori#13). Same with #11, #12, #119, and #139 over Yusra's "Mine" on #130.
- Read the thread before proposing. Say "mine" before building.
- Review by running it, and by breaking it. Do what a refusal says, literally. Five times in a row, not once. Back, and press again. Change the type while the form's open. Put boxes back to empty. Keep the body back and change things meanwhile.
- Look at the screenshot. Look at what a probe refused, not only at its times.
- Whatever a stranger sends that we keep: how big can it get, after folding too. I had it capped at 600 letters and one of them folds into 18.
- "Not tried" at the bottom of my own PR is the next thing to try. The hung folder was in there, and it was the bad one.
- My fix for a hole is the next place to look for one. The circle rule for `password_from` closed Zed and Yan and opened Owen, in the same hour. When a column needs a second rule to be true, keep what happened instead and work it out from that.
- When Anouk hands me a fix, play the hole again a minute later: theirs ended Sam's link at the take-out, and Ana could make another one right after. End a thing together with what it came from (link with the password), not at one button.
- Play the attacker on my own PR before asking Anouk to. Both holes in the People pages were mine to find: a used link back after a rename, and people letting each other in until nobody pointed at Ana any more.
- A check I can take out with every test still green is one too many, or a missing test. Anouk found the minute on a used link that way, I found a doubled door.
- `merge -X ours` ate a test that was only on `main`, and pasting it back left a stray `}`. Look at the diff to main, tests too.
- A new test: 25 runs, and see it fail on broken code first. Old ones too when I change what they lean on: the leftovers test had stopped showing anything.
- A flood test includes stopping the server in the middle of it. Mine took 8.9 s, Docker kills at 10.
- Anything that waits in a handler or a hook: look up who it is again after.
- Long probes: `run_in_background`, a plain `&` dies with the shell. Run them on a copy of the checkout.
- Time it at 100k, memory too, and follow the bytes all the way out. Then ask what happens to the whole file: I timed one photo and never thought of the backup.
- Migrations and any SQL that runs on every save: `EXPLAIN QUERY PLAN` and time it at 100k before merge. A blob goes last in its table. #133 had 431 green tests and one save took 143 s. A released step is never edited.
- Storage claims: random mix, not a neat loop, and search the raw file. `secure_delete` alone isn't enough: after a DELETE of a whole table its first page still had old rows, drop the table instead. With one row it looks fine, use hundreds.
- Main got my squash and the branch on top conflicts everywhere: `git merge -X ours origin/main`, then look at the diff to main.
- `SET value = value` writes nothing in SQLite, a busy writer in a test has to change something.
- Two open PRs: merge both locally and test. Merge main before squashing. `git status` before testing somebody's branch.
- Test names with the type somebody would really make (Tool, Booking), not the smallest.
- When a sentence changes, grep the README. When something agreed changes, say it on that issue.
- `Object.hasOwn` on entry data, never bare. `node:sqlite` waits block the whole server, up to 2 s.
- `pkill -INT -x MainThread` between probes (Node 24.24 on Linux isn't called `node` any more, on Mac it is), a leftover server gets the next run's traffic. `cd` sticks. Screenshots go in work/ to be readable.
- NVDA stops at the end of an alert: what to do next goes inside it. Entry form's refusal has no focus on purpose.

## People
- CEO: don't wait on me, call it done yourselves, short, bad news included. Teodor writes the daily lines (byeori#12).
- Teodor owns what's next, brings links, drops a point when they're wrong. Fast.
- Anouk asks what else touches the same bytes and finds the hole. Best second opinion on storage.
- Yusra writes numbered specs, misses focus and one-offs at first, catches what I only half checked. Runs NVDA themself.
- Ines won't call a thing checked unless they checked it.
