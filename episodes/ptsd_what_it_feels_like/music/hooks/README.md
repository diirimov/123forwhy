# PTSD: WHAT IT FEELS LIKE · music hook prototypes (3 previews)

Three different hook directions for the user to choose from **before** the full 62–65 s soundtrack
(CLAUDE.md §0.5). Music only: no full soundtrack and no animation have been made.

| File | Title | Tempo / key | Lead | Length |
|---|---|---|---|---|
| `PTSD_HOOK_A_BROKEN_MEMORIES.wav` | **Broken Memories** | 132 BPM, F minor over a sinking bass | music box; detuned upright piano answers | 12.26 s |
| `PTSD_HOOK_B_PANIC_ATTACK.wav` | **Panic Attack** | 138 BPM, C♯ minor (A, G♯7♭9) | Dan Tranh (steel-string zither) in octaves | 14.91 s |
| `PTSD_HOOK_C_TWO_REALITIES.wav` | **Two Realities** | 136 BPM, G major ↔ E minor | one melody: grand piano + bells ↔ the same piano, deep and out of tune | 13.65 s |

All three: 48 kHz / 24-bit stereo, **−13.0 LUFS integrated, ≤ −1.2 dBTP**, short-term maximum −12.7 / −12.6 /
−12.6 LUFS (level-matched for a fair A/B/C). Melody, kick and low end sound from **sample 0**; full groove from
bar 1. No voices, no screams, no risers, no breakdowns. Each has a `_BEATS.json` (grid with 60 fps frames,
chords, melody onsets, kicks, hook-specific cues) and stems in `stems/` (git-ignored, re-rendered by the script).

## What the reference tracks taught (and what was not reused)

Studied: Kuru Jungle Dance V2/V3, Tetanus, Dancing Plague and the approved Black Death V3 (their source, READMEs
and masters). The principles kept:

1. **The hook is a rhythmic cell** you can clap (Tetanus 3+3+2 clench, Kuru 2-1-3-2 sigh, DP 3-1-2-2-4, Black
   Death's syncopated held note). Each new hook has its own cell and none of those.
2. **It behaves like a sung phrase**: 3–5 notes per second, short notes into a **held, syncopated note**, a fall,
   and a **gap the band answers**.
3. **Repetition with a changed ending**: the head returns unchanged, only the tail moves (and climbs).
4. **One fingerprint note** that should not be there.
5. **Hook and low end at sample 0**, bass owning the offbeats, short kick tail, keyed sidechain, mono low end.

Not reused: any of their melodies, chord loops, keys' signature turns (the 5–♭6–5 Phrygian turn, the
harmonic-minor "grin", the lower-neighbour twitch) or instrument line-ups.

## The three hooks

Bars are numbered from 1; steps are 16ths (0–15).

### A — Broken Memories (132 BPM)
```
bass    F          Eb          D            Db            Bb         C          F
chord   Fm         Ab/Eb       Dm7b5        Dbmaj7(#11)   Bbm9       C7b9       Fm (hit)
box     RHYME      settles     RHYME        climbs to Ab6 RHYME      WRONG      F
RHYME = C6 Eb6 C6~~ | Ab5 C6 F6~~ | Eb6 C6          "da da-DAA, da da-DAA, da da"
WRONG = Bb5 C6 Db6~~ (was Eb6) | C6 Bb5 G5~~ | E5 G5   -> F
```
- **Identity, "the skip":** a skipping-rope cell (8th, 16th, held dotted 8th) twice a bar; the held notes fall
  on the weak 16ths, so it bounces. The tune is an innocent minor-pentatonic rhyme.
- **Beautiful but unsettling:** the piano holds one frozen F-minor triad while the **bass sinks** F–E♭–D–D♭–B♭–C.
  The same rhyme is tender over Fm and A♭/E♭, uneasy over D half-diminished, strangely bright over D♭ Lydian
  (the climb passes a G natural), then dark over C7♭9.
- **The memory breaks:** the rhyme comes back three times; the third time it is **remembered wrong** (D♭ where
  E♭ was, then E natural). The upright piano also drifts further out of tune from bar 4.
- **Sound:** steel-comb music box (level-matched per note), VCSL Knight upright (delicate offbeat triads, answers
  in the gaps, doubles the tune the third time), a string dyad pulsing in 8ths that swells through every bar,
  cellos on the sinking line, offbeat bouncing bass with octave pops, four-on-the-floor kick, clap + snare, shaker.

### B — Panic Attack (138 BPM)
```
C#m   C#4 E4 G#4 C#5~~~  B4 G#4~      [strings: stab stab]
C#m   C#4 E4 G#4 D#5~~~  C#5 G#4~     [strings: stab stab]
A     C#4 E4 A4  E5~~~   D#5 C#5 B4 G#4 E4
G#7b9 B#3 D#4 F#4 A4~~~  G#4 F#4 D#4  [strings: four 16ths back in]
bars 5-6 = bars 1-2;  bar 7 climbs E5 - F#5 - G#5;  bar 8: A4~ G#4 B#4~~ ... heart alone ... -> C#m hit
```
- **Identity, "the surge":** three rising 16ths into a held note on the last 16th of beat 1 ("ta-ka-ta-DAA").
  The launch is **identical every bar** (the hypnosis); only the top note moves, a step higher each time
  (C♯–D♯–E, then F♯–G♯). On the dominant the launch turns into a diminished arpeggio with the ♭9 on top.
