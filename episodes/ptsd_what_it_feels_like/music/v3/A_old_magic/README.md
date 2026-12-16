# PTSD V3, direction A: THE OLD MAGIC ("The Skipped Beat"), 18.0 s prototype

**File:** `../PTSD_MUSIC_V3_A_OLD_MAGIC.wav`: 18.000 s, 48 kHz / 24-bit stereo, −13.0 LUFS integrated, −1.45 dBTP.
Sync data: `PTSD_MUSIC_V3_A_SYNC.json` (sections, kicks, claps, stop, heartbeats, every lead note).
Candidates and verdicts: `CANDIDATES.md` (sketches in `sketches/`).

## Concept
The hook *is* a heartbeat. Three "lub-DUB" Scotch snaps leap upward, and each leap is wider than the last, like a pulse
climbing. A pipe-and-fiddle answer then falls through the "wrong" A♭ and an augmented-2nd jump to a held F♯. Underneath
is the old charm: a long-bloom four-on-the-floor kick with a rubber bounce bass between the kicks, riq jingles on every
"&", a conga tumbao and a hurdy-gurdy drone. Before the drop the music **skips a beat**: one beat of silence with only a
faint lub-dub, then the full band crashes back in.

## Tempo, key, metre
136 BPM, 4/4, 16th swing 0.54 (the 2nd 16th of each 8th is late). Bar = 1.7647 s.
G minor with the harmonic-minor F♯ and the Phrygian A♭ as fingerprints. Harmony per 2 bars: Gm | E♭ – D.
The kick tail is tuned to G1 (49 Hz).

## The hook (recorder + fiddle in unison; `(pos16, len16)`)
```
CALL    Gm     G4(0,1) D5(1,3) | G4(4,1) Eb5(5,3) | Bb4(8,1) G5(9,5) | rest(14-15: band answers D5-G4)
               "ba-DAA   ba-DAA   ba-DAAAAA"        leaps: P5, m6, M6 (growing)
ANSWER  Eb|D   Ab5(0,3) G5(3,3) Eb5(6,2) | F#5(8,4) D5(12,2) | rest (band answers A4-D5)
               3+3+2 fall through the b2 (Ab), augmented 2nd Eb>F#, held leading tone
CADENCE Eb|D   Ab5(0,3) G5(3,3) Eb5(6,2) D5(8,2) F#4(10,2) G4(12,4)
CLIMB   D      D5(0,1) A5(1,3) | D5(4,1) Bb5(5,3) | F#5(8,1) Eb6(9,3) | STOP (beat 4)
FINAL   Eb|D   Ab5(0,3) G5(3,3) Eb5(6,2) D5(8,2) C5(10,1) Bb4(11,1) A4(12,2) F#4(14,2) -> G (final hit)
```

## Bassline (Kuru rubber bounce bass, sidechained 8.5 dB to the kick)
Pedal root on the off-beat 8ths (pos 2, 6, 10, 14) and the 5th "popping" on the "a" (pos 7, 15): G1/D2 on Gm,
E♭2/B♭1 on E♭, D2/A1 on D. From the climb on, the bass rolls in off-beat 16ths (every 16th except the beat),
still pedal plus answer. It never jumps an octave.

## Groove, per instrument
| Instrument | Pattern |
|---|---|
| Kick (Tetanus long-bloom, 49 Hz tail) | 1 2 3 4 every bar. **Missing on bar 5 beat 4 (the skipped beat).** Final hit |
| Clap (VCSL solo claps + snap) | 2 and 4; frame drum doubles it from bar 3 |
| Riq (DP model, jingles darkened) | every "&" (accented), ghosts on every "a"; long riq on bar-end "&" of even bars |
| Shaker (VCSL) | 16ths, accent on the "&", very low |
| Conga tumbao (VCSL), from bar 3 | mute 1, open "& a" of 2, mute "&" of 3, open "& a" of 4 (tumba on the last "a") |
| Tambourine (VCSL), drop only | 16ths, accent on the "&" |
| Tabor | 8-step crescendo roll into the stop |
| Heart (soft kick + muted frame) | lub-dub inside the stop (8.50 / 8.60 s) and once more after the final hit (16.76 / 16.88 s) |

## Instruments and sources
- **Alto/tenor recorder** (VCSL CC0; each zone measured with pYIN and retuned, because the files are labelled an octave off).
  Kuru V2's `wind.py` provides the breath, delayed vibrato, scoops and falls. It carries the hook from sample 0.
- **Fiddle** (Tetanus additive bowed model + violin body IR) in unison from bar 3; a second, darker fiddle an octave
  below in the drop.
- **Hammered dulcimer** (Tetanus extended Karplus-Strong): answers in the lead's gaps; doubles the drop an octave
  below; final chord.
- **Pizzicato strings** (Tetanus KS + body): off-beat "pah" chords in the drop.
- **Hurdy-gurdy drone** G2/D3 (+G3 in the drop) (DP engine), very low (−27.5 LUFS stem).
- **Bounce bass** (Kuru), **kick** (Tetanus), **sub boom** on the drop and final downbeats (Kuru, faded tail).
- Percussion: VCSL claps, congas, shaker and tambourine; DP riq, frame drum and tabor.
- No voices, no battlefield SFX, no cymbals or risers. Everything is deterministic (seeded).

