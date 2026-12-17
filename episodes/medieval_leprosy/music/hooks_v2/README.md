# MEDIEVAL LEPROSY: hook previews V2 (2026-12-17)

The user sent the same brief a second time, word for word, opening with "The previous music direction is completely
rejected. Start from scratch." I read that as a rejection of the three V1 previews in `../hooks/`. They stay
untouched as a backup. V2 shares no melody, riff, drum pattern or bassline with V1, and its whole sound source is
different:

**V2 is built on the Dancing Plague engine.**
- `source/engine.py` is a byte copy of the DP benchmark engine: pipe, fiddle, hurdy-gurdy, lute, club kick, deep and growl bass, riq, frame drum, woodblock and tabor.
- `source/v2.py` uses DP's own mix and master chain (DP master EQ, width, glue, tanh, 4× oversampled limiter), aimed at −13 LUFS.

V1 used new instruments (a synthetic kick and bass, VCSL samples) that the user had never approved. V2 uses the
timbres of the episode the user calls the benchmark.

| File | Concept | BPM / feel | Key | Length |
|---|---|---|---|---|
| `LEPROSY_V2_HOOK_1_MEDIEVAL_BOUNCE.wav` | one syncopated lute riff (3+3+4+3+3) that the bass and the pipe lock onto; the kick fills the holes | 132, swing 0.57 | E minor, Phrygian F | 15.6 s |
| `LEPROSY_V2_HOOK_2_DARK_FOLK_CLUB.wav` | fiddles hammer every 3rd 16th (3-against-4 cycle); growl bass pumps on the sidechain; hurdy-gurdy chant | 136, swing 0.52 | D harmonic minor | 15.26 s |
| `LEPROSY_V2_HOOK_3_CURSED_FESTIVAL.wav` | oom-pah two-step over a sinking chromatic bass; every 4th bar is 3/4 (a missing beat); the band stops while one person keeps clapping | 130, swing 0.62 | G major → G minor final | 15.06 s |

## How each one grooves

### 1. Medieval Bounce
```
  step      0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  accents   A  .  .  A  .  .  A  .  .  .  A  .  .  A  .  .      3 + 3 + 4 + 3 + 3
  lute      E4 .  e5 B4 .  e5 D5 .  e5 .  B4 .  g4 A4 b4 .      (lower case = ghost)
  pipe      B5 .  .  C6 .  .  B5 .  .  .  G5 .  .  A5 .  .
  bass      .  .  .  E  .  .  e' .  .  .  E  .  .  B  .  e'     only between the kicks
  kick      X  .  .  .  X  .  .  .  X  .  .  .  X  .  .  .
  clap      .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .      + tabor
  riq       .  .  X  .  .  .  X  g  .  .  X  .  .  .  X  g
  frame     .  .  .  D  .  .  .  .  .  .  D  .  .  g  .  .
  topline:  Em B C B G A | Em B C B F E | C B C B G A | B7 B C B A F#
```
- Bars 5-8 add more players:
  - the fiddle doubles the pipe;
  - the gurdy drone buzzes on the off-beats;
  - a woodblock plays on the accents.
- Bar 8 has one beat of total silence, then a B7 "ba-da-DUM" pickup, then the final E-minor hit.

### 2. Dark Folk Club
```
  fiddles   D . . A . . F . . E . . D . . A | . . F . . E . . D . . A . . F .   every 3rd 16th, 4-note cycle
  kick      X . . . X . . . X . . . X . . .
  growl     D2 sustained, sidechained 85 %: it pumps on every beat; glides D-F, Bb-A, octave lifts
  pops      . . . o . . . . . . . o . . . .
  ticks 16ths, shaker "tss-ts" on the off-beats, clap + tabor on 2 and 4, gurdy drone buzz on the off-8ths
  chant (gurdy, flute doubling from bar 5):
    Dm A4 . A4 . Bb A F --- | Bb/A G . G . A G E --- | Dm A . A . Bb A D5 --- | Bb/A7 C# . C# . D E A ---
```
- Bar 4 ends in a tom fill and bar 5 opens with a boom.
- In bar 8 the kick drops on beat 4 under a tabor roll; the final D-minor hit lands on bar 9.

