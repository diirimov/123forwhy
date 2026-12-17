# COVID-19: The Year the World Stopped. Phase 1: three 15 s hook previews

Status: **awaiting the user's choice.** Nothing beyond these previews (no full soundtrack, no animation) is to be
made until one version is selected (CLAUDE.md §0.5).

| File | Tempo / key | Identity in one line |
|---|---|---|
| `COVID19_HOOK_01_LOCKDOWN_GROOVE.wav` | 132 BPM, F minor (Phrygian G♭, harmonic-minor E♮), swing 0.53 | Dark, sinister club groove: a dotted staccato lead riff, a galloping 16th bass that lives between the kicks, and a soft pitched heart-monitor tone that blips, flatlines before the title and then answers the riff |
| `COVID19_HOOK_02_NOSTALGIA_2020.wav` | 130 BPM, D major / B minor, swing 0.55 | Bittersweet nu-disco anthem: warm chorused poly-synth plus real FM electric piano, octave disco bass, pumping chords; the "royal road" IV-V-iii-vi, and the D-major tonic is held back until the very last hit |
| `COVID19_HOOK_03_PANDEMIC_BOUNCE.wav` | 134 BPM, G minor (harmonic-minor F♯), swing 0.56 | Slap-house bounce: the hook *is* a phone notification's rising fourth (D→G); a rubbery drop-pitch bass that never touches the kick, offbeat electronic pulse, dark organ/saw stabs, a total stop with only the "ding-DING" |

All three: 15.000 s, 48 kHz, 24-bit PCM, stereo, no narration, no voices of any kind.

## What was studied first (and the numbers the previews were tuned to)

Studied from source and from the delivered audio: **Dancing Plague** (`engine/audio/dp_engine/song.py`, EP01
reconstruction), **Tetanus** (`claude/festive-mendel-i3r3yb`: `score.py`, `instruments.py`, `render.py`) and
**Kuru** (`archive/episodes/kuru_laughing_death/kuru/v2/score.py`), compared against two rejected tracks
(Lake Nyos A, Leprosy 1). What the danceable ones share, and the rejected ones lack:

1. **The low end breathes between the kicks.** The bass sits on the off-16ths, sidechained to a long-bloom kick,
   so the 40-250 Hz energy *between* kicks stays close to the energy *on* them. Measured as `off_gap`
   (between-kick vs on-kick low energy, 8-bar windows): DP drop −1.5, DP hook −2.9, Tetanus groove −3.1, drop −3.5,
   Kuru groove −2.2, finale −2.5 dB. The rejected tracks: Lake Nyos −5.1, Leprosy −4.3 (the bass hid behind the
   kick, so nothing pulled the body forward).
2. **The bass has its own melody**: a pedal root with one answering note and a turn on beat 4, not root-on-the-kick.
3. **Hooks are 2-bar sung phrases with rests**, a modal "wrong" note, a unison double, and an answer (call and
   response). Short syncopated cells beat long legato lines.
4. **Organic offbeat percussion** (riq, tambourine, shaker) with real ghost notes; a one-beat stop before every drop.
5. Kuru's band balance (re loudest octave band): 125 Hz −4, 250 −12.7, 1 k −11, 2 k −16.4, 4 k −19.9, 8 k −25 dB;
   crest 11-12.6 dB; side/mid −10 to −21 dB, mono below 120 Hz.

These became the targets for all three previews; the measurements are in `qa_report.json` and below.

## Common structure (built for the future opening line)

| Bars | Time | Purpose |
|---|---|---|
| 1-2 | 0 - ~3.5 s | **Narration bed**: the full groove from sample 0 (kick, bass, hats), the hook only teased (softer, filtered) so the voice can sit on top. Integrated loudness here is 0.3-1.3 LU under the rest. Planned line: *"In 2020, a deadly virus swept across the world."* |
| 2, beat 4 | | **Pre-title stop**: V1 the band stops and the monitor flatlines; V2 snare fill + short whoosh; V3 total silence, only the notification "ding-DING" |
| 3, downbeat | V1 3.636 s · V2 3.692 s · V3 3.582 s | **TITLE ACCENT** for the "COVID-19" reveal: sub boom + crash + the full hook |
| 3-6 | | Hook call and answer, twice |
| 6, beat 4 | | Fill (V1 clap roll, kick drops; V2 disco tom fill; V3 32nd bass stutter + clap roll) |
| 7-8 | | Payoff: hook with octave double / arpeggio / tambourine, the biggest bar |
| 9, downbeat | V1 14.545 s · V2 14.769 s · V3 14.328 s | Final hit, ring-out to 15.000 s |

