# THE BEDROOM OF LUCIUS (`src/bd_set.js`, loads by itself in 17.60-27.40, 30.40-32.69, 37.02-52.99 s)
Picture of every mood, camera side and position: `SP/bd/room.jpg`. Working examples: `lab/bd_cases.js` (page `lab/bd_room.html`, frame n = case n). Never edit `bd_set.js`; tell me what you miss.

## 1. Room and views
Room centimetres: **X** -210 door wall .. 210 window wall, **Y** 0 floor .. 270 ceiling, **Z** -190 wall behind the head of the bed .. 190 foot wall.
The engine's camera always looks along -z, so a **view** turns the room in front of it. Camera numbers and figures are in VIEW coordinates:

| view | you stand | view x = | view z = (toward camera) | you see | light on people |
|---|---|---|---|---|---|
| `foot` | at the foot of the bed | X | Z | head wall: shrine, shelves; door wall left, window wall right | window right, brazier and lamp left |
| `win` | at the window | -Z | X | door with curtain (left), clothes on pegs; head of the bed is RIGHT | window from behind the camera, a little left; lamp right |
| `door` | at the door | Z | -X | the window; head of the bed is LEFT | window behind the bed, right; lamp left front |
| `head` | behind the head of the bed | -X | -Z | foot wall: cupboard, loom, jars; the head board stands in front | window left |
| `top` | over the bed, looking down | X | Y (height) ; view y = -Z | floor, rug, bed; his head at the top of the picture | window right, brazier left |

`bdP(view, [X,Y,Z])` room point -> view point (give this to `rmFig`, `toWorld`, `reachTo`). `bdPr(view, cam)` -> function `(X,Y,Z)` or `([X,Y,Z])` -> screen `[sx, sy, pxPerCm, depth]`. `bdInv[view](q)` view -> room. `bdF(view, F)` turns a figure placed in ROOM coordinates (yaw 0 looks to the foot wall, PI/2 to the window, -PI/2 to the door, PI to the head wall) into view coordinates.
Cameras: `bdCam(view, {x,y,z,f,hy,r})` sensible start values (also `'low'`: floor camera for view foot). Low from the floor = any view with y 20-40 and hy 1150-1300. `bdTop({X, Z, s, sx, sy, h, r})` camera over the bed: room point (X, Z) stands at screen (sx, sy), s = px per cm at the height of the bed (7 = whole width of the bed 700 px; 12-20 close), h height (330). Pan, zoom, roll freely; the wall behind the camera is not drawn.

**Where things are (room cm; object `BD`)**: bed X -50..50, Z -180 (head) .. 22 (foot), mattress top Y 56, rail Y 30-41, head board to Y 104-111 at Z -181. Window in the wall X 210: Z -100..-4, Y 102..214. Door in the wall X -210: Z 42..142, height 206. Brazier [-134, 0, -34] (coals Y 47). Lamp stand [-92, 0, -160] (flame Y 133). Wicker chair [-104, 0, -88]. Stool [92, 0, -40] (seat 45). Table [92, 0, -146] (top 62; jug, cup, cloths on it). Chest X 168..208, Z -104..0, H 46. Shrine [-142, 128, -186]. Shelves X 88..186, Y 118 and 152. Clothes pegs on the door wall Z -134..-6, Y 172. Rug X 58..148, Z -112..34.

## 2. The room
`bdRoom(ctx, cam, t, mood, o)` everything behind the people (about 150 ms; the first frame of a mood +400 ms). Then your people. Then `bdFront(ctx, cam, t, mood, o)` = furniture between the bed and the camera (foot: nothing, win: stool, chest, table; door: chair, brazier, stand).
Moods: `night` moon through the louvres cold from the window, brazier and lamp warm from the door side | `lamp` deep night, one lamp | `dawn` first blue light, lamp nearly out | `grey` dull day | `day` | `morning` hard sun through closed louvres, wandering stripes, dust | `sun` window open, clear and warm.
o: `view` ('foot') | `open` shutters 0..1 (animate it: the stripes and the patch of sun follow) | `curtain` 0..1 drawn aside, `sway` cm it swings, `land` 0..1 lamplight on the landing behind it | `hide: ['chair','stool','table','brazier','stand','chest']` | `fl: {stand, brazier, shrine, table}` flames 0..1 | `sunZ`, `sunY` turn the beam (small: +-0.2; sunZ negative = toward the head) | `shaft` 0..1 light in the air | `dust` | `soft: 14` a blurred, cached room for close-ups (FAST; only with a camera that does not change: then move the picture with ctx.translate/scale).
`bdThing(ctx, view, cam, t, mood, 'stool', {at: [X, 0, Z]})` + `bdFlames(ctx, view, cam, t, mood, 'brazier')` one single piece, anywhere (hide it in the room).

