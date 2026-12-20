# KONZO · Phase 1: three ~20 s dance-hit hook previews

Status: **awaiting the user's choice.** No full soundtrack and no animation until one version is selected (the
brief is saved verbatim in `../../BRIEF_MUSIC.md` and logged in `../../FEEDBACK_LOG.md`). The music is free of the
subject: no disease sounds, no heartbeat, no narration, no voices of any kind.

| File | Tempo / key | Identity in one line |
|---|---|---|
| `KONZO_A_THE_BOUNCE.wav` | 134 BPM, G dorian (Gm7 / C7 vamp), 16th swing 0.56 | **A conversation.** A Leslie organ calls a playground chant in the Cuban cinquillo rhythm on beats 1-2; a funk bass answers on beats 3-4 with an octave pop. Muted funk guitar, a conga tumbao, shaker, swung hats. Funk form: hook, a bass-solo breakdown, the band comes back on E♭maj7, then the disco-string bounce. |
| `KONZO_B_DANCE_ADDICTION.wav` | 138 BPM, F minor (harmonic minor on C), straight 16ths | **A ladder.** One supersaw cell "da-da-da DAAA da- DAAAA" played four times, the leap wider each time (5th, minor 6th, octave, then the leading tone), answered by bright piano octaves and a bell; an offbeat pumping bass that gallops in the drop. Eurodance form: build, break, drop. |
| `KONZO_C_THE_UNEXPECTED_HIT.wav` | 130 BPM, D minor (harmonic minor, Hijaz on A7, Picardy D major ending) | **A Balkan brass band at a Brazilian baile.** Real trumpets, trombones, tuba and clarinet over a baile-funk tamborzão groove (kick + 808 on 3-3-4-3-3, palmas, congas, bongos, darbuka, agogo). Form: accelerating exchanges. The sections trade the hook a bar each, then half a bar, then a beat each, then all play it together. |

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
**between** the kicks; call and response; a release that pays off on the next downbeat; the fullest bars last; a final
hit that rings. The three previews get there by three different forms (A: a breakdown and return, B: a break and
drop, C: exchanges that speed up into a tutti), so they differ in structure as well as in melody, harmony, rhythm
and instruments.

| (bars 1-8) | Kuru V2 | Tetanus | DP | **A** | **B** | **C** |
|---|---|---|---|---|---|---|
| `off_gap`: 40-250 Hz between the kicks vs on them (dB) | −1.8 to −2.7 | −2.1 to −3.1 | −1.8 to −3.4 | **−3.8** | **−1.1** ¹ | **−0.2** ¹ |
| `bass_8off`: bass harmonics on the offbeat 8ths vs on the beat (dB) | −7.2 | −4.4 to −5.8 | | −7.5 | −2.6 ¹ | +0.9 ¹ |
| kick bloom, mix (ms to −12 dB) | 96-104 | 107 | 33-46 | 61 | 105 | 73 |
| high-band (2-12 kHz) onsets per second ² | 8.2 | 6.2 | 7.8 | 8.8 | 8.1 | 6.4 |
| octave bands re 63 Hz: 125 / 250 / 500 / 1k / 2k / 4k / 8k | −4.7 / −14.6 / −12.2 / −11.1 / −17.6 / −20.2 / −26.9 | −6.4 / −12.9 / −7.4 / −8.1 / −7.7 / −17.0 / −26.2 | −5.5 / −9.6 / −10.9 / −15.8 / −18.1 / −20.2 / −20.7 | −8.1 / −14.2 / −10.3 / −9.6 / −12.9 / −18.2 / −26.3 | −8.2 / −14.5 / −16.4 / −12.1 / −18.4 / −21.6 / −26.0 | −5.5 / −8.8 / −12.2 / −10.3 / −12.5 / −18.9 / −29.4 |

¹ B's Eurodance bass sits ON the offbeat 8ths by design (the "pah" of the pump), so it is louder there than in the
references; C has no four-on-the-floor (its kick, 808 and tuba play 0 3 6 10 13), so "between the kicks" does not
apply. ² librosa onset detection on the 2-12 kHz band of the first 8 bars, the same method for all six files.

## A · THE BOUNCE (134 BPM, G dorian): funk form

