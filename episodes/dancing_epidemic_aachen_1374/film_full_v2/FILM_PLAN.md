# AACHEN 1374, full film V2: the revision

Order: `../BRIEF_FULL_FILM_V2.md` (binding, read the priorities and your scenes). V1 lies untouched in `../film_full/` and `../AACHEN_FULL_V1_1080P60.mp4`: **never write there**. V2 is built in `film_full_v2/film/` (a copy of V1's code). Engine, clock, space, tools, house rules: `FILM_PLAN_V1.md` (still valid; paths now start with `film_full_v2/`).

**Fixed:** music, narrator, story, beats of all cuts, captions (text, time, place), character designs, the dance, anatomical drawings, 2D illustration. Nothing 3D, nothing plastic, no filters or shaking as a substitute for drawing.

## Who does what
| Part | Beats | V2 | Files |
|---|---|---|---|
| light of the town, sky, stones, crowd, faces (shared) | all outdoor | new look at object level | aa_town, aa_mood, aa_full, aa_kit, dt_body, aa_head, kp_face, aa_hero: main only |
| s1, s2, s3, s11 | 0-29, 125-134 | main | aa_s1, aa_s2, aa_s3, aa_s11 |
| s4, in, br | 29-43, 58.5-61, 117-125 | anatomy | an_*, at_*, ht_set, data/ |
| s5, s6 | 43-56, 56-58.5, 61-67 | the fall, the belly, the cloth | aa_s5, aa_s6 (own new files f5_*) |
| s7, s10 | 67-85, 112-117 | the sea, THE RETURN TO REALITY rebuilt, the flood | sb_*, fl_* |
| s8, s9 | 85-112 | priests, church (gently), map, Cologne | ch_*, mp_* |

## The new light (being built by main in the shared files while you work)
Names and calls stay as they are, the look behind them changes: `tnBack`, `tnProps`, `aaScene`, `dayBack(ctx, h)`, `dayLit(h)`, `closeLit(h)`, `dayLight(ctx, h, k)`, `sunAt(h)`, `softSquare`. h = the hour: 0 muted overcast midday .. 1 late afternoon with restrained amber under storm clouds. So a scene that uses them gets the new sky (layered grey storm clouds, light breaking through), darker weathered houses, haze between depths, dark damp irregular stones with real shadows, a muted crowd and shaded faces without any change of its own.
Therefore: do not tune brightness or colour of the square now, do not add own orange, glow or dark overlays. Work on movement, bodies, hands, water, crowds, composition. I tell you when the light is in; then look at all your shots again and set only what is yours (rims, own props).
Target: dark medieval historical illustration, muted natural colours, rich painted shadows with cool blue-grey, restrained warm light, faces and hands readable on a phone, blacks not crushed (nothing large under about 14/255), skin natural.
Palette by scene: hook muted daylight, cool shadows; dance more and more oppressive; exhaustion restrained amber, deeper shadows; medical dark burgundy; vision deep crimson and near-black silhouettes; church violet, candles, glass; flood cold grey-blue; ending moon blue with a little lantern light.

## Rules of work
Own files only (new files with your prefix, entered in the `f` list of your line in `film/scripts.js`; touch no other line). No commits, no pushes. One browser of yours at a time (`tools/see.sh` waits for a free place), commands under about 100 s, long ones in the background. Pictures into your own scratch folder. Compare V1 and V2 side by side (V1 film: `../AACHEN_FULL_V1_1080P60.mp4`), look at every hand, elbow, knee, foot at full size, and at strips of every 2nd or 3rd frame at real speed. Frame cost at most about 3 s.
