# THE MAGICIAN'S DANCE, soundtrack V2: the second half rewritten

Order of 2026-12-27: `../../BRIEF_MUSIC_V2.md`. Two complete songs, 60.000 s, 132 BPM, 48 kHz, 24 bit, stereo, with the narrator:

| File (episode folder) | Idea |
|---|---|
| `LAFAYETTE_V2A_ORIGINAL_GROOVE_EXTENDED.wav` | the approved arrangement carried through, layer by layer |
| `LAFAYETTE_V2B_STRONGER_SECOND_DROP.wav` | a fill into 33.18 s, then a jumping bass, more hands, tambourine and open hats; the hook never leaves |

Here: the same two without the narrator, and `cues/*_BEATMAP.json` (every note, kick, clap and accent, for the animation).

**Locked:** 0 to 25.89 s are the samples of `LAFAYETTE_V2_FULL_60S.wav`; the change happens in 10 ms just before the bar line at 25.909 s, which lies after the 25 s the user locked. The old song, the approved opening and the film are untouched.

## What was wrong with the first full song
`source/diag.py` compares the notes sounding in the melody range with bars 0-3 (the hook): 0.8 to 1.0 up to 25 s, then 0.1 to 0.3 to the end. Every section had a new idea, the last chorus stood a semitone higher, and the last beat had no kick.

## Form of the second half
| Bars | Time | A | B |
|---|---|---|---|
| 12-15 | 25.91 | the hook; short brass answers, trumpet and saxophone together; more accents in the bass | the same, trumpet and saxophone double the piano; the last beat is a fill with the four notes that open the song |
| 16-19 | 33.18 | second drop: hook in unison of piano, trumpet and saxophone | the same with octave bass in every gap between the kicks |
| 20-22 | 40.45 | the approved second phrase, brass asks, piano answers | the hook with changed roles: brass asks, piano answers |
| 23 | 45.91 | three blows of the approved bar 7: 45.91, 46.28, 46.59 | same |
| 24-27 | 47.73 | payoff: hook with everything; blow at 49.09, cymbal at 51.36, two bells at 52.27 and 52.50, at 53.18 the saxophone repeats the trumpet's words (his double) | same, stronger bass |
| 28-30 | 55.00 | the hook once more; the last bar has three beats, its fourth beat is the first beat of the song | same |

One key from the first note to the last, a kick on every beat, no stop, no fade, no piano alone.

## Rebuild
`python3 source/render_rev.py a` (or `b`), about 4.5 minutes and 7 GB of memory each: never both at once. It uses the engine in `../full/source` without changing it. Checks: `diag.py` (hook, loudness), `loopcheck.py` (seam, pulse, true peak), `sync.py` (moments of the film), `clash.py a|b` (dissonances), `balance.py DIR a|b` (parts, needs `--tmp DIR`).
