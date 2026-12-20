# Social Anxiety — music V2: three 15 s demos, rebuilt from TETANUS

**Status (2026-12-20): three demos delivered, waiting for the user's choice. No full track, narration or animation
until then.** The brief is in `../../BRIEF_MUSIC_V2.md` (verbatim). The rejected soundtrack ("missing the addictive
dance groove that made our TETANUS soundtrack so successful") stays untouched on branch `claude/upbeat-bell-m2ttp9`.

| # | File | BPM | Key | Rhythmic identity | Sound |
|---|---|---|---|---|---|
| 1 | `SOCIAL_ANXIETY_V2_1_TETANUS_GROOVE.wav` | 136 | G harmonic minor | straight 16ths, TETANUS's offbeat "oom-PAH" bass | bowed fiddle + hammered dulcimer, pizzicato strings (TETANUS's own instruments) |
| 2 | `SOCIAL_ANXIETY_V2_2_DARK_DANCE.wav` | 132 | F minor + Phrygian G♭ | light 16th swing (0.54); a tresillo bass that never meets the kick | muted (harmon) trumpet, clarinet, bassoon |
| 3 | `SOCIAL_ANXIETY_V2_3_VIRAL_DANCE.wav` | 134 | E Freygish (E F G♯ A B C D) | swung 8ths (0.60); brass "HIT HIT" answers | clarinet, brass section, tuba, darbuka |

All three: 48 kHz / 24-bit stereo, exactly 15.000 s, −13.0 LUFS integrated, −1.35 dBTP, the groove from sample 0
(no intro, no build-up), a stop-time freeze and a final hit. **No voices of any kind.** The V3 "giggle" is a clarinet
trill. Each has its own melody, bassline, drum pattern, key, tempo and instruments. None is a preset change or a
transposition of another.

Folders: `stems/<NAME>/*.flac` (they sum to the pre-limiter mix), `cues/<NAME>_BEATS.json` (bpm, beats, bars,
sections, chords, cues, stops, kick times, every lead and bass note), `qa_report.json`, `source/` (the generator).

---

## 1. What makes TETANUS dance (the analysis behind the rebuild)

Source: `tetanus/src/{score,instruments,render,dsp}.py` and `tetanus/exports/TETANUS_MUSIC_ONLY.wav` on branch
`claude/festive-mendel-i3r3yb`. TETANUS is 136 BPM, E harmonic minor, straight 16ths.

**Kick and bass interaction (the core).** The kick plays every beat. It is a sine sweep from about 220 Hz down
to 49 Hz (`49 + 130·e^(−t/28 ms) + 40·e^(−t/4 ms)`), soft-clipped, with a 180 Hz "knock" and a 1.2–6 kHz click
for the attack. The bass **never plays on the beat**. It plays the chord root on the offbeat 8ths (steps 2, 6, 10,
14 of 16), **1.45 sixteenths long** (160 ms). It stops about 60 ms before the next kick, so the low end
alternates *kick – silence – bass – silence – kick* eight times per bar. That alternation is the "oom-PAH": the body
drops on the kick and bounces up on the bass. The 9 dB sidechain on the bass (release 0.13 s) has mostly released
by the time the bass enters, so it carves the kick's space without choking the bass.

**Bassline rhythm and note lengths.** Short, equal, staccato notes (3 ms attack, 8 ms release) with a filter
"pluck" (cutoff 400 Hz + 1700 Hz·e^(−t/50 ms)). An octave pop on step 15 of every other bar kicks into the next
downbeat. In the intense sections the bass "rolls" on every 16th except the beat (0.78 sixteenths long, accented on
the offbeat). The groove gets denser without the bass ever touching the kick.

**Syncopation and groove.** Each 16th of a beat has its own role: the kick on the "1" (with a shaker under it),
the shaker on the "e", bass + hat + pizzicato on the "and", the shaker on the "a". Clap + frame drum mark 2 and 4. The interlock, not any single part, makes it physical.
The hook adds syncopation on top: a **3+3+2** accent figure (E5 E5 E5) that cuts across the 4/4 grid.

**Percussion patterns.** Clap + frame drum on 2 and 4. A closed hat on the offbeat 8ths (it doubles the bass's
"PAH"). A shaker on every 16th the hat leaves free (louder on the beat than on the "e" and "a"). Tambourine on the offbeats, then 16ths in the drop.
Snare and frame-drum 16th fills at phrase ends. A one-beat kick drop before the drop.

