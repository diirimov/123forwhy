# SLEEP PARALYSIS (3:33 AM)

**Status (2026-12-23): film V4 with the new soundtrack 3:33 AM. V1 to V3 are kept for comparison.**

- `SLEEP_PARALYSIS_FULL_V4_1080P60.mp4`: the current film
- `music/SLEEP_PARALYSIS_333AM_FINAL.wav`: its soundtrack, music only, loops without a seam
- `SLEEP_PARALYSIS_FULL_V3_1080P60.mp4`: same picture, old soundtrack
- `SLEEP_PARALYSIS_FULL_V2_1080P60.mp4`: the director's revision before it
- `SLEEP_PARALYSIS_FULL_V1_1080P60.mp4`: the first full film, before the revision
- `SLEEP_PARALYSIS_OPENING_PREVIEW_15S_1080P60.mp4`: the first (V1) preview
- `music/SLEEP_PARALYSIS_V2_FULL_60S.wav`: replaced in V4; the previous 60.000 s track (stage 1 hooks and sources: `music/README.md`)
- `comparison/`: preview frames beside approved episodes
- `STORYBOARD.md`: all 60 s, as built

## Film (`film/`)
`film.html` exposes `window.ready` and `window.renderFrame(t)`. Reused from approved episodes (one added switch in `tt_face`: `mentK`): `core, stage, fx, k2_base, tt_face, tt_expr,
bd5_hands` (Tetanus / PTSD V4), `gs_hand3` (Great Smog / Jake Leg). New: `sp_cast` (Noah and Maya, hair, close-up eyes and brows),
`sp_shadow` (the wall shadow and the entity), `sp_sets` (one bedroom from three sides), `sp_shots`, `sp_main`.

    cd film && python3 tools/sp_voice.py 1.25 && python3 tools/mix_preview.py mix.wav 1
    bash tools/render_segments.sh film.html 900 OUT 12      # about 10 min on 4 cores

Preview audio = the first 15.000 s of the full track, dipped only while the narrator speaks (0.90-3.47 s). Narrator: Kokoro `bm_george`, speed 1.25.

