# THE DEVIL'S VIOLIN, the whole song (60.000 s, 134 BPM, G minor)

- `JACK_THE_RIPPER_FULL_THE_DEVILS_VIOLIN.wav`: 48 kHz / 24 bit, about -12.1 LUFS. Bars 1-7 (0-12.5 s) are the approved V1 itself: the same performance with the same faders (sample-identical through bar 6, 0.9998 in bar 7). From bar 8 on everything is new or changed.
- `JACK_THE_RIPPER_OPENING_15S_EXCERPT.wav`: the first 15.000 s of that file, simply cut (`/CLAUDE.md`, permanent rule).
- `NOTATION.txt`: every written part; `..._BEATS.json`: every beat, note and cue with its time.

**What was removed from V1**: the "last hit" chord at 14.33 s, the ring-out after it, the 60 ms fade, and the holes in bar 8 where chops and violas had stopped. The bar that contains 15.000 s is now an ordinary bar at full energy.

| Bars | Time | Section |
|---|---|---|
| 1-8 | 0.00 | the approved opening |
| 9-12 | 14.33 | FEAR: the violin calls, cellos and trombones answer |
| 13-19 | 21.49 | THE WATCH: the tune's tritone as tick and tock; the empty square; the tune is back at 28.66 |
| 20-24 | 34.03 | THE WITNESS: one beat of tape backwards, a tango accent, a question that rises and an answer that falls |
| 25 | 42.99 | half a bar, the run up |
| 26-29 | 43.88 | THE FIFTH: the tune in sixteenths over a sinking bass |
| 30-34 | 51.05 | THE QUESTION: everything; the last beat runs back into bar 1, there is no ending |

Checks: level per bar within 1.7 dB from bar 5 to bar 34, the finale is the loudest section, no silence and no pause after the one-beat stop of the approved opening (6.72 s). An independent reader went through the score; all twelve points were changed (one bar had opened like a well-known musical number, two chords clashed). Measurements and score reading, not a listening test.

Rebuild: `cd source && python3 render.py` (about a minute; needs the sample libraries named in `../hooks/samples/README.md`), then `python3 qa_full.py`, `python3 notation.py`, `python3 /tools/check_music_preview.py` as described in `/CLAUDE.md`.
