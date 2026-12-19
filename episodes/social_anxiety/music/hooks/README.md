# WHAT SOCIAL ANXIETY FEELS LIKE · Phase 1: three 15 s hook previews

Status: **awaiting the user's choice.** No full soundtrack, no narration and no animation until one version is
selected (the brief is saved verbatim in `../../BRIEF_MUSIC.md` and logged in `../../FEEDBACK_LOG.md`).

| File | Tempo / key | Identity in one line |
|---|---|---|
| `SOCIAL_ANXIETY_A_EVERYONE_IS_WATCHING.wav` | 136 BPM, B minor (harmonic minor A♯, a Neapolitan C in bar 7), 16th swing 0.55 | **Someone is following you.** Pizzicato violins tiptoe "ti-ti . ta-ta . DROP-up" and climb a third every bar; cellos and double bass answer between the kicks "dum-dum . da-DUM", the first pair doubled by a heartbeat lub-dub; from bar 5 violas shadow the call three 16ths late. No voices. |
| `SOCIAL_ANXIETY_A_EVERYONE_IS_WATCHING_ALT_GIGGLE.wav` | same | **Option only:** the same master plus two distant giggles made from the user's ElevenLabs laugh (see "The giggles" below). |
| `SOCIAL_ANXIETY_B_OVERTHINKING.wav` | 138 BPM, E♭ minor, 16th swing 0.515 (almost straight) | **One thought that will not stop looping.** A glossy detuned pluck repeats the same seven notes whatever the chord does; a second, softer line enters low at the title and climbs every two bars until the two interlock in one register. Stutters, a dropout and a gated stutter, each slammed back. |
| `SOCIAL_ANXIETY_C_FAKE_A_SMILE.wav` | 134 BPM, G major with borrowed Am7♭5, E♭maj7 and F9, 16th swing 0.58 | **Bright on top, worried underneath.** A carefree whistled tune over a tight funk band (elastic bass, muted guitar, snaps, claps); whenever the whistler holds a note, a low clarinet slides down three semitones from the note that does not belong. |

All four files: exactly 15.000 s (720 000 samples), 48 kHz / 24-bit PCM stereo, −13.0 LUFS integrated,
−1.35 dBTP, no narration, no clipping. The groove and the signature melody start at sample 0 in every version.

## What was studied first

The three references in the brief were measured as masters with the house groove meter (`source/groove.py`) and
read as scores: **Kuru V2** (`kuru/KURU_JUNGLE_DANCE_V2.wav`, 140 BPM: the bamboo-flute hook
`D5 . D5 B♭5 . . A5 . G5 A5 F5`, 3.8 notes/s, a bounce bass that lives between the kicks), **Tetanus**
(`TETANUS_MUSIC_ONLY.wav`, 136 BPM, E harmonic minor, a 3+3+2 repeated-note hook then a leap, 3.1 notes/s) and
**The Dancing Plague** (EP01 reconstruction, 128.5 BPM).

| (8-bar windows) | Kuru V2 | Tetanus | DP | **A** | **B** | **C** |
|---|---|---|---|---|---|---|
| `off_gap`: 40-250 Hz between the kicks vs on them (dB) | −2.2 to −2.7 | −2.8 to −3.5 | −2.9 to −3.4 | **−3.6** | **−2.9** | **−3.4** |
| `bass_8off`: bass harmonics on the offbeat 8ths vs on the beat (dB) | −4.2 to −7.2 | −4.4 to −6.1 | −4.0 to −4.5 | −1.3 | −2.4 | −2.6 |
| kick bloom (ms to −12 dB; mix / kick stem) | 104 | 92-107 | 27-46 | 125 / 117 | 105 / 116 | 97 / 123 |
| high-band onsets per second (2-12 kHz) | 7.9-8.5 | 4.3-5.7 | 4.1-5.7 | 19.7 | 9.1 | 8.0 |
| hook notes per second (bars 1-2) | 3.8 | 3.1 | | 3.4 | 3.7 | 4.5 |

