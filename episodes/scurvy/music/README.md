# SCURVY: three complete soundtracks

Each file is exactly 60.000 s, 48 kHz, 24-bit stereo, -12.5 LUFS (the same loudness, so that none wins by being louder), instrumental, no voices, no narration, no fade. Each is a closed loop: the last beat runs into the first.

| File | BPM, key | The tune | The bass | What makes it its own |
|---|---|---|---|---|
| `SCURVY_V1_MEDIEVAL_RAVE.wav` | 136, B dorian, straight | lute: a galloping fall and a jump that lands a 16th early on a bright G sharp | wooden "donk" on every offbeat | pumped saw chords, Renaissance-organ stabs, an acid line; in bars 17-20 the tune loses its notes one by one, like teeth |
| `SCURVY_V2_ROTTEN_KINGDOM.wav` | 140, F with flat second and tritone | bagpipes and hurdy-gurdy: two knocks and a wound that opens wider each time; two bells answer | growling, rolling 16ths | five bells lead a section; the build-up is the riff opening a semitone every half bar; the second drop turns the groove to 3 + 3 + 2 |
| `SCURVY_V3_THE_WINTER_CURSE.wav` | 134, G sharp minor, swung | keyed fiddle: a limping tune whose fourth line "freezes" on one wrong note | hypnotic one-bar loop, bass tagelharpa plucked on top | the same tune in five rhythms: limp, sliding dotted 8ths, reel, round, and with the recorder's call on top |

## What happens when (seconds)
| | V1 | V2 | V3 |
|---|---|---|---|
| 0.00 | beat, bass, lute; hook from 0.88 | riff and bells at once | beat, bass, a run down; hook from 0.90 |
| lean band | until 4.41 | until 4.29 | until 4.48 |
| **drop** | **4.41** | **4.29** | **4.48** |
| second idea | 18.53 bagpipes | 18.00 five bells | 18.81 the tune slides across the kicks |
| third idea | 32.65 teeth and acid line | 24.86 riff a fourth higher, 31.71 procession tune | 24.18 recorder's call |
| build | 39.71 | 38.57 the wound opens, 45.00 one beat of silence with two bells | 38.51 reel |
| **second drop** | **46.76** | **45.43** | **45.67** round |
| last turn | 53.82 brass and strings below | 52.29 | 54.63 recorder on top |

There is a kick on every beat of all three songs except one single beat in V1 (3.97) and two in V2 (3.86, 45.00) and V3 (4.03, 23.73).
`cues/*_BEATS.json` holds every beat, kick, note and cue with its time; `NOTATION.txt` every written part.

## The 15-second rule
`preview_15s_excerpts/` holds the first 15.000 s of each song, cut from the finished file: identical sample for sample, no fade, no ending (`source/check_music_preview.py`).

## The opening line
The channel's narrator needs until 3.91 s (Kokoro bm_george, speed 1.05), so the full band enters 0.4 to 0.6 s after his last word. With the music 4.5 dB down while he speaks, a speech recogniser understands the line word for word over all three (`source/voicetest.py`).

## Measured
| | V1 | V2 | V3 | Kuru V3 / Tetanus / Dancing Plague |
|---|---|---|---|---|
| Listener model, "makes you dance" minus "background music", four places in the song | +1.8 +1.0 +1.4 +3.7 | +3.5 +1.8 +2.8 +3.2 | +5.5 +2.3 +3.1 +7.3 | -5.5 / -11.9 / -5.8 (best approved December track -0.2) |
| Tune found in the finished mix by a transcription network | 100 % | 95 % | 92 % | |
| One-beat pulse | .84 | .88 | .78 | .81 / .68 / .71 |
| Low end between the kicks vs on them, dB | -3.1 | -2.9 | -4.5 | -2.2 / -2.9 / -1.4 |
| 3-8 kHz vs whole, dB (higher = sharper) | -20.2 | -20.6 | -18.3 | -22.3 / -21.0 / -21.7 |
| Grit, dB (house limit about -21) | -23.3 | -24.2 | -22.4 | -24.8 / -23.0 / -28.5 |
| Loss on a phone speaker / in mono, LU | 4.4 / 0.2 | 4.6 / 0.2 | 4.6 / 0.2 | 6.4 / 2.9 / 8.3 phone |
| True peak: WAV / after 128k AAC, dB | -2.2 / -0.6 | -2.3 / -1.0 | -2.4 / -1.4 | |
| Longest run of notes shared, with rhythm, by any tune: earlier episodes / 13,224 folk and medieval melodies | 5 / 8 | 4 / 5 | 6 / 9 (the reel) | |

**Plainly:** nobody has listened to these files. The machine that made them cannot hear. The listener model also helped to set the faders, so its marks flatter these three. The ear test is the user's.

An independent reviewer read the scores twice. Resemblances to pop and film music were checked from memory only.

## Sound sources
Real recordings, all free for commercial use without a credit line: FreePats Spanish classical guitar (strung here as a lute), Karoryfer Cowsynth (a replica of medieval bagpipes), Squidpipes (reed pipes), Horse Pulse (bass tagelharpa), bigcat cello, VCSL (psaltery, recorders, folk harp,
harpsichords, Renaissance organ, strumstick, rope-tension drum, frame drums, sleigh bells, tambourine, darbuka), VSCO 2 CE (violins, violas, cellos, trombone), Virtuosity Drums, FreePats world percussion, body percussion.
Synthesised in `source/`: kick body, basses, bells, acid line, saw chords, FM plucks. V2's growl: Surge XT, stored in `parts/`.
There is no free recording of a real hurdy-gurdy, lute or nyckelharpa: the gurdy is bowed cello and violin with a synthetic buzzing bridge, the keyed fiddle is violins with bowed psaltery, the dulcimer is strumstick, harpsichord and harp together.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py v1 v2 v3        # bit-identical; needs only ../samples and ../parts, about 45 s per song
```
`song_v1.py` `song_v2.py` `song_v3.py` are the scores and mixes, `scurvy.py` the players of this episode, the rest is the house band (from SYPHILIS: THE GREAT IMITATOR).
Checks (they need `render.py v1 v2 v3 --stems --tmp`): `check.py` clashes and balance, `hum.py` is the tune audible, `ears.py` listener model, `ablate.py` fader by fader, `qa.py` levels, `hear.py` does an instrument sound like itself, `voicetest.py` the narrator.
