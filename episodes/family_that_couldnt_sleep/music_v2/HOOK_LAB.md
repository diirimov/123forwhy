# Hook lab — The Family That Couldn't Sleep V2

Four new hooks were written and played back to back over **the same groove** (140 BPM, Dm | B♭ | C | A, four bars
lead alone, four bars doubled), so they could be compared fairly:
`THE_FAMILY_THAT_COULDNT_SLEEP_V2_HOOK_LAB.wav` (55 s, 13.7 s per candidate, in the order below).
Rebuild: `python3 source/render.py . --lab`.

| # | Candidate | Idea | Bar 1 (16th steps) |
|---|---|---|---|
| A | **Tre volte** | three repeated D's in 3+3+2, then the turn F-E-D-C♯-D; each bar a third higher | `D . . D . . D . F . E D C# . D .` |
| B | **Pendolo** | the clock inside the melody: a D–A fifth see-saw on 8ths, a falling answer | `D . A . D . A . Bb . A G A . . .` |
| C | **Botta e risposta** | a 2-beat mandolin call (A A B♭ A G F), the accordion answers "pa-pa-pa" | `A A Bb A G . F . . . E . D . C# .` |
| D | **Contrattempo** | Balkan offbeat doublets on accordion + mandolin | `. . D D . . F F . . A G F . E .` |

## Scores (`source/hookscore.py`)

A heuristic built from the features melody-catchiness research associates with earworms: rhythmic repetition,
contour repetition, singable intervals (repeats + steps), 1–3 syncopations per bar, chord tones on strong beats,
range ≤ 10 semitones and 3–6 notes/s. The Dancing Plague hook is scored the same way as a reference point.

```
candidate              notes_per_s    range_st  repeat_pct    step_pct    leap_pct  rhythm_rep contour_rep offbeat_pct syncopation strong_chor  bar1_notes bar1_pitche   SCORE
A_TRE_VOLTE                   4.52        9.00       20.00       60.00        3.33        0.89        0.33       61.29        1.00       75.00        8.00        4.00    7.92
B_PENDOLO                     4.96       10.00        0.00       51.52       27.27        0.93        0.33       52.94        0.00       62.50        8.00        4.00    6.56
C_BOTTA_RISPOSTA              5.54       13.00       16.22       75.68        2.70        0.89        0.00       65.79        0.75      100.00        9.00        7.00    6.94
D_CONTRATTEMPO                4.81       11.00       25.00       43.75       12.50        0.96        0.67       87.88        5.25        0.00        8.00        5.00    6.28
DP_1518 (benchmark)           3.50       14.00        0.00       63.64        9.09        0.71        0.00       41.67        0.00       75.00        7.00        6.00    5.27
```

## Decision

- **A "Tre volte" is the main hook ("La Veglia")**: the highest score (7.92). Bar 1 is identifiable on its own in
  1.7 s (three bounced D's, then the turn through the leading tone C♯). The same 3+3+2 rhythm returns in every bar
  (rhythm repetition 0.89), it moves by step, and the rising sequence D → F → G → A pays off in a falling answer.
  The bass bounces in the same 3+3+2, so the hook and the groove lock together.
- **C "Botta e risposta" becomes the B-section** (bars 11–14). Its call-and-response gives the "satisfying melodic
  responses" without weakening the main hook.
- **B "Pendolo" becomes the instrumental drop riff, the signature section** (bars 15–22 and the tag). Its straight
  8th see-saw is a weak sung hook (score 6.56: big leaps, no syncopation), but a classic Eurodance drop riff. It is
  also the story's clock, played as music instead of ticking.
- **D "Contrattempo"** scored lowest: an offbeat-only melody has no chord tones on strong beats and no downbeat
  anchor. Its offbeat doublets survive as the accordion "pa-pa" stabs (`STAB['offpp']`).

The metric cannot hear timbre or performance; it was used to rank, and the choice was checked musically.