## 3. Light on people
Always `bdPeople(ctx, cam, t, mood, c => { ...draw bed and figures on c... }, { view, open, light: { at: roomPoint, x, y, k }, beam: 0..1, h: 66 })` = litLayer with the lamps and window of that mood at their true directions, plus the stripes or the patch of sun lying over people and bed (h = height in cm at which they fall; beam 0 = none; use a new `id: 1, 2` for a second call in one frame). `light.x, light.y`: where the main head is on the screen, `light.at`: its room point (`q.head`); `light.warm: [[x, y, r, colour, a]]` more light, `light.mul` other shade colour, `light.k` strength, `light.rk` rims. Raw options: `bdLight(mood, t, {view, at, x, y, k, blur, a})` for your own litLayer.
`F.Lt = bdLt(mood, view)` for every head. `bdL3(mood)` = the direction of light for the bed clothes (option `L3` below).

## 4. The bed and Lucius in it
Three positions. Each returns `{ F, head, back(c), man(c), front(c), all(c) }`; `all` draws bed, him, blanket in the right order. The blanket lies over the body, under the head and under arms with `behind: false`. `F.pose`, `F.face` may be changed before you draw (`lucRash(q.F, k)` goes here!). `F.over`-style extras: o.under(c) after the bed, o.over(c, I) after the blanket.
Common o: `face`, `Lt`, `L3`, `sh` 0..1 shivering (body, blanket), `pose` any PZ fields that go over the rest pose (R, L merge; legs: [{..},{..}] merge), `kn: [cm, cm]` knees under the blanket, `blanket: {...}` or `null`, `legs: 1` draw his legs (needed as soon as the blanket is off them), `F: {...}`, `id` (somebody else).
- `bdLie(cam, t, o)` seen from above, view `top`. arms: `'under' | 'over' | 'belly' | 'wide'`; x, z cm to the side / down; turn. Local figure space as usual: y up = toward the head of the bed, z = up from the mattress. Mattress lies at local z about -6, the blanket's top at about 14-18.
- `bdProp(view, cam, t, o)` propped against the pillows, view `foot`, `win`, `door`. up 0 deep .. 1 upright; arms `'lap' | 'under' | 'grip'`. Hips at Z -118.
- `bdSit(view, cam, t, o)` on the edge, feet on the floor: `win` on the window side (facing you), `door` on the door side (facing you), `foot` three quarters (o.side 1 window, -1 door; keep cam.x on that side, 45 or more). bow 0 upright .. 1 bent double; arms `'edge' | 'belly' | 'knees'`; z of the hips (-84). Draw `q.shadow(ctx)` (feet) BEFORE bdPeople.
Hand targets: `reachTo(q.F, q.F.pose, 0 | 1, bdP(view, [X, Y, Z]))`, elbows with `el`.
**Blanket** (`blanket:` or alone `bdBlanket(c, view, cam, t, o)`): `top` room Z of its upper edge: -142 chin, -118 breast, -90 hips, -45 knees, -20 pushed right down (it crumples by itself, or `bunch` 0..1) | `slant` cm the window side of the edge lies lower | `L`, `R` cm it hangs over the door / window side (26; negative leaves the bed bare there) | `body: {x, z, k, kn, br, sp, bend}` relief | `shiver` cm | `fold: 0` no linen turned over | `seed`. All numbers may run with t: kicked off = top -142 -> -40, slant 0 -> 40, L 26 -> -20; pulled up = back.
Parts: `bdBedBack(c, view, cam, t, {dents: [[X, Z, rx, rz, cm]], pillows: [...], L3})`, `bdPillow`, `bdBedFront(c, view, cam, t)` (near curved end). An empty bed: bdBedBack + bdBlanket + bdBedFront. Somebody else who sits: `F.noKilt = true` and `F.mid = (c, I) => bdLap(c, I, F, t)` lays the skirt over the thighs.

