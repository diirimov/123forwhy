# STOCKHOLM SYNDROME — 1973 · Phase 1: three 15 s hook previews

Status: **awaiting the user's choice.** No full soundtrack and no animation until one direction is selected.

| File | Tempo / key | Identity in one line |
|---|---|---|
| `STOCKHOLM_01_CRIMINAL_DISCO.wav` | 132 BPM, A minor (Dorian, chromatic D♯, E7♯9), swing 0.54 | A bank robbery on a 1970s dance floor: the **telephone rings on the first downbeat**, in key and in time, and later answers the analog lead. Funk octave bass, wah "chicken-scratch" guitar, disco strings with rips, Syndrum fill |
| `STOCKHOLM_02_HOSTAGE.wav` | 134 BPM, C♯ minor (Phrygian D), swing 0.51 | Dark, hypnotic, bouncy: the **police siren's two-tone fourth (G♯→C♯) is the hook**. A rolling 16th bass leaves a gap at the end of every bar, and a **heartbeat "lub-dub"** fills it and pulls into the next kick |
| `STOCKHOLM_03_TRUST_THE_ENEMY.wav` | 130 BPM, G Dorian → G **major** at the end, swing 0.57 | Captor and hostage in conversation: a cautious G-minor **call on plucked harp + clav**, answered by the **same rhythm and shape in C major** on a warm vintage synth. **Rotary-dial** wind-ups and pulses are played as percussion; the final hit turns to G major (the hostage trusts the captor) |

All three: 15.000 s, 48 kHz / 24-bit PCM stereo, −13.0 LUFS integrated, −1.35 dBTP, no voices and no speech.

## What was studied first

Before writing I read the source of the reference tracks and measured their masters with the house groove
meter (`source/groove.py`, 8-bar windows). Sources: **Dancing Plague** (`archive/.../DANCING_PLAGUE_1518_EXTENDED.wav`,
`engine/audio/dp_engine/song.py`), **Tetanus** (`claude/festive-mendel-i3r3yb`: `score.py`, `instruments.py`,
`TETANUS_MUSIC_ONLY.wav`) and **Kuru** (`archive/.../KURU_JUNGLE_DANCE_V3.wav`, `v2/score.py`). The engine is the
COVID-19 hook engine (the most recent hook set the user approved), extended for this episode.

| | DP hook / drop | Tetanus groove / drop | Kuru V3 / finale | **01** | **02** | **03** |
|---|---|---|---|---|---|---|
| `off_gap` (bass between kicks vs on kicks, 40-250 Hz) | −3.4 / −3.1 | −2.9 / −3.5 | −3.1 / −2.5 | **−3.1** | **−1.9** | **−2.1** |
| crest (dB) | 11.8 / 9.9 | 12.5 / 12.8 | 12.9 / 11.1 | 12.4 | 12.2 | 11.7 |
| band 125 / 250 Hz (re 63 Hz) | −5.1 / −9.5 | −7.2 / −13.6 | −4.6 / −14.2 | −2.8 / −8.5 | −6.5 / −12.1 | −7.1 / −14.0 |
| band 1 k / 2 k / 4 k | −15.8 / −18.0 / −19.9 | −8.4 / −10.4 / −17.1 | −11.0 / −16.7 / −20.0 | −9.8 / −11.1 / −18.4 | −13.4 / −13.3 / −17.5 | −11.9 / −15.7 / −20.4 |

What the three references share, and what all three previews keep: the full groove from sample 0; a bass that
plays **between** the kicks (rejected tracks measured −4.3 to −5.1 dB here); a 2-bar sung hook with rests and a
"wrong" note; offbeat organic percussion with ghost notes; a one-beat stop before the big downbeat.

## Common structure (built around the future opening line)

