# GUINEA WORM (DRACUNCULIASIS) · Phase 1: three 15 s hook previews

Status: **awaiting the user's choice.** No full soundtrack, no narration and no animation until one version is
selected (the brief is logged in `../../FEEDBACK_LOG.md`).

| File | Tempo / key | Identity in one line |
|---|---|---|
| `GUINEA_WORM_A_PARASITE_GROOVE_15S.wav` | 134 BPM, G minor (harmonic minor: E♭, D7♭9), 16th swing 0.55 | **Call and response inside every bar.** A wooden marimba calls alone, skipping up the chord and **wriggling** on a semitone (`G B♭ D-E♭-D`); only then does the rubber bass rear up and answer between the kicks with a sliding octave **"da-WOOP . da-DUM"**; a talking drum bends up into every next call; a gang shouts "HEY!" |
| `GUINEA_WORM_B_CURSED_WATER_15S.wav` | 132 BPM, F minor, Fm D♭ B♭m G♭ (i VI iv ♭II), 16th swing 0.60 | **The water plays the hook.** Tuned water drops fall in dotted 8ths (3+3+3+3+4) against the kick and land every bar on a deep **"BLOOP"**; a thumb piano doubles them; tropical dembow cells, a rolling bass that sinks with the chords, sung "ah" fragments in an echo |
| `GUINEA_WORM_C_WORM_DANCE_15S.wav` | 136 BPM, A minor / harmonic minor, Am Am Dm E7♭9 · B♭ Am Dm E7♭9 (a B♭ Neapolitan shock), 16th swing 0.53 | **Perpetual motion.** A balafon never stops playing 16ths, and the tune is hidden **on the "e" of every beat**, a 16th behind the kick, so it limps and grins; a rolling K-B-B-B festival bass, agogo bell, "GO! GO!" and "WOO!" |

All three: exactly 15.000 s (720 000 samples), 48 kHz / 24-bit PCM stereo, −13.0 LUFS integrated, −1.35 dBTP, no
narration. Every voice is a **real human recording** (CC0, provenance and md5 in `../samples/vox_cc0/README.md`):
no TTS, no formant synthesis. The voices are on their own stems, so they can be swapped for recordings you supply.

## What was studied first

The three references in the brief were read as source and measured as masters with the house groove meter
(`source/groove.py`): **Kuru V2** (`archive/episodes/kuru_laughing_death/kuru/v2/score.py`: the bamboo-flute hook
`D5 . D5 B♭5 . . A5 . G5 A5 F5`, rhythm 2-1-3-2-1-1-4, and the rubber bounce bass that plays only between the
kicks), **Tetanus** (136 BPM, E harmonic minor, the "Lockjaw" hook with a gap on beat 4 of every second bar) and
**Dancing Plague** (the DP engine, EP01 reconstruction). The engine is the newest approved hook engine (the
CATAPLEXY hook set), copied into `source/` and extended for this episode (`gw_*.py`).

| | Kuru V2 groove | Tetanus | DP | **A** | **B** | **C** |
|---|---|---|---|---|---|---|
| `off_gap` (40-250 Hz between the kicks vs on them, dB) | −1.8 | −3.1 | −3.4 | **−3.3** | **−3.1** | **−3.5** |
| kick bloom on the kick stem (ms to −12 dB) | 96 (mix) | 107 | 46 | 119 | 130 | 83 |

What the references share, and all three previews keep: the groove from sample 0 (no intro), four-on-the-floor with
a tuned kick, a bass that moves **between** the kicks, a short hook with a "wrong" note, organic offbeat
percussion, a stop or fill that pays off on the bar 3 downbeat, the fullest bars at the end and a final hit with a
ring-out. Each preview has its own melody, bassline, rhythm cell and instrumentation (below).

