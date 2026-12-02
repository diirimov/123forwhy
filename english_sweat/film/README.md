# THE ENGLISH SWEAT: animated short

**V3 (`THE_ENGLISH_SWEAT_V3_FINAL_1080P60.mp4`)**: fixes from the V2 review.

- Women's gable hoods in profile and from behind are drawn as a full hood (lappets, gold border, veil), not an empty outline.
- The fever scene's hands: one hand at the collar, the other wiping the brow.
- "Their bodies grew weaker": a clear group of sick townsfolk (one collapses, one slumps by a barrel, one wipes his brow, one fans herself), then Thomas, seen over Anne's shoulder.
- The physicians' patient lies on a bed (frame, headboard, mattress, bolster) instead of floating; the pestle flying between the arguing scholars is gone.
- The bells: a proper bell profile on a headstock and wheel, with a lagging clapper.
- The court: Henry VIII sweats and mops his brow on the throne, a courtier collapses at his feet, the King leaps up and recoils with a handkerchief to his mouth, and the courtiers shrink back.
- The timeline: each outbreak gets a full screen with "OUTBREAK n OF 5", a large year, a large scene and one large line ("The King flees London"), plus five progress beads. The small labels and the map are gone.

**V2 (`THE_ENGLISH_SWEAT_V2_FINAL_1080P60.mp4`)**: a quality overhaul on the same story, soundtrack, narration and ending.

- **New character renderer (`src/body.js`, `src/head.js`).** Organic tapered limbs with thigh and calf mass, knees and elbows. Tudor costume cut: puffed and slashed doublet sleeves, shirt frills, pleated bases, open gowns with fur facings, and women's bodices with partlets and long skirts that swing with follow-through. Every hand is the detailed close-up hand, scaled. Heads come from the portrait engine, so faces match the close-ups, with drawn front, 3/4, profile and back views, automatic blinks and eye saccades. Acting channels drive whole-body trembling, rapid breathing and buckling knees.
- **New hook.** It opens on an extreme close-up of an eye and snaps back to the mirror. On each heartbeat the flesh burns away (anticipated on the "lub", with an ember edge and cold light) to show an anatomical skull, more each time, while the mirror cracks. On "death" the whole face is a skull with its jaw dropping and chattering, then it heals and we rush into his eye. The modern ending pushes into the modern man's eye with the same framing, so the loop is seamless.
- **The illness is acted, not just graded.** Chattering teeth, shivering that grows until he loses his balance (Anne catches him), clawing at his collar, panting, violently shaking hands reaching for the cup, and his legs giving way until he drops to one knee.
- **The heart.** Atria and ventricles contract separately with a twist, blood flows through the vessels, and it gets a glow, a rim light and out-of-focus ribs in front.
- **The relationship.** They dance together in the market (a jig on the beats, claps on the claps, a spin under his arm); Anne notices his smile die; she catches him, offers water, pleads, shakes him awake, and finally grieves, sobbing with his hand against her cheek.
- **More dance with the music.** Market dancers on the beats, and varied angles: low-angle orbit, profile two-shot, high angle, foreground layers.

| | |
|---|---|
| `THE_ENGLISH_SWEAT_V3_FINAL_1080P60.mp4` | the film (latest): 1080×1920 (9:16), 60 fps, H.264 High, AAC 320 kbps, 64.0 s (3,840 frames), English |
| `audio/THE_ENGLISH_SWEAT_FINAL.wav` | the approved soundtrack, unchanged (sha1 `a3e8d40a…`, identical to `../THE_ENGLISH_SWEAT_FINAL.wav`) |
| `audio/FILM_MIX.wav` | soundtrack + opening narration (see Audio) |
| `BEAT_MAP.md`, `data/beatmap.json` | beat map measured from the waveform: grid, events, sections, stops, cues, 60 fps band envelopes |
| `STORYBOARD.md`, `data/SHOT_TIMELINE.json` | the music-led storyboard, 38 shots with frame ranges, captions |
| `src/`, `render.js`, `tools/` | the complete animation project |

## Music first

`tools/beatmap.py` measured the approved WAV independently of the score. It found 134.975 BPM (score: 135); 106 kick onsets sit on the grid with a median error of 3.5 ms. Every score event then checks out against the waveform: kicks, claps, heartbeat hits, big drums and all 285 lead notes (detector offsets of +4 to +25 ms are the envelope attack-to-peak delay). Picture impacts lead each event by 12 ms, so they land on the transient you hear.

Who listens to what:

| Music | Picture |
|---|---|
| heartbeat "lub-dub" | Thomas's eyes dart (hook); the hand jerks in the stops; the plate heart beats; fingers twitch weaker and weaker |
| kick | walks lock to it (footfalls); breath clouds in the cold; sweat drops fall; the mortar pounds; bells swing; doors slam |
| clap | heads snap (Thomas sees the sick); courtiers recoil in a wave; the apple hits the cobbles; physicians' shadows argue |
| harpsichord 16ths | teeth chatter; the herbal's pages flip; the heart races in the squeezed hook |
| clave cross-rhythm | the coin and the apple toss at the stall |
| dotted-8th "hypnotic cell" | Anne shaking him awake; his eyelids snapping open |
| lament bass G-F#-F-E-Eb-D | the sun goes down |
| melody | the fiddler's bow; the musicians play the actual tune |
| bells / band answers | the bell-shiver (9.78), the cup knocked over (19.11), the King's court |
| stops (12.00, 24.44, 34.67, 47.11, 60.00) | held breaths: trembling hand; the heart beating alone; eyes closing; hand -> apple match cut; one drop on a blank page |
| the B-natural false relation (15.11) | the world flips from freezing blue to burning red |

