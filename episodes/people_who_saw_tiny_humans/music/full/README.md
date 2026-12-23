# ONE CLAP TOO MANY: the full soundtrack

`THE_PEOPLE_WHO_SAW_TINY_HUMANS.wav` · 48 kHz, 24-bit stereo · 65.800 s · 34 bars · 124 BPM · F sharp minor · -12.5 LUFS · true peak -2.70 dBTP · loops without a seam. **Locked.**
No voice of any kind is in this file: the narration lives only in the film mix (`../../film/audio/film_mix.wav`).

Bars 1-8 are the approved demo A: `source/song_full.py` calls `song_a_approved.py` unchanged with the demo's own fader positions (`source/faders.json`).
Checked against the approved file: correlation 0.9999, the difference lies 36 dB below the music.

| Bars | Seconds | Part | What is new, and what it is made of |
|---|---|---|---|
| 1-8 | 0.00-15.48 | the approved demo | tune, freeze, clapping game |
| 9-12 | 15.48-23.23 | THEY MULTIPLY | the cell in canon: the tiny ones answer before the big one has finished |
| 13-16 | 23.23-30.97 | CLOSER | low strings, heartbeat, call and whispered answer; a string gallop; slam at 30.00; four taps in the silence |
| 17-20 | 30.97-38.71 | EVERYBODY | the theme with the whole band and a high counter-melody |
| 21-23 | 38.71-44.52 | THE MIRROR | the cell upside down; clapping game; stop |
| 24-27 | 44.52-52.26 | THE NAME | the same notes at half speed, electric piano; then four climbing notes as four blows |
| 28-31 | 52.26-60.00 | THEY DO NOT LEAVE | the theme a semitone higher; then only hands |
| 32-34 | 60.00-65.80 | THE ROOM IS EMPTY | slam, silence, one clap; the tune alone, nearly kind; final hit on the wrong note; the tiny ones have the last word |

## Rebuild
```bash
cd source && python3 render.py full        # needs numpy scipy numba soundfile pyloudnorm; recordings are in ../samples (CC0)
python3 qa_full.py                         # length, loudness, tuning, low end, seam, mono, comparison with the approved demo
```
`cues/THE_PEOPLE_WHO_SAW_TINY_HUMANS_BEATS.json` holds every beat, cue and note; the film reads it through `film/tools/make_beats.py`.
