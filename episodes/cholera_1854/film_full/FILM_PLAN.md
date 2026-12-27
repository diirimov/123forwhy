# CHOLERA (1854): the full film, 60 s. Plan (beats of 60/134 s; the law is ../BRIEF_FULL_FILM.md)

`film_full/` starts as a copy of the approved `film_v2/` (that folder stays untouched).

| beats | seconds | picture | caption |
|---|---|---|---|
| 0-31 | 0-13.88 | the approved V2 opening, with the ordered corrections (mouth water, sick face, knocked glass, splash) | as approved |
| 30-34 | 13.45-15.22 | the way into the gut: irregular crescent folds covered with villi, no rings | VIBRIO CHOLERAE |
| 34-41 | 15.22-18.36 | low over the villi; bacteria land; one of them close: the toxin leaves it and docks on the cells | THE BACTERIA RELEASED A TOXIN |
| 41-47 | 18.36-21.04 | the lining cut open: cells, brush border, vessels, muscle. Salt and water pour out of the cells, the level rises over the villi | WATER FLOODED THE INTESTINES |
| 47-51 | 21.04-22.84 | he doubles over, both hands in his belly | SEVERE WATERY DIARRHEA |
| 51-55 | -24.63 | over the basin | VOMITING |
| 55-60 | -26.87 | the calf tightens, toes curl, a hand clamps on; the fibres shorten and thicken | MUSCLE CRAMPS |
| 60-65 | -29.10 | the face dries out before our eyes | EXTREME DEHYDRATION |
| 65-70 | -31.34 | hand to the chest; the heart, outside then opened, fast and half empty | BLOOD PRESSURE DROPPED |
| 70-73 | -32.69 | an artery loses its volume, the fine vessels of the kidney run pale | ORGANS COULD FAIL |
| 73-77 | -34.48 | he stands up, the room swims, the hand slides down the wall | WITHOUT TREATMENT |
| **77**-81 | 34.48-36.27 | second drop: he hits the floor | DEATH COULD COME WITHIN HOURS |
| 81-97 | -43.43 | the outbreak: a woman calls, a doctor runs, a family carries, curtains close, funeral carts in the fog, the street empties | LONDON, 1854 / 616 PEOPLE DIED / IN SOHO |
| 97-116 | -51.94 | John Snow: records, questions, the map (his real data), the pump and what is under it, the handle comes off | four captions |
| 116-126 | -56.42 | the bottle is delivered, she pours, the niece drinks too | three captions |
| 126-134 | -60.0 | two empty chairs, the candle, the clear water: back to the first picture | BOTH WOMEN DIED |

Sources of the drawing
- heart: sheets painted by `ht_set.js` over outlines of a real heart (BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0), first made for JIAO QI V2 in this repository. **The credit must go with the film.**
- the map: Snow's own streets, pumps and 578 deaths as digitised by Dodson and Tobler (R package HistData).
- everything else is drawn by code in `src/`.

Corrections to the opening (all in place)
- 1.6-2.3 the larynx rises fast, holds, comes down slowly; one thin thread of water to the chin and two drops (`ch2_hook.js`).
- 3.1-4.0 heavy lids that flutter before they open, eyes that dart, lips that tremble, short breaths (`ch2_sick.js`).
- 4.76-5.50 the hand closes over the glass, the cramp tears it back and drags the glass along: it hangs on the table edge, turns over it, falls with constant acceleration (`wfPath` in `wf_water.js`).
- 5.05-6.4 water as one body of thickness that bends the picture behind it and mirrors window and candle (`wf_water.js`, WebGL2).
