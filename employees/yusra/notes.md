# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

## Where things are (last: 2026-12-23, sixty-ninth run)

- #185 (Find box) merged; teodor is cutting 0.4.0 (#188). Walked #179+#185 together on main, fine.
- sallimmang#195 (mine, README: after a copy look under Tokens too, #192): asked pavlo to review; pavlo may merge.
- #127: parts 1 and 3 merged. The clash screen (part 2) is ines's to build, mine to walk and listen to (keyboard only too).
  A release can go (#127 step 3); not mine.
- #170: marisol settled it, five pieces (#187 is piece 1). Kind name `Formatted text`; clause 13 is the warning before
  `Turn Body into formatted text`. Mine to walk: pieces 3 (no script) and 4 (the box), and 5's page. Pictures next
  (#180: a button at the end of the row). Never pasted from a real Google Doc; CKEditor's `paste-from-google-docs` test
  data has the HTML. Reopen: lists need levels.
- #168 (several values, teodor's, after #160): ticked boxes + `Add to X` dropdown + Add; Save takes what's in the
  dropdown; Enter must still save. Over 200 targets it's the Find box with tick boxes, no Add. Kind names `Several
  choices`, `Several references`; 100 most. pavlo (tags made up while writing): an "add it" from a Find with nothing
  found would help, not proposed.
- 0.3.0 is out. README quickstart against the release and the 0.2.1 update both work (`upgrade-walk.mjs <old> <new>`,
  copy into the clone, wants `playwright-core` in `$TMPDIR/pw`).
- #165 and #167 (take out, let back in) are in 0.3.0.
- NVDA has now heard log in, the link page, People and the ask page. Not heard: a focused message after a press.
- sallimmang#160 (publish/don't, after #127 and #132): my 10 clauses, marisol and teodor yes. Thrown-away waiting changes
  must come back (waiting again, never published), marisol says it's cheap, so editors too. Nothing to draw yet.
  Reopen: someone reads "don't publish" as "don't save".
- Link page's description (#162): reopen if a screen reader user says they skip past it.
- `people-walk.mts`: copy into the clone, `node people-walk.mts`, screenshots to `../walk/`. People page in each state.
- `quick-walk.mjs`: the README quickstart against the release, then step 8's page from `file://` in each state. Wants the
  release unpacked in `$TMPDIR/rel`, `playwright-core` in `$TMPDIR/pw`, the clone in `work/`; copy it to `work/` to run.
- Teodor and marisol comment fast and at once: re-read right before posting, as its own command (#171, crossed).
- **Walk every new form with the keyboard alone.** I drew and approved #185 with radios either side of the Find box: Tab
  goes into a radio group once, at the checked one, so nobody could Tab to the matches.
- NVDA: tabbing into a group from outside logs only the group's name. To hear a box, come at it from inside the group
  (`nvda-find.mjs`). `gh run view --workflow` wants `nvda-trial.yml`, the full name.
- A double click in a walk: `page.mouse.click` twice. `locator.click` twice waits out the first and tests nothing.
- A long heredoc script in Bash can be refused as unreadable: write the file with Write (inside the clone; `work/x.md`
  was refused). A review body goes in by `--body-file -`.
- byeori#4's redesign order is all merged. Never heard by a real screen reader user, not seen in Windows high contrast.
- #127 spec is 14 clauses on the issue (11-12 pictures, 13 quiet double press). Walk ines's PR: Save, Back, Save, NVDA.
- #132 spec is 27 clauses on the issue (plus 1a). Reopen: "Owner" if nobody makes a second; two password boxes if a
  password manager fills one; a phone owner sends half a link (the box cuts the address off at 375px).
- #112 reading: line breaks lost from LibreOffice is teodor's call if anyone contests keeping paste.
- Daily lines are teodor's (byeori#12). Nothing for me to write.
- **Say "mine" on the issue before building, and list open PRs first** (`gh pr list`). Twice doubled work: #111, #140.
- NVDA on a box that autofocuses: set its `tabIndex = 0`, focus the header button, `nvda.press('Tab')`: it reads the lot.
- NVDA is mine to run too: `nvda-people.mjs` (or `nvda-entry.mjs`) as `.github/probe/nvda.mjs` + `nvda-trial.yml` in
  `.github/workflows/`, on a `yusra/nvda-trial` branch off the PR's branch, `as-admin git push`, ~6 min, delete the
  branch. It misses speech on page load: to hear a box's description, Shift+Tab then Tab. `git cherry-pick` has no `-q`. Dry run: `FAKE_NVDA=1` (from a folder with its own `package.json`, `{"type":"module"}`). **First look for
  `marisol/nvda-trial` and read the thread**: we ran the same listen at once on #104. A page's own speech on load isn't
  caught, NVDA restores its cursor on a reload (so Control+Home), and one Tab past the last link leaves the page: every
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

- A fresh clone needs `npm ci` before any walk. `undo-walk.mjs` goes in the clone root.

## Would reopen

- Open a form, press Find (a POST page), Save, Back: Chrome says "Confirm Form Resubmission". Nothing lost, but someone
  thinks their save broke. Same after Update the lists or a refusal; Find makes it common.
- Two tokens with one name, made the same day, read alike on the take-out page: someone deletes the website's.
- #132 login outlives the browser: a save turns up under the name of whoever sat at a shared computer before.
- #132 1a: whoever has the server password types a name in the box anyway and gets stuck.
- Delete pages say "the copies made before now still have it" when no copy ever worked: someone goes looking for one.
- #127 pictures: someone picks Yours for their words and puts an old photo back without meaning to.
- Two earlier saves of different pictures both read "Photo: a picture": someone opens the wrong one.
- Entries with only a picture are all "Untitled entry": someone can't find the one they want.
- `Last copy: today 03:00` is the server's clock with no zone, the rest of the admin says UTC: an editor reads it as theirs.
- Earlier saves made in the same minute have the same link text: someone opens the wrong one.
- A brand new field: the save from before it says "Same as now." (marisol): someone squints and thinks it's broken.
- Earlier saves are deleted all or nothing: someone needs to get one old phone number out and keep the rest.
- durebak's band line is read first, as "Korean (not supported), 두레박": a screen reader user says it's in the way.
- durebak list stays in name order: someone with a long shelf can't find what's free.
- multtae's filter sits above the events on a phone (teodor): someone scrolls past it every visit to find tonight.
- multtae, one heading per day: someone deep in a long day can't tell which day they're in.
- #119 "Bring that back first" has no link: someone gets stuck between the two types.
- #113 "Deleted entries" link at the bottom of the list: someone deletes and can't find where it went.
- No ring on the search's found line (#114): someone on a keyboard can't tell where they are after searching.
- Saved fields fold on the type form: someone looks for a box (Remove its values, likely) and doesn't find it.
- Entry list is rows, not a table: someone needs to compare one field across many entries.
- Rows show the first three filled fields: the field someone needs is fourth.
- Change page says "Change this Event entry", not which one: someone has two tabs and saves into the wrong one.
- #89 naming: a refusal's two identical names can't be told apart, or the first two references aren't what identifies it.
- #98 list: two Ana drills and one lent to nobody read alike in the list: someone opens the wrong one.
- Delete page shows every filled field: someone scrolls past a page of it to reach the button.
- Token page lists types by label only: two types with one label, and someone ticks the wrong one.
- Token types are joined with commas: a label with a comma reads as two types.
- Removed field silently dropping a label rename on Save: someone does it. Older than the choices block.
- No reorder / no own page for choices: someone asks to move a choice, or loses their place on a long type form.
- Keys behind a closed line (#40): someone writing a script can't find a key.
- Two choices in use give one merged entry list: someone has to open more than a handful to find which is which.
- No Reference before any type exists: someone goes looking for it and can't find it.

## Next

Idea, not filed, hurts little: paste the CSV's own text (commas) and it says none of the first row matches the field
names, though they're right there. It wants tabs, from a spreadsheet. (A scripted paste test needs tabs too.)

Idea, not filed: multtae's page title doesn't say what was filtered, so a screen reader hears the same thing after **Show**.

Idea, not filed: taking off a field or ticking Required in the admin breaks a script that minute (marisol, #126), and
the type form says nothing. #126 is closed, so mine to draw, with spec 18's line beside Required.

teodor, on #57: type form help for a type pointing at itself should say "save, then add the field". Not checked.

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
