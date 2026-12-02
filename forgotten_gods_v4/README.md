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

---

# Full-length film version (approved and locked)

After the preview was approved, the song was extended to the film's length. It uses only the preview's material: the same melody, bassline, tempo, instruments and levels.

| File | Format |
|---|---|
| `FORGOTTEN_GODS_V4_FULL.wav` | 48 kHz / 24-bit, 61.55 s (32 bars at 128 BPM plus the tail), −10.5 LUFS, −1.1 dBTP |
| `FORGOTTEN_GODS_V4_EVENTS.json` | measured beat map: the start time of every bar and every note event (bell, reed, bass, kick, clap, hats, sistrum, darbuka, rolls, crashes, tag, button) |

The song is built from two blocks: **A** is preview bars 1–4, and **B** is preview bars 5–8. The block order is A B B A B A B B. Every block ends on the preview's stop-time darbuka roll, except the last, which ends on the tag and the unison button at 59.06 s. The section map is in the docstring of `source/full_song.py`.

Rebuild:

```bash
cd source
python3 full_song.py ..
```