| Bars | Purpose |
|---|---|
| 1-2 | **Narration bed**: full groove from sample 0, the signature *sound* immediately (ring / siren yelp / brass stab + call), but the lead melody is held back or teased softly. The voice band (300 Hz-3 kHz) is 4-5 dB lower here than in the hook; integrated loudness of the bed is about 1 LU under the rest |
| 2, beat 4 | **Stop**: V1 the phone rings alone + string rip; V2 heartbeat alone while the siren passes (glides down); V3 the rotary dial winds and returns alone |
| 3, downbeat | **Title accent** (sub + crash): V1 3.636 s · V2 3.582 s · V3 3.692 s |
| 3-6 | hook call and answer, twice, with a variation |
| 6, beat 4 | fill (V1 Syndrum "pew" toms, V2 clap roll + heartbeat, V3 toms + dial pulses) |
| 7-8 | payoff: the biggest two bars |
| final hit | V1 14.545 s (Am add9 + ring) · V2 14.328 s (C♯m + siren yelp) · V3 14.308 s (**G major** + harp glissando) |

Every kick, beat, chord, cue and melody note (with its 60 fps frame number for beats) is in `cues/<NAME>_BEATS.json`.

## The three versions in detail

### 01 CRIMINAL DISCO (132 BPM, A minor)
- **0.000 s**: the phone rings with the first kick, funk bass and wah guitar. The ringer is modal synthesis of two
  small steel gongs **tuned to A5 and E6** (chord tones), the clapper strikes on **32nd notes** (17.6 per second,
  close to a real 1970s ringer), low-passed with the 3.4 kHz zone tamed, so it rings warm, not piercing. It is
  4 sixteenths long (0-0.45 s); the voice can enter at about 0.5 s.
- **Lead hook** (three-oscillator analog mono lead with portamento):
  `. . A4 C5 | E5~ D♯5 E5 | G5~~ E5 | D5~ C5 D5` → `E5~~ . C5 . A4~ | [RING RING] . C5 D5 D♯5`.
  The D♯ lower neighbour and the creeping C-D-D♯ pickup are the "tiptoeing to the vault" gesture; the phone
  rings in the gap of every call. The answer climbs to A5 and twists on **E7♯9** (G♯ against G). Bar 8 climbs an
  E7 arpeggio to B5 and the portamento falls into the final A5.
- **Bass**: octave funk bass, never on the downbeat, octave pops on the '&', ghost on the 'a', a b3/♮3-9-5 turn on
  beat 4 (the third is major on D9 and Fmaj7 so it never rubs against the guitar).
- **Guitar**: Karplus-Strong electric guitar through a small amp and cabinet, 16th chicken-scratch (dead "chk"
  strokes and chord chops on the offbeats), an envelope wah opening on every chop. Rootless funk voicings
  (Am9 C-E-G-B, D9 F♯-C-E-A, E7♯9 G♯-D-G).
- **Strings**: a 1970s string section (5 detuned players per note with their own vibrato), sustained an octave
  above the lead from the title on, a **rip** up into the title and into the final hit, the lead doubled an octave
  up in the payoff.
- Drums: round disco kick, clap + snare, open hats on the '&', congas (tumbao), tambourine in the payoff,
  Syndrum fill. Chords: Am9|D9 ×2, Am9, Fmaj7, Dm9, E7♯9, Am9, Fmaj7|E7♯9 → Am(add9).

### 02 HOSTAGE (134 BPM, C♯ minor)
- **0.000 s**: kick + rolling bass + a siren **yelp** (a fast G♯4→C♯5 rise).
- **The siren as music**: a rounded "siren voice" (pulse + triangle through a formant band-pass, low-passed, no
  sawtooth edge) switches hi-lo C♯5/G♯4 on the beats under the narration, short and soft; in the stop it glides down
  like a car passing; in the payoff it doubles only the hook's fourths. Never a real alarm.
- **Hook** (dark FM-bell pluck with ping-pong delay): `C♯5 . . G♯4 C♯5 . E5 . | D♯5 . C♯5 B4 G♯4 . . B4`,
  the siren's fourth made syncopated. Second time it rises to G♯5. In bar 6 the cell **slides up a semitone onto D**
  (the Phrygian ♭II) before G♯7: the room tilts. A dark saw doubles it an octave below in the payoff.
