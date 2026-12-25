# The full episode, 0:15.000 to 1:06.467
Every frame is a pure function of `t` (HTML5 canvas in headless Chromium). Shots, music, facts: `STORYBOARD.md`. The song bar by bar: `SONG.md`. Engine: `ENGINE_GUIDE.md`. Rules for painters: `PAINTERS.md`.

## Rebuild
```bash
export NODE_PATH=$(npm root -g)
python3 tools/render_rest.py OUT --workers 3        # frames 900 to 3987 in 55 pieces, each browser loads one place (about 25 min)
python3 tools/assemble.py OUT                       # encodes them once, puts them behind the COPIED stream of the approved opening, lays the song under both, checks everything
python3 tools/assemble.py --join-only               # only the last step, from the two mp4 files in the repository
node tools/cover.js                                 # the cover, with its safe-zone check
python3 tools/qc_film.py ../THE_FIRST_FAVELA.mp4; python3 tools/flash.py ../THE_FIRST_FAVELA.mp4
node tools/look.js "film.html#30.6,34.0" out.jpg "31.7,33.3" 420 2      # stills; the range keeps memory low
```
Frames 0 to 899 are never rendered from here. `src/tp_shots.js` is the opening's file carried on from 15.000 to 15.692; at frame 899 it draws the same pixels as the locked source (largest difference 0).

## Who painted what (`src/<x>_set.js`, `src/<x>_shots.js`, pages in `lab/`)
`tp` the first post goes on · `bd` the chain of hands, the first house · `wr` the war · `lf` morning, water, the edge of the light · `kt` the kite, the string · `ct` the letter, the avenue, the climb · `gr` the hill is built · `sp` the word, the country, the door · `rf` the rooftop, the meeting, the loop. Shared: `ff_*` (opening), `fc_cast.js` (19 more people), `fc_text.js` (captions, labels, years), `fb_beats.js` (the song's events).

## Sync, the main points
| time | music | picture |
|---|---|---|
| 15.231 | kick | the last blow; the drawing of light bursts into fireflies |
| 15.69-16.39 | the climb, long shout | a plank goes from hand to hand up the hill, on 16.385 it is held out to Ben |
| 17.54, 18.46 | snare, the hill laughs | the zinc roof bangs down; a goat stands on it |
| 19.39-21.2 | the tune walks down, boots | the shadows of soldiers march down the wall behind the lamp |
| 23.77 | long low shout | the look between Ben and the woman of Canudos |
| 26.77 | A major | sunrise has turned the hill in Bahia into the hill in Rio |
| 27.12, 27.46 | tune | two hammer blows on the board MORRO DA FAVELA |
| 32.31-34.04 | four rising notes | the kite jumps, falters, catches, climbs |
| 34.15 34.50 34.85 | three blows | stamp, seal, fist |
| 36.00 36.35 36.69 | three blows | pickaxe, plaster, the wall comes down |
| 40.62 | held breath | Up. Nothing moves |
| 41.54 | second drop | everybody builds |
| 45.23-46.58 | the long shout | the hill lights up house by house to the crest |
| 52.62 52.96 53.31 | tune | notice, plan, spray can |
| 54.46 and on | one note each | seven people step out |
| 57.0 57.9 58.8 59.8 | long notes | the string goes on to the next child |
| 62.54, 62.89 | tune | the sheet lifts; the same face twice |
| 65.54 | last hit | the past is gone, the first picture of the film is back; the last frame runs into frame 0 |

## Documented, told, invented (sources in `../HISTORY.md`)
**On record:** people lived on this hill decades before 1897; married soldiers from Canudos settled among them; wood, zinc and kerosene tins; the camp on the hill called Favela; Canudos burned; the name; the letter of the 10th district's officer of 4 November 1900 that proposes demolition and counts not one gas lamp; protests over water; the demolitions downtown and the avenue opened in November 1905; 839 homes in the census of 1920; favela as a common word by the 1920s; removal plans of 1927 and the marked houses of the 2010s; 12,348 favelas and urban communities in the census of 2022.
**Invented:** every person, the paper, the pay window, the plank, the kite and its string, the meeting at the end, all single scenes. The film marks its documents with small labels (BAHIA, OCTOBER 1897 / POLICE LETTER, 1900 / DOWNTOWN RIO, 1905) and with the census years in the captions; people are never named.
**Left out on purpose:** that this was the first favela of all, that the hill was empty, that houses were promised or permission was given, numbers of dead, that samba was born here. The hook says "famous", which is what the sources carry.
**Limits:** the researcher worked from search extracts, because the full pages were blocked here. The sentence that residents worked in the city below is plausible from the sources (workers' quarter, port and quarry next door) but not documented in detail for this hill.

## Checked on the finished file (`THE_FIRST_FAVELA.mp4`, 164.7 MB)
- 1080x1920, H.264 High, 60/1 constant, 3988 frames, every step exactly 1/60 s, 66.467 s; AAC 320k, 48 kHz. Both tracks start at 0.000.
- **The opening:** its video stream is copied, not encoded again. 900 of 900 decoded frames are bit for bit those of the approved file. The sound of the first 15 s: no shift, correlation 0.99988, same level (-0.01 dB) as the approved Version B file.
- The join: the step from frame 899 to 900 is as large as its neighbours (4.9 between 4.8 and 3.5 of 255).
- The loop: last frame to frame 0 is an ordinary step (3.6; frames 0 to 1: 3.0).
- No one-frame pops, no freezes, no dark or blank frames (darkest frame 38 of 255). Frame-wide changes of brightness only at cuts and entrances, at most 3 in any second (limit 6).
- -12.1 LUFS, true peak -2.6 dBFS.
- Captions: at most two lines, 1.7 s or longer (the held breath "Up." 0.9 s), all inside y 1290-1490.
- Looked at as stills and motion strips only. Nobody here has watched it at playing speed or listened to it.