## 5. Things (screen x, y of the contact point, s px per cm, o.a turned)
| function | (x, y) is | contacts, cm |
|---|---|---|
| `bdBasin(c,x,y,s,{part:'back'|'front', e, water})` | middle of its foot | 46 wide, rim at y -17, grips [-25,-13] and [25,-13]. Draw 'back', then hands or face, then 'front' |
| `bdCup(c,x,y,s,{a, water:0})` | its middle, inside the fist | lip [-4.2..4.2, -3.6] |
| `bdJug(c,x,y,s,{f})` | its foot | handle [-9.4, -17], spout [6, -28] |
| `bdCloth(c,x,y,s,t,{w,h,drip,wring})` | its middle | wring 1: a twisted rope, fists at [-w/2, 0] and [w/2, 0] |
| `bdCompress(c, I, {k, dx, dy})` | from `F.front = (c, I) =>` | the wet cloth on a brow, k 0..1 laid down |
| `bdLampH(c,x,y,s,t,{f, fl})` | its ring, between thumb and finger | returns the screen point of the flame; f 1 = spout to the left |
| `bdMirror(c,x,y,s,{a, back, face})` | middle of the handle, in the fist | disc 21 across, its middle at [0, -21]; face(c) paints the reflection, clipped, 1 unit = 1 cm, origin in the disc |
As a prop of a hand: `p.arms[i].prop = bdHold('cup'|'cloth'|'lamp'|'mirror'|'jug', { t, gr: cm from the wrist along the hand (8.2), n: across, a })`, `propTop: 1` to lie over the hand.

## 6. Copy and paste
```js
// night, from above, he shivers under the blanket
const cam = bdTop({ s: 9, Z: -135, sy: 700 }), m = 'night', q = bdLie(cam, t, { sh: 0.7, arms: 'under', face: PF.chill, L3: bdL3(m), Lt: bdLt(m, 'top') });
bdRoom(ctx, cam, t, m, { view: 'top' }); bdPeople(ctx, cam, t, m, c => q.all(c), { view: 'top', light: { at: q.head } });
// morning, from the door: the sun behind him through the shutters
const cam = bdCam('door', { x: -80, z: 300, y: 130, hy: 760, f: 1900 }), m = 'morning', q = bdProp('door', cam, t, { up: 0.5, L3: bdL3(m), Lt: bdLt(m, 'door'), face }); lucRash(q.F, 0.45);
bdRoom(ctx, cam, t, m, { view: 'door', open: 0.2 }); bdPeople(ctx, cam, t, m, c => q.all(c), { view: 'door', open: 0.2, light: { at: q.head } }); bdFront(ctx, cam, t, m, { view: 'door', hide: ['chair'] });
// grey day, from the window: bent over on the edge of the bed, the mother beside him
const cam = bdCam('win', { x: 80, z: 320, y: 110, hy: 860, f: 1800 }), m = 'grey', q = bdSit('win', cam, t, { bow: 0.6, arms: 'belly', L3: bdL3(m), Lt: bdLt(m, 'win'), face });
bdRoom(ctx, cam, t, m, { view: 'win' }); q.shadow(ctx); bdPeople(ctx, cam, t, m, c => { q.all(c); rmFig(c, cam, bdF('win', { id: 'mam', x: 66, y: 0, z: -118, yaw: Math.PI / 2 - 0.5, pose: PZ({}), face: PF.worried, Lt: bdLt(m, 'win') }), t); }, { view: 'win', light: { at: q.head } });
```
Traps: contact shadows drawn INSIDE bdPeople become lit and get a rim: draw them on ctx before it. A sum of several litLayers costs 100 ms each: put bed and people into one call. The top 60 px of a `door` or `win` picture are ceiling beams: raise the camera's `hy` (lower number) if you do not want them.

## 7. Version 2
Moods carry `age` (0..1): the painted walls, garlands, table and chair change with it (`bdWallAged`, `BDITEM.table_`, `chair_`, `pile`). New mood `dusk`. `cast` = shadows of the people on the wall (`bdCast`, `o.cast` in bdPeople). `bdRoom` option `sil` = shapes behind the curtain. `bdSmoke`, `bdDoll`, `bdUsed`.

READY
