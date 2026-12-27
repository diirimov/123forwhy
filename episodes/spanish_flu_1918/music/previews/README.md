# THE SPANISH FLU: three music previews (2026-12-27)

| | V1 DEADLY SWING | V2 THE BLUE DEATH | V3 LAST DANCE OF 1918 |
|---|---|---|---|
| File (15.000 s, 48 kHz / 24 bit stereo) | `SPANISH_FLU_V1_DEADLY_SWING.wav` | `SPANISH_FLU_V2_BLUE_DEATH.wav` | `SPANISH_FLU_V3_LAST_DANCE_1918.wav` |
| Tempo, drop | 136 BPM, sixteenths swung (.60), 3.971 s | 134 BPM, straight, 4.030 s | 138 BPM, straight, 3.913 s |
| Key | C minor, Cm / A flat 7 / G7 | B flat minor with the blue note E natural | the tune in C major, the floor in A minor (A G F E) |
| What makes it move | tune and bass both jump in a sixteenth before the beat | the bass pulls 3 + 3 + 2 against four straight kicks | oom-pah turned inside out: kick on the beat, bass in the holes, a cakewalk tune on top |
| Tune | trumpet call that climbs in pushes to a shaken high C; the answer knocks twice and swings down | F, E, F: rocks on the blue note and circles without an end; climbs a fourth in bar 3; the violins open the octave above in the second phrase | short LONG short, down, down: walks down the stairs on an old upright |
| Who answers | low brass, clarinet in the second phrase | low strings, then the high piano | clarinet, then sliding trombone, then the piano with its own step gone dark |

- `music_only/`: the same without the narrator. `continuous/`: the pieces go on for 12 bars after the drop (about 25 s); each preview is the first 15.000 s of that file, sample for sample: no ending, no last hit, no fade. `cues/`: beats, kicks and word times.
- Opening: an upbeat and two bars. The narrator (Kokoro bm_george, speed 1.14, 3.71 s) ends 34 ms before the drop; the music never stops under him.
- No voices of any kind besides the narrator.

## The tunes (16 steps per bar, a dash holds)
```
V1  C - C Eb- - F# G - - B C^- - - -        | Ab- - Ab Gb- - F - - - D F - D B          (bar 4: ... F - - D F - - Ab G)
V2  F - - E - - F - Db- - Bb C - Db-        | F - - E - - Db- Bb- - [low strings: F F Ab A Bb]
    Bb- - A - - Bb- Gb- - Eb F - Gb-        | A - - Gb- - F - Eb- - C A - C -
V3  E G - E C - A - D F - D - B G -         | C E - C A - - - [clarinet: E G# B D C - B -]
```

## Measured (the machine that made this cannot hear)
| | V1 | V2 | V3 | guide |
|---|---|---|---|---|
| Loudness of the drop / of the opening with the narrator / of the music alone in the opening (LUFS) | -10.8 / -11.6 / -18.1 | -10.6 / -11.6 / -18.2 | -10.6 / -11.7 / -18.2 | JIAO QI V1 (approved) -10.8 / -11.5 / -17.3 |
| True peak; peak after AAC 128k (dBFS) | -2.4; -1.8 | -2.3; -0.4 | -2.3; -0.9 | below 0 |
| Written tune found in the finished mix by a transcription network | 47 of 47 | 37 of 37 | 46 of 46 | |
| Tune against the band, 350 to 4500 Hz (dB) | +4.8 | +4.9 | +3.5 | |
| Drop over opening on a phone speaker, music only (dB) | +8.7 | +8.6 | +8.1 | JIAO QI +8.5 to +9.1 |
| Listener model (MusicCoCa), dance words minus "background / video game / midi" words, 9.5 s after the drop | -0.3 | +3.2 | +0.3 | Kuru -0.7, Tetanus -11.4, Deadly Smile -1.8, Factory Girls A +2.4, JIAO QI V1 +4.7 |
| A speech recogniser writes down the line | word for word | word for word | word for word; with added street noise it hears "through" for "blue" | |

- The listener model is a direction finder, not proof: it rates Tetanus low although the user loves it.
- "Grit" of V1 reads -17.4 dB (house guide about -21): it is the edge of fast trumpet notes. One clean trumpet alone reads the same.

## What was tried and changed
- A second agent read the first scores. Changed because of it: V1's answer bar only mirrored the call and leaned towards the Pink Panther theme; V3's second cell leaned towards "Hello! Ma Baby"; V2's low strings quoted V1's tune; V2 and V3 shared bass steps with V1; about eight semitone clashes. The corrected scores were checked with `clash.py`, not read a second time. Resemblance was judged from memory, not against a database.
- Heard wrong by a sound classifier and replaced: a muted trumpet (mouth organ), low brass as the first sound (air horn), three detuned pianos (mandolin), long high clarinet notes (car horn), a bowed layer under the staccato strings (synthesizer), layered noise claps (they dragged all three grooves down).
- V2's strings play the tune an octave lower in the first phrase: at the higher octave alone they were heard as "video game".

## Rebuild
`cd source && python3 render.py` (about 90 s, bit-identical, needs only `../samples` and `../narration`; `--tmp DIR` for drafts, `FLU_BARS=7` for speed). `flu.py` instruments and desk; `v1_swing.py`, `v2_blue.py`, `v3_rag.py` the scores. Checks: `check.py`, `clash.py`, `hear.py`, `tune_heard.py`, `ears.py`, `ablate.py`, `phone.py`, `words_heard.py`, `check_music_preview.py`.
New notes for the full song need the libraries named in `samples/README.md` (set `FLU_PACK` to an empty folder, then `render.py --pack`).