## Added to the music in this stage
- `music/source/sp_v2_full.py` (score), `full_qa.py` (measurements). Bars 1-8 use the approved hook's code and random draws.
- `samples/foley`: footsteps, mattress, creaks cut from CC0 Freesound recordings (#142008 jop9798, #219499 JarredGibb, #148466, #167685).
- `samples/whispers_tts`: spoken whispers made from synthetic speech (Kokoro `af_nicole`, voicing removed). Real recordings named
  `F_dont_move`, `F_its_here`, `F_look_at_me`, `F_behind_you`, `F_wake_up` in `samples/elevenlabs/` replace them on the next render.
- Breaths are Coswara recordings: **CC BY 4.0, credit needed in the post.**

"Demon Face Syndrome" is not on any branch of this repository; Kuru V2, Tetanus, Jake Leg and PTSD were used as references.


## Opening V2 (approved)

`SLEEP_PARALYSIS_OPENING_V2_15S_1080P60.mp4`: 15.000 s, 1080x1920, 60 fps, H.264 High, 48 kHz stereo, -11.5 LUFS, -1.2 dB peak.

- Page `film/film_v2.html`; new modules `sp2_terror.js` (his face), `sp2_creature.js` (the figure), `sp2_shots.js` (shots). `film.html` still builds V1.
- Music file unchanged. `film/tools/mix_v2.py` ducks it under the voice and adds preview-only layers: inhale, impact, close breathing, mattress.
- Voice: `film/tools/sp_voice_v2.py 1.24 .335` (Kokoro bm_george), 0.13-2.05 s.
- Breath samples: Coswara (CC BY 4.0), credit required when published.
- Render: `tools/render_segments.sh film_v2.html 900 OUT 12`, then `python3 tools/mix_v2.py mix.wav 0`, then mux as for V1.

## Full film V4 (3:33 AM)
- Music: 132 BPM, 33 bars = 60.000 s. Score `music/source/dance3_full.py`, render `cd music/source && python3 render_333.py`, cues `music/cues/SLEEP_PARALYSIS_333AM_FINAL_BEATS.json`.
- Picture: page `film/film_full4.html` = V3 plus `src/sp7_time.js`, which re-times the shots from 136 to 132 BPM. No drawing code changed. One beat is trimmed at the cut to the silent scream (6.8 s); three shots (6.8-9.1, 9.1-10.9, 12.3-14.5 s) run one beat shorter.
- Reveals on downbeats: nearer 14.5, gone 16.4, she sleeps 20.0, its face 36.4, medical sequence 38.2, he can move 47.3, he sits up 49.1, next night 54.5 s. The clock turns to 3:33 at 55.5 s with its own strike.
- Mix: `python3 film/tools/mix_v4.py OUT.wav`: narration unchanged (0.13 s), the six spoken whispers of V3 on the new beats, the same quiet room sounds. The breathed "huh"s and door knocks belonged to the old track and are gone with it.
- Render: `bash film/tools/render_segments.sh film/film_full4.html 3600 OUT 60` (about 75 min on 4 cores).
- Credits needed in the post: none for the music (VCSL, CC0). The gasp comes from Medieval Medicine.

## Full film V3 (medical sequence)
- Page `film/film_full3.html`. New: `sp5_science.js` (38.81-47.64 s; replaces `sp3_brain.js` and `sp3_science.js`) and `sp5_dread.js` (a copy of `sp4_dread.js` with two shots changed: mattress 30.87-32.19 s, its face 37.05-38.81 s). `film_full2.html` still builds V2.
- `film/med/`: the anatomy is sculpted by code (numpy + numba): height maps lit from his window. `python3 brain.py`, `python3 body.py`, `python3 neuron.py m`, `python3 neuron.py t` write the plates to `med/out/` (about 1 min; `LAB=<dir>` also writes PNGs). No outside images or models.
- Only segments 24, 25 and 29-38 of 48 were rendered again; the rest reuse the V2 frames. Captions, timing and the audio mix are those of V2.

## Full film V2 (director's revision)
- Page `film/film_full2.html`: `sp4_figure.js` (the presence as one silhouette), `sp4_dread.js` (11.9-38.8 s), `sp4_release.js` (as V1, plus the new corner figure and last shadow). `film_full.html` still builds V1.
- Only segments 9-31, 41, 46 and 47 of 48 differ from V1; the rest reuse the V1 frames.
- Music: `music/SLEEP_PARALYSIS_V2_FULL_60S_R2.wav`, from `music/source/sp_v2_full_r2.py` (`render_sp.py full_r2`). Same score with 4 of 10 spoken whispers and 16 of 53 breathed "huh"s removed, all after 11.9 s. The approved file is unchanged.
- Mix: `film/tools/mix_full_v2.py OUT.wav 0`. Room sounds only, 14 dB or more below the music.

## Full film V1

- Page `film/film_full.html` = opening V2 + `sp3_haunt.js` (15-38.8 s), `sp3_brain.js` (brain plate adapted from Gelastic Seizures), `sp3_science.js` (38.8-47.6 s), `sp3_release.js` (47.6-60 s).
- 0-15 s is the approved V2 render, frame for frame, except the overhead (3.75-7.5 s segments), re-rendered with joined shoulders and thicker forearms.
- Mix `film/tools/mix_full.py OUT.wav 0`: the approved track untouched after the two narration lines. Added sounds: one gasp (7 dB under V2) one softened impact at 1.32 s and nine quiet mattress/creak sounds. All added breaths, laughs and growls of V2 are gone.
- Voice: only 0.13-2.05 s. Nothing spoken after that.
- Loop: the last frames are the opening's framing with his lids starting to open; the track has no fade.
- Render: `bash film/tools/render_segments.sh film/film_full.html 3600 OUT 48`, mix, then mux (see the comment at the end of that script).
- Gasp: from the user's Medieval Medicine episode samples. Breaths inside the approved music: Coswara, CC BY 4.0, credit required when published.
- Checked on the delivered file: 3600 frames, 60.000 s, no identical neighbouring frames, no freeze or black gap, -12.3 LUFS, -1.2 dB peak. After the narration every section is within 0.05 dB of the approved track (correlation 0.992-0.9999).
