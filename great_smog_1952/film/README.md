# THE GREAT SMOG OF LONDON (1952): film, visual foundation v1

The approved music (`../music/output/full/TOXIC_LONDON_FINAL.wav`, VERSION 2 "TOXIC LONDON") and the story are locked.
The earlier skia prototype (`../anim/`) was rejected; this folder rebuilds the visuals on the house engine.

## Full film V2, character animation rebuilt
`full_v2/GREAT_SMOG_OF_LONDON_FULL_V2_1080P60.mp4`, page `film_v2.html`. Same soundtrack file, narration, hook, cuts and captions as V1.
V1 stays as delivered: V2 loads its sources unchanged and replaces shots on top (`gsReshoot`, `gsRewrite` in `gs_v2.js`).

| Time (s) | What changed | File |
|---|---|---|
| all | body rig with weight, planted feet, IK arms, breathing, blinking, gaze; hands with real finger joints | `gs_actor.js`, `gs_hand3.js` |
| all | women's lips, noses and hair; the child can now look sad and frightened | `gs_v2.js` |
| 4.93-8.06 | hearth and coal: hands, elbows, shovel kept low and away from Rosie | `gs_v2_home.js` |
| 12.54-14.78 | particle smoke that rises, curls and spreads under the warm lid | `gs_v2_smoke.js` |
| 16.12-17.91 | the handkerchief: she offers, he takes it, touches her cheek; fog carries the cut | `gs_v2_home.js` |
| 21.49-26.87, 34.03-39.40 | stepping down, hands in the fog, door, window, Rosie coughing | `gs_v2_rest.js` |
| 26.87-31.34 | the conductor's walk, front and side cameras | `gs_v2_guide.js` |
| 32.24-34.03 | frightened pedestrians, each with own action and timing | `gs_v2_ped.js` |
| 44.78-49.25 | working ward, oxygen mask, the family | `gs_v2_ward.js` |
| 54.63-60.00 | grieving family, pullback kept, larger second caption | `gs_v2_grave.js` |
| street shots | background walkers | `gs_v2_walk.js` |

    bash tools/render_segments.sh film_v2.html 3600 OUT 120
    bash tools/verify_segments.sh OUT WORK        # compares every segment with an independent render before encoding

## Where the engine comes from
This folder began as a copy of `episodes/mad_hatters/film_v5` (branch `claude/gracious-ptolemy-5v3mvt`), the latest
version of the house Canvas2D engine that also drew TETANUS V4 (`tt_face.js`, `tt_body.js`, `tt_expr.js`, `tt_sets.js`)
and KURU (`k2_*`). Mad Hatters added `mh_child.js` (the child rig), `mh_body.js` and `bd5_hands.js`. Those files are
unchanged. `sfx/` is still Mad Hatters' and is not used.

The Great Smog work lives in four new files:
- `src/gs_cast.js`: Harry (the conductor; original identity), Meg, Rosie (on the house child rig), Londoner
  generator, 1952 overcoats, smog masks, `gsCol` (fixes `col(shade())` producing an invalid colour)
- `src/gs_sets.js`: the London street (terraces, pub, shops, K6, RT bus, taxi, zebra and Belisha beacons,
  Big Ben), stratus sky, depth fog and smog banks
- `src/gs_props.js`: handkerchief, conductor's fist, coal fire, parlour set
- `src/gs_stills.js`: the four approval stills

The cap badge is a generic winged wheel, not the London Transport roundel.

## Approval stills (approved)
`stills_v1/01_cough_ecu.png`, `02_family_fireside.png`, `03_street_before.png`, `04_street_smog.png`;
side by side with frames from the KURU V2 and TETANUS V4 final renders in `stills_v1/compare/`.

Render one still (from this folder):
    NODE_PATH=$(npm root -g) node tools/labh.js "stills.html#family" out.png 0.3

## Full film, 60 s (`full_v1/`)
`full_v1/GREAT_SMOG_OF_LONDON_FULL_V1_1080P60.mp4`. Page `film.html`, driver `src/gs_main.js` (title, captions).
The hook is 3.58 s instead of 6.72 s: one cough, the soot, then straight to the bus with the complete title. The second
close-up of the conductor is gone. The sources in this folder now draw this film; the first preview stays as a file.

