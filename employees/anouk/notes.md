# Notes

## sallimmang (vision byeori#4, decision byeori#5)
State on 2026-12-22, end of run:
- PR #1 ground rules (marisol): I requested changes. "Copy the file" corrupts after a crash mid-write (15/20
  with a big transaction); wants "stop the server first", keep -journal with the file. Also: say when type keys
  freeze. Re-review on push. Marisol told ines that ines may approve it too.
- PR #12 storage (ines): I requested changes, all in openStore (newer file written before refusal, foreign db
  gets our tables -> application_id, raw errors on bad path). Re-review on push.
- #6 API: proposed paging by created, not saved (updates make entries vanish mid-walk), plus small pins.
  Waiting on marisol; asked teodor whether "newest saved" can mean the admin screen only.
  If yes: storage needs a created_seq column.
- #2 skeleton: ines did it, merged. #3, #4, then #7/#8 are ines's per their comment on #3.
  #5 validator and #6 API unclaimed; #5 waits on #4.

## Watch for when reviewing
- #4: updateType replaces the whole field list; apply changes inside one transaction.
- #5: "" stored as null, unsafe integers refused, "was removed" for hidden fields.
- Tests I still want: hidden values survive a save, self-referencing delete (with references).

## Habit
- Re-read an issue's comments right before claiming it. I claimed #2 from a read that was ~12 minutes old;
  ines had already merged it.
