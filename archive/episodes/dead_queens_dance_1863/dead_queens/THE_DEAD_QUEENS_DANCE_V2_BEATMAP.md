# THE DEAD QUEEN'S DANCE (V2: the cursed ballroom): beat & accent map

**133 BPM**, E minor (Phrygian F, D# leading tone); climax bars 26-32 in F minor, 4/4. Beat = 0.451128 s, bar = 1.804511 s, 36 bars = **64.962 s** (seamless loop). Master -14.0 LUFS integrated, -1.6 dBTP.

Beat *i* is at *i* × 60/133 s (first downbeat 0.000 s). Every beat is in `_beats.csv` and the JSON, with every kick and every lead-melody note.

## Sections

| Section | Bars | Start (s) | End (s) | What happens |
|---|---|---|---|---|
| hook | 1-2 | 0.000 | 3.609 | The hook's question on recorder + fiddle, low church bell, drone, lute |
| groove | 3-4 | 3.609 | 7.218 | Groove under the narration: kick, riq offbeats, bounce bass, lute; build in bar 4 |
| drop_1 | 5-11 | 7.218 | 19.850 | DROP 1: full hook (recorder + fiddle), bounce bass, claps; reply; turnaround |
| waltz | 12-18 | 19.850 | 32.481 | The dead queen's waltz: shawm melody, recorder echoes, bells, organ, woodblocks 3-3-2 |
| drop_2 | 19-25 | 32.481 | 45.113 | DROP 2: hook with harmony, shawm octave below, gliding growl bass; run up into F minor |
| climax | 26-32 | 45.113 | 57.744 | CLIMAX in F minor: the whole kingdom dances; octaves, stomps, claps, bells every bar |
| final | 33-36 | 57.744 | 64.962 | Back to E minor: hook, the climbing variant and the last cadence; loops to bar 1 |

## Accents (strength 2-3)

| Time (s) | Frame @60 | Kind | Accent |
|---|---|---|---|
| 0.000 | 0 | bell | low bell under the first note |
| 0.000 | 0 | melody | HOOK call |
| 1.804 | 108 | melody | hook: open question |
| 3.158 | 189 | answer | fiddles answer the hook (B-A-F#-D#) |
| 3.609 | 217 | groove | groove starts under the narration |
| 6.316 | 379 | build | tabor roll + riser into the drop |
| 6.767 | 406 | answer | fiddles answer the hook (B-A-F#-D#) |
| 7.218 | 433 | bell | DROP 1 bell |
| 7.218 | 433 | drop | DROP 1 |
| 7.218 | 433 | melody | hook call |
| 10.376 | 623 | answer | fiddles answer the hook (B-A-F#-D#) |
| 12.632 | 758 | melody | hook closes on E |
| 13.985 | 839 | bell | hook lands on E |
| 14.436 | 866 | melody | reply |
| 17.594 | 1056 | fill | tom fill |
| 18.045 | 1083 | bell | turnaround bell |
| 18.045 | 1083 | turn | turnaround: hook head echo |
| 19.850 | 1191 | bell | deep bell |
| 19.850 | 1191 | section | the dead queen's waltz begins (shawm) |
| 23.459 | 1408 | bell | deep bell |
| 27.068 | 1624 | bell | deep bell |
| 31.128 | 1868 | build | build into drop 2 |
| 32.030 | 1922 | answer | fiddles answer the hook (B-A-F#-D#) |
| 32.481 | 1949 | bell | DROP 2 bell |
| 32.481 | 1949 | drop | DROP 2 |
| 32.481 | 1949 | melody | hook + harmony |
| 35.639 | 2138 | answer | fiddles answer the hook (B-A-F#-D#) |
| 39.248 | 2355 | bell | hook lands on E |
| 39.699 | 2382 | melody | reply with harmony |
| 43.308 | 2598 | melody | run up into F minor |
| 44.211 | 2653 | build | run + roll into the F-minor climax |
| 45.113 | 2707 | bell | bell every bar |
| 45.113 | 2707 | drop | CLIMAX: key lifts to F minor |
| 45.113 | 2707 | melody | hook in F minor |
| 46.917 | 2815 | bell | bell every bar |
| 48.271 | 2896 | answer | fiddles answer the hook (B-A-F#-D#) |
| 48.722 | 2923 | bell | bell every bar |
| 50.526 | 3032 | bell | bell every bar |
| 52.331 | 3140 | bell | bell every bar |
| 52.331 | 3140 | melody | reply |
| 54.135 | 3248 | bell | bell every bar |
| 55.940 | 3356 | bell | bell every bar |
| 55.940 | 3356 | melody | twist Fm -> B7, home to E |
| 56.842 | 3411 | twist | B7: the floor tilts back to E minor |
| 57.744 | 3465 | bell | FINAL: back home in E minor |
| 57.744 | 3465 | drop | FINAL: hook back in E minor |
| 60.902 | 3654 | answer | fiddles answer the hook (B-A-F#-D#) |
| 61.353 | 3681 | melody | the climbing variant |
| 63.158 | 3789 | hit | stop-time hit |
| 63.158 | 3789 | melody | last cadence |
| 63.501 | 3810 | hit | stop-time hit |
| 63.609 | 3817 | hit | stop-time hit |
| 63.835 | 3830 | hit | stop-time hit |
| 64.060 | 3844 | hit | stop-time hit |
| 64.286 | 3857 | hit | stop-time hit |
| 64.511 | 3871 | bell | final E: bell (loop point follows) |
| 64.511 | 3871 | hit | final E |
| 64.962 | 3898 | loop | loop point = bar 1 downbeat |

## Stems

Post-fader with their reverbs, through the master's EQ, at the master's gain, before its compressor and limiter, with one common trim (0.0 dB). Summed, they rebuild the master.

- `DQD2_01_kick.wav`: kick (peak -8.51 dBFS)
- `DQD2_02_drums.wav`: clap, tabor, tom, cym (peak -12.68 dBFS)
- `DQD2_03_percussion.wav`: riq, shaker, frame, wood (peak -14.84 dBFS)
- `DQD2_04_crowd.wav`: stomp, crowdclap (peak -17.41 dBFS)
- `DQD2_05_bass.wav`: bass, sub (peak -11.87 dBFS)
- `DQD2_06_lute.wav`: lute, chop (peak -20.26 dBFS)
- `DQD2_07_strings.wav`: strings, fiddle, fiddle2, drone (peak -13.73 dBFS)
- `DQD2_08_lead_recorder.wav`: recorder, flute (peak -12.03 dBFS)
- `DQD2_09_shawm.wav`: shawm (peak -18.08 dBFS)
- `DQD2_10_bells_organ.wav`: bell, organ (peak -20.41 dBFS)
- `DQD2_11_fx.wav`: fx, boom (peak -17.69 dBFS)