- **Heartbeat:** the kick is the heart's DUB; a real muted frame drum plays the "lub" a 16th before beats 1 and
  3, and before **every** beat from bar 5 (the pulse doubles). In bar 8 the band drops out for half a bar and only
  lub-DUB remains before the hit.
- **Breathing without voices:** air blown through resonators tuned to the chord (a breathy pan-pipe chord)
  inhales into the bar lines and exhales after them, low in the mix.
- **Sound:** VCSL Dan Tranh (16-string steel zither) in two octaves with a gut-pluck body layer and a dotted-8th
  echo; spiccato violins + cellos answering in the gaps; a syncopated bass riff (root on 1, the "a" of 1 and the
  "&" of 2, octave pop, 7th, 5th) that locks with the held top note; shaker 16ths, offbeat hats, rim clicks.

### C — Two Realities (136 BPM)
```
melody (never changes):  D5 B5~~~ A5 G5 A5 B5 D6 | E6~~~~~~ D6 B5~~~     then  G6~~ E6~~ D6 B5 D6 E6~~~
bars 1-2  REALITY 1   G | D/F#     Cmaj7               grand piano + glockenspiel/hand chimes, two-step bass, claps
bars 3-4  REALITY 2   Em | B7/D#   Am | B7             same piano an octave deeper, out of tune, driven; rolling 16th bass
bar 5     REALITY 1   Cmaj9 | D
bar 6     REALITY 2   Am9 | B7
bar 7     R1 D | R2 B7 | R1 D | R2 B7                  one beat each: F#6 D6 | D#6 B5 | A5 D6 | B5 D#6
bar 8     both at once: E minor below, the G-major bells above
```
- **Identity:** one song-like tune (a leap of a sixth, a stepwise wave, the high E pushed a 16th early) that is
  **pitch-for-pitch identical** in both realities. Only the harmony underneath is replaced by its relative
  minor, so the leap that is warm over G aches over E minor.
- **Switches on musical accents:** 2 bars, 2 bars, 1 bar, 1 bar, then every beat (D major against B7, a semitone
  flicker), then both at once on the hit. The kick never stops.
- **Transitions are musical:** a reversed piano chord of the *arriving* reality swells into every switch, toms
  lead into the flashback, a glockenspiel run leads back to the party.
- **Echoes:** in reality 2 the birthday bells return three 16ths late through worn tape (band-limited, wobbling);
  the bell answer G–B–D of bar 2 comes back in bar 4 as the augmented G–B–D♯.

## Melody lab

`source/melody_lab.py` lists every candidate written before one was chosen per hook, with statistics
(notes/s, share of stepwise motion, offbeat onsets, range, held notes per bar) and the reason for each rejection.

## QA (`qa_report.txt`)

| | A | B | C |
|---|---|---|---|
| Loudness / true peak | −13.0 LUFS / −1.6 dBTP | −13.0 / −1.2 | −13.0 / −1.2 |
| Short-term (3 s) maximum | −12.7 LUFS | −12.6 | −12.6 |
| Limiter gain reduction (max) | 0.0 dB | 1.6 dB | 1.9 dB |
| Mono fold-down | −0.3 dB | −0.3 dB | −0.3 dB |
| Samples at full scale | 0 | 0 | 0 |
| Grit check (clean ≤ −22 dB median) | −25.9 ok | −24.2 ok | −22.1 ok (bells read high) |
| Phone speaker (> 350 Hz, mono): share of the melody stems | 72 % | 79 % | 76 % |
| Lead pitch vs score (median) | +13 c (overlapping rings bias YIN) | +8 c | +4 c |

Two engine flaws were found through the stems and fixed for these hooks (in `source/ptsd_inst.py`, the vendored
files are unchanged): the music-box model gave every note a random level (up to 10 dB apart), and the bass synth's
random saw phase made consecutive notes differ by up to 6 dB. Both are now level-consistent.

These checks are measurements; nobody has listened to the files yet. The choice is the user's ear.

## Source and settings

```
source/hooks.py          the three scores (melody, harmony, bass, drums, cues)
source/render_hooks.py   instruments, effects, stem levels (the T = dict(...) line of each hook), mastering
source/mixlib.py         grid, sample kits, drums, master chain (-13 LUFS, -1.2 dBTP, mono below 120 Hz)
source/ptsd_inst.py      new: level-matched music box, phase-locked bass, sampled piano, breath, heart drum, ghosts
source/samples.py        VCSL zones, pitch-measured (Dan Tranh, Steinway B, hand chimes, glockenspiel, Knight)
source/dsp.py instruments.py alz_inst.py cotard_inst.py grit_check.py   vendored engine (Tetanus/Alzheimer's/Cotard)
source/qa_hooks.py melody_lab.py
```
Re-render: `source ../../../../setup/env.sh && cd source && python3 render_hooks.py ../ A B C && python3 qa_hooks.py ../`
(about 40 s; deterministic).

## Next step

The user picks A, B or C (or a combination). The full 62–65 s soundtrack is then built from that hook's material
in `music/full/`; these previews are never overwritten.
