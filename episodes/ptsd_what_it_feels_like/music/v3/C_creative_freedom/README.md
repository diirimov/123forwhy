# PTSD V3 — Direction C: "THE FLINCH", Revision 2 (18.0 s prototype)

**File:** `../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav`, 18.000 s, 48 kHz / 24‑bit stereo, −13.0 LUFS, −1.35 dBTP.
Draft 1 (G minor, 120 BPM, kalimba lullaby) is kept unchanged in `draft1/`: the WAV, its `song.py`/`eng.py`, its
README and its beat map.

**Concept.** A breathing flute lament sings over a deep, swung afro‑house groove, with the kalimba doubling it like a
memory of the daughter's world. Under it the bass walks down C–B♭–A♭–G. Twice the whole band **flinches**: it stops
dead for one beat with only the kalimba's A♭ (♭9 over G) ringing. A lub‑dub kick then restarts the groove and the
melody carries on from where it was cut. The startle is the hook.

## Revision 2: what changed and why (independent critic's review)
1. **The taunt contour is gone.** The sol‑mi‑la‑sol‑mi call (F‑D‑G‑F‑D) was replaced by a lament: rise a 4th, hold,
   sink stepwise; reach up, fall, settle. **The flute now leads** and the kalimba is a doubling colour 3.5 dB under
   it, in a lower register (G4–E♭5 instead of D5–G5).
2. **C minor with a descending lament bass:** Cm | Cm/B♭ | A♭maj7 | G (♭9 = A♭ in the melody). The pedal sits
   between the kicks on each bass note.
3. **New answer rhythm:** a breath on beat 1, then A♭4(2,2) C5(4,2) G5(6,6) F5(12,4). The 3‑3‑2‑4 cell is gone.
4. **Forward lean from bar 1:** conga opens on steps 6 and 14 from the first bar; shaker +3 dB.
5. **123 BPM, swing 0.575** (was 120 / 0.54).
6. **A kick of its own:** `eng.afro_kick`, a soft, round, click‑free kick tuned to C2 (65.4 Hz), with a 3 ms rounded
   onset and a felt knock. It replaces the shared Tetanus kick.
7. Both flinches are kept in the prototype. **A full song would not repeat the flinch every 4 bars.** It would be
   used as a structural event (for example before each drop and once in the breakdown), or it becomes predictable.

## Musical facts
- **Tempo / metre / swing:** 123 BPM, 4/4, 16th swing 0.575. Bar = 1.951 s; 8 bars + final hit at 15.61 s.
- **Key:** C minor. "Wrong" notes: A♭ over G (♭9), held into the flinch and resolved via B4 to C; E♭ over G (♭13).
- **Chords:** Cm | Cm/B♭ | A♭maj7 | G | Cm | Cm/B♭ | A♭maj7 | G | Cm (final hit).

### The lament (flute lead, kalimba doubles at pitch; in the drop a low flute doubles an octave below)
| bar | chord | notes (16th step, length) |
|---|---|---|
| 1 | Cm | G4 (0,2) · **C5 (2,6)** · B♭4 (8,2) · A♭4 (10,2) · G4 (12,4) |
| 2 | Cm/B♭ | **E♭5 (0,6)** · D5 (6,2) · **C5 (8,8)** |
| 3 | A♭maj7 | *breath* · A♭4 (2,2) · C5 (4,2) · **G5 (6,6)** (leap to the maj7) · F5 (12,4) |
| 4 | G | E♭5 (0,2) · D5 (2,2) · **A♭4 (4,4)** · **[THE FLINCH: beat 3 total stop]** · B4 (12,4) |
| 7 (drop) | A♭maj7 | C5 (2,2) · E♭5 (4,2) · **A♭5 (6,6)** (highest note) · G5 (12,4) |

### Bassline (pedal between the kicks + one answer; sidechained 8 dB; no octave jumps)
Steps 2, 6, 7 (ghost), 10 = pedal; step 14 = answer (plus a ghost on 15 in the drop).
Cm `C2 … G1` · Cm/B♭ `B♭1 … F1` · A♭maj7 `A♭1 … E♭2` · G `G1 … D2`. After each flinch, G1 on the "a" of 4 pulls into the downbeat.

