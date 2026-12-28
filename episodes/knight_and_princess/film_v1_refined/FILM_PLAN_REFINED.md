# THE KNIGHT · V1, 2D director's cut: what changed against V1

Order: `../BRIEF_V1_2D_REFINED.md`. Base: a copy of `../film_full/` (V1), not of V2. Nothing of V2 is used. V1 and V2 stay as they were.
Same characters, faces, costumes, painted sets, colours, light, story and song passage as V1. The sound is V1's own mix, sample for sample.
Everything is drawn on a flat canvas as in V1: contour, flat tone with one soft shadow, pen. No meshes, no 3D rendering.

## What was weak in V1 (the whole film looked at in tenths of a second)
1. Hands: one capsule per finger, the same thickness from root to tip, bent sideways in the picture. Everywhere, from the first joining of hands to the taps.
2. Arms: sleeves like pillows (boy) or planks (girl); the upper arm melted into the hair with a smear (30.8, 37.5, 48.8).
3. Run: free arm folded on the chest, body upright, little push-off.
4. Dusk walk: two paper figures; bench: elbows at right angles, his face neutral, her hand lay on nothing (40.5).
5. Throne room: portraits that hardly moved.
6. Last night: his hand covered his own face, heads slid, no necks; helmet lifted without shoulders.
7. Memory at 56.5: 0.38 s, too short to be recognised. Black at the end: 0.45 s.

## New drawing tools (all in `src/`)
| File | What it draws |
|---|---|
| `hd_hand.js` | The hand. Six builds (man, lady, teenage boy, boy, girl, old man), palm, four fingers of different length and a thumb with its own joint; knuckles, creases, webs, nails, contact shadow. Poses are sets of finger bends, always reached through in-between poses with each finger a little later than the last. Two hands are sorted finger by finger, so that they can interlock. It replaces every hand of the film, also in the approved opening |
| `hd_arm.js` | Sleeve and arm: sloping shoulder, pointed elbow, crease inside, folds, tapering forearm; seams and hair locks over the shoulder instead of melting edges |
| `hd_seat.js` | The two of them seated, from the waist down: cape on the bench, faulds, tassets and knee cops; a gown over two knees that falls over the edge of the bench |
| `ft_face.js`, `ft_close.js` | The farewell (48.10), second drawing: both heads in three-quarter view, drawn only for this shot (contours, eyes with lids that stay arched while they close, noses, lips, hair whose roots melt into the head), and its staging |
| `fr_close.js` | The first drawing of the farewell, in strict profile. No longer shown; its helpers (hanging hair, steel arm) are still used |

## Scene by scene
| Time | Scene | Change |
|---|---|---|
| 0.00 | cathedral, knight, prince, eyes, first tap, meadow | V1's shots kept; hands and the children's sleeves redrawn |
| 14.90 | hands join | new: her hand arrives, fingertips first, slides into the palm, his thumb closes over it, his fingers carry it from below |
| 15.66 | run | more in profile, real push-off, heel up, knee drive, hips sink over the standing foot, body leans, free arm swings from the shoulder |
| 18.33 | helmet | both her hands hold it (one behind it, one on the wood); he dips under the weight; two fingers lift the visor |
| 20.62 | oak | the raised thigh comes out from under a real hem (V1 let it melt into the tunic), fists on the grip of the sword (not on the blade) |
| 25.20 | promise | two little fingers hook round each other, the rest folded in the palms; they grow up while they hold |
| 28.64 | yard | wind-up over the shoulder, step in, hips and chest go with the blow |
| 30.16 | balcony | arm and hand before the mouth |
| 32.07 | walk | weight goes from foot to foot, planted feet, turned a little to each other |
| 33.22 | dusk hands | nearly touch, draw back, one finger reaches first, then her fingers slide between his |
| 34.36 | bench | chests turned to each other, joined hands on her lap, the daisy between two fingers and behind his ear, the second hand closes over; his shoulder gives way under her head, his head comes to hers |
| 42.38 | king | he holds the deed: fingers behind the sheet, thumbs on its edge |
| 43.90 | the news | her smile goes slowly, the breath stops, the shoulders sink, the grip tightens until the knuckles show |
| 45.05 | knight | turns his head to her, holds one breath, lets it go, lowers the eyes |
| 46.96 | helmet off | shoulders rise with it, one hand carries it down and keeps it under the arm, the other opens toward her |
| 48.10 | foreheads | three-quarter view, the moon large behind them: her hand comes to his cheek, they look at each other, he sinks into the palm and shuts his eyes, bows, the foreheads meet, her eyes close last, one tear. `ft_close.js` |
| 50.39 | parting | palms first, fingers slide, two fingertips hold for a moment, nothing |
| 51.53 | ring | thumb and first finger carry it along the ring finger |
| 55.73 | taps | wrist bends back before each knock, the fingers give when they land; she wears the ring |
| 56.50 | memory | two beats instead of one (0.76 s); taken from the walk away (0.38 s) and from the black at the end |
| 57.26 | eyes | the breath stops when he knows it |
| 58.79 | tear | he lets the breath go; the film ends on this picture at 60.000, without black |

## Checks
- Every ordered timestamp side by side with V1; every second as a strip of frames; hand close-ups at full size.
- One outside review of the first complete draft: 19 faults with time and place (torn sleeve when an arm folds all the way, a finger that changed layer in one frame, eyes that did not close, a visor that rose by itself, a flat tunic over the knee ...). All were traced to their cause and drawn anew, then the film was rendered a second time.
- `tools/check_film.py` on the delivered file: size, length, 60 fps, sound in place and equal to V1's mix, no black, no frozen frame, no jump inside a shot.

## Rules learned
- Two strict profiles that face each other look like mannequins, however well each is drawn. Tender scenes: three-quarter view, both eyes visible, heads tilted.
- A lid that closes must stay arched on its way; blended straight from open to shut it is flat in the middle and looks bored.
- Somebody who sits needs a drawn lap: hips, thighs that come toward us, knees lit from above and a shadow under them. Without the hips the legs belong to nobody. Two people side by side must not have their knees in the same place.
- An arm that folds past about 105 degrees cannot be one contour: upper arm first, forearm over it (`hdLimbDraw`). The change between the two drawings is a soft blend, at an angle where no pose rests; a hard switch flickered on the bench.
- Ornament callbacks (`in`) must draw on the canvas they are given: while two drawings blend it is a layer, not the picture.
- Hair over a raised arm: the upper arm stays under the hair as painted, only forearm and hand are painted again before it.
- Fingers that change from behind to before another hand never do so by sorting alone: `hdEmerge` (they grow out of the gap), `hdOver` (they open and sink back).
- A finger that leaves the back of the hand needs a soft root (`hdRoot`), or it looks like a peg.
- A hand is placed by the point that touches (`hdPin`, `hdPinF`), never by its wrist.
- An arm that holds something behind another person is painted before that person (`skip` + `hdRedo`).
- Foreheads: his head 22° forward, hers nearly level; found by moving the two contours together until the brows touch and the noses keep 18 px.
- Hair does not turn with the head: every lock swings back to the plumb line.

## Rebuild
`tools/pieces.sh WORKDIR "0 1 ... 59" 4`, then `tools/deliver.sh WORKDIR MIX.wav OUT.mp4 SILENT.mp4`, then `tools/check_film.py OUT.mp4 MIX.wav MUSIC.wav`. Stills: `tools/lk.sh`, `tools/crop.js`. Pose sheets of the hands: `lab/hands.html`.
