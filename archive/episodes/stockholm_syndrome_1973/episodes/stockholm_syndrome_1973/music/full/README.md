# STOCKHOLM SYNDROME — 1973 · CRIMINAL DISCO (full soundtrack, 60.000 s)

The selected hook (V1 CRIMINAL DISCO, `../hooks/STOCKHOLM_01_CRIMINAL_DISCO.wav`) extended to the film's full length.
**Bars 1–8 (0–14.55 s) are the approved preview, sample for sample.** Every layer is identical to
`source/hook_1_approved.py`; the only addition is the gunshot accent on the bar-7 downbeat (10.909 s: crash, sub and an
extra clap). Everything after bar 8 is built only from the preview's material: the same lead (`Human(101)`, the
CALL / CALL_B / CREEP / ANS / ANS_B / CLIMB phrases), the funk bass riff, the 16th wah chicken-scratch, the telephone
bell, the string stabs and rips, and the kit. The new layers are a single-note funk guitar, synth-brass stabs in the
hook's 3+3+2 figure, a string countermelody, the night's augmented lead line, a heartbeat in one stop, a rotary dial
played on the grid, conga, tom and snare fills, and Syndrum fills.

## Deliverables

| File | What |
|---|---|
| `STOCKHOLM_CRIMINAL_DISCO_FINAL.wav` | master, 48 kHz / 24-bit / stereo, 60.000 s = 3600 frames at 60 fps, seamless loop |
| `STOCKHOLM_CRIMINAL_DISCO_SYNC.json` | bpm, beats, bars, stops, sections, chords, ranked cues, kicks, every note (lead, bass, gtr2, strings_lead) and every event (kit, rings, stabs, brass, dial, impacts) |
| `STOCKHOLM_CRIMINAL_DISCO_CUES.csv` / `_MARKERS.txt` | cue list / Audacity labels |
| `qa_full_report.json` | the QA below |
| `source/` | the generator: `criminal_disco_full.py` (the score), `render_full.py` (mix, loop fold, master, sync export), `qa_full.py`, and the engine copied from `../hooks/source` |

Stems (one float WAV per layer, which sum to the pre-master) are not committed: `python3 source/render_full.py --stems DIR`.

## Spec

