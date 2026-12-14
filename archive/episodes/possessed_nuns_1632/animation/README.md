# THE POSSESSED NUNS — 1632 · Animated Short

**Final:** `POSSESSED_NUNS_FINAL_1080x1920_60FPS.mp4` · 1080×1920 · 60 fps · H.264 + AAC 48 kHz · 66.5 s

A music-driven 2D edit built around `../soundtrack/THE_POSSESSED_NUNS_FINAL.wav`. Every cut, head-snap, zoom-kick and caption reveal is keyed to real event times exported from the score (`src/music_events.js`: bar starts, kicks, impacts, bells, organ notes), so picture and music cannot drift.

## How it is built
- `src/core.js`: camera, music-sync helpers (`pulse`, `BAR`, `STEP`), glow/fog sprites, grade, vignette, film grain and the caption system.
- `src/figures.js`: the rigged character system (nun, abbess, novice, exorcist priest, Urbain Grandier, judge, guard, townsman, townswoman). Each rig has a head lift, tilt, turn, arch and lean, two-bone IK arms, hand poses, eye states (closed, down, open, wide, possessed), tremble, rim light and shading.
- `src/env.js`: the convent exterior, the gothic chapel with stained glass and light shafts, candles, doors, the town square, the stake, fire, embers, smoke, ash and the pact parchment with its wax seal.
- `src/shots.js`: the 41-shot edit, captions and title cards.
- `index.html`: the deterministic renderer. `renderFrame(t)` draws any frame.
- `tools/render_all.sh`: headless Chromium renders 8 segments in parallel and pipes PNG frames to x264.
- `tools/contact.js`: renders contact-sheet stills at given times.

The narration is the Kokoro `bm_george` voice (`assets/narration.wav`). It is ducked into the soundtrack for 0.1–5.0 s only.

## Rebuild
```
node tools/render_all.sh <segdir>                    # frames -> 8 mp4 segments
ffmpeg -f concat -i list.txt -i final_mix.wav -c:v copy -c:a aac -b:a 320k POSSESSED_NUNS_FINAL_1080x1920_60FPS.mp4
```

## Shot / sync map
| Time (s) | Music | Picture | Caption |
|---|---|---|---|
| 0.00 | Hook | Night convent, push into the lit window, whip in | Narration |
| 1.82 | | Praying nuns. At 2.73 the centre nun lifts her head | |
| 3.64 | Impact | All heads snap up in unison | **1632 · LOUDUN · FRANCE** |
| 4.55 | | Candle flame bends on every kick and turns blue | It began with strange visions. |
| 6.36 | | A nun's wall shadow turns its head on its own | |
| 7.27 | Bell / Phrygian slip | The abbess notices | |
| 8.18 | | Her hand opens and the rosary falls | |
| 9.09 | | Beads hit the floor, then praying hands begin to tremble | |
| 10.91 | Energy up | Head snaps sideways, a silhouette arches back, a head over-turns, eye cut-ins on the 8ths | Soon, other nuns began acting strangely. |
| 14.55 | | The whole room sways as one | |
| 16.36 | | A novice backs away as the candles die on each beat | |
| 18.18 | Build | Doors burst open: the priests, then the crucifix raised | The Church believed demons were responsible. |
| 20.00 | Clap roll | Cut-ins accelerate (beat, then 8th, then 16th): laughter, the book, the cross shadow | |
| 21.82 | Organ drop | Possessed nuns circle the exorcist on the organ 16ths | |
| 23.64 | | Staggered collapse on the beats | |
| 25.45 | | Torch-lit crowds at the convent gates | Crowds gathered to witness the exorcisms. |
| 27.27 | | Inside: the crowd watches, a woman crosses herself | |
| 29.09 | | The chapel becomes a stage | |
| 30.91 | | Frightened faces, then the nuns point in unison | |
| 32.73 | Dark hook | Urbain Grandier alone in a pool of light | The nuns accused priest Urbain Grandier of witchcraft. |
| 34.55 | Half-time | Frenzy, Grandier, guards closing in | |
| 36.36 | Bells only | The judges in red | An alleged pact with the Devil sealed his fate. |
| 38.18 | Slam | The pact: the wax seal slams down and the mirror-script writes itself | |
| 39.09 | | Grandier denies | |
| 40.00 | 7/8 stabs | Judge, CONDAMNÉ, his eyes, fire | |
| 41.59 | Climax | The square: Grandier led to the stake | In 1634, he was burned at the stake. |
| 43.41 | | Torches rise in unison | |
| 45.23 | | The pyre is lit | |
| 47.05 | | Silhouette against towering flames | |
| 48.86 | | A woman crosses herself. The nuns watch from a window, unmoved | |
| 50.68 | | Camera rises with the smoke, then white | |
| 52.50 | Major-key twist | Dawn. Ash falls | |
| 54.32 | | Morning in the convent: peace | |
| 56.14 | | A dead candle… | |
| 57.95 | Minor returns | …relights by itself. Heads lift one by one | But the possessions continued… |
| 59.77 | Impact | Every nun stares straight at us | |
| 61.59 | | Fast push into the abbess's eyes | |
| 63.41 | | Cut to black | **Demons… / or mass hysteria?** |
| 65.23 | Final bell | Title | THE POSSESSED NUNS — 1632 |
