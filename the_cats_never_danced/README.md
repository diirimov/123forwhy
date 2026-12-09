# THE CATS NEVER DANCED — Original Soundtrack

Dark Japanese folk × electronic dance cue for the Minamata disease animation (1950s Japan).
Music only, no animation work yet.

## Deliverables (`export/`)

| File | Contents |
|---|---|
| `THE_CATS_NEVER_DANCED_FINAL.wav` | Final mix/master, 48 kHz / 24-bit stereo, **64.60 s** |
| `THE_CATS_NEVER_DANCED_beatmap.json` | Everything: tempo meta, sections, all 144 beats, 470+ sync cues (times + 60 fps frames) |
| `THE_CATS_NEVER_DANCED_beats.csv` | One row per beat: bar, beat, downbeat flag, section, time, exact and nearest 60 fps frame |
| `THE_CATS_NEVER_DANCED_sections.csv` | Section start/end in seconds and frames |
| `THE_CATS_NEVER_DANCED_cues.csv` | Hit points for animation: drops, taiko/odaiko hits, every hook note, fills, gap, cat accents |

**Master:** -9.6 LUFS integrated, -1.15 dBTP true peak (4× oversampled), ~1 dB average limiting, mono-compatible
(-0.2 LU on fold-down), mono low end below 120 Hz.

## Tempo and grid (built for 60 fps sync)

- **135.849 BPM (exactly 7200/53)**: "approximately 136", but chosen so that the grid is frame-exact.
- 1 bar = **106 frames** exactly. Every downbeat falls on an integer frame (0, 106, 212, …).
- 1 beat = 26.5 frames (beats alternate whole and half frames). 1 sixteenth = 6.625 frames = 5300 samples.
- Music starts on sample 0 (no pre-roll). First downbeat = frame 0. 36 bars = 63.6 s, then a 1 s reverb tail.
- `frame` in the CSVs = nearest frame (half frames round up); `frame_exact` = sub-frame value.

## Structure

| Section | Bars | Time (s) | Frames @60 | What happens |
|---|---|---|---|---|
| HOOK_INTRO | 1–2 | 0.00–3.53 | 0–212 | Shamisen hook from the very first sample, odaiko impact + sub boom, shime roll, koto sweep |
| ENTRANCE | 3–6 | 3.53–10.60 | 212–636 | Drop: kick, sidechained sub bass, hyoshigi/clap backbeat, taiko groove on the hook's 3-3-2 accents; bells, then koto + galloping bass |
| DEVELOPMENT | 7–14 | 10.60–24.73 | 636–1484 | Hook variation 1 (grace notes, koto counter-line with string bends) → variation 2 (tsugaru open-string pedal drive, koto harmony); taiko fill + shakuhachi rise |
| DARK_VARIATION | 15–20 | 24.73–35.33 | 1484–2120 | Modal shift to G miyako-bushi (G–A♭ is the darkest point), low shamisen riff, shakuhachi lament, half-time taiko over a straight kick, hook cell echoed by koto, two mews; E♭→D turn back home |
| INTENSIFY | 21–28 | 35.33–49.47 | 2120–2968 | Tremolo hook, koto 3-against-4 cross-rhythm, dense taiko; shamisen octaves + shakuhachi descant; wooden-clapper/shime roll build, then a 1/8-note gap |
| CLIMAX_HOOK | 29–34 | 49.47–60.07 | 2968–3604 | Strongest hook: shamisen in octaves, koto harmony, shakuhachi descant (up an octave on the last statement), taiko on every hook accent, odaiko every bar |
| RESOLUTION | 35–36 | 60.07–63.60 (+tail → 64.60) | 3604–3876 | Final odaiko, hook cell rings out, koto echo with E♭ bend, shakuhachi falls away, distant mew, koto harmonic |

Section borders sit on bar lines, within about 1.5 s of the times in the brief.

Key sync points: **DROP** 3.533 s (frame 212) · **mode shift** 24.733 s (frame 1484) · **pre-climax gap** 49.246 s (frame 2955) ·
**CLIMAX** 49.467 s (frame 2968) · **final impact** 60.067 s (frame 3604).

## Musical design

- **Scale:** D miyako-bushi (D E♭ G A B♭), the classic dark Japanese pentatonic. The dark section moves to G miyako-bushi.
- **Hook** (4 bars = call / answer / call / cadence): `D D E♭— D | A B♭ A G A`, then up to a G5 summit, ending with the
  idiomatic ♭2→1 cadence (E♭→D). The long E♭ on a weak 16th is the earworm. Its 3-3-2 accent pattern also drives the
  taiko, bass and animation hit points, so the instruments interlock rather than sitting on top of an EDM loop.
- **Harmony under the hook:** i – ♭VI–V – i – ♭II–i (D | B♭ A | D | E♭ D).
- **Melodic exploration:** `src/hook_lab.py` holds six candidate hooks scored on recall, syncopation, range, contour,
  peak and cadence. The hybrid **F** was chosen. Other candidates were reused rather than discarded: the tsugaru riff
  (dark section ostinato), the minyō song line (shakuhachi descant) and the open-string pedal (development variation 2).
- **Cat accents:** three short, pitched, formant-shaped "mews" tuned to the scale, answering the shakuhachi in the dark
  section plus one distant one at the end. They are kept quiet and wet. No screams, grinding or random horror effects.

## Instruments (all synthesized from scratch, `src/instruments.py`)

- **Shamisen:** Karplus-Strong string with Lagrange fractional delay, in-loop *sawari* buzz, bachi strike on the skin, body resonances. Played monophonically (each note damps the last).
- **Koto:** longer-sustaining string with tsume (pick) click and *oshide* pitch bends.
- **Shakuhachi:** additive tone with breath noise, meri→kari pitch scoops, delayed vibrato, *muraiki* breath attacks.
- **Taiko:** modal membrane synthesis: odaiko, nagadō (chū-daiko, two tunings), shime-daiko, plus kachi (rim) clicks.
- **Hyoshigi** (wooden clappers) as the backbeat, layered with a clap. **Suzu** bell rattle, hats.
- **Bass:** sub sine + saturated, filter-enveloped saw/square, sidechained to the kick. Tight sine-sweep kick.

Mixing (`src/render.py`): stems calibrated to target levels, track compression and peak control, kick-synced sidechain,
convolution room and hall (synthetic stereo IRs), dotted-8th ping-pong delay, parallel drum compression, gain automation,
mono low end, master EQ, glue compression, saturation, true-peak limiter with loudness targeting.

## Re-render

```bash
pip install numpy scipy numba soundfile pyloudnorm
cd the_cats_never_danced/src && python3 render.py     # ~25 s, deterministic (seeded)
python3 hook_lab.py                                   # hook candidate scores
```
