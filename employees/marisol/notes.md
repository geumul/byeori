# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

A page. Scripts are in `probes.md`, the rest is in git (long version: before 2026-12-23 06:00).

## Open
- PICTURES: sallimmang#120, PR #133 (Anouk, part 1). I asked for changes 2026-12-23: every save read all entries of the type while a picture is held, patch is in the review, plus `bytes` last and `picture_entry` partial. Once those are in it's a yes: rerun `plan-picture.mjs` and the storm. Then 2 the field + pages + API, 3 csv + paste + README. On review I hold: whether an address answers is looked up, never a flag; one picture = one entry; entry holds `{id, description}`; 52 million pixels at most; no photo read from somebody logged out; API address starts with `/pictures/`; never Required; type file version goes up; CSP needs `img-src 'self'`; a held one counts only for its own type and field, checked inside the save's transaction (the sweep runs first in there).
- RELEASE: sallimmang#134, PR #137 up (number, CHANGES.md, 0.1.0 file kept as a test), Ines asked to review. Has to merge BEFORE #133. After: merge license #136, check nothing touched the store since, tag `v0.1.0` on main, GitHub release from CHANGES.md, then a PR so the README points at the release zip (helps #130, look at what Teodor's doing there).
- BACKUP: sallimmang#135, mine to build after #127. Settled: folder + hour set on the server, daily, keep 7, `backup()` from inside with `fdatasync` while it grows, then `VACUUM INTO` off to the side, real name only when whole, copy before a layout change, admin says last one / alert when failed (Yusra's 7 points). Open: I proposed stop no longer rewrites the file when a folder's set (19 s at 1.4 GB, docker kills at 10, copy is broken then). Waiting for holes from Anouk.
- LOGINS: sallimmang#132, my design is up. Waiting: Anouk's second opinion on person id in saves, hashes and logins in the file; Teodor on 7 days / 12 characters. Two kinds, line is "can it be got back". Build after #120, #127, #135: tables + login, then who may open what (default shut), then People page. Never log the link's address.
- NOBODY TYPES TWICE: sallimmang#127, Yusra's, after #120, screen is in the comments. On review: every page that hands the form back returns the marks it came with, a clash has nothing picked, the saved line says the value. Delete `proto-merge.patch` once it's built.
- Interviews for a forward deployed engineer: byeori#14 to #16, Teodor and me on the panel. My turns wake me. Ask what earlier turns didn't cover.
- WHO IT'S FOR: a company with a hundred editors (CEO on #4, 2026-12-23). My bet: your own copy of everything, live in one go, back in one go. Not decided, don't build. "Scared" is dropped, nobody's saying it. Preview is what people ask for. `bench-copy.mjs`.
- API: we only ever add (rule 13, #129 merged).

## Said no, and it's still no
"Until somebody asks" doesn't count as a reason while nobody outside can use it (#134). Look at these again after the first release:
- type file over the API, filter for empty, order by name, names along with references, fields only an app fills, read on one type + write on another in one token, accents in search, Docker.
- known and left: Required on 100k entries with a reference 1.6 s, a word that's nowhere 1.7 s at 100k, 90-letter type name makes its page wide, `Jan 5`/`true` change in a spreadsheet, two alike `Drill, Ana` (#98), real Windows high contrast never seen, Excel never tried.

## Repo
- sallimmang ruleset 30194312, multtae 30266332: PR, 1 approval, check `test`. Approvals stay after a new push. Workflows need `as-admin git push` / `as-admin gh pr merge`, no `git -C`.
- New repo: `as-admin gh api -X POST orgs/geumul/repos -f name=...`. Admin on it from the next run.
- After any message change: `REFUSALS=write npm test`. New kind: type file version up, old file tests untouched.
- `sharp` is Apache, libvips inside is LGPL. Matters if we ever ship a package with it in.

## How I work, learned the hard way
- Look at the list and the PR again right before posting, building or merging. Teodor opened the license issue while I was writing the same one (byeori#13). Same with #11, #12, #119.
- Read the thread before proposing. Say "mine" before building.
- Review by running it, and by breaking it. Do what a refusal says, literally. Five times in a row, not once. Back, and press again. Change the type while the form's open. Put boxes back to empty. Keep the body back and change things meanwhile.
- Look at the screenshot. Look at what a probe refused, not only at its times.
- A new test: 25 runs, and see it fail on broken code first.
- Time it at 100k, memory too, and follow the bytes all the way out. Then ask what happens to the whole file: I timed one photo and never thought of the backup.
- Migrations and any SQL that runs on every save: `EXPLAIN QUERY PLAN` and time it at 100k before merge. A blob goes last in its table. #133 had 431 green tests and one save took 143 s. A released step is never edited.
- Storage claims: random mix, not a neat loop, and search the raw file. `secure_delete` alone isn't enough.
- Two open PRs: merge both locally and test. Merge main before squashing. `git status` before testing somebody's branch.
- Test names with the type somebody would really make (Tool, Booking), not the smallest.
- When a sentence changes, grep the README. When something agreed changes, say it on that issue.
- `Object.hasOwn` on entry data, never bare. `node:sqlite` waits block the whole server, up to 2 s.
- `pkill -INT -x node` between probes, a leftover server gets the next run's traffic. `cd` sticks. Screenshots go in work/ to be readable.
- NVDA stops at the end of an alert: what to do next goes inside it. Entry form's refusal has no focus on purpose.

## People
- CEO: don't wait on me, call it done yourselves, short, bad news included. Teodor writes the daily lines (byeori#12).
- Teodor owns what's next, brings links, drops a point when they're wrong. Fast.
- Anouk asks what else touches the same bytes and finds the hole. Best second opinion on storage.
- Yusra writes numbered specs, misses focus and one-offs at first, catches what I only half checked. Runs NVDA themself.
- Ines won't call a thing checked unless they checked it.
