# PTSD V3, direction A: THE OLD MAGIC. 18.0 s prototype, **Revision 2**

> **Revision 2 (2026-12-16, after the independent critic's review).** Draft 1 is kept unchanged in
> `draft1/PTSD_MUSIC_V3_A_OLD_MAGIC_draft1.wav` (with `song_draft1.py` and its sync JSON). The critic found A, B
> and C too alike: the same key, the same Gm–E♭–D harmony and bass notes, the same Tetanus kick in G, swing 0.54, and the same
> "heartbeat stop" form. Revision 2 changes:
> 1. **No heartbeat sound at all.** The stop and both lub-dubs are gone. The kick never stops. Bar 5 is now **tutti
>    snap stabs**: G–D, G–E♭, B♭–G played by kick (+ an extra kick on each "DUB"), cajón, bass, pizzicato chords,
>    both fiddles and the recorder together. Beat 4 is a D7 run (D5 C5 A4 F♯4) with a tabor + conga drive into the drop.
> 2. **New harmony:** Gm | Cm (A♭ passing chord) D7(♭9), replacing Gm | E♭ D. Bass notes: G1/D2, C2/G1, A♭1/E♭2, D2/A1.
>    **New answer rhythm:** a one-16th pickup (C5 on the last "a" of the call bar), then E♭5(0,2) D5(2,2) and the
>    **held C5 landing on beat 2** (4,5), which turns into the 7th of D7. Then E♭5(10,2) D5(12,1) F♯5(13,3) over D7♭9.
>    The call got rests: D5 and E♭5 are now 8ths (2 sixteenths) and G5 is 4 sixteenths, so the snaps bounce ("ba-DA . ba-DA . ba-DAAA").
> 3. **Drop bass = off-beat 8ths + pop on the "a"** (no rolling 16ths); the drop's pedal notes also get the pop timbre.
> 4. The climb's high B♭5/E♭6 are gone: the stab bar sits in the hook's own register (top G5).
> 5. **Drone removed.** The low-octave fiddle and pizz were also lowered (−2 and −2.5 dB) and the lead's reverb sends cut 2–3 dB.
> 6. **Different kit and feel:** Dancing Plague club kick (47 Hz, τ 0.26 s, faded end) layered with a VCSL **cajón bass**
>    hit on every kick; **swing 0.56**.
> Also: the dulcimer now answers *inside* the lead's held notes (under G5 at pos 11–12, and A♭4–C5 on the A♭ chord).
>
> | Revision 2 measurement | Value |
> |---|---|
> | Integrated / true peak | −13.00 LUFS / −1.45 dBTP (limiter GR max 2.5 dB, p99 0.7 dB) |
> | Grit median / worst | −25.6 / −22.9 dB |
> | Pitch vs score | recorder median 0 c (35 notes, max 20 c of scoop/vibrato), fiddle median 0 c |
> | Clicks / NaN | 0 / none |
> | Loudness per bar | −15.6 −14.6 −14.2 −13.2 \| stabs −12.6 \| drop −12.5 −11.2 −13.3 −11.5 \| tail −14.3 |
> | Sub band on-beat vs off-beat 8th | hook −13…−14 vs −0.2…−1.9 dB; drop −12…−13.5 vs −0.6…−2 dB (**off-beats about 11 dB louder**, Tetanus 9) |
> | Kick | stem sub bloom > 360 ms to −12 dB. The study's mix-level "bloom" now reads 56–60 ms because the peak it finds is the louder off-beat bass |
> | Mid-space (250–2.5k rests) | hook 0.02, drop 0.05 (draft 1: 0.05 / 0.03; Tetanus 0.06–0.11). The lead is still near-legato |
> | Octaves 2k / 4k / 8k | −16.7 / −22.2 / −25.9 dB |
> | Bass octave jumps | 0 |
>
> Revision 2 weaknesses: the mids are still denser than Tetanus's (the lead pair carries almost all of the 250 Hz–2.5 kHz band).
> The drop alternates bar loudness (call bars −12.5/−13.3, answer bars −11.2/−11.5) because the held answer notes are
> louder. The stab bar is a strong, Tetanus-like device, so check that it does not read as a "stop-start" gimmick.
> Everything below this box describes **draft 1** and is kept for the record.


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