- **Rolling bass**: every 16th that is not a kick ("K b b b"), octave pop on the 'a' of 2, a third on the 'a' of 3,
  and a **gap on the 'e' and '&' of beat 4** where the **heartbeat** plays lub (50 Hz) / dub (58 Hz) straight into
  the next kick. The last 16th is a chromatic approach (B♯ into C♯m, D above it as the Phrygian push).
- Drums: deep punchy kick tuned near G♯1, tight clap + snare, open hats on the '&', 16th hats, rim on the 'a' of 1,
  the '&' of 2 and the 'a' of 3, shaker, tambourine in the payoff, clap roll + heartbeat in the bar-6 fill.
- Chords: C♯m, A|B, C♯m, A, C♯m, D|G♯7, C♯m, A|G♯7 → C♯m; a dark sidechained pad from the title on.

### 03 TRUST THE ENEMY (130 BPM, G Dorian → G major)
- **0.000 s**: kick, sliding bass, clav and a vintage brass stab, with the call/response teased softly in bar 1.
- **Call and response in two beats**: CALL on a real concert harp (VCSL, levelled per note) doubled by a muted
  clav, `D5 . B♭4 D5 . F5 D5~` over Gm9 (cautious, minor); RESPONSE on a warm chorused poly-synth with
  portamento, **the same rhythm and shape a step higher in C major**, `E5 . C5 E5 . G5 E5~` over C9. Fear,
  answered by warmth, every bar. Bar 5 over E♭maj7 the response leans on the **Lydian A♮** (warm but wrong); bar 6
  D7sus4 → D7♭9 (F♯ and E♭); the payoff response peaks on **C6**; the last response ends on F♯ and resolves into a
  **G-major** final hit (B♮ where the whole hook had B♭) with a harp glissando: the hostage trusts the captor.
- **Rotary dial** (synthesised bakelite contact ticks and the wind-up ratchet): four return pulses close bar 1;
  in the stop the dial winds and returns "2" alone into the title; pulses on the 'a' of every beat in the payoff.
  A 1973 dial returns at about 10 pulses a second; a 16th at 130 BPM is 8.7 per second, so the real mechanism is
  almost in tempo. (The click detector flags none; the ratchet clicks are intentional.)
- **Playful bass**: a rubbery synth bass that climbs through each chord with slides (root, fifth, slide up, slide
  up to the octave or seventh), never on the kick.
- Drums: warm kick, clap + snare, swung 16th hats, funk ghost snares, bongos, open hat on the '&' of 4 only, tom
  fill. Brass chords under the response in the payoff.

## How the three differ

Different keys (A minor / C♯ minor / G Dorian → major), tempos and swing (0.54 / 0.51 / 0.57), bass concepts
(octave funk pops / rolling 16ths with a heartbeat gap / climbing slides), lead colours (resonant analog mono /
dark FM bell / harp + clav against a warm poly-synth), signature sounds (tuned telephone bell / two-tone siren
voice + heartbeat / rotary dial) and harmonic stories (dangerous E7♯9 / Phrygian ♭II tilt / minor turning major).
`melody_lab.json`: the longest run of identical (interval, rhythm) steps any hook shares with the Dancing Plague,
Tetanus, Kuru or COVID-19 hooks is 3 (01 with Kuru), and 1 between the three versions: no quotation.

## QA (measured on the delivered WAVs; `python3 source/qa.py`, `engine/audio/grit_check.py`)

