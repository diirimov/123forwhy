# THE DANCING EPIDEMIC OF AACHEN, 1374: the full film

`../AACHEN_FULL_V1_1080P60.mp4` (60.000 s, 1080 x 1920, 60 fps) and `../music/full/AACHEN_FULL_SOUNDTRACK_V2.wav`. Order: `../BRIEF_FULL_FILM.md`. Plan on the beats: `FILM_PLAN.md`. The dance is the approved one of `../dance_test_v4/` (copied, `motion/`); music `../music/full/README.md`.

## Scenes
| Seconds | Beats | Scene | Files |
|---|---|---|---|
| 0.00-3.13 | 0-7 | LIESBETH dances and begs for help; behind her the others, the same step | `aa_s1.js` |
| 3.13-8.06 | 7-18 | the five; on every beat the dance takes another row of onlookers; the feet on the stones; the whole square | `aa_s2.js` |
| 8.06-12.99 | 18-29 | the sun jumps on with every beat, the stalls close, people gather; the same woman at three hours | `aa_s3.js` |
| 12.99-19.25 | 29-43 | inside the body: leg, heart, lungs | part `s4` |
| 19.25-25.07 | 43-56 | she fights for air; BRUNO weakens and falls, nobody loses the beat | `aa_s5.js` |
| 25.07-30.00 | 56-67 | TILL's belly, the view inside, the cloth round the waist | `aa_s6.js`, part `in` |
| 30.00-38.06 | 67-85 | the sea of blood; beat 81: dry stones | part `s7` |
| 38.06-43.88 | 85-98 | the priests, the church, the shadows | part `s8` |
| 43.88-50.15 | 98-112 | the map; Cologne | part `s9` |
| 50.15-55.97 | 112-125 | the flood; the brain | parts `s10`, `br` |
| 55.97-59.55 | 125-133 | night; her fingers, her foot, her eyes | `aa_s11.js` |
| 59.55-60.00 | 133-134 | the dance again; runs into the first frame | `aa_s1.js` |

## What is documented, what is opinion, what is staging
| In the film | Source |
|---|---|
| Aachen, summer 1374; danced for hours until they fell from exhaustion | Hecker, The Dancing Mania, ch. 1 (transl. Babington) |
| "for half a day" | Limburg Chronicle (Tilemann Elhen von Wolfhagen): they danced "half a day" in one place |
| pain, a cloth bound tightly round the waist | Hecker: "swathed in cloths bound tightly round their waists". A practice of the time, shown as such |
| visions: a sea of blood, leaping | Hecker: "as if they had been immersed in a stream of blood, which obliged them to leap so high" |
| thought to be possessed; priests, churches | Hecker (Liège, exorcisms) |
| Liège, Trier, Cologne | Hecker; chronicles of the Rhine and Moselle. The map shows places, no route of infection |
| more than 500 dancers in Cologne | Limburg Chronicle and Hecker: "more than five hundred" |
| flood and hardship on the Rhine, extreme stress, mass psychogenic illness | Waller, A Forgotten Plague (a modern explanation; the film says "one theory" and puts a question mark) |
| the exact cause remains unknown | no agreement among historians |

Staging of our own: that all do the same step in time, all named people, the night scene. The views inside the body show normal answers to long effort, no diagnosis of the dancers.

## Build
```bash
export NODE_PATH=$(npm root -g)
python3 make_beats.py                                  # the finished music as numbers for the picture
cd film && python3 tools/render_parts.py /tmp/aa 0 60 4 && python3 tools/render_parts.py /tmp/aa list
bash tools/deliver_full.sh /tmp/aa/list.txt            # joins, lays the music under it, checks the file
```
