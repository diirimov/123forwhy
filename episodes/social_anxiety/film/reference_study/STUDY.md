# Reference study for SOCIAL ANXIETY (film phase): code bases and the quality bar

Date: 2026-12-20. Read-only study of six delivered films (no branch was switched, nothing was committed on them). The frames come from the delivered MP4s (`git show origin/claude/<branch>:<path>`), cut with `ffmpeg -ss T -i … -frames:v 1`. Note: an `fps=1/2` ffmpeg overview labels its frames about 1 s early. Every time printed on these sheets is an exact `-ss` time.

| Film | Branch : final MP4 | Sheet / full-res frames |
|---|---|---|
| KURU V2 | `elegant-hopper-5ynx8d : kuru/KURU_THE_LAUGHING_DEATH_V2_FINAL_1080P60.mp4` (67.6 s) | `kuru_frames.jpg`, `kuru_best_face.jpg` (27.0), `kuru_best_set.jpg` (25.0) |
| TETANUS V4 | `festive-mendel-i3r3yb : episodes/tetanus_deadly_smile/TETANUS_THE_DEADLY_SMILE_V4_FINAL_1080P60.mp4` | `tetanus_frames.jpg`, `_best_face` (1.0), `_best_set` (23.0) |
| ADHD final V2 | `sweet-galileo-2xqctu : episodes/adhd_what_it_feels_like/film_final_v2/ADHD_V2_FINAL_1080P60.mp4` | `adhd_frames.jpg`, `_best_face` (47.0), `_best_set` (24.3 classroom), `_best_mirror` (5.0), `_best_mind` (13.0) |
| ALZHEIMER'S V3.2 | `quirky-euler-glxyao : episodes/alzheimers_fading_memories/ALZHEIMERS_V3_2_FINAL_1080P60.mp4` | `alzheimers_frames.jpg`, `_best_face` (17.0), `_best_set` (23.0 corridor) |
| PTSD WAR V3 | `busy-gates-dmjk5y : episodes/ptsd_what_it_feels_like/PTSD_V3_FINAL_1080P60.mp4` | `ptsd_frames.jpg`, `_best_face` (53.0), `_best_set` (47.0) |
| COVID V5 (= "V2 FINAL") | `eager-albattani-2xssvb : episodes/covid19_2020/COVID19_THE_YEAR_THE_WORLD_STOPPED_V2_FINAL_1080P60.mp4` | `covid_v5_frames.jpg`, `_best_face` (25.0), `_best_set` (9.0 kitchen), `_best_hoodie` (7.0) |

`probe_cv5_teen_hoodie_zero_new_code.jpg`: what the recommended base draws for a 17-year-old in a hoodie with no new code (a test harness made in scratch, not film code). See the recommendation below.

## Lineage
- **k2 (KURU)**: `face()` is one soft silhouette with a radial skin gradient, then form layers clipped to it, then the features. Every later "premium" face comes from it.
- **tt (TETANUS)**: k2_face renamed `tt*`, with illness channels. It is the base of Hantavirus (`hv*`), The Stroke (`st*`), Alzheimer's (`az*`), PTSD (`pt*/pw*/pv3*`) and COVID (`cv*`).
- **cs (COTARD → ADHD)**: a separate head rig of rings rotated in 3D. It turns to a true 3/4 view, but it has a heavier ink line and flatter fills. Theo (ADHD) is built on it.