## Structure
| Bars | Time | Section | What happens |
|---|---|---|---|
| 1–2 | 0.00–3.53 | HOOK | recorder call/answer from 0.00 s over kick, bounce bass, riq, clap, shaker, drone (−15.4/−14.3 LUFS per bar) |
| 3–4 | 3.53–7.06 | HOOK+ | fiddle joins in unison, congas and frame drum enter; cadence variant (−13.5) |
| 5 | 7.06–8.38 | CLIMB | the snap cell on D (D5→A5, D5→B♭5, F♯5→E♭6), rolling bass, tabor roll |
| 5, beat 4 | 8.38–8.82 | **STOP** | one beat of silence (−28 dB RMS) and a faint lub-dub, the skipped heartbeat; conga pickup |
| 6–9 | 8.82–15.88 | DROP | full band: hook ×2, fiddle unison + low octave, dulcimer, pizz, rolling bass, tambourine, boom (−12.8/−11.7/−12.2/−11.4) |
| 10 | 15.88–18.00 | FINAL HIT | G-minor hit (kick, boom, bass, pizz, dulcimer, fiddle and recorder G5 with a fall), ring-out, one last soft heartbeat, 0.25 s fade |

## Measurements (`source/qa.py`, `source/analyse_om.py`, `engine/audio/grit_check.py`)
| | Value | Benchmarks |
|---|---|---|
| Integrated / true peak | −13.00 LUFS / −1.45 dBTP (limiter GR max 1.12 dB, glue 0.94 dB) | target −13.0 / ≤ −1.2 |
| Grit (median / worst) | −24.7 / −23.0 dB | target ≤ −19 |
| Kick sub bloom (kick stem, to −12 dB) | 275 ms; in the full mix: hook 128 ms, drop 114 ms | DP 231, Tetanus 171–244, Kuru 105 |
| Sub band on-beat vs off-beat 8th | −9…−10 dB vs −0.9…−2.7 dB (**off-beats about 8 dB louder**) | Tetanus 9, Kuru 10 |
| Bass octave jumps / bar | 0 (pedal + answer) | 0 |
| Octaves 2k / 4k / 8k | −14.9 / −21.2 / −25.9 dB (lead pair +2.5 dB at 2.6 kHz for phone presence) | Tetanus drop −10.5 / −18.4 / −26.1 |
| Lead pitch vs score | recorder median 0 c (37 notes, max 15 c, i.e. vibrato/scoops); fiddle median 0 c | ±10 c |
| Clicks / NaN | 0 / none (the boom tail was faded to remove a cut at 17.88 s) | |
| Loudness per bar | −15.4 −14.3 −13.5 −13.5 −13.7 \| −12.8 −11.7 −12.2 −11.4 \| −13.9 (tail) | energy rises |

## Rebuild
```bash
cd source
python3 candidates.py 1 2 3                      # the three 8 s sketches
python3 song.py --stems /tmp/A_stems             # the prototype (+ gained stems for QA)
python3 qa.py /tmp/A_stems                       # loudness, clicks, pitch, octaves
python3 analyse_om.py ../../PTSD_MUSIC_V3_A_OLD_MAGIC.wav 136 0.54 8.8235 4 drop
python3 /home/user/123forwhy/engine/audio/grit_check.py ../../PTSD_MUSIC_V3_A_OLD_MAGIC.wav
```
Engines copied into `source/`: `tet_dsp.py`/`tet_inst.py` (Tetanus; only the import line changed), `dsp.py`/`kinst.py`/
`samples.py` (Kuru V1; `hum` was renamed to `jit`, and cajón/tambourine kits plus the VCSL and cache paths were added), `wind.py` (Kuru V2),
`dp_engine.py` (Dancing Plague; `hum` renamed to `jit`). New code: `band.py`, `candidates.py`, `song.py`, `qa.py`.

## Honest self-critique
- **I cannot listen.** Every judgement here comes from the score and the measurements. These are the risks I can see:
  the recorder's top notes (B♭5 and E♭6 in the climb) may sound piercing; the Scotch-snap 16th (about 120 ms) may smear
  where the recorder sample's tongued attack meets swing; the lub-dub in the stop could read as a "sound effect" rather
  than as music (it is quiet, at −20 dB RMS, and easy to remove).
- The melodic band has few rests (mid-space 0.03), because the drone and the dulcimer fill the gaps. It is breathing
  less than Tetanus's (0.06–0.11). If the drop feels crowded, cut the drone first.
- The drop repeats the hook unchanged (with more band) rather than introducing a new counter-melody. That is
  right for a hook preview, but a 2-minute version needs a B-theme (for example the snap cell in canon, or over C minor).
- The 8 kHz octave matches Tetanus, but even after the +2.5 dB lead presence lift, 2 kHz sits about 4 dB under Tetanus
  (−14.9 vs −10.5). The mix is darker and more "old" by design. If it sounds dull on a phone, lift the lead another 1–2 dB.
