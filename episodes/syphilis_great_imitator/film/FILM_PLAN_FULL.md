# SYPHILIS, THE GREAT IMITATOR: plan of the full film (62.000 s = 3720 frames, 1080 x 1920, 60 fps)

The opening (0-15 s) is approved: `FILM_PLAN.md`. The brief of the whole is `../BRIEF_FULL_EPISODE.md` (read Part 2, 4, 5). Quality of the opening ballroom is the floor for all 62 seconds.
Clock: 134 BPM, `st(bar, step)` = 0.2239 + (bar-1) x 1.79104 + step x 0.11194. Music: `src/sy_beats.js`.

Story: **Julian**, a fictional patient, 26 in 1880; **Adele**, later his wife. The ornate gilt mirror of the ballroom and the antique mirror of his bedroom are the two fixed points.
Medical frame: one possible course of untreated syphilis. Second stage weeks to months later; then latent, invisible, no symptoms; late complications are possible, not certain. Nothing graphic.

| # | Time | Picture | Set / function | Painter |
|---|---|---|---|---|
| 10 | 14.22-15.00 | the lip, the bacteria under it (sore must be organic, not a circle) | `tpUnder` | C |
| 11 | 15.00-18.58 | in the bedroom mirror, four days in one shot: candle night, sunny shave, rainy morning, bright day; the sore shrinks | `rbGlass(ctx, t, {day})`, `rbSweep` | A |
| 12 | 18.58-20.15 | close: fingertip finds nothing, relief, smile | `rbGlass` | A |
| 13 | 20.15-21.72 | the room: he adjusts his collar, takes his hat, leaves; the mirror stays | `rbRoom` | A |
| 14 | 21.72-22.95 | an elegant dinner, guests, candles | `dnTable` | B |
| 15 | 22.95-24.07 | he pulls off a glove, finger by finger | `dnSoft` + `dnFront` | B |
| 16 | 24.07-25.30 | close on his open palms: a reddish-brown rash blooms on the notes | `dnSoft` | B |
| 17 | 25.30-26.19 | his face over the hands; the others go on talking | `dnTable` | B |
| 18 | 26.19-27.54 | FEVER: bed at night, one lamp, seen from above the pillow | `rbBed` | A |
| 19 | 27.54-28.88 | FATIGUE: grey day, he sits on the edge of the bed, tries to stand, sinks back | `rbRoom` `{view:'bed'}` | A |
| 20 | 28.88-29.78 | the comb goes through his hair, from behind; thin patches | `rbWash` | A |
| 21 | 29.78-30.67 | hair stays on the comb; his eyes in the mirror | `rbWash` | A |
| 22 | 30.67-32.46 | he throws the curtains open, sunlight floods in | `rbRoom` `{view:'window', open}` | A |
| 23 | 32.46-33.36 | clean palms, a flower into the lapel | `rbGlass` | A |
| 24 | 33.36-36.05 | the ballroom again: he dances and laughs | `haHall`, `haSoft` | exists |
| 25 | 36.05-37.30 | ACCENT: the light goes, only the dancers' outlines stay, and inside his outline we see the living tissue; we fall into it | `tqHidden` through a mask | C |
| 26 | 37.30-38.73 | the tissue: calm, beautiful, and in every fold the corkscrews sleep and turn | `tqHidden` | C |
| 27 | 38.73-40.52 | YEARS: the same wall, the same mirror, spring; the wedding photograph | `rbRoom` `{year:0..1}` | A |
| 28 | 40.52-42.31 | autumn, new wallpaper, a moustache, a child's toy | `rbRoom` | A |
| 29 | 42.31-43.21 | winter, a beard, more photographs | `rbRoom` | A |
| 30 | 43.21-45.00 | 20 YEARS LATER: an evening party about 1900, electric light; he lifts a glass | `dnTable` `{era:1}` | B |
| 31 | 45.00-45.90 | close: the hand trembles, rings on the wine | `dnSoft` `{era:1}`, `dnGlass` | B |
| 32 | 45.90-46.79 | the glass falls and breaks on the floor (it bursts on st(27,0) = 46.791) | `dnFloor` | B |
| 33 | 46.79-48.13 | he loses his balance, catches the edge of a sideboard | `dnTable` `{era:1, view:'side'}` | B |
| 34 | 48.13-49.93 | THE BRAIN | `bnBrain` | D |
| 35 | 49.93-51.49 | THE NERVOUS SYSTEM: pathways, signals | `nvNerve` | D |
| 36 | 51.49-53.06 | THE HEART and the aorta | `htHeart` | E |
| 37 | 53.06-57.54 | the gilt mirror again, night, the hall empty: the old man in front, the young one in the glass, smiling, in the light of that evening | `haMirrorOld` | B |
| 38 | 57.54-59.33 | today: a modern clinic | `clRoom` | F |
| 39 | 59.33-61.30 | penicillin: vial, syringe, a doctor's gloved hands | `clVial` | F |
| 40 | 61.30-62.00 | the clinic's lights lose focus and become the chandeliers of the ball: frame 0 follows | `clToBall` | F |

Palette by act: 11-13 morning green and gold; 14-17 burgundy, candle gold, white linen; 18-21 cold, sick, moss and slate with one warm lamp; 22-24 gold returns; 25-26 midnight violet and amber; 27-29 the seasons; 30-33 amber electric light and dark mahogany; 34-36 the medical world of shot 4 (violet, rose, amber, pale blue light), richer; 37 midnight blue against the gold in the glass; 38-39 clean daylight, white, sea green, a little warm sun; never sterile grey.
Captions at y 1290-1490 (two short lines): keep the important picture above y 1250 or below 1520.
