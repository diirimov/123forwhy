# KONZO · V2: three ~20 s African dance-hit previews

Status: **awaiting the user's choice.** The phase 1 previews (`../hooks/`) were rejected ("Discard their musical
direction"); they stay there as backups. This is the V2 brief (verbatim in `../../BRIEF_MUSIC_V2.md`, logged in
`../../FEEDBACK_LOG.md`): Mozambique 1981, a village dancing in hard sunlight with an invisible danger coming, "an
EXTREMELY CATCHY AFRICAN DANCE HIT" in the creative spirit of KURU JUNGLE DANCE V2, without reusing its melodies.
Music only: no full soundtrack and no animation until one version is chosen.

| File | Tempo / key | Identity in one line |
|---|---|---|
| `KONZO_V2_A_VILLAGE_DANCE.wav` | 134 BPM, D major with a B-flat shadow, 16th swing 0.55 | **The marimba calls, the village answers.** A bright wooden marimba plays a playground figure (sol-mi-sol-DO-la-sol) in a 3+3+2+2 accent with a quick pickup; in the last beat of every bar the people answer with stamping feet, hand claps and a gang "HEY!" (real recorded voices). In the last section the whole village claps the hook along. |
| `KONZO_V2_B_CURSED_HARVEST.wav` | 136 BPM, E minor with a Phrygian F, 16th swing 0.54 | **A tune that limps, and a flute that creeps.** A balafon call in a 1+2+2+1+2+2 limp, answered every bar by four breathy flute notes that creep up chromatically to the fifth (G, A♯, B, then down to E). Cassava pestles pound on the "&" of 2 and 4; a talking drum calls in the stop. |
| `KONZO_V2_C_MOZAMBIQUE_GROOVE.wav` | 132 BPM, A major, 16th swing 0.53 | **A guitar that sings in thirds, two woods that talk.** A clean electric guitar riff in parallel thirds and sixths (the marrabenta guitar sound) over an Afro-house kick; at the end of every bar a bright high balafon asks and a dark marimba answers. In the middle section the balafon calls on a major chord and the marimba answers with the same shape on its relative minor; then the guitar breaks alone and the riff comes back for four bars. |

