# THE KILLER LAKE — melodic candidates and why the chosen ones won

Three candidate hooks were written for each version and rendered as full 15 s previews in the same arrangement
(`python3 source/render.py X --cand K`; the sketches are not committed, the command rebuilds them). I cannot listen,
so the choice rests on the reasoning below plus `source/melody_lab.py` (`melody_lab.json`), which scores each
candidate with explicit heuristics and checks its interval shape against the hooks of earlier episodes (Kuru V2,
Tetanus, PTSD V3 B, Egypt A, Possessed Nuns). A similarity above about 0.5 would mean a recycled contour; every
chosen hook is at 0.3 or below.

| Candidate | Notes | Distinct pitches | Range (st) | Repeated notes | Leap → step back | Off-8th onsets | Max similarity to an earlier hook | Verdict |
|---|---|---|---|---|---|---|---|---|
| **A1 "lake ripple"** `D5 . A5 A5 . F5 A5 . C6 . A5 G5 . F5` | 9 | 5 | 10 | 1 | 0/3 | 0.44 | 0.2 (Kuru, Nuns) | **chosen** |
| A2 "fisherman" `A5 A5 C6 . A5 . G5 A5 . F5 D5 . F5 G5` | 10 | 5 | 10 | 1 | 0/1 | 0.40 | **0.4 (Kuru V2)** | rejected |
| A3 "skipping stone" `D6 . . A5 . . C6 . A5 G5 F5 . G5 A5` | 8 | 5 | 9 | 0 | 0/1 | 0.38 | 0.3 (Nuns) | rejected |
| **B1** Q `. . . D6 D6 . F6 . D6 C6 Bb5 . C6 . G5` / A `… C6 C6 . Eb6 …` | 17 | 8 | 12 | 2 | 1/3 | 0.29 | 0.3 (Tetanus, PTSD B) | **chosen** |
| B2 `G5 . Bb5 D6 . C6 Bb5 . G5 . F5 . G5 Bb5` (downbeat start) | 18 | 7 | 10 | 0 | 3/3 | 0.33 | 0.2 | rejected |
| B3 `. . G6 F6 D6 . F6 D6 C6 . D6 Bb5 G5` (16th cascade) | 18 | 9 | 14 | 0 | 0/4 | 0.33 | 0.2 | rejected |
| **C1** wood `F3 . . F4 . . C4 . . Ab3 . . F4 . G4 .` (3+3+3+3+2+2) | 6 | 5 | 14 | 0 | 0/4 | 0.33 | 0.2 (PTSD B) | **chosen** |
| C2 wood `F3 . C4 . F4 . . Eb4 . . C4 . Ab3` (straight 8ths) | 6 | 5 | 12 | 0 | 1/3 | 0.17 | 0.3 (Tetanus) | rejected |
| C3 wood `F4 . . F3 . . Ab3 . C4 . . F4 . . Eb4` (high-low) | 6 | 5 | 12 | 0 | 1/3 | 0.33 | 0.17 | rejected |

## Why

**A1 over A2 and A3.** A1 is the most "playground" of the three: a fifth leap to a repeated note, a dip, a peak
on beat 3 and a stepwise walk home (sol-mi-mi-do-mi, sol-mi-re-do in F). That sunny shape is what the brief
needs, because the whole idea is that the *same* tune turns wrong as the harmony sinks under it. It also leaves
16ths 14–15 empty for the bubbles to answer. A2 is busier and its interval shape is the closest of all candidates
to Kuru V2's hook (0.4): rejected as too near a previous episode. A3's dotted 3+3+2 opening is strong, but a
dotted rhythm is C's identity, and the versions must differ rhythmically.

**B1 over B2 and B3.** B1 enters on the "a" of beat 1 with a repeated note, so the kick and the bass own the
downbeat and the guitar answers them: that offbeat entry is what makes the Makossa lead feel like it is dancing
*with* the bass instead of on top of it. Its landing notes are the colour notes (B♭ over Gm, D over E♭ = maj7,
F♯ over D7), which gives the dark undertone from the melody itself. B2 starts on the downbeat (square next to the
kick) and reads more like a pop riff; B3 is a fast 16th cascade with a 14-semitone range: impressive but hard to
hum, and it buries the bass.

**C1 over C2 and C3.** C1's dotted 8ths (3+3+3+3+2+2) run against the four-on-the-floor, which is what makes it
hypnotic, and both octave leaps (F3→F4 on steps 0→3, A♭3→F4 on 9→12) land on syncopated positions, so the
"dramatic octave jumps" are part of the rhythm. C2 is straight 8ths (only 17 % off the 8th grid): clear but
predictable, and the closest to Tetanus (0.3). C3 inverts the register (high first), which weakens the low,
heavy colour the brief asks for.

**C's flute line** (the gas: C6 B5 B♭5 A5 A♭5 G5 G♭5 F5) is a plain chromatic descent, so its similarity to
other descending hooks (0.3) is expected; its identity comes from the limping 2-1-2-1-2-2-1-3 rhythm and from
being doubled an octave lower over the wooden motif.

## What else changed while building the previews (measured, not auditioned)

- A first used the D-tuned "Haunted Dance" kick: its D1 tail put the 31 Hz octave at −8 dB (the benchmarks sit
  near −26 dB). Replaced by the Tetanus long-bloom kick tuned to A1 (31 Hz octave now −29 dB, bloom 225 ms).
- C's kick was first tuned to F1 (the tonic): most of its energy sat below 45 Hz, where phones play nothing.
  Retuned to A♭1. The impacts were then pushing the limiter to 3.75 dB of gain reduction, so the impact and
  timpani layers were lowered (now 2.8 dB at the impacts, 0.9 dB p99).
- B's funk bass gave every note a random saw/sine phase, so bars differed by up to 4.5 dB; the phases are now
  fixed (bars within ±0.5 dB).
- B's guitars first had no amp stage; with the clean amp and cab they jumped 4 dB and pushed the 2–5 kHz share to
  −11 dB, so the lead was lowered 5 dB and its presence peak softened (2–5 kHz share now −17 dB, grit −23.5 dB).
- A was sub-heavy and dark at first (1 kHz −18, 2 kHz −28, 8 kHz −38 dB) and its bass did not read through the
  phone filter: shakers, hats and congas were raised, the balafon got a 2.1 kHz lift and the bass a parallel
  harmonic drive (bass on the phone filter −41.8 → −31.6 dB).