## 1. KURU V2 (`kuru/film_v2/`; V3 in `kuru/film_v3/` has the same k2_face)
**(a) Character code** (`src/`):
- `k2_face.js`: `face(ctx,x,y,s,P,ex,Lt,t,o)` draws a head plus bust at reference size (eye line y=0, chin ≈+200, crown ≈−240), scaled by `s`. Parts: `hairCap brow eye nose mouth beard tears bust`. Hands: `hand(ctx,x,y,s,rot,side,S,Lt,{curl,spread,back})`. Acting: `laughEx(t,voice)`, `suppressedEx`, `blinkAt(t,seed)`, `tremor`. Shot usage: `face(ctx,cx,cy,s,P,Object.assign({blink:blinkAt(t,3)},ex),Lt,t,o.fo)`.
- `k2_body.js`: `figure(ctx,x,y,s,P,pose,Lt,t)`, a 3/4 full figure (feet y=0, hips −500, shoulders −820, crown −1010) with `walkPose(t,o) walkDist idlePose drawArm drawLeg skirt bilum`. The head is the same `face()`.
- Cast in `cast.js` (`SKN`, `IRS`). Light rigs `NIGHT/TORCH/CANDLE = {x, warm, rim, k, cool}`, flicker from `lit(L,t,flick)` in `k2_base.js`.

**(b) Face shading** (k2_face.js:76–115):
- head fill `rg(lx*70+fx(30),-40,20,330,[S.light,S.base,S.dark])`;
- clipped radial darks under the cheekbones (`0.35−0.15*ck`) and at the temples (0.25);
- eye sockets `rg(sd*64,-6,6,58, S.dark 0.32)`; cheek apples lift with a smile;
- rim light: `globalCompositeOperation='screen'` strokes on the far edge (`Lt.rimK`);
- ink is the skin's own dark (`col(S.dark,0.6)`, about 2.5 px), never black.

**(c) Environments:** `k2_sets.js` `villageSet(ctx,t,cam,o)`, `hutInterior(ctx,t,cam,o)`, `cuBackdrop`, in world coordinates (x 0..1080 at cam z=1, mid ground y≈1240). Parallax `L(ctx,cam,depth,fn)`, camera `bcam2(keys,tl,t)`, blurred layers drawn once off screen with `soft(ctx,key,k,fn)`. Detail from `k2_village.js` (`roundHouse firePit embersUp pig groundDetail`) and `k2_jungle.js`.

**(d) Post and text:** `main.js` → `post(octx,t,{grade:'rgba(60,40,30,0.14)',grain:0.06,vig:0.85})` from `core.js` (soft-light grade fill, `VIGNETTE` canvas, rotating `GRAIN` tiles). Captions `stage.js` `cap()`/`drawCaption`, Inter 800, `CAP_Y=1390`; text effects `k2_text.js`.

**(e) Verdict:**
- Best painted faces of the six: warm form shade, wet tears, real laugh anatomy, readable on a phone (1.0, 27.0). The hut interiors are lit by a single fire key (15, 25).
- Weak: the full figures are small and doll-like (11, 17); the jungle wides are busy green-on-green; frontal close-ups dominate (CLAUDE.md already calls them overused).

## 2. TETANUS V4 (`episodes/tetanus_deadly_smile/film_v4/`)
**(a) Character code:**
- `tt_face.js` `ttFace(ctx,x,y,s,P,ex,Lt,t,o)` (e.g. `ttFace(ctx,330,800,1.0,E_,exE,LT_HOME,t)`). Parts: `ttHair` (styles `tousled|side|bun|braids|curly|lank`, strand tiles `ttStrandTile`), `ttHairBack ttBrow ttEye ttNose ttMouth ttBeard ttTears`, `ttBust` (clothes), `ttHand`; illness through `ttSkinMod`.
- `tt_expr.js`: `TT_EX` presets, `ttMix`, `ttLockjaw(u,t)`, `ttParoxysm`.
- `tt_body.js`: `ttFigure(ctx,x,y,s,P,pose,Lt,t)`; `figF(ctx,x,y,s,P,poseFn,Lt,t,o)` is the lagged-pose body (it samples a pose *function* in the past per chain); also `ttWalkPose ttIdlePose ttArm ttLeg ttProfileHead ttPatient ttBag`. Driver `tt_main.js`.

**(b) Face shading:** as k2. The cure for a hard light/dark split down the face is a form shade spanning the whole face with scaled alpha. Rim as a screen stroke; warm dark ink.