All three files: 48 kHz / 24-bit PCM stereo, **−13.0 LUFS integrated, −1.35 dBTP**, no clipping, the full groove
and the signature melody from sample 0 (first audible sample at 0.25–0.31 ms). Lengths: A 20.50 s, B 20.26 s, C
20.80 s (11 bars plus the final hit's ring-out).

## What was taken from Kuru V2 (and what was not)

`archive/episodes/kuru_laughing_death/kuru/v2/score_v2.py` and `wind.py` were read as scores and the delivered
master was measured with the house groove meter. Kept as **principles**: the melody from the first beat; a hook
built as call and response; a real wooden mallet instrument doubling or answering a breathy wind; a rubber "bounce"
bass sidechained to a four-on-the-floor kick layered with a real frame drum; dense, humanised hand percussion
(congas, bongos, shakers, claps); a stop that pays off on the next downbeat; a final hit that rings; and the
wind phrasing model (scoops, slurs, delayed breath vibrato, falls, breath noise), applied here to a real flute.
**Not** reused: Kuru's hook (D5 D5 B♭5 A5 G5 A5 F5, rhythm 2-1-3-2-1-1-4), its Andalusian Dm C B♭ A progression,
its offbeat bass grid (steps 2 3 6 7 10 11 14 15), its tumbao and slit-log patterns, its laughs. The QA below
measures the melodic distance to Kuru's hook and to the three rejected phase 1 hooks: no shared figure.

## A · VILLAGE DANCE (134 BPM, D major)

A marimba-only song: no balafon, no flute.

```
             steps  0 . . 3 . . 6 . 8 . 10 11 | 12  13    14    15
call  marimba       A5    F#5   A5  D6  B5 A5 |                         sol-mi-sol-DO-la-sol, accents 3+3+2+2+1+1
answer village                                |     STOMP STOMP         (bars 1, 3, 5, 7, 9)
                                              | HEY!                    (bars 2, 4, 10, 11; bar 6: two claps)
   the same shape on every chord: G  B5 G5 B5 E6 C#6 B5 (a lydian C# wink) · Bm  F#5 D5 F#5 B5 G5 F#5 (the G:
   a flicker of danger) · Em  G5 E5 G5 C6 A5 G5 · Bb-A  F5 D5 F5 | A5 F#5 E5 (the shadow falls into the dominant)
bass  (rubber)      D2    D3pop A2      B2 A2 | rests under the stamps; on G it walks B2 A2 F#2 back home, and in
                                                bar 10 A2 G2 F2 down into the Bb of bar 11
comp  marimba       offbeat dyads (D4-A4 register), dead strokes
drums               kick + frame drum on every beat, organic claps on 2 and 4 (three hands), shaker 16ths,
                    cabasa on the offbeat 8ths, djembe (tone-tone, slap-ghost; an extra tone every second bar),
                    muted conga + tumba; the hand drums sit 7 ms behind the kick
bars 1-4   HOOK         D | G | D | Bb-A
bars 5-8   AROUND THE   Bm | G | Em | A; a kalimba bubbles on the off-16ths. Bar 8: the marimba ROLLS on A5 + C#5,
           FIRE         runs up B5 C#6 and the band STOPS on beat 3: STOMP . STOMP . CLAP . CLAP, the village alone
bars 9-11  EVERYBODY    the band crashes back with a gang HEY on the downbeat; a second, softer marimba doubles the
                        figure an octave below and the whole village claps the hook's 3+3+2 along (four real hands,
                        spread wide); bar 11 the Bb-A shadow
final      D major: a rolled marimba chord D5 F#5 A5 D6, low marimba D4, bass D2 + pop, kick, stamps, claps,
           the last HEY
```

## B · THE CURSED HARVEST (136 BPM, E minor, Phrygian F)

```
             steps  0  1  .  3  .  5  6  .  8  . | 10  11   12~~  14~~
call  balafon       E5 G5    E5    B4 F#5   E5   |                        rhythm 1+2+2+1+2+2: "da-DA . da . da-DA . da"
answer flute                                     | G5  A#5  B5    E5      b3, #4, 5, 1: A# B is the chromatic creep
   the same four-note shape on every chord: Am  G5 G#5 A5 E5 · F  A5 B5 C6 F5 (lydian, diatonic to the key)
                                            · B7 A5 A#5 B5 D#5; in bar 4 the B5 is held over the bar line
                                              into C, where it is the major seventh
harmony    i - iv - bII - V  (Em Am F B7). The F a semitone above home is the curse; on B7 the balafon leans on
           C5 (the b9) before it lands on B4. No Andalusian descent (that was Kuru's).
bass       E2 E2 . B2 . . E3pop . E2 . . D3 B2 . E2 .   it limps WITH the call (0 1 3 6 8: root, root, fifth,
           octave pop, root), then walks seventh-fifth-root under the flute (11 12 14)
pestles    two wooden pestles in a mortar on the '&' of 2 and 4 (a second, lighter pestle joins in bars 9-11)
drums      kick + frame drum, claps on 2 and 4, shaker 16ths leaning on the last 16th of each beat + a large
           shaker on the offbeats, conga mute-open pairs with tumba on 6 and 13 (a muted pickup every second
           bar), bongo chatter, a rumba clave (3-2); the hand drums sit 7 ms behind the kick
bars 1-4   HOOK        Em | Am | F | B7; bar 4 the flute holds B5 across the bar line
bars 5-6   THE FIELD   C | B7: the balafon rests and the flute sings (B5 over C, then down to E5; on B7 it leans
                       on C5, the b9, then runs up B4 D#5 F#5 A5 and falls); the Mozambican nyunga-nyunga mbira
                       starts a 3-note cycle that runs across the bar lines (a cross-rhythm that realigns every
                       3 bars)
bars 7-8   THE CURSE   Em hook; bar 8 on F: the band hits B on beat 3 and STOPS. A talking drum calls (two short
                       bends and a long fall: a real quinto stroke bent in pitch), the pestle and a low gang
                       "HEY" answer
bars 9-11  HARVEST     the hook returns on the downbeat, a low marimba doubles the balafon an octave below;
                       Em | F | B7, a low "HEY" after the flute's B5 in bar 11
final      E minor: balafon B4 E5 G5, low marimba, bass E2 + pop, kick, pestle; the flute's last E5 sags as the
           breath runs out
```

## C · MOZAMBIQUE GROOVE (132 BPM, A major)

Inspired by marrabenta (the guitar dance music of Maputo), by the interlocking of Chopi timbila xylophone
orchestras and by modern Afro-house, used freely. It does not claim to be any of them. Its form is its own
(4 + 2 + 1 + 4 bars, the break in bar 7), and its top end is a hi-hat motor rather than a shaker.

```
             steps  0 .  2 .  4 . .  7 .  9 10 . | 12  13  14  15
riff  guitar        E5   F#5  A5     F#5  E5 C#5 |                    top line; a third or sixth below it
                    C#5  D5   C#5    D5   C#5 A4 |                    rhythm 2+2+3+2+1+2 (the 3 pushes beat 3 early)
woods                                            | E5  A5  C#6 B5      bar 1: the bright high balafon asks
                                                 | B4  G#4 F#4 E4      bar 2: the dark marimba answers
harmony    A | D-E | F#m | D-E  (bright, bright, darker, home)
bass       funk synth bass: root, a dead ghost, octave POP, fifth, root, sixth, POP, fifth, third, approach
guitar 2   the "chika": fretting-hand-muted strums on the offbeat 8ths, an upstroke ghost on the last 16th of
           beats 2 and 4
drums      warm Afro-house kick + frame drum, claps on 2 and 4, a rim push on the 'a' of 2, a closed hi-hat
           16th motor with open hats on the offbeats, rolling congas (mute/open, tumba, quinto) and djembe 7 ms
           behind the kick, a 16th conga roll into bars 5 and 12
bars 1-4   HOOK         guitar riff + wood answers
bars 5-6   TIMBILA      A-F#m | D-Bm: the balafon calls on the major chord (5 1 3 2 1 5), the marimba answers in
                        the same shape on the relative minor, an octave and a minor third lower; the guitar comps
bar 7      BREAK        E: marimba and bass in octaves (E G# B D), then the band stops on beat 3 and the guitar runs
                        up alone: B4 C#5 D5 D#5 E5 F#5 G#5 B5
bars 8-11  THE STREET   the riff returns on the downbeat with a group "WOO!" (real voices) and stays for four bars,
                        tambourine, bongos; bar 11 F#m-E, both woods answer together an octave apart (E G# B D up
                        into A)
final      A major: guitar A4 C#5 E5 A5, balafon C#6 A5, low marimba A2 A3, bass A1 + pop, kick, claps
```

## Instruments and honesty notes

- **Real recordings (CC0):** VCSL marimba (Outrigger), balafon (hard and soft mallets), Kenyan kalimba, the
  *Nyunga Nyunga, Mozambique* mbira, congas, bongos, frame drum, cajón, slit log, claves, shakers, cabasa,
  tambourine, solo claps, hi-hats; VSCO-2 flute (staccato, non-vibrato and vibrato sustains). Every pitched zone is
  measured at load (the VCSL mallets and the VSCO-2 flute are labelled an octave below what they sound).
- **The voices** are eight short CC0 one-shots (Freesound, via the strudel-samples collection; provenance and
  md5 in `../samples/vox_cc0/README.md`): a tenor "HEY!", a low "ayy", a group of men shouting "WOO!". They are
  cut into syllables, tuned to a chord tone with Rubber Band R3 **with formant preservation** and stacked 2-4 deep
  with small pitch, timing, formant and pan differences (how gang vocals are produced in a studio). Nothing is
  synthesised: no chant, no choir, no laughter, no robotic voice. They are short accents only.
- **The foot stomps are not recordings of feet**: no CC0 stomp recording is available to this project. Each stomp
  is layered from real hand-drum hits (a cajón bass tone tuned down, a muted frame drum, a muffled tumba) plus a
  short band-limited scuff, and a "group" stomp is 4-7 of them 2-20 ms apart, panned across.
- **The cassava pestle** is wood on wood from real samples: the VCSL low slit log tuned down a major sixth, a cajón
  thump and a claves knock two octaves down.
- **Synthesised:** the four-on-the-floor kick (under a real frame-drum hit), a short snap inside each clap (under
  three real solo claps), the basses (A and B: Kuru V2's rubber
  bounce bass; C: a funk synth bass) and the electric guitars (a waveguide string model with pick, pickup and amp,
  from the Lake Nyos hooks).

## QA

| Check | A · Village Dance | B · Cursed Harvest | C · Mozambique Groove |
|---|---|---|---|
| Length (s) | 20.50 | 20.26 | 20.80 |
| Integrated loudness / true peak | -13.0 LUFS / -1.35 dBTP | -13.0 LUFS / -1.35 dBTP | -13.0 LUFS / -1.35 dBTP |
| Loudness of the first 2 s (LUFS) | -13.16 | -12.91 | -13.42 |
| Master limiter gain reduction (dB) | 2.23 | 2.15 | 1.92 |
| Clipped samples / click candidates | 0 / 0 | 0 / 0 | 0 / 0 |
| First audible sample (ms) | 0.25 | 0.29 | 0.31 |
| Grit median / worst (dB; house target ≤ about −21) | -29.1 / -21.0 | -26.6 / -23.9 | -26.0 / -17.3 |
| Mono fold-down (LU) / stereo correlation | -0.12 / 0.965 | -0.07 / 0.982 | -0.06 / 0.984 |
| Phone-speaker loudness drop (LU) | -4.23 | -5.77 | -5.57 |
| Last section vs hook (LU) | +0.60 | +0.45 | +0.12 |
| Kick bloom (ms) / bass gap (dB) | 133 / -6.3 | 91 / -6.3 | 65 / -3.2 |
| Lead pitch vs score: median / p90 (cents) | 1.0 / 4.3 (marimba) | -2.1 / 4.7 (balafon) | 0.5 / 13.6 (gtr_lead) |
| Bass pitch vs score: median / p90 (cents) | -2.2 / 6.0 | -0.2 / 4.3 | -2.2 / 4.1 |

**Melodic distance** (shared interval-rhythm trigrams, `kz2_qa.py`): 0.0 between every pair of A, B, B's flute
answer and C; 0.0 against Kuru V2's hook and against all three rejected phase 1 hooks. On intervals alone, A shares
one trigram with Kuru (−2 +2 −4), but only across its bar line: B5 A5 at the end of a D bar, then B5 G5 at the
start of the G bar, five 16ths later, with the village's answer in between. Kuru plays it as one tight figure (A5 G5 A5
F5). A–C share 0.0 interval trigrams.

**Harmony** (a semitone scan over every logged note): what remains is intended colour (B: the F a semitone above
the E home, and the b9 C over B7; A: the lydian C♯ passing over G and the "danger" G over B minor; C: chromatic
bass approach notes), or short release tails at chord changes.

**Stops** in the beat JSON (`cues/*_BEATS.json`, `stops`): A 13.433–14.328 s, B 13.355–14.118 s (after the hit on
B), C 11.818–12.727 s.

## Rebuild

```bash
source setup/env.sh                         # VCSL_DIR; VSCO-2 is fetched by source/setup_vsco2.sh if missing
cd episodes/konzo/music/hooks_v2/source
python3 render_kz2.py all                   # -> ../KONZO_V2_*.wav, ../cues/*_BEATS.json, ../stems/<NAME>/*.flac
python3 kz2_qa.py                           # -> ../qa_report.json and the table above
```
Rendering is deterministic (seeded): the same command rebuilds bit-identical files. Rubber Band results are cached
in `~/.cache/hms/gw_vox`.