| | A | B | C |
|---|---|---|---|
| Lead | VCSL marimba, three players (the call; an octave up from bar 5; an octave down in bars 7-8) | tuned water-drop model + VCSL Tanzanian kalimba (+ a plucked string) | VCSL balafon, hard mallets on the tune, soft on the ripple (+ xylophone) |
| Rhythm cell of the hook | skip `x . x x . x x .` (steps 0 2 3 5 6) | dotted 8ths 3+3+3+3+4 (steps 0 3 6 9 12) | straight 16ths, accent on the "e" (steps 1 5 9 13) |
| Bass | rubber bounce bass **only in the answer**: `da-WOOP . da-DUM` on steps 9 10 13 14, octave slide; under the call just a held sub pedal (felt, not heard on a phone) | deep rolling bass on the dembow cells 3 6 11 14, sinking roots F D♭ B♭ G♭ | stomp bass rolling K-B-B-B (steps 1 2 3 of every beat), octave "boing" |
| Drums | kick 49 Hz long bloom, clap + cajón on 2 and 4, djembe, shaker, congas, **talking drum** (a real quinto stroke, pitch-bent) | kick 52 Hz, rim + clap dembow (3 6 11 14), swung shaker, conga tumbao, bongos, water "rain" hat | short hard kick 55 Hz, clap + snare 2 and 4, agogo bell, tambourine, djembe, tom fill, snare roll |
| Voices | gang "HEY!", a leader's rising "AH" | sung "ah" fragments + ping-pong echo, reversed crowd "ooh" | gang "GO!", group "WOO!" |

## A · THE PARASITE GROOVE (134 BPM, G minor)

```
call (marimba, steps 0-7)                         answer (rubber bass, steps 9-15)
bar 1  Gm   G4 . B♭4 D5 . E♭5 D5 .                  G1 G2~ . F2 D2 .     ("da-WOOP . da-DUM")
bar 2  Gm   G5 . F5  D5 . E♭5 D5 .                  G1 G2~ | STOP: gang "HEY!" on beat 4
bar 3  E♭   B♭4 . E♭5 G5 . A♭5 G5 .                 E♭2 E♭3~ . D3 B♭2 .
bar 4  D7   A5 . F♯5 D5 . E♭5 D5 .  (D7♭9)          D2 D3~ . C3 | D3 C3 + "HEY!" on the '&' of 4
```
- The **wriggle** (a note, the semitone above, the note) ends every call: the worm. It is the 5th-♭6th over Gm and
  Cm, and root-♭9 over D7, the sinister turn of the harmonic minor.
- Call and answer never overlap: the bass is silent under the marimba (only a held sub pedal pumps there), so the
  wood speaks, then the worm rears up. The bass answer is doubled softly by a low marimba (G4-C4 region) so it
  reads on a phone speaker.
- From bar 3 a talking drum: low strokes on the 'a' of beats 1 and 2, and a rising bend on the last 16th of every
  bar (to G3, or A3 over D7) that pulls into the next call.
- Bars 5-8: a second marimba doubles the calls an octave up; bar 6 (Cm) a leader sings the bass's WOOP (a rising
  "AH" whose loudest part is G3); bar 7 a third marimba an octave down and log drum; bar 8 the gang joins the bass
  answer ("HEY! . HEY!") over a djembe roll.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the marimba call from sample 0 over kick, bass, clap, djembe, shaker |
| 1.119 | 1 | first bass answer (the WOOP) |
| 3.134 | 2 beat 4 | **STOP**: the band cuts, the gang shouts "HEY!" alone |
| 3.582 | 3 | title accent: crash + sub, full groove (congas, talking drum) |
| 6.940 | 4 | "HEY!" on the '&' of 4 into bar 5 |
| 7.164 | 5 | a second marimba an octave up |
| 10.075 | 6 | the leader sings the WOOP |
| 12.537 | 8 | the unison answer: bass + marimba + gang "HEY! . HEY!" + djembe roll |
| 14.328 | 9 | **final hit** on Gm + "HEY!", ring-out 0.67 s |

## B · CURSED WATER (132 BPM, F minor)

