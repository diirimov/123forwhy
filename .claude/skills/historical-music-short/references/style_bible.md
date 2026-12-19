# Style bible: the Dancing Plague look and how it evolved

## The benchmark: Dancing Plague (EP01, Strasbourg 1518)
No animation source for it survives. The Pied Piper project studied the 90 s render frame by frame (contact sheets,
stills, motion strips, a k-means palette). What it found:

- **Characters.** Flat cut-out characters with dark-brown ink outlines (`#28170c`, never pure black). Big egg-shaped
  heads with round white eyes, small pupils and pink blush. Linen coifs with a coloured stripe, laced bodices,
  pleated skirts, belt pouches. Puppet-segmented sleeves.
- **Grade.** Warm sepia/parchment with a paper texture, a heavy vignette and film grain. Purple dusk for
  silhouettes, navy nights with warm windows. An ink sun or moon.
- **Settings.** Stacked timber-framed gables, oval cobblestones, and interiors such as the council chamber: a
  leaded window, a red banner, candles and a green table.
- **Staging (the most important finding).**
  - The camera sits at **waist height**.
  - Front characters fill about **45 % of the frame height**.
  - Crowds are **staggered in 2–3 rows**.
  - A **solid wall of stacked gables** stands behind them, in three depth layers.
  - The frame is never a tiny figure in an empty one-point street.
- **Dance vocabulary.** The knees-out squat, jig, knee-lift stomp, spin, a clap on every beat, sway, and a half-time
  squat. Dancers in canon: the same move with a per-dancer `delay`.
- **Endings.** A lone object on night cobblestones, and a last frame that loops to the first.

## What later films added (keep these)
| Film | Addition worth reusing |
|---|---|
| Danse Macabre V1/V2 | Narration flowing into the music, with a key word ("DEATH") placed exactly on the drop. Word-by-word narration captions. A dance style per character (elegant Death, a stiff late king, an armoured stomping knight, a frantic merchant, a hesitant priest, peasants with high knees, a synchronised crowd). A flesh-to-skeleton transform. The story converging on a square for the climax. A loop back to the opening shot. |
| Pied Piper V1/V2 | A 2.5D rig with yaw (front, 3/4, profile, back) and walks locked to stride. Fear through precision instead of horror: a lockstep procession and heads that turn together. Each silence used as a held breath. Instrument fingering that follows the real flute notes. Emissive lights composited after the grade. |
| Weirdest Jobs V2 | Four designed head views with articulated jaws (teeth and tongue), 18 expression sets, five-finger hands in eight poses, per-character noses and builds. Turns that switch drawn views instead of stretching one drawing. Ornamental top and bottom bands per story, caption pills, comic pop-words on vocal accents. |
| Brazen Bull V4 | A three-act structure on a locked soundtrack. A legend presented as legend, with sources. Medical captions kept general. The execution shown only symbolically. A map shot for geography. |
| Medieval Diseases / Medicine | A Europe map, an illustrated medical book, a perspective alley, and a narration caption timed to the words of the opening line. |
| Possessed Nuns V2 | Possession choreography where each nun listens to a different layer. Waves across the group on harp notes. Total freezes on the drum stops. A unison turn to camera. An overhead circle. The final candles snuffed on the last bell. Nine distinct sets: dormitory, cloister, chapel, exorcism hall, half-timbered street, courtroom, prison, square, and the street at dawn. |

## Palette & light
- **Night interiors.** Candle warm (`#ffc27a` key, `#ffd8a0` rim), moon cool (`#a9bcff`), deep blue shadows
  (`#0b1230`). Every figure gets a rim light on the side facing the light.
- **Fire.** `#ff8a3a` key, `#ffb060` rim and `#1a0508` shadow, with embers and smoke.
- **Day and dawn.** Desaturated warm light, pale blue sky, and falling ash after a burning.
- Colour-code acts with the **grade**: blue for visions and night, red/orange for fire and judgement, pale for
  false relief.
- Overlay for every frame: a soft-light grade, vignette, grain (rotating tiles) and optionally a paper texture.

## Staging rules (the user notices violations instantly)
1. **No empty frames.** Every street shot has houses all the way to the vanishing point, closed by a building
   (church, gate or far gables). Skies get clouds, a moon or a spire. Floors get cobbles, props or shadows.
