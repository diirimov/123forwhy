# B — THE HAUNTED DANCE: hook candidates

Three different hooks were written, rendered as 4-bar sketches (`sketches/SKETCH_<n>_*.wav`, about 8 s, mastered
to −13 LUFS) with `python3 source/render.py sketch <n>`, and measured with `source/sk_analyse.py` (the study's
`analyse.py`) and `engine/audio/grit_check.py`. I cannot listen to them. The verdicts below come from reading the
notes and from the measurements.

Notation: `NOTE:length` in 16ths, `r` is a rest, `|` separates notes. `g=X` is a grace note, `m` an upper mordent,
`v` vibrato or swell, `s` bellows shake, `/X` a violin slide from X, and `>` an accent.

## 1. BAYAN LAMENT (chosen)
- **126 BPM**, 16th swing 0.54. **G Ukrainian Dorian** (G A B♭ C♯ D E F) over a **D-Hijaz dominant** (E♭–F♯).
- Chords: | Gm | Gm | E♭ | D(♭9) |
- **Lead:** bayan (additive two-reed accordion) doubled in unison by a struck cimbalom. A violin answers in the gaps.
```
b1  D5:3 g=Eb5 | C#5:1 | D5:2 | Bb4:2 | A4:4 v | r:2 | G4:1 | A4:1
b2  Bb4:3 m    | A4:1  | C#5:2 | D5:6 vs | r:4            <- violin answer: G5 (slide from D5), F5, D5
b3  Eb5:3 g=F5 | D5:1  | C5:2 | Bb4:2 | C5:4 v | r:2 | Bb4:1 | C5:1
b4  Eb5:3 m    | D5:1  | C5:2 | Bb4:2 | A4:6 vs | r:2
```
- **Bass** (between the kicks, short 8ths on the "&"): G1 G1 **D2** G1 | G1 G1 D2 G1 | E♭2 E♭2 **B♭1** E♭2 |
  D2 D2 **A1** D2. That is a pedal note with one answering note and no octave leaps.
- **Groove:** four-on-the-floor kick, clap on 2 and 4, tambourine on every "&", and a shaker with accents on the "a".
  The darbuka plays tek on the "a" of each beat, ka ghost notes on the "e" and a soft doum on the "&" of 3.
- **Measured** (sketch): kick bloom 153 ms; sub band 6.8 dB louder on the off-beats than on the beats (the bounce);
  0 bass octave jumps; grit −27.4 dB median.
- **Verdict:** the strongest of the three. It has a sung two-bar phrase (sigh D–C♯–D–B♭–A, then a climb
  through the augmented second B♭→C♯ to a held, trembling D), long notes, rests to answer, and a modal "wrong" note
  in every bar (C♯ against G minor, E♭ over D). The bayan, cimbalom and darbuka colour is unlike anything on the
  channel and unlike candidate A (fiddle and flute at 136). The off-beat bass gives the bounce. The risk is that
  the bayan could read as "folk", which the full dance kit offsets. **Develop.**

## 2. FREYGISH SPIRAL
- **122 BPM**, straight 16ths. D Freygish/Hijaz (D E♭ F♯ G A B♭ C), with chords | D | D | Cm | D |.
- **Lead:** violin doubled by cimbalom.
```
b1  A4:3 > | A4:3 | Bb4:2 | A4:2 | G4:2 | F#4:4 v
b2  G4:3 > | F#4:3 | Eb4:2 | D4:6 v | r:2
b3  D5:3 > /A4 | D5:3 | Eb5:2 | D5:2 | C5:2 | Bb4:4 v
b4  A4:3 > | G4:3 | F#4:2 | Eb4:2 | F#4:2 | D4:4 v
```
- **Bass:** D2 D2 E♭2 D2, a creeping ♭2 crawl. The frame drum and darbuka play 3+3+2.
- **Measured:** kick bloom 192 ms, pump 7.6 dB, grit −28.0 dB.
- **Verdict:** it is hypnotic and the E♭ crawl in the bass is properly unsettling. But the hook (three clenched
  repeated notes in 3+3+2, then a step down) uses the same principle as the Tetanus hook. With a violin lead it
  would sit too close to direction A. Freygish over a D drone is also the most generic "klezmer" sound of the three.
  **Discarded.** I kept its idea of an E♭–F♯ augmented second over D for the dominant bar of candidate 1.

