# KONZO · Phase 1: three ~20 s dance-hit hook previews

Status: **awaiting the user's choice.** No full soundtrack and no animation until one version is selected (the
brief is saved verbatim in `../../BRIEF_MUSIC.md` and logged in `../../FEEDBACK_LOG.md`). The music is free of the
subject: no disease sounds, no heartbeat, no narration, no voices of any kind.

| File | Tempo / key | Identity in one line |
|---|---|---|
| `KONZO_A_THE_BOUNCE.wav` | 134 BPM, G dorian (Gm7 / C7 vamp), 16th swing 0.56 | **A conversation.** A Leslie organ calls a playground chant in the Cuban cinquillo rhythm on beats 1-2; a funk bass answers on beats 3-4 with an octave pop. Muted funk guitar, congas, shaker, swung hats. |
| `KONZO_B_DANCE_ADDICTION.wav` | 138 BPM, F minor (harmonic minor on C), straight 16ths | **A ladder.** One supersaw cell "da-da-da DAAA da- DAAAA" played four times, the leap wider each time (5th, minor 6th, octave, then the leading tone), answered by bright piano octaves and a bell; an offbeat pumping bass that gallops in the drop. |
| `KONZO_C_THE_UNEXPECTED_HIT.wav` | 130 BPM, D minor (harmonic minor, Hijaz on A7, Picardy D major ending) | **A Balkan brass band at a Brazilian baile.** Real trumpets, trombones, tuba and clarinet over a baile-funk tamborzão groove (kick + 808 on 3-3-4-3-3, palmas, congas, bongos, darbuka, agogo). Trumpet call, trombone echo, a trombone falling off the band hit. |