### 3. Cursed Festival
```
  kick      X . . . . . . . X . . . . . . .      oom on 1 and 3
  bass      G-----  . . . . f' F#----- . . . . . f'   the lament line G F# F E Eb D; swung octave pickups
  lute      . . . . P . . . . . . . P . . .      "pah" chops with the claps
  riq       . . X g . . X . . . X g . . X .
  wood      . . . . . . . h . . . . . . . l      clip-clop pickups
  tune (pipe; gurdy joins in bars 5-8), one cell "DUM da-da DUM DUM" walking down with the bass:
    G  D G G B G | D/F# D F# F# A F# | F  C F F A F | C/E  (band stops, one clap)  G E slam
    Cm/Eb C Eb Eb G Eb | D7 D F# F# A C6 | G (3/4) B A G F# G
```
- Bar 8 is also 3/4: it bends toward minor (B A G F# E♭ D), and the final hit is G minor.

Cue times for all three are in `cues/N_CUES.json`: downbeats (including the 3/4 bars), stops, slams, every note and hit.

## QA (delivered WAVs, `qa_report.json`)

| | V2-1 Bounce | V2-2 Folk Club | V2-3 Festival | References |
|---|---|---|---|---|
| Integrated / true peak | −13.0 LUFS / −1.41 dBTP | −13.0 / −1.41 | −13.0 / −1.41 | |
| Short-term range | −13.4 … −12.4 | −13.6 … −12.2 | −13.4 … −12.6 | |
| First 0.8 s (momentary) | −12.6 | −13.1 | −13.0 | energy from sample 0 |
| Limiter max / p99 | 2.26 / 0.62 dB | 0.82 / 0.34 | 2.16 / 0.72 | ≤ 3 |
| Bass on the off-beats vs kick | −6.6 dB | −7.4 | −6.0 | Nuns −4.8, DP −5.0, Kuru −6.5, Tetanus −7.8 |
| Kick bloom | 327 ms | 249 | 159 (oom-pah, bass on the kick) | DP 231, Tetanus 244, Nuns 336 |
| Grit median / worst | −24.3 / −21.1 | −24.6 / −22.1 | −26.9 / −23.8 | ≤ −22 median |
| Octaves 63 / 125 / 250 / 500 / 1k / 2k / 4k | −2.6 / −8.6 / −14.5 / −14.1 / −7.4 / −15.0 / −18.4 | −1.4 / −8.4 / −16.2 / −14.9 / −15.6 / −16.9 / −20.3 | −3.3 / −7.6 / −11.0 / −11.4 / −7.5 / −16.0 / −20.4 | Tetanus −2.2 / −9.6 / −14.8 / −9.0 / −12.0 / −13.0 / −19.3 |
| Phone proxy, top 3 stems | pipe −31.9, lute −37.3, bass −40.4 | gurdy −37.6, fiddle −39.3, sub −41.7 | pipe −30.7, bass −39.0, lute −41.3 | |
| Pitch vs score (median) | +0.6 cents | +0.6 | +0.6 | ±5 |

**Other checks:**
- Renders are deterministic: an identical md5 on re-render.
- **Melody check** (`melody_lab.json`): the V2 lines were compared with the DP, Kuru V2, Tetanus, Nuns, PTSD-B, Egypt-A, Lake Nyos A/B/C and V1 Leprosy hooks.
  - Pitch-contour similarity is at most 0.5 everywhere, so every melody is new.
  - Bar-1 onset overlap reads high (up to 0.8) for the dense 16th-note parts: the lute riff and the festival tune. That metric only counts shared grid positions, and any busy bar shares most of them.
- The kick, the deep bass and the sub at 63 Hz carry the weight. Option 2's 31 Hz band (−20) is higher than the references because its growl bass goes down to A1/B♭1.

## Rebuild
```bash
source ../../../../setup/env.sh
cd source
python3 render.py all --stems      # -> ../LEPROSY_V2_HOOK_N_*.wav, ../cues/N_CUES.json, ../stems/N/ (not committed)
python3 qa.py 1 2 3 --refs         # -> ../qa_report.json
python3 melody_lab.py              # -> ../melody_lab.json
```

## Honest notes
- I cannot listen. Every number here is a measurement; the feel of the swing and the pump has to be judged by ear.
- The user gave no reason for rejecting V1. V2 changes everything at once:
  - the sound source (the DP engine);
  - the riffs;
  - the melodies;
  - the drum patterns.

  A one-line reason ("the kick", "the melodies", "too busy") would make V3, if needed, much more precise.
- Option 3's 3/4 bars are deliberately surprising. If they break the dance for the film, they can be straightened to 4/4 without touching the tune.
