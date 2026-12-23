# SLEEP PARALYSIS (V2, THE SHADOW)

**Status (2026-12-23): 15 s opening preview delivered, waiting for approval. The full animation is not rendered.**

- `SLEEP_PARALYSIS_OPENING_PREVIEW_15S_1080P60.mp4`: the preview
- `music/SLEEP_PARALYSIS_V2_FULL_60S.wav`: the full 60.000 s track (stage 1 hooks and sources: `music/README.md`)
- `comparison/`: preview frames beside approved episodes
- `STORYBOARD.md`: all 60 s; 15-60 s is a plan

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