**Melodic phrasing.** Two-bar call and answer. The call is a repeated-note stutter with a 3+3+2 rhythm, then a
leap up held for 4 sixteenths. The answer falls back by step and resolves (F♯5 G5 F♯5 D♯5 E5). The phrases are
short and leave gaps for the band. The harmonic-minor leading tone (D♯) gives the "exotic" wink.

**Instrument synthesis.** The lead is an additive bowed fiddle (articulations: detaché, accent, legato), doubled
in unison by a Karplus–Strong hammered dulcimer: the bow sustains, the hammer gives each note a clear onset. The
bass is two PolyBLEP saws (the second detuned ×1.004) plus a sine sub, through a time-varying state-variable
filter. Pizzicato triads on the offbeats and cello pizzicato on 1 and 3 in the drop fill the mids.

**Sidechain and transient dynamics.** Bass ducked 9 dB (release 0.13 s), other instruments 2.5 dB (0.16 s),
reverb returns 4 dB (0.2 s), all keyed from the kick times. Hall 1.7 s and room 0.55 s. The dulcimer sits high in
the mix (+9 dB), so the attack of every lead note cuts through. Measured on TETANUS's own stems: the fiddle leads
the 2–12 kHz band; kick and bass share the sub but alternate in time.

**Why it is physically danceable.** The kick tells the feet where the beat is. The bass on the offbeat makes the
body bounce between beats. Clap and frame drum on 2 and 4 give the shoulders a backbeat. The 16th shaker keeps
the motor running. And the melody's 3+3+2 accents pull against the grid, so it never feels mechanical. Nothing
fights the kick for the low end, so it hits hard even on a phone.

Secondary references: **Dancing Plague** (pipe and fiddle in unison, a 3 1 2 2 4 rhythm cell, a modal "wrong" note)
and **Kuru V2** (a leap up, then a fall by step, at 140 BPM). Melodic-distance checks (below) confirm that none of
the new hooks shares an interval-and-rhythm figure with TETANUS, Dancing Plague, Kuru V2 or the rejected Social
Anxiety tracks.

---

## 2. The three demos

Grid: 16 steps per bar, `1 e & a 2 e & a 3 e & a 4 e & a`. `X` = hit, `O` = bass root, `8` = bass octave.

### Version 1 — TETANUS GROOVE (136 BPM, G harmonic minor, straight)

The closest to TETANUS: its tempo, its instruments (`source/tet_inst.py` is TETANUS's `instruments.py`,
byte-identical), its kick and drum pattern and its sidechain. The melody and the bass's elasticity are new.

```
           1 e & a 2 e & a 3 e & a 4 e & a
kick       X . . . X . . . X . . . X . . .
bass 1-4   . . O . . . O . . . O . . . O 8     (8 = octave pop, bars 1 and 3)
bass 5-7   . . O . . . 8 . . . O . . . 8 o     (root / octave bounce; o = ghost root)
pizz       . . x . . . x . . . x . . . x .     (triads)
clap+frame . . . . X . . . . . . . X . . .
hat        . . x . . . x . . . x . . . x .     (open from bar 5)
shaker     x x . x x x . x x x . x x x . x
```
Hook (fiddle + dulcimer in unison), "ba-DUM, ba-DUM, ba-da-da-DEE":
```
call   (Gm)      step 1  2~   5   6~   9   10  11  12~~
                      D5 G5   F#5 G5   Bb5 A5  Bb5 D6        pickups INTO the offbeats: the tune lands on the
                                                             "PAH" with the bass; F#5 (leading tone) is the wink
answer (D7|Gm)   step 0   1   2~  4~  6~   8~~
                      Eb6 D6  C6  A5  F#5  G5   + band "PAH!" (unison G-minor hit + sub) on beat 4
answer 2 (Cm|D7)      Eb6 D6 C6 G5 Eb5 | D5 F#5 A5~~         the question
lift   (Eb)           Eb5 G5 F5 G5 Bb5 C6 Bb5 Eb6~~          bar 7: the call over Eb, up to the top of the tune
```
The bass is TETANUS's offbeat bass made elastic: the same saws, sub and filter, plus a 2.5-semitone downward
"rubber-band" snap on every note (`sa2_inst.rubber`). Form: hook (1–2) → hook with answer 2 + tambourine + snare
fill (3–4) → HOOK+ with a second fiddle in harmony below (always a tone of the chord, a third to a fifth under the
tune), cello pizz on 1 and 3, open hats and an octave-bouncing bass (5–6) → LIFT, the call over E♭ (7) → STOP: the
answer over D7 with the band for two beats, then a total freeze on beat 3 and a snare pickup (8) → final hit.

