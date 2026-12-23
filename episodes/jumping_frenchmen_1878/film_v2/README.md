# THE JUMPING FRENCHMEN OF MAINE (1878): opening preview V2 (0:00-0:15)

Status: **waiting for approval.** 0:15-1:00 is not rendered. V1 is kept unchanged in `../film/` and `../JUMPING_FRENCHMEN_OPENING_PREVIEW_15S_1080P60.mp4`.
Brief: `../BRIEF_PREVIEW_V2.md`. The sound is V1's own AAC stream, copied packet by packet (`tools/finish.sh` prints both checksums).

## What changed, and where
| Your point | What was done | File |
|---|---|---|
| Wooden, geometric bodies | Limbs are one soft shape with muscle profile (V1: a hull round three circles); a shoulder girdle that lifts (V1: a ball beside a box); set-in sleeve seam; plaid woven along the bend; folds with a cause; trousers, socks, neck | `jf_flesh.js`, `jf_body.js` |
| Hands | Metacarpals, thumb muscle, webbing, knuckles, tendons that show under strain; fingers grow out of the hand; the wrist turns into it | `gs_hand3.js` |
| Beard like an attached texture | Stubble, short hair, then beard; follows its growth; narrows to the chin; moves with the jaw; all hair is now strands | `jf_head.js` |
| Faces | Each lid, brow and mouth corner on its own, sideways jaw, swallow, trembling lower lids and lips | `gz_face.js` |
| Celebratory jump | Real gravity: 0.44 s in the air = 24 cm (V1: 43). Right arm lets go, the left still drags the haft; crooked trunk; one foot, then the other; a hand saves him on the block | `jf_s1.js` |
| First close-up | Eyes lead, the head follows 0.1 s later; uneven brows, jaw, swallow at 2.45, breath kept off the face; nothing relaxes | `jf_s2.js` |
| Clapping | Three cameras on one performance: the hands snap (right first), he stares; he holds them apart, elbows out, jaw set, and looks at the man; close-up of the hands losing; CLAP; they do it once more; his face, held for half a second | `jf_s2.js` |
| Laughing workers | One is truly amused, one laughs because the other does, one stops smiling at 5.7. Own rates, own timing | `jf_s2.js` |
| Second jump | He sees the chest fill, grips his own wrist, shuts his eyes; thrown sideways, 15 cm; hand on the knee; two steps he did not choose | `jf_s3.js` |
| Coffee cup | No jump: shoulders, fingers open, the back twists away, one knee goes down. Cup in free fall; coffee leaves it with the cup's velocity and tears into drops | `jf_s3.js`, `liquid()` in `jf_act.js` |
| Title | Men at eight depths, one passes the lens, saw, fire, firewood, pails with weight. One jumps, one recoils off his seat, one drops his load; the others only look. The letters move about 6 px (V1: up to 80) | `jf_s4.js`, `jf_title.js` |

## Cut (beat = 0.44118 s)
0.000 jump · 1.765 face · 3.088 clap, waist up · 4.412 hands · 4.963 his face · 5.625 the three men · 6.287 second jump · 7.500 fear · 8.824 the old man · 11.029 the camp and the title.

## Tools
`tools/render_segments.sh film.html 900 OUT 15`, then `tools/finish.sh OUT`. `tools/checks.js` measures feet, contacts and landings. `lab/*.html`: heads, bodies, hands. Fonts are read from `../film/assets/fonts`.

## Checks on the delivered file
900 frames, 60 fps, 15.000 s, no two neighbouring frames alike, no black; H.264 High 25 Mbit/s, BT.709. Audio packets MD5 `5ff232da07c7439277279b1f70b6e2e5` in V1 and in V2.
`tools/checks.js`: planted feet move 0.6 cm or less from frame to frame; palms close on the three claps to the millisecond; hat, cup and pails land on their sounds within 1 ms.
Not verified by me: how it feels at full speed with sound; I look at frames and measure.