What the references share, and all three previews keep: no intro (the groove and the hook from sample 0), a
four-on-the-floor kick with a long tuned sub bloom, a bass that moves **between** the kicks, a short singable hook
with one "wrong" note, a stop on bar 2 beat 4 that pays off on the bar-3 downbeat (the title accent), the fullest
bars at the end and a final hit with a ring-out. The basses here sit a little louder on the offbeat 8ths than in
the references (`bass_8off` −1 to −3 dB): A's double bass plays the offbeat "pah" and the cellos' answer lands on
the offbeats, B's roll is K-b-b, C's funk bass is busy by nature. A's high-band onset count is high because every pizzicato note is itself a percussive attack.

| | A | B | C |
|---|---|---|---|
| Lead | pizzicato violin section (4 players, synthesised two-polarisation strings) | glossy detuned pluck (5 saws ±14 cents) | whistling (synthesised: one continuous breath, scoops, slurs, late vibrato) |
| Second line | cellos + double bass answer; violas shadow the call (bars 5-8) | soft three-saw lead, climbing into the pluck's register | low clarinet (physical model), chromatic slides down |
| Hook rhythm | `x x . x x . x x` (steps 0 1 3 4 6 7), then the answer on 10 11 13 14 | 3+3+2+2+1+2+3 (steps 0 3 6 8 10 11 13) | `x . x x . x . X~~~~ . x x x .` (steps 0 2 3 5 7 12 13 14) |
| Harmony | Bm D G F♯7 · Bm D C F♯7 (harmonic minor, Neapolitan C) → Bm | E♭m A♭m D♭ G♭ · E♭m A♭m C♭ B♭7 → E♭m | G Em7 Cmaj7 Am7♭5 · G E♭maj7 Am7 F9 → G (no dominant: the "backdoor" F9 → G) |
| Bass | upright double bass: offbeat 8ths under the call, the answer riff after it | deep rolling synth bass K . b b, octave and fifth roll at the end of each bar; K b b b in the climax | elastic funk bass: octave pops, dead notes, a bend, a chromatic approach to the next root |
| Drums | kick 55 Hz, clap on 2 and 4, tambourine offbeats, woodblock "footsteps", shaker, **heartbeat lub-dub** | kick 52 Hz, clap, 16th hats with 32nd ratchets, rims, auto-panned shaker, **a tick every three 16ths** (3 against 4), tom fill | kick 53 Hz four-on-the-floor **plus funk ghost kicks** (the "a" of 2, the "&" of 4), snare + clap on 2 and 4, ghost snares, shuffled hats, **finger snaps**, cabasa on the beats, muted guitar chops and scratches |
| Signature | the heartbeat, the shadow | interruptions: stutter, dropout, gated stutter | the whistle's minor turns and the clarinet underneath |

## A · EVERYONE IS WATCHING (136 BPM, B minor)

```
call (pizzicato violins, steps 0 1 3 4 6 7)          answer (cellos + double bass, steps 10 11 13 14)
bar 1  Bm   F#5 F#5 . D5  F#5 . A#4 B4                B2 B2 . A#2 B2       (heartbeat lub-dub on 10 11)
bar 2  D    A5  A5  . F#5 A5  . C#5 D5                D3 D3 | STOP on beat 4: only the heartbeat, lub-dub on beat 4's '&' 
bar 3  G    D6  D6  . B5  D6  . F#5 G5                G2 G2 . F#2 G2
bar 4  F#7  C#6 C#6 . A#5 C#6 . E#5 F#5               F#2 F#2 . F2 F#2
bars 5-8   Bm D C F#7: the same call; violas shadow it 3 16ths late an octave down; bar 7 (C) the call is led an
           octave up (G6 E6 G6 . B5 C6); bar 8: the unison run F#5 G5 A#5 B5 C#6 D6 E6 F#6 (F# Phrygian dominant)
           + snare roll (the shadow stops before the run)
offbeat bass: the double bass also plays the 'pah' on steps 2 and 6 under the call (B1, D2, G2, F#2, C2)
final hit: strummed Bm B3 D4 F#4 B4 D5 F#5 B5 F#6 B6 + cello B2, double bass B1, lub-dub
```
- Every call is the same shape a third higher each bar: two tiptoes, a dip to the third, back, then a sudden drop of
  a minor sixth onto the note below the root that slips up a semitone: someone behind you, keeping pace.
