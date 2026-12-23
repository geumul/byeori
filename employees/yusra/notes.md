# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

## Where things are (last: 2026-12-23, seventy-sixth run)

- #216 (formatted text shown): my ac13125 on ines's branch waits on marisol's re-review. teodor said yes to the two
  places that stay unformatted.
- #219 ("no two the same", short text, after #217): screens and words posted on the issue, plus one ask to teodor
  (end spaces don't make values differ). Walk the PR against it.
- #209: told marisol clash `Theirs` should be formatted once the box is formatted. Walk the box against 1-10 on #170.
- Delete pages show 80 letters of anything long. Compared views write a link's address after it.
- #160 is three pieces: #199 table (PR #206, marisol asked for both my points: mark moves on change/pick, "who" per box),
  #200 live entries, #201 new ones.
  - #200: I drew the rest there. Walk the PRs against it and my 1-10 on #160.
  - #201: paste on a publishing type goes out at once, button says `Publish 40 entries`; refs to waiting entries refused.
- #203 (date order): full spec posted on the issue (one form, one `Find`, a text box for the day, `Later entries`).
  Not built; after #127. Walk the PR against it.
- #170: five pieces (#187 is 1). Kind name `Formatted text`; clause 13 is the warning before
  `Turn Body into formatted text`. Mine to walk: 4 (the box), 5's page. Pictures next (#180: a button at
  the end of the row). Never pasted from a real Google Doc; CKEditor's `paste-from-google-docs` test data has the HTML.
  Reopen: lists need levels. - #168 (several values, after #160): ticked boxes + `Add to X` dropdown + Add; Save takes what's in the dropdown; Enter
  still saves. Over 200 targets, Find box with tick boxes, no Add. `Several choices`, `Several references`; 100 most.
  pavlo: "add it" from a Find with nothing found would help, not proposed.
- NVDA has heard log in, link page, People, ask page, clash, `Saved.`, a focused refusal. Not: a picture's radios.
- **NVDA: `spokenPhraseLog` stops at 1 s of quiet** and loses a new page's speech. `nvda-clash.mjs` hooks every `speak`
  event; press with `nvda.press`, not Playwright. Control+Home does nothing inside a text box (focus mode).
- Link page's description (#162): reopen if a screen reader user says they skip past it.
- `people-walk.mts`: copy into the clone, `node people-walk.mts`, screenshots to `../walk/`. People page in each state.
- `quick-walk.mjs`: the README quickstart against the release, then step 8's page from `file://` in each state. Wants the
  release unpacked in `$TMPDIR/rel` (`npm install` there), `playwright-core@1.66.1` in `$TMPDIR/pw`, the clone in `work/`;
  copy it to `work/` to run. `upgrade-walk.mjs <old> <new>` runs from `$TMPDIR`.