### Version 2 — DARK DANCE (132 BPM, F minor + Phrygian G♭, 16th swing 0.54)

Sly and hypnotic. The rhythmic identity is **not** TETANUS's offbeat 8ths: the bass plays the second and third
notes of a **tresillo** (3+3+2) in each half bar, and the kick plays its first. Kick and bass still never collide,
but the bass now "pulls" into beats 2 and 4.

```
           1 e & a 2 e & a 3 e & a 4 e & a
kick       X . . . X . . . X . . . X . . .
bass       . . . O . . 8 . . . . O . . 8 .     (+ bassoon an octave up: "puh-POH"; ghosts on 7/15 in bars 5-7)
clap+rim   . . . . X . . . . . . . X . . .
hat        x x X x x x X x x x X x x x X x     (swung 16ths, offbeat accents)
wood tick  . . . . . . . x . . . . . . . x
from bar 5: shaker 16ths, conga on 9-10 (15), low tom on 11, open hat on 14
```
Hook (muted trumpet; clarinet in unison from bar 5), the sly chromatic turn "DUM . . ta-ta-ta-DAAA . ta-DUM":
```
on Fm   step 0~   3   4   5   6~~~~       11  12~
             C5   Db5 C5  B4  C5 (fall)   Ab4 Bb4      upper neighbour, note, LOWER chromatic neighbour (B natural),
                                                       note: the turn lands on step 6 with the bass's octave pop
on Gb        Db5  D5  Db5 C5  Db5 ...     Bb4 C5       C against the Gb bass = a tritone (the sinister colour)
on C7        E5   F5  E5  Eb5 E5 ... then G5 Ab5 Bb5 alone (bar 4: the band stops on beat 4)
```
Chords F m – G♭ – F m – C7 (E in the bass) | F m – G♭ – D♭ – C7. From bar 5 a second clarinet creeps down
chromatically under the held note ("tip-toe": A♭4 G4 G♭4 F4 on steps 7–10, ending on the chord's root or third
just before the hook moves again). Form: hook (1–3) → break with the trumpet climbing alone (4) → HOOK+ with
clarinet, tip-toe, shaker, congas and tom (5–7) → the last turn, a 0.68 s freeze and a wood "tick-tock" pickup (8)
→ final hit on F minor (bass, bassoon, clarinet A♭4, trumpet F5 with a fall).

### Version 3 — VIRAL DANCE (134 BPM, E Freygish, swung 8ths 0.60)

A Balkan-brass party groove on a club kick, built as a sequence of dance moves: **LEAP – fall – HIT HIT – (giggle)**.
The swing is the identity: the leap's top note, the second brass hit and the bass pops all land late, on the swung
"and".

```
           1 e & a 2 e & a 3 e & a 4 e & a
kick       X . . . X . . . X . . . X . . .
tapan      X . . . . . . . X . . . . . . .     (low frame drum)
bass+tuba  . . O . . o 8 . O . O . . . . /     (o = ghost, / = slide up into the next bar's root)
brass      . . . . . . . . H . H . . . . .     (HIT HIT; the second on the swung "and")
clap+snare . . . . X . . . . . . . X . . .
hat        . . x . . . x . . . x . . . x .     (swung; open from bar 5)
tambourine x . x . x . x . x . x . x . x .     (16ths from bar 5)
darbuka    . . . x . . . x . . . x . . . x     ("tek")
giggle     . . . . . . . . . . . . ~ ~ ~ .     (one slurred clarinet note trilling on the semitone in 32nds)
```
Hook, "dum DEE da-da-DUM . PAH . PAH hihihi":
```
on E    step 0     2~         4   5   6~   | 8   10  | 12-14.5
             E4    E5 (scoop) D5  C5  B4   | HIT HIT | C5~B4~C5~B4~C5~B4    (the giggle: b2 against B)
on Am        A5    A4         B4  C5  E5   |  ...    | F5 E5 ...            the leap turned upside down
on F         F4    F5         E5  D5  C5   |  ...    | D5 C5 ...
bar 4 / 8:   the whole band in unison runs down B4 C5 B4 A4 G#4 F4 E4 and hits E on beat 3
```
The giggle is played as a real clarinettist would: one slurred note whose pitch flips between the two fingerings
(with a tiny dip at each change), not separately tongued notes. It climbs bar by bar (C/B on E, F/E on Am, A/G♯ on
F). The run is played nearly straight (swing 0.54): at the groove's 0.60 its 16ths limped long-long-short-short.
The bass and tuba duck to the kick except where they play with it (beat 3 with the brass hits, the run), so the
punch lands. Form: hook E | Am | F (1–3) → RUN (4) → HOOK+ with a muted-trumpet doubling an octave below, open
hats and tambourine 16ths (5–7) → RUN, the hit, a 0.76 s freeze (8) → final hit on E (brass, tuba, clarinet E5).

