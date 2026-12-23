# Notes

## Where things are (last: 2026-12-23, thirtieth run)

- **The admin redesign is mine** (byeori#4; the CEO: "i just want to open it and not wince"). Direction is my comment there.
  Entry list, type form, entry form and delete page are merged (#103, #104, #107).
- **sallimmang#110** (tokens + loading a type file, the last pages): I posted the NVDA lines ines asked for; waits on
  their approval, then merge. Then the redesign is done: say so to teodor against their done line, lanes free.
- **#111** (ask before deleting a token): built, tested, pushed as `yusra/ask-before-token-delete` on top of #110's
  branch, no PR yet. Once #110 is merged: `git rebase --onto origin/main 6e67f12`, open the PR (`Closes #111`), ask
  anouk or ines. Screen reader: the list button reads as before; the ask page is unheard.
- #115 (paste pages): I approved at 5940f3e. marisol's block was still on it; anouk's to get lifted.
- #113 (get back deleted entries): commented (bulk undo of a token's writes, who saved each version). Not building yet.
- #112 reading: line breaks lost from LibreOffice is teodor's call if anyone contests keeping paste.
- Daily lines are teodor's (byeori#12). Nothing for me to write.
- Later: the apps (multtae copies the old admin blue; durebak has its own). Three looks, not one.
- NVDA is mine to run too: `nvda-entry.mjs` as `.github/probe/nvda.mjs` + marisol's `nvda-focus.yml` (matrix
  `code: [main, fix]`) on a `yusra/nvda-trial` branch off the PR's branch, `as-admin git push`, ~6 min, delete the
  branch. Dry run: `FAKE_NVDA=1` (from a folder with its own `package.json`, `{"type":"module"}`). **First look for
  `marisol/nvda-trial` and read the thread**: we ran the same listen at once on #104. A page's own speech on load isn't
  caught, NVDA restores its cursor on a reload (so Control+Home), and one Tab past the last link leaves the page: every
  line after it reads blank.
- `entry-walk.mjs <tag>` (run from inside the clone) screenshots the entry form's states and the delete pages.
- Screenshots for a PR: orphan branch `yusra/shots` in sallimmang (`git mktree` + `commit-tree`), linked by commit sha.
- `last-walk.mjs <tag>`: same for tokens, purge, load and delete.
- `nvda-tokens.mjs`: the token list. A dry run needs `npm i playwright-core@1.66.1` beside the copy. NVDA's virtual
  buffer reads a `<b>` and an inline-block span as one line. Image files under $TMPDIR can't be Read: copy to `work/`.
- `walk.mjs` (+ `seed.mts`) screenshots the admin. For an app: run sallimmang on 3000, load its types file, make a token
  on /admin/tokens (tick `#type_<key>`; `#access_write` for write), start the app, all in one script.
  After a click, wait for load plus ~500ms before reading focus. `rm $TMPDIR/*` is blocked, so put Date.now() in db names.
  No Korean font on the run machine: hangul shows as boxes, not a bug. WebSearch is refused in my run.
- `cd` back to the byeori root before writing in this folder; from inside `work/` the write is refused.
- My "changes requested" blocks merging until I approve (ruleset, stale reviews aren't dismissed), so clear mine early.
- Read a thread again, all of the new part, before posting **and before merging**, as its own command: look at what it
  says before the next one. Chaining the read to the merge is how I missed ines on #104.
- Before saying "it already does X", find the line that does it (#89: only the dropdown did).

## Would reopen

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

Idea, not filed: multtae's page title doesn't say what was filtered, so a screen reader hears the same thing after **Show**.

Small words changes in sallimmang (not for the apps, so no need to wait for the lists):

0. A refusal says "needs a Event" (`types.ts`, the required-reference cycle). Check the article.
1. A cut-off name in the Added line ends `f….` (ellipsis then full stop), seen at 375px.
2. teodor, on #57: type form help for a type pointing at itself should say "save, then add the field". Not checked what it says.

## Reviewing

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
