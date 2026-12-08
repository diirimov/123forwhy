# FORGOTTEN GODS (V2)

A dark electro club track built for dancing first. The ancient mystery comes from the harmony (F minor with a dark E-natural leading tone) and the sound design, not from historical sound effects.

| | |
|---|---|
| `FORGOTTEN_GODS_V2_FINAL.wav` | 48 kHz / 24-bit stereo, **62.67 s**, **−10.0 LUFS** integrated (Dancing Plague is −10.2), **−1.1 dBTP** true peak (ffmpeg EBU R128), max limiter gain reduction 3.0 dB, no clipping |
| `FORGOTTEN_GODS_V2_FINAL.mp3` | 320 kbps copy |
| `FORGOTTEN_GODS_V2_SYNC.json` | beats, downbeats, sections, **34 cues (at most 3.7 s apart)**, events (kick, claps, call, echo, fills, rims, bells, breaks, throws, impacts, riser, stutter, triplet fill, final hit) and every lead and bass note |
| `source/` | `synths.py` (all sounds), `engine.py` (grid, pump, master), `song.py` (score + mix), `hooks.py` / `hooks2.py` (the hook lab) |

**130 BPM · 4/4 · F minor · 100 % synthesised (no samples)**

## The hook: call and echo

One rhythmic motif, **"na . na NA- na NA-"** (16th steps 0 2 3 5 6), is played **twice in every bar**:
1. the **lead** calls it on beats 1–2;
2. the **bass echoes the same rhythm two octaves down** on beats 3–4, growling and squelching.

```
bar 1   lead  F5 . F5 Ab5- G5 F5-      | bass  F2 . F2 Ab2- G2 F2-
bar 2   lead  C6 . C6 Db6- C6 Ab5-     | bass  F2 . F2 E2-  F2 Ab2-
bar 3   = bar 1
bar 4   lead  Ab5 . Ab5 G5- F5 E5-     | bass  F2 . F2 C3-  Db3 C3-     (E natural pulls back to F)
```

Under the call the bass bounces on the "a" of beats 1 and 2. Melody and bass never collide: they alternate across all 16 steps of the bar. The motif uses 5 notes and one rhythm, and it is heard about 70 times in 62 s (counting the double-time fragments in the finale).

## How it was chosen (hook lab)

Round 1 compared four completely different 6-bar (11 s) hooks on the same drum bed (`hooks.py`, scores in `source/hook_lab_round1_scores.json`):

| Prototype | Idea | Verdict |
|---|---|---|
| C1 serpent pluck | Karplus-Strong riff + phase-distortion bass | groovy but **too busy** (9 notes and 7 pitch classes per bar): hard to remember |
| C2 acid oracle | resonant acid line carries bass and riff | **best groove and motion** (melody–bass interplay 0.88), but no real melody |
| C3 sync prophet | lead calls, bass answers | **best concept**, but a thin sound |
| C4 bell bounce | 4-note ring-mod bell motif | simplest melody, **weakest groove** (interplay 0.47) |

Round 2 (`hooks2.py`) merged the winners. It keeps C3's call and response and makes it an **echo** (the same rhythm high and then low), then voices it with C1's pluck and C2's acid squelch. Interplay went to 1.0 with 5 notes per bar.

Dancing Plague was analysed only for why it moves bodies: −10 LUFS, low end dominant (30–120 Hz), a kick that never stops, and a short hook that keeps returning. None of its melody, instruments or patterns are used.

## Sound design

All of it is new synthesis; nothing comes from earlier projects' engines.

- **Kick:** a two-stage pitch dive (1.1 kHz snap, then a 35 ms dive to 44 Hz), a wavefolded body and a sine-burst click, plus a parallel "smash" compressor on the drum bus.
- **Bass:** a **phase-distortion** "resonant" waveform (Casio-CZ idea, triangle-windowed so it never clicks). Its resonance sweeps down on every note, so the bass talks. It has a clean sub an octave below, and an **acid** voice on top (4-pole tanh ladder filter, accents and slides).
- **Lead:** a **Karplus-Strong** string (pick-position comb, dispersion all-pass, loop delay compensated so it's tuned to 0 cents), wavefolded for bite, with a **hard-sync** saw body. A hard-sync octave layer and **ring-modulated bells** come in for the big sections.
- **Drums:**
  - 808-style hats from six square-wave oscillators;
  - multi-burst claps;
  - modal "tok" hand drums and rimshots, with ghost notes, swung 53.5 % and humanised;
  - snare rolls and a triplet fill.
- **Atmosphere and transitions:** a comb-filter resonator drone ("breathing stone"), reversed clap tails, noise sweeps, delay throws, a stutter edit, and short half-bar breaks.
- **Mix:** a curved kick sidechain pump on bass, lead, pad and reverbs; room and plate reverbs; dotted-8th delay; glue compression, soft clip and a 4× oversampled true-peak limiter.

## Structure

| Time | Section | |
|---|---|---|
| 0.00–7.38 | **hook** | call + echo from the first beat; hand drums from 3.7 s |
| 7.38–22.15 | **groove** | acid joins the echo; a beat-4 break with delay ghosts at 14.31; the lead's octave and bells from 14.77 |
| 22.15–29.54 | **ritual** | roles reversed: the **bass calls, the lead echoes**, over D♭ – E♭ – C with offbeat stabs |
| 29.54–36.92 | **build** | the groove never stops: snare roll, riser, octave flip, a stutter, half a bar of silence |
| 36.92–51.69 | **drop** | everything: octave lead, bells, acid wide open, stabs; triplet fill at 43.85 |
| 51.69–62.67 | **finale** | call and echo now trade **every two beats**; last call; final hit on F at **60.92** |

Loudness is −10 ±0.3 LUFS in every bar. The only quiet moments are the two intentional half-bar breaks (14.35 s and 36.5 s, 0.4 s each).

## Rebuild

```bash
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && python3 song.py .. --stems      # about 35 s, deterministic
python3 hooks.py /tmp/lab && python3 hooks2.py /tmp/lab2   # re-run the hook lab
```