| | 01 Criminal Disco | 02 Hostage | 03 Trust the Enemy | target |
|---|---|---|---|---|
| Integrated loudness | −13.01 LUFS | −13.01 | −13.00 | matched |
| Narration bed / main | −13.79 / −12.79 | −14.20 / −12.69 | −13.99 / −12.76 | bed quieter |
| True peak | −1.35 dBTP | −1.35 | −1.35 | ≤ −1.2 |
| Limiter gain reduction (max) | 1.4 dB | 2.0 | 2.6 | ≤ 3 |
| Clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 | 0 |
| Mono fold-down | −0.11 LU | −0.08 | −0.19 | ≈ −0.4 or better |
| Phone-speaker proxy loss | −4.2 LU | −4.3 | −4.9 | |
| `off_gap` / `bass_gap` | −3.1 / −2.1 dB | −1.9 / −4.3 | −2.1 / −5.1 | refs −1.5 to −3.5 |
| Crest factor | 12.4 dB | 12.2 | 11.7 | 11-12.8 |
| Grit (median / worst 1 s) | −21.8 / −20.7 dB | −21.8 / −20.2 | −23.2 / −21.4 | ≤ −21 median |

## Review and fixes before delivery

I cannot listen, so every decision is measured or checked on the score. An independent review of the three
scores (music theory, catchiness, brief compliance) found, and I fixed:
- V3's final hit originally landed 0.23 s before the end and was swallowed by the fade: it now lands on beat 4 of
  bar 8 (14.308 s) with 0.69 s of ring.
- Bass notes that rubbed against the guitar/pad voicings (V1 E♭ and A♭ over Fmaj7, F over D9; V2 a minor third
  over A and G♯7; V3 D♭ over E♭maj7 and F♯ under a held G); the V2 A/B/G♯7 bars had lost their sub.
- V1: the phone ring in the bar-6 stop was retuned to G♯/E over E7♯9; the sustained strings moved an octave above
  the lead so they no longer cover it; decorative bell "tings" that hit the lead's notes were removed; the opening
  ring was shortened for the voice.
- V2: the siren under the narration was a continuous tone; it is now short hi-lo notes.
- V3: Gm9 brass voicing without the A/B♭ semitone; the payoff no longer fills the call's rests; cowbell removed;
  the bass now climbs with slides so V3 no longer shares V1's octave-pop riff; the payoff response peaks on C6.
- Engine: Karplus-Strong tuning corrected for the loop filter's group delay (now within ±0.7 cent); harp samples
  levelled by RMS (the VCSL zones differed by 6 dB); the guitar's pick-scrape noise lowered and the cabinet
  darkened (grit).

Honest limits: everything above is measured, not heard. Whether the telephone, siren and dial read as intended,
and how catchy each hook is, needs your ears.

## Rebuild

```bash
bash setup/setup_env.sh && source setup/env.sh          # numpy/scipy/numba/pyloudnorm + VCSL (VCSL_DIR)
cd episodes/stockholm_syndrome_1973/music/hooks/source
python3 render.py all                                   # ~10 s per hook -> ../STOCKHOLM_0N_*.wav + ../cues/
python3 render.py 2 --stems /tmp/stems                  # optional stems (not committed)
python3 qa.py                                           # -> ../qa_report.json
python3 melody_lab.py                                   # -> ../melody_lab.json
python3 spectro.py ../STOCKHOLM_01_CRIMINAL_DISCO.wav /tmp/s1.png
```
Deterministic: the same source renders the same files.

Source map: `hook_1.py` / `hook_2.py` / `hook_3.py` (the compositions), `ss_inst.py` (new for this episode:
telephone bell, rotary dial, Karplus-Strong guitar with wah, string section and rip, analog mono lead, synth
brass, heartbeat, siren voice, bell pluck, Syndrum, VCSL conga/bongo/cowbell/harp/clav wrappers), and the COVID-19
hook engine copied unchanged except where noted: `instruments.py`, `synthcore.py`, `dsp.py`, `samples.py` (new
kits and a label-guided harp loader), `song.py`, `parts.py`, `mix.py`, `render.py`, `qa.py`, `groove.py`.

## Extending the chosen hook

The chosen preview becomes the ~60-65 s soundtrack using only that preview's material (its `hook_N.py` and
instruments), with variations every 4-8 bars, the stop/drop vocabulary above and the same QA, mastered to the
current house standard (−14 LUFS, ≤ −1.2 dBTP) with its full beat map.