- The answer's first two notes are the "heartbeat double accent" of the brief: a muffled lub-dub thump doubles them
  every bar, and it is the only thing left in the bar-2 stop.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the pizzicato call from sample 0 over kick, double bass, clap, tambourine, woodblock |
| 1.103 | 1 | first answer + heartbeat (every bar) |
| 3.088 | 2 beat 4 | **STOP**: only the heartbeat, lub-dub on the '&' of 4 (3.309 s) |
| 3.529 | 3 | title accent: crash + sub; shaker and snare join; the call climbs to D6 |
| 7.059 | 5 | the violas start shadowing the call |
| 10.588 | 7 | C major (the Neapolitan): the call an octave up, open hats, tambourine 16ths |
| 13.235 | 8 | the unison string run + snare roll |
| 14.118 | 9 | **final hit** on Bm: kick, lub-dub, strummed pizzicato chord up to B6, crash; ring-out 0.88 s |

### The giggles
The brief allows "occasional distant natural human giggles, only if authentic recordings are available". The
repository has no authentic recording of a giggle (the CC0 voice set used in Guinea Worm, `vladmihaiP/strudel-samples`,
has no laughter). The alternate of A uses the **user's own laugh sample from the CATAPLEXY brief** (`LAUGH_02_GIGGLE.wav`, which the user supplied as
"professionally generated female laughter samples from ElevenLabs"; copied with its analysis to
`../samples/user_laughs_cataplexy/`, md5 `2e968d796b1a10a5e2387c57e4cddc8d`). It is a supplied recording, not
code-synthesised laughter, but it is generated, not an authentic recording of a person, so **the main A has no
giggles** and the giggles are only in `SOCIAL_ANXIETY_A_EVERYONE_IS_WATCHING_ALT_GIGGLE.wav` for you to judge.
Treatment: the first syllable is cut (starts at 0.36 s), band-limited 320 Hz-4.8 kHz, mostly a 1.3 s room, panned
away; one sits in the bar-2 stop (3.12 s, −6.7 dB under the music in 300 Hz-5 kHz), the other in bar 6 where the
call rests (9.71 s, −14 dB). Everything else in the two A files is identical. `SA_GIGGLE=1 python3 render_sa.py a`
rebuilds the option with its stems (the giggle on `vox_giggle`); a real recording you supply can replace it.

## B · OVERTHINKING (138 BPM, E-flat minor)

```
THE LOOP (pluck), the same pitches every bar (bar 8 over B♭7: the E♭ and the D♭ bend to D♮):
steps   0     3     6     8    10    11    13
        Eb5   Bb5   Gb5   F5   Gb5   F5    Db5                   rhythm 3+3+2+2+1+2+3
THE SECOND THOUGHT (soft lead), climbing every two bars:
bars 3-4  Ab4(4) Bb4(4) Db5(8) | Bb4(6) Ab4(2) Gb4(8)           long, under the loop
bars 5-6  Ab4 Bb4 Db5 Eb5 (4 each) | Gb5(3) F5(3) Eb5(2) [beat 3 silent] Cb5(2) Db5(2)
bars 7-8  16ths in the loop's holes (steps 1 4 7 9 12 14): F5 Ab5 Bb5 Cb6 Bb5 Ab5 | F5 Ab5 Bb5 D6
PAD (from bar 3, below the second thought): Bb3 Db4 Gb4 · B3 Eb4 Gb4 · F3 Ab3 Eb4 · Bb3 Db4 Gb4 · Bb3 Eb4 Gb4 · F3 Ab3 D4
BASS: K . b b on every beat (steps 2-3 of each beat); the 4th beat rolls up the octave and the fifth
```
- The obsession is that the loop never changes its notes: over A♭m they are a 5th, 9th, 7th; over D♭ a 9th and 6th;
  over C♭ the F becomes a sharp 11th. In bar 8 the loop itself doubts (E♭ and D♭ become D♮, the leading tone).