2. **Characters big enough to read.** Front figures reach about 45 % of frame height. A wide shot is followed within
   a bar by a medium or close shot.
3. **Crowds.** Staggered rows. Every person is individual (face, clothes, build) and has an action: crossing
   themselves, covering the mouth, pointing, raising a fist, praying, hugging a child. Heads turn toward the event.
   Never use a row of identical front-facing people with hands folded.
4. **Frames and windows hide what they should.** Clip figures to window openings. Nothing below a sill or behind a
   wall may show through.
5. **Silhouettes must still read as the subject.** If the story is "a man at the stake", the silhouette has to
   be there in every fire shot. Silhouettes are for restraint only, never the main way of showing characters: "Do
   not hide weak character animation behind silhouettes" (Hantavirus); "Do not use basic silhouettes as primary
   characters" (PTSD).
6. **Vary the camera.** Wide, medium, ECU, overhead, low angle, over-the-shoulder, silhouette, insert (hands,
   objects, documents), match cuts (a pointing hand to the accused). Don't repeat a set-up within ~10 s.
7. **Captions sit in the lower-middle safe zone**, about y = 1250–1350 of 1920. Compose faces above them.

## The December 2026 look: modern, medical and acted episodes
From Tetanus (2026-12-06) to Stockholm (2026-12-19), the bar moved from "a full DP frame" to "a premium
illustrated film". The user's words: "premium historical animated music video, NOT an educational cartoon"
(Hydrophobia). Kuru V2 and Tetanus are the references the user names. What passed and what was rejected:

### Materials and light (the cure for "cheap / procedural / cardboard")
- **Paint every body, animal and prop as one material:** form light along the key light, a core shadow, edge
  occlusion, rim, bounce, texture and a soft ink line, with no seams between parts. Ten Plagues V3 was rejected as
  "cheap, inconsistent, procedural", and the diagnosis was flat fills, separate parts, cylinder torsos and light that
  never touched the characters. The V4 painted-material module (`eg4_paint.js`) passed.
- **One motivated light per shot,** shared by faces and set and kept across the scene's cuts. A foreground hero
  object without the shot's light "looks like a separate sticker" (Ten Plagues `ART_DIRECTION.md`).
- **Practical light lands on figures per layer:** a beacon pool sliding over face, hair and clothes, a rim on the
  source side. A screen-space band "resembles a translucent vertical overlay" (Stockholm V2).
- **A contact shadow under every foot, hoof, prop and seated or lying body.** Props sit on surfaces.
- **The painterly route** (Yellow Fever V2):
  - build the sets in 3D with a real camera, bake them, then brush-paint them with `tools/paintify.py` (strokes that
    follow the form, a Kuwahara filter for flat paint areas, bristle texture, warm ink edges and paper);
  - actors share the set's camera space;
  - each section gets its own grade instead of one global filter.
- **Water and fluids** can be a per-pixel WebGL2 shader; it runs in headless Chromium through SwiftShader (Ten
  Plagues V2: the Nile had read as "a flat red polygon").

### Sets
- **Build in metres with a real camera** (camera height, focal length), so people fit doorways and furniture: "Fix
  the mother's scale in the doorway" (COVID V5). Props scale with their real size.
- **Clip geometry at a near plane in world space** before projecting. Points behind the camera flip and smear
  across the frame (a floor past the camera becomes a sunburst).
- **Contemporary streets:** true one-point perspective at the figures' eye height, lived-in shopfronts with blade
  signs, lamps, reflections, haze and clouds, cached once. Flat boxes on a grid "looked cheap" (Cotard V3
  `cs_street.js`). A street camera at waist height with foreground furniture fills an empty lower frame
  (Stockholm).
- **Wards, labs and clinics must be plausible and specific.** Patients lie in a room, not a corridor. Beds have
  frames, cabinets, IV poles, curtains and windows, each with its own clutter, and no two beds are mirror images
  ("why are they lying in the corridor", Hydrophobia). Background staff move independently, products carry labels,
  and props are period-correct (Stockholm, COVID).
- **Landscapes** need distant settlements, foreground plants and organic terrain. Geometric rocks, repeated ground
  patterns and "nearly identical mesas and empty landscapes" were rejected (Hantavirus).
- **Behind a close-up, show the real set,** lightly defocused. Never a "generic blurred gradient" background (ADHD),
  and "Reduce excessive foreground blur" (Stockholm). For subjective focus, use a rack focus, a slow drift and a
  desaturated background (ADHD).
