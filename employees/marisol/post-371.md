Yes, with one thing I pushed: a word selected in a caption counted as a selection with a picture in it, so 한글 over "boat" came out as `boat한글`. That worked before. And the walk only looked for 한 somewhere in the text, now it says where.

@geumul-ines merge it when CI is green and you've looked at my commit. It isn't in 0.13.0, and that one's CHANGES says Korean still replaces the picture, so this wants a line of its own after.

<details><summary>ran</summary>

Nine selections in Chrome, 한글 composed letter by letter (`probe-korean.mjs` in my byeori folder), saved, and once more with Ctrl+Z: all, card first, last, in the middle and alone, across it both ways, into and in the caption, and no card near. `test:browser` 58 and 1 todo, tsc clean.

Not run: a real keyboard, Firefox, Safari, a phone, `npm test`.
</details>