132 BPM, 4/4, 16th swing 0.54, A minor (Dorian F#, the chromatic D#–E in the hook, E7#9 the "wrong" chord; A major 9
for the night's false relief). Bar = 1.8182 s; 33 bars = 60.000 s exactly.

## Story map (time → music → picture)

| Time | Bar | Music | Story |
|---|---|---|---|
| 0.000 | 1 | phone ring on the downbeat, groove bed, lead silent | ECU: the hostage in the vault, police light; narration |
| 3.182 | 2.4 | **stop**: the ring alone, string rip | she looks toward the robber; "…than her captor" |
| 3.636 | 3 | **TITLE**: crash + sub + string stab, the lead's call | STOCKHOLM / SYNDROME |
| 5.455 | 4 | the hook continues | the warm 1973 morning, Norrmalmstorg |
| 6.364 | 4.3 | the phone answers the lead | the bank at work |
| 10.454 | 6.4 | **stop** + Syndrum fill | the doors swing open |
| 10.909 | 7 | **GUNSHOT**: crash + sub + clap | the shot into the ceiling |
| 14.546 | 9 | **DROP**: the ring as an alarm, crash | trapped: four employees taken hostage |
| 16.364 | 10 | brass 3+3+2 | the demands |
| 21.364 | 12.4 | **stop**: a heartbeat alone | "Four lives were in his hands." |
| 21.818 | 13 | night: lighter kit, the call in augmentation | night in the vault |
| 25.454 | 15 | A major 9 + string swell | the jacket over the shivering hostage |
| 27.273 | 16 | E7#9: the countermelody slips G# → G | the protagonist's confusion |
| 29.091 | 17 | the groove returns, strings imitate the lead | they began talking: trust |
| 36.364 | 21 | brass (police) | police prepare outside |
| 38.182 | 22 | rotary dial on the 16th grid | she calls the Prime Minister |
| 40.000 | 23 | the call connects (ring) | the call |
| 42.727 | 24–25 | snare build → stop | the police assault is coming |
| 45.455 | 26 | **CLIMAX** (loudest passage): crash + sub + stab + brass 3+3+2 | tear gas, the surrender, daylight, flashes |
| 52.727 | 30 | the opening bed returns, ring on the downbeat | back to her face, memory flashes |
| 56.364 | 32 | **FINAL HIT**: Am(add9) + ring | the final quote |
| 58.182 | 33 | the bed re-enters | the loop |
| 59.545 | 33.4 | stop: the ring alone | → loops into the ring at 0.000 s |

Six stops (3.18, 10.45, 21.36, 45.00, 55.91, 59.55 s) are listed in `SYNC.json` → `stops`, for freezes and held breaths.

## QA (`source/qa_full.py`, `engine/audio/grit_check.py`)

| Check | Result |
|---|---|
| Length | 60.0000 s, 3600 frames |
| Loudness | **−14.0 LUFS integrated**, LRA 2.2 LU, short-term max −12.5 LUFS (in the climax) |
| Peak | −1.35 dBTP, sample peak −1.36 dBFS, 0 clipped samples |
| Master gain reduction | glue 0.43 dB, limiter 0.91 dB |
| Mono / phone | fold-down −0.12 LU, correlation 0.97, phone-speaker proxy −4.1 LU |
| Section loudness | bed −14.9 · title −13.8 · morning −14.1 · robbery −13.6 · trapped −13.8 · night −14.7 · trust −13.9 · twist −14.1 · **climax −12.6** · ending −14.5 · final hit −16.2 · loop bed −15.6 LUFS |
| Groove (off-kick low-end gap) | −2.4 to −3.2 dB in every section (the approved references sit at −2.5 to −3.5) |
| Grit | median −21.6 dB (target ≤ −21), worst −20.2 dB at 51 s |
| Loop seam | continuous (step 0.0 dB); the only click candidate is the kick on the downbeat |
| Clicks | one candidate at 57.853 s: the bass pickup's onset after the silence that follows the final hit (−68.9 dBFS in the HF band). Not a click |
| Identity vs the preview | bars 1–8 identical in every layer (except the gunshot accent); master gain −1.2 dB (the preview was mastered to −13, this file to −14) |

## Independent score review (applied before delivery)

A separate read-only review of the score found these problems; all are fixed (all of them in bars 9 and later):
1. gtr2 played D–D# a 16th behind the hook's D#–E (minor 9ths on the signature figure): on Am9 it now doubles the
   D#–E an octave under the lead.
2. gtr2's "4" on Fmaj7 was B♭ (out of key): now G (the 9th) and B (Lydian #11).
3. gtr2 on E7#9 sat A against G# and B♭ against the lead's B: now G (#9), G#, B; steps 14–15 fall G# → G.
4. gtr2's "4" on D9 was G against F#: now E (the 9th).
5. Brass E7#9 on bars 12 and 29 dropped its top G5 (a semitone under the lead's G#5).
6. The bar-10 step-14 brass stab is short and drops the E5 that sat on the lead's D#5.
7. The rotary dial (bar 22) was masked: no dead strokes or gtr2 in that bar, chops −4 dB, dial +5 dB.
8. The climax was not the loudest passage: brass 3+3+2 added to bars 26 and 28, plus a +1.0 dB ride on bars 26–29
   (`render_full.py` → `RIDES`, applied to the mix and to every stem).
9. The bar-24 snare build used one sample take for all hits: now one take per hit.
10. Bar 19's CREEP led into G#5 instead of E: removed.

(The review counts bars from 1; the score counts them from 0.)

## Rebuild

```bash
source setup/env.sh                      # VCSL_DIR
cd episodes/stockholm_syndrome_1973/music/full/source
python3 render_full.py [--stems DIR]     # deterministic: the same command rebuilds a bit-identical file
python3 qa_full.py
python3 ../../../../engine/audio/grit_check.py ../STOCKHOLM_CRIMINAL_DISCO_FINAL.wav
```
