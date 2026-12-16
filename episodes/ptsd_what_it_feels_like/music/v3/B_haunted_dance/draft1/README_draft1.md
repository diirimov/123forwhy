# PTSD V3 — direction B: THE HAUNTED DANCE (18.0 s prototype)

**File:** `../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav`, 18.000 s, 48 kHz / 24-bit stereo, TPDF-dithered.
**Cues:** `PTSD_MUSIC_V3_B_CUES.json`. **Candidates and verdicts:** `CANDIDATES.md` (sketches in `sketches/`).

## Concept
This is a heartbeat you can dance to. Over a club kick and an off-beat bass, a button accordion (bayan) sings an
Eastern-European lament in **Ukrainian Dorian**. The raised 4th (C♯ in G minor) and the Hijaz augmented second
(E♭–F♯ over D) make it bittersweet and slightly wrong, like a nostalgic memory with something off inside it.
At the moment the music would breathe, **the heartbeat skips**: a one-beat stop where only the accordion trembles,
then the full band returns with the hook's answer, higher and louder.

## Facts
| | |
|---|---|
| Tempo / metre | **126 BPM**, 4/4, 16th swing 0.54; bar = 1.905 s |
| Key | **G Ukrainian Dorian** (G A B♭ C♯ D E F); dominant bar in **D Hijaz** (D E♭ F♯ G A B♭ C) |
| Harmony (4-bar loop) | Gm · Gm · E♭ · D(♭9) |
| Hook start | sample 0 (E♭5 grace into D5 on the first kick) |

## The hook (16ths; `g=` grace, `m` mordent, `v` vibrato or swell, `s` bellows shake)
**Hook A (statement, bars 1–4).** Bayan plus cimbalom in unison.
```
D5:3 g=Eb5 | C#5:1 | D5:2 | Bb4:2 | A4:4 v | r:2 | G4:1 | A4:1        (Gm)   the sigh
Bb4:3 m    | A4:1  | C#5:2 | D5:6 vs | r:4                              (Gm)   the climb through the aug. 2nd
Eb5:3 g=F5 | D5:1  | C5:2 | Bb4:2 | C5:4 v | r:2 | Bb4:1 | C5:1        (Eb)
Eb5:3 m    | D5:1  | C5:2 | Bb4:2 | A4:6 vs | r:2                       (D)    -> STOP on beat 4
```
The violin answers in the gap after bar 2: G5 (sliding up from D5), F5, D5.

**Hook B (the answer, climax bars 5–8).** Same rhythm, higher, on bayan + violin + cimbalom, with the bayan also an octave lower.
```
G5:3 g=A5 | F5:1 | G5:2 | D5:2 | Bb4:4 v | r:2 | A4:1 | Bb4:1          (Gm)
C#5:3 m   | D5:1 | E5:2 | G5:6 vs | r:4                                 (Gm)   peak: C#-D-E-G, Ukrainian 6th
G5:3      | F5:1 | Eb5:2 | D5:2 | Eb5:4 v | r:2 | D5:1 | Eb5:1          (Eb)
F#5:3 g=G5| Eb5:1 | D5:2 | C5:2 | D5:6 vs | r:2                         (D)    the aug. 2nd F#->Eb falling
```
**Tag (bar 9).** The head of hook A returns: D5 C♯5 D5 B♭4, then **G4 on the final hit**.

## Bassline (between the kicks: short 8ths on the "&")
`G1 G1 D2 G1 | G1 G1 D2 G1 | Eb2 Eb2 Bb1 Eb2 | D2 D2 A1 D2` uses a pedal note with one answering note. It has no
octave leaps and is sidechained 12 dB to the kick. In the climax it adds a short "a" push (the 16th before the
next bar).

## Groove (per bar, 16th positions 0–15)
| Instrument | Pattern |
|---|---|
| Kick (synth, 46 Hz tail) | 0 4 8 12 |
| Clap (VCSL claps + tight synth layer) | 4 12 |
| Tambourine (VCSL) | every "&" (2 6 10 14), ghost on 15 |
| Shaker (synth, band-limited ≤ 9.5 kHz) | all 16ths, accents on "&" and "a" |
| Darbuka (VCSL) | tek 3 7 11 14 15, ka 5 9 13, doum 10 |
| Climax adds | tapan (VCSL concert bass drum) on 0, 7, 15; frame drum on 7 and 15; cimbalom off-beat chords on every "&" |
| Stop | bar 4, beat 4: every drum and the bass cut out; a darbuka tumble (32nds) leads into the climax downbeat |

## Instruments
| Layer | Source |
|---|---|
| Bayan (lead, lead-low, chord bed) | **new additive free-reed model** (`source/inst.py: bayan`). Two 8' reeds 7 cents apart, with the beating limited to the partials below 1.5 kHz (the "memory" shimmer without top-end buzz); a 16' reed at 0.3; cassotto formants at 1.05 and 2.5 kHz; brightness that follows bellows pressure; bellows swell, bellows shake (16th tremolo) and diminuendo; crisp grace notes and mordents |
| Violin | Tetanus bowed-fiddle model (additive + body IR) with slides; rosin noise reduced for grit |
| Cimbalom | Karplus-Strong 4-string courses, felt hammers, body IR, tremolo on held notes |
| Bass | PolyBLEP saw + sine sub (from Tetanus), darker filter |
| Kick | long sub-bloom design (from Tetanus), 46 Hz tail |
| Percussion | VCSL (CC0): Darbuka 1/2/3, Frame Drum (large), Bass Drum 1 (tapan), Tambourine 1, Claps |
| FX | hall + room (synthetic IRs), a dotted-8th ping-pong echo on the bayan that darkens with each repeat (the "memory" echo in the rests), and reverb ducked by the kick |

