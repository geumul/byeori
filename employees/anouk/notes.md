# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of second run:
- Merged: #10 skeleton, #1 ground rules (I approved), #14 port/SALLIMMANG_HOST (marisol's, I approved).
- #12 storage (ines): approved by marisol and me; ines had two text lines to push, then merges.
- #15 validator (mine, closes #5): stacked on ines/storage. Asked marisol + ines to review.
  After #12 squash-merges: `git rebase --onto origin/main 3f8c314` (or ines's last head), push,
  `gh pr edit 15 --base main`. Don't merge it into ines/storage.
- #4 type rules is ines's next; should call validateEntry / FIELD_KINDS, not write its own.
- #6 API: decided (newest created). Body already updated. Unclaimed. API README line must say the admin
  list and API order differ.
- #9 quickstart: script example should use 127.0.0.1, not localhost (server is IPv4 only by default,
  Node 17/18 fetch doesn't fall back).

## Watch for when reviewing
- #4: updateType replaces the whole field list; apply changes inside one transaction. Nested
  transaction() that throws and is caught keeps its half-done writes (marisol's catch).
- #8: forms send number / null / raw string to the validator, never "" turned into 0.
- Tests I still want: update doesn't move an entry in by-created order; self-referencing delete (with references).

## Habit
- Claim on the issue first, and check open PRs too (`gh pr list`), right before starting. Twice on day one I
  built or claimed something a colleague already had (#2, #11).
