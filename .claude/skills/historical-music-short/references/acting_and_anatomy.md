# Acting and anatomy: what the user flagged on the December films

The skill's first version (2026-12-06) solved empty frames, captions and crowds. Every V1 since then was criticised
for the same thing, in nearly the same words:
- "articulated cardboard puppets" (Ten Plagues);
- "rigid puppets" (COVID-19);
- "stiff and mechanical", "illustrated puppets moving individual body parts" (ADHD);
- "wooden poses, unnatural limbs" (Hantavirus);
- "a sliding cardboard cutout" (PTSD);
- "do not simply rotate individual limbs around fixed joints" (Tetanus V2).

The second-biggest group of complaints is hands and arms. This file collects the fixes that passed review, with
the episode and version where each was learned. Read it before writing any acted shot, and again before every
polish pass.

## 1. Acting, not puppetry
- **Act in sequences, not poses.**
  - Emotion builds in steps: a freeze, the eyes widen, a sharp breath on the beat, the shoulders stay up, the hands
    tremble.
  - Reactions chain: the light comes on, then the eyes, the head and the following hair; then the partner notices
    and looks (Stockholm V2, COVID V4, ADHD V2).
  - Fear has its own channels: a lip quiver, uneven brows, irregular breaths with catches, eye darts.
  - The body moves as a spine (lean, weight shift, springs), and hands and props are drawn inside that motion.
- **Pose functions of time with per-chain lag.** Sample a pose *function* in the past per chain: hips lead, then
  chest and head, then the upper arm and the hand, then cloth (Tetanus V2 `figF`; the Ten Plagues V5 "LIVE" layer).
  Build anticipation, overshoot and weight shift into the function. It keeps no state and stays deterministic.
- **Eyes.**
  - The eyes lead the head, and a fast head turn gets a blink.
  - Plan the blinks of an acted shot and switch off the rig's random blink (Alzheimer's `az_shots_f3.js`).
  - The head carries part of every look, so the irises never sit at their limits: that caused the "cross-eyed"
    frames (ADHD V2). On a turned head keep the irises parallel, with a slight convergence.
  - Catchlights take the colour of the practical lights and close with the lids (Stockholm V2).
- **Every face has a performance curve.** It moves from preset A to preset B on a musical hit and never sits on a
  static default. "Faces are too repetitive. Nearly everyone has the same raised eyebrows, staring eyes, and open
  mouth" (Hantavirus V2). Fear is brows up and in, a stretched mouth and neck strain, not surprise. A face must
  never read as smiling during a disaster: "the mother appears to smile during a frightening disaster" (Ten Plagues
  V1).
- **A life layer on every visible person:** breathing, a small head sway, saccades, blinks and weight shift. The only
  exception is a shot whose point is stillness, such as a stop-time freeze. Keep one illustrated face style per
  film. A smile is lifted corners plus a jaw-driven opening, never a grimace ("wooden… unnatural smiles", The Boy Who
  Changed Medicine).
- **Never move two people in unison.** Offset the timing, vary the poses, and give every extra its own clock:
  - "Both characters currently raise their arms almost identically"; "Avoid synchronized smiles" (PTSD);
  - "Avoid synchronized crouching poses" (Stockholm).

  Unison is for the choreographed climax only. Extras keep the leads' drawing quality: "Maintain consistent
  character quality at every distance".
