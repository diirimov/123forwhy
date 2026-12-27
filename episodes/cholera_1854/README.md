# CHOLERA (1854) - London, the outbreak of 1854
**Music version 1, THE POISONED WALTZ, is approved and extended to 60 s: `CHOLERA_FULL_SOUNDTRACK_V1.wav`** (see `music/full/README.md`). Versions 2 and 3 were not chosen and stay here for reference.
Phase 2 (`BRIEF_OPENING.md`): full soundtrack done; the 15-second animated opening is **`CHOLERA_OPENING_PREVIEW_15S_1080P60.mp4`** (source and shot list in `film/`). The owner did not approve that preview (static acting). **`CHOLERA_OPENING_PREVIEW_V2_15S_1080P60.mp4`** is the reworked animation (`BRIEF_OPENING_V2.md`, source and shot list in `film_v2/`); V1 is kept for comparison. **V2 is approved.**
**THE FULL FILM: `CHOLERA_FULL_V1_1080P60.mp4`** (60 s, 1080x1920, 60 fps, 3600 frames; `BRIEF_FULL_FILM.md`). Source: `film_full/` (plan and shot table in `film_full/FILM_PLAN.md`).

**Credit that has to go with the film** (video description): *Heart outlines: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0.* The map uses John Snow's data as digitised by R. Dodson and W. Tobler (R package HistData).

Build again, from `film_full/`:

    export NODE_PATH=$(npm root -g)
    WORKERS=4 bash tools/render_segments.sh film.html 3600 OUTDIR 60
    bash tools/deliver.sh OUTDIR ../CHOLERA_FULL_V1_1080P60.mp4 ../CHOLERA_FULL_SOUNDTRACK_V1.wav

## Phase 1: the three previews

| file | tempo, key | drop at | the tune |
|---|---|---|---|
| `CHOLERA_V1_POISONED_WALTZ.wav` | 134, G sharp minor | 4.030 s | staccato violins + haunted upright. LONG short-short LONG short-short LONG: the long notes fall B, A sharp, G; the short ones leap up underneath |
| `CHOLERA_V2_BLACK_WATER.wav` | 136, F sharp minor | 3.971 s | dark plucked strings + harp in 3-3-3-2-3-2: root, fifth, then circling the fifth by semitones |
| `CHOLERA_V3_THE_LAST_DRINK.wav` | 132 swung, C minor | 4.091 s | music box + pizzicato ask, accordion answers; the fourth bar ends on a bright E natural |

All: 48 kHz, 24 bit, stereo, exactly 15.000 s, about -10.7 LUFS, true peak -2.3 dBTP.

## Structure
Nine beats of opening with the narrator (0-4 s), drop: kick, bass and tune together. Bars 0-1 hook, bars 2-3 more layers (about 7.6 s), bars 4-5 variation (about 11.2 s), then it goes on.
Every score runs 14 bars after the drop (about 29 s: `music/previews/continuous/`). The preview is the plain cut of its first 15 s: no ending, no fade.

## Bass
V1 rubber FM bass off the kick, sliding into the next chord. V2 rolling sixteenths leaning on 3, 6, 11, 14. V3 root - fifth - octave hiccup, tuba and bassoon from bar 2.

## Narrator
"In 1854, drinking water could kill you within hours." Kokoro `bm_george` (the house voice), 3.85 s, starts at 0.09-0.15 s. Take and word times: `music/previews/narration/`. The music makes room for him only in his speech bands (`make_way` in `render.py`).

## Folder `music/previews/`
`source/` scores (`v1_waltz.py`, `v2_blackwater.py`, `v3_lastdrink.py`: notes, form, harmony, mix levels), players and desk (`ch.py`), `render.py`, checks. `samples/` recordings used. `music_only/` previews without the narrator. `continuous/` 29 s. `cues/` beat, kick and word times for the animation.

    cd music/previews/source && pip install numpy scipy numba soundfile pyloudnorm
    python3 render.py [v1 v2 v3] [--stems]        # about 2 minutes; --stems writes every bus to ../stems (140 MB, not in git)

To extend the chosen version: raise the bar count in its `Clock(...)`, extend `FORM`; the first 15 s stay as they are (the master is worked out on them).

## Measured on the delivered audio
| | V1 | V2 | V3 |
|---|---|---|---|
| tune over the band, 350-4500 Hz | +6.9 dB | +6.4 | +6.5 |
| kick bloom (Kuru 100, Tetanus 112 ms) | 79 ms | 84 | 69 |
| low end between the kicks against the kick (Kuru -2.1, Tetanus -2.8 dB) | -3.2 | -2.6 | -2.1 |
| grit median (guide -20.5 or lower) | -19.0, above the guide | -19.8, above the guide | -22.3 |
| voice-like sounds without the narrator (YAMNet) | none | none | none |
| peak after AAC 128k | -1.3 dBFS | -0.5 | -1.6 |

Speech recognition gets the line right on all three, plain and through a phone speaker; with added street noise V1 and V2 are right and V3 is heard as "in hours" instead of "within hours".
Originality (`originality.py`): 220 files with written tunes were compared. The longest identical interval runs are 7, 6 and 7 notes, each with another rhythm. An earlier V1 hook shared 8 notes with Mad Hatters and was replaced.
References studied: Kuru, Tetanus, Scrofula, Syphilis, Jiao Qi. "Demonic Faces" is on no branch of this repository and could not be studied.

## Film phase
The animation engine and house rules are on the branch `production`.