- The three interruptions: bar 2 beat 4 (everything stops but the loop's last two notes, stuttering 16ths then
  32nds into a dotted-8th echo), bar 6 beat 3 (the whole track drops out for a beat, 431 ms, and slams back on
  beat 4 with the kick, a clap, a sub hit and a crash), bar 8 beat 4 (a gated 32nd stutter of the whole band, a
  32nd snare roll, then the hit).
- Stereo movement: the pluck alternates sides note by note with a ping-pong echo, the shaker sweeps left-right every
  two bars, the pad's voices drift slowly, the 3-against-4 ticks alternate sides.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the pluck loop from sample 0 over kick, rolling bass, clap, hats, rims |
| 3.043 | 2 beat 4 | **STOP**: the loop's G♭-F stutters alone into the echo |
| 3.478 | 3 | title accent: crash + sub; pad, snare, shaker; the second thought enters low |
| 6.522 | 4 beat 4 | tom fill |
| 6.957 | 5 | a tick every three 16ths (3 against 4); the second thought climbs |
| 9.565 | 6 beat 3 | **DROPOUT**: 431 ms of silence, then the slam back on beat 4 (9.996 s) |
| 10.435 | 7 | C♭maj7: the two lines interlock; the loop doubled an octave up; K b b b bass; open hats; double claps |
| 12.174 | 8 | B♭7: the loop bends to D♮ |
| 13.478 | 8 beat 4 | gated 32nd stutter of the whole band |
| 13.913 | 9 | **final hit** on E♭m9; ring-out 1.09 s |

## C · FAKE A SMILE (134 BPM, G major)

```
WHISTLE   steps 0  2   3   5   7(held)      12  13  14
bar 1  G       B5 D6 ⌒G6  F#6  D6~~~~~~~~    E6 ⌒D6 ⌒B5          (3 5 1' 7 5 . 6 5 3)
bar 2  Em7     G5 A5 ⌒B5  E6 ⌒D6 . B5       A5 . ⌒G5            the answer; A5 G5 alone in the stop, over snaps
bar 3  Cmaj7   bar 1 again (the F# is now a bright #11)
bar 4  Am7b5   A5 C6 ⌒Eb6 D6  C6~~~~~~~~    D6 ⌒C6 ⌒A5          THE MINOR TURN (E-flat: a tritone over A)
bar 5  G       bar 1 again; glockenspiel doubles from here
bar 6  Ebmaj7  Bb5 D6 ⌒G6 F6  Eb6~~~~~~~~   F6 ⌒Eb6 ⌒D6         the minor mirror of bar 1
bar 7  Am7     C6 E6 ⌒G6  F#6 E6~~~~~~~~    G6 ⌒F#6 ⌒E6         a step higher
bar 8  F9      F6 ⌒Eb6 ⌒D6 C6 A5~~~~~~~~    C6 ⌒D6 ⌒Eb6 ⌒F6 -> G6 on the final hit, sagging 1.5 semitones by 14.88 s
CLARINET (from bar 3, steps 8 9 10 11, the last note held under the whistle's next notes):
  Cmaj7 Eb4 D4 Db4 C4 · Am7b5 G4 Gb4 F4 Eb4 · G Bb4 A4 Ab4 G4 · Ebmaj7 Gb4 F4 E4 Eb4 · Am7 C5 B4 Bb4 A4 · F9 Ab4 G4 Gb4 F4
  final hit: Eb4 for 0.2 s over the G major chord (G2 B2 G3 B3 G4, no D), then it sighs down to D4
FUNK BASS: R(2) dead OCT-pop . R(bent up) 6th/7th dead . . 5th OCT-pop dead R 5th approach-to-the-next-root
KICK: four-on-the-floor + ghost kicks on the 'a' of 2 and the '&' of 4 (from bar 3)
```
- The harmony resolves to G twice from a whole step below (Am7♭5 → G in bars 4-5 and the "backdoor" F9 → G at the
  end), never through a dominant: it sounds sunny and slightly off, and it is a different cadence from A's
  F♯7 → Bm and B's B♭7 → E♭m.
