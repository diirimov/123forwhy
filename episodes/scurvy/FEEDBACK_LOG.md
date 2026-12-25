# SCURVY: feedback log

## 2026-12-24, phase 1: three complete 60 s soundtracks
- Brief: `BRIEF_MUSIC.md` (verbatim). V1 Medieval Rave (136), V2 Rotten Kingdom (140), V3 The Winter Curse (134). Full length at once; a 15 s preview may only be a plain cut of the full song. No animation before one is approved.
- "Demon Face" was named as a reference. It is on no branch of this repository (all branches checked by file name on this day), so it could not be studied. Kuru, Tetanus and Dancing Plague were.
- Delivered: `music/SCURVY_V1_MEDIEVAL_RAVE.wav`, `music/SCURVY_V2_ROTTEN_KINGDOM.wav`, `music/SCURVY_V3_THE_WINTER_CURSE.wav`, each exactly 60.000 s; plain 15 s cuts in `music/preview_15s_excerpts/`.
- Found by the independent score review and rewritten before delivery: the first V1 hook contained the bell figure of "Carol of the Bells"; the first second tune of V2 began like "Silent Night" in minor; V2's run stood one 16th late against the drums; V3 was too close to V1 (same seven notes, same pick-up).
- Status: the user chose V1 (below).

## 2026-12-24, phase 2: the soundtrack is chosen, the opening preview begins
- **Approved: `music/SCURVY_V1_MEDIEVAL_RAVE.wav`** ("The selected soundtrack is approved. Lock it and proceed to animation"). Locked from now on, md5 `01eb41ea1db18071ae9cd737bf0f9048`: only the duck under the opening line and one fixed overall gain are allowed.
- Brief: `BRIEF_ANIMATION.md` (verbatim). First only the opening, 0-15 s; the full 60 s only after the user approves it.
- Named references: Demon Face (on no branch, cannot be studied), Kuru, Tetanus (`the_deadly_smile`), Jake Leg. Studied in addition: Jack the Ripper, Burning Men 1393, Syphilis, 47 Ronin, The Black Death.
- **Delivered 2026-12-24: `SCURVY_OPENING_PREVIEW_15S_1080P60.mp4`** (900 frames, 15.000 s, 60 fps, -13.2 LUFS, true peak -2.6 dBTP after AAC). 13 shots, table in `film/FILM_PLAN.md`, sync in `film/README.md`. Checked on the encoded file: no one-frame jumps, no frozen stretches, at most two brightness flashes in any second, the spoken line recognised word for word, the song sample-exact at one gain outside the duck.
- Weak spots known at delivery: motion and sound were judged from frames, strips and measurements, never watched or heard; Aldric is seen only from behind in shot 11; the captions are the user's four, without extra subtitles for the narrator's own words.
- Prepared, not rendered: `STORYBOARD_FULL.md` (15-60 s). Status: waiting for the user's approval of the preview.

## 2026-12-24, phase 3: the opening is approved, the full 60 seconds
- **The 15 s opening preview is APPROVED** ("The opening looks very good. Maintain and, wherever possible, exceed its visual quality throughout the remaining 45 seconds."). It is locked: picture, sound, narration, cast, colours. No redesign.
- Brief: `BRIEF_FULL.md` (verbatim), with the user's own timeline and captions for 15-60 s. Deliverable: `SCURVY_FULL_V1_1080P60.mp4`.

- Built in one pass as ordered, no approval in between: 29 new shots (13b-41), table in `film/FILM_PLAN_FULL.md`, sync in `film/README.md`.
- Corrected during review, before delivery (lessons in brackets):
  - the deck of the ship was staged as small full figures on bare planks; redone from the hips up with a real storm sea (keep a crowd shot at portrait distance when it lasts under 1.5 s);
  - the village from above: floating feet, a head hidden behind another figure, a third of the picture empty; redone at eye level (the front-view figures of this rig do not work under a high camera);
  - candle flames in 15-60 s were triangles hovering over the wick: `scFlame` in `film/src/sc_more.js` (the locked opening keeps the old flame);
  - the missing tooth: the hook is a flash-forward, so he has the tooth until 29.56 s, it hangs loose in the close-up at 28.5 s and lands in his palm at 30.44 s;
  - three light sweeps between the winter meals were near the limit of three flashes a second and looked like glowing rods: broad, soft, less than half as bright;
  - scraps of sleeves over the table edge in the last meal (one mask per arm, not one per figure).
- **Delivered 2026-12-24: `SCURVY_FULL_V1_1080P60.mp4`** (3600 frames, 60.000 s, 60 fps, 95 MB, -13.6 LUFS, true peak -2.3 dBTP after AAC). Checked on the encoded file: no one-frame jumps, no frozen stretches, the spoken line recognised word for word, the first 14 s of sound identical to the approved opening file; the song sample-exact at one gain from 15 s to the end in the mix. All 35 cuts after 15 s lie on the 16th grid. Opening frames compared with the approved code: pixel-identical.
- Known at delivery: motion and sound were judged from frames, strips and measurements, never watched or heard; the healing in the last shot takes 2.5 s of screen time and is meant as a symbol; Demon Face could not be studied (on no branch). Status: waiting for the user's verdict.

## 2026-12-25: V1 reviewed, V2 ordered
- **V1 of the full film "has been reviewed and approved for targeted improvements. The overall visual quality is excellent."** Brief: `BRIEF_V2.md` (verbatim). V2 is a refinement in its own folder `film_v2/`; V1 (`film/`, `SCURVY_FULL_V1_1080P60.mp4`) stays as it is.
- Praised by name: art direction, environments, character designs, lighting, medical animation, the title sequence ("one of the strongest sequences"), the depth-of-field change between tooth and eyes, bleeding gums, bruises, the physician's room, the map transition, storm and ship, the citrus reveal, and the V that falls in the opening and returns in VITAMIN C ("brilliant").
- Criticised: the hook must return to the channel's documentary formula ("In the 1400s, ..."); the finger on the scar looked as if he opened the wound himself; captions about missing fresh food were repetitive; the wooden pegs in his mouth were confusing and "unintentionally comedic"; the collapse needs weight and momentum; the physician should act; the orange tree in his book gave the answer away.
- **Delivered 2026-12-25: `SCURVY_FULL_V2_1080P60.mp4`** (3600 frames, 60.000 s, 60 fps, 95 MB, -13.3 LUFS, true peak -1.9 dBTP after AAC). New narration 0.04-5.38 s (Kokoro bm_george 1.19); "reopen" on beat 11. Checked on the encoded file: no black frames, no frozen stretches, no one-frame jumps, no clipping, the whole sentence recognised. Title sequence, sea chart, ship and the vitamin C ending compared frame by frame with V1: identical.
- Lessons of this round:
  - an object between the teeth needs no second look when it is food: bread with a tooth in it reads at once, wooden pegs did not;
  - a hand near a wound looks like its cause: symptoms must happen by themselves, with nobody touching them;
  - never let the solution appear before the reveal, not even as decoration;
  - time passes most clearly when one framing loses something on every beat (the bowl, the hooks);
  - a fall works when it is planned as weight: step, knee, staff, reach, hip, shoulder, head, and somebody who runs;
  - a voice over a drop: duck only the speech band (250-5000 Hz) and leave kick and bass alone.
- Known at delivery: motion and sound were judged from frames, strips and measurements, never watched or heard. "Demonic Faces" is on no branch, so it could not be studied. Status: waiting for the user's verdict.
