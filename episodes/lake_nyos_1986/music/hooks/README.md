# THE KILLER LAKE (Lake Nyos, 1986) — three 15-second hook previews

Music only, as the brief asks: no animation and no full soundtrack until you choose. Each preview starts on its
hook at sample 0 and ends on a final hit, so it is a complete 8-bar statement. The chosen one will be extended to
about 62 s using **only its own material** (house rule; see "Extension plan").

| File | Tempo / key | Length | Loudness | True peak | Personality |
|---|---|---|---|---|---|
| `LAKE_NYOS_A_CURSED_LAKE.wav` | 134 BPM, D minor, swing 0.54 | 15.200 s | −13.0 LUFS | −1.35 dBTP | balafon call, bamboo-flute answer, rhythmic CO2 bubbles, bounce bass |
| `LAKE_NYOS_B_MIDNIGHT_CAMEROON.wav` | 130 BPM, G minor, swing 0.52 | 15.600 s | −13.0 LUFS | −1.35 dBTP | Makossa bass guitar, two clean electric guitars, tenor-sax section |
| `LAKE_NYOS_C_INVISIBLE_DEATH.wav` | 138 BPM, F minor, straight | 15.000 s | −13.0 LUFS | −1.35 dBTP | octave-jumping wooden motif, rolling 16th bass, the descending "gas" flute |

All three: 48 kHz / 24-bit stereo PCM, TPDF dither, integrated loudness matched to −13.0 ±0.02 LUFS, the same
mixer and master chain (`source/song.py`), so only the music differs. No voices, no samples of people, no drones,
no metallic textures. Every note is logged in `cues/<X>_CUES.json` (downbeats, sections, cues, kicks, every
melodic note with time, pitch, length and velocity) for the later film sync.

---

## What I took from the study (Kuru Jungle Dance V2, Tetanus, Dancing Plague, Possessed Nuns)

I read their score and instrument code (`archive/episodes/kuru_laughing_death/kuru/v2/score.py`, `wind.py`;
Tetanus `SOUNDTRACK_README.md` and `instruments.py`; Possessed Nuns `score.py`; the PTSD V3 study that measured
DP, Tetanus and Kuru side by side) and measured them with the same tool as our previews (`source/qa.py --refs`,
8-bar windows).

| | Kuru V3 groove | Tetanus groove | Possessed Nuns | Dancing Plague drop | **A** | **B** | **C** |
|---|---|---|---|---|---|---|---|
| Kick sub bloom (ms to −12 dB) | 105 | 244 | 336 | 231 | **225** | **273** | **193** |
| Bass after the kick vs offbeat (dB) | −6.5 | −7.8 | −4.8 | −5.0 | −10.3 | −13.7 | −7.3 |
| Side / mid (dB) | −17.3 | −11.9 | −10.2 | −21.2 | −17.5 | −14.6 | −17.5 |
| Octave 63 / 1k / 4k / 8k (dB rel.) | −2.5 / −13.2 / −23.3 / −27.3 | −2.2 / −12.0 / −19.3 / −27.9 | −5.1 / −8.4 / −9.0 / −15.9 | −0.8 / −21.0 / −22.6 / −24.2 | −1.6 / −14.3 / −20.7 / −28.1 | −2.1 / −11.9 / −23.2 / −29.0 | −2.2 / −16.2 / −23.6 / −25.1 |

What made them work, and what each preview does with it:
1. **A kick you feel** (a long sub bloom, 105–336 ms). Our recent tracks had a 27 ms "click" kick (PTSD study).
   All three previews use the Tetanus long-bloom kick, tuned per key (A: A1, B: G1, C: A♭1), high-passed so no
   energy is wasted below 40 Hz (an early C draft had a 31 Hz band of −8 dB; fixed to −30).
2. **The bounce**: the bass lives between the kicks and is side-chained to them. A: offbeat bounce with an octave
   pop. B: a melodic Makossa walk (the brief wants it "moving"), side-chained gently (6 dB). C: rolling 16ths on
   the three gaps between kicks, side-chained hard (12 dB).