Every note, cue, chord, kick and beat (with its 60 fps frame number) is exported to `cues/<NAME>_BEATS.json`.

## The three versions in detail

### 01 LOCKDOWN GROOVE (132 BPM, F minor)
- **Lead riff** (sinister square/saw lead, staccato, rests on purpose): `F~ .F A♭~ .G | F . C~ E♭~ .F` →
  answer `G♭~ .F E♭ D♭ | C~~` (the Phrygian G♭ is the "wrong" note). The second answer turns on E♮ (harmonic
  minor). Bars 7-8 climb a C7 arpeggio into the final F.
- **Bass**: a galloping "e-AND-a" roll between the kicks with an octave pop on the 'a' (given its own octave-down
  sub so the low end doesn't thin out) and a melodic turn on beat 4.
- **Monitor tone**: a soft C6 sine blip, low-passed at 4.5 kHz, used *musically*: offbeat blips under the narration,
  one flatline beat before the title, two answers to the riff in bar 4. Never a repeated alarm.
- Drums: punchy long-bloom kick (tuned F), layered 909-style + real clap, snare on 2/4, swung real hats, shaker,
  tambourine in the payoff, clap roll fill. Chords: Fm, G♭, Fm, G♭|C, Fm, D♭|C, Fm, G♭|C → Fm.

### 02 NOSTALGIA 2020 (130 BPM, D major / B minor)
- **Hook**: short-short-LONG cells whose long note lands on the 'a' of beat 1 (an anticipation): `D-E F♯~ E |
  D-E A~ F♯`, sung by a warm chorused poly-synth and doubled by a real TX81Z FM piano. Peaks on C♯6 in bar 5,
  chromatic lift B♭-B-C♯-D in bar 8.
- **Harmony**: F♯m7, Bm7 (under the voice), **Gmaj7 on the title hit**, Aadd9, F♯m7, Bm7, Gmaj7, **Gm6** (borrowed
  minor iv: the bittersweet twist) | A → **D**. The home chord sounds only on the final hit: hope.
- **Bass**: octave disco bass that never lands on the kick (high on the offbeats, a chromatic approach on the last
  16th of each bar); its sub blends at-pitch and octave-down so it carries on a phone without fighting the kick.
- Drums: round disco-house kick, clap + snare, open-hat offbeats, swung 16ths with ghost snares, tambourine,
  snare fill + whoosh into the title, tom fill into the payoff. Pumping pad and FM-piano stabs on the off-16ths,
  an arpeggio in the payoff. No piano intro, no slow build: the groove starts at sample 0.

### 03 PANDEMIC BOUNCE (134 BPM, G minor)
- **Hook = notification**: a stylised phone "ding-DING" (real glockenspiel + soft FM bell, high-passed) rises a
  fourth D6→G6; the lead sings the same fourth as syncopated pickups, "da-DUM da-DUM da-da-DUM-dum"
  (D-G | D-G | B♭-A-G-F), entering on the '&' so kick and bass own every downbeat. The ding plays alone over total
  silence before the title, answers the hook in bar 4, echoes in the payoff and closes the final hit.
- **Bass**: a rubbery bounce bass (each note drops ~5 semitones onto its pitch in 22 ms) on the 'a' of 1, '&' of 2,
  'a' of 3 and '&'/'a' of 4: it never touches the kick. 32nd stutter at the end of bar 6.
- **Soft electronic pulse** on the offbeat 8ths, dark organ/saw stabs on the downbeat and the 'e' of 3 plus a lone
  stab on the last 16th of each 2-bar phrase, a 2-bar cross-rhythm clave, shuffled real hats.
- Chords: Gm, Gm, Gm, E♭|D, Gm, E♭|D, Gm, Cm|D → Gm.

### Why there is no breath sound in V3
The brief allowed "a short processed breath sound" as an experiment. Channel history forbids it: every synthesised
breath, chant, laugh or scream was rejected as robotic (CLAUDE.md §4 "Never", §9; Pied Piper V1, Brazen Bull V1).
V3 therefore uses the two other suggested elements (the notification and the soft pulse). If a breath is wanted,
a **real recording supplied by the user** can be sliced onto the grid in the full version (as with the Kuru laughs).

## QA (measured on the delivered WAVs; `python3 source/qa.py`, `engine/audio/grit_check.py`)

| | 01 Lockdown | 02 Nostalgia | 03 Bounce | Reference / target |
|---|---|---|---|---|
| Integrated loudness | −13.02 LUFS | −13.02 | −13.00 | matched; −13 for previews |
| Narration bed (bars 1-2) / main | −13.24 / −12.98 | −14.04 / −12.73 | −13.76 / −12.78 | bed quieter |
| Short-term max | −12.64 | −12.44 | −12.43 | |
| True peak | −1.35 dBTP | −1.35 | −1.35 | ≤ −1.2 |
| Clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 | 0 |
| Mono fold-down | −0.06 LU | −0.33 | −0.10 | ≈ −0.4 or better |
| Low-end side (below 120 Hz) | −64 dB | −42 dB | −60 dB | mono |
| Stereo correlation | 0.985 | 0.914 | 0.976 | |
| Phone-speaker proxy loss | −5.0 LU | −4.4 | −5.2 | |
| `off_gap` (bass between kicks) | −2.5 dB | −3.6 | −2.6 | DP/Tetanus/Kuru −1.5 to −3.5; rejected −4.3 to −5.1 |
| Crest factor | 11.8 dB | 12.1 | 11.9 | 11-12.6 |
| Bands 125 / 250 / 1 k / 2 k / 4 k (re loudest) | −4.1 / −12.3 / −10.0 / −14.5 / −18.8 | −3.1 / −10.6 / −11.4 / −14.2 / −18.6 | −6.3 / −13.3 / −10.3 / −16.8 / −20.3 | Kuru −4 / −12.7 / −11 / −16.4 / −19.9 |
| Grit (median / worst 1 s) | −25.9 / −21.7 dB | −23.3 / −20.8 | −25.1 / −22.8 | ≤ −21 median |

Fixes made while testing (kept here so they are not repeated): the first V1 bass was ducked on the 16th after each
kick (`off_gap` −6.3: no bounce) → lighter, faster sidechain; octave pops needed an octave-down sub (`sub_split`);
V2 had a bass note on the kick and a hot 125 Hz band → riff rewritten off the kick, sub blended at-pitch +
octave-down; note tails truncated at the end of a clip caused clicks that were exposed at the stops → every clip
now ends with a 3 ms cos² taper.

**Originality** (`source/melody_lab.py` → `melody_lab.json`): each version's hook was chosen from three candidates
by chord fit, syncopation, self-repetition and breathing room. The longest run of identical (interval, rhythm)
steps shared with the DP, Tetanus and Kuru hooks is 1-3 (no quotation; the 3 is V2's generic stepwise
"F♯-E-D-E" turn, which Kuru's H2 also has at another pitch before the two diverge). Between the three versions:
1-2. Melodies, basslines, drum patterns, keys, tempos and palettes are all different.

Honest limits: I cannot listen. Everything above is measured, not heard. Danceability, catchiness and the exact
character of the sounds need your ears.

## Rebuild

```bash
bash setup/setup_env.sh && source setup/env.sh        # numpy/scipy/numba/pyloudnorm, VCSL (VCSL_DIR)
cd episodes/covid19_2020/music/hooks/source
python3 render.py all                                 # ~10 s per hook -> ../COVID19_HOOK_0N_*.wav + ../cues/
python3 render.py 2 --stems /tmp/stems                # optional per-track stems (not committed)
python3 qa.py                                         # -> ../qa_report.json
python3 melody_lab.py                                 # -> ../melody_lab.json
python3 viz.py 1 /tmp/stems /tmp/v1.png               # spectrogram + stem lanes
```
Rendering is deterministic (seeded humanisation, fixed oscillator phases): the same source gives the same file.

Source map: `hook_1.py` / `hook_2.py` / `hook_3.py` (the compositions), `instruments.py` (drums, basses, leads,
monitor, notification, pulse), `synthcore.py` (PolyBLEP oscillators, ladder filter, envelopes, chorus, delay),
`samples.py` (VCSL loader with measured tuning), `dsp.py` (frozen from Tetanus), `song.py`, `parts.py`, `mix.py`
(per-track chain, sidechain, sends, master to −13 LUFS / −1.35 dBTP), `render.py`, `qa.py`, `groove.py`.
