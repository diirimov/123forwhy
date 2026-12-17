# WHAT ADHD FEELS LIKE — opening preview V2 (15 s)

`ADHD_V2_OPENING_PREVIEW_15S_1080P60.mp4` — 1080x1920, 60 fps, 900 frames, H.264 High + AAC 320k.
Contact sheet: `ADHD_V2_OPENING_PREVIEW_CONTACT_SHEET.jpg`. Motion strips (consecutive frames): `qc/`.

V2 is a quality pass over the V1 preview in `../film/` (left untouched). Not rebuilt: the story, the shot order,
the title design, the eye transition, the music and the narration.

## Locked / unchanged

- Audio is the V1 mix, byte for byte (`assets/ADHD_OPENING_PREVIEW_MIX_15S.wav`): approved soundtrack + narrator.
- Title design, caption style and timings ("This is what ADHD can feel like." 0.04–3.0 s, "One thought leads to
  another." 9.6–12.0 s).
- The push into the eye (12.0 s) and the planet that leaves the pupil.
- Every cut still lands on the same musical event as in V1, except one: the phone POV is shorter
  (6.62–7.25 s instead of 6.62–7.50 s) so the reaction shot has room for a real take on 7.5 s.

## What changed, by section

**Global**
- `adBody` (src/ad_boy.js): the whole figure now moves like a spine — lean, weight shift, squash and stretch — and
  hands/props are drawn inside that motion, so nothing moves as an isolated part. Springs and decaying wobbles
  (`adSpring`, `adWobble`) give settles and overshoots between poses.
- New hands (src/ad_hand.js): `adGrip` (a fist round a handle: knuckles, creases, thumb with nail, squeeze) and
  `adHandOpen` (articulated open hand, per-finger curl / spread / press, dorsal and palm views).
- Face: softer foreshortening of the far eye under head turn, slightly larger iris, more boyish jaw/lips. The eyes
  lead and the head carries part of every look, so the irises no longer travel to their limits (the cause of the
  "cross-eyed" frames).
- Light that lands only on the character (window side, shadow side, phone / laptop / thought colours), contact and
  cast shadows (his shadow on the wall, the fist's shadow on his chest, hand over trackpad, phone on counter).

**0–4 s, opening** — the thoughts are no longer a ring of cards. Each lives at a depth: they are born behind his head,
are drawn behind or in front of him, scale and defocus with depth, light him and throw soft shadows on him. The planet
swings round the back of his head and comes out on the other side; the paper plane cuts across under his chin and he
pulls back and blinks; the rocket launches; the photo tumbles; the notebook turns its own pages while a line is
written; the ribbon of music slides across his chest. Acting: brows knit and lift as the load builds, shoulders
creep up, asymmetric blinks, the body follows the head, then it all lets go into a lopsided smile.

**4–6.6 s, bathroom** — rebuilt. Two strokes a beat: long strokes on the molars with the head of the brush inside
his cheek (the cheek bulges and moves with it), a regrip, short quick strokes on the front teeth. The wrist rocks,
the elbow and shoulder work against the stroke, the head is pushed slightly late. Lather with a drip. The phone
lights on 5.29: one more half stroke, the eyes go first, brows, then the head; the brush comes out; his left hand
comes over the counter and takes the phone. Rack focus from him to the phone, cool screen light on him.

**6.6–8.8 s, phone** — reaction shot with a real take: reads the second message, sinks (anticipation), springs up
with wide eyes, raised brows and a dropped jaw, a blob of foam shaken loose; settles into worry; the notebook thought
pops and his eyes dart to it before the head; winds up left; bolts right. The brush stays in his right fist and the
phone in his left hand (seen from behind, fingers wrapped round it) the whole time, both attached to the body.

**8.8–12 s, bedroom** — the overhead composition is kept. The left hand is the new articulated hand: it types four
keys, slides to the trackpad, clicks, two-finger scrolls on the zoom steps, with a contact shadow. The reverse shot
now shows his actual bedroom behind him (bed, shelf, globe, poster, door ajar, fairy lights, glow stars) with only a
light defocus, his shadow thrown on the wall by the screen, and bands of laptop light travelling up his face.
Toothbrush beat: the hand comes up by itself and starts brushing again while he stares at the screen; he freezes,
his eyes slide to it, double blink, he pulls it out and holds it up, shrugs, lets it sink, back to the screen.

**12–15 s, inside his mind** — after the (unchanged) eye transition the camera now flies forward through the space.
Worlds come out of the distance, pass him, swell into the out-of-focus foreground and leave the frame:
a classroom (the teacher writes an equation on the board stroke by stroke, a kid waves a hand, a paper plane flies),
a childhood hill (three kids and a dog running, a kite, a tyre swing, chimney smoke), a city at night (two lanes of
traffic with headlights, a monorail, windows switching, searchlights, a neon sign), two people talking under a lamp
(taking turns, bubbles), a planetary system turning round the planet from his eye, and the notebook with the
unfinished homework growing ahead of him the whole time. Loose pages, sparks and notes stream past the lens.
Theo travels with the camera: looks at the classroom, turns and reaches for the kite, the reach falters when the city
roars past on the other side, glances at the voices, and ends looking up at the notebook.

## QC (this render)

See the numbers printed by `tools/qc.sh` in the delivery message / commit. Motion was inspected on strips of
consecutive frames per section (`qc/strip_*.jpg`), not only on stills.

## Honest limits

- I cannot hear the audio or watch the file at speed; timing is verified against the beat map and frame strips.
- It is still a 2D rig: head turns are limited, and the brush in the mouth is a clip at the corner of the lips,
  not a modelled mouth interior.
- The toothbrush beat in the bedroom lasts ~1.3 s; it reads on the strips, but it is quick.
- Small people in the mind worlds are simple figures by design (they pass in under a second each).

## Rebuild

```bash
bash tools/render_segments.sh film.html 900 OUT 8
```

then mux `OUT/list.txt` with `assets/ADHD_OPENING_PREVIEW_MIX_15S.wav` (command at the end of `tools/render_segments.sh`).