**(c) Environments:** `tt_sets.js` `ttForge`, `ttKitchen`, `ttSickroom`, `ttStreet(ctx,t,cam,o)`, painted on cached procedural tiles (`ttTex ttBrickTile ttPlankTile ttStoneTile`). Dressing from `tt_world.js` (91 KB): `ttGrime ttSoot ttMotes ttSmoke ttBeam ttShelf ttBarrel ttRack` and more.

**(d) Post:** `renderShotPost` → `post(..,{grade:'rgba(40,60,110,0.2)',grain:0.075,vig:0.85})` plus per-shot
`sh.post`. Captions as KURU.

**(e) Verdict:**
- Strong: candle- and forge-lit interiors full of props (6, 23); the lone doctor by candle under the moon (51).
- Weak: mannequin faces (a long philtrum, a flat mid-face, the same gaze; 9, 25); grey tube forearms (31); stiff figures by the window (49); a sterile, flat modern clinic (57).
- The benchmark value is the *lighting and material*, not the anatomy. COVID V5's modules fixed the anatomy.

## 3. ADHD final V2 (`episodes/adhd_what_it_feels_like/film_final_v2/`, a fork of Cotard V3)
**(a) Character code:**
- `cs_face.js` `csHead(ctx,x,y,s,P,ex,Lt,t,o)`: rings rotated in 3D (true yaw, pitch, roll; convex-hull silhouette). Passes `csSkinPass csOutlineInk csEyes/csEye csBrows csNose csMouth csTears csGlasses`; locks of hair from `csSpine csRibbon csDrawLocks`.
- `cs_body.js`: `csBust(ctx,x,y,s,P,{outfit,twist,breath,shrugL/R})`, `csFig(ctx,x,y,s,P,ex,Lt,t,o)`, `csHandBack`.
- `cs_rig.js`: `csArm(ctx,A)` (two-bone IK from a real shoulder), `csActor(keys) csKeys csBlinkPlan csSaccade csBreathK csPenHand csAlphaGroup`.
- `ad_boy.js` (Theo, 16): hair `adHairBack/adHairFront` from `adLocks` (a cowlick, a three-way fringe); `adHoodieBust` and `adHoodCollar` (oversized teal hoodie, cream drawstrings); `adBody(x,y,s,ex)`, `adLook(ex,gx,gy)`, `adSleeve`.
- `ad_hand.js`: `adGrip` (a fist round a handle, back and front passes), `adHandOpen` (three-phalanx fingers).

**(b) Face shading** (cs_face.js:205–260): base fill → radial key light `csA(S.light,0.75*Lt.k)` → linear far-side form shadow (0 → 0.38 shadow → 0.5 dark) → under-jaw radial, forehead light, eye sockets, rim. The ink is **solid
`#2a1610` at 3.6 px** (`csOutlineInk`). That line and the flatter fills make ADHD read as "illustrated cartoon" next to KURU and COVID.

**(c) Environments** (screen-pixel sets; static parts cached once in `mkCanvas`; blur `csSoft(ctx,key,blur,fn,0.33)`):
- Classroom, `ad_s3_class.js`. Set pieces: `clWall()` (cached), `clRoomBack(ctx,C,t)`, `clBackWall()`, `clRow(ctx,C,t,ri)`, `clDeskFront(ctx,x,y,s,seed)`, `clClassBehind(ctx,t,far)`, `clClock(ctx,x,y,r,hh,mm,sec)`, `clWindowFrame(ctx,t)`, `clOutside()`, `clFloorUnder`. Figures: `clBackKid(ctx,x,y,s,K,t)`, `clTeacher(ctx,C,t)`, `clFrontKid`, `clSneaker(ctx,th)`.
- Bedroom: `ad_shot_desk.js` `adBedroomBack()`, `adBedroomLive(ctx,t,x,y,s)`, `dkRoom()`, `dkLaptop(ctx,t)`; `ad_props.js` `adRoomBokeh`.
- Bathroom where the camera *is* the mirror: `ad_shot_bath.js` `btRoom() btCounter btMist btLight`. Phones: `btPhoneFlat(ctx,x,y,s,lit,t)`, `btPhoneHeld(ctx,t,u)`.
- `cs_fx.js`: `csMirrorFrame(ctx,cx,cy,rx,ry,o)` (an ornate antique oval), `csGlass csFrost csCrack csShardDraw`, `csDrain(ctx,k)` (warm → cold perception grade), `csShafts csDust csBokeh`.
- Mind flight: `ad_s2_mind.js` `m3Cam(t)`, `m3Flight(ctx,t)` and `ad_mind_v2.js` `m2DrawWorld`. Worlds sit at depths and the camera flies through them (`sc = 1/(1−V(t−Tp))`). Thoughts reflected in the pupils: `ad_shot_hook.js` `hkThought`, `hkRefl`.

