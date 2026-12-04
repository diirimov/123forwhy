# THE DEAD QUEEN'S DANCE — V2 (the cursed ballroom)

Dark medieval dance music: a dead queen rises in her royal ballroom and the whole kingdom dances against its will.
This is a new composition written from scratch. The rejected first version is kept unchanged in [`backup_v1/`](backup_v1/).

| | |
|---|---|
| File | `THE_DEAD_QUEENS_DANCE_V2.wav` — 48 kHz / 24-bit stereo |
| Length | 64.962 s = 36 bars at **133 BPM**, 4/4. The file is one seamless loop: its last sample runs into its first. |
| Key | E minor with a Phrygian F and a D# leading tone; the climax (bars 26–32) moves up to F minor |
| Loudness | -14.0 LUFS integrated, -1.6 dBTP true peak, LRA 2.9 LU |
| Stems | `stems_v2/DQD2_01_kick … DQD2_11_fx.wav` (11 files). They sum to the master before its compressor and limiter (correlation 0.9998). |
| Beat map | `THE_DEAD_QUEENS_DANCE_V2_BEATMAP.json` / `.md` / `_beats.csv`. It holds every beat (frame @30 and @60), every kick, every lead note, the accents and the sections. |
| Vocals | None, by choice. No voices, screams or laughter. |

## The hook

The lead is a real alto-recorder sample (VCSL, CC0) doubled in unison by a bowed fiddle, in the Dancing Plague manner:

```
CALL   E F E . B . E G . . F# . E . D .     (the "wrong" F is the curse: a Phrygian half step)
OPEN   E . . D C . B . D# . . .             (a question that ends on the leading tone)
FILL   (fiddles) B A F# D#                  (an instrumental answer to the call)
CLOSE  E . . D C . B . A . D# . E . . .     (the answer resolves home)
```

The melody dances on its own: dotted 3+3+2 figures, off-beat landings and a swing of 0.52 on the off-16ths.

## Form (time in seconds)

| Section | Bars | Seconds | What happens |
|---|---|---|---|
| hook | 1–2 | 0.0–3.6 | The hook begins at the first sample, with a low church bell, drone and lute |
| groove | 3–4 | 3.6–7.2 | Kick, riq on every offbeat, bouncy bass; a tabor roll and riser lead into the drop |
| drop 1 | 5–11 | 7.2–19.9 | The full hook and its reply (C6 B A E), claps, a tom fill and a turnaround |
| waltz | 12–18 | 19.9–32.5 | "The dead queen's waltz": a shawm takes the melody in 3+3+2 and the recorder echoes it; bells, organ and woodblocks |
| drop 2 | 19–25 | 32.5–45.1 | The hook in thirds, a shawm an octave below and a gliding growl bass; a run up into F minor |
| climax | 26–32 | 45.1–57.7 | F minor. The flute plays an octave up; a crowd stomps on every beat and claps; a bell every bar; rolling bass and sub |
| final | 33–36 | 57.7–65.0 | Back to E minor: the hook, a climbing variant, the last cadence and stop-time hits; it loops into bar 1 |

## What was taken from the references (not their melodies)

The Dancing Plague, Possessed Nuns and English Sweat soundtracks were studied as sources and measured. Their melodies were not reused.

- **Dancing Plague:**
  - A short singable pipe hook doubled by fiddle.
  - A modal "wrong" note.
  - A four-on-the-floor kick with a deep sub bloom.
  - Riq on every offbeat.
  - A plucked bass that echoes the hook's rhythm.
  - A warm mix: sub-heavy with lean mids.
  - Its synthesis engine is used unchanged (`source_v2/engine.py`).
- **Possessed Nuns:** the additive church bell and pipe organ.
- **English Sweat:** the shawm (double reed) model, made darker here.
- **Tonal balance:** octave-band levels were matched against Dancing Plague. The whole track sits within about 1–3 dB of it in every band from 40 Hz to 5 kHz.

## Rebuild

```
pip install numpy scipy soundfile pyloudnorm numba
export VCSL_DIR=/path/to/vcsl          # VCSL sample library (CC0), needs the alto recorder samples
cd dead_queens && python3 source_v2/render.py .
```

- `DQ2_REUSE=1` reuses the cached composition.
- `DQ2_NOSTEMS=1` skips writing the stems.
- QA scripts are in `source_v2/qa/`.