- The countermelody is subtle (about 12 dB under the whistle) and always starts on the note that does not belong
  to the chord, then slides into it: the worry under the smile.

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the whistle from sample 0 over kick, funk bass, muted guitar, snaps, snare + clap |
| 3.134 | 2 beat 4 | **STOP**: the whistle alone over two snaps; a snare pickup on the last 16th |
| 3.582 | 3 | title accent: crash + sub; ghost snares and ghost kicks, cabasa |
| 4.478 | 3 | the clarinet's first slide (E♭ D D♭ C under C major 7) |
| 5.373 | 4 | A half-diminished: the whistle's E♭, the smile slips |
| 7.164 | 5 | glockenspiel doubles the whistle |
| 8.955 | 6 | E♭ major 7: the minor mirror |
| 10.746 | 7 | A minor 7: a step higher, open hats on every offbeat, guitar chops on every offbeat, pickup claps |
| 13.881 | 8 beat 4 | the whistle runs up C D E♭ F over a snare 16th fill |
| 14.328 | 9 | **final hit** on G; whistle G6 sags; the clarinet holds E♭, then D; ring-out 0.67 s |

## QA (`source/qa.py` → `qa_report.json`, table in `qa_table.txt`)

| | A | A alt (giggles) | B | C |
|---|---|---|---|---|
| integrated LUFS / true peak | −13.0 / −1.35 dBTP | −13.0 / −1.35 | −13.0 / −1.35 | −13.0 / −1.35 |
| bars 1-2 (narration bed) / main / loudest 3 s | −13.74 / −12.77 / −12.19 | −13.75 / −12.77 / −12.19 | −13.57 / −12.88 / −12.29 | −14.03 / −12.78 / −12.24 |
| loudest bars | 8 then 7 | same | 7 then 8 | 7 then 8 |
| clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| mono fold-down / L-R correlation | −0.17 LU / 0.956 | −0.17 / 0.955 | −0.16 / 0.961 | −0.12 / 0.970 |
| phone-speaker proxy loudness drop | −5.1 LU | −5.0 | −3.9 | −3.2 |
| grit median / worst (§9 target ≈ −21 or lower) | −22.3 / −17.1 | −22.3 / −17.1 | −18.0 / −14.0 * | −27.3 / −22.0 |
| lead pitch vs score (median cents, p90) | violin +0.3, 3.7 | same | pluck +2.2, 10.1 ** | whistle −0.2, 3.5 |
| lead level spread (per-note peak σ) | violin 1.04 dB | same | pluck 0.82 dB | whistle 0.26 dB *** |
| groove `off_gap` / kick bloom (mix) | −3.7 / 125 ms | same | −3.0 / 105 ms | −3.2 / 97 ms |

\* B's grit reading is the known false alarm of detuned saw unisons (the meter reads the beating of five saws a few
cents apart as non-tonal energy; the ADHD hooks read the same); there is no noise, scraping or distortion layer in B.
\** The pluck is five saws at ±14 and ±6.5 cents: a short 85 ms window cannot resolve them, so single notes read
anywhere in ±20 cents (the octave-up double reads −19). Resolved over 1.4 s, the cluster's power-weighted centre is
0.0 cents and the five partials sit at −14.1 −6.6 0.0 +6.4 +13.9 cents. Notes silenced on purpose (the dropout, the
gated stutter) are left out of the level check.
\*** The clarinet reads σ 5.0 dB on this check because the first note of each slide starts from silence and the
reed takes 40-60 ms to speak; measured over each whole note its level spread is 1.1 dB.