All three files: 48 kHz / 24-bit PCM stereo, **−13.0 LUFS integrated, −1.35 dBTP**, no clipping, the groove and
the signature melody from sample 0 (first audible sample under 0.4 ms). Lengths: A 20.45 s, B 19.98 s, C 19.41 s
(each is a whole number of bars plus the final hit's ring-out).

## What was studied first

The three references were measured as masters with the house groove meter (`source/groove.py`, 8-bar windows) and
read as scores: **Kuru Jungle Dance V2** (140 BPM, bamboo-flute hook from 0 s doubled by a percussive line, a bounce
bass between the kicks, top accents on syncopated 16ths), **Tetanus** (136 BPM, E harmonic minor, a 3+3+2
repeated-note hook then a leap) and **The Dancing Plague** (EP01 reconstruction, 128.5 BPM, riq on the offbeat
8ths). What makes them addictive, and what all three previews keep (without reusing any of their melodies): no
intro; a 2-bar hook with a leap, a stepwise fall, repeated notes and one "wrong" modal note; a bass that lives
**between** the kicks; call and response; a stop that pays off on the next downbeat; the fullest bars last; a final
hit that rings.

| (8-bar windows, bars 1-8) | Kuru V2 | Tetanus | DP | **A** | **B** | **C** |
|---|---|---|---|---|---|---|
| `off_gap`: 40-250 Hz between the kicks vs on them (dB) | −1.8 to −2.7 | −2.1 to −3.1 | −1.8 to −3.4 | **−3.8** | **−0.9** | **−0.2** ¹ |
| `bass_8off`: bass harmonics on the offbeat 8ths vs on the beat (dB) | −7.2 | −4.4 to −5.8 | | −7.3 | −2.6 | +0.4 ¹ |
| kick bloom, mix (ms to −12 dB) | 96-104 | 107 | 33-46 | 71 | 105 | 68 ² |
| high-band (2-12 kHz) onsets per second | 5.1 | 2.6 | 3.9 | 6.5 | 3.2 | 2.2 |
| octave bands re 63 Hz: 125 / 250 / 500 / 1k / 2k / 4k / 8k | −4.7 / −14.6 / −12.2 / −11.1 / −17.6 / −20.2 / −26.9 | −6.4 / −12.9 / −7.4 / −8.1 / −7.7 / −17.0 / −26.2 | −5.5 / −9.6 / −10.9 / −15.8 / −18.1 / −20.2 / −20.7 | −8.1 / −9.8 / −9.2 / −12.0 / −14.8 / −23.6 / −27.3 | −8.9 / −14.8 / −16.7 / −12.5 / −18.0 / −21.6 / −26.0 | −5.5 / −9.3 / −11.7 / −9.9 / −12.3 / −18.6 / −29.5 |

¹ B's Eurodance bass sits ON the offbeat 8ths by design (the "pah" of the pump), so it is louder there than in the
references; C has no four-on-the-floor (its kick and 808 play 0 3 6 10 13), so "between the kicks" does not apply.
² C's punch is a short kick; its sub bloom is the 808 (114 ms in the tutti).

## A · THE BOUNCE (134 BPM, G dorian)

```
            steps  0   1   2   3   4   5   6~~~~~~ 8   9   10  11  12  13  14  15
call  organ        D5      Bb4 D5      E5  D5~~~~~                                   the cinquillo x.xx.xx. ;
      (planing     Gm      Gm  Gm      C/G Gm                                         every E5 turns the organ
       triads)                                                                        into C over G (dorian IV)
answer bass                                        F2  G2  .   D2  F2  appr          (b7, octave POP, 5th, b7,
                                                       pop                            chromatic approach)
guitar             .   chk .   .   .   .   .   chk .   chk CHOP.   .  chk CHOP .      (bars 1-4)
bar 4   the call ends UP on C major (C5 E5 G5: the lift), the bass walks A1 Bb1 B1 up into G1 (bar 5)
bar 7   Ebmaj7: the chant turns minor (Eb5 instead of E5)
bar 8   D7#9: the call on D7, a #9 stab (F#4 C5 F5), then a ONE-BEAT STOP with a clap/snare pickup, the bass glides up
bar 10  the call arrives an 8th LATE (the hiccup)
bar 11  Ebmaj7 -> D7#9 turnaround: three #9 stabs, the bass runs up the D7 arpeggio
final   Gm9 (G4 Bb4 D5 F5 A5) on organ and guitar, bass G1 + octave pop, kick, crash, tumba
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | organ chant + kick, clap, swung hats, shaker, congas, guitar scratches, from sample 0 |
| 1.119 | 1 | the bass answers (every bar) |
| 6.045 | 4 | the lift: the call ends on C major, bass walk-up |
| 7.164 | 5 | open hats, tambourine; the guitar doubles the bass answer two octaves up |
| 10.746 | 7 | Ebmaj7: the chant turns minor |
| 13.881 | 8 beat 4 | **STOP** (one beat), clap pickup, bass glide |
| 14.328 | 9 | **DROP**: crash + sub, a narrow saw lead doubles the chant an octave up, bass ghost notes |
| 16.343 | 10 | the hiccup (call an 8th late) |
| 19.701 | 12 | **final hit** Gm9, ring-out 0.75 s |

Sound: the organ is a synthesised tonewheel organ (`kz_inst.organ`: drawbars 4-6-8-8-4-6-2-0-4, percussion on
the 3rd harmonic, key click, leakage, tube drive) through a two-rotor Leslie simulation (horn and drum Doppler +
AM, two mics; the side channel narrowed to 60 % so the hook survives a mono phone). Funk bass: saw + square
through a ZDF ladder with a snappy envelope and a clean sine sub. Guitar: Karplus-Strong muted chords.

## B · DANCE ADDICTION (138 BPM, F minor)

```
            steps  0   1   2   3~~~~~~~~   6~~~~   8~~~~~~~~~~~~~~~~~~~~~  10  11  12~~~~~~
lead (supersaw + pluck)
bar 1  Fm          F5  F5  F5  C6          Bb5     Ab5                     leap a 5th
bar 2  Db          F5  F5  F5  Db6         C6      Ab5                     leap a minor 6th
bar 3  Bbm         F5  F5  F5  F6          Eb6     Db6                     leap an octave
bar 4  C           G5  G5  G5  E6          F6      G6                      the leading tone E-natural, then up
answer (piano octaves + bell, bars 5-7 and 9-10, inside the held note)  Eb6 F6  C6 / Db6 / Bb5
bass   the offbeat 8ths (steps 2 6 10 14) on the root, sidechained; in the drop + an octave ghost on 3 7 11 15
bar 8  G5 G5 G5 E6 held three beats: kick out for beats 3-4, snare roll, noise sweep, the bass holds C2
bar 11 the ladder COMPRESSED: F5 F5 F5 F6 Eb6 Db6 | G5 G5 G5 E6 . . D6 E6 -> final F6
final  F6 (+F7) over Fm(add9): the leading tone E6 finally resolves
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the ladder hook + kick, offbeat bass, open hats, pumping pad, light crash, from sample 0 |
| 5.543 | 4 | the question: G5 G5 G5 E6 F6 G6 |
| 6.957 | 5 | shaker, doubled claps; 8.04 s: the piano/bell answer enters |
| 12.500 | 8 | the leading tone E6 held |
| 13.043 | 8 beat 3 | **BREAK**: kick out, snare roll + sweep |
| 13.913 | 9 | **DROP**: crash + sub, lead in octaves, galloping bass, tambourine 16ths |
| 17.391 | 11 | the compressed ladder |
| 19.130 | 12 | **final hit** F6 over Fm(add9), ring-out 0.85 s |

Sound: seven-voice PolyBLEP supersaw (JP-8000-style detune, stereo spread, ladder bite, glide into the leaps,
vibrato on held notes) doubled by a pluck for the attack; the answer is the real VCSL Steinway (bright octaves)
with a soft FM bell; bass: two detuned saws + square through a plucky ladder with a sine on the fundamental.

## C · THE UNEXPECTED HIT (130 BPM, D minor / Hijaz)

```
            steps  0~~ 1 2 3~~ 4 5 6~~ 7 8   9   10~~ 11  12  13  14~~ 15
kick + 808         X       x       x         x             x                 3-3-4-3-3 (tamborzão), no 4otf
palmas                         X                           X                 2 and 4 (3 real claps each)
call   tpt 1       A4      Bb4     A4    C#5 D5  E5       D5  C#5 D5         (Dm)  bars 1, 5, 9
       tpt 2       F4      G4      F4    A4  Bb4 C#5      Bb4 A4  Bb4        a diatonic third below
echo   trombones   D3/D4   Eb      D     F#  G   A        G   F#  G          (Gm)  bars 2, 6: a fifth lower
call'  tpt 1/2     A4      Bb4     A4    C#5 D5  E5  F5   G5~     F5  E5     (A7: the b9 and b13, Hijaz)
bar 4  band HIT on Dm, a trombone FALL (the 'wah'), trumpet stabs on 8 and 10, tuba walks A2 Bb2 B2 C#3 into bar 5
tuba (+808 an octave down) on the kick figure: root root fifth root approach
bars 5-8  the clarinet doubles the call an octave up and the echo two octaves up; agogo bell enters
bar 8  hit, tresillo stabs, then a TWO-BEAT STOP: only the clarinet runs A4 Bb4 C#5 D5 E5 F5 G5 G#5 -> A5
bars 9-10  tutti: clarinet / trumpets in thirds / trombones an octave below
final  D MAJOR (F#5 on top: the Picardy third), tuba D2, 808, then the trombone falls off it
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the trumpet call + kick/808 tamborzão, palmas, congas, bongos, darbuka, shaker, from sample 0 |
| 1.846 | 2 | the trombones echo the call a fifth lower |
| 4.846 | 3 | the call climbs to G5 over A7 |
| 5.538 | 4 | band hit; 6.01 s the trombone fall |
| 7.385 | 5 | the clarinet joins (octave up), agogo |
| 13.846 | 8 beat 3 | **STOP** (two beats): the clarinet run |
| 14.769 | 9 | **TUTTI**: the whole band in octaves, crash + sub |
| 18.462 | 11 | **final hit** D major, the trombone fall, ring-out 0.95 s |

Sound: every horn is a real recording from **VSCO-2 Community Edition** (Versilian Studios, CC0): trumpet
(staccato and sustain), old trombone (short and fall), tuba (staccato and sustain), clarinet (staccato and
sustain). Real round robins and dynamic layers; every take is pitch-measured, level-matched and re-trimmed at its
perceptual onset so the staccato horns speak on the grid. Percussion: VCSL (CC0) congas, bongos, darbuka, agogo,
claps, shakers. The 808 is synthesised.

## QA (`python3 source/kz_qa.py`, full report in `qa_report.json`)

QA_TABLE_PLACEHOLDER

## Rejected internal candidates
- A: an octave-bounce riff (G4-G5, too generic house), a blues-slide organ lick (generic), a flute or sax lead
  (too close to Kuru's flute and to C's horns).
- B: a plain repeated 16th riff (too close to well-known trance anthems), a piano-led hook (the brief forbids
  "depressing piano"; the piano only answers, bright and in octaves).
- C: Latin brass mambo over 4otf (not surprising enough), electro swing (clarinet + 4otf, too common), a
  Hijaz scale run up and down from the tonic (too close to a famous surf-rock / Greek standard; C's call uses the
  neighbour Bb and a turn instead).

## Rebuild

```bash
source setup/env.sh                                     # from the repository root (VCSL_DIR)
bash episodes/konzo/music/hooks/source/setup_vsco2.sh   # VSCO-2 CE, 5.2 GB, pinned commit (C's horns)
cd episodes/konzo/music/hooks/source
python3 render_kz.py all          # the three WAVs, cues/*_BEATS.json and stems/ (stems sum to the premaster)
python3 kz_qa.py                  # QA table + qa_report.json
python3 grit_check.py ../KONZO_C_THE_UNEXPECTED_HIT.wav
```
Renders are deterministic (re-rendering gives bit-identical WAVs). Each version is one score file
(`konzo_hook_a.py`, `konzo_hook_b.py`, `konzo_hook_c.py`, with its MIX table); shared: `kz_inst.py` (new
instruments and the VSCO-2 sampler), `kz_song.py`, `kz_master.py` (identical master chain for all three),
`render_kz.py`, and the engine copied from the Social Anxiety hooks (`dsp`, `synthcore`, `instruments`, `samples`,
`cp_inst`, `gw_inst`, `ss_inst`, `gw_mix`, `groove`, `qa`, `grit_check`).
