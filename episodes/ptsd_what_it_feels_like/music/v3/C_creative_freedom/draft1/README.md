# PTSD V3 — Direction C: "THE FLINCH" (18.0 s prototype)

**File:** `../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav`, 18.000 s, 48 kHz / 24‑bit stereo, −13.0 LUFS, −1.35 dBTP.

**Concept.** A lullaby‑shaped kalimba melody (the daughter's world) is reharmonised darkly over a deep afro‑house
groove (the father's body). Once every four bars the whole band **flinches**: it stops dead for one beat with only
the kalimba's tail ringing, then a lub‑dub heartbeat kick restarts the groove and the melody carries on from
where it was cut. The startle is the hook. The groove is built to dance to, and the stop is where it unsettles.

## Musical facts
- **Tempo / metre / swing:** 120 BPM, 4/4, light 16th swing 0.54 (odd 16ths 8 % late). Bar = 2.000 s, 9 bars.
- **Key:** G minor. Harmonic‑minor V (D major, F♯). The "wrong" notes are **E♭ over D (♭9)** in every 4th bar and
  the **Phrygian A♭5** at the climax of the drop (bar 7).
- **Chords (1 per bar):** Gm | E♭ | Cm | D | Gm | E♭ | Cm | D | Gm (final hit).

### The hook (kalimba, doubled by a breathy low flute an octave below; the high flute joins in unison in the drop)
Steps are 16ths in the bar, with length in 16ths:
| bar | chord | notes |
|---|---|---|
| 1 | Gm | F5 (0,3) · D5 (3,3) · G5 (6,2) · F5 (8,2) · D5 (10,6) → "sol‑mi‑la‑sol‑mi", 3+3+2+2+6 |
| 2 | E♭ | E♭5 (0,3) · D5 (3,3) · B♭4 (6,2) · C5 (8,4) · *rest* (low harp answers D4‑C4‑B♭3‑A3 on 12–15) |
| 3 | Cm | F5 · D5 · G5 · F5 · **E♭5** (10,6) (same cell, darker landing) |
| 4 | D | **E♭5** (0,3) · D5 (3,3) · A4 (6,2) · **[THE FLINCH: beat 3 total stop]** · F♯4 (12,4) |
| 7 (drop) | Cm | F5 · D5 · G5 · **A♭5** (8,2) · G5 (10,6) (the climb to the Phrygian ♭2) |

### Bassline (pedal between the kicks + one answer; sidechained 8 dB; no octave jumps)
Steps 2, 6, 7 (ghost), 10 = pedal; step 14 = answer (plus a ghost answer on 15 in the drop).
Gm `G1 … D2` · E♭ `E♭2 … B♭1` · Cm `C2 … G1` · D `D2 … A1`. After each flinch, D2 on the "a" of 4 pulls into the downbeat.

### Groove per instrument
| instrument | pattern |
|---|---|
| kick (Tetanus model, 49 Hz = G1 tail) | 1‑2‑3‑4. The drop adds a ghost "skip" on step 15 (bars 5, 7). After each flinch, step 12 + quieter step 13 = **lub‑DUB** |
| bass (fixed‑phase sine sub + filtered saw) | off‑beat pedal as above |
| shaker (synth, band‑limited ≤ 9 kHz) | 16ths, levels 0.3/0.5/1.0/0.65 (accent on the "&", lean on the "a") |
| conga / tumba / quinto (VCSL) | from bar 3: mute 3, open 6, tumba 10, mute 11, open 14, tumba 15. The drop adds 7, 9 (quinto), 13 |
| clap (synth) | 2 and 4 from bar 3 |
| tambourine (VCSL) | drop only: off‑beat 8ths, accent on step 14 |
| bongos (VCSL) | rising 16th fill 12‑13‑14‑15 after each flinch; small pickups in bars 2/6 |
| pad (VCSL bowed vibraphone) | chord tones G3‑B♭3‑D4 etc., cut by the flinch |
| cello (Tetanus bowed model, cello body) | drop only, long answer notes G3 | G3→B♭3 | C4→E♭4 | D4 |

## Instruments and sources
- **Kalimba:** VCSL "Kalimba, Tanzania" (CC0). The files sound **an octave above their labels** and the tines are
  out of tune (up to ±50 cents). Each zone is measured by an interpolated FFT peak and retuned at load.
- **Flute (low and high):** VCSL Baroque Alto + Tenor Recorder sustains (CC0), labelled an octave low. Measured with
  pYIN and retuned. The flute model (scoops, slurs, delayed vibrato, air noise, trimmed slow attacks) is adapted
  from Kuru V2's `wind.py`.
- **Bowed vibraphone pad:** VCSL (octave above its label, measured). **Harp:** VCSL Concert Harp (mf).
- **Congas, bongos, tambourine:** VCSL. **Kick, clap, shaker, cello:** Tetanus `instruments.py`, copied unmodified.
  **Bass:** new fixed‑phase design (`eng.bass`), so every note has the same level.
- No voices, no battlefield SFX, no drones, no stingers.

## Structure (timings)
| time | bars | section |
|---|---|---|
| 0.00 | 1–2 | **Hook from sample 0** with kick, bass, shaker and pad (−2 dB under the drop) |
| 4.00 | 3–4 | congas and clap enter (−1.2 dB) |
| 7.00–7.50 | 4, beat 3 | **THE FLINCH:** total stop, the kalimba A4 rings alone |
| 7.50 | 4, beat 4 | lub‑DUB heartbeat kick, bongo fill, flute and kalimba F♯4 pick up the phrase |
| 8.00 | 5–8 | **DROP:** high flute in unison, cello answer line, tambourine, skip kicks, busier congas |
| 13.00 | 7 | climb to the A♭5 (the Phrygian "wound") |
| 15.00–15.50 | 8, beat 3 | second flinch, then lub‑DUB and fill |
| 16.00 | 9 | **final hit** (G minor: kick, bass G1, kalimba G4/D5/G5, flute G4 with a falling breath), ring‑out; last 0.25 s faded |

## Measurements (final file)
| measure | value |
|---|---|
| integrated loudness | **−13.0 LUFS** |
| true peak (4× oversampled) | **−1.35 dBTP** |
| short‑term by section | statement −14.8 / −14.0, drop −11.9 / −12.2, final hit −13.3 LUFS (energy rises) |
| limiter / glue GR | max 1.64 dB (p99 1.0 dB) / 0.8 dB |
| grit (`engine/audio/grit_check.py`) | **median −26.1 dB**, worst −24.1 dB |
| kick bloom (to −12 dB) | 188 ms (statement), 194 ms (drop) |
| bounce: sub on off‑beat 8th vs beat | +8.8 dB (statement), +6.9 dB (drop) |
| octave balance 2k/4k/8k (rel. loudest) | −20.5 / −20.7 / −26.8 (statement); −19.2 / −19.6 / −25.1 (drop), not brighter than Tetanus at 8 kHz |
| low end < 120 Hz | mono (side −28.6 dB) |
| lead pitch vs score (`qa_pitch.json`) | kalimba median 0.0 cents (max 0.9); flutes median +0.6 (max ±10.6, the pYIN 10‑cent resolution); harp −2.3; pad +0.6 |
| clicks / NaN | none in the master (HF spike scan) |
| flinch windows | −30.7 / −27.4 dB RMS (an audible stop, not silence: the kalimba tail and reverb ring through it) |

## Rebuild
```bash
cd source
python3 song.py          # final WAV + PTSD_V3_C_BEATS.json; stems (QA only) to the scratchpad
python3 sketches.py      # the three 8-9 s candidate sketches -> ../sketches/
python3 qa_pitch.py      # -> ../qa_pitch.json
python3 check.py ../../PTSD_MUSIC_V3_C_CREATIVE_FREEDOM.wav 120 0.54 8 4   # benchmark fingerprint of the drop
```
VCSL is read from `$VCSL_DIR` (default `/root/.cache/hms/VCSL`). Measured zones are cached in `$PTSDC_CACHE`.

## Honest self‑critique
- I cannot hear it. Balance, pump, brightness, pitch and grit were measured. Groove feel, kalimba sympathetic
  buzz and the emotional effect were not heard.
- **Main risk:** the sol‑mi‑la cell on kalimba could read as "playful", the rejection word. It is deliberate (it is
  the child's world) and is countered by dark chords, the low flute, the ♭9 and A♭ and the stops. If the user
  hears it as cute, the fix is to drop the kalimba an octave (F4 region) and let the low flute lead.
- The flute's low notes (F♯3–B♭3) are tenor‑recorder samples transposed down 2–6 semitones. That is darker and
  breathier, but slightly less natural than the upper notes.
- In 18 s the flinch appears only twice. Its power as a hook depends on the listener having learned the groove
  first. In a full song it should not happen on every 4th bar, or it becomes predictable.
- The drop is a density and register lift, not a new melody. The full version would need a contrasting B‑phrase,
  for example a sung‑style flute line over E♭–B♭–F–D.
