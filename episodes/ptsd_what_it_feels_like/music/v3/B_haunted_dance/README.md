# PTSD V3 — direction B: THE HAUNTED DANCE (18.0 s prototype, Revision 2)

**File:** `../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav`, 18.000 s, 48 kHz / 24-bit stereo, TPDF dither.
**Cues:** `PTSD_MUSIC_V3_B_CUES.json`. **Candidates and verdicts:** `CANDIDATES.md`.
**Draft 1** (G minor, 126 BPM, swing 0.54, heartbeat stop) is kept unchanged in `draft1/`: the WAV, its README,
its cues and its four source files.

## Concept
A button accordion (bayan) sings a bittersweet Eastern-European lament in **D Ukrainian Dorian** over a straight
club groove. The raised 4th (G♯) makes the minor key ache, and the dominant's Hijaz augmented second (C♯–B♭) makes
it feel slightly wrong, like a memory with something broken inside it. After three bars of the lonely hook, the
whole band hits a **3+3+2 unison accent bar**: tapan, bass and the accordion chord strike together. A darbuka roll
and a bellows crescendo then throw the music into the climax.

## Revision 2: what changed and why
| Critic's request | Done |
|---|---|
| Move away from G minor and the i–♭VI–V loop | **D Ukrainian Dorian** (D E F G♯ A B C). The vamp is **Dm \| E7 \| Dm \| A7(♭9)** (i–II7–i–V♭9) |
| Replace the heartbeat stop | **3+3+2 accent bar** (bar 4): steps 0 3 6 \| 8 11, played by tapan + kick + bass A1 + bayan A7♭9 chord + cimbalom + frame drum. Then a 32nd-note darbuka roll with frame drum and tambourine climbing and a bayan chord swell into the downbeat. There is no heartbeat |
| A different feel | **130 BPM, straight 16ths (swing 0.50)** |
| B's own kick | `inst.kick_d`: a D1 (36.7 Hz) tail kept modest, a D2 (73.4 Hz) round body (decay 0.15 s), slower pitch drop, a soft knock and the **tapan's skin** (VCSL bass drum, high-passed) layered in. Sub bloom of the kick alone: 179 ms |
| Energy: thin the statement, thicken the climax | The bayan chord bed is removed from the statement. The climax adds tapan hits on 1, the "a" of 2, the "&" of 3 and the "a" of 4; louder octave-low bayan (+3 dB); violin answers in three bars; louder violin unison. Short-term (3 s) loudness: statement −13.3…−14.2, climax −12.0…−12.8 LUFS |
| The statement's bounce | Bass on every "&" (D2 / A1), sidechained 12 dB. Sub band is **+12.3 dB** on the "&" against the beat in the statement and +12.9 dB in the climax (draft 1: +5.9) |
| Bayan realism | The two reeds are now offset by a **constant 6.5 Hz** (a musette-style tremolo at every pitch), still only below 1.5 kHz to stay grit-clean. Tongued notes get a **key/pallet onset** (a short noisy click and a soft 190 Hz thump). Each phrase gets a **bellows-pressure arc** (swells, sags towards the bellows change, a small dip at the reversal, slow ±2.5 % wobble), which also drives the brightness |
| Bass click | Found by the click scan: bass notes ending in the open, inside the accent bar, were cut off. The bass release is now 12 ms with a 70 ms window, and the scan is clean |

## Facts
| | |
|---|---|
| Tempo / metre | **130 BPM**, 4/4, straight 16ths; bar = 1.846 s |
| Key | **D Ukrainian Dorian**, with a dominant A7(♭9) carrying the Hijaz colour (B♭–C♯) |
| Harmony | Dm · E7 · Dm · A7(♭9) |
| Hook start | sample 0 (B4 grace into A4 on the first kick) |

## The hook (16ths; `g=` grace, `m=X` mordent with neighbour X, `v` vibrato or swell, `s` bellows shake)
**Hook A (statement, bars 1–3).** Bayan + cimbalom unison.
```
A4:3 g=B4 | G#4:1 | A4:2 | F4:2 | E4:4 v | r:2 | D4:1 | E4:1        (Dm)  the raised-4th sigh
F4:3 m=E4 | E4:1  | G#4:2 | B4:6 vs | r:4                           (E7)  climb through the aug. 2nd F-G#
C5:3 g=D5 | B4:1  | A4:2 | G#4:2 | A4:4 v | r:2 | G#4:1 | A4:1       (Dm)
```
The violin answers after bar 2: E5 (sliding up from B4), D5, B4.
**Bar 4, the accent bar (A7♭9):** 3+3+2 + 3 hits, then the roll.

**Hook B (the answer, climax bars 5–8).** Bayan + violin + cimbalom in unison, with the bayan also an octave lower.
```
D5:3 g=E5 | C5:1 | D5:2 | A4:2 | F4:4 v | r:2 | E4:1 | F4:1          (Dm)   + violin A5/G#5/A5
G#4:3 m=A4| A4:1 | B4:2 | E5:6 vs | r:4                              (E7)   + violin G#5/F5/E5, cimbalom recalls A G# A F
F5:3      | E5:1 | D5:2 | C5:2 | B4:4 v | r:2 | C5:1 | D5:1          (Dm)   + violin D6/C6/B5
C#5:3 g=D5| Bb4:1 | A4:2 | G4:2 | A4:6 vs | r:2                      (A7b9) aug. 2nd C#->Bb falling
```
**Tag (bar 9):** A4 G♯4 A4 F4 E4 (over E7), then C♯4 (over A7). **Final hit on bar 10, beat 1 (16.615 s):** D4 with
the bellows closing, a D-minor cimbalom chord, kick, tapan, frame drum and D2 bass.

