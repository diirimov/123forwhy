# The opening preview, 0-15 s
Every frame is a pure function of `t` (HTML5 canvas, headless Chromium). Plan: `FILM_PLAN.md`; engine: `ENGINE_GUIDE.md`; rules for painters: `PAINTERS.md`.

## Shots and music (130 BPM; `st(bar, step)` in `src/jf_base.js`)
| time | picture | what the music does to it |
|---|---|---|
| 0.00-0.92 | a rooftop today: Beto and Lua dance, Cida claps, Davi flies a kite, some 700 houses behind them | palms meet on .35, hips on .69; bulbs and windows light on the notes |
| 0.92-1.85 | Beto, close: the laugh turns to wonder, his head goes to the hill | the head turns across the accent at 1.27 |
| 1.85-3.69 | the hill grows younger over his shoulder: 2026, 1980, 1950, 1925, 1905, 1897 | a wave of houses leaves on each clap and note: 2.19, 2.54, 2.77, 3.12, 3.46 |
| 3.69-4.62 | a sheet blows across Beto's face; when it has passed, Ben stands there in 1897 | the silhouette changes on the cloth; his eyes open before the drop |
| 4.62-6.46 | the drop: the ship, the quay, the soldiers walk at us; the title is nailed up | steps on the kicks, a letter on each sixteenth |
| 6.46-7.39 | Ben, Anselmo and Tiao; a hand on a shoulder | the hand lands on 6.81 |
| 7.39-8.31 | the feet: split boot, sandals, bare feet | every foot on a beat |
| 8.31-10.15 | the pay window: he pushes his claim in, the clerk lowers the shutter | the shutter drops in steps with the tune |
| 10.15-11.08 | three faces fall, one after the other | focus moves on 10.62 and 10.85 |
| 11.08-12.00 | the wind takes the paper; behind the street the sun finds the hill | the paper leaps on the five squeaks of the cuica |
| 12.00-13.85 | they climb the hill, past people who already live there | steps on the kicks |
| 13.85-15.00 | the first post; each blow draws in light what will stand here | the mallet lands on 13.85, 14.31, 14.77. The song runs on: a cut out of a longer track, no ending |

## Rebuild
```bash
export NODE_PATH=$(npm root -g)
bash tools/render_film.sh OUT            # 900 frames in 15 pieces, each browser loads one location
bash tools/deliver.sh OUT                # joins them, lays the approved wav under them (AAC only)
python3 tools/qc_film.py ../THE_FIRST_FAVELA_OPENING_PREVIEW_15S_1080P60.mp4
python3 tools/flash.py ../THE_FIRST_FAVELA_OPENING_PREVIEW_15S_1080P60.mp4     # frame-wide flashes per second
node tools/look.js film.html#4.7,8.2 out.jpg "4.85,6.1,7" 420 3     # stills; the range keeps memory low
```
Do not open the whole film in several browsers at once: four of them ran out of 16 GB of memory here.
Song clock and events: `src/ff_beats.js` (`tools/make_beats.py`, from the score in `music/demos_abc/source`). People: `src/ff_cast.js`. Words: `src/ff_text.js`.
Locations: `lj` rooftop, `hl` hill, `pt` port, `gw` pay window, `tp` street and first post (`src/<x>_set.js`, `src/<x>_shots.js`, pages in `lab/`).

## History
Sources read as search results, not as full texts:
https://en.wikipedia.org/wiki/Morro_da_Provid%C3%AAncia · https://artsandculture.google.com/story/the-war-of-canudos-in-the-fl%C3%A1vio-de-barros-collection-museudarepublica/nQUhhdQAZ11aDg?hl=en-US · https://diariodorio.com/historia-do-morro-da-providencia/ · https://tmoy.apublica.org/?p=741 · https://www.redalyc.org/journal/2850/285075421031/285075421031.pdf
- **Held by the sources:** soldiers back from the Canudos war (1897), many with families, waited in Rio for pay and housing they had been promised, and settled on the hill behind the War Ministry. It was called Morro da Favela, after a hill at Canudos and the plant that grew there; today it is Morro da Providencia. The word later spread to other settlements.
- **Disputed:** whether they had permission to build, and how much of the story is a founding legend. People already lived on the hill: the film shows five cabins and neighbours before the soldiers come. The hook says "famous", not "first".
- **From general knowledge, no source found that describes it in detail:** the uniforms (dark blue tunic, red collar and cuffs, red or drill trousers, kepi, leather hats, sandals), the rifle, the ship and the quay.
- **Invented:** all persons, the ship AURORA, the pay window scene, the paper, the wind, the single first post; the years between 2026 and 1897 show a growing hill, not a survey of it. Lettering is in modern spelling.

## Checked on the delivered file
900 frames, 60/1, 15.000 s, 1080x1920; the sound is the approved wav (AAC, no delay, same level, -12.2 LUFS, peak -2.6 dBFS); no one-frame pops, no freezes, no black frames; frame-wide brightness changes only at the cuts, at most two in any second. Looked at as stills and strips only: nobody has watched it at playing speed or listened to it here.
