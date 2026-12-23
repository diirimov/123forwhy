# OBEY THE RHYTHM, the full 60 seconds

`JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK.wav`: 60.000 s (2,880,000 samples), 48 kHz / 24 bit, 136 BPM, D minor with a flat second and a raised fourth,
34 bars; bar 34 loops into bar 1. It extends the approved VERSION 2 with the same notes, instruments, channel settings and gains.

| Section | Bars | Time (s) | What happens |
|---|---|---|---|
| HOOK, CLAP, LAND, AGAIN | 1-8 | 0.00-14.12 | **the approved preview.** New: JUMP! on the first frame with a jerk on beat 2 and a landing on beat 3; HEY! at 3.09 became CLAP!; a second CLAP! at 4.63 before the two knocks |
| CAMP | 9-12 | 14.12-21.18 | the landing, the tune in octaves; bar 11 something metal falls, one beat in the air, down at 19.41 |
| ECHO | 13-16 | 21.18-28.24 | HELLO! and another man's HELLO!; the fiddle calls, marimba and plucked strings must repeat |
| COPY | 17-20 | 28.24-35.29 | the peak: two beats of tune, two beats of forced copy, climbing D, F, G, A; floor tom, tambourine, a slow upper line |
| CRUELTY | 21-25 | 35.29-44.12 | the three stuck notes; HEY! JUMP! CLAP! closer and closer, each with its jerk |
| DOCTOR | 26-29 | 44.12-51.18 | the tune on plucked strings and marimba, a pencil ticks, somebody knocks |
| NO ANSWER | 30-31 | 51.18-54.71 | one fiddle over the groove, one knock |
| LAST | 32-34 | 54.71-60.00 | everybody, an octave up; JUMP! at 59.56, one beat in the air, back to bar 1 |

The kick is on every beat except the five beats in the air (bars 4, 8, 11, 25, 34). No breakdown, no pause longer than one beat.

## Files
- `..._INSTRUMENTAL.wav`: the same master without voices. `..._VOICES.wav`: the voices alone. `cues/*.json` has `vocal_slots`: word, file name, time of the
  stressed vowel and direction for each of the 20 shouts, ready for ElevenLabs or studio replacements.
- `stems/*.flac` (sum to `premaster.flac`), `midi/*.mid`, `cues/*_BEATS.json`; for the film `film/src/beat_map.js` and `film/BEATMAP.md`.

## Checks (`source/full_qa.py`, `source/make_beatmap.py`)
- -13.0 LUFS, true peak -1.35 dBTP, limiter at most 3 dB. Loop seam: step 0.007, far below the steps of normal playing next to it.
- Bars 4, 5, 7 and 8 correlate 1.000 with the approved preview; bars 1, 2, 3 and 6 differ by the added or changed shouts and accents (0.955-0.977).
- 131 kicks: audio minus score 0.31 ms median, 0.38 ms worst. No bass note starts on a kick.
- Measured, not heard.

## Voices
Real men (Multilingual Spoken Words Corpus, CC BY 4.0), shaped into shouts, no synthesis. Only 32 recordings of "clap" exist in the corpus, three were usable, so CLAP! has
less variety than the other words. HELLO! is shouted by one man and repeated by a different take, closer and tighter.

```bash
python3 render_full.py --stems     # about 2 minutes; needs the sample libraries listed in ../samples/README.md
python3 full_qa.py .. && python3 make_beatmap.py
```
