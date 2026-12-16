# PTSD V3 — storyboard 22.154-64.615 s (shared by all animators; times on the locked soundtrack)

Bar = 1.8462 s, beat = 0.4615 s. Music sections: DROP_FLASHBACK 22.154-36.923 (hook A + violin countermelody,
hook B full band from 29.538), DEVELOP_CALL_RESPONSE 36.923-44.308, DEVELOP_HOOK_B 44.308-51.692, ACCENT_2
51.692-53.538 (3+3+2 hits like the impact bar: 51.692, 52.038, 52.385, 52.615, 52.962), WARM 53.538-60.923, TAG
60.923-62.769, FINAL hit 62.769 (ring-out to 64.615, loops to frame 0).
Grades: present = cold teal/blue while he is pulled away, warming back to candle gold as he returns; past = gold
(warm memory) / dusty amber-grey (trauma). Something new every 1.5-2.5 s; cut on beats in the drop, on bars in the
present. No two consecutive shots with the same set-up. Fictional war; no weapons, flags, insignia, injuries.

## FLASHBACK — the visual and musical peak (file src/pv3_flash.js)
| Time | Music | Picture | Caption |
|---|---|---|---|
| 22.154-25.846 | DROP: hook A, full band | WARM MEMORY (gold dusk): out of the pupil's gold flash into a quiet moment at camp: the two friends sitting on a low broken wall, sharing a canteen; the friend tells something with his hands, the soldier chokes on his water laughing, the friend laughs head back, shoves his shoulder, they lean together laughing (on the hook notes). Close two-shot → a closer shot of both laughing faces at 24.0. Red wristband visible. | 22.60-25.30 "They laughed / like brothers." |
| 25.846-27.692 | bar 15 | The laugh cuts to the PRESENT on the downbeat: the birthday cake candles, close, flames swaying → MATCH CUT on 26.769: the same flame positions become distant fires along the night street (same composition, flames → fires). | 26.10-28.70 "Now, small things / pull him back." |
| 27.692-29.538 | bar 16 | Confetti drifting down over the party in slow motion (present) → MATCH CUT on 28.615: the same drifting pieces become falling ash over the young soldier's face/shoulders in the street. | |
| 29.538-31.385 | bar 17, hook B full band (the peak) | The red balloon ribbon curling across the tablecloth → MATCH CUT on 30.462: the friend's red wristband on his wrist as he walks ahead into the dust (back view, the soldier following). | 29.80-32.40 "Candles. Confetti. / A red balloon." |
| 31.385-33.231 | bar 18 | Beat-cut intercut run on the beats/claps: party guests clapping ↔ the street; the father's face in the room lit by firelight; Mia's laughing face ↔ the friend's laughing face. 4-6 cuts, each >= 0.3 s. | |
| 33.231-35.077 | bar 19 | The friend in the dust turns back and smiles at him: the last look (slow, gold rim light), the hand raised; dust closes over him. | 33.50-36.10 "The memory feels / like it's happening now." |
| 35.077-36.923 | bar 20 | The friend's hand (as in the 11.5 s reach) → MATCH CUT on 36.000: Mia's small hand reaching toward her father's fist on the tablecloth in the same screen position, then hold. | |

## THE PRESENT — she reaches him (file src/pv3_end.js)
| Time | Music | Picture | Caption |
|---|---|---|---|
| 36.923-38.769 | call & response | Wide: the party continues (guests clap, a kid with a party horn, balloons) while the father sits frozen at the end of the table, isolated by focus and a cold pool of light. | 37.20-39.90 "To everyone else, / it's a birthday party." |
| 38.769-40.615 | | His POV: faces smear, lights flare and double; his chest rises fast; a guest leans in, concerned (soft). | |
| 40.615-42.462 | | Mia notices: her smile fades, she lowers her party horn, looks at his hands. | |
| 42.462-44.308 | | Mia walks round the table toward him (steps on the beats), the guests part slightly. | |
| 44.308-46.154 | hook B develop | Continue the 36.0 s hand: Mia's small hand lands on his fist; his knuckles slowly loosen. | 44.60-47.30 "She doesn't fix it. / She stays." |
| 46.154-48.000 | | Mia climbs onto the chair beside him to his eye level; he can't meet her eyes yet. | |
| 48.000-49.846 | | She puts her hand on her own chest and breathes slowly; his shoulders begin to follow her rhythm (breathing together). | |
| 49.846-51.692 | | Grounding: she points at things in the room, the candles, her crown, the cake; his eyes follow her finger, one thing at a time. | |
| 51.692-53.538 | ACCENT_2 hits | His eyes meet hers. On the hits: focus snaps sharp, the cold grade flips to warm, in his eye the fire reflection is replaced by candle reflections (the inverse of the 3.5 s / 22 s eye shots). | |
| 53.538-55.385 | WARM | He exhales; a tear; a small, tentative smile; she smiles back. | 53.90-56.60 "Slowly, the room / comes back." |
| 55.385-57.231 | | Their hands: he opens his hand and holds hers. On his wrist, the friend's faded red wristband (he kept it), next to her small hand. | |
| 57.231-59.077 | | She puts her paper crown on his head; he laughs softly; guests smile. His other hand still trembles slightly (not cured). | 57.40-60.40 "Healing takes time. / And people who stay." |
| 59.077-60.923 | | Wide: the party gently resumes around them; he keeps holding her hand. | |
| 60.923-62.769 | TAG | Insert: Mia ties the broken red balloon's ribbon around his wrist, beside the wristband. | |
| 62.769-64.615 | FINAL hit | Close on his face: a soft smile, wet eyes, candlelight; ends on the frame that loops into frame 0 (his face at the party). | 61.20-64.40 "Some wounds / can't be seen." |

Captions: Inter 800 as pt_caps.js, safe zone (y ~1300-1390), never over a key face; >= 2.1 s, no overlap, never
changing on a cut frame. Each file adds its captions by wrapping window.ptCaptions.
