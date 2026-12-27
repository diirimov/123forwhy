# THE GREAT LAFAYETTE: the first 15 seconds (preview of the full film)
1080 x 1920, 60 fps, 900 frames. Music: THE MAGICIAN'S DANCE, 132 BPM (one beat 0.454545 s), locked. `bt(n)` = beat n. The drop is bt(9) = 4.0909 s. The film goes on after 15 s: no ending, no fade, no closing title.
Look: Edinburgh, 1911, an extravagant Edwardian theatre: burgundy velvet, antique gold, warm amber footlights, dark wood balconies, midnight-blue shadow, cream spotlight, dust in the beams.

| Shot | Time | Owner | What happens |
|---|---|---|---|
| S1 THE MAGICIAN | bt0-bt3, 0-1.364 | director (`la_shots`); background by `bu`: `buCurtain(ctx, t, o)` | Extreme close-up. The ringed hand holds the brim; the hat comes down from his face: eyes, then the smile. Behind him the red curtain catches fire; fire in his eyes. |
| S2a THE FIRE | bt3-bt5, 1.364-2.273 | `bu` | The burning theatre, wide. He stands on the stage, turns toward the flames. Burning valance and gilded pieces fall, smoke rolls between the balconies. ("died in a theater") |
| S2b PANIC | bt5-bt6, 2.273-2.727 | `bu` | On the word "fire": in the stalls, closer. People rise, turn, shield their faces, pull each other away; each differently. Nobody is seen burning or hurt. |
| S3 TWO BODIES | bt6-bt9, 2.727-4.091 | `hd` | Black. Pool of light 1 on bt6: a body under a white sheet on a low bier, a black top hat on its chest or beside its head; a bare hand slips out from under the sheet and hangs: NO ring (bt7). Second pool on the word "twice" = bt8, 3.636 exactly: an identical body, identical hat, its hand slips out: TWO diamond rings flash. Symbolic, still, no wounds, no burns. |
| S4 THE SHOW BEGINS | bt9-bt15, 4.091-6.818 | `th` | Hard cut on the drop: the huge red curtains burst open. The magician (hat, cape, cane) walks forward in rhythm, spins his cane, takes off his hat, deep bow (lowest about bt14). The orchestra plays, the audience in front of us applauds. The camera travels toward the stage over the heads of the audience. The TITLE lies over the picture from 4.45 to 6.65 s at y 290-760 (director): keep that band calm and dark (upper curtain, proscenium), his head stays below y 800. |
| S5 THE IMPOSSIBLE TRICK | bt15-bt18, 6.818-8.182 | `th` | He throws his hat high (bt15), sweeps the cape across his body (bt16) and is gone in a burst of stage smoke on bt17 = 7.727; the empty cape keeps his shape for a moment, collapses and falls to the boards; the hat lands or rolls. |
| S6 BEHIND THEM | bt18-bt21, 8.182-9.545 | `au` | The audience seen from the stage: gasps, hands to mouths. On bt19 = 8.636 he stands among them, in the row behind, hat and cape and smile, a last wisp of smoke. One after the other they feel it and turn round in shock. Caption A MASTER OF ILLUSION. |
| S7 FOOTWORK | bt21-bt23, 9.545-10.455 | `hd` | Low, close: patent shoes and the gold tip of the cane on the boards, swing steps (heel, toe, cross, tap), tails and cape hem follow, footlights, dust jumps at each tap. |
| S8 THE CARDS | bt23-bt25, 10.455-11.364 | director; stage by `th`: `thStage(ctx, cam, t, o)` | Full figure: he turns, the cane whirls, a fan of cards bursts from his hand and flies through the light toward us. |
| S9 THE HOUSE | bt25-bt26, 11.364-11.818 | `au` | The balcony or the stalls, another angle and other people: delight, one woman uneasy; they clap in rhythm. |
| S10 THE SMILE | bt26-bt27, 11.818-12.273 | director; background `thSoft(ctx, t, o)` | Close: the confident smile that does not reach the eyes. |
| S11 HE ADJUSTS HIS HAT | bt27-bt29, 12.273-13.182 | director; `thSoft` | Medium close: the ringed hand rises to the brim. |
| S12 THE RINGS | bt29-bt31, 13.182-14.091 | `hd` | Extreme close-up of the hand: two sparkling diamond rings; the fingers press and SNAP exactly on bt30 = 13.636. Caption REMEMBER HIS RINGS. |
| S13 BEHIND THE CURTAIN | bt31-bt33, 14.091-15.000 | `hd` | Backstage dark. The edge of the red velvet moves; in the slit of light a second man with the same hat, cape and moustache, half in shadow. His hand holds the curtain: no rings (do not underline it). The curtain begins to swing across the picture: the film is cut while it moves. |

Rings: the magician wears them on the middle and ring finger of his RIGHT hand (screen left when he faces us). The double ('dbl') never has them.
Sounds in the picture: claps and finger snaps of the music on every second beat (`LAB_.claps`: 4.545, 5.455, 6.364, 7.273, 8.182, 9.091, 10.0, 10.909, 11.818, 12.727, 13.636, 14.545), kicks on every beat, trumpet and saxophone answers `LAB_.horn`, piano `LAB_.piano`.
The theatre is ONE place: `th_set.js` is its model (sizes in its header). `au` paints the same house from the stage (same gold, same burgundy boxes, same dark wood), `bu` burns it.