---

## 3. What to listen for (time → event)

| Time (s) | V1 TETANUS GROOVE | V2 DARK DANCE | V3 VIRAL DANCE |
|---|---|---|---|
| 0.00 | hook + full groove at once | trumpet turn over the tresillo riff | clarinet leap; brass HIT HIT at 0.89 / 1.16; giggle |
| 3.09 / 10.15 | band "PAH!" (G-minor hit + sub) | | |
| 5.37 | | | RUN: the whole band runs down in unison |
| 6.62 | snare fill | 6.82: the band stops, the trumpet climbs alone | |
| 7.06–7.27 | 7.06 HOOK+ (second fiddle, cello pizz, open hats) | 7.27 the band crashes back with the clarinet | 7.16 HOOK+ (muted trumpet, open hats) |
| 10.59 | LIFT: the call over E♭, the top of the tune | | |
| 12.35–12.73 | 12.35 the answer over D7, the band plays two more beats | 12.73 the last turn on C7 | 12.54 RUN, last hit |
| freeze | 13.24–13.68 (0.44 s), snare pickup | 13.64–14.32 (0.68 s), wood tick-tock pickup | 13.57–14.33 (0.76 s) |
| final hit | 14.12 | 14.55 | 14.33 |

---

## 4. QA (measured on the delivered WAVs; `source/sa2_qa.py` → `qa_report.json`)

| Measure | V1 TETANUS GROOVE | V2 DARK DANCE | V3 VIRAL DANCE |
|---|---|---|---|
| Integrated loudness | -13.01 LUFS | -13.01 LUFS | -13.0 LUFS |
| True peak | -1.35 dBTP | -1.35 dBTP | -1.35 dBTP |
| Clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 |
| Limiter gain reduction | 2.3 dB | 0.17 dB | 1.64 dB |
| First sound | 0.38 ms | 0.33 ms | 0.35 ms |
| Mono fold-down | -0.35 LU | -0.07 LU | -0.1 LU |
| Phone-speaker proxy (loudness drop) | -0.78 LU | -2.68 LU | -2.96 LU |
| Grit median (house target ≈ −21; approved bell/organ tracks read up to −18) | -19.0 dB | -19.9 dB | -20.6 dB |
| Kick bloom (kick stem) | 98 ms | 92 ms | 98 ms |
| Lead pitch: median / p90 deviation | -2.6 / 5.4 cents | -5.5 / 10.2 cents | -6.0 / 18.2 cents |
| Bass pitch: median / p90 deviation | +2.6 / 4.8 cents | +2.9 / 4.3 cents | +3.6 / 7.5 cents |
| Groove vs TETANUS: pah / low_e / hi_flat | -1.9 / -9.5 / 12.0 dB | -7.4 / -12.1 / 7.6 dB | -7.0 / -8.4 / 12.9 dB |

TETANUS master (bars 3–8) for the groove row: pah -4.4 / low_e -11.5 / hi_flat 5.4 dB.

The lead-pitch p90 of V2 and V3 is raised by the deliberate scoops and falls and by measuring 60–90 ms staccato
notes; measured on the steady part of each note, V3's clarinet sits at −1.4 to −1.9 cents (median) with a level
spread of 0.6 dB (staccato) and 2.0 dB (held notes). V2 and V3 lose more on the phone proxy than V1 because their
weight sits in the bass and tuba; V1's pizzicato and dulcimer carry its groove into the mids, as in TETANUS.

