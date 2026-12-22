# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of third run:
- Merged: #10, #1, #14, #12 storage, #15 validator, #16 API (mine, closed #6).
- #17 type rules (ines): I requested changes. 1 keyFromLabel invents junk, 2 stale field list removes
  fields silently (I'd add `removed: string[]`), 3 "Add it as optional" wrong for existing fields.
  Marisol reviews it too. Re-run my probes on the fix before approving.
- Next for ines: #7, #8. #8 should call createEntry / updateEntry / deleteEntry in `src/entries.ts`;
  #7 makes tokens with `issueToken` in `src/tokens.ts`.
- #9 quickstart: script example should use 127.0.0.1, not localhost (server is IPv4 only by default,
  Node 17/18 fetch doesn't fall back). README already has a short API section.

## Watch for when reviewing
- #8: forms send number / null / raw string to the validator, never "" turned into 0.
- #7: blank key box arrives as "", cursor/version come from text.
- Bytes that aren't UTF-8 get silently replaced when read as a string (marisol caught it in my API).
  Form bodies in #7/#8 need the same check.
- Test I still want: self-referencing delete (with references, after slice 1).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
