# THE DANCING DEAD: three 15-second music previews

Phase 1, music only (`../../BRIEF_MUSIC.md`). **Waiting for the user's selection.** No full track and no animation exists.

| File (48 kHz, 24-bit stereo, 15.000 s) | BPM | Key | The idea |
|---|---|---|---|
| `DANCING_DEAD_V1_FORBIDDEN_DANCE.wav` | 134 | F sharp minor | a marimba tune that ends every line on a two-note sigh; a talking drum says the sigh back; then the men sing it |
| `DANCING_DEAD_V2_THE_DEAD_ARE_DANCING.wav` | 132 | A major / A minor | the playground taunt every child knows, with its last note wrong; the band agrees with the wrong note |
| `DANCING_DEAD_V3_LAST_CELEBRATION.wav` | 136 | C minor, flat 2nd, tritone | a riff that never stops while the floor under it sinks and one note climbs |

Same mix engine, master and loudness (-12.5 LUFS) for all three, so they compare fairly.

## What was studied first
Kuru V2/V3, Tetanus, Dancing Plague (scores and instrument code read, masters measured), plus the two hooks approved this week:
Jumping Frenchmen V2 and Burning Men V3. **"Demon Face Syndrome" is not in this repository** on any branch or in any file name,
so it could not be studied. What the strong tracks share, and what was taken over as principle (no melody was):
- a kick on every beat with a long tuned tail, and a bass that lives *between* the kicks (2 to 3.5 dB under them, 40-250 Hz);
- one short tune between C5 and C6 with empty space around it, one held note per bar and one "wrong" note;
- something that answers the tune at the end of the bar;
- an off-beat layer that never skips, under syncopated hand drums that lean a few milliseconds back;
- a clean 250-500 Hz region and nothing harsh above 3 kHz.

## V1, The Forbidden Dance
```
F#m  F# . C# . . E . F# . . D  . C# . . .     C#7  G# . E# . . F# . G# . . D' . C#' . . .
F#m  (first line again, on the title)          D    F# . D  . . E  . F# . . B  . A   . . .
```
| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | tune, bouncing root, hands; bar 2 leaps a tritone into the high sigh; last beat: only the talking drum |
| 3-4 | 3.58 | **title**: full bass riff, claps, shekere, men humming |
| 5 | 7.16 | flute and high thumb piano join, wood clave, mbira |
| 6 | 8.96 | the tune trips over itself, its head returns every seven 16ths |
| 7-8 | 10.75 | men sing the tune two octaves down, over a major chord; then the marimba rolls it |
| 9 | 14.33 | final hit; the talking drum has the last word |

## V2, The Dead Are Dancing
```
A  | E . . C# . . F# . E . C~ . EH! . EH! .  | F7        everybody expects C sharp; they sing C
D  | A . . F# . . B  . A . F~ . EH! . EH! .  | Bb7
bass  A A . C# E | F F . E Eb | D D . F# A | Bb Bb . A G#       up the stairs, tiptoe down, never on a kick
```
| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | taunt, bass, claps, snaps; last beat of bar 2: the band freezes, only the crowd goes on |
| 3-4 | 3.64 | **title**: skank guitar, slit log, congas, and a bowed-metal line creeping by semitones far behind |
| 5 | 7.27 | thirds, thigh slaps, clave |
| 6 | 9.09 | the band leaves the last note out and **the crowd sings the wrong one** (10.23) |
| 7-8 | 10.91 | stuck: the same notes every three beats on a four-beat floor that keeps moving |
| 9 | 14.55 | final hit on the wrong note |

