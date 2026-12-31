# THE LAST NEW YEAR ON EARTH: three 15 s music previews (2026-12-31)

Status: **waiting for the user's choice.** No animation started.

| File | BPM, key | Idea | Voice | Drop |
|---|---|---|---|---|
| `Y2K_V1_MIDNIGHT_1999.wav` | 134, D major (borrowed G minor in bar 4) | plucked hook that repeats its note and leaps up a fourth; off-beat bass; syncopated piano stabs; sleigh bells | 0.09-3.56 s | 3.582 s |
| `Y2K_V2_DANCE_BEFORE_THE_END.wav` | 135, C# minor (D natural in bar 7) | each bar: a three-note bell question, a hollow synth answer, rubber bass twice after every kick; clock in the percussion; distant crowd | 0.08-3.53 s | 3.556 s |
| `Y2K_V3_WELCOME_TO_2000.wav` | 132, G major / E minor | rising supersaw phrases doubled by grand piano; rolling bass; arpeggios; sopranos | 0.04-3.61 s | 3.636 s |

48 kHz, 24 bit, stereo, 15.000 s, a sample-exact cut of a longer piece (16 bars after the drop).
Narrator: Kokoro, **`am_onyx`** (deep American male) instead of the channel's usual `bm_george` (British), because the
brief asks for American English.

Also here: `music_only/` (no narrator), `narration/` (dry voice), `stems/` (15 s, before the master), `cues/` (beat maps,
JSON and CSV), `samples/`, `source/`. `continuous/` (about 33 s each) is rebuilt by the render and not committed.

## Measured (the machine that made these cannot hear; the ear test is the user's)

| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness / true peak | -10.6 LUFS / -1.8 dBTP | -10.6 / -1.8 | -10.6 / -1.8 |
| Music under narrator -> drop, LUFS | -17.8 -> -10.4 | -17.8 -> -10.4 | -17.8 -> -10.4 |
| Speech recogniser, plain | word for word | word for word | word for word |
| ... through a phone-speaker filter | word for word | "their" heard as "the" | word for word |
| Full-scale samples, click detector | 0, 0 | 0, 0 | 0, 0 |
| Grit median (warning above about -20.5 dB) | -23.6 | -21.1 | -21.7 |
| Mono fold-down loss | 0.3 LU | 0.2 LU | 0.6 LU |
| Listener model (MusicCoCa), "makes you dance" minus "background, game, MIDI" | -4.1 | -0.6 | -1.1 |

Listener-model scale, same window length: KURU -5.0, TETANUS -11.9, Pellagra V3 +3.9. A rough direction finder only.

Known weak spots: the classifier still hears V1 as "party" more than "club"; the narrator-to-drop jump and the feel of
the grooves have not been judged by a human ear; melodies were written fresh but not checked against a tune database.

## For the 60 s version (after approval)
Countdown and second drop: V1 bar 23 = 44.77 s, V2 bar 23 = 44.44 s, V3 bar 23 = 45.45 s.

## Rebuild
```bash
bash setup/setup_env.sh && source setup/env.sh && cd episodes/last_new_year_y2k/music/source
python3 render.py                 # or: render.py v2   (about 2 minutes for all three)
python3 check.py --asr WHISPER_DIR                   # sherpa-onnx whisper base.en
python3 narrator.py               # only to re-take the voice
python3 crowd.py SPEECH_COMMANDS_DIR                 # only to rebuild the crowd
```
`ears.py` needs tensorflow plus the YAMNet and MusicCoCa models under `~/.cache/hms/models`.
