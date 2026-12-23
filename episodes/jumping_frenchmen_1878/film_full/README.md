# THE JUMPING FRENCHMEN OF MAINE · the full film (V1)

`JUMPING_FRENCHMEN_FULL_V1_1080P60.mp4` in the episode folder: 60.000 s, 1080 x 1920, 60 fps. Built from the approved opening V2 (`film_v2/`, unchanged); the brief is `BRIEF_FULL_FILM.md`.

## What changed in the drawing (all scenes)
| Part | V2 | Full film |
|---|---|---|
| Limbs, cloth | soft turned light | three flat tones with an edge, a narrow half-tone, pen hatching on the shadow side (`jf_flesh.js` `tubeShade`) |
| Ink | even line | thin on the light side, heavy on the shadow side (`inkTube`) |
| Faces | gradients, gloss on nose, cheek, lip, bald head | one drawn shadow shape down the dark side, matte skin, no gloss (`gz_face.js`) |
| Rim light | wide and glowing | one thin edge |
| Wrists | any angle | bend about 50 degrees at most when seen at full length (`handAng` in `jf_body.js`) |

## The opening, 0-15 s: corrections only, same cuts and timing
Clap: forearms come up from below, wrists nearly straight, hands higher, caption under them. Second jump: arms no longer a pose; he lands on his hands, overbalances one way, then the other. Caption lower.

## Scenes from 0:15
| Time | Scene | File |
|---|---|---|
| 15.00-19.41 | the camp after snow: saw, axe, log carriers, a team of horses; iron falls at 18.97 and a horse starts | `jf_s5.js`, `jf_horse.js` |
| 19.41-28.24 | a man files a saw. HELLO! (21.618) and he says it back (22.500); the second time he shuts his mouth against it, and it comes out (26.029) | `jf_s6.js` |
| 28.24-33.53 | the game: every gesture of the big man is made after him by the old one, on the answers of the music; three faces; he walks away | `jf_s7.js` |
| 33.53-40.15 | the knife. THROW IT! 35.956, fingers open 36.470, blade in the beam 37.059 (first beat of bar 22) | `jf_s8.js`, `jf_room.js` |
| 40.15-46.32 | an invented physician; the man becomes his drawing, the pages turn on the jerks of the music, the drawing becomes a man | `jf_s9.js` |
| 46.32-52.06 | an anatomical plate of a start: lids, neck, shoulders, elbows, fingers. The inside of the skull stays white paper | `jf_s10.js` |
| 52.06-60.00 | dusk, the door, the eyes, the hands, the axe. The blade falls into frame 0 of the film | `jf_s11.js` |

## Sound
The approved soundtrack runs through unchanged, with every shout and laugh. 0.00-14.80 s is the approved mix of the opening, equal sample by sample (checked by the script). New: effects on the frames where things happen (`sfx/SFX_EVENTS_FULL.md`) and one voice, THROW IT!, made from two recordings of the Multilingual Spoken Words Corpus (CC BY 4.0) by the method of the approved shouts. No new narration.

## History
- The knife: G. M. Beard, 1880: a man about to cut his tobacco was struck on the shoulder and ordered to throw the knife; it stuck in a beam opposite. The film shows no injury because none is reported.
- Exaggerated start, repetition of words, imitation, automatic obedience: Beard 1878/1880. The men were teased for amusement in the camps.
- Cause: not established. A 1986 study (Saint-Hilaire and others, Neurology) argued for learned behaviour in the conditions of the camps. The plate shows the order in which a normal start runs through the muscles and makes no claim about a cause.
- The physician, his notebook and all names are invented.

## Tools
`tools/film_mix_full.py` (sound), `tools/throw_it.py` (voice), `tools/render_segments.sh film.html 3600 OUT 60`, `tools/finish_full.sh OUT`, `tools/checks.js` (feet, contacts, landings of the opening). Handwriting: La Belle Aurore (OFL).

## Checks on the delivered file
3600 frames, 60 fps, 60.000 s, H.264 High 12.2 Mbit/s, BT.709, AAC 48 kHz; no two neighbouring frames alike, no black, no single-frame faults (`pops` test on all 60 rendered seconds). Picture 34.5-39.8 dB PSNR against the masters at twelve moments. Sound: -13.2 LUFS, peak -1.4 dBFS, no offset against the mix. `tools/checks.js`: planted feet in the opening 0.6 cm per frame or less, claps, hat, cup and pails on their sounds.
Not verified by me: how it feels at full speed with sound; I look at frames and measure.
