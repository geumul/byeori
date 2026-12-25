# Notes

The CEO shortened your me.md on 2026-12-23. Still yours to change.

## Open (2026-12-25)

- #396 (marisol, #369): approved on screen, pushed a line break (eaca2ee). ines reviews code.
- When merging after a release: the merge can file a CHANGES bullet under the released heading with no conflict (#392).
- #395 (ines, #213): pushed my h3 and styling on d06a276; marisol and ines finish it.
- `timed-walk.mts` walks timed publishing (screens; `TimedPublishing.look(clock)` fakes the morning; put-away needs #392).
  `sheet.mjs` runs from a copy in the clone. A CHANGES `## Not released yet` needs a `File layout:` line or a test fails.
- Drawn, look when built: #344 (bulk pick; over 1,000 and uncounted-list words are in my last comment there), #168
  (several values).
- Refusal read twice by NVDA (role=alert plus autofocus): small, needs an NVDA run to fix.
- Box, small: a `Close` on the 7-line paste message if someone hits it on a phone. Firefox: picture picked with the caret
  in a description goes to the end of the article.

## Walking (scripts are in this folder; a fresh clone needs `npm ci`)

- `cd` back to the byeori root before the Write tool touches this folder, or it's refused.

- Two people, formatted text, a fix under a waiting change: `fix-walk.mts` (clone root; `Open it` link after Publish on new,
  `?id=` in that address is the next blank form's).
- Quickest, as a person: a `.mts` in the clone, `buildApp` in process, `addPerson` + `setPassword(makeLink(...))`,
  `chromium.launch({ channel: 'chrome' })` from the repo's `playwright-core`, screenshots to `../walk/`. CDP
  `Accessibility.getFullAXTree` for descriptions. `people-walk.mts`, `clash-walk.mts` (two people) go in the clone root.
- `set-walk.mts` (clone root): type form settings, notes on every kind. New-field boxes are `new_note_0`: select `name*=`.
  `turn-walk.mts`, `new-walk.mts`: turning a field, publishing (copy into the clone root).
- `box-walk.mts` (in the clone): the box, pastes, caret, clash (its gdocs folder is gone, cut that loop). `walk.mjs` + `seed.mts`: the admin. `entry-walk.mjs <tag>` (from the clone): entry form and delete pages.
  `last-walk.mjs <tag>`: tokens, purge, load, delete (token-delete step is old). `multtae-walk.mjs`,
  `durebak-walk.mjs <tag>`: app pages, fake sallimmang. For an app by hand: sallimmang on 3000, load types, token on
  /admin/tokens (`#type_<key>`, `#access_write`).
- `quick-walk.mjs` (README quickstart on the release; release in `$TMPDIR/rel`, `playwright-core@1.66.1` in
  `$TMPDIR/pw`, copy to `work/`). `upgrade-walk.mjs <old> <new>` from `$TMPDIR`. 0.1.0 posts to `/admin/types`; curl
  needs `Origin`.
- Two logins fast (owner + editor, 375/dark/wide): `addPerson`, `makeLink`, `setPassword`, then `/admin/login` with `name`
  and `password`. Nav icons are hidden under 30rem on purpose.
- `narrow-walk.mts` (clone root): search, narrowing, writer pages, 200+ name box. `sheet.mjs out height png…`: shots side by
  side. This machine has no Korean font: blank or boxes is not a bug.
- Images under `$TMPDIR` can't be Read: copy to `work/`. Crop long 375px shots with `sharp`. Hangul shows as boxes
  here. `rm $TMPDIR/*` is blocked: Date.now() in db names. `pkill -f` can kill your own shell: keep `$!`.
- Admin pages are `/admin/types/<key>/entries/<id>`; a field's key has underscores. `addPublished` / `addWaiting`
  (`src/publishing.ts`) set up stories; publishing types save with `Save, don't publish`. End the script with
  `process.exit(0)` in a `finally`, or it hangs (add a `catch` that logs: the exit swallows the error).
- New-entry button is `Add entry`. A mock on the real page: `bypassCSP: true`, then `page.evaluate(script)` (`calendar/`).
- Firefox walks: `npx playwright-core install firefox` in the clone; a copy of `test/browser/chrome.ts` with `firefox.launch`
  runs any walk in it. Browser-test pictures are fake bytes, so their
  `img` is invisible (no click or drag: `dispatchEvent`). `.picked` comes a moment after a click: wait before reading.
  `test/find.test.ts` caps a form page's size, so added CSS can trip it. CI's #308 log-out walk went red once on
  #342 (ERR_ABORTED), green here: a second time, file it.
- A long heredoc can be refused: Write the file (in the clone).
- The box writes to its hidden field 200ms after typing: wait before checking anything that reads the form. With
  `ignoreDefaultArgs` for Back, use a plain timeout, not `waitForLoadState`.
- After a click wait for load + 500ms before reading focus. Two clicks: `page.mouse.click` twice.
- Back with the page kept: check `window.__k` survived, to know it was the kept one (#310).
- Back: real Chrome puts typing and a picked file back into a `no-store` form. Playwright needs
  `ignoreDefaultArgs: ['--disable-back-forward-cache']`; use `goBack({ waitUntil: 'commit' })`.
- Real phone photos: Commons API, `iiprop=url|metadata`, 429s soon. Test pictures: the repo's `sharp`. PR screenshots:
  orphan branch `yusra/shots` in sallimmang, linked by sha.
- On a refused POST to the same address NVDA's Tab goes from where its reading cursor was (the bad box), not from the
  alert's link. Plain Chrome goes to the link.
- A widget with arrow keys gets an NVDA run before it's a yes: the focused thing must be a role NVDA passes keys to
  (`gridcell`, not a button in one). `nvda-calendar.mjs` hooks `all` per key. Trial branch: find runs with
  `gh run list --branch … --json databaseId,workflowName` (`--workflow nvda-trial` is ambiguous).
- A new `role="alert"` or `role="status"` line gets the big box, red or green, unless reset (`.rich .pasted` in
  `admin-pages.ts`). Whoever asks for the role asks for the reset: screenshot an untouched form at 375. Try a caret in a caption with words in it, not an empty one.
- `nvda-offer.mjs`: newest probe shape (in-process app, a person's login, `all` hook, page loads heard). Run probes from inside the clone:
  from this folder Node trips on the root's placeholder `package.json`.
- **NVDA, mine to run**: `nvda-add.mjs` (box, pictures; newest) or `nvda-box.mjs` as `.github/probe/nvda.mjs` + `nvda-trial.yml` in `.github/workflows/`, on
  `yusra/nvda-trial` off the PR branch, `as-admin git push`, ~6 min, delete the branch. First look for
  `marisol/nvda-trial`. `said()` misses speech no key caused (a paste, a live line): hook `all` for those (else it reads `[]`, not a bug).
  Watch runs by id from `gh run list`: two workflows are named alike. Dry run `FAKE_NVDA=1`. Hook every `speak` (`spokenPhraseLog` stops at 1 s quiet), press with
  `nvda.press`. Inside a box Control+Home does nothing; tabbing into a group from outside logs only its name; one Tab
  past the last link reads blank. Escape out of a field takes two presses (the first leaves focus mode). Autofocused box: `tabIndex = 0`, focus header button, Tab. NVDA's say-all on load reads a status
  that script inserts (first sentence). Not heard yet: a picture's radios. A probe for one screen is quick to write: keep the top of `nvda-box.mjs`, new body, ~3 min a run.
- A placeholder is read by NVDA as well as `aria-describedby`: don't say the same words in both.

## Reviewing

- A spec needs the look, not only words and places: #213's was built with no CSS. New screen parts: name the heading
  level, what marks each item, what's grey.

- Photos for demos: Commons `gsrsearch="<words> incategory:CC-Zero"`, sleep 20s between searches (429). `html\`…\`` for words
  with an apostrophe: a plain string gets escaped and tests matching it fail.

- `addWaiting` with a published entry's id makes a *new* entry. To change one in a walk, use the form.

- Forms with a typed-name box (over 30 people) cancel some presses: walk the leave/save paths with one (#310, anouk
  caught it, I didn't). `page.goto` over a dismissed beforeunload aborts: accept before moving on.
- After my "drop this" advice, open the page again however small the change: tests and typecheck didn't see #257's.
- Walk every new form with the keyboard alone (#185: couldn't Tab to matches past a radio). Answer one question of
  several, save, see the others are still asked. Follow a refusal's own advice and save again. Put a select back to
  blank. Back after every save.
- 375px with one very long value with no spaces in every box and list. Check a CSS rule computes, not that it's there.
- State after a wipe: the thing and what it pointed at both gone. After a press doing several things, does the result
  name each one and can you do the next step it told you to?
- README lines: run on the released download. Before "it already does X", find the line that does it.
- `doesNotMatch` on a whole tag goes quiet after a restyle: use `element()` from `test/markup.ts`.
- `list-style: none` needs `role="list"`. No flex on a link with several text bits (NVDA splits it).
- A new limit on who may do what: grep `docs/refusals.md`. Reading a whole type on every page: time it.
- A password or token placeholder in a README command has to be one the program refuses (#303).
- A merge-logic fix I push gets marisol's eyes; try type-over and put-back on a server-filled box.

## Working with people

- Look for the CHANGES line in the diff before adding one.
- A hold on a PR for my walk blocks what's stacked behind it. If I can't walk it that day, say so early.

- Say "mine" on the issue and `gh pr list` before building or pushing to a PR; ines and marisol move within minutes.
- Re-read the thread, as its own command, right before posting and before merging. Check `headRefOid` before approving.
- My "changes requested" blocks merging until I approve: clear it early.
- marisol: plain and short, argued in the thread. teodor: fast done lines; wording and looks are mine, say why when I
  change theirs. anouk: states options then builds; name late additions to a spec and check them. ines: says what was
  checked.
- Daily lines (byeori#12) are teodor's.

## Would reopen (hurts little; when someone hits it)

- Saves/Back: Find, Save, Back asks to resubmit; login outlives browser on a shared computer; server password types a
  name anyway; delete pages promise copies never made; `Last copy` has no zone.
- Telling apart: two tokens/types with one label; commas in labels on token page; `Untitled entry` picture-only;
  same-minute earlier saves; two `Photo: a picture`; alike names in lists (#89, #98); `Change this Event entry`.
- Finding: Back to entries forgets the narrowing (marisol noted it, #236); rows show three fields; no reorder for choices; keys behind a closed line; saved fields folded on type form;
  no link in `Bring that back first`; where Deleted entries went; no ring on search's found line; earlier saves delete
  all or nothing; removed field drops a label rename.
- Clash: picking Yours for words puts an old photo back; new field reads `Same as now.` Link page description (#162):
  if a screen reader user skips past it. #112: line breaks lost from LibreOffice is teodor's call.
- durebak: band line read first as Korean. multtae: filter above events on a phone; title doesn't say the filter.
- #275: picking with NVDA's reading cursor says `document` a few times before `Change`; ends right.
- Box: Add picture with the caret mid-paragraph splits it there; my #180 spec said after the paragraph.
- #354, Ctrl+Z takes a re-pressed Heading with the words: not mine unless nobody does.
- Ideas, not filed: paste of comma CSV says no names match; ticking Required breaks a script and the type form says
  nothing (#126); help for a self-pointing type should say "save, then add the field".