### Groove per instrument
| instrument | pattern |
|---|---|
| kick (`afro_kick`, C2) | 1‑2‑3‑4; drop ghost "skip" on step 15 (bars 5, 7); after each flinch step 12 + quieter step 13 = **lub‑DUB** |
| shaker (synth, ≤ 9 kHz) | 16ths at 0.3/0.5/1.0/0.65 (lean on the "&" and "a") |
| congas (VCSL) | bars 1–2: opens on 6 and 14. From bar 3, full tumbao: mute 3, open 6, tumba 10, mute 11, open 14, tumba 15. The drop adds 7, 9 (quinto), 13 |
| clap | 2 and 4 from bar 3 · **tambourine:** off‑beat 8ths in the drop · **bongos:** 16th fill after each flinch |
| pad (VCSL bowed vibraphone) | chord tones, cut by the flinch · **cello** (Tetanus bowed model): drop, G3 | G3→F3 | E♭3→C4 | D4 |

## Structure
| time | bars | section |
|---|---|---|
| 0.00 | 1–2 | lament from sample 0 with kick, bass, shaker, conga opens, pad (−2 dB under the drop) |
| 3.90 | 3–4 | full congas and clap (−1.2 dB) |
| 6.83–7.32 | 4, beat 3 | **THE FLINCH** (kalimba A♭4 rings alone) → 7.32 lub‑DUB + bongo fill, B4 pickup |
| 7.80 | 5–8 | **DROP:** low flute octave, cello, tambourine, skip kicks, busier congas; 12.4 s climb to A♭5 |
| 14.63–15.12 | 8, beat 3 | second flinch → lub‑DUB → |
| 15.61 | 9 | **final hit** (C minor), ring‑out; last 0.25 s faded |

## Measurements (Revision 2 final file)
| measure | value |
|---|---|
| integrated loudness / true peak | **−13.0 LUFS / −1.35 dBTP** |
| short‑term by section | −14.4 / −14.2 (statement), −11.9 / −12.5 (drop), −12.5 (final) |
| limiter / glue GR | max 1.45 dB (p99 0.6) / 0.6 dB |
| grit | **median −26.0 dB**, worst −24.0 dB |
| kick bloom (to −12 dB) | 192 ms (statement), 183 ms (drop) |
| bounce, sub off‑beat 8th vs beat | +17.0 / +12.5 dB. Inflated: the C2‑tuned kick sits at the analyser's 70 Hz sub‑band edge |
| octave 2k/4k/8k | −19.3/−21.0/−24.9 (statement), −18.6/−19.8/−23.8 (drop) |
| flinch depth | −20.9 dB (bar 4) and −18.6 dB (bar 8) below the bar's first half |
| low end < 120 Hz | mono (side −27.7 dB) |
| pitch (`qa_pitch.json`) | kalimba median 0.0 cents (max 0.3); flute lead +0.6 (max 0.6); low flute +0.6; pad +0.6 |
| note levels | flute sustain spread σ 0.7 dB, kalimba σ 1.2 dB |
| clicks / NaN | none |

## Rebuild
```bash
cd source && python3 song.py && python3 qa_pitch.py
python3 check.py ../../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav 123 0.575 7.8048 4     # drop fingerprint
```

## Honest self‑critique
- I cannot hear it. Everything above is measured or reasoned from the score.
- The lament is more serious and less instantly "sticky" than the taunt cell. Its hook weight now rests on the
  held C5 / E♭5, the leap to G5 and the flinch. Whether it is as memorable has to be judged by ear.
- The C2‑tuned kick shares its pitch with the C2 bass pedal (consonant, but the low end could feel denser). If it
  sounds boomy, tune the kick tail down to about 55 Hz.
- The drop is still a density and register lift, not a new melody. The full song needs a contrasting B‑phrase.