## Bassline (short 8ths on the "&", a held note with one answer, no octave leaps)
`D2 D2 A1 D2 | E2 E2 B1 E2 | D2 D2 A1 D2 | A1 on the accents` in the statement. The climax adds the "a" push.

## Groove (16th positions 0–15)
| Instrument | Pattern |
|---|---|
| Kick (B's D-tuned kick) | 0 4 8 12 |
| Clap (VCSL + synth layer) | 4 12 |
| Tambourine | 2 6 10 14 (+15 ghost) |
| Shaker | all 16ths, accents on "&" and "a" |
| Darbuka | tek 3 7 11 14 15, ka 5 9 13, doum 10 |
| Climax adds | tapan 0 7 10 15, frame drum 7 15, cimbalom off-beat chords 2 6 10 14, bass "a" push on 15 |
| Accent bar | unison hits 0 3 6 8 11, then a darbuka roll from step 12 (32nds, crescendo) with frame drum, tambourine and a bayan swell |

## Structure
| Time | Bar | Section |
|---|---|---|
| 0.000 | 1–3 | Statement: hook A with the full groove; lonely and thin (no chord bed) |
| 5.538 | 4 | **3+3+2 accent bar** (A7♭9), darbuka roll and bellows crescendo |
| 7.385 | 5–8 | Climax: hook B with the full band, tapan, violin answers and the octave-low bayan |
| 14.769 | 9 | Tag: hook A's head, E7 → A7 |
| 16.615 | 10 | Final hit (D minor), natural ring-out; only the last 0.25 s is faded |

## Instruments
Bayan: additive free-reed model (two reeds 6.5 Hz apart below 1.5 kHz, 16' reed, cassotto formants, key onset,
bellows-pressure arcs, shake, ornaments). Violin: Tetanus bowed model with slides. Cimbalom: Karplus-Strong
4-string courses. Bass: PolyBLEP saw + sub. Kick: new D-tuned kick + tapan skin. VCSL (CC0): darbuka, frame drum,
bass drum (tapan), tambourine, claps. FX: hall + room and the dotted-8th "memory" echo on the bayan. No voices,
no SFX and no drones.

## Measurements (final file)
| | Value |
|---|---|
| Integrated loudness | **−13.0 LUFS** (pyloudnorm and ffmpeg), LRA 1.8 LU |
| True peak | **−1.35 dBTP** (4× oversampled); ffmpeg reports −1.3 |
| Limiter / glue | limiter at most 1.7 dB gain reduction (p99 0.9); glue at most 0.8 dB |
| Short-term (3 s) | statement −13.3…−14.2 → climax −12.0…−12.8 LUFS |
| Grit | **median −27.1 dB, worst −21.6 dB** (clean) |
| Kick bloom | kick alone 179 ms; in the mix 126 ms |
| Bounce (sub, "&" vs beat) | statement **+12.3 dB**, climax **+12.9 dB** (benchmarks +9…10) |
| Bass octave jumps per bar | 0 |
| Octave balance 2k/4k/8k | climax −15.2/−21.0/−27.8 dB (darker than Tetanus's −10.5/−18.4/−26.1); the 31 Hz band is −12 dB, which is the kick's D1 tail |
| Pitch vs score (pYIN on stems) | bayan, violin and low bayan median −3 cents (p90 3 cents); cimbalom median +7 cents |
| Clicks / NaN | none; deterministic (identical md5 on re-render) |

## Rebuild
```bash
cd source
python3 render.py proto --stems && python3 qa.py && python3 pitchcheck.py
python3 /home/user/123forwhy/engine/audio/grit_check.py ../../PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav
```
`proto.py` holds the Revision 2 arrangement. `score.py` holds the notation and the three original candidates (the
sketches in `sketches/` are the draft-1 G-minor versions). I deleted the stems after QA; `--stems` regenerates them.

## Honest self-critique
- **I could not listen.** The bayan now has the right accordion cues (musette tremolo, key onset, bellows arcs),
  but it is still a synthesised free reed and may read as a harmonium.
- At +12 to +13 dB, the bounce is now stronger than the benchmarks (+9 to +10), because the new kick puts its
  weight at 73 Hz rather than below 70 Hz. The kick may feel a bit light under the bass on big speakers. If so,
  raise the `kick` gain in `proto.GAINS` by 1–2 dB.
- The darbuka roll at the end of the accent bar has no low end (about 4 dB under the groove for 0.4 s). That is
  intentional lift before the downbeat, but it is the quietest moment in the track.
- The statement is deliberately thin (bayan, cimbalom and groove only). If the opening feels too bare, bring back
  a very quiet chord bed or the violin answer in bar 3.
