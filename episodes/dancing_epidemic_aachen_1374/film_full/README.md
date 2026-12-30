# THE DANCING EPIDEMIC OF AACHEN, 1374: the full film

`../AACHEN_FULL_V1_1080P60.mp4` (60.000 s, 1080 x 1920, 60 fps) and `../music/full/AACHEN_FULL_SOUNDTRACK_V2.wav`. Order: `../BRIEF_FULL_FILM.md`. Plan on the beats: `FILM_PLAN.md`. The dance is the approved one of `../dance_test_v4/` (copied, `motion/`); music `../music/full/README.md`.

## Scenes
| Seconds | Beats | Scene | Files |
|---|---|---|---|
| 0.00-3.13 | 0-7 | LIESBETH dances and begs for help; behind her the others, the same step | `aa_s1.js` |
| 3.13-8.06 | 7-18 | the five; on every beat the dance takes another row of onlookers; the feet on the stones; the whole square | `aa_s2.js` |
| 8.06-12.99 | 18-29 | the sun jumps on with every beat, the stalls close, people gather; the same woman at three hours | `aa_s3.js` |
| 12.99-19.25 | 29-43 | inside the body: BRUNO's leg with its muscles at work, the calf, the heart (one stroke a beat), the lungs | `an_s4.js`, `an_leg.js`, `an_deep.js`, `an_heart.js`, `an_lungs.js`, `an_chest.js`, `ht_set.js` |
| 19.25-25.07 | 43-56 | she fights for air; BRUNO weakens, holds himself up on his hands and drops with the low boom of the track (beat 55); nobody loses the beat | `aa_s5.js` |
| 25.07-30.00 | 56-67 | TILL's belly, the view inside, the cloth round the waist | `aa_s6.js`, `an_belly.js` |
| 30.00-38.06 | 67-85 | the sea of blood; beat 81: dry stones | `sb_*.js` |
| 38.06-43.88 | 85-98 | the priests, the church, the shadows | `ch_*.js` |
| 43.88-50.15 | 98-112 | the map; Cologne | `mp_*.js` |
| 50.15-55.97 | 112-125 | the flood; the brain | `fl_s10.js`, `an_brain.js` |
| 55.97-59.55 | 125-133 | night; her fingers, her foot, her eyes | `aa_s11.js` |
| 59.55-60.00 | 133-134 | the dance again; runs into the first frame | `aa_s1.js` |

## What is documented, what is opinion, what is staging
| In the film | Source |
|---|---|
| Aachen, summer 1374; danced for hours until they fell from exhaustion | Hecker, The Dancing Mania, ch. 1 (transl. Babington) |
| "for half a day" | Limburg Chronicle (Tilemann Elhen von Wolfhagen, ed. Wyss, MGH Deutsche Chroniken 4,1). Caption by the client; the passage itself could not be opened from here, Hecker says "for hours together" |
| pain, a cloth bound tightly round the waist | Hecker: "swathed in cloths bound tightly round their waists". A practice of the time, shown as such |
| visions: a sea of blood, leaping | Hecker: "as if they had been immersed in a stream of blood, which obliged them to leap so high" |
| thought to be possessed; priests, churches | Hecker (Liège, exorcisms) |
| Liège, Trier, Cologne | Hecker; chronicles of the Rhine and Moselle. The map shows places, no route of infection |
| more than 500 dancers in Cologne | Limburg Chronicle and Hecker: "more than five hundred" |
| the flood of the Rhine in 1374 | called the largest on the Lower Rhine in a thousand years (Herget and Meurs 2010; Ngo and others 2023, Journal of Hydrology) |
| extreme stress, mass psychogenic illness | Waller, A Forgotten Plague (a modern explanation; the film says "one theory" and puts a question mark) |
| the exact cause remains unknown | no agreement among historians |

Staging of our own: that all do the same step in time, all named people, the night scene. The views inside the body show normal answers to long effort, no diagnosis of the dancers.

## Credits to put under the video
- Choir: derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
- Anatomical drawings: traced from BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0
- Movement of the fall only: data obtained from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217

## Checked on the delivered file (`check_full.py`)
H.264 High, 1080 x 1920, 60/1, 3600 frames, none equal to the one before; 60.000 s; 93 MB; AAC 48 kHz stereo, -10.8 LUFS, peak -2.2 dBFS, no offset against the master. Every cut falls on a beat (the one at 57.10 s on a half beat) within one frame. Pulse of the silent picture in the dance scenes 132 to 134 BPM (music 134). Last frame to first: an ordinary step of the movement.
Not checked: by ear, at playback speed, or by a physician.

## Build
```bash
export NODE_PATH=$(npm root -g)
python3 make_beats.py                                  # the finished music as numbers for the picture
cd film && python3 tools/render_parts.py /tmp/aa 0 60 4 && python3 tools/render_parts.py /tmp/aa list
bash tools/deliver_full.sh /tmp/aa/list.txt            # joins, lays the music under it, checks the file
```