## V3, The Last Celebration
```
C C . Db C . Gb . | F F . Eb F . Db . || C C . Db C . Gb . | F Eb . Db Eb . C .        rhythm xx.xx.x.
```
| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | riff, stamping feet, a two-note bass |
| 3-4 | 3.53 | **title**: rolling bass, second drummer, snare, big drum; the floor falls to A flat |
| 5-6 | 7.06 | a slow iron melody falling by semitones |
| 7 | 10.59 | every drummer stops but one, who starts to roll; the riff's long note climbs Gb, G, Ab |
| 8 | 12.35 | stop-time, three great steps: A, Bb, B |
| 9 | 14.12 | the door shuts on C |

## How they were chosen
Seven hooks were written (`HOOKS` in each score; `DD_HOOK1/2/3=a|b|c` swaps the tune in, the companion parts are written for the chosen one). An independent reviewer read the scores twice,
without hearing them. What that changed: V2's first hook had the outline of a fast-food jingle and was replaced; V3's riff opened with the
four scale steps of a famous rock riff and got its flat second instead; V1 was re-ordered so the title lands on the line just learned;
clashing notes and kick tails off the bass note were fixed; several percussion layers were deleted.
A five-note search (intervals and rhythm) over 185 melodic lines stored in the repository, plus Kuru and Tetanus, finds nothing shared.
**V2's contour is public playground material on purpose**; the rhythm, the wrong note and the harmony are ours.

## Measurements (`qa_report.txt`, same meters for all)
| | Loudness | Low end between vs on kicks | Tune clarity | Mud (lower is cleaner) | Harsh 3-8 k | Beat strength 1 / 2 / 4 beats |
|---|---|---|---|---|---|---|
| Kuru V3, 0:07 | -12.7 | -2.1 | 15.0 | 2.7 | -21.8 | .82 / .77 / .77 |
| Tetanus, 0:39 | -11.8 | -3.4 | 11.7 | 1.4 | -20.5 | .60 / .71 / .66 |
| Jumping Frenchmen V2 | -12.5 | -2.3 | 11.7 | 2.5 | -19.0 | .48 / .53 / .60 |
| **V1** | -12.5 | -2.7 | 15.6 | 2.5 | -20.0 | .53 / .81 / .75 |
| **V2** | -12.5 | -3.2 | 11.9 | 3.3 | -19.1 | .70 / .68 / .73 |
| **V3** | -12.5 | -2.2 | 11.6 | 3.2 | -17.8 | .47 / .79 / .74 |

Exactly 720000 frames; sound from the first millisecond; true peak -2.35 dBTP, under 0 dBFS after 128 kbit AAC; every lead note within 35
cents of the score; stems sum to the pre-master below -120 dB; the last quarter is the loudest in each. A transcription network (Spotify basic-pitch) that hears only the finished
mix finds 98 / 100 / 97 % of the written tune.

**Weak spots, plainly.** Nobody has listened: the machine that made these files cannot hear, so the ear test is the user's.
V3 is the brightest of the three and its beat is felt in twos rather than ones. V1 carries the strongest cross-rhythm
(a simple beat tracker can mistake it for a dotted pulse). The men are real recordings of one singer turned into several.

## Files
- `cues/*_BEATS.json`: beats, kicks, sections, chords, `moves` (sighs, stamps, wrong notes, freezes), every lead / bass / voice / drum-answer note. `*_SAMPLES.json`: recordings used.
- `midi/*.mid`: every played event, one track per instrument. `stems/*/*.flac`: all layers, `fx_*` returns, `premaster`.
- `source/`: `dd_v1.py` `dd_v2.py` `dd_v3.py` (scores and mixes), `dd_inst.py` (instruments), `dd_play.py` (grid, micro-timing), `dd_samp.py` (samples), `dd_master.py`, `gains_*.json`, `dd_qa.py`, `dd_clash.py`. The rest are unchanged copies of the shared engine.
- `../samples/`: every recording needed, trimmed and lossless. No download is necessary.

```bash
cd source; python3 render_dd.py 1 2 3 --stems --out ..      # same bytes every time
```
Needs `numpy scipy soundfile pyloudnorm numba mido` (QA also `librosa onnxruntime`).