```
            steps  0   1   2   3   4   5   6~~~~~~ 8   9   10  11  12  13  14  15
call  organ        D5      Bb4 D5      E5  D5~~~~~                                   the cinquillo x.xx.xx. ;
      (planing     Gm      Gm  Gm      C/G Gm                                         every E5 turns the organ
       triads)                                                                        into C over G (dorian IV)
answer bass                                        F2  G2  .   D2  F2  appr          (b7, octave POP, 5th, b7,
                                                       pop                            chromatic approach)
congas             tumbao: muffled 0 2 6 8 10, quinto slap 4, open tones 12 14, tumba 15
bar 4      the call ends UP on C major (C5 E5 G5: the lift); the bass walks down Bb2 A2 Ab2 into G1
bars 5-6   BREAKDOWN: organ and hats out. The bass solos, doubled two octaves up by a muted guitar:
           G1 G2(pop) F2 D2 F2 G2(pop) Bb2 G2(pop) D2 F2 B1 | C2 C3(pop) Bb2 G2 Bb2 C3(pop) E3 C3(pop) G2 F2 E2
bar 7      RETURN on Ebmaj7: the chant turns minor (Eb5 instead of E5), open hats, tambourine
bar 8      D7#9: the call on D7, a #9 stab (F#4 C5 F5), a snare/clap fill, a string rip, the bass slides D2 -> G2
bars 9-11  BOUNCE: disco strings, a narrow saw lead doubles the chant an octave up, octave-pop bass ghosts;
           bar 10 the call arrives an 8th LATE (the hiccup); bar 11 Ebmaj7 -> D7#9, three #9 stabs
final      Gm9 (G4 Bb4 D5 F5 A5) on organ, strings and guitar, bass G1 + octave pop, kick, crash
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | organ chant + kick, clap, swung hats, shaker, conga tumbao, guitar scratches, from sample 0 |
| 1.119 | 1 | the bass answers (every bar) |
| 6.045 | 4 | the lift: the call ends on C major, the bass walks down into bar 5 |
| 7.164 | 5 | **BREAKDOWN**: the bass solo with its guitar double, offbeat chops, congas |
| 10.746 | 7 | **RETURN**: crash, the organ comes back on Ebmaj7 (the chant turned minor), open hats, tambourine |
| 13.881 | 8 beat 4 | snare/clap fill, string rip, bass slide |
| 14.328 | 9 | **BOUNCE**: crash + sub, disco strings, the saw lead doubles the chant |
| 16.343 | 10 | the hiccup (the call an 8th late) |
| 19.701 | 12 | **final hit** Gm9, ring-out 0.75 s |

Sound: the organ is a synthesised tonewheel organ (`kz_inst.organ`: drawbars 4-6-8-8-4-6-2-0-4, percussion on
the 3rd harmonic, key click, leakage, tube drive, a soft fold-back above F#8) through a two-rotor Leslie simulation
(horn and drum Doppler + AM, two mics; the side channel narrowed to 60 % so the hook survives a mono phone). Funk
bass: saw + square through a ZDF ladder with a snappy envelope and a clean sine sub. Guitar: Karplus-Strong muted
chords and single notes. Strings: the Social Anxiety disco section (`ss_inst.strings`).

## B · DANCE ADDICTION (138 BPM, F minor): Eurodance form

```
            steps  0   1   2   3~~~~~~~~   6~~~~   8~~~~~~~~~~~~~~~~~~~~~  10  11  12~~~~~~
lead (supersaw + pluck)
bar 1  Fm          F5  F5  F5  C6          Bb5     Ab5                     leap a 5th
bar 2  Db          F5  F5  F5  Db6         C6      Ab5                     leap a minor 6th
bar 3  Bbm         F5  F5  F5  F6          Eb6     Db6                     leap an octave
bar 4  C           G5  G5  G5  E6          D6      E6                      the leading tone E-natural, and it hangs there
answer (piano octaves + bell, bars 5-7 and 9-10, inside the held note)  Eb6 F6  C6 / Db6 / Bb5
bass   the offbeat 8ths (steps 2 6 10 14) on the root, sidechained to the kick;
       from bar 4 a 16th approach on step 15 into the next root (Eb2 -> Db, C2 -> Bb, Db2 -> C, E2 -> F);
       bars 5-8 octave ghosts on 7 and 11; the drop the full gallop (an octave ghost after every offbeat)
