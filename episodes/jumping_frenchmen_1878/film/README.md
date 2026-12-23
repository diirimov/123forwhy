# THE JUMPING FRENCHMEN OF MAINE (1878): film

Status: **opening preview 0:00-0:15 only.** 15-60 s waits for approval.

- `film.html` + `src/`: a deterministic canvas film (`window.renderFrame(t)`), 1080x1920 at 60 fps. Every frame is a pure function of `t`.
- Render: `bash tools/render_segments.sh film.html 900 OUT 15`, then `bash tools/finish.sh PARENT OUT` (concat, 601 to 709 colour, encode, `assets/voice/PREVIEW_MIX.wav`).
- Sound: `python3 tools/narration.py assets/voice/narration_raw_24k.wav && python3 tools/film_mix.py` (word times go to `src/jf_narr.js`, effects to `sfx/SFX_EVENTS.md`).
- Look at single frames: `tools/strip.sh OUT.png COLS WIDTH t1 t2 ...`. Test pages: `lab/heads.html`, `body.html`, `cast.html`, `camp.html`, `hands.html`.

## Files
| File | What |
|---|---|
| `core, stage, k2_base, bd5_hands, gs_hand3, gz_face, gz_lock` | the house engine (Tetanus / Kuru / Jake Leg / Gelastic Seizures / 47 Ronin line). Changed here: a nose can be crooked, a laugh can hide the lower teeth, softer caption band |
| `jf_base` | the clock (136 BPM), ink, light on finished figures, breath, perspective camera, pose blending (from 47 Ronin) |
| `jf_head` | nine men, hair, beards that swing late, a felt hat in three dimensions |
| `jf_body` | a 3-D skeleton in centimetres with a spine that hunches, shoulders that rise, feet that leave the ground; plaid lying on the body in space |
| `jf_camp` | the camp: painted once, placed in centimetres, seen through each shot's own camera |
| `jf_act` | easing, hands, flying things, dust, walk |
| `jf_s1 ... jf_s4` | the shots; `jf_cut` the cut; `jf_title`, `jf_caps`, `jf_narr` |

## Cut (beat = 0.44118 s)
| Time | Beat | Shot | Music |
|---|---|---|---|
| 0.000 | 0 | axe splits the billet; JUMP! (vowel 0.105); contraction 0.15-0.33; take-off 0.441; landing 0.882; the hat lands 1.324 | kick, beat 2, beat 3, beat 4 |
| 1.765 | 4 | his face: where did that come from | narrator |
| 3.088 | 7 | CLAP! hands meet 3.313, he looks at them; CLAP! 4.632, hands meet 4.853 and 5.078 | the band's jerk; knock, knock |
| 5.294 | 12 | the ones who laugh (and one who does not) | |
| 6.176 | 14 | he pulls himself together; JUMP! from behind 6.618; landing 7.059 | the beat in the air; the drop |
| 7.500 | 17 | terror | |
| 8.824 | 20 | the old man at the fire; HEY! 10.147; two jerks 10.372 and 10.478; down 10.588 | double stab |
| 11.029 | 25 | the camera climbs over the camp; title 11.471-12.353; JUMP! 13.677, two men and the title itself jump; landing 14.118 | the drop |

## The startle, as animated
Eyelids and neck first (about 40-60 ms after the vowel), shoulders (80), trunk folds (100), arms draw in (110), knees give (130), then the legs fire.
In the air: a parabola, knees drawn up, fingers spread, hair, beard, braces and hat late. Landing: ball of the foot, heel, knees, hips, trunk, head, then a recoil.
No two jumps share a pose: 1 upright and open; 2 twisted toward the voice, one knee up, down on one hand; 3 (the old man) two convulsions in one flight; 4 with two pails of water.

## Sound
- Bed: the approved full soundtrack (`../music/full/`), its shouts 2.8 dB forward, ducked 6 dB **only** under the narrator (0.42-2.88 s).
- Narrator (one line, the hook, nothing else in the film): the channel's Kokoro voice, a pause of 0.24 s cut to 0.09 s, word times in `src/jf_narr.js`.
- Effects: every one belongs to a frame (`sfx/SFX_EVENTS.md`) and stays at least 8 dB under the music in any 0.4 s window.
- Laughter: excerpts of the three laugh recordings supplied by the user for KURU (`assets/sfx/`), a different excerpt each time, never repeated.
- To replace a shout with an ElevenLabs take: `../music/full/cues/*.json` lists the word, the moment of the vowel and the direction; mix onto `..._INSTRUMENTAL.wav`.

## People (all invented)
Etienne, 32, the man it happens to; Anselme, 62, grey moustache; Joseph, 19, clean-shaven, laughs because the others do; Rourke, 41, big, found out what a
shout can do; Moise and Noel (crosscut saw; Noel never laughs), Pike, Tom (gets an ordinary small start), Lucien.

## Checks on the delivered 15 s
1080x1920, 60 fps, 900 frames, 15.000 s, no two neighbouring frames alike, no black; H.264 High 25 Mbit/s, BT.709, AAC 48 kHz; -13.2 LUFS, peak -1.3 dBFS.
Encoded frames against fresh renders 34.8-37.3 dB (film grain), no colour shift. Landings, claps and falling things: sound within 2 ms of the animation's event.
A standing foot never moves more than 0.8 cm between two frames. `qc/`: contact sheet, comparison with KURU, TETANUS and JAKE LEG.
