# THE SPANISH FLU: feedback log
## 2026-12-27, phase 1: three 15 s music previews with the narrator
- Brief: `BRIEF_MUSIC.md` (word for word). Danceability first, no choir, no ending at 15 s, wait for approval before the full soundtrack or animation.
- Delivered: `music/previews/SPANISH_FLU_V1_DEADLY_SWING.wav`, `SPANISH_FLU_V2_BLUE_DEATH.wav`, `SPANISH_FLU_V3_LAST_DANCE_1918.wav`. No verdict yet.
## 2026-12-27, the user's answer: complete music rework
> The musical direction of this reference is exactly what I want for our future animations. Discard the previous Electro Swing direction. (...) The lead melody must be the star of the track. I want something that people will remember, hum and want to dance to after hearing it once.
- Full text: `BRIEF_MUSIC_REWORK.md`. A reference video was attached; only its sound counts ("только музыку не смотри на анимацию и ее стиль, только музыка"). It is not in the repository.
- The three previews of phase 1 stay untouched in `music/previews/`; the rework goes to `music/previews_v2/`.
- Delivered the same day: `music/previews_v2/SPANISH_FLU_V1_BOUNCY_REED.wav`, `SPANISH_FLU_V2_HYPNOTIC_BOUNCE.wav`, `SPANISH_FLU_V3_CROOKED_SMILE.wav`. No verdict yet.
### Lessons
- What the user wants is LESS: kick, bass in the holes, clap, off-beat hat and one singing synthesizer. Round 1 had fifteen layers.
- Measure the reference first (tempo, stems, pitch curves, overtones) and keep it on the same ruler as the drafts.
- Matching a production style pulls the melody along: check note starts and scale steps against the reference before delivering.
## 2026-12-27, the user returns to round 1: DEADLY SWING V1.1
> I like the original DEADLY SWING V1. We are returning to this version. Discard the alternative musical directions. This is a refinement task, NOT a recomposition. Preserve approximately 90% of the existing track. (...) The existing introduction is already very good.
- Full text: `BRIEF_V1_1.md`. Round 2 (`music/previews_v2/`) is discarded and kept as a backup. The original `music/previews/SPANISH_FLU_V1_DEADLY_SWING.wav` (md5 2b72c783309f01ba3d0ef3c121d0c4dc) stays untouched.
- LOCKED: melody, 136 BPM, narrator and his timing, the whole opening, structure, genre. To improve: first downbeat, kick and bass, brass, light swung percussion.
- Delivered the same day: `music/previews_v1_1/SPANISH_FLU_V1_1_DEADLY_SWING.wav`. No verdict yet.
### Lessons
- What made the brass sound like cheap MIDI was one staccato attack on every note. Slurs between tied notes, softer recordings for softer notes and three players not quite together helped more than any filter.
- "Keep the opening" is done best by laying the original file over the start, sample for sample, and joining in the last milliseconds before the drop.
- At matched loudness more low end makes the drop quieter on a phone: check the first beat above 250 Hz too.
## 2026-12-27, V1.1 APPROVED; full song and opening animation ordered
> муызка одобрена давай к анимации (...) The latest approved DEADLY SWING soundtrack is officially approved.
- LOCKED: `music/previews_v1_1/SPANISH_FLU_V1_1_DEADLY_SWING.wav` (md5 24216ad2a63f34af7a89033b10deb8bb).
- Ordered (`BRIEF_OPENING.md`): the song extended to 60 s, and only the first 15 s of the film. Stop after the opening preview; the other 45 s wait for approval.
- Delivered the same day: `music/full/SPANISH_FLU_FULL_SOUNDTRACK.wav` (60.000 s) and `SPANISH_FLU_OPENING_PREVIEW_15S_1080P60.mp4`. No verdict yet; the other 45 s are not started.
### Lessons
- A face for the closest shots is worth its own portrait (`film/src/cl_set.js`): the colour of the illness is a map of how early each spot turns, so it spreads instead of fading in. Pure blue looked like a fantasy creature; grey-mauve skin with blue lips and ears reads as illness.
- Breath on the mirror must never lie on the lips when the lips are the story.
- Crowd smiles: wide grins on every face look creepy. Five characters of joy (closed smile, squeezed eyes, shout, crooked, open) chosen by the seed.
- The picture inside a pupil must cover the pupil: scale it by the smaller of 1 and pupil radius / half the frame width.
## 2026-12-27, opening APPROVED; the whole film ordered
> The opening preview is APPROVED. I really like the character designs, historical environments, facial expressions, colors and overall artistic direction. Proceed with the complete 60-second animation. (...) Complete the entire animation now. No further preview approval is required.
- Full text: `BRIEF_FULL.md`. Corrections to the opening: during the title her pose "feels slightly static" (desperate attempt to inhale, shoulders, lower lip, small movements of the head, eyes); more individuality among soldiers and spectators; less blur behind the coughing man.
- "Medical visual quality is extremely important": no generic circles, no simplistic diagrams, no cheap glow, no plastic organs, no cartoon viruses.
- The user named a project DEMONIC FACES again as a reference for the faces: it is on no branch (all 85 checked). The faces follow Clara's portrait instead.
- Delivered the same day: `SPANISH_FLU_FULL_V1_1080P60.mp4` (60.000 s, 3600 frames, 12.5 Mbit/s, sound = the approved song, offset 0 samples). No verdict yet.
### Lessons
- One portrait engine for all close-ups (`cl_set.js` + `pt_set.js`: bones, hair, clothes, skin as parameters) kept five new faces in Clara's style and made the match cut parade / hospital bed exact.
- Backgrounds with live figures cost 7 s per frame; the same places baked once with figures in 8 phases cost 0.1 s.
- Lungs: no windows cut into them. Whole lungs with the bronchial tree shining through are recognised at once.
- Every set must be listed for every stretch in which another set borrows from it (`scripts.js`, FL_SETS); test all joins with short ranges before the long render.