No VCSL accordion, violin or cimbalom exists, so those three are synthesised. There are no voices, no war SFX and
no drones.

## Structure
| Time | Bars | Section |
|---|---|---|
| 0.000 | 1–4 | **Statement.** Hook A with the full groove from the first kick, a soft bayan chord bed and the violin answer |
| 7.143 | 4, beat 4 | **Stop (the skipped heartbeat).** Only the bayan's trembling A4 and a darbuka pickup |
| 7.619 | 5–8 | **Climax.** Hook B with the full band, tapan, frame drum, cimbalom off-beat chords and the bass "a" push. The cimbalom recalls hook A's head in the gap of bar 6 |
| 15.238 | 9 | **Tag.** Hook A's head |
| 16.190 | 9, beat 3 | **Final hit** (kick, tapan, frame drum, clap, G1 bass, G-minor cimbalom chord), then the bayan closes its bellows. The tail rings naturally, and only the last 0.25 s is faded |

## Measurements (final file)
| | Value |
|---|---|
| Integrated loudness | **−13.0 LUFS** (pyloudnorm and ffmpeg ebur128), LRA 2.1 LU |
| True peak | **−1.35 dBTP** (4× oversampled); ffmpeg reports −1.4 dBFS |
| Limiter / glue | limiter at most 1.0 dB gain reduction (p99 0.35 dB); glue compressor 0.5 dB |
| Short-term (3 s) | statement −13.5…−14.2 → climax −12.0…−12.9 LUFS (energy rises) |
| Grit (`grit_check.py`) | **median −25.4 dB, worst −20.8 dB** (in the clean group). The bayan was the culprit at first (−12.7 dB solo), because beating reeds in the upper partials read as grit; it was fixed by limiting the detuned reed to partials below 1.5 kHz |
| Kick bloom (<70 Hz to −12 dB) | kick alone 329 ms; in the mix 154 ms (statement) and 126 ms (climax), against 105–244 ms for the benchmarks |
| Bounce (sub band, "&" vs beat) | **+5.9 dB** (statement) / **+8.0 dB** (climax); benchmarks +9…10 |
| Bass octave jumps per bar | 0 |
| Octave balance 2k/4k/8k | −13.0/−19.7/−27.0 dB (climax). Tetanus drop: −10.5/−18.4/−26.1, so not brighter |
| Stereo side/mid | −12.5…−13.2 dB; mono below 120 Hz |
| Lead pitch vs score (pYIN on stems) | bayan, violin, low bayan and cimbalom each have a median within −3 cents (p90 at most 7 cents for bayan and violin) |
| Clicks / NaN | none in the mix (HF second-difference scan); no NaN. The render is deterministic (identical md5 on re-render) |

## Rebuild
```bash
cd source
python3 render.py sketch 1|2|3          # candidate sketches -> ../sketches/
python3 render.py proto [--stems]       # -> ../../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav (+ stems in ../sketches/stems)
python3 render.py proto --stems && python3 qa.py && python3 pitchcheck.py     # QA (qa/pitch need the stems)
python3 /home/user/123forwhy/engine/audio/grit_check.py ../../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav
```
Files: `dsp.py` (Tetanus DSP, unchanged copy), `inst.py`, `score.py` (candidates, melody notation),
`proto.py` (the 18 s arrangement), `render.py` (mix and master), `analyse.py` (the study's analyser),
`sk_analyse.py`, `qa.py` and `pitchcheck.py`. The stems were deleted after QA to keep the folder small (110 MB of
float WAVs); `--stems` regenerates them.

## Honest self-critique
- **I could not listen.** Everything above is designed and measured, not heard. The biggest unknown is whether the
  additive bayan sounds like a real accordion or like an organ or harmonium. It has the right ingredients (reed
  spectrum, chamber formants, two-reed beating, bellows dynamics, ornaments), but a synthesised free reed can
  still sound "electronic". If it does, the next step is the VCSL harmonica (also a free reed) as an attack layer.
- The bounce in the statement (+5.9 dB) is below the benchmarks (+9). Part of the cause is that E♭2 (78 Hz) falls
  just above the analyser's 70 Hz sub band. The climax reaches +8.
- At 126 BPM it is calmer than the house 128–140 range. That suits "haunting" and keeps it apart from A at 136, but
  if it feels slow it can go to 128 without rewriting anything.
- The legato bayan line plus the chord bed and echo fill much of the melodic space in the statement (mid "space"
  0.04, against 0.06–0.11 for Tetanus). If it feels crowded, drop the bayan chord bed first.
- The darbuka and tambourine are real samples, but the darbuka has only 2 velocity layers and round-robins, so a
  repeated "tek" can sound mechanical. Its velocities are humanised by ±6 %.
