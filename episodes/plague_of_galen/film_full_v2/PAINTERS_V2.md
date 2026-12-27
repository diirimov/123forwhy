# Rules for the painters of V2
Read in this order: `../BRIEF_V2.md`, `FILM_PLAN_V2.md`, this page, your shots' code in V1's state (it is in `src/`, yours to change), then only what you need of `ENGINE_GUIDE.md`, `PAINTERS_FULL.md`, `BEDROOM.md` (its numbers are right, its moods are new: night, grey, morning, dusk, lamp, dawn, sun).
Work ONLY in `/home/user/123forwhy/episodes/plague_of_galen/film_full_v2/` and only in the files named in your order. `film/` and `film_full/` are finished versions: never write there. No git. Pictures and scraps go to `/tmp/claude-0/s/522556008073/scratchpad/v2/<your prefix>/`. Other painters work at the same time on a machine with 4 cores: one browser at a time, no long renders. Shared files (`bd_set.js`, `rm_*.js`, `jf_*.js`, `scripts.js`, captions) are mine: need a change there? Copy the function under your prefix, or tell me.

## Bodies have weight: how to build a movement here
1. **Write the forces first, then the poses.** What holds him up in every moment (which foot, which hand, whose arm)? Where is his weight (hips) against that support? If the hips are not over the support he must be falling, and faster every frame.
2. **Hands and feet that touch something are nailed to the world** (`reachTo(F, p, i, worldPoint)`, feet: `toLoc(F, worldPoint)` into `p.fr`/`p.fl` and `p.legs[i].f`), every frame, while the body moves. The limb bends because the body comes nearer. A touching point changes only when the hand or foot is lifted, goes on an arc, and lands.
3. **Order of joints.** A movement starts at the hips or the shoulder and runs outward: hips, chest, neck, head; shoulder, elbow, wrist, fingers. Each a few frames after the one before. Nothing starts or stops together, the two arms never do the same.
4. **Speed.** Falling: slow, then ever faster, stopped by something, sinks a little deeper, settles. Raising oneself: a push that costs effort, a halt, a second push. Use `track` with several keys and easings on hips and spine, not one `smooth` over everything.
5. **Limits of the skeleton**: arm 56 cm, leg 83.5 cm. Reach 0.75 to 0.95 looks natural, over 1.00 the hand comes off. Elbows point back and down, knees forward. The head never turns more than about 0.6 against the chest.
6. **Who holds somebody carries him**: feet apart, own hips lower, own back leaning away from the load; fingers lie round the arm, the back, the cloth: the hand goes behind the held body part in depth, the thumb before it.
7. **A sick man trembles unevenly** (`bdJit`), breathes with the belly and the shoulders, has a heavy head. The chest is seen to rise.
8. Do not hide a fault behind a cut, darkness, blur or shake. The client looks frame by frame.

## Measure it
`node tools/limbs.js T0 T1 yrLuc,pub,mam` renders your stretch and prints for every figure: reach of arms and legs, jumps from frame to frame in cm, sliding feet, arms that flip between front and back. Lines with `!` are faults unless you can explain them (the first frame after a cut; a hand that really hits). Targets: reach at most 1.00, hand at most 11, elbow and knee at most 8, hips at most 5 cm per frame, a standing foot at most 0.4, no layer flips in the middle of a visible arm.
Then look: `node tools/look.js "film.html#T0,T1" OUT.jpg "t1,t2,..." 420 6` with neighbouring frames 0.05 s apart through every movement; full-size stills with `node tools/still.js "film.html#T0,T1" OUT.png t1,t2`. (`export NODE_PATH=$(npm root -g)`.) Look at hands, elbows, necks, what is in front of what.

## Light
The mood gives you lamps at their places. Let the light fall from the side, half of a face may lie in shade, the eye on the dark side keeps its glint. People throw their shadows on the wall (`cast` in bdPeople, on by itself; o.cast 0..1.5 changes it). `bdRoom` options new in V2: `sil: [{ z: 60..130 place along the door, h: height, lean, a }]` shapes of people behind the curtain (with `land: 0.6..1` light behind it). `bdSmoke(ctx, x, y, s, t, k)` smoke of a small flame. Put something dark and out of focus into the foreground where it frames the action (a shoulder, the curtain, a jug), never over the action.
Captions lie at y 1250 to 1540: no faces, no important hands there.

## Economy
The usage limit is shared by everybody: write complete shots early, look at small sheets, about 45 tool calls in all. Finish with a report of at most 15 lines: what each shot does now, the numbers of limbs.js that remain and why, what still bothers you; and a contact sheet `final.jpg` of 12 to 16 frames in your folder.
