# The Last New Year on Earth (Y2K, 1999)

New Year special. **Status: the complete 60 s film is made (phase 3); waiting for the user's review.**

- `Y2K_FULL_V2_1080P60.mp4`: the film, 1080x1920, 60 fps, 3600 frames, 60.000 s.
- `Y2K_FULL_SOUNDTRACK_V2.wav`: its soundtrack (the approved V2 opening bit for bit, extended to 60 s, with the narrator). Generator, stems, cues: `music/full/`.
- `film_full/`: source of the film. `STORYBOARD.md` (time, music, picture, caption), `BEATMAP.md`, `audio/NARRATOR_CONFIG.md`.
- `music/`: phase 1, three previews; V2 "Dance Before the End" (135 BPM) is approved and locked.
- `film_opening/`, `Y2K_OPENING_PREVIEW_V1_15S_1080P60.mp4`: phase 2, the approved opening, untouched.

Rebuild: `cd film_full && cp ../Y2K_FULL_SOUNDTRACK_V2.wav audio/FILM_MIX.wav && bash tools/render_segments.sh film.html 3600 OUT 40 && GAIN=-0.7 RATE=12M CRF=17 bash tools/deliver.sh OUT ../NAME.mp4`

The feared scenes (blackout, cash machine, airport, radar) are framed as fears: "could", "feared", dark blue, and the
girl who imagines them. The $91,250 late fee was reported in January 2000 (a video store in New York State; the
customer did not have to pay). The store, the film titles and both people here are invented.

History: the date problem was real; most of the feared failures did not happen, largely because it was repaired in time. All
brands, signs, the TV channel and its anchor are invented. The crowd shouts in the music are cut from Google's Speech
Commands dataset (CC BY 4.0), which must be credited.