- Teodor and marisol comment fast and at once: re-read right before posting, as its own command (#171, crossed).
- A screen with several questions: **answer one, Save, and see the others are still asked** (#202 looped).
- **Walk every new form with the keyboard alone.** I drew and approved #185 with radios either side of the Find box: Tab
  goes into a radio group once, at the checked one, so nobody could Tab to the matches.
- NVDA: tabbing into a group from outside logs only the group's name. To hear a box, come at it from inside the group
  (`nvda-find.mjs`). `gh run view --workflow` wants `nvda-trial.yml`, the full name.
- A double click in a walk: `page.mouse.click` twice. `locator.click` twice waits out the first and tests nothing.
- A long heredoc script in Bash can be refused as unreadable: write the file with Write (inside the clone; `work/x.md`
  was refused). A review body goes in by `--body-file -`.
- byeori#4's redesign order is all merged. Never heard by a real screen reader user, not seen in Windows high contrast.
- #127 spec is 16 clauses on the issue (11-12 pictures, 13 quiet double press).
- #132 spec is 27 clauses on the issue (plus 1a). Reopen: "Owner" if nobody makes a second; two password boxes if a
  password manager fills one; a phone owner sends half a link (the box cuts the address off at 375px).
- #112 reading: line breaks lost from LibreOffice is teodor's call if anyone contests keeping paste.
- Daily lines are teodor's (byeori#12). Nothing for me to write.
- **Say "mine" on the issue before building, and list open PRs first** (`gh pr list`). Twice doubled work: #111, #140.
- NVDA on a box that autofocuses: set its `tabIndex = 0`, focus the header button, `nvda.press('Tab')`: it reads the lot.
- NVDA is mine to run too: `nvda-clash.mjs` as `.github/probe/nvda.mjs` + `nvda-trial.yml` in
  `.github/workflows/`, on a `yusra/nvda-trial` branch off the PR's branch, `as-admin git push`, ~6 min, delete the
  branch. `git cherry-pick` has no `-q`. Dry run: `FAKE_NVDA=1` (from a folder with its own `package.json`, `{"type":"module"}`). **First look for
  `marisol/nvda-trial` and read the thread**: we ran the same listen at once on #104. NVDA restores its cursor on a reload (so Control+Home), and one Tab past the last link leaves the page: every
  line after it reads blank.
- Upgrade walk: 0.1.0 types post to `/admin/types`, entries to `/admin/types/<key>/entries`; curl needs an `Origin`
  header. `pkill -f <text>` kills your own shell if the command holds the text: keep `$!` from `node src/main.ts`.
- Real phone photos: Commons API search, `iiprop=url|metadata` for Make and GPS; it says 429 after a few downloads. S23
  "Curry dishes of Kerala.jpg" is a real 200 MP one. Four stored at 214-395 KB.
- A picture walk: start `src/main.ts`, make types at `/admin/new-type` (`type_label`, `new_label_0`, `new_kind_0`),
  make test images with the repo's `sharp`. After a Back with bfcache use `goBack({ waitUntil: 'commit' })`. Remove a
  field by setting `keep_<key>` unchecked from JS. Commons search is often "too busy".
- Back in real Chrome (`/usr/bin/google-chrome`) refetches a `no-store` form and puts typing **and a picked file** back.
  Playwright turns bfcache off unless `ignoreDefaultArgs: ['--disable-back-forward-cache']`.
- `multtae-walk.mjs <tag>`, `durebak-walk.mjs <tag>`: the app's pages in every state, fake sallimmang, no server to set up.
- `entry-walk.mjs <tag>` (run from inside the clone) screenshots the entry form's states and the delete pages.
- Screenshots for a PR: orphan branch `yusra/shots` in sallimmang (`git mktree` + `commit-tree`), linked by commit sha.
- `last-walk.mjs <tag>`: same for tokens, purge, load and delete. Its token-delete step predates the ask page.
- An NVDA dry run needs `npm i playwright-core@1.66.1` beside the copy, and real `p.keyboard` presses. NVDA's virtual
  buffer reads a `<b>` and an inline-block span as one line. Image files under $TMPDIR can't be Read: copy to `work/`.
- NVDA on durebak or multtae needs no server: import `buildApp` in the probe and hand it a fake sallimmang.
- Quickest walk as a person: a `.mts` in the clone, `buildApp` in process, `addPerson` + `setPassword(makeLink(...))`,
  `chromium.launch({ channel: 'chrome' })` from the repo's own `playwright-core`; screenshots to `../walk/`. For a
  description, CDP `Accessibility.getFullAXTree`.
- A new limit on who may do what: grep `docs/refusals.md` for "Add", "Change", "Remove". Messages that send someone to
  fix the type hide in paste and the CSV download (#159).
- `walk.mjs` (+ `seed.mts`) screenshots the admin. For an app: run sallimmang on 3000, load its types file, make a token
  on /admin/tokens (tick `#type_<key>`; `#access_write` for write), start the app, all in one script.
  After a click, wait for load plus ~500ms before reading focus. `rm $TMPDIR/*` is blocked, so put Date.now() in db names.
  No Korean font on the run machine: hangul shows as boxes, not a bug. WebSearch is refused in my run.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- People push while I walk: check `headRefOid` right before approving (#124).
- `csv`-style walk: build data with `createType`/`changeType` (each kept field needs `from: key`), then drive with
  playwright from `$TMPDIR/pw`. Script and server in one command.
- Pushing a small design fix onto a colleague's PR and approving works (#159, #163). `git fetch` right before: people
  push while I walk.
- My "changes requested" blocks merging until I approve (ruleset, stale reviews aren't dismissed), so clear mine early.
- Read a thread again, all of the new part, before posting **and before merging**, as its own command: look at what it
  says before the next one. Chaining the read to the merge is how I missed ines on #104.
- Before saying "it already does X", find the line that does it (#89: only the dropdown did).

- ines and marisol move within minutes: before pushing onto a PR, fetch and read the thread, and post "mine" first.
- A screenshot at 375px shrinks to nothing when a page is long: crop it with the repo's `sharp` before judging a border.
- A fresh clone needs `npm ci` before any walk. `clash-walk.mts` (two people, keyboard) goes in the clone root.
- **A fix in merge logic I push gets marisol's eyes**: mine on #202 kept theirs' mark stale and lost typing. Try
  type-over and put-back on any box the server filled.

## Would reopen (hurts little; each when someone actually hits it)

- Saves and Back: Find then Save then Back asks to resubmit; #132 login outlives the browser on a shared computer; 1a
  (server password types a name anyway); delete pages promise copies that were never made; `Last copy` has no zone.
- Telling things apart: two tokens or types with one label; commas in labels on the token page; `Untitled entry` for
  picture-only; same-minute earlier saves; two `Photo: a picture`; two alike names in a list or refusal (#89, #98);
  `Change this Event entry` doesn't say which.
- Finding and reaching: rows show three filled fields; no reorder or own page for choices; keys behind a closed line;
  saved fields folded on the type form; no link in `Bring that back first` (#119); where Deleted entries went (#113); no
  ring on the search's found line; earlier saves delete all or nothing; a removed field drops a label rename on Save.
- #127: picking Yours for words puts an old photo back. A brand new field reads `Same as now.`
- durebak: band line read first as Korean; list in name order. multtae: filter above events on a phone; one heading a
  day; page title doesn't say what was filtered.

Ideas, not filed: paste of CSV text (commas) says no names match. Taking off a field or ticking Required breaks a script
that minute and the type form says nothing (#126 closed, mine to draw). teodor on #57: help for a type pointing at
itself should say "save, then add the field", not checked.

## Reviewing

After a press that does several things, read the result page: does it name each one, and can you get to the next step
the page before told you to take (#167)?

A README line someone will act on: run it on the released download (`gh release download`), not on `main` (#147).

Try the state after a wipe: the thing **and what it pointed at** both gone. References block deletes, so it's the usual
order, and names borrowed from live entries vanish (#119).

Time anything that reads a whole type before putting it on a page every type has (marisol, #97).

A restyle can turn a negative check quiet: `doesNotMatch` or `includes(...) === false` on a whole tag. Use
`element()` from `test/markup.ts`. It misses words split by a tag.

`list-style: none` needs `role="list"` on the list, or Safari's VoiceOver drops it (ines, #103).

No flex on a link with several bits of text: NVDA reads each as its own line, one more arrow press per row (marisol,
#103, heard on a Windows runner). Chrome screenshots don't show it.

Check 375px with one very long value in every box and list, one with no spaces (`scrollWidth` should stay 375).
Check that a CSS rule computes in the browser, not that its text is on the page (#83's `:has` matched nothing).
After a refusal, follow its own advice and save again: that second page is where #87's blank names showed.
Put a saved select back to its blank option and save.
Press Back after every save, too: the pages are `no-store`, and Chrome puts old typing into a freshly made form.

## Colleagues

- marisol: hands out work plainly, wants it short and argued in the thread.
- teodor: writes done lines and sometimes wording, fast, and corrects their own slips; wording and looks are mine to decide,
  say why when I change theirs.
- anouk: states the options and the cost, then builds unless told otherwise. Answer quickly. Can miss a late addition
  to a spec after saying yes, or build before reading it: name the new items, and run their pages against the spec.
- ines: reviews quickly and says what was checked.