**(d) Post:** `cs_main.js`: per-shot `csBloom` (0.25), then `post(grade 'rgba(40,50,80,0.16)', grain 0.06, vig 0.75)`, flashes, captions; cross-blends `sh.xin`/`xmode`. One html page per section (`film_s3_class.html` …) so parallel agents each render their own.

**(e) Verdict:**
- Best for modern life and the inner experience: thoughts in depth, a flight through worlds, rack focus, a POV phone, an under-desk insert, a top-down desk (1.2, 13, 29, 33, 49). The user approved it.
- Weak: faces flatter and more "cartoon" than KURU/COVID. The classroom (24.3) is a front-on primary-school picture-book set (a number line 1–12, kids seen from behind), not a 17-year-old's high school. The rig is 2D cut-out ("arm widths do not taper much", per its README).
- **Theo is the same archetype as the new brief** (a teen, a messy brown mop, a hoodie). Reusing his rig would make the new lead look like Theo in blue (the rule: "Do not reuse recognizable faces from previous episodes").

## 4. ALZHEIMER'S V3.2 (`episodes/alzheimers_fading_memories/film/film_v3.html`)
**(a) Stack:** tt faces, plus st arms (The Stroke `st2_body.js` `stFig(ctx,o)`, `st2Arm`, `st2Torso`, three-pass ink arms), plus `st3_hands.js` (dorsal hands round mugs `st3MugWrap`/`st3HandleGrip`, on phones `st3PhoneHand`), plus the az modules: `az_hair.js` `azHairSet/azHairLong/azStrands/azSheen` (strand hair with sheen bands), `az_v3_fig.js` (full figure, `azfLimb`, `azfShoe`), `az_v3_hand3d.js` `azh3Draw`.

**(b) Shading:** the same tt face, with stronger age lines and an ageing channel.

**(c) Environments:**
- **`az_hall.js` `azHallCam(o)` + `azHall(ctx,t,o)`**: a true one-point corridor in centimetres (pinhole, `AZH={hw,ht,eye,f,L}`) with distortions as parameters: `o.stretch` (dolly-zoom: the hall pulls away and more doors appear), `o.roll` (the floor turns about the vanishing point), `o.faces` (the photos fade), `o.lamp`. This is the model for an "anxiety corridor" (V3 version in `az_v3_hall.js`).
- `az_sets.js`: `azRoom azTable azTeacup azBokeh azPhoto`.

**(d) Post:** `azBloom` + `post`; uppercase captions in a different style from the house standard.

**(e) Verdict:** strong warm/cold colour storytelling, the blue corridor (23), the window-silhouette dance (53), the album hands (31). Weak: the most "plastic" faces of the six (shiny, flat mid-tones, a heavy jaw line; 17, 25); adult hands still large.

## 5. PTSD WAR V3 (`episodes/ptsd_what_it_feels_like/film_v3/film.html`)
**(a) Stack:**
- the whole Alzheimer's stack plus `cs_face.js`/`cs_fx.js` (**the proof that cs and tt modules load together**);
- `pt_cast.js` (cast, `ptSheetFig`);
- `pw_cast.js` (soldiers: `pwStrapGeo`/`pwStrap` backpack straps over the chest, `pwSleeve`, `pwForearm`, `pwWristband`);
- `pv3_hands.js` (`pv3HandDraw`, a 3D hand), `pv3_body.js`.