- **Walks and entrances carry weight.**
  - Steps alternate with a planted heel and ball, weight transfer, a pelvis twist, the opposite arm swinging,
    varied cadences, and a bag on a stateless pendulum.
  - Walk toward or away from the camera instead of sliding sideways, and never let a background procession skate.
  - A figure that enters turns and leans into the move ("a sliding cardboard cutout", PTSD).
  - Hydrophobia V5 got a proper frontal walk cycle toward the camera. Where a near-frontal full-body walk still
    breaks, reframe waist-up with a backing camera and one lurch per beat (The Family That Couldn't Sleep V2).
- **A collapse has weight:** a fold from the hip, a jerk, the head landing first, the shoulders bouncing and
  settling, the fingers relaxing (Sleeping Village V2). Black Death's baker got a staged lurch, a two-stage knee
  drop, a damped head loll, and his wife catching him chest to chest.
- **Breathlessness on a frontal rig:** a flat hand on the breastbone that rises, heaving shoulders, a lifting chin,
  and gasps placed on music events (COVID V5 `HB_AIR`/`HB_GASP`/`HB_SPENT`). Bracing on a table instead gave
  dangling, oversized hands.
- **Illness is one 0→1 stage channel** driving pallor, dark crescents, hollow cheeks, pinpoint pupils, drooping lids,
  sweat, tremor on the kicks, and blinks that fade out (The Family That Couldn't Sleep).
- **Continuity functions.** A condition's affected side is the same in every shot (The Stroke). One shared "story
  clock" drives stubble, fatigue and wear in every section (Stockholm V3).
- **The camera does not act.** "Do not rely on moving individual limbs and zooming the camera" (Ten Plagues). Zooms,
  shake, blur, glow and darkness never replace performance.
- **Mouthed words** hold each mouth shape for at least 5 frames (PTSD V4: the daughter mouthing "Dad?").

## 2. Arms: one continuous arm from the owner's shoulder
- **One tapered shape.** Draw the upper arm and forearm as tapered capsules (deltoid, elbow and forearm widths,
  sleeve ease, an inner-elbow crease) and ink them in **three passes**: an ink outline of the union grown by the
  line width, then fill, then detail. That gives round elbows with no joint discs, tubes, triangles or seams (The
  Stroke V2 `st2_body.js`). The complaints it fixed: "circular shoulder joints", "forearms look like thin mechanical
  cylinders" (COVID V1).
- **IK with art direction.** Use a two-bone solve from the shoulder with a soft limit (never locked straight).
  Add an explicit `elbow` override for foreshortened forearms coming toward the camera, and wherever the 2D solve
  folds wrongly (The Stroke, Cotard V2 `csArm`). Never fold an arm tighter than a right angle, and clamp the wrist
  flex to about ±75°.
- **Never an arm from the frame edge,** never two arms swapping mid-move, never a second arm appearing. A long arm
  reaching in from the edge reads as a detached tube or "a third person" (PTSD), and "a large rigid arm entering from
  the top of the screen" was a COVID complaint. Every hand must be traceable through the sleeve, forearm and elbow to
  its owner:
  - "why are his hands in his mouth" (Hydrophobia);
  - "the hands fly around" (The Family That Couldn't Sleep);
  - "disappearing hand and disconnected sleeve" (COVID V5).

  Build self-contact poses (hugging the knees, a hand on a shoulder) from the owner's own shoulders.
- **Shoulders.** Use contour shoulders and feathered armhole seams. An arm drawn separately from the torso needs a
  shoulder cap painted after the sleeve, or the joint shows a notch: "disconnected shoulders, unnatural elbow angles
  and visible gaps" (Black Death). Feather the cap through a blurred mask. A hard ink seam across the sleeve root
  reads as a cape (COVID V3).
- **Forearms.** Short forearms on busts read as broken anatomy ("extremely short forearms", Black Death). When the
  action is about the hands, cut to a hand close-up (§3).
- **Sleeves over forearms.** A bare forearm tube on a clothed character reads as a prosthetic. Sleeves are
  continuous and tapered, with folds and cuffs, and never balloon (Tetanus, Hydrophobia).
- **Raised arms.**
  - Beside a face: draw them behind the torso, then redraw only the forearm and hand in front, through a clip band
    along the forearm (COVID V2).
  - Raised across the body: give the forearm a lit top edge, a shaded underside and a cast shadow on the torso, or it
    reads as a sash (COVID V3).
- **Sign errors.** An arm that points the wrong way is almost always a sign error in its rotation (Tetanus `ttHand`).
  Check one still per arm.
- **Two drawing passes per figure:** the body first (torso, neck, head, the arms behind), then the arms in front
  with the hands. A table or prop can then sit between them (The Stroke `stFig` `o.pass`).

## 3. Hands
- **Judge hands only from full-size frames,** never thumbnails (PTSD V4). Make hand strips from the **encoded**
  file: about 8 frames per hand interaction (Cotard `tools/hands_qc.py`).
- **Size every hand per shot against its own head.** Complaints went both ways on one film: "hands
  disproportionately small", then "oversized with unnaturally long fingers" (COVID V5).
  - Use COVID V5's ratios as the rule: an adult hand about one face length (the same as the rig's "about 0.75 of
    the head length"); a child's hand about 0.8 of her own face length; a palm near the lens or on glass 1.2×.
  - Check close contact separately. In the PTSD close-up of a 7-year-old's fingers on her father's face, the hand
    had to come down to about half the father's chin-to-brow height before it stopped reading as "excessively long"
    fingers.
  - Rig hand scales come out too large in medium shots: Ten Plagues scaled `handS` below 1 per shot (0.62–0.95).
- **Hands that hold things, seen by a front camera, show their back** (dorsal view). Side-view hands crossed their
  fingers over mugs and read as "a wooden mannequin" (The Stroke V3 `st3_hands.js`).
  - Fingers wrap a mug along the cup's ellipse, with a contact shadow under each finger.
  - The handle is drawn over the fingers hooked through it.
  - A phone lies flat against the ear, with the elbow tucked.
  - A pencil takes a tripod grip.
  - Each finger is one organic shape with soft knuckles, never "cylindrical, robotic-looking finger joints" (ADHD).
  - A hand must not have a heel corner and a wide wrist: the Stroke's mug hand "looks like a foot".
- **Hand close-ups for hand actions** (passing medicine, a ring, a coin, a cup): a large hand with three-phalanx
  fingers, a thenar pad, nails, creases and a sleeve or cuff (Black Death `bd5_hands.js`).
- **Wrists.** Never show a squared cuff corner or a straight wrist edge: "angular wrist", "a paddle-like hand on a
  squared cuff" (COVID V3/V5). Push the sleeve up, or close the cuff over the join and cut away the hand's wrist stub.
- **A hand roll** done as an x-scale floors at about 0.42 of its width and flips; it never thins to a sliver (Cotard
  V2).
- **Grips.**
  - Hold a prop through the arm's hand function, so the hand and the prop share one transform (COVID V5).
  - Props are held by the fingers and released at the end of the action: a rabbit "attached to her chest" was a
    complaint.
  - A grip's contact shadow is one blurred stroke. Hard concentric occlusion rings read as ghost finger outlines
    (Alzheimer's).
  - A repeated hand action re-grips at the same world angle.
  - Fingers stay off the face and below the chin in palm-to-palm close-ups (COVID V4). Never splay fingers by a face.
- **Draw order of props.** Draw a slipping prop after the hand that held it (Tetanus cup). A reusable prop may
  already draw its own parts, so check before adding a second pestle or outline in the shot (Black Death V5: two
  pestles).

## 4. Children
- **A child is not a small adult** ("a miniature adult woman", COVID V1): a larger cranium, a low eye line, a short
  chin, round low cheeks, a button nose, a small mouth, light brows, small shoulders and a short neck (lift the whole
  bust up under the jaw), with no adult face lines.
- **Child hands:** short, plump fingers held together, with dimples instead of knuckle lines. "Fingers are
  excessively long and the wrist bends unnaturally" (PTSD). A child's clap comes a little late and uneven.
- **Smiles.** A sweet closed-lip smile. An adult laugh (open jaw, teeth, nasolabial folds, crow's feet) on a child
  reads as scary ("the girl's smile is too scary", Tetanus V3).
- **Feet on the floor.** A child dances on the floor, toe to toe, taking her own steps. Riding on an adult's shoes
  read as floating (Alzheimer's V3).

## 5. Touch, contact and closeness
- **Faces never come together.** For this user, two faces approaching in profile or silhouette read as a kiss, even
  between mother and daughter. That covers an embrace, cheek to cheek and leaning in.
  - Cotard V2's hug "read as a kiss" and was replaced by a warm cup slid across the table.
  - Alzheimer's V3 and V3.1 both had to remove the approach. V3.2 has them dancing hand in hand at arm's length.

  Put tenderness in hands and props.
- **A hug the brief asks for** shows real wrapping: the arm passes behind the back and cups the far shoulder, and the
  fingers gather the shirt with radiating folds (PTSD V4: "Show actual arm wrapping"). Film it **over the
  shoulder**: a real back-of-head drawing with ear and nape, and the other face resting on the shoulder. COVID's
  reunion went through three rounds and passed only once rebuilt that way. Hold it at least 2.5 s, and show the
  softening before the approach (COVID V5).
- **Touch is reciprocal and has weight:**
  - a bent elbow, with the fingers curving over the shoulder;
  - the shoulder dents on landing and on the squeeze;
  - the other person's hand covers it;
  - contact shadows are drawn.
  - A figure bends to a child by pivoting at the hips, and its hips stay planted (COVID V3/V5).
- **Contact between two figures** (a catch, a hug, a hand on a shoulder):
  1. Run the supported figure once into a tiny pooled canvas to get its head and hip positions.
  2. Draw the supporter, then the supported figure.
  3. Draw the supporter's near arm last, as an IK arm aimed at those positions (Black Death F6).

  Aim a touching hand at the other figure's computed skeleton point. Exempt pinned hands and feet from the
  secondary-motion lag, so the contact holds (Ten Plagues V5).
- **A hand on another figure's head:**
  - The arm goes behind the head of the figure nearer the lens.
  - Draw the hand twice: behind, with the arm, then again clipped to the head outline, so only the fingers lie over
    the hair and no wrist or cuff is seen against it.
  - The fingers stay together and curve with the skull. On each stroke they ripple from index to little finger, with
    a palm shadow and the hair displaced.
  - Never lay a forearm across a child's head (COVID V3/V5).
- **Objects change owner in a visible hand.** A crown that "suddenly teleports" onto a head was a complaint (PTSD).
  Props stay continuous across cuts.
- **Intimate interaction at phone size** works as a face two-shot (a nose boop on a beat, a child grabbing a finger)
  rather than two full figures side by side (Tetanus V2).

## 6. Bodies in the set: nothing floats
- **Busts run past the frame edge** or behind something (a table, a bed). A bust that ends inside the frame reads
  as a floating torso (Tetanus V3: "the bodies fly"), and a presenter became a "floating head" (COVID V1).
- **Necks stop at the neckline.** The doctor's neck flared past his shirt (Cotard V2). A woman's swallow is a soft
  crease: a larynx lump read as a goitre ("throat bulged", Cotard V3).
- **Grounded furniture.** A table needs a floor-length cloth or legs on a visible floor; a bed needs legs and a frame.
  Every seated or lying figure and every object rests on visible furniture or floor, with a contact shadow:
  - "the mother lies in mid-air" (The Boy Who Changed Medicine);
  - the "floating birthday cake" (PTSD).

  A lying figure must still read as alive (Stockholm).
- **Figures behind furniture:**
  - stand them on a hidden ground line below the bedding;
  - clip them at the bedding line;
  - put their hands on the patient's real top contour, probed every frame;
  - show no free legs ("his legs live a life of their own", Tetanus V4);
  - draw no coat tails on a leaning figure whose hips are hidden.
- **Busts for close and medium shots.** The current modern rigs are bust-based, so a sit-down is a descent in frame
  (ADHD). Wides use full figures with the same face rig.
- **One-off figures** keep the cast's own proportions (6.5 heads on that film; IK knees and elbows) and act the whole action:
  sit, lean, push off on the kick, stand on the clap. A set texture must never paint onto a figure ("why is the
  blanket texture on him… big body, small legs", The Boy Who Changed Medicine).
- **Animals** are whole bodies: digitigrade quadrupeds with IK legs, planted paws and a flexible spine ("draw the
  dog fully", Hydrophobia).
- **Translucent figures** (ghosts, memories) fade as one composited layer. Drawn part by part at globalAlpha < 1, a
  figure shows its internal overlaps (Cotard V2 `csAlphaGroup`).

## 7. Gestures and looks that misread
| What was drawn | How it read | Use instead |
|---|---|---|
| A raised palm facing the camera, for grief or beside a lamp | "Stop" or "hello" | A fist or a flat hand on the heart; both hands cupped round the lamp (Ten Plagues) |
| A forearm across the face plus a hand on the hip | A dance pose | (Ten Plagues V5) |
| A squint while ducking | Laughing | (Ten Plagues V5) |
| A free arm crossing the chest at the key beat | It hides the face | A hand reaching for the head goes up beside it, never across the face (PTSD) |
| Robes at a striding knee | A vase shape | (Ten Plagues V5) |
| A hard light/dark split down a nearly front-lit face | Ugly | A form shade spanning the whole face, with scaled alpha (Tetanus) |
| A plain hair cap | A cap | Crown strands and a broken shine band (Cotard) |
| A stiff kerchief | A helmet | A draped headscarf (Sleeping Village) |
| Hoods, caps and coifs on men | "They look strange" | Men bare-headed unless the story needs headwear; women keep veils and kerchiefs (the user's request on Black Death) |
| A lead who resembles another episode's lead | A reused face | A new face shape, hairline and asymmetry: "Do not reuse recognizable faces from previous episodes with different clothes" |
| A literal metaphor (bubbles for "drowning on dry land") | The wrong physiology | The real mechanism: pale fluid in the air sacs (Hantavirus) |
| Basic silhouettes as the main characters | Hiding weak animation | Lit, acted figures. Silhouettes only where restraint demands it (Hantavirus, PTSD) |
| Thoughts or imagined objects floating flat over the frame | "Decorative stickers" | Elements set in depth that occlude, light and shadow the character, with the camera flying through them (ADHD) |
