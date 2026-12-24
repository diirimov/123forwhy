# THE REAL VICE CITY

68-second illustrated true-crime short: Willy Falcon and Sal Magluta, the powerboat champions Miami called the Cocaine Cowboys. 1080x1920, 60 fps, 68.000 s.

| File | What |
|---|---|
| `THE_REAL_VICE_CITY.mp4` | the film |
| `THE_REAL_VICE_CITY.wav` | the film's sound: the song, the one spoken line, quiet effects (48 kHz, 24-bit) |
| `THE_REAL_VICE_CITY.jpg` | the cover; title and faces measured inside Y = 240-1680 |
| `BRIEF_MUSIC.md`, `BRIEF_FULL_PRODUCTION.md` | the briefs; `FEEDBACK_LOG.md` the user's verdicts |
| `FACTS.md` | every fact in the film with its source, and what the film deliberately does not say |
| `music/full/` | the song, its score, stems of times, samples, checks (`music/full/README.md`) |
| `music/demos/` | the three demos of stage 1 (C was approved) |
| `film/` | everything the film is made of (`film/README.md`, `film/FILM_PLAN.md`) |

## The idea
We begin inside an invented video game of 2002 on a boy's television and fall through the glass into the real city twenty years earlier. Two friends win everything: races, money, even their trial. Then the real rules arrive. The film ends on the same television: the little man in the game stands up again; the man in the cell does not. **NO RESPAWNS IN REAL LIFE.**

The picture is seductive only as long as the two men believe in it. Each time the law or the bill arrives, the colour drains and the band stops dead (11.30, 40.00, 51.30). The people who paid are shown with respect: a mother at a window at four in the morning, 621 candles, a tired doctor, an empty chair. No drug is seen being used, packed, hidden or carried; no routes, no methods, no weapons, no bodies. The men are not presented as models for any game character, and nothing of the game's artwork, logo or characters is used.

## Music to picture
| Time | Music | Picture |
|---|---|---|
| 0.00 | whistle, guitar, gallop | the game on the television; money ticks on the notes |
| 2.26 | | through the glass: pixels turn into paint |
| 3.40 | trumpets climb | "Cocaine Cowboys": the two turn to us, the headlamps light |
| **4.35** | **drop** | Ocean Drive; the title strikes letter by letter on the trumpet |
| 6.95 | piano accent | a domino hits the table |
| 8.70 | | match cut: the school photograph becomes the two men |
| 11.30 | whip, silence | the stand-off: eyes, eyes, a hand on the throttle |
| 12.17 | race theme, a third higher | the boats leap from wave to wave |
| 17.39 | highest note | the trophy; in its metal it is already night |
| 20.87 | bass figure | seventy-five tons rise out of the bay, brick by brick with the tune |
| 25.2 | strings run down | red and blue light on a glass; the lamps go out in groups |
| 26.09 | whistle alone | four in the morning; one lit window |
| 33.04 | the figure that will not let go | the ledger, the thread, the lens |
| 40.00 | whip, silence, two clicks | the arrest |
| 40.87 | the tune on tiptoe | the trial, first as a drawing |
| 46.96 | snare roll, then nothing | a fly, eyes, throats, a sheet of paper |
| **47.83** | **D major, for the only time** | NOT GUILTY |
| 51.30 | the wrong chord | an envelope in a kitchen drawer |
| 52.17 | last chorus, a tone higher | three jurors, one foreman, two verdicts |
| 59.78, 61.52 | iron doors | 205 years; 20 years |
| 62.61 | the first theme returns | "In a game, you start again." |
| 66.96 | last chord | the picture collapses to a line, a dot; the whip takes the dot |

## Checks on the delivered file (measurements and stills; nobody has listened to it or watched it play)
- 4080 frames, picture and sound both 68.000 s, no decoding errors; the film's sound is the WAV (offset 0 samples, correlation 0.9999).
- -14.0 LUFS, peak -2.7 dBFS after AAC. A speech recogniser hears the opening line word for word, over the music.
- At most 2.5 flashes in any second (limit 3; `film/tools/flash_check.py`). The first render reached 3 at the long-lens photographs, which were then made darker.
- No one-frame jumps except the prison gate, which runs. One hand that jumped (the court artist, 41.5 s) was corrected.
- `film/CONTACT_SHEET.jpg`: 48 frames of the delivered film.

## Rebuild
See `film/README.md` and `music/full/README.md`. Nothing needs a download except the narrator's voice model (Kokoro).
