# FR · Plague II Frogs (12.537–17.910), `src/eg5_s02_frogs.js`, V5 pass

| Time | Shot | Music | Picture |
|---|---|---|---|
| 12.537 | F1 quay | doum | A man stands loose. Big in-focus foreground frogs (`FR.NEARQ1`) sit in the dust. |
| 12.985 | F1 | clap | Frog A lands with a dust puff. The man flinches, snatches his near foot up and flares his arms. |
| 13.20–13.40 | F1 | kicks | He steps back (foot down, other foot steps left) as frog B comes in from the right edge. |
| 13.433 | F1 | doum | Frog A lands at his foot and he snatches the foot up again. 13.74: hand over his mouth, disgust. |
| 13.996 | F2 house | – | A frog lands by Hemet's hands. 14.328: a frog hops into the dough bowl and one into a sandal. |
| 14.776 | F2 | clap | Broom swat on the table, flour burst. |
| 15.224 | F2 | doum | Second swat, down at the floor frog. |
| 15.36–15.62 | F2 | – | She jumps back with her dress gathered in her fist, steps up onto the stool and puts a hand to her mouth. |
| 15.672 | F3a trough | – | Close insert, set painted at 1.5×. Frogs 2× larger. One drops in on 15.787. |
| 16.119 | F3b bed | – | Close insert at 1.6×. Frogs on the linen and floor. A climber on the hem, a hopper on the hat 16.343. |
| 16.567 | F4 throne | – | New 3/4 medium shot (it replaces the V3 fallback). |
| 17.015 | F4 | doum | Frog lands on the armrest by his hand. He snatches the hand back and his lip curls. |
| 17.463 | F4 | clap | Frog on the footstool. He lifts his foot, jabs with the crook, and the armrest frog leaps off. A servant fans at frogs in the door. |
| 17.48–17.90 | F4 | gliss | Frogs climb the dais one step per note. |

Performance:
- `FR.hero` filters blurred or brightened frogs in a small scratch canvas. A full-frame `ctx.filter` cost about 0.5 s per frog.
- `FR.shadow` is a half-resolution `QT.shadow`.
- `FR.human(…, q)` draws people at a reduced q: man 0.8, women 0.75/0.85, Pharaoh 0.85, background figures 0.62–0.72.
- Steady state per frame: F1 1.2–1.5 s, F2 0.9 s, F3 0.5 s, F4 1.15–1.4 s. The first frame of a shot builds its caches (3–4 s).
