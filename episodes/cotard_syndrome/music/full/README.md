# COTARD SYNDROME · full soundtrack: "Dead Man's Swing" (62.5 s)

The full track was built only from the chosen **Hook A** (Dark Electro Swing, `../hooks/COTARD_HOOK_A.wav`). The
film brief named Hook A as the musical base, so this is the version the film uses. **It was not played to the
user for separate approval before the animation was made.** The hook preview was approved; this full version was not.

| File | What |
|---|---|
| `COTARD_SYNDROME_FINAL.wav` | the master: 62.500 s, 48 kHz / 24-bit stereo |
| `COTARD_SYNDROME_FINAL_SCORE_EVENTS.json` | tempo, swing, sections, stops, tape stop, title hit, final hit, chords per bar, every beat, and every note/drum event per layer (`lead`, `lh`, `sax`, `bass`, `vibes`, `kick`, `clap`, `snare`, `hat`, `ohat`, `tamb`, `tom`, `cym`) |
| `stems/COTARD_SYNDROME_FINAL_STEM_*.wav` | 9 stems (BASS, CLAP, HATS, KICK, PERC, PIANO, PIANO_LH, SAX, VIBES): balanced, before the master limiter, scaled so they sum to about the master's level |
| `source/` | `song.py` (the score), `render_full.py` (render + master), `qa_full.py` (QA), and frozen copies of the Hook A engine (`render_hooks.py`, `cotard_inst.py`, `instruments.py`, `dsp.py`, `samples.py`, ...) |

## Specs (measured on the master)

- 134 BPM, swung 8ths at 63 %, C minor. 34 bars plus a final hit on bar 35 at **60.896 s** that rings to 62.5 s.
- **−14.00 LUFS integrated, −1.20 dBTP.** Grit check OK (median −25.6 dB, worst −22.2 dB at 37 s).
- No voices of any kind; every sound is an instrument. Melody, kick and bass sound from sample 0.
- **Limiter: maximum gain reduction 3.7 dB.** That is above the house target of ≤ 3 dB. It is audible only as
  a little density on the loudest hits (DISTORT, the title hit). This was not fixed.

Section loudness (LUFS): HOOK −15.13 · WRONG −13.92 · HOLLOW −14.53 · EAT −13.74 · GHOST −13.82 · NAME −14.09 ·
DISTORT −13.51 · RECOVER −15.23 · RETURN −13.37 · HIT −14.37.

## Structure (bars from 1; the story beat each section carries)

| Bars | Time (s) | Section | Music | Story |
|---|---|---|---|---|
| 1–2 | 0.000 | HOOK | the knock + the blue ♭5; sax ba-DAP under "dead"; no claps | "She was alive. But she believed she was dead." (narration) |
| 3–6 | 3.582 | WRONG | full groove: CLIMB → PEAK (♭9 over G7) → knock → STAIRCASE | the morning room drains |
| 7–10 | 10.746 | HOLLOW | the bass drops out and the piano gets an echo (a hollow chest); **STOP 17.015–17.910** | hands, the engraving, the organs leave |
| 11–14 | 17.910 | EAT | the knock moved onto F minor; the sax answers every bar | the plate |
| 15–18 | 25.075 | GHOST | full energy, tambourine | the street, the window, the crowd |
| 19–22 | 32.239 | NAME | two beats, then **STOP 33.134–34.030**; bar 20 = **TITLE HIT 34.030** (cymbal + tutti sax) | the clinic, COTARD SYNDROME |
| 23–26 | 39.403 | DISTORT | climax: the piano drifts out of tune (±11 c), toms, the staircase; **TAPE STOP 46.119–46.567** | shards, mirror corridor, portraits, dissolve |
| 27–30 | 46.567 | RECOVER | relative major (A♭maj7 – B♭ – E♭ – G7), a vibraphone joins, the piano almost in tune (±2 c) | curtain, mirror, plate, window |
| 31–34 | 53.731 | RETURN | the final hook, full groove | the embrace, the golden heart, the mirror |
| 35 | 60.896 | HIT | **C major** (a Picardy third), in tune, rings out; a 0.45 s fade at the very end | the reflection matches |

The piano's tuning follows her state of mind: an old theatre upright (3 c unison, ±6 c per key) for most of the
track, worse in the DISTORT climax, almost clean in the recovery, and in tune on the last chord.

## Rebuild

```
cd source && python3 render_full.py ..      # -> ../COTARD_SYNDROME_FINAL.wav, ../stems/, ../*_SCORE_EVENTS.json
python3 qa_full.py                          # reads ../COTARD_SYNDROME_FINAL.wav and the events JSON
```
Needs numpy, scipy, soundfile, pyloudnorm and the VCSL sample library (CC0) in `~/.cache/hms/VCSL` (or `$VCSL_DIR`);
`samples.py` measures each zone's pitch and caches the results.
