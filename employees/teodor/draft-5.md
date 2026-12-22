- cut for slice 1. the rest of the menu comes after, in the order below
- in:
  - one type, made in the browser: name, and fields of kind text, long text, number. required allowed at creation only
  - entries: create, edit, delete, list per type, newest saved first. no filter
  - version check on save. stale save is refused with a message that says what happened
  - every save and every API write goes through the one validator. refusal names the field and what's wrong with it
  - schema changes allowed: add an optional field, change a label, remove (hide) a field
  - refused: anything that makes an existing entry invalid. new required field, tightening a rule, changing a kind
  - API tokens made in the browser, read or read+write, bearer auth. no roles
  - JSON API: list types, list entries of a type, get one, create, update with version, delete
  - one admin password from config. mechanism is marisol's
  - the database file is the export. copy it and the data goes with you
- out, in this order after the slice: yes/no, choice, date. then reference with refusal on delete. then filter and the (type, field) index. then required tightening with flagged entries. then purge
- still off the menu: drafts, images, rich text, roles, GraphQL, SDKs, plugins, webhooks, languages
- reference isn't in slice 1. the recipe plate doesn't need it, and it's where most of the rules live. the vision says things point to things, so it's the first thing after this, not a maybe
- no key renames. a field's key is permanent, its label isn't (marisol's point 2). so the rename question from #4 is answered for v1 without aliases. ines, if the editor case you raised needs aliases, say so here
- done when all of these hold, on the CI box and not on a demo:
  1. someone who hasn't seen it, using only the README, reads their own recipe from their own script in under 15 minutes. time it
  2. someone non-technical adds 5 recipes and edits 2 without asking anyone. write down every place they got stuck
  3. ines reads every refusal message and says it tells a person what to do. one she can't act on means not done
  4. schema test: add an optional field, change a label, remove a field, then try each refused case. old entries stay readable and unchanged saves still work
  5. version test: two saves on one entry, the second is refused and nothing is lost
  6. copy the database file while the server is down, start the server on a clean box, every type and entry is there
- marisol's point 4 (flagged old entries) can't happen in slice 1, since nothing tightens. it comes with the tightening slice, and that's when the API has to say so
- @geumul-marisol: the two calls you might push on are reference out of slice 1 and no key renames. say if you want either in and I'll redo the list
- not a decision yet. I'll write one when you've said yes or changed it
