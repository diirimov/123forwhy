# WHAT ADHD FEELS LIKE — opening preview (first 15 s)

`ADHD_OPENING_PREVIEW_15S_1080P60.mp4` — 1080x1920, 60 fps, 15.000 s (900 frames), H.264 High + AAC 320k.
`ADHD_OPENING_PREVIEW_CONTACT_SHEET.jpg` — strongest frames from every shot.

Only the first 15 seconds exist. The rest of the episode waits for approval of the visual direction.

## Shots (cut on the locked soundtrack, 136 BPM, bar = 1.765 s)
| time | shot | music it follows | source |
|---|---|---|---|
| 0.000–3.971 | THE HOOK: close-up, eight thoughts are born behind his head, his eyes jump to each and it shows in his pupils; title ADHD | each thought on a pluck (tune X); bell cascade 2.65 sends his eyes round all of them; title letters on the spoken letters | `src/ad_shot_hook.js` |
| 3.971–6.618 | bathroom, brushing; the phone lights up 5.294, brushing dies away | two strokes a beat; buzzes on plucks 5.29–5.96 | `src/ad_shot_bath.js` |
| 6.618–7.500 | his point of view: "math homework is due TODAY!!", second message 7.059 | downbeat 7.059 (the tune reconnects) | same |
| 7.500–8.824 | "oh no", the notebook thought, he bolts with the toothbrush; the thought fills the frame | bell notes 7.94–8.60 | same |
| 8.824–10.588 | match cut: the thought is the notebook on his desk; crane back over his shoulder, laptop opens, he clicks the space picture 9.706 and explores it | 9.706 "Z answers X"; zoom steps on 9.93, 10.04, 10.15, 10.37 | `src/ad_shot_desk.js` |
| 10.588–12.000 | reverse: the planet in his eyes; the toothbrush hand drifts up, he notices it, the screen wins again; caption "One thought leads to another." 9.6–12.0 | 10.588 X+Z in unison | same |
| 12.000–15.000 | through his pupil into the inner world: six island-worlds at different depths | classroom = bass, backyard memory = bells, solar system = chip lead, conversation = plucks, music world = plucks + kicks, morning routine = beats/whistle; widest view and bloom 14.118 | `src/ad_shot_mind.js` |

## Character and props
`src/ad_boy.js` (Theo: skin, face, hair locks, hoodie, light rigs), `src/ad_props.js` (toothbrush, fist, planet,
notebook). The rig (`cs_*.js`, `core.js`, `stage.js`) is forked from the Cotard V3 stack.

## Sound
First 15.000 s of `../music/full/ADHD_BEAUTIFUL_CHAOS_FINAL.wav` (locked) + the narrator (Kokoro `bm_george`, the
established voice): "This is what ADHD can feel like." 0.04–2.6 s. Music is ducked 6.5 dB under the line only
(release 0.45 s, done by 3.15 s); after that it is the approved WAV sample for sample apart from one overall gain
trim of −0.29 dB and a 12 ms fade at the very end of the excerpt. No other narration.

## Rebuild
    bash tools/render_segments.sh film.html 900 OUT 8      # deterministic: a frame is a pure function of t
    ffmpeg -f concat -safe 0 -i OUT/list.txt -i mix15.wav ... (see tools/render_segments.sh)

## Honest limits
Frames were checked as stills and contact sheets; nobody has watched the motion at speed or listened to the mix.
Loudness and peaks were measured, not heard.
