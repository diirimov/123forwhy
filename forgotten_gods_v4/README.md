# FORGOTTEN GODS v4: "BRONZE BELLS" (15-second hook preview)

This is a new original dance track for the FORGOTTEN RELIGIONS film, sent as a preview for approval.

- It shares no code, instruments, patterns or melodies with V1–V3 or Dancing Plague.
- The engine in `source/eng.py` was written from scratch.

## Files

| File | Format |
|---|---|
| `FORGOTTEN_GODS_V4_PREVIEW.wav` | 48 kHz / 24-bit, 15.00 s, −10.5 LUFS, −1.0 dBTP |
| `FORGOTTEN_GODS_V4_PREVIEW.mp3` | 320 kbps, made from the WAV |

## The idea

| Element | Choice |
|---|---|
| Genre | dark "bronze bell house": four-on-the-floor dance groove with a phonk-style tuned-bell lead |
| Tempo | 128 BPM, light swing (53 %) |
| Key | F# harmonic minor; loop i–VI–VII–V (F#m D E C#) |
| Lead | tuned bronze temple bells: FM bite, bronze partials, choked for crisp rhythm. Bronze bells and cymbals belonged to the Cybele processions |
| Answer | the aulos, a double-reed pipe. The Phrygian aulos was the instrument of Cybele's cult |
| Bass | a gliding, distorted 808 that bounces the 3-3-2 rhythm with octave pops |
| Drums | punch kick tuned to F#, layered clap, metallic hats |
| Percussion | darbuka (doum, tek, ka) and a sistrum, a bronze rattle |

There are no voices or chanting.

### The hook (call and response)

1. **Bar 1:** the bells call on a 3-3-2 rhythm, "F# · · F# · · A · | G# · F# E# F#· · C#6".
2. **Bar 2:** the bells fall back, and the aulos answers by turning downward.
3. **Bars 3–4:** the same call returns a step higher (a sequence), and this time the aulos answer climbs to the leading tone E#.

## The 15 seconds

| Bars | Time | What happens |
|---|---|---|
| 1–4 | 0–7.5 s | **Hook, with full groove from the first frame.** At 7.0 s the beat stops for a darbuka roll. |
| 5–8 | 7.5–15 s | **Hook again, fuller.** A glass octave doubles the bells; in bar 6 the 808 answers the bells; the darbuka groove joins. |
| | 13.6 s | The tag C#6 D6 C#6 B5 G#5. |
| | 14.06 s | A unison F# "button" hit with a bronze crash. |

## Rebuild

```bash
cd source
python3 preview.py ..
```

| Script | What it holds |
|---|---|
| `eng.py` | the instruments |
| `build.py` | the event builder, mix and true-peak limiter |
| `concepts.py` | the three concepts compared before choosing this one |

### The three concepts

| Concept | Tempo | Description | Decision |
|---|---|---|---|
| A, bronze bell house | 128 BPM | the bell hook described above | **chosen** |
| B, aulos maqsum | 122 BPM | double-reed lead in hijaz over a maqsum groove | rejected: too close to the "pipe over drone" sound |
| C, bronze funk | 130 BPM | broken tamborzão kick with a repeated-note bell riff | rejected: the pulse is ambiguous for dancing |