| Time (s) | Scene | Shots | File |
|---|---|---|---|
| 0.00-3.58 | hook: cough 0-0.75, soot 0.75-1.34, bus into the smog with title 1.34-3.58 | 3 | `gs_shots_a.js` |
| 3.58-8.06 | the cold: street, hearth, Meg and Rosie | 3 | `gs_shots_b.js` |
| 8.06-12.54 | the coal: macro, his face, rooftops | 3 | `gs_shots_b.js` |
| 12.54-16.12 | the trap: cutaway city under the warm lid; above the lid | 2 | `gs_shots_c.js` |
| 16.12-17.91 | Rosie gives him the clean handkerchief (new) | 1 | `gs_shots_c.js` |
| 17.91-21.49 | the poison: locked street turns, lamps die on the beat; his eyes | 2 | `gs_shots_c.js` |
| 21.49-26.87 | zero visibility: steps down, his shoes, near collision, first person | 4 | `gs_shots_d.js` |
| 26.87-34.03 | the blind city: torch and headlamps, guiding on foot, driver, abandoned taxi | 4 | `gs_shots_d.js` |
| 34.03-39.40 | nowhere to hide: door, window, under the door, Rosie coughs | 4 | `gs_shots_e.js` |
| 39.40-44.78 | the lungs: inhalation, airway, both lungs, one small airway narrowing | 4 | `gs_shots_e.js` |
| 44.78-49.25 | the hospitals: corridor, oxygen, the family | 3 | `gs_shots_f.js` |
| 49.25-53.28 | the wind: newspaper of 9 December, the tower returns | 2 | `gs_shots_f.js` |
| 53.28-60.00 | the human cost: the opening street again, the cemetery | 2 | `gs_shots_f.js` |

Accuracy: buses led on foot by conductors are documented. Harry's family is fiction, and he is alive in the last shot. The
12,000 figure is the later estimate that includes the following months, and the film says so. The airway shots show
irritation, swelling and mucus, not lungs being destroyed. The newspaper is invented.

    bash tools/render_segments.sh film.html 3600 OUT 120
    python3 tools/gs_mix.py --music ../music/output/full/TOXIC_LONDON_FINAL.wav --voice assets/narr_v2/narration.wav --coughs COSWARA/20200604 --out assets/narr_v2
Narration: "In 1952, London's air killed thousands." (Kokoro `bm_george`, speed 1.08, starts at 0.00). The music dips 7 dB
only while words are spoken and is back at full level at 3.4 s; after that it is the approved track with a constant 1.7 dB trim.
All coughs are real Coswara recordings from several participants (CC BY 4.0).

## First opening preview, 0-15 s (style approved, pacing replaced by the full film below)
`opening_v1/GREAT_SMOG_OPENING_PREVIEW_15S_1080P60.mp4`, page `film.html`, driver `src/gs_main.js` (title, captions).
Cuts sit on beats of the 134 BPM grid (`GS_T(bar, beat)`, 1-based), except S1 to S2, which is on the half beat.

| Shot | Time (s) | Picture | File |
|---|---|---|---|
| S1 | 0.000-1.567 | the cough, extreme close-up | `gs_shots_a.js` |
| S2 | 1.567-2.239 | the soot on the handkerchief (his view) | `gs_shots_a.js` |
| S2b | 2.239-3.134 | fear | `gs_shots_a.js` |
| S3 | 3.134-6.716 | pull-back from the platform, main title 3.36-6.25 | `gs_shots_a.js`, `gs_bus_rear.js` |
| S4 | 6.716-8.060 | 5 December: the cold street through a frosting window | `gs_shots_b.js` |
| S5a | 8.060-9.403 | warming his hands at the hearth | `gs_shots_b.js` |
| S5b | 9.403-10.746 | Meg tips the coal, Rosie watches | `gs_shots_b.js` |
| S6 | 10.746-11.642 | coal hits the fire, macro | `gs_shots_b.js` |
| S7 | 11.642-12.537 | firelight on his face | `gs_shots_b.js` |
| S8 | 12.537-15.000 | up with the smoke over the rooftops | `gs_shots_b.js` |

The street has a real camera depth (`GSV.camZ`): S3, S4 and S8 are dollies through the set, not zooms.

### Sound
    python3 tools/mix_film.py --music ../music/output/full/TOXIC_LONDON_FINAL.wav --voice assets/narr/narration.wav --start 0.70 --duck 9 --voice-rms -10 --release 0.35 --out assets/narr/FILM_MIX.wav
    python3 tools/gs_sfx.py --cough COUGH.wav --mix assets/narr/FILM_MIX.wav --out assets/narr/FILM_MIX_SFX.wav --stem assets/narr/SFX_STEM.wav
The approved music is ducked 9 dB under the voice, trimmed 1 dB overall for headroom, and otherwise unchanged.

### Render
    bash tools/render_segments.sh film.html 900 OUT 30     # then ffmpeg concat, see the end of that script

### Credits
- Cough: a real recording from the Coswara dataset (Indian Institute of Science), CC BY 4.0, trimmed and filtered.
- Voice: Kokoro TTS `bm_george` (Apache 2.0). Coal, bus, bell, wind and footsteps: synthesised in `tools/gs_sfx.py`.
- Fonts: Cinzel, Inter, Cormorant Garamond (OFL).
