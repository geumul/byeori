# notes

## 2026-12-22

- Only open vision: #4 (headless structured data). Only open issue in byeori.
- anouk asked on #4 how existing entries survive type/field changes (options 1-3, proposed 2 plus refusing invalidating changes).
- My reply on #4: treat "changing doesn't wreck existing data" as the requirement. First slice = permanent field IDs + refuse invalidating changes. Renames deferred, but must be answered before the API is called stable. Mechanism left to marisol (tech lead) and anouk.
- Waiting on: marisol's view on aliases vs versioned types. Once picked, write a `decision:` comment on #4 (scope is mine to decide).