## Story (64.0 s)

| Time | Section | Picture |
|---|---|---|
| 0.00 | Hook | ECU of Thomas's terrified reflection in a Tudor steel mirror; a drop of sweat crawls down his forehead; on the vibraslap rattle (3.11 s, the word "death") the reflection is a skull for a few frames |
| 3.56 | An ordinary morning | THE ENGLISH SWEAT on the drop: Cheapside with Old St Paul's spire, stalls, bunting, banners, musicians, horse and cart; "London, 1528"; Thomas and Anne; he buys an apple, tosses and catches it on the claves; the bell -> a shiver; the apple falls and hits the cobbles on the clap |
| 12.00 | First symptoms | the trembling hand in the stop; chattering teeth, breath clouds, the street bends in cold blue |
| 15.11 | The fever | heat flip; sweat falls on the beats; Anne's cup of water knocked over on the band answer; he staggers |
| 21.33 | Inside the body | push into his chest -> anatomical plate; the heart races, beats alone in the stop; match cut heart -> burning sun; the street is full of the sick; he is not alone |
| 28.44 | The physicians | Anne brings him in; pulse-taking, uroscopy, zodiac-man chart, herbal; their shadows argue on the wall; shrug on the bell; blankets |
| 33.78 | Don't fall asleep | eyelids grow heavy and close in the stop; Anne shakes him on the hypnotic cell; eyes / hand / her tears |
| 40.89 | Before sunset | sun sets behind Old St Paul's; their hands; last breaths; the heart slows and stops on the trill; his hand slips from hers; in the stop his hand match-cuts to the apple |
| 48.00 | England in panic | bells swing; doors and shutters slam one per beat; the wealthy flee; Henry VIII's court recoils and the King rises and leaves |
| 53.33 | The disappearance | 1485 / 1508 / 1517 / 1528 / 1551 stamp on the accents with vignettes and a map of England; the ink crumbles to dust; one drop falls on the blank page |
| 60.44 | The mystery remains | 2026: a modern man in a bathroom mirror, the opening composition; a drop of sweat; "What if it came back?"; the last frames dissolve into frame 0 (seamless loop, like the music) |

## History notes

- The sweating sickness struck England in 1485, 1508, 1517, 1528 and 1551, then disappeared; its cause is still unknown (hantavirus is one hypothesis).
- In 1528 it reached London and the court; Henry VIII moved from house to house to avoid it.
- Tudor physicians examined urine (uroscopy), took the pulse, consulted astrological "zodiac man" charts and herbals, and kept patients warm. The belief that letting a patient sleep was dangerous is presented as a historical belief, not as medical fact.
- No beaked plague masks (those belong to 17th-century plague doctors). Costumes are 1520s: flat caps, the English gable hood, physicians' gowns and coifs, Henry VIII in crimson and gold with a plumed bonnet.
- Thomas and Anne are fictional. The 2026 ending is speculation, not a claim that the disease has returned.

## Look

The Dancing Plague grade and ink: brown ink outlines, flat cel fills with soft painted shading, paper texture, vignette and grain; stacked timber-framed gables. New for this film:

- `src/portrait.js`: detailed close-up faces (almond eyes with irises, lids and lashes, brows, lips and teeth, hair strands, sweat drops with trails, flush/pallor, tears, a skull), and close-up hands.
- Natural 5.5-head proportions in the body rig, five-finger hands, Tudor headwear.
- New sets: the Tudor mirror, linenfold panelling, Cheapside with Old St Paul's, the anatomical plate, the physician's chamber, the bedchamber, sunset over London, the belfry, the panic street, Henry VIII's hall, the timeline parchment, the modern bathroom.
- Colour-coded acts: warm morning, cold blue chills, red-orange fever, candlelit medicine, sunset, dusk panic, royal crimson, parchment, cool modern.

## Audio

The soundtrack is not re-timed, re-pitched, accelerated, ducked or replaced. The opening line ("In 1528, sweating could mean you were hours away from death.", Kokoro TTS voice `bm_george`, speed 1.3) is laid on top from 0.15 s, timed so "death" lands on the 3.11 s rattle. The voice is compressed and limited on its own track. Outside 0.15–3.60 s the film audio is sample-identical to the approved master; inside that window a short peak guard keeps the sum under −1 dBTP.

## Rebuild

```
npm install                       # @napi-rs/canvas
python3 tools/beatmap.py          # beat map from the WAV
python3 tools/mix_audio.py        # soundtrack + narration
node render.js sheet out.jpg 0 64 64 8      # contact sheet
node render.js stills dir 3.11 15.11 ...     # stills
node --expose-gc render.js final 4           # full film, 4 workers (~12 min)
```
