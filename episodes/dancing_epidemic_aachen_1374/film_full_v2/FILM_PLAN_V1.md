# THE DANCING EPIDEMIC OF AACHEN 1374: the full film, 60.000 s, 3600 frames, 1080 x 1920, 60 fps

Order of the client: `../BRIEF_FULL_FILM.md` (binding; read the scenes you build and the chapters "HISTORICAL ACCURACY", "ANIMATION QUALITY", "CAPTIONS"). Verdicts so far: `../FEEDBACK_LOG.md`.

## Clock
134 BPM, `JB` = 0.447761 s. `bt(n)` = second of beat n. Kick on every beat, clap on every second one (8, 10, 12 ...), strong offbeats. Every cut falls on a beat; the biggest event of a shot lands ON a beat, not between.

| Part | Beats | Seconds | What | Made by |
|---|---|---|---|---|
| s1 | 0-7 | 0.00-3.13 | the hook: LIESBETH dances, eyes full of terror | main |
| s2 | 7-18 | 3.13-8.06 | the drop: five, then the whole square | main |
| s3 | 18-29 | 8.06-12.99 | hours: sun wanders, evening, she wears out | main |
| s4 | 29-43 | 12.99-19.25 | INSIDE THE BODY: leg 29-35, heart 35-40, lungs 40-43 | anatomy |
| s5 | 43-56 | 19.25-25.07 | she gasps (43-45), BRUNO collapses | main |
| s6 | 56-67 | 25.07-30.00 | belly pain 56-58.5; ABDOMEN INSIDE 58.5-61; cloth round the waist 61-67 | main; 58.5-61 anatomy |
| s7 | 67-85 | 30.00-38.06 | SEA OF BLOOD: eyes 67-71, sea 71-81, dry stones 81-85 | water |
| s8 | 85-98 | 38.06-43.88 | priests 85-89, church 89-98 | church |
| s9 | 98-112 | 43.88-50.15 | map 98-104, Cologne 104-112 | church |
| s10 | 112-125 | 50.15-55.97 | flood 112-117 | water; BRAIN 117-125 anatomy |
| s11 | 125-133 | 55.97-59.55 | night, her finger taps | main |
| s1 | 133-134 | 59.55-60.00 | the dance again, runs into frame 0 | main |

Music (being made): 30.0-38.96 s is the second peak; a hit on beat 81; darker from 38.96; lift at beat 104; the strongest motif returns at 49.7; transparent from beat 127.

## The film in code (film/)
Canvas 2D, headless Chromium, every picture a pure function of t (no Math.random, no state between frames; seeded `rngFrom(seed)`, `hash(n)`). `scripts.js` lists the core and the files of each part: put your files (`src/<your prefix>_*.js`) into the `f` list of your part's line, touch no other line. All scripts share one scope: give every top-level name your prefix. Each part has `function sNInit() {}` (paints cached pictures once; keep it under about 6 s) and adds shots with `sh(bt(a), bt(b), fn, { grade, vig, grain })`, `fn(ctx, t, u, S)` with u = seconds since the cut.
- `src/aa_full.js`: read its head comment. `dnMake(who, id, {x,z,yaw}, t, {over})` = a person doing the approved dance at the right count; `dnCrowd`, `dnRows` = many; `stMake`, `lookOn` = people who stand; `dayLight`, `dayLit`, `sunAt`, `withSun`, `moonLight`. Example of a complete shot: `src/aa_s2.js`.
- Space: cm, y up, z to the viewer; `cam = { x, y, z, f, hy }`, a point is at screen `540 + (X - cam.x) * s`, `cam.hy - (Y - cam.y) * s`, s = f / (cam.z - Z). `camPr(cam)(x, y, z)` -> [sx, sy, s, depth].
- `aa_town.js`: the square (`tnBack`, `tnProps`, `tnAir`...), helpers for walls, roofs, timber, windows (`tnMas`, `tnRoof`, `tnBeam`, `tnGoth`, `tnHouse`). `mkPic(w, h, scale, x => {...})` paints a cached picture.
- `aaScene(ctx, cam, t, figures, o)`: shadows, props, people in depth order, light (`lit`), haze; `o.extra: [{ z, draw(ctx) }]` puts your own things between the people; `o.props: false` without the market.
- People: `AF[id]` (aa_people.js: about 60 townspeople; `lies`, `bruno`, `till`, `agnes`, `ilse` are the leads), faces `fcAct(mood, t, seed, { eyes, blinks })`, moods in aa_cast2.js / jf_act.js; hands `gs_hand3.js` poses; `skTurn`, `skLook`, `skHand` (aa_move.js) bend a skeleton, turn the head, place a hand. A close face: `mvSee(F, cam)` switches the fine face on; tears `F.faceOver = hrTears(t, [...])`.
- Captions are all in `src/aa_text.js` (centre y 1452, two lines need about y 1370-1530). Do not draw text except where the scene itself is text (map names). Keep faces and the point of the picture above y 1330 and below y 170. If a caption's time or place does not fit your picture, tell me, do not change the file.

## Tools (from film/)
`source /tmp/claude-0/s/454345858682/scratchpad/env.sh`, then `bash tools/see.sh s7 OUT.jpg "30.1,31.5,33" 480 3` = labelled sheet of a part (at most 4 browsers on this machine, the script waits for a place); `FULL=1 CROP="x,y,w,h" bash tools/see.sh s7 OUT.png "31.5"` = a piece at full size; `node tools/audit.js` / `globals.js` find name clashes. Movement: `node tools/render.js FROM TO OUT.mp4 "$PWD/film.html"` renders frames FROM..TO (60 per second); look at every 2nd or 3rd frame as a strip.
Never more than one render and one browser of yours at a time. Put pictures into your own folder in the scratchpad.

## House rules of the picture
Premium illustrated 2D: ink outline of varying width in warm near-black (never pure black), three flat tones with brushed edges, painted texture, rim light, controlled glow. Never 3D-looking shading, never plain gradients as a shape, never icons, never empty flat areas, no geometric primitives. Something meaningful moves at every moment, with anticipation, hit, follow-through; nothing moves at constant speed or slides; no camera shake, zoom or particles as a substitute for movement. Restraint: no gore, no wounds. No voices, no text from others.
Speed: a frame of your part should cost at most about 4 s on this machine (better 2): cache still things in pictures.
