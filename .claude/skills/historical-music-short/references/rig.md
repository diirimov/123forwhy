# Character system requirements

V1 films were rejected for "primitive SVG puppets, identical faces, stiff motion". The V2 rigs that passed had the
features below. Start from an existing rig: Possessed Nuns `animation_v2/src/rig.js` (front view, faces, hands,
costumes, secondary motion) or Pied Piper `pied_piper_v2_film/src/rig.js` (2.5D yaw and IK legs). Don't start
from scratch.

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
  back views, switch to drawn views (Weirdest Jobs V2 approach) instead of stretching one drawing.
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