A plays a bit quieter on a phone speaker than B and C (its weight is in the double bass and cellos); its
150-600 Hz profile still shows the beat clearly. The giggles in the alternate measure −6.7 dB (in the stop) and
−14 dB (bar 6) against the music in 300 Hz-5 kHz.

## Independent review

Before delivery an independent agent reviewed the three scores from notation (as on Cataplexy and Guinea Worm).
What it found and what changed:
- **C** used G-Em7-Cmaj7-**Cm6** in G, i.e. the IV→iv move of the Creep progression: bar 4 is now **Am7♭5** (same
  upper notes, A in the bass, so the whistle's E♭ turn stays) and bar 8 is **F9** (backdoor) instead of D7.
- **C** bass played F♮ under the whistle's held F♯6 in every G bar → the 6th (E); the final hit was crowded and ran
  past 15 s → whistle G6 shortened with a clear sag, clarinet E♭→D moved earlier, the Ds taken out of the guitar
  chord; the step-10 guitar chop is a rootless dyad so the clarinet's slide does not rub a ♭9 against it.
- **B** semitones: the second thought's held G♭4 sat on the pad's F4 (bar 4), and its G♮5 hit G♭ in the climax
  (bar 7) → the pad is revoiced below the lead, the climax notes are F5 / A♭5.
- **B** the dropout came back on a weak 16th without a kick → it now silences beat 3 and slams back on beat 4.
- **A** the stop's heartbeat read as a roll → lub-dub, rest, LUB-DUB; the viola shadow no longer blurs the bar-8
  run; bar 7's call is led an octave up (G6), the final chord reaches B6; the G1 / F♯1 offbeats moved up an octave.
- **A** the giggle is an ElevenLabs sample, not an authentic recording → the main A has none (option file only).
- Shared devices: A and C no longer use the bar-2 reverse cymbal, C's kit and feel differ (ghost kicks, 0.58
  shuffle, disco open hats on every offbeat, cabasa on the beats, pickup claps instead of a doubled clap).
- Similarity: no hook shares a run of four or more intervals with any earlier channel hook or with each other.
  Nearest calls: A has a pizzicato "sneaking" topic in B minor (Mountain King territory, but a different line and
  rhythm); B shares the house 3+3+2 onset family; C's first notes include Happy Birthday's 5-1'-7 in another order.

## Rebuild
```bash
export VCSL_DIR=$HOME/.cache/hms/VCSL        # or: bash setup/setup_env.sh && source setup/env.sh
cd episodes/social_anxiety/music/hooks/source
python3 render_sa.py all                      # A, B, C + cues + stems (about 12 s each); deterministic
SA_GIGGLE=1 python3 render_sa.py a --no-stems   # the alternate with the user's giggle
python3 qa.py                                 # writes ../qa_report.json
python3 mixcheck.py SOCIAL_ANXIETY_B_OVERTHINKING 138 0.515   # per-stem diagnostics
```
`source/` is the Guinea Worm / Cataplexy hook engine (Song grid, humanisation, mix with sidechain and voice group,
master: glue, 4x true-peak limiter, −13 LUFS, TPDF dither) plus `sa_inst.py` (new instruments for this episode:
pizzicato section, whistle, finger snap, gloss pluck / lead / pad, ticks, glockenspiel zones, funk bass) and the
three scores `sa_hook_a.py`, `sa_hook_b.py`, `sa_hook_c.py`. Samples: VCSL (CC0) woodblock, cabasa, glockenspiel,
hats, claps, snares, crash, shaker, tambourine; everything melodic is synthesised (VCSL has no strings, whistling,
guitar or snaps).
