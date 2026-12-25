# LEPROSY V2, the final polish pass. Read this first, then `PAINTERS.md` (rules of the house), `ENGINE_GUIDE.md`, your shots in `FILM_PLAN.md` / `FILM_PLAN_FULL.md`

The client saw all of V1 and approved it: sets, characters, light, colours, song, structure. **This is a refinement, not a rebuild.** Keep every set, composition, palette and cut that is not named in your task. Nothing may become simpler. No new style, no 3D look, no text of your own. Everything the client praised must still be recognisable, frame beside frame.

**Folder:** `/home/user/123forwhy/episodes/leprosy_medieval_curse/film_v2` (a copy of V1; V1 itself is kept elsewhere). **V1 film to compare with:** `/tmp/claude-0/s/264445069568/scratchpad/lep/v1.mp4`. **Your pictures:** `/tmp/claude-0/s/264445069568/scratchpad/v2/<prefix>/`.
**You own only** `src/<prefix>_set.js`, `src/<prefix>_shots.js` and `lab/<prefix>_*.html` of the prefixes named in your task. Never edit shared files (`core stage k2_base bd5_hands gz_* gs_* jf_* ds_* lp_* sc_* scripts.js film.html`) or another painter's files: if a shared function is wrong for you, copy it into your file under your prefix. Never use git. Every global starts with your prefix.

## Look at your work
- `cd film_v2; export NODE_PATH=$(npm root -g)`; `node tools/look2.js OUT.jpg "12.0,12.1,12.2" 300 6` renders the real film (captions, grade) and loads only the sets needed. Full-size detail: cell width 1080 and one or two times, then crop with ffmpeg.
- V1 frames: `ffmpeg -v error -y -ss T -i v1.mp4 -frames:v 1 x.jpg`.
- Work in motion strips: 8 to 12 frames 0.05 to 0.1 s apart for every action, at least 300 px wide each, and full-size crops of every hand contact and every face that acts. A still that looks good proves nothing about movement.
- The machine has 4 cores and 15 GB shared by eight people: **one browser at a time each, every command under a minute, no videos, never leave a process running.** Per frame under 1200 ms.

## What makes movement right for this client
Eyes lead, the head follows about 0.1 s later, then the chest and hands. Anticipation, overshoot, settle. Nobody starts at the same moment as somebody else. A planted foot does not move one pixel over the ground. A hand that holds, touches or lifts a thing really touches it: fingers wrap, the thing moves with the hand, a contact shadow lies between them. Wrists bend in arcs, never like hinges. Weight: a body goes down before it rises, a dropped thing speeds up, hits, bounces small, lies still. Nothing pops in, nothing freezes, nothing fades in like a ghost. Restraint: no gore, no comic faces. Feelings are quiet and real.
Known trap: the body rig decides by depth whether a forearm or its sleeve is on top and can switch in one frame: check slow arm movements frame by frame (`tools/armflips.js` shows how).

## Fixed times (134 BPM, beat 0.44776 s, `bt(n)`)
The song, the opening line and all cuts before 51.94 s stay exactly where they are. **New from 51.94 s on** (1.79 s are taken out of the bacteria and given to the ending):

| Time | beat | Picture |
|---|---|---|
| 50.149-51.940 | 112-116 | the round window turns into the world under the skin (as V1) |
| 51.940-52.836 | 116-118 | the world of the bacteria, gliding |
| 52.836-53.731 | 118-120 | one rod, dividing; the light reaches it; at most 0.20 s of near-white before the cut |
| 53.731-54.627 | 120-122 | **G major.** Remi binds Jehan's hand by candle light (V1 shot 36, first half) |
| 54.627-55.522 | 122-124 | **match cut: the modern examination.** The caption "Today, leprosy is curable." appears on exactly this frame |
| 55.522-56.866 | 124-127 | highest note: the sunny yard, he goes down on one knee, his daughter runs |
| 56.866-60.000 | 127-134 | nearer: she arrives, the embrace closes on **57.313** (bar line), breathes; her hand reaches his cheek on **59.104** (last chord); it goes on moving to the last frame |

Captions from 50 s: "It was never a curse." 50.36, "It was a bacterial infection." 51.94, both out by 54.15; "Today, leprosy is curable." from 54.627. The caption band y 1290-1490 stays free of hands and faces.

## The bacilli
One drawing for all scenes: `src/lp_rods.js` (`lpColony`, `lpRodLine`, `lpRod`, `lpColonyDraw`, colours `LPR_COL`), example `lab/rods.html`. It replaces the old stacks of equal parallel rods, which looked like springs. Call it, do not change it.

## Your answer (under 300 words)
What you changed, what you checked and how, ms per frame, what is still not good enough, and the strips the director should look at (absolute paths).
