# KURU — THE LAUGHING DEATH · film V3 (final polish)

A polish pass over film V2. The soundtrack, story, visual identity and subtitles are the same as V2.
Output: `../KURU_THE_LAUGHING_DEATH_V3_FINAL_1080P60.mp4`. It is 1080×1920 at 60 fps, 67.593 s long (4056 frames), H.264 with AAC at 320k.
V2 is kept untouched as a backup: `../film_v2/` and `../KURU_THE_LAUGHING_DEATH_V2_FINAL_1080P60.mp4`.

## Audio
`KURU_FILM_V2_MIX.wav` is the same file V2 used. It is the V3 music plus the opening narration in the Kokoro voice `bm_george`.
The music is dipped by −4 dB only under that one line.

## What changed from V2

**Faces (`k2_face.js`)**
- New channels: cheeks, eyelids, eyebrows, breathing, shoulders and jaw.
  - Cheeks bulge and bunch.
  - Eyelids squeeze on each laugh syllable.
  - Brows kick upward.
  - The head tips and bobs, and the mouth is asymmetric.
- `laughEx` reads the real laughter stems: syllable onsets, voice envelopes, and the gasps between phrases. Every squeeze, gasp, heave and head bob lands on the actual sound.
- 3/4 views are stronger: the features slide further, the far side compresses, and the hair follows the skull.
- Age is modelled: jowls, hollows, hooded lids, under-eye bags, marionette lines, neck creases, and greying hair.
  - `agedPersona(u)` blends one face continuously from girl to elder.

**Bodies (`k2_body.js`)**
- Laughter couples into the body: shoulder heave, gasp breath and lean.
- Idle breathing and swaying hands.
- Shot-level work: the stumble (trip, fall, the husband catching her, kneeling), and the walk with the mother and girl.
  - Both react to the percussion.

**Jungle (`k2_jungle.js`, `k2_sets.js`)**
- Beat-driven wind.
- Butterflies, midges, a dragonfly that darts on percussion hits, falling leaves and ground mist.
- Foreground parallax.

**Camera**
- Fewer frontal close-ups. Close-ups now use 3/4, low and high angles, over-the-shoulder framings, rack focus and foreground layers.
- Each cut in the rapid runs has its own framing.
- Flashes are reduced throughout.

**Shots**
- **Title:** rises word by word, one word per eighth note, during a continuous crane move; no flash.
- **Investigation:**
  - a lantern patrol at night
  - the interview with the notebook being written
  - map pins dropping on the percussion, red threads to the photographs, a hand sliding in a new photo, a moth at the lamp
  - the pen drawing the question mark
  - a low 3/4 close-up of the researcher
- **48–54 s:**
  - a girl stands in the time-lapse and grows into a young mother while the decades pass around her
  - then one continuous 3/4 close-up ages her to an elder: the face hollows, the hair greys, the lids grow heavy
- **Climax:**
  - the eye opens into the x-ray brain (match cut on the laugh)
  - the last hole swallows the frame on the music's stop
  - a band of light sweeps across the register on the "HA!" into the callback

## Render
```bash
bash tools/render_segments.sh film.html 4056 OUTDIR 8
ffmpeg -f concat -safe 0 -i OUTDIR/list.txt -i KURU_FILM_V2_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart OUT.mp4
```
Do not add `-shortest`: it drops the last frame.

For review:
- Stills: `node tools/stills.js film.html outdir t1 t2 …`, then `python3 tools/sheet.py outdir sheet.jpg N`.
- Lab pages: `lab/face.html`, `lab/age.html`, `lab/body.html`, rendered with `node tools/labh.js`.