```
drops (+ kalimba an octave below), steps 0 3 6 9 | 12 (long drop + BLOOP on the root; on G♭ on the fifth)
bar 1  Fm   C6 . . A♭5 . . B♭5 . . G5 . . | F5 (bloop F3)     falling thirds: C-A♭, B♭-G, F
bar 2  D♭   C6 . . A♭5 . . B♭5 . . G♭5 . . | F5 (bloop D♭3)   G turns G♭: the curse creeps in
bar 3  B♭m  D♭6 . . B♭5 . . C6 . . A♭5 . . | F5 (bloop B♭2)
bar 4  G♭   D♭6 . . B♭5 . . C6 . . A♭5 . . | G♭5 (bloop D♭3)  C over G♭: the tritone
```
- The drop is a tuned bubble: its pitch closes **up** onto the note in about 18 ms (the "plink" everyone hears as
  water), with a tiny impact tick and a faint second bubble; bigger and lower = the "bloop".
- The tropical groove: four-on-the-floor kick with **dembow** cells on the rim and clap (steps 3 6 11 14), and the
  rolling bass plays the same cells, so drops, bass and rim share one 3+3+2 grid against the kick. Strong swing.
- i-VI-iv-♭II: the roots sink F → D♭ → B♭ → G♭ (the Neapolitan), which is what makes it uneasy.
- On G♭ the bloop sits on the fifth (D♭3): the bass already plays its leading note F2 on the '&' of 4 there.
  The "rain" drops are chord tones that never sit a semitone from the drop that is sounding.
- Bars 5-8: a glassy plucked string doubles the drops and bongos enter. In bars 5 and 7 the kalimba answers the
  bloop (C5 A♭4 G4, D♭5 B♭4 A♭4), and in bars 6 and 8 the "ah" fragments answer in two voices. Bar 6 adds a
  ripple before the bloop (G♭ . G♭ A♭ | F). In bar 7 the drops play in two-part harmony. In bar 8 the pad clears
  and a 32nd-note drip run falls into the final **push** on the '&' of 4.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | drop hook from sample 0, kick, rolling bass, rim/clap, shaker |
| 1.364 | 1 beat 4 | the first BLOOP |
| 3.182 | 2 beat 4 | **STOP**: only the bloop and an echoing "ah" fragment (water alone) |
| 3.636 | 3 | title accent: crash + sub; a reversed crowd "ooh" swells into it; congas and "rain" enter |
| 6.955 | 4 | "ah" fragment over the Neapolitan G♭; reversed "ooh" into bar 5 |
| 7.273 | 5 | plucked string doubles the drops, bongos; the kalimba answers the bloop (8.773 s) |
| 10.227 | 6 | the ripple before the bloop |
| 10.909 | 7 | the drops in two-part harmony, kalimba in octaves; kalimba answer (12.412 s) |
| 13.932 | 8 | 32nd-note drip run |
| 14.318 | 8, '&' of 4 | **final push** onto F minor (drops, bloop, kalimba chord, crash, last "ah"), ring-out 0.68 s |

## C · THE WORM DANCE (136 BPM, A minor)

```
each beat = [pedal, MELODY, pedal, fifth] in 16ths on the balafon; the melody notes:
bar 1  Am   A5  C6  B5  G♯5        a smirk that ends on the leading note
bar 2  Am   A5  E5  D♯5 E5         the answer slides in from a chromatic neighbour below
bar 3  Dm   A5  C6  B5  G5         bar 1's smirk over the iv chord (B Dorian, G natural, then G♯ in bar 4)
bar 4  E7   G♯5 B5  D6  F6         the E7♭9 arpeggio climbs (the worm rears up)
bar 5  B♭   B♭5 D6  C6  A5         SHOCK: everything a semitone up (Neapolitan)
bar 6  Am   the answer DISPLACED onto the "a" of each beat: the dance trips
bar 7  Dm   bar 3, xylophone an octave up     bar 8  E7  the climb + "GO! GO! GO!" + snare roll
```
- The pedal and the fifth are played with soft mallets and the melody with hard ones, so the tune jumps out of
  the ripple.