bar 8  G5 G5 G5 E6 held three beats: kick out for beats 3-4, snare roll, noise sweep, the bass holds C2 and
       slides up to F2 on the last 16th, into the drop
bar 11 the ladder COMPRESSED: F5 F5 F5 F6 Eb6 Db6 | G5 G5 G5 E6 . . D6 E6 -> final F6
final  F6 (+ F5) over Fm(add9): the leading tone E6 finally resolves
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the ladder hook + kick, offbeat bass, open hats, pumping pad, light crash, from sample 0 |
| 5.543 | 4 | the question: G5 G5 G5 E6 D6 E6 |
| 6.957 | 5 | shaker, doubled claps, ghost snares, a busier bass; 8.04 s: the piano/bell answer enters |
| 12.500 | 8 | the leading tone E6 held |
| 13.043 | 8 beat 3 | **BREAK**: kick out, snare roll + sweep |
| 13.804 | 8 step 15 | the bass slides C2 -> F2 |
| 13.913 | 9 | **DROP**: crash + sub, the lead doubled an octave below, galloping bass, tambourine 16ths |
| 17.391 | 11 | the compressed ladder |
| 19.130 | 12 | **final hit** F6 over Fm(add9), ring-out 0.85 s |

Sound: seven-voice PolyBLEP supersaw (JP-8000-style detune, stereo spread, ladder bite, vibrato on held notes; it
scoops into a leap only in the question bars 4, 8 and 11) doubled by a pluck for the attack; in the drop a second
supersaw an octave BELOW thickens it (an octave above was shrill on C7-F7). The answer is the real VCSL Steinway
(bright octaves) with a soft FM bell at unison; bass: two detuned saws + square through a plucky ladder with a
sine on the fundamental. Honest note: i-VI-iv-V (Fm Db Bbm C) is the Eurodance progression and the
three-repeated-notes-then-long-note rhythm is an old figure; what makes B its own is the ladder (the leap widens
each bar) and the hanging leading tone that only resolves on the final hit.

## C · THE UNEXPECTED HIT (130 BPM, D minor / Hijaz): accelerating exchanges

```
            steps  0~~ 1 2 3~~ 4 5 6~~ 7 8   9   10~~ 11  12  13  14~~ 15
kick + 808 + tuba  X       x       x         x             x                 3-3-4-3-3 (tamborzão), no 4otf
palmas                         X                           X                 2 and 4 (a clap + 3 real claps)
call   tpt 1       A4      Bb4     A4    C#5 D5  E5       D5  C#5 D5         (Dm)
       tpt 2       F4      G4      F4    A4  Bb4 A4       Bb4 A4  A4
echo   trombones   D4/D3   Eb      D     F#  G   A        G   F#  G          (Gm): a fifth lower, in octaves
call'  tpt 1       A4      Bb4     A4    C#5 D5  E5  F5   G5~     F5  E5     (A7: the b9 and b13, Hijaz)
       tpt 2       E4      G4      E4    A4  Bb4 C#5 D5   E5      D5  C#5
tuba (808 an octave down): root root fifth root + an approach on 13 (F#2 -> Gm, Bb2 -> A7, C#3 -> Dm, E2 -> A7)

bars 1-4   A BAR EACH: call (trumpets) / echo (trombones) / call' (trumpets) / bar 4 a micro-exchange:
           band HIT on Dm (0), trombone stabs (3, 6), trumpet stabs (8, 10), the tuba walks A2 Bb2 B2 C#3
bars 5-6   HALF A BAR EACH: bar 5 trumpets A Bb A | trombones answer C#4 D4 E4 D4 C#4 D4;
           bar 6 trombones D Eb D | trumpets + clarinet answer F#5 G5 A5 G5 F#5 G5. Agogo enters; the tuba
           arpeggiates root / third / fifth
bar 7      A BEAT EACH (A7): beat 1 trumpets A Bb, beat 2 trombones A3/E3, beat 3 clarinet C# D E F,
           beat 4 EVERYONE G F E
bar 8      the whole band hits the tresillo (0 3 6), then the clarinet runs A4 Bb4 C#5 D5 E5 F5 G5 G#5 -> A5
           over the groove (no stop)
bars 9-10  TUTTI: trumpets in thirds, clarinet an octave up, trombones doubling trumpet 2 an octave down
final      D MAJOR (F#5 on top: the Picardy third), clarinet A5, trombones A3 D3, tuba D2, 808
```

