# THE WEREWOLF MEDICINE (Spain, 2019)

A real mix-up: babies in Spain grew hair over their bodies because a syrup for acid reflux contained minoxidil, a hair-loss drug.
Not supernatural horror: a labelling mistake that sounds unreal.

| File | What |
|---|---|
| `THE_WEREWOLF_MEDICINE.mp4` | the film: 1080×1920, 60 fps, 67.5 s (4050 frames), H.264 High + AAC 320k |
| `THE_WEREWOLF_MEDICINE.wav` | the soundtrack: 67.500 s, 48 kHz / 24-bit, instrumental |
| `THE_WEREWOLF_MEDICINE.jpg` | the cover, 1080×1920 |
| `music/full/` | the score as code, samples, note times (`cues/`), QA report |
| `film/` | the film's source: `film.html` + `src/`, `cover.html`, tools, narration, effects |
| `BRIEF_*.md`, `FEEDBACK_LOG.md` | the briefs word for word, the verdicts |

Version B ("Werewolf Funk") of `music/demos_abc/` was approved and grown into the full track; bars 1-7 are the approved demo.

## The film, bar by bar (112 BPM, one bar = 2.143 s)

| s | Music | Picture | Text |
|---|---|---|---|
| 0.0 | howl 1, riff | the cot from above; the hair rises with the howl, the eyes open on the riff's first note | narration (word by word) |
| 2.1 | riff | his hand on a grown-up finger; one patch of hair per note | narration |
| 4.3 | full band | the town at dusk; WEREWOLF and MEDICINE land on beats 1 and 2, the metal grows hair on the riff | title, SPAIN 2019 |
| 6.4 | groove | breakfast; he slaps the tray on every note | The syrup was meant for acid reflux. |
| 8.6 | three short howls | the label, the syringe, one white drop | |
| 10.7 | groove | 24 nights in one bar, a page per beat | About three weeks later, something changed. |
| 12.9 | howl, riff | the blind goes up, the light reaches his face; his mother | |
| 15.0 | tiptoe verse | her finger along his brow, a touch per note | It often began on the face. |
| 17.1 | verse | the towel slips | Then the arms and the legs. |
| 19.3 | verse | the phone; five pictures, a swipe per note | |
| 21.4 | walking bass | the corridor | No one could explain it. |
| 23.6 | chorus | the examination; through the lens; her eye | Doctors suspected a rare disorder. |
| 27.9 | chorus | three caps come off on three notes; three faces | Then more children arrived. |
| 32.1 | sax solo, string runs | the skin as a forest; the sleeping roots; one root; all of them. New hairs break through on the string notes | Something was waking their hair follicles. / Resting hairs began to grow. |
| 40.7 | three far howls | three pins on the map | The cases crossed three regions of Spain. |
| 42.9 | build, stabs, silence | three bottles on three stabs; then nobody moves | Every child had taken the same syrup. |
| 45.0 | drop | the label peels off, one pull per note | But inside was minoxidil. |
| 47.1 | drop | a man, a mirror, a pipette; the wrong label on the drum | A drug for hair loss. / A supplier had put the wrong label on it. |
| 51.4 | three howls | mortar, bottles, the lone drop | Pharmacies mixed it into babies' syrup. |
| 53.6 | longest howl | one arm sweeps the shelf empty; the stamp | July 2019: Spain recalled the batches. |
| 55.7 | tutti | the news, one item per note | At least 23 children grew excess hair. |
| 57.9 | major key | sun, wind, the down flies off; the clear cheek; two lifts on two howls | Without the drug, the hair began to go. / No lasting harm was expected. |
| 64.3 | minor tutti | a wolf's shadow on the wall turns, note by note, into the shadow of a bottle | No curse. No monster. / Just the wrong label. |
| 66.4 | last hit | the cot again, a sleeping child; the frame matches frame 0 | |

## Facts and their limits

- The Spanish medicines agency (AEMPS) ordered the recall on 11 July 2019 (alert R 19/2019): batches of an active ingredient sold as omeprazole by a supplier
  in Málaga contained minoxidil. Pharmacies had used it for compounded preparations, mostly for infants with reflux, in Andalusia, Cantabria and the
  Valencian Community. AEMPS counted up to 71 exposed children and 23 notified cases of excess hair (hypertrichosis); it expected the hair to go after
  the medicine was stopped and no long-term effects.
- A series of 20 exposed children in Granada (J Clin Med 2021, PMC8470761): 65 % developed excess hair, after 24 days on average, most often first on the face.
- Early suspicion of a hormonal or metabolic illness, and the eyebrows "of an adult", come from parents quoted in the press.
- The family, the doctor, the other parents, the street, the newspaper and the bottle's design are invented. The supplier is not named. The down that flies
  away in the wind, the wolf's shadow and the label that peels to show another name are images, not events. In the real cases the hair receded over months.
- "Werewolf" was the press's word for the syndrome; the children are never drawn as anything but children.

## Rebuild

`music/full/source`: `python3 render.py full` (libraries or `../samples`), `python3 make_beats.py`. `film`: `python3 tools/mix_full.py`,
`bash tools/render_shots.sh film.html OUT all 4`, `bash tools/list_shots.sh /dev/null OUT > list.txt`,
`MAXRATE=11M BUFSIZE=22M bash tools/deliver.sh list.txt assets/voice/FULL_MIX.wav ../THE_WEREWOLF_MEDICINE.mp4 4050`. Review stills: `tools/sheet.sh`, `tools/contact.py`.