- Harmony i-i-iv-V7 | ♭II-i-iv-V7: the iv-V cadence (no VI chord), so it shares no cadence with A.
- Bass: K-B-B-B, the three 16ths after every kick (root, root, octave with a "boing"; the middle one lighter, so
  the kicks stay the accents on a phone), roots A1, D2, E2, B♭1; bars 7-8 add the fifth. Silent under the tom
  fill.
- From bar 5 a soft balafon an octave below the tune (left out wherever it would rub a semitone against the
  pedal). In bar 8 the shaker and tambourine drop out under the snare and djembe roll.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | balafon 16ths, kick and rolling bass from sample 0; the first melody note at 0.117 |
| 3.088 | 2 beat 4 | the balafon ripple and the bass stop for a **tom fill** (only the answer's last E5 is left) |
| 3.529 | 3 | title accent: crash + group "WOO!"; bell, tambourine, djembe enter |
| 6.176 / 6.618 | 4 | gang "GO!" "GO!" on beats 3 and 4 |
| 7.059 | 5 | **B♭ shock** (crash), xylophone doubles the tune |
| 9.161 | 6 | the tune trips onto the "a"; "GO!" on the '&' of 4 |
| 10.588 | 7 | Dm: crash, xylophone an octave up, the fullest bar |
| 13.235 | 8 | "GO! GO! GO!" + snare and djembe roll |
| 14.118 | 9 | **final hit** on Am + "WOO!", ring-out 0.88 s |

## QA (measured on the delivered files: `source/qa.py` → `qa_report.json`, table in `qa_table.txt`)

| | A | B | C | target / house |
|---|---|---|---|---|
| integrated loudness | −13.0 LUFS | −13.0 LUFS | −13.0 LUFS | hook round −13.0 |
| true peak | −1.35 dBTP | −1.35 dBTP | −1.35 dBTP | ≤ −1.2 |
| clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 | 0 |
| bars 1-2 / 3-4 / 5-6 / 7-8 (LUFS) | −13.44 / −12.99 / −12.99 / −12.45 | −13.27 / −13.38 / −12.93 / −12.85 | −13.40 / −13.02 / −13.33 / −12.50 | climax (bars 7-8) loudest |
| short-term max | −12.3 | −12.5 | −12.3 | about −12.6 to −13 on a full track |
| mono fold-down / stereo correlation | −0.15 LU / 0.96 | −0.11 LU / 0.97 | −0.11 LU / 0.97 | about −0.4 LU |
| phone-speaker proxy (loudness drop) | −3.9 LU | −4.3 LU | −4.2 LU | |
| grit median / worst 1 s (dB) | −26.7 / −23.9 | −26.9 / −24.7 | −24.7 / −21.9 | median ≤ −21 |
| groove off_gap / bass_gap (dB) | −3.3 / −2.2 | −3.1 / −3.0 | −3.5 / −2.0 | −1.8 to −3.4 (Kuru V2, Tetanus, DP) |
| lead pitch vs score: median / p90 (cents) | marimba +1.3 / 3.9 | drops +2.2 / 2.6, kalimba −1.0 / 4.7 | balafon melody −1.4 / 5.0, xylophone +0.5 / 0.8 | median within ±5 |
| voices over the music, 300 Hz-5 kHz (dB) | +1.7 to +12.9 | −0.7 to +5.5 | +2.7 to +4.6 | audible, never buried |
| limiter, max gain reduction | 2.1 dB | 2.9 dB | 1.9 dB | ≤ 3 dB |
| final hit ring-out before 15.000 s | 0.67 s | 0.68 s | 0.88 s | ≥ 0.6 s |

The voice figures are measured with `source/voxcheck.py` at every vocal cue. B's lowest figure (−0.7 dB) is the
reversed "ooh" swell, which by design peaks just before the downbeat it leads into. The full per-band, 16th-profile
and per-note numbers are in `qa_table.txt` and `qa_report.json`.

Bars 1-2 are only 0.4-0.6 LU under the rest, not the house 2 LU, on purpose: the brief asks for the groove at full
strength from 0.00 s. The full-length track will make room for the opening narration the usual way (the duck
under the line, and a lighter bar 1-2 arrangement if the voice needs it).

## Independent review (before delivery)

A second agent reviewed the three scores blind to my reasoning (harmony clashes, rhythm, distinctness against
each other and Kuru V2, development, code). Nothing had been sent to you yet; the pre-review renders stay in
git history at commit `bad78cf`. What it found, and what changed:

- **Out-of-tune or clashing notes, fixed.**
  - A: the leader's "AH" sat between F♯3 and G3 over Cm. It is now tuned by its loudest part, which lands on G3.
  - B: on G♭, the bloop on G♭2 rubbed against the bass's F2; it moved to D♭3.
  - B: the random "rain" drops sometimes played D against D♭ or G against G♭. They are now chord tones only, never a
    semitone from the sounding drop.
  - B: bar 8's last fragment moved from B♭3 to A♭3, on the F minor push.
  - C: the octave-down balafon is left out where it would rub a semitone against the pedal.
  - C: bars 3 and 7 play B5, not B♭5.
  - C: the final "WOO!" is tuned to E5.
- **A and C were too alike.** Both had the same i-i-VI-V7 cadence, both had a balafon, and A copied Kuru's
  bass grid.
  - C now runs i-i-iv-V7 | ♭II-i-iv-V7.
  - A lost its balafon, its kalimba and its tambourine, and gained a talking drum.
  - A's bass is silent under the call, so A is a real call-and-response, not Kuru's bounce.
- **Buried voices.** Voices are now raised, and the instruments around them dip a few dB under each one. B's
  fragments rose from −4…−1 to −1…+5.5 dB over the music. C's "GO!" and "WOO!" rose from −2…0 to +2.7…+4.6 dB.
- **B developed least.** Bars 5-8 now add the kalimba answers, the ripple and the two-part drops.
- **C was dense on a phone.** The '&' of the bass roll and the balafon pedal are lighter, and the shaker and
  tambourine sit out the bar-8 roll. On a phone the kicks now lead the 16ths by about 1.5 dB.
- **C's tom fill.** It now plays without the bass.
- **Code and docs.** The cue JSON lists every layer. B's dead glide code is gone. A's comments are corrected.

What the review confirmed: all three melodies are distinct from each other and from Kuru V2. The longest shared
interval-plus-rhythm run is two notes. The intended "wrong" notes (A's E♭ wriggle, B's C over G♭, C's E7♭9 and
B♭ shock) all do what their notation says.

## Rebuild

```bash
source setup/env.sh                      # repository root: VCSL_DIR, Python stack (rubberband CLI needed for the voices)
cd episodes/guinea_worm/music/hooks/source
python3 render_gw.py all                 # ../GUINEA_WORM_*_15S.wav, ../cues/*_BEATS.json, ../stems/<NAME>/*.flac
python3 qa.py                            # ../qa_report.json
python3 mixcheck.py GUINEA_WORM_A_PARASITE_GROOVE_15S 134 0.55     # per-stem balance, peaks, groove
python3 voxcheck.py GUINEA_WORM_C_WORM_DANCE_15S                   # voices vs music at every vocal cue
```
Deterministic: the same command rebuilds bit-identical WAVs (checked with md5). Stems are 24-bit FLAC with one
common gain and sum to `premaster.flac` (the mix before the master chain).

Source map: `gw_hook_a.py`, `gw_hook_b.py`, `gw_hook_c.py` (the scores, notation in their docstrings),
`gw_inst.py` (new instruments: levelled and retuned VCSL zones, the djembe hybrid, the talking drum, the
water-drop model, three basses), `gw_vox.py` (the voices), `gw_mix.py` (the hook mix with a voice group and the Vampire de-grit per
channel), `render_gw.py`, `qa.py`, `mixcheck.py`, `voxcheck.py`, `peaks.py`; the rest is the shared hook engine
(`cp_*`, `instruments.py`, `samples.py`, `dsp.py`, `synthcore.py`, `mix.py`, `song.py`, `parts.py`, `groove.py`,
`grit_check.py`, `ss_inst.py`).