| Time (s) | Bar | Event |
|---|---|---|
| 0.000 | 1 | the trumpet call + kick/808/tuba tamborzão, palmas, congas, bongos, darbuka, shaker, from sample 0 |
| 1.846 | 2 | the trombones echo the call a fifth lower |
| 4.846 | 3 | the call climbs to G5 over A7 |
| 5.538 | 4 | band hit, trombone stabs, trumpet stabs, tuba walk-up |
| 7.385 | 5 | **HALF A BAR EACH**: trumpets, then trombones; agogo; crash |
| 10.154 | 6 beat 3 | trumpets + clarinet answer the trombones |
| 11.077 | 7 | **A BEAT EACH**: trumpets, trombones, clarinet, then everyone (12.46 s) |
| 12.923 | 8 | the whole band hits the tresillo |
| 13.846 | 8 beat 3 | the clarinet run |
| 14.769 | 9 | **TUTTI**: the whole band at once, crash + sub |
| 18.462 | 11 | **final hit** D major, ring-out 0.95 s |

Sound: every horn is a real recording from **VSCO-2 Community Edition** (Versilian Studios, CC0): trumpet
(staccato and sustain), trombone, tuba (staccato and sustain), clarinet (staccato and sustain). Real round robins
and dynamic layers; every take is pitch-measured (a few clarinet and tuba files are labelled a semitone off and
are retuned), level-matched and re-trimmed at its perceptual onset so the staccato horns speak on the grid.
Percussion: VCSL (CC0) congas, bongos, darbuka, agogo, claps, shakers. The 808 is synthesised. There is no
trombone fall anywhere: a "wah-wah" fall would read as mockery in a film about a disease.

## QA (`python3 source/kz_qa.py`, full report in `qa_report.json`)

| | A | B | C |
|---|---|---|---|
| length | 20.45 s | 19.98 s | 19.41 s |
| format | 48 kHz / 24-bit PCM stereo | same | same |
| loudness, integrated | −13.0 LUFS | −13.0 LUFS | −13.0 LUFS |
| loudness, first 2 s / short-term max | −13.39 / −11.54 | −12.76 / −12.46 | −12.94 / −12.17 |
| true peak / clipped samples | −1.35 dBTP / 0 | −1.35 dBTP / 0 | −1.35 dBTP / 0 |
| limiter gain reduction (max) | 2.7 dB | 1.5 dB | 1.0 dB |
| first audible sample | 0.29 ms | 0.29 ms | 0.33 ms |
| mono fold-down / stereo correlation | −0.59 LU / 0.86 | −0.11 LU / 0.98 | −0.10 LU / 0.97 |
| phone-speaker proxy (loudness lost) | −1.8 LU | −5.0 LU | −3.4 LU |
| click candidates | 0 | 0 | 0 |
| grit, median / worst 1-s window (target about −21 or lower) | −21.1 / −18.4 | −25.8 / −23.9 | −20.8 / −16.4 ³ |
| section loudness (LUFS) | hook −13.3, breakdown −14.9, return −13.3, bounce −12.0 | hook −13.3, answer −13.1, drop −12.6 | hook −13.7, halves −13.0, beats −13.2, tutti −12.4 |
| pitch vs score, median cents (p90) | organ −3 (25), saw +0, guitar +0, bass −3 (17) | lead −0, lead octave 0, piano +2 (20), bass −2 | trumpets −9 (28), trombones +3 (59), clarinet −8 (24), tuba 0 (16) ⁵ |
| melodic overlap with the other two (shared interval-rhythm trigrams) | 0 | 0 | 0 |

³ The grit meter counts the breath and buzz of real brass as noise; the bell- and organ-heavy approved Nuns master
read −18.0 on the same meter. ⁴ C's horn stems hold two players each (the harmony) and real attack scoops, which
inflate the p90; single notes measured with YIN are within ±8 cents.

Semitone-clash scan of every score (all layers, notes overlapping more than 60 ms): only intended colours remain
(D over Ebmaj7 and C over Db as major sevenths three octaves apart in A and B; the b9 Bb over A7 in C, the Hijaz
colour; the clarinet run's C#5 passing over D3).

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
