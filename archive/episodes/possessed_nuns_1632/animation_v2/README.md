# THE POSSESSED NUNS — 1632 · V2

**Final:** `POSSESSED_NUNS_V2_FINAL_1080P60.mp4` · 1080×1920 · true 60 fps · 66.5 s
This is a complete rebuild. The V1 project (`../animation/`) and the soundtrack (`../soundtrack/`) are untouched.

## 1. The music drives everything
`tools/beatmap.py` analyses the real WAV:
- It detects the tempo (132.5 BPM) and the beat grid.
- It finds band-limited transients: kick 30–140 Hz, snare/clap 0.9–4 kHz, hats/shakers 6–12 kHz, and broadband onsets for the pitched parts.
- It builds energy and novelty curves, the sections, the pauses and the climax.

Each layer's detector latency (about 15–23 ms) is calibrated out. Then every symbolic score event is matched to a real onset within ±30 ms; 88–100% of the percussion layers match, with a residual of 3–8 ms. Masked events keep their score time, which is the manual refinement. The results are in `BEAT_MAP.md`, `beat_map.png` and `src/beat_map.js`.

`src/choreo.js` turns that map into motion:
- `hitEnv`: anticipation, then impact exactly on the event, then overshoot and settle.
- `hitPulse`: a hit that returns to rest.
- `walkOnKicks`: each footfall lands on a kick.
- `fingersOnHats`: each finger fires on successive hi-hat or shaker hits.
- `swayToMelody` and `contour`: the body follows the organ, shawm or harp pitch.
- `headSnaps`: head turns on the claps.
- `wave`: a delayed response travelling across a group.
- `freeze`: stillness during the musical stops.

Different characters listen to different layers.

## 2. Characters (`src/rig.js`)
- **Body:** a full-body skeleton with FK and two-bone IK arms, plus kneeling and walking.
- **Hands:** articulated, with five fingers and per-joint curl.
- **Faces:** individual faces from about 20 identity parameters, and about 15 expression channels (brows, lids, gaze, pupils, mouth shapes, tears, glow). 3/4 yaw turns use foreshortened features.
- **Rendering:** inked outlines, cel shading and rim light.
- **Follow-through:** stateless spring dynamics for veils, hems, hair and rosaries. The spring integrates over the pose history, so every frame is deterministic.
- **Cast:**
  - **Jeanne des Anges:** green eyes, a mole, gold-trimmed veil, large gold cross, the slightly crooked shoulder of the historical figure.
  - **Urbain Grandier:** tall, long dark hair, goatee, broad-brimmed hat. Later shown in a penitent's shirt.
  - **Nuns:** Sœurs Sophie (freckled, blue eyes), Claire, Louise, Marthe (old) and the novices Agnès and Isabeau.
  - **Clergy and court:** the friar-exorcist, a priest in surplice and stole, and Laubardemont in red.
  - **Townsfolk, guards:** generated individually with varied faces, clothes and builds.

## 3. Sets (`src/sets.js`, `src/props.js`)
Dormitory, cloister corridor (one-point perspective with dolly), prayer chamber, exorcism hall (rose window, galleries of spectators), town street (half-timbered perspective at dusk, night and dawn), courtroom (panelling, fleur-de-lis tapestry, daylight), prison cell, execution square.

## 4. Edit (`src/shots.js`): 45 shots, 8 chapters
| Time (s) | Chapter | Key sync moments |
|---|---|---|
| 0.00 | Hook | Opens inside on praying nuns. At 0.91 Claire arches back on the accent. At 1.82 the rosary falls, and the beads hit on beat 2. At 2.73 Jeanne opens her eyes. At 3.30–3.52 the nuns turn to camera one by one on the castanet flurry. At **3.64** the impact brings **LOUDUN, FRANCE — 1632** |
| 4.55 | 1 · The first vision | Jeanne asleep, then she sits up on the 5.45 downbeat with her eyes darting on the claps. On the bell (7.27) a hatted, long-haired shadow forms on her wall. Terror close-up. The shadow reaches one step per kick and the candle dies |
| 10.91 | 2 · It spreads | The procession walks on the kicks: Claire's head snaps on the clap, Sophie's fingers drum on the shaker. Marthe sways to the shawm melody, then her eyes open in fear. A head-tilt wave travels the row on every kick, and the toms snap them. Arms rise with the climbing harp while Agnès backs away |
| 18.18 | 3 · Exorcisms | The doors slam on the downbeat. The crucifix is raised on beat 3. The roll cuts accelerate (beats, then 8ths, then 16ths). At the **organ drop (21.82)** the nuns' arms trace the organ melody around the friar. Then an overhead view of the circle |
| 25.45 | 4 · Spectacle | The town walks to the convent on the kicks. The hall galleries are packed, with crossing, pointing and covering reactions. One reaction cut per beat. The toms turn the nuns one by one, and they all point |
| 32.73 | 5 · Accusation | Match cut from the pointing hand to Grandier on the church steps. At the half-time, guards seize him and fists rise on the heavy beats |
| 36.36 | 6 · Trial | The bells-only bar is the courtroom. The pact is slammed down at 38.18. Grandier shakes his head on the beats. **7/8 stabs:** gavel, Jeanne's eyes, cell door, Grandier in chains |
| 41.59 | 7 · Execution | At the climax impact he is led through the street, each step on a kick. The crowd in the square. Torches come down together. Silhouette against the fire. Grief, and Jeanne watching from a window. Embers rise into white |
| 52.50 | 8 · The twist | A major-key dawn: relief in the street, peace in the convent. At **57.95**, as the minor returns, Sophie's eyes snap open, her fingers move to the hats, and it spreads. Everything **freezes on the stop (59.32)** |
| 59.77 | Finale | The strongest choreography: they rise, and every harp note sends a wave through the room. At 62.50, when the drums stop, they freeze mid-gesture. At **63.41** all turn to us at once, drop into prayer, and the camera pushes into Jeanne. At **65.23**, the final bell, every candle dies. **Demons… or mass hysteria?** |

The visions and the choreography are artistic dramatisation, not historical fact.

## 5. Audio
The soundtrack is unchanged. The opening narration is reused from V1 and is ducked under the first line only. `tools/sfx.py` adds synthesized, beat-map-synced effects: rosary beads, cloth whooshes, footsteps on the kicks, the door slam, the book, the pact slap, the gavel, the cell door, chains, a fire crackle, candles being snuffed, and a faint church ambience. They are high-passed at 90 Hz to keep the groove clean and sit about 21 LU under the music. The stem is `assets/sfx/sfx_stem.wav`.

## Build
```
python3 tools/beatmap.py                  # beat map from the WAV
python3 tools/sfx.py                      # SFX + final audio
./tools/render_all.sh <segdir>            # 3989 frames @ 60 fps -> 8 x264 segments
ffmpeg -f concat -safe 0 -i list.txt -i v2_audio.wav -c:v libx264 ... POSSESSED_NUNS_V2_FINAL_1080P60.mp4
```