## 3. DOINA HEARTBEAT
- **130 BPM**, swing 0.55. A harmonic minor with a raised 4th (D♯), chords | Am | Am | Dm | E |.
- **Lead:** a lone violin in long notes (a doina lament with slides and sob grace notes) over bayan off-beat chord
  stabs (the "pah").
```
b1  E5:6 v /B4 | D#5:1 | E5:1 | F5:2 | E5:2 | D5:2 | C5:2
b2  B4:6 v | C5:2 | A4:6 v | r:2
b3  D5:6 v /A4 | E5:1 | F5:1 | E5:2 | D5:2 | C5:2 | B4:2
b4  F5:3 | E5:1 | D5:2 | C5:1 | B4:1 | G#4:6 v | r:2
```
- **Bass:** on the 16th before each kick ("a"), A1 A1 E2 A1, a pushing feel.
- **Measured:** pump **0.4 dB**, so the bounce is gone, because the bass sits right before the kick, not between
  the kicks. Grit −23.7 dB.
- **Verdict:** this is the most "beautiful lament" of the three, but also the most likely to be heard as background
  scoring. The melody is mostly long notes with no repeated-note figure to grab the body, the lead has no unison
  doubling, and the groove measured flat. **Discarded.** I kept its idea of the bellows swell and lament
  vibrato on held notes, and of the violin slide as a "cry", which is used for the answer in candidate 1.

## Checklist (candidate 1, honest)
| Question | Answer |
|---|---|
| Would people dance without the video? | Probably. It has a four-on-the-floor kick with a long bloom and off-beat bass bounce, and the percussion leans on the "&" and "a". At 126 BPM it is a little calmer than the house 128–140 |
| Is the melody remembered after one listen? | Likely: there is a two-bar sigh, then a rising augmented-second climb to a long held note, and the climax repeats the same rhythm higher |
| Does the bassline create movement? | Yes: it is a pedal with one answer, sitting between the kicks, with an extra "a" push in the climax |
| Is it distinctive? | Yes: bayan and cimbalom over a club kick in Ukrainian Dorian. No channel track sounds like this |
| Is there an identifiable hook? | Yes, from sample 0 (D5 with an E♭5 grace) |
| Would someone ask for a 2-minute version? | Possibly. The B section (the answer phrase) shows the material can grow |
| Does it stand beside Kuru and Tetanus? | The groove fingerprint matches theirs: bloom, pump, no octave leaps, a similar octave balance. Whether the bayan timbre convinces can only be judged by listening |

## Revision 2 (2026-12-16, after the critic's review)
The critic found that A, B and C had become too alike: all three were in G minor with the loop Gm–E♭–D, used the
same bass notes, the same Tetanus kick and swing 0.54, and the same heartbeat stop. B keeps **candidate 1's sung
shape, ornaments and raised-4th sigh**, but moves away from the other two:
- **D Ukrainian Dorian** (D E F G♯ A B C) with the mode's own vamp **Dm | E7 | Dm | A7(♭9)** (i–II7 at the centre;
  G♯ is the 3rd of E7). The hook was re-voiced: the sigh A4–G♯4–A4–F4–E4, the climb F4→G♯4→B4 (augmented second),
  and the dominant's falling C♯5→B♭4.
- **Straight 16ths at 130 BPM** (A uses a shuffle at 136, C an afro swing).
- The heartbeat stop is gone. In its place is a **3+3+2 unison accent bar** (tapan, kick, bass and a bayan/cimbalom
  A7♭9 chord on steps 0 3 6 | 8 11), then a darbuka roll over a bellows crescendo.
- **B's own kick**: deeper and rounder, tuned to D (a D1 tail and a D2 body), layered with the tapan's skin.
- Draft 1 (G minor, 126 BPM) is kept in `draft1/`.
