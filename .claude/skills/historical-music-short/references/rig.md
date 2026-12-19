# Character system requirements

V1 films were rejected for "primitive SVG puppets, identical faces, stiff motion". The V2 rigs that passed had the
features below. Start from an existing rig: Possessed Nuns `animation_v2/src/rig.js` (front view, faces, hands,
costumes, secondary motion) or Pied Piper `pied_piper_v2_film/src/rig.js` (2.5D yaw and IK legs). Don't start
from scratch. The acting and anatomy fixes the user asked for in December 2026 are in `acting_and_anatomy.md`.

## Which rig to start from (updated 2026-12-19)
The user's briefs now name **Kuru V2 and Tetanus** as the quality bar (then Black Death, Hantavirus V2 and The Boy
Who Changed Medicine), and say "Do not rebuild a simplified animation engine from scratch". Two lineages exist, and
neither of the newer ones is in `engine/` on `production`. Copy one from its branch into a new folder
(`git archive origin/claude/<branch> <path> | tar -x -C <new folder>`), then rename its prefixes:

| Episode kind | Start from | Branch and folder | Key modules |
|---|---|---|---|
| Crowds, dances, legends, medieval towns | Engine gen 2 (Dead Queen V2) or the Possessed Nuns gen 1 | `production:engine/animation/` | `mg_body`, `mg_dance`, the gen-1 rig |
| Modern, medical, psychological; acted family stories in close-up | The bust rig lineage: Kuru V2 → Tetanus V4 → Hantavirus V2 → Black Death V5 → **The Stroke V4** | `claude/confident-archimedes-bikam8:episodes/the_stroke/film_v4/` | `tt_face.js` (face rig), `st2_body.js` (torso and three-pass arms), `st3_hands.js` (dorsal hands that hold things), `bd5_hands.js` |
| The same, with 20th-century sets and garments | **COVID-19 V5**, which Stockholm 1973 copied | `claude/eager-albattani-2xssvb:episodes/covid19_2020/film_v5/`; Stockholm's newest build is `claude/practical-bohr-emimkx:episodes/stockholm_syndrome_1973/film_v3/` | `cv_face2`, `cv_torso2`, `cv_body2` (`cvArm2`, `cvHand2`), `cv_fig2`, `hv2_acting.js` (breath and air-hunger presets), `ss_walk.js` |

Alzheimer's and PTSD forked The Stroke V4. ADHD forked the Cotard V3 rig (`cs_*`). The `templates/episode/film/` on
`production` is the Dead Queen stack, and the December episodes did not use it.

## Skeleton
- **Proportions.** Units where the head is about 100 and standing height about 760 (7–7.5 heads). Use per-character
  height and build: lanky, stocky, old, child.
- **Body.** Pelvis, then chest, then neck, then head (FK), plus shoulder raise and shoulder tilt for posture traits
  (for example Jeanne des Anges' crooked shoulder).
- **Arms.** Two-bone IK to hand targets given relative to the chest, with a bend sign.
- **Legs.** IK with **planted feet** for walks and dances. A walk advances exactly one stride per step, and
  footfalls land on kicks.
- **Kneeling, sitting, lying.** For lying, rotate the whole figure about its feet and check where the head lands
  (a wrong pivot put Jeanne off-screen once).
- **Draw order.** Raised arms go after the head; praying arms go before it. Far limbs go behind the torso.

## Hands (a frequent complaint)
- A palm plus 4 fingers × 3 segments plus a 2-segment thumb, with per-finger curl and spread.
- Named poses: relaxed, fist, point, open, claw, grip/holding a prop, pray (a dedicated two-hand shape).
- Hands must be about 0.75 of the head length. Small hands read as claws.
- **Close to the face, splayed fingers look strange.** For fear or grief use folded or praying hands, a clutched
  collar, hands over the mouth with the fingers together, or a hand on the heart.

## Faces
- **Identity.** About 20 parameters per character: face width, jaw, chin, cheek, eye size and spacing, eye tilt,
  lid weight, brow thickness and arch, nose length, width and hook, mouth width, lip fullness, age lines, freckles,
  a mole, skin and iris colour, and beard type.
- **Expression channels.** Inner and outer brows, brow down, per-side brows, lids (0 closed, 1 open, 1.4 wide),
  lower lid, gaze x/y, pupil size, mouth open and wide, smile, tear, glow.
- **Presets.** Calm, prayer, fear, terror, trance/possessed (irises rolled up under heavy lids, a faint smile),
  confused, disbelief, anger, stern, grief.
- **Turns.** A yaw of ±0.85 foreshortens features: the far eye narrows and the nose shifts. For full profile and
  back views, switch to drawn views (Weirdest Jobs V2 approach) instead of stretching one drawing. On the modern
  3/4 busts keep yaw at or under about 0.2 (Hantavirus V2 polish). `tt_face` drops the far-side features above
  |yaw| 0.32. Stage two-shots with eyelines and vertical offset rather than big head turns, and draw a real
  back-of-head view (ear, nape, hair) for over-the-shoulder shots.
- **Expression tests before shots.** Render the lead's expressions (and the key hand poses) as a sheet and review
  them before writing the acted shots. Alzheimer's V2 shipped its expression-test sheet with the opening preview.
- **Shading.** Use a soft linear form shade on the far side. **Never use a hard light/dark split down the middle
  of the face**; it looked ugly and was removed.

## Costume & secondary motion
- Build costumes in layers: robe, scapular, collar or guimpe, veil front and back, belt, rosary, cross, sleeves
  with cuff openings, hats, armour.
- Secondary motion comes from `withSecondary`, which samples the pose function in the past through a damped
  spring. It drives veils, hems, hair and rosary beads. It has no state, so parallel rendering still works.
- Inked outlines (dark brown or near-black) whose width compensates for scale, rim light on the lit side, and
  shadow gradients on cloth.

## Cast design
- **Leads must be recognisable without names.** Give each one a silhouette marker (a hat, long hair, a gold cross,
  a distinctive veil), an eye colour and a posture trait.
- **Supporting cast and crowds.** Use a generator with varied faces, clothes, builds and genders, and check that
  it actually produces both genders: one seed set produced only women.
- **Model sheets first.** Render a cast line-up and an expression matrix (characters × neutral, fear, trance,
  confused) and inspect them before any shot is written.
- **A new cast every episode.** "Do not reuse recognizable faces from previous episodes with different clothes."
  Black Death's sailor looked like the Tetanus lead and had to be redesigned (face shape, hairline, asymmetry). A
  lead's identity is the face, not a costume prop (Hantavirus).
- **Restrictions the user set:** men bare-headed, while women keep veils and kerchiefs (Black Death); no race
  headbands or similar markers in hospital scenes (Hantavirus); for a war story, a fictional conflict with no flags,
  insignia, weapons or gore (PTSD); universal settings without flags or landmarks for a global story (COVID).