**(b) Shading:** tt faces, plus eye-reflection FX from `pt_lib.js` (`ptEyeCandles`, `ptWithEyeFx(fx,draw)`). The user called the eye transition "excellent".

**(c) Environments:** `pt_room.js`, the birthday room (`ptRoomBack ptTable ptRoomFg`): static parts painted once into private canvases, and `ptRoomLights(cam)` practicals fed to `bd2Light`. `pw_war.js` is the ruined town (189 KB).

**(d) Post:** `azBloom` + `post`; bd2 haze, specks and grade from `bd2_look.js`.

**(e) Verdict:** strong practical-light pools on faces, a busy, believable party room (1, 47), match cuts. Weak: big, flat, smooth faces with puppet jaws (3, 9, 53); the daughter's smile reads as uncanny; stiff bodies.

## 6. COVID V5 (`episodes/covid19_2020/film_v5/covid.html`; hv/cv on the tt base)
**(a) Character code** (`src/`):
- **`cv_face2.js` `cvFace2(ctx,x,y,s,P,ex,Lt,t,o)`**, "built the way KURU V2's face() was": a U-jaw, real lids and lash line, an iris with limbal ring and fibres, two catchlights, a painted nose, a cupid's-bow mouth, child proportions (`P.child`, `bustLift≈46`). It is drawn when `P.v2=true` through the wrapper **`hvFace(ctx,x,y,s,P,ex,Lt,t,{arms:{L,R},out})`** (`hv2_cast.js:172`). Same frame as ttFace (eye line 0, crown −240, chin +200; the head is about 435 units).
- `cv_torso2.js` `cv2Torso`/`cv2Body`/`cv2Socket`: contour torsos and garments `cardigan|pyjama|blazer|shirt|hoodie| tee|top`. The **hoodie** (`P.top='hoodie'`, `P.hoodCol`) has a kangaroo pocket, hood round the neck, drawstrings and `hoodNeck`. The torso turns with `o.bodyYaw`.
- **`cv_body2.js`**: `cvArm2(ctx,sx,sy,wx,wy,s,side,P,Lt,{sleeve:'hoodie',col,elbow,handRot,hand,handFn,ease})` draws a tapered sleeve with elbow folds and a cuff. `cvHand2(ctx,x,y,s,rot,side,S,Lt,{pose|poseA/poseB/k,roll,child,size})` is a 3D hand with poses `relaxed open flat stroke drape cup hold clasp pinch fist point`. Also `cv2Cup`/`cv2CupHold`.
- Arms through the bust: `hvFace(..., {arms:{L:{w:[x,y],elbow:[x,y],noHand:true,hand:{pose,roll}},R:{swing:0.02}}, out})`. `out.L.handArgs`/`out.L.M` let a shot redraw the hand over a prop.
- `cv_fig2.js` `cvFig2(ctx,x,y,s,P,o,Lt,t)`, a full figure with `o.bodyYaw`, `o.weight`, `o.legs{L,R:{th,kn,ab,fa,fd}}`, `o.arms`, `o.hem`, `o.trousers`, `o.shoe`, `o.out`. `cvFig2Socket` gives the arm roots.
- Crowd and extras: `cv_cast.js` `cvPerson(seed,{female,child,age,mask})` (with `bag:'backpack'`, `phone`); `hv2_body.js` `hbFig` (full-body FK extras with a contact solver).
- Acting: `hv3_ex.js` `hxBlink(t,seed,rate)`, `hxTalk`; `hv2_acting.js` breath presets `HB_AIR/HB_GASP/HB_SPENT`; `CVX` expression presets in `cv_cast.js`. Arm helpers in `cv_lib.js` (`hvArm`, `cvArm`, `hvSince/hvPls`).