- **Still shots get an ambient layer** (steam, dust in the light, a breathing lamp, smoke) that moves neither the
  camera nor the actors (Dancing Cats).
- **Big floating objects ride a slow swell** (pitch lags heave). Never jolt them on every kick ("the boat shakes
  horribly", Hydrophobia).

### Medical, anatomy and "inside the mind" scenes
- **Premium, never a slideshow:** a glass body with a glowing nervous system, a flight inside an axon, an anatomical
  brain with a fresnel rim, bokeh, fibres firing on the beat, a real-looking CT film on a lightbox.
  - Rejected: "cheap slideshow" (Hydrophobia); "medical scenes look cheap, make them expensive" (The Family That
    Couldn't Sleep); a "scratchy brain" and tiny icons (The Stroke).
  - Full screen, one idea per shot, no split screens and no two portraits side by side. Checklists become large
    animated cards.
- **Draw the real physiology, not the metaphor:** pale fluid leaking into the air sacs, not water or bubbles
  (Hantavirus). Medical captions stay general, and labels are left off big anatomy plates unless the brief asks for
  them (PTSD).
- **Imagined elements sit in depth.** Thoughts, memories and hallucinations occlude the character, light it and
  shadow it, and the camera flies through foreground, middle and background. Flat thoughts read as "decorative
  stickers" (ADHD).

### Effects need physics, and nothing hides the art
- Hail is big and fast and bounces ("looks like snowfall"). Fire spreads through vegetation ("a simple overlay").
  Lightning lights everything. A blast has layered dust, debris and staggered falls, never a "soft cloud" with
  characters that "simply disappear downward" (Ten Plagues, PTSD).
- **Particles misread:** dark ash read as marks on faces, a dust wall as a flat "vector bubble" (PTSD). Locusts drawn
  at 2–16× scale looked like cartoons (Ten Plagues).
- **Don't hide the drawing** behind blur, vignette, glow, darkness, shake or zoom (Ten Plagues, PTSD). The user said
  "no extra shake/particles/blur" (Hydrophobia).
- **Night and darkness shots keep a floor** of about 0.3 of the lit frame's brightness, so a phone viewer still sees
  roofs and faces. Step the darkening on musical hits, never in one fast ramp: Ten Plagues' darkness went fully
  black in half a second.

### What the December films added (keep these)
| Film | Addition worth reusing |
|---|---|
| Tetanus V1–V4 | A medical story told through a family. The hook's stutter notes drive single facial muscle groups, and the track's signature hits are the patient's spasms. Lagged-pose bodies (`figF`). Face two-shots for intimacy. A motivated multi-shot accident with the impact on the accent. Match-dissolves from medical inserts to the patient. |
| Hantavirus V2 polish | Expression presets that move through each shot (`hv3_ex.js`). A gurney point-of-view shot for urgency. Ending on a lone object. |
| Black Death V3–V5 | Family as the emotional core, with a prop callback (the baker's bread). Hand close-ups. Contact between figures. An iris loop onto frame 0. |
| Ten Plagues V4–V5 | Painted materials. One art-direction document shared by parallel builders. A WebGL water shader. Plague titles as one plaque that flips. |
| Alzheimer's V2–V3 | Warm memory against a cold present. Signature transitions (the music-box couple becomes the real couple; a young face becomes old; a wedding photo comes alive; a young hand becomes an old one). A dance step that returns in the finale. |
| Cotard V3 | Tenderness through a prop (the warm cup) instead of a hug. A perspective old-town street. |
| PTSD V3–V4 | A recurring red object (wristband → balloon → ribbon) carrying the trauma across time. Match cuts in the same screen position (candles → fires, confetti → ash, a daughter's hand → a friend's hand). The eye-reflection transition the user called "excellent". |
| ADHD V2 / final | Thoughts set in depth, with the camera flying through them. Rack focus for subjective attention. |
| The Stroke V2–V4 | Three-pass ink arms. Dorsal hands that hold mugs and phones. A full-screen animated checklist card. |
| COVID-19 V2–V5 | Child proportions. An over-the-shoulder reunion embrace. A palm motif (glass → screen → real palms). A sets-in-metres doorway. |
| Stockholm V2 | Staggered crowd reactions. Practical light pools on figures. Section files built by parallel agents. |