3. **Hooks are phrases, not gestures**: held notes, rests, a repeated note, a leap and a step back (Tetanus: three
   clenched notes then a leap; Kuru: a minor-sixth sigh; DP: 3-1-2-2-4 with long notes).
4. **A "wrong" note as the fingerprint** (DP's Phrygian E♭, Tetanus's D♯, Nuns' E♭→A cadence). A: the same tune
   over E♭ (its A becomes a tritone) and an A7♭9 "sunken" call. B: maj7 and ♯9/♭9 landing notes. C: the Phrygian
   D♭ neighbour and a G♭ (♭II) bar.
5. **Call and response between instruments** (pipe↔band in DP, flute↔laughter in Kuru, CLANG gaps in Tetanus).
6. **Organic off-beat percussion** (riq, congas, cajón, frame drum, darbuka) leaning on the "&" and "a".
7. **Stops paid off on the next downbeat** (DP and Nuns freezes, Tetanus's one-beat kick drop).

---

## A — THE CURSED LAKE (134 BPM, D minor)

**Idea.** One sunny, playground-simple balafon riff that never changes its rhythm while the harmony under it sinks
F → Dm → E♭ → A7(♭9). The same tune turns from cheerful to wrong, the way the gas settled on villages that looked
exactly the same. The bamboo flute answers each call with a three-note sigh whose last note lands lower each time
(C6 → F5 → E♭5 → C♯5). CO2 bubbles, tuned to the chord, answer both on the last 16ths of each bar.

```
CALL  (balafon, bars 1/3/5)   D5 . A5 A5 . F5 A5 . C6 . A5 G5 . F5 . .   + bubbles on 15, 16
ANSWER (flute, bars 2/4/6)    . . D6~ . C6 A5 <long: C6 | F5 | Eb5>  . .  + three rising bubbles
CALL sunk (bar 7, A7b9)       C#5 . A5 A5 . F5 A5 . Bb5 . A5 G5 . E5 . .  (flute joins in unison)
BAR 8                         D6 . C6 A5 Bb5 A5 G5 F5 E5 . C#5 . | STOP: only bubbles rising | -> FINAL HIT Dm
Harmony  F | C | Dm | Bb | Eb | Eb | A7b9 | A7b9 || Dm
```

| Layer | Pattern (16ths 0–15) |
|---|---|
| Kick (Tetanus kick, A1 tail) + frame drum | 0 4 8 12 |
| Clap + cajón | 4 12; cajón ghosts 7 15 |
| Bounce bass (Kuru engine) | 2 3(ghost) 6(octave pop) 10 11(ghost) 13(fifth) 14 |
| Congas | open 2 3 · mute 5 · tumba 6 · mute 7 · open 10 11 · mute 13 · tumba 14 · quinto 15 |
| Shaker 16ths (accent on the "&"), soft hats 2 6 10 14 | from bar 1 |
| Log drum 0 3 6 10 13, cabasa, bongo martillo | from bar 3 |
| Frame-drum hand accents | from bar 5 (thickens as it darkens) |
| Low marimba ostinato | 0 3 5 8 11 14 (chord ladder) |

**Development within 15 s:** bars 1–2 sunny; 3–4 same riff, now minor; 5–6 the E♭ bars (the flute shadows the
call an octave lower, hand drums join); 7 the riff itself sinks; 8 unison run, one-beat stop, final hit.

## B — MIDNIGHT IN CAMEROON (130 BPM, G minor)

**Idea.** A Makossa band at midnight on a modern club floor. The bass guitar is the star: it walks through every
chord with chromatic approach notes, pops and ghost notes. A muted "chika" rhythm guitar (left) interlocks with a
high clean lead (right); a tenor-sax section stabs phrase ends. The darkness is harmonic: the lead keeps landing
on the major 7th of E♭ and the ♯9/♭9 of D7.

```
LEAD (clean guitar; doubled by a soft pluck an octave up from bar 5). Enters on the "a" of beat 1.
Gm7     . . . D6 D6 . F6~ . D6 C6 Bb5~ . C6 . G5~ .
Cm7 F7  . . . C6 C6 . Eb6~ . C6 Bb5 A5~ . F5 G5 A5 .
Ebmaj7  . . . D6 D6 . F6~ . D6 C6 Bb5~ . G5 . Bb5~ .
D7#9    . . . C6 C6 . F6~ . Eb6 D6 C6 A5 F#5~~~
(bars 5-8 repeat with a new answer in bar 6 and a squeezed climax in bar 8)
BASS (Gm7)  G1 . x G2 F2 x G2 D2 | G1 . x Bb1 C2 x D2 B1->(Cm7)
BAR 8: beat 4 breaks: the sax section falls off, the bass slides down; FINAL HIT on G minor
```

| Layer | Pattern |
|---|---|
| Kick (Tetanus kick, G1 tail) | 0 4 8 12 |
| Clap (tight solo claps + snap) | 4 12 |
| Hats (VCSL, low-passed 10.5 kHz) | 16ths, accent on the "&"; open hat on the "a" of 4 every second bar |
| Rim (claves) | 3 10, plus 6 every second bar |
| Congas (from bar 3) | quinto 2 · mute 3 · open 6 · quinto-mute 7 · quinto 10 · open 11 · tumba 13 14 |
| Funk bass (finger-style synth) | a different line per chord, root on 1, pops on 3, approach note on 15 |
| Rhythm guitar | 16th arpeggio over chord tones, accents (open) 2 3 6 10 11 14, the rest palm-muted |
| Tenor-sax section (VCSL samples, 3-note voicings) | "ba-DAP" on 14–15 of bars 2, 4, 6; a 2-note reed answer at the start of bars 3 and 7; the fall in bar 8 |
| Dark pad (low-passed saws, side-chained) | from bar 3 |

**Variation every two bars** (as asked): open hat on the "a" of 4, an extra rim on 6, a different bass fill
(bars 4 and 6), a sax answer, and a new lead answer in bar 6.

## C — THE INVISIBLE DEATH (138 BPM, F minor)

**Idea.** Hypnosis. A low wooden motif in dotted 8ths (3+3+3+3+2+2) jumps octaves against the four-on-the-floor,
and a rolling bass fills every 16th between the kicks. The bamboo flute asks short questions (C–D♭–C, the
Phrygian neighbour); an ocarina answers with a sigh. In bars 5–7 the flute plays **the gas**: a chromatic line
sliding down from C6 to F5 in a limping 2-1-2-1-2-2-1-3 rhythm, doubled quietly an octave below. Two silences (an
8th at the end of bar 4, two beats at the end of bar 8) are each paid off by an impact (timpani tuned to F, sub
drop, clap, open hat).

```
WOOD (marimba + modal wood + log drum), steps 0 3 6 9 12 14:
  Fm  F3 F4 C4 Ab3 F4 G4 | Db  Db3 Db4 Ab3 F3 Db4 Eb4 | Gb  Gb3 Gb4 Db4 Bb3 Gb4 F4 | C7b9  C3 C4 G3 E3 Bb3 Db4
FLUTE / OCARINA
  bar 1  . . . . . . . . C5 . Db5 C5~ . . Ab4 .          (question)
  bar 2  ocarina: . . . . Ab5 . G5 F5~~                  (answer)
  bar 3  . . . . . . . . F5 . Gb5 F5~ . . Db5 .          (question, a third higher)
  bar 4  . . E5 . Db5 Db6~ . C6~~~ . G5 | GAP            (octave jump, then an 8th of silence)
  bar 5  C6 . B5 Bb5 . A5 Ab5 . G5 . Gb5 F5~~~           THE GAS (after the IMPACT)
  bar 6  . . . . F4 F5~ . Eb5 Db5 C5~~~                  the cry: octave leap F4 -> F5 (over Gb)
  bar 7  Bb5 . A5 Ab5 . G5 Gb5 . F5 . E5 Eb5~~~          the gas again, a step lower
  bar 8  Db5 . C5 Db5 . E5 C5~~ | SILENCE (2 beats) -> FINAL IMPACT Fm
Harmony  Fm | Fm | Db | C7b9 || Fm | Gb | Db | C7b9 || Fm
```

| Layer | Pattern |
|---|---|
| Kick (Tetanus kick, A♭1 tail) + bass-drum skin + frame drum | 0 4 8 12 |
| Clap + frame-drum "tak" | 4 12 |
| Offbeat accents: open/loose hat + tambourine | 2 6 10 14 |
| Shaker 16ths | accents on the "e" and "a" |
| Rolling bass (saw + sine, filter pluck) | every 16th that is not a kick; octave pops on 7 and 15 |
| Darbuka run | bars 3 and 7, steps 9 11 13 15 |
| Toms falling into the gap | bar 4, steps 10–13 |

---

## Measured QA (`qa_report.json`; I cannot listen, so these stand in for the ear)

| | A | B | C |
|---|---|---|---|
| Integrated loudness | −12.98 LUFS | −12.98 LUFS | −13.01 LUFS |
| Short-term (3 s) min / max | −13.1 / −12.5 | −13.6 / −12.6 | −14.7 / −12.6 (the silences) |
| True peak (4× oversampled) | −1.35 dBTP | −1.35 dBTP | −1.35 dBTP |
| Limiter gain reduction max / p99 | 2.3 / 0.7 dB | 1.7 / 0.4 dB | 2.8 / 0.9 dB |
| Glue compressor max | 0.5 dB | 0.5 dB | 0.4 dB |
| Grit (house check), median / worst 1 s | −23.3 / −18.3 dB | −23.5 / −21.4 dB | −28.0 / −22.8 dB |
| Mono fold-down loss | −0.14 LU | −0.28 LU | −0.18 LU |
| Energy above 11 kHz (share) | −32.1 dB | −41.5 dB | −36.7 dB |
| Lead pitch vs score (pYIN) | flute median +0.6 ct, p90 11 ct | guitar median +0.6 ct, p90 21 ct | flute median +0.6 ct, p90 11 ct |
| Bass through a 300 Hz–8 kHz "phone" filter | −31.6 dB (leads −25/−28) | −24.4 dB (lead −21) | −26.3 dB (flute −27) |
| Re-render | bit-identical (md5 checked) | bit-identical | bit-identical |

Notes on the checks:
- The house grit target is a median at or below about −22 dB: all three pass. The per-stem readings of the
  balafon and guitars are high because short plucked and struck notes have decaying partials that the metric
  counts as "non-tonal"; in the mix they sit with the clean group.
- The click scan flags transients in some stems; I measured each flagged burst against the mix's own high end at
  that moment: A's bass at −91 dBFS (inaudible), C's bass and wood 17–20 dB under the mix (note attacks), and B's
  bass pop in bar 7 4 dB under the mix's highs (a deliberate slap "pop", not a discontinuity).
- The sax pitch line above (+500 ct in the raw report) is a chord-reading artefact: the sax plays 3-note voicings
  and pYIN picks the middle note. Each sax zone was checked note by note: +0.6 cent.
- Bugs found and fixed while measuring: the funk-bass synth gave notes random saw/sine phases (bar levels varied
  by 4.5 dB; now ±0.5 dB); C's kick tail at F1 put most of its energy below 45 Hz (moved to A♭1); A was sub-heavy
  and dark, and its bass did not read on a phone (sub high-passed, parallel harmonic drive added, shakers raised).

---

## Extension plan (to about 62 s, after you choose; only the preview's material)

| Version | 62 s form (bars) | How it grows without new themes |
|---|---|---|
| A (134 BPM, bar 1.791 s, 35 bars = 62.7 s) | hook 1–8 → groove 9–16 (call/answer with full percussion, log-drum solo answers) → **darkening** 17–24 (the riff over E♭ and A7♭9 for 8 bars, bubbles thicken into a rhythmic "boil", flute low shadow) → stop-time freezes 25–26 (bubbles only, then the riff alone) → **climax** 27–34 (call and answer in unison, octave-up balafon) → final hit bar 35 | the riff never changes rhythm; only the harmony sinks further each section (the story) |
| B (130 BPM, bar 1.846 s, 34 bars = 62.8 s) | hook 1–8 → verse 9–16 (bass solo fills, guitars swap roles) → break 17–18 (bass + kick + sax stabs only) → drop 19–26 (lead doubled by sax in unison, pad up) → second break 27 → final chorus 28–33 → hit 34 | the 4-bar loop and the variation-every-two-bars rule carry it; the sax section gets the hook once |
| C (138 BPM, bar 1.739 s, 36 bars = 62.6 s) | hook 1–8 → groove 9–16 (motif inverted every 4 bars) → gas 17–24 (the descending line, each pass a step lower: C6, B♭5, A♭5, G5) → silence + impact 25 → **climax** 26–33 (motif doubled by balafon an octave up, rolling bass opens its filter) → last gas + final impact 34–36 | gaps and impacts at every phrase end; the gas line is the climax melody |

Mechanically: each `score_X.py` builds the 8 bars in a loop over `bar`, so the full version is a new
`full_X.py` next to `hooks/` that calls the same players with a longer progression and section table; mixer and
master are shared (`song.py`). The previews themselves stay untouched.

## Rebuild

```bash
source /home/user/123forwhy/setup/env.sh                    # VCSL_DIR (setup/setup_env.sh installs it)
cd episodes/lake_nyos_1986/music/hooks/source
python3 render.py all --stems     # the three previews (about 4 s each) + cues/ + stems/ (stems are git-ignored)
python3 qa.py a b c --refs        # -> ../qa_report.json (reference WAVs: see LN_REF in qa.py)
python3 melody_lab.py             # -> ../melody_lab.json (candidate metrics)
python3 render.py a --cand 2      # render a rejected candidate (see CANDIDATES.md)
python3 viz.py a out.png          # spectrogram + stem activity + piano roll
```
Engine (`source/engine/`): copied unchanged except cache paths from the PTSD V3 "Old Magic" stack (Kuru V1/V2
`dsp`, `samples`, `kinst`, `wind`; Tetanus `tet_dsp`, `tet_inst`; DP `dp_engine`) and the approved PTSD V3 B
"Haunted Dance" (`hd_dsp`, `hd_inst`). New for this episode: `lninst.py` (electric guitar waveguide + amp/cab +
chorus, VCSL tenor-sax sampler measured with pYIN, finger-style funk bass, rolling bass, tuned CO2 bubble, pad,
impact, VCSL hats/timpani/woodblock loader). Scores: `score_a.py`, `score_b.py`, `score_c.py`; players:
`players.py`; mixer + master: `song.py`.

## Honest self-critique

- **I could not listen to any of this.** Everything above is measured or reasoned; please judge with your ears.
- **B's guitars and bass are synthesised** (waveguide string, amp and cab model; saw/sine bass). They have pick
  position, pickup comb, palm mutes, slides, vibrato and chorus, but they are the most likely of all the
  instruments to sound "synthetic" next to the sampled balafon, marimba, recorders and sax. If they do, the
  composition stays and only the instrument renderer changes.
- **A's 2 kHz octave is lower than Kuru's** (−24 vs −19 dB): a xylophone bar has almost no second harmonic, so the
  balafon is bright at 4 kHz but hollow at 2 kHz. A +3.5 dB lift is already applied; more would start to honk.
- **C is the most minimal harmonically** (a hypnotic motif over one-bar chords). If it feels static, the next
  step is a counter-line in the ocarina during the gas bars.
- The bubbles in A are synthesised (a rising sine chirp tuned to the chord). They sit 13 dB under the balafon on
  the phone filter; if they read as "cartoon", drop the `bubble` track by 3–4 dB.