- **vs TETANUS** (`source/sa2_groove.py`, TETANUS master bars 3–8): `pah` = the 100–400 Hz level on the offbeat
  8ths minus that on the beats, i.e. how strongly the bass answers the kick (TETANUS −4.4 dB); `low_e` = the same
  on the "e" and "a" 16ths (the space between, TETANUS −11.5 dB); `hi_flat` = the spread of the 2–12 kHz level
  across the 16ths (TETANUS 5.4 dB; small means a steady 16th motor). V1 is the closest to TETANUS's groove
  profile by design (its hi_flat is higher because its melody rests leave gaps in the top band; TETANUS's fiddle
  also dominates 2–12 kHz). V2 and V3 move the bass off the 8ths on purpose, so their figures differ.
- **Melodic distance**: no interval-plus-rhythm trigram is shared between any two demos, or with TETANUS (call and
  answer), Dancing Plague, Kuru V2, the rejected full track's loop or the three rejected phase-1 hooks. The only
  shared interval trigram (V3 vs TETANUS, −2 −2 −1) is a plain scale descent with a different rhythm.
- **Fixed during QA**: V3's held clarinet notes on B4/C5 had played from the pianissimo take only (a sample-zone
  grouping bug) and were 23 dB too quiet; now even with the rest of the hook. Crackle inside the low trombone
  staccato recordings caused clicks in V3's brass, so the low brass is now played on French horn (0 clicks).
  Earlier passes transposed V1 (D → G minor) and V2 (C → F minor) to put the leads in a brighter register, and
  rewrote V3's Am bar and V2's turn, which had shared contours with TETANUS's answer and Kuru's hook.
- **Fixed after the independent score review**: V1's second fiddle took scale thirds regardless of the chord
  (minor 9ths against the pizzicato) and now takes chord tones; V1's lift bar had an A5 over E♭ (a tritone on the
  offbeat hit), now C6; V1's grace note was still computed for D minor; V2's tip-toe line was an octave low and
  collided with the hook in minor 9ths, now under the held note; V3's bass and tuba were ducked 9 dB on the very
  beat-3 notes meant to punch with the kick; V3's giggle was six tongued notes (one pair a whole tone), now one
  slurred semitone trill; V3's run limped under the swing; V3's muted trumpet went below its lowest sample; V3's
  brass E4–A4 notes were stretched 4–6 semitones on horn, now on trumpet (within ±1.2); overlapping bass notes in
  V1 and V2 were shortened; V2's final chord got its A♭ and its freeze was cut from 0.91 to 0.68 s with a pickup;
  the beat files now log V1's plucked chords, V2's ghost notes and the final chord of each demo.

**Honesty note:** I cannot hear audio. Everything above was checked by measurement (loudness, spectra against
TETANUS's master and stems, per-note pitch and level, clicks, grit, mono and phone fold-downs, melodic distance)
and by an independent review of the scores. Whether a groove *feels* irresistible is your call.

---

## 5. Rebuild

```bash
source setup/env.sh                      # VCSL_DIR; VSCO-2 is read from ~/.cache/hms/VSCO2
cd episodes/social_anxiety/music/hooks_v2/source
python3 render_sa2.py all                # all three WAVs, cues/ and stems/ (python3 render_sa2.py 2 --no-stems: one demo)
TETANUS_WAV=<path to TETANUS_MUSIC_ONLY.wav> SA_P1_CUES=<folder with the phase-1 BEATS.json> python3 sa2_qa.py
```
`sa2_v1.py`, `sa2_v2.py` and `sa2_v3.py` are the scores (each module docstring is the full notation). `sa2_inst.py`
has the sample instruments (VSCO-2 brass, woodwinds and pizzicato, tuned at load and cached in `vsco_tuning.json`),
the elastic bass and the sub boom. `sa2_parts.py` has the phrase and drum helpers. `tet_inst.py` is TETANUS's
instrument code. The mixer, reverbs and master (`gw_mix.py`, `kz_master.py`) come from the Konzo V2 hooks engine.
After the user picks a demo, the full track will be built **only from that demo's material** (CLAUDE.md §4).