**(b) Face shading** (cv_face2.js:85–118):
- radial skin fill `[S.light, S.base 0.42, _dk(base,.12) 0.86, S.dark]`;
- a soft, wide shadow side (`lg` 0 → 0.45 clear → `Lt.amb` 0.42; "no hard split");
- temples, and an elliptical edge falloff strongest under the jaw;
- the adult plane under the cheekbone; eye sockets `rg(sd*64+fx(38),-10,8,60,S.dark 0.2)`;
- lit cheek apples plus blush `#e0605a`, freckles (`P.freckles`), forehead and chin sheen;
- rim: `screen` strokes at 30/14/5 px;
- **a fine warm outline** `col(_dk(S.dark,0.3),0.42)` at 2.2 px, never a hard black edge.

**(c) Environments:**
- Metric perspective kit, `cv_city.js`: `cvCam({f,cx,hy,X,Y})`, `cvP(C,X,Y,Z)`, `cvQuad`, `cvWallQ`, `cvFaceQ`, `cvWallText`. Street pieces: `cvStreet cvBuilding cvShopfront cvTree cvLamp cvBusStop cvBench cvSky cvBag`.
- Other sets: `cv_world.js` `cvSchool(ctx,t,o)` (school gate and building); `cv_home.js` `cvKitchen`, `cvTableFG`; `cv_v5.js` `cvHall5(ctx,t,open,o)` (hallway and front door in metres, `CV5_HALL={f:1000,hy:915,eye:1.1,D:1.4}`); `cv_v4_a.js` `cvBedTop/cvBedHead`; `hv2_sets.js` `hvBedroom(ctx,t,cam,P,ex,Lt,o)`, `hvCorridor`.
- Behind close-ups: the real set, lightly defocused.

**(d) Post:** `cv_main.js` → `post(octx,t,{grade:'rgba(40,60,110,0.2)',grain:0.07,vig:0.85,...sh.post})`, `CV_FLASH`,
`cvTitle`; `cap()` captions with `wordTimes` for the narrated line and a highlight colour. Shots are replaced with
`cvReplace(a,b,fn)`, and each runs inside try/finally (`cvDrawShot`).

**(e) Verdict:**
- **Best modern people of the six.** Maya's close-up (25) has KURU-level soft modelling, lit hair and a mug held by a believable dorsal hand. Lily (35) is a real child. The over-the-shoulder embrace (55) works.
- Sets are specific and in metres: kitchen (9), supermarket (13), street (1, 15).
- Weak: background extras still use the V1 ttFace (the café friend in the **hoodie** at 7.0 is plain and mannequin-like); the full figures are less refined than the busts; the yaw range is limited (±0.5, the features slide).

