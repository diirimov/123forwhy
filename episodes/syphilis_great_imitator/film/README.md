# Film: the first 15 seconds

`../SYPHILIS_OPENING_PREVIEW_15S_1080P60.mp4`, 1080x1920, 60 fps, 900 frames. Canvas 2D in headless Chromium; every frame is a function of t. `film.html` loads the files listed in `scripts.js`.

| Shot | Time | Music it is cut to | Picture |
|---|---|---|---|
| 1 | 0.00-1.23 | pick-up run, bar 1 | Julian and Adele dance, chandelier light runs over their faces, she smiles |
| 2 | 1.23-2.46 | bar 1 step 9 | pull-back: the ballroom, 16 couples on the same step, orchestra, guests |
| 3 | 2.46-3.81 | bar 2, riser | he passes a gilt mirror; the man in the glass is ill, he is not; the glass cracks along corkscrews |
| 4 | 3.81-6.83 | **the drop, 3.806** | tissue with *Treponema pallidum*; SYPHILIS on the drop, THE GREAT at 4.48, IMITATOR at 4.70 |
| 5 | 6.83-8.28 | bar 4 step 11, waltz turn | a bacterium becomes a ringlet of her hair; glances |
| 6 | 8.28-9.18 | bar 5 step 8 | arm in arm off the floor through the curtained doors |
| 7 | 9.18-10.52 | bar 6 | the red corridor; the door closes behind them |
| 8 | 10.52-12.20 | bar 6 step 12 | "Weeks later...": morning, the antique mirror |
| 9 | 12.20-14.22 | bar 7 step 11 | in the glass: he sees it, looks closer, touches it, lets it go |
| 10 | 14.22-15.00 | bar 8 step 13 | into the lip: beneath the skin they are still moving |

Own files of this episode (`src/sy_*.js`): `head` (faces, hair, profile and back of the head, the later illness), `dress` (evening clothes, a skirt that turns with the body), `cast`, `dance` (closed hold, steps on beats, feet stay where they land), `hall`, `micro`, `corr`, `room` (sets), `shots`, `text`, `base` (light, grade), `beats` (from the song's cues by `tools/make_beats.py`).
The rest of `src/` is the channel's house engine, copied from THE PEOPLE WHO SAW TINY HUMANS; `jf_base.js` and `jf_body.js` carry changes for this episode (134 BPM, evening dress, heads seen from every side).
The faces are new: Julian (`julian`, `julianIll`), Adele (`adele`), twelve guests (`gm1-6`, `gw1-6`).

Accuracy: a fictional patient. A chancre (firm, painless, on the lip) about three weeks after contact; *T. pallidum* drawn as a thin even spiral of 6-14 turns that bores forward by turning, about as long as a red cell is wide. The ill reflection is an omen, not a claim that every untreated person ends that way.

Rebuild: `python3 tools/make_beats.py; python3 tools/narrate.py; python3 tools/mix.py; bash tools/render_segments.sh film.html 900 /tmp/out 24; bash tools/deliver.sh /tmp/out; python3 tools/qc_film.py ../SYPHILIS_OPENING_PREVIEW_15S_1080P60.mp4`. Model sheets: `lab/cast.html`, `lab/faces.html`, `lab/dance.html` (`node tools/look.js lab/cast.html out.jpg "0.5,1.5" 1500 1`).

Measured on the delivered file: 900 frames, no two neighbouring frames identical, no stop longer than 7 frames, no black stretch (a 0.2 s dip into "Weeks later..."), -14.0 LUFS, true peak -3.2 dBTP after AAC. The narrator is 6.7 dB above the ducked music between 300 and 4000 Hz. The music is cut at 15.000 s while it plays: no fade, no ending (the user's rule for previews).
Motion was judged from strips of stills and frame differences, the sound from measurements: nobody has watched it play or listened to it in this session.
