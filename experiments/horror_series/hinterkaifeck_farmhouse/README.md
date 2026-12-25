# HINTERKAIFECK: THE FARMHOUSE
Experimental animated horror series, episode 1. **Isolated project**: nothing outside this folder is read or changed, no shared default is touched.

`HINTERKAIFECK_HORROR_OPENING_V1_15S_1080P60.mp4`: the first 15 seconds of a planned 60 to 65 s film. Status: waiting for approval. The rest is not started.

## What is in here
| Folder | What |
|---|---|
| `film/bake/` | paints the sets ("plates"): `bedroom`, `attic`, `farm` (wide and gable), `field` (the trail), `boots`; `prints.js` is the footprint, `lib.js` the painter |
| `film/plates/` | the painted sets. Bedroom and attic are three pictures each (night air, moonlight, lamp or roof gaps) that the film adds together, so the lamp can flicker and branches can cross the moonlight |
| `film/src/` | `hk_base` time, grain, fog, snow, breath · `hk_head` the faces · `hk_coat` winter clothes, small figure · `hk_s1`..`hk_s6` the shots · `hk_sub` subtitles |
| `film/tools/` | `still.js` one or more frames, `draft.js` quick motion test, `render_all.sh`, `deliver.sh`, `qc.py` |
| `audio/source/` | `narration.py`, `hk_audio.py` (wood, snow, wind, breath), `mix.py` (every sound with its time), `phone.py` (what a phone speaker keeps) |
| `audio/stems/` | voice, steps, foley, air, score |

Every frame is a pure function of time (`renderFrame(t)`).

## Rebuild
`bash film/bake/all.sh` (plates, 3 min) · `cd audio/source && python3 mix.py` · `bash film/tools/render_all.sh OUT` (about 9 min on 4 cores; `render_all.sh OUT "7 8"` redoes seconds 7 and 8) · `bash film/tools/deliver.sh OUT FINAL.mp4` · `python3 film/tools/qc.py FINAL.mp4`.
Needs: node with playwright, ffmpeg, python with numpy scipy soundfile pyloudnorm opencv; for new narration also kokoro-onnx and its model (`KOKORO_DIR`).

## Style
Drawn 2D: pen outlines, flat tones with brushed edges, hatching, hair and stubble stroke by stroke. A simple construction of the head only decides where shadow shapes fall and which lines are hidden when he turns; it is never shown as a lit model. No shared episode code was used, the method (canvas, ink, hatching, frame-exact renderer) is the channel's.

## The farmer
Fictional, early sixties: thin, hollow cheeks, bags, heavy uneven brows, short grey hair, stubble, a pale scar through his right eyebrow, a mole on the left cheek. Names of the real family are not used in the film.

## Sound: what is recorded, what is made
- Narrator: Kokoro, blend 60 % `am_onyx` + 40 % `am_michael` (American). Synthetic voice.
- Recorded, CC0: upright piano, cellos, violas, violins; low tom, bass drum, hand drum and cross stick inside the footsteps (`audio/samples/README.md`).
- Made by calculation, not recorded: boards, creaks, hinge, snow, wind, breath, cloth, dust. No foley library was available to this session.
- The score is original and was written for this film; no licensed horror track was available.
- The scene is written on to 19 s and cut at 15.000 s.

## History and invention
Six people were murdered at the farm Hinterkaifeck near Gröbern, Bavaria, on 31 March 1922; the case was never solved. Footprints in the snow that led to the farm but not away, and steps in the attic, were reported by the farmer to neighbours in the days before. The house, rooms, faces and the exact order of events here are an artistic reconstruction. Popular accounts put the prints first and the steps in the attic in a later night; the film follows the order of the brief.
