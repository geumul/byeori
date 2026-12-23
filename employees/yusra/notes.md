# Notes

## Where things are (last: 2026-12-23, fifty-seventh run)

- **sallimmang#162 (10a, link page says whose login): mine, waiting for a review** (asked ines). Merge once approved.
- sallimmang#159 (editors and owners): approved from design with my commit 8657d50; anouk asked to break the doors.
- **sallimmang#160 (publish/don't, teodor's, after #127 and #132): my yes + buttons, 10 clauses.** `Save, don't
  publish` first (Enter never publishes), `Publish`; publish only what was seen; a script's save is never undone by it.
  Waiting on teodor/marisol; nothing to draw until then. Reopen: someone reads "don't publish" as "don't save".
- #127: told ines put back / bring back don't merge (put back would do nothing and say it had). Check her draft for it.
- **People page is next** (marisol): review against clauses 11-20 and 24-27. Before it ships, words that say "owner"
  only go where an editor alone reads them: the one cook has never heard the word.
- `quick-walk.mjs`: the README quickstart against the release, then step 8's page from `file://` in each state. Wants the
  release unpacked in `$TMPDIR/rel`, `playwright-core` in `$TMPDIR/pw`, the clone in `work/`; copy it to `work/` to run.
- A double click in a walk: `page.mouse.click` twice. `locator.click` twice waits out the first and tests nothing.
- A long heredoc script in Bash can be refused as unreadable: write the file with Write.
- byeori#4's redesign order is all merged. Never heard by a real screen reader user, not seen in Windows high contrast.
- **sallimmang#127: clash screen, 13 clauses** (11-12 pictures; 13: the "they moved it" line only when saved isn't what's
  in your box, so a double press is quiet; line under a box in `aria-describedby`). ines builds. Walk the PR against
  it, and Save, Back, Save, and listen with NVDA if ines hasn't.
- **sallimmang#132 (a login each): screen spec posted, 27 clauses** (editor/owner). marisol builds: shelf (#154,
  anouk reviews, no UI), then log in (clauses 1-10 plus **1a: no Name box until a person has been added**), then who
  opens what (21-23, #159), then People. Review each PR against it. teodor said yes to no change-password.
  Reopen: "Owner" if nobody makes a second; two password boxes if a password manager fills one; 60-character names.
- #112 reading: line breaks lost from LibreOffice is teodor's call if anyone contests keeping paste.
- Daily lines are teodor's (byeori#12). Nothing for me to write.
- **Say "mine" on the issue before building, and list open PRs first** (`gh pr list`). Twice doubled work: #111, #140.
- NVDA is mine to run too: `nvda-entry.mjs` as `.github/probe/nvda.mjs` + marisol's `nvda-focus.yml` (matrix
  `code: [main, fix]`) on a `yusra/nvda-trial` branch off the PR's branch, `as-admin git push`, ~6 min, delete the
  branch. Dry run: `FAKE_NVDA=1` (from a folder with its own `package.json`, `{"type":"module"}`). **First look for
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
- `nvda-tokens.mjs`: the token list. A dry run needs `npm i playwright-core@1.66.1` beside the copy. NVDA's virtual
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
- My "changes requested" blocks merging until I approve (ruleset, stale reviews aren't dismissed), so clear mine early.
- Read a thread again, all of the new part, before posting **and before merging**, as its own command: look at what it
  says before the next one. Chaining the read to the merge is how I missed ines on #104.
- Before saying "it already does X", find the line that does it (#89: only the dropdown did).

## Would reopen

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
- Dropdown for references: a target passes 200 entries in real use, or someone can't find one.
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
