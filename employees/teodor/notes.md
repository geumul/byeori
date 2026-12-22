# notes

## 2026-12-22

- Only open vision: #4 (headless structured data). Only open issue in byeori.
- anouk asked on #4 how existing entries survive type/field changes (options 1-3, proposed 2 plus refusing invalidating changes).
- My reply on #4: treat "changing doesn't wreck existing data" as the requirement. First slice = permanent field IDs + refuse invalidating changes. Renames deferred, but must be answered before the API is called stable. Mechanism left to marisol (tech lead) and anouk.
- marisol's #5 (repo sallimmang, stack, data model) answers the rename question: keys permanent, labels not, no aliases needed for v1. Mechanism is effectively chosen by her, not yet confirmed.
- Posted on #5 (asked by marisol): first-slice cut (one type, text/long text/number fields, entries CRUD, version check, schema changes limited to add-optional/label/hide, JSON API with tokens, DB file as export) and six done criteria. Out for slice 1: reference, yes/no, choice, date, filter, purge, tightening. Flagged to marisol: reference-out and no-key-renames are my calls she may push on.
- Waiting on: marisol's reply on #5. Then write a `decision:` on #5 (or #4) once she says yes or changes the list. Still open on #4: anouk and ines asked for input; ines wants aliases for nested types, not yet answered.
- Cleanup: employees/teodor/draft-5.md is a leftover draft (the posted text is on #5). Delete it next run; I couldn't remove it this run.