## RECOMMENDATION FOR SOCIAL ANXIETY
**Fork ONE stack: COVID V5 `film_v5` (the hv/cv lineage on the Tetanus/KURU base) for everything character.** Port environment *pieces* and the inner-experience language from ADHD (and the corridor from Alzheimer's) into new `sa_*` files. Do not load the ADHD shot files.

Why: the user named KURU and TETANUS for characters, and cvFace2 is the direct, most refined descendant of KURU's
`face()`. It already has a hoodie garment, tapered sleeves, 3D hands, child and adult proportions, sets in metres and every December anatomy fix. The ADHD/cs rig would give a flatter, inked look and a near-copy of Theo. ADHD stays the reference for *what* to show (thoughts in depth, a flight, POV, rack focus, under-desk and top-down inserts, csDrain) and for set content.

### Files to copy
Verified minimal set: these 27 files load with no page errors. The probe renders pixel-identically on them and on the full COVID page with only its driver (`cv_main.js`) left out. From
`origin/claude/eager-albattani-2xssvb:episodes/covid19_2020/film_v5/src/`, in this **load order**:
`core`, `beat_map` (regenerate it for SA), `motion`, `stage`, `fx`, `k2_base`, `k2_lib`, `k2_face`, `tt_face`,
`tt_expr`, `tt_body`, `tt_sets`, `tt_world`, `hv2_cast`, `hv2_body`, `hv2_acting`, `hv3_ex`, `bd2_look`, `bd5_hands`,
`cv_lib`, `cv_cast`, `cv_face2`, `cv_body2`, `cv_torso2`, `cv_city`, `cv_home`, `cv_fig2` (all `.js`).

Then come the new `sa_*` cast, sets and shots, and an `sa_main.js` adapted from `cv_main.js`:
- `window.ready` loads the fonts with FontFace, then calls `initPost`, sorts `SHOTS` and builds the captions;
- `window.renderFrame(t)` draws the shot into SCENE, then runs `post`, flashes, titles and `drawCaption`.

`hv2_sets.js` and `cv_world.js` (`cvSchool` checked to render) also load cleanly after the 27. Take `cvHall5` from
`cv_v5.js` as copied code only: that file registers COVID shots.

Also copy `tools/` (`still.js contact.js render.js render_segments.sh qc.sh mix_film.py make_beatmap.py subtitle_report.js montage.sh before_after.py`) and `assets/fonts/`.

Page contract: `<canvas id="c" width=1080 height=1920>`, classic `<script>` tags in the order above, `window.ready` (a promise) and `window.renderFrame(t)`.

### Lift from ADHD (`sweet-galileo-2xqctu:episodes/adhd_what_it_feels_like/film_final_v2/src/`)
`cs_face.js`, `cs_body.js`, `cs_rig.js` and `cs_fx.js` load after the 27 with no clashes (tested). Two clashes to avoid:
- **`cs_sets.js` declares `const ST`**, which clashes with `motion.js` `ST` and kills the whole script. Copy `csWindow` etc. out of it instead.
- `cs_main.js` `let OUT` clashes with `cv_main.js`.

Never load `ad_s*`/`ad_shot_*`: they call `shot()` at ADHD times and need the cs rig. Port their *drawing* functions:
- **classroom:** `clWall clBackWall clRoomBack clRow clDeskFront clClock clWindowFrame clOutside clFloorUnder`. Restyle them for a high school, and replace the cs kids with `hvFace`/`cvPerson`/`hbFig` students.
- **bedroom:** `adBedroomBack dkRoom dkLaptop`.
- **bathroom/mirror:** `btRoom btCounter btMist btLight`. The camera-as-mirror staging transfers. `csMirrorFrame` is an antique oval: build a modern framed or wardrobe mirror and reuse `csGlass csFrost csCrack`.
- **phone:** `btPhoneHeld btPhoneFlat`; `st3PhoneHand` (Alzheimer's/PTSD `st3_hands.js`) for a phone at the ear.
- **inner world:** `m3Cam`/`m3Flight` (the projection), `hkThought`/`hkRefl` (thoughts reflected in the eyes).
- **grade:** `csDrain(ctx,k)` (warm → cold).

### Lift from the others
- **School corridor with lockers:** build it with `cvCam`/`cvWallQ`/`cvFaceQ` (metres; lockers about 0.38 × 1.8 m, f = 1000), plus the **distortion parameters of Alzheimer's `azHall`** (`stretch` dolly-zoom, `roll`, `faces` fade) for the pressure.
- Backpack straps across the chest: PTSD `pw_cast.js` `pwStrapGeo`/`pwStrap`. A backpack on extras: `cv_cast.js` (`bag:'backpack'`).
- Eye-reflection transition: PTSD `pt_lib.js` `ptWithEyeFx`/`ptEyeCandles`.
- Cafeteria: no set exists. Build it with the cvCam kit (`cvKitchen` and the supermarket shelving show the method).

### Verified in this container (copies in scratch `refstudy/base_test/`)
```bash
export NODE_PATH=$(npm root -g)                       # global playwright (no npm install needed)
cd base_test/covid_v5
node tools/still.js covid.html out.png 55.0
node tools/contact.js covid.html OUTDIR 7.0 25.0 35.0        # 3 stills, 5.3 s wall
node tools/render.js 420 450 seg.mp4 $(realpath covid.html)  # 30 frames: 1.15 s/frame incl. PNG+x264
bash tools/render_segments.sh covid.html 16 SEGDIR 2         # 2 segments in 15.9 s; concat list.txt = 16 frames
```
- Fresh stills against the MP4 frames: PSNR 37.5 / 36.6 / 38.0 dB at 7, 25 and 35 s (grain plus CRF 19, as expected).
- In-page `renderFrame`: 0.57–1.58 s per frame (the first frame 3.4 s while caches build).
- At 4 cores, a 900-frame 15 s preview takes about 4–5 min. The ADHD page renders at 0.27–0.41 s per frame.

### Probe: what the base gives with zero new code (`probe_cv5_teen_hoodie_zero_new_code.jpg`)
`hvFace` (v2, `top:'hoodie'`, `hair:'tousled'`) and `cvFig2` render cleanly, but the result is a generic mannequin teen. The SA lead needs:
- **new messy-lock hair** in the cv frame (port the *idea* of `adLocks`/`csDrawLocks`, with a new silhouette);
- an identity (jaw, nose, asymmetric brows, eye bags through soft lower-lid shading);
- an **oversized** hoodie (drop shoulders, a longer hem, cuffs bunched over the hands), detailed sneakers and backpack straps.

`cvFig2` also needs an explicit `o.hem` (by default a dark seat lobe sticks out at the hip) and explicit arm and hand poses.

### Rig quirks to respect (COVID/ADHD/Tetanus logs, `acting_and_anatomy.md`)
- **Yaw:** cvFace2/ttFace clamp it to ±0.5 and the features slide (`fx=yaw*k*3`); it is not a true 3D turn. Beyond that, cut to a profile or back-of-head drawing (`ttProfileHead`; the custom backs `cvMayaBack/cvLilyBack` in `cv_v4_e.js`). The irises must never sit at their limits (ADHD "cross-eyed").
- **`lookY` is weak:** use partly closed lids or a head pitch for a downcast look.
- **Hands near the face:** draw the arms before the face, then redraw the forearm and hand through a clip band; never splay fingers by a face; never show the back of a pointing hand to camera near the face.
- **One continuous arm** from the owner's shoulder: use `elbow` overrides when the forearm comes toward the camera; never fold tighter than 90°, and clamp the wrist to about ±75°; hold props through cvArm2 `handFn`; adult hand ≈ the face length; palm on glass 1.2×; no squared cuff corner.
- **Busts for close and medium shots:** full figures look poor above about 500 px tall. Busts run off the frame edge or behind furniture.
- **Sets in metres** with near-plane clipping; props at real size, kept out of the caption band (y 1300–1480). `_dk`/`_lt` return "r,g,b" strings: wrap them in `col()` before passing them to gradients.
- **Translucent figures** (memories, judging faces): composite as one layer (`csAlphaGroup`). Thoughts sit in depth and must occlude and light the character (not "stickers"). Never use a "generic blurred gradient" background.

### The five most important quality lessons
1. **The face is KURU's method:** one silhouette with a radial skin gradient, then soft clipped form layers (shadow side, cheekbone plane, sockets, under-jaw), then a screen-blended rim, then a fine warm outline (never solid black ink). Use cvFace2 as written.
2. **Act in sequences with lag, never posed puppets.** Hips lead, then the chest and head, then the arm and hand, then the cloth (`figF`-style pose functions). Planned blinks, saccades, breath, a performance curve per shot keyed to the music. Never two people in unison.
3. **Hands and arms are the most frequent complaint.** Use one tapered sleeve from a real shoulder, 3D hands at true size, dorsal grips on phones and mugs, and judge hands only on full-resolution frames of the encoded file.
4. **Modern sets are built in metres with a real camera** and real props, and the real set shows (defocused) behind every close-up. One motivated light per shot touches both the face and the set. Grade per act (warm home → natural school → colder anxiety → blue night → balanced).
5. **The inner experience is shown in depth, not as overlays:** ADHD's camera flies through thoughts, eye reflections, rack focus, and a warm → cold `csDrain`. For social anxiety: a stretching corridor (azHall `stretch`/`roll`), faces that turn toward him in staggered order, selective focus.
