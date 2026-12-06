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
   be there in every fire shot.
6. **Vary the camera.** Wide, medium, ECU, overhead, low angle, over-the-shoulder, silhouette, insert (hands,
   objects, documents), match cuts (a pointing hand to the accused). Don't repeat a set-up within ~10 s.
7. **Captions sit in the lower-middle safe zone**, about y = 1250–1350 of 1920. Compose faces above them.
