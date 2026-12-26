# JIAO QI, full film V2 (60.000 s, 3600 frames, 1080x1920, 60 fps)
`../JIAO_QI_FULL_V2_1080P60.mp4`. Client's brief: `../BRIEF_V2.md`, plan: `V2_PLAN.md`. Built on the approved V1 (`../film_full/`, untouched). Cuts, captions, song, narrator and sound are those of V1; the audio stream is a bit-exact copy.

## What is new
| time | what |
|---|---|
| 0.00-1.34 | a cramp jumps up beneath the skin of the calf in the first frames, second jerk at about 0.25 s; his face: eyes, breath, alarm |
| 3.58-5.37 | the climb from the foot to the heart on a true body |
| 12.09-13.88 | through skin, fat and fascia to the tibial nerve with its artery and veins; branching fibres, uneven impulses, twitching bundles |
| 15.67-19.70 | hands that hold the bed rail, new fall (knee, stagger, palms, shoulder, head), head on the boards |
| 19.70-25.97 | farmer: basket swings off, true neck, pelvis, legs, bare feet |
| 25.97-32.24 | hands and sleeves in the clinic; ankle: compression and slow recovery; new section of the skin with fluid between the fibres and fat lobules |
| 32.24-39.40 | the horror sequence: finger-shaped relief under whole skin (calf, belly, diaphragm); body from inside on a posed true skeleton |
| 39.40-46.57 | heart from outside, opened heart with working valves, exhausted heart; chest with lungs, bronchi, alveoli |
| 46.57-51.94 | the arm has its man, fingers on the pulse, visible weakening pulse |
| 53.3-60.0 | ink man redrawn on the true outline; muscles, skeleton and organs, vessels, brain, cord and nerves; BERIBERI figure; dying myelin; leg section; loop |

## Anatomy
Outlines of bones, muscles, vessels, heart, bronchi and brain come from **BodyParts3D 4.0, (c) The Database Center for Life Science, licensed under CC Attribution 4.0 International** (read from the GitHub repository ashemag/human-atlas). `tools/anatomy/atlas.py` lays them flat, `vector.py` turns them into outlines, drawn shadow shapes, inner contours and fibre lines, `body.py` adds what the atlas lacks (peripheral nerves along textbook landmarks, lung outlines) and poses the body, `build*.py` write `src/data/at_*.js`. `src/at_lib.js` inks and paints them in 2D. No 3D picture is used anywhere. Nerves below the head, lungs, all microscopic scenes (skin, fat, alveoli, myelin) are our own drawings; no physician has checked them.

## Rebuild
`ATLAS=<human-atlas>/public/models python3 tools/anatomy/build.py` (plates; needs numpy, numba, opencv, scikit-image), then render 60 one-second segments with `tools/render_segments.sh film.html 3600 OUT 60`, then `tools/deliver_v2.sh OUT`. Check: `tools/audit.js`, `tools/qc_film.py`.

## Credits needed wherever the film is published
- BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0, https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
