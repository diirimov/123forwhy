# DANSE MACABRE V2: Everyone Must Dance

**Deliverable:** `DANSE_MACABRE_V2_FINAL_1080P60.mp4`. 60.000 s, 1080×1920, true 60 fps, 3,600 frames.

This is a full rebuild. The V1 project (`../danse-macabre-animation`) and the soundtrack (`../danse-macabre`) are left untouched.

## Story (fiction based on the Paris Holy Innocents mural of 1424–25)
| Time (s) | Event |
|---|---|
| 0 | Mirror hook: the king's reflection is a skeleton |
| 3.53 | On the drop and the word "DEATH": the glass cracks and the king recoils |
| 5.3 | Paris, 1424: a funeral procession; a skeletal shadow walks with it |
| 8.8 | A painter finishes the mural |
| 12.4 | The painted Death steps out of the wall and plays its fiddle |
| 14.1 | The king commands his guards |
| 17.6 | The guards flee and the crown falls |
| 21.2 | The knight is disarmed by the bow |
| 26.5 | The merchant's gold turns to dust |
| 31.8 | The priest's bell; a giant shadow appears |
| 35.3 | The peasants |
| 38.8 | Every street converges on the square |
| 42.4 | The climax |
| 47.6 | Everyone becomes a skeleton |
| 52.9 | The whole town dances under the moon |
| 56.5 | The scene becomes the mural; Death turns to the viewer, then the video loops back to the mirror |

The full shot list with frame numbers is in `data/storyboard_v2.json`.

## Technical changes from V1
- **Rig (`src/rig2.py`):**
  - Realistic proportions of about 7 heads.
  - Body yaw (three-quarter turns), with the far limbs drawn behind the torso.
  - Two-bone IK with planted feet, and walk cycles where the feet stay planted in world space.
- **Dance styles:** each is its own keyframe set with its own timing (snap, anticipation, settle, bounce, head and arm lag).

  | Style | Character |
  |---|---|
  | `death` / `fiddler` | Death: elegant |
  | `king` | Reluctant, late and stiff |
  | `knight` | Heavy armoured stomps |
  | `merchant` | Frantic, clutching the purse |
  | `priest` | Hesitant |
  | `folk` | Peasants: high knees and hops |
  | `macabre` / `grand` | Synchronised crowd |
- **Characters (`src/figure.py`):**
  - Seamless limb outlines with muscle taper.
  - Cel shading with directional light and rim light.
  - Illustrated faces: almond eyes with iris tracking, blinking, brows, expressive mouths, beards, age lines.
  - Layered costumes (robes, tunics, armour, ermine, surplice, apron, hats) with secondary motion.
  - Detachable pieces, and a flesh-to-skeleton transform.
- **Environments (`src/env2.py`, plus the V1 sets):**
  - Textured stone, painterly noise texture and light pools.
  - Mirror chamber, Paris street, Holy Innocents charnel arcade with the mural, belfry, village.
- **Shots:** `src/shots_a.py` and `src/shots_b.py` hold 31 shots. Every action is keyed to the analysed beat grid (`data/beatmap.json`).
- **Audio (`src/audio2.py`):**
  - Original narration sped up 1.23× (rubberband: pitch and formants preserved).
  - Phrases placed so the word "DEATH" lands exactly on the drop at 3.529 s.
  - The soundtrack is lowered under the voice only, then back to full on the drop.
  - Restrained synthesised foley: glass crack, halberds, crown ring, sword draw, clang and thud, gold-to-dust whoosh, great bell, transformation puffs.

## Rebuild
```
python src/audio2.py
cd src && python render2.py 0 900 ../build/chunk0.mp4   (… 900-1800, 1800-2700, 2700-3600)
python render2.py --still 3.53,42.4 out_#.jpg   # inspect single frames
```
