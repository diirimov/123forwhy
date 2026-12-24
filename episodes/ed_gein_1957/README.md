# ED GEIN (1957)

One-minute illustrated horror-disco short, second episode of the MONSTERS series after GACY: the small, shy man a whole town knew, what was found in his house in November 1957, and the three films that came out of it. 1080x1920, 60 fps, 60.000 s, built as a loop.

| File | What |
|---|---|
| `ED_GEIN.mp4` | the film |
| `ED_GEIN.jpg` | the cover (title, face, lamp and shadows inside Y = 240-1680) |
| `ED_GEIN.wav` | the film's sound: the supplied track, the narrator, quiet effects |
| `BRIEF.md`, `FEEDBACK_LOG.md` | the brief, condensed; what the client said |
| `music/Clockwork_Dolls_132_original.mp3` | the supplied track, untouched |
| `film/` | everything the film is made of |

## The idea
We never see what he did. We see boards, graves, an empty shop, and the face of the man who holds the flashlight. No gore, no body, no remains, no weapon in use. The film stands with the ordinary people; Bernice Worden is shown alive and kind, Mary Hogan by an empty place and an apron.

**One lamp, one shadow.** In the hook his single shadow becomes three; in bars 29-31 those three shadows are Psycho, The Texas Chain Saw Massacre and The Silence of the Lambs.
**Loop:** in the last bar the film in the cinema melts from the middle, and behind the picture is the window from the first shot, with the real man in it: frame 0.

## Sound
- **Track:** 132 BPM, 33 bars, exactly 60 s, not cut, not re-timed. Two changes, both for the picture: bar 9 is muffled (we are shut in the sealed room; it closes on the last hammer blow and opens with bar 10), and the band stops dead for three 16ths after the three hits of bar 23 (the sheriff's flashlight falls). Ducked 4.5 dB under the spoken line, one fixed gain of -0.4 dB, effects laid over it. `film/audio/mix_report.txt` lists every effect with time and level.
- **Narrator:** "This man inspired horror movies for a reason." Kokoro, the blend made for GACY (`am_onyx` 72 %, whispering `af_nicole` 28 %), slow, 0.7 semitones lower, a whispered double under it. "horror" falls on beat 2 of bar 2, "reason" on beat 2 of bar 3; it ends at 4.66 s, he blows out the lamp, one breath, and the drop at 5.455 s.
- -14.0 LUFS, true peak -1.5 dBTP before AAC.

## Rebuild
```bash
cd film
python3 tools/make_beats.py                                   # the track -> src/eg_beats.js        (numpy, soundfile, librosa)
python3 tools/narrator.py KOKORO_DIR                          # the spoken line                     (kokoro-onnx, pyworld, pyloudnorm)
python3 tools/mix.py                                          # audio/film_mix.wav
node tools/audit.js                                           # shots tile 0..60, captions readable
node tools/look.js film.html out.jpg "0,2.4,4.2,5.2" 360 4    # stills
bash tools/render_segments.sh film.html 3600 OUT 20           # four workers
bash tools/deliver.sh OUT                                     # ../ED_GEIN.mp4
python3 tools/qc_film.py ../ED_GEIN.mp4                       # pops, freezes, black frames, loop
python3 tools/flash.py ../ED_GEIN.mp4                         # flashes per second (photosensitive viewers): stay under 3
node tools/still.js cover.html cover.png 0                    # the cover
```
Story, shot table and rules: `film/FILM_PLAN.md`. The engine: `film/ENGINE_GUIDE.md`. Reusable from this episode: `eg_cast.js` (the plaid cap from every side, light from below on a face `low`, the kerosene lamp `egLamp`, 1950s wardrobe), the window and the film burn in `eg_open.js`, sheets, cards and flashbulbs in `eg_mid.js`, the sets `fa_ to_ ho_ ce_ ta_ mo_`.

## Music to picture
| Time | In the music | In the picture |
|---|---|---|
| 0.45 | second note of the music box | his eyes find us |
| 2.27 / 2.73 / 3.18 | three notes ("horror", "movies") | the flame leaps; one shadow after the other leaves him |
| 4.09 | "reason" | the grin, lit from below |
| 4.60-5.45 | silence | he blows out the lamp; his hand lies down on the glass |
| 5.45 | drop | the farm, crows |
| 11.82-12.27 | three hits | the boy looks at him, the girl looks at him, he looks at us |
| 12.73-14.09 | kick | one hammer blow per beat, one strip of light less |
| 14.55-16.36 | the song is muffled | we are inside the sealed room |
| 19.09-19.55 | three hits | gate, lantern, spade |
| 22.05-23.52 | the 8ths, then the 16ths | nine graves, one after the other, faster and faster |
| 26.36-26.82 | three hits | three men look at the empty place |
| 29.09 | clap | a hand on the bar: they laugh |
| 33.64-34.09 | three hits | nearer, nearer: the receipt book |
| 34.55-45.45 | the music box is gone, a wailing lead | the search |
| 40.91-41.36 | three hits | the sheriff understands |
| 41.48-41.82 | the band stops | the flashlight rolls over the floor |
| 41.82 / 42.50 / 43.18 | kick, bass, kick | three flashbulbs, three pictures |
| 45.45 | everything returns | the press |
| 48.18-48.64 | three hits | three faces that stare |
| 49.09 | kick | fire |
| 55.45-55.91 | three hits | the moth, nearer each time; the last time over her eye |
| 58.18 | last hit | the film burns through: he is still there |

## Facts and dramatisation
Checked against several published accounts by web search on 2026-12-24 (Wikipedia, History.com, Biography, Mental Floss, Collider, Crime+Investigation and others, read as search summaries, not page by page).
**Documented:** a farm outside Plainfield, Wisconsin; odd jobs, often babysat for neighbours; mother died 29 December 1945, her rooms boarded up and left untouched; read death notices; opened graves at night; Mary Hogan, who ran a tavern, disappeared 8 December 1954; he said she was at his house and people took it as a joke; Bernice Worden, 58, disappeared from her hardware store on 16 November 1957; her son was a deputy; the last receipt was for antifreeze; no electricity in the farmhouse; investigators opened graves and found them empty; household things made from remains were found; he confessed to killing the two women; the house burned down 20 March 1958, cause never settled; the three films took part of their inspiration from the case.
**Accounts differ:** the number of graves ("as many as nine"; his own statements were not consistent), the wording of the joke (so the film does not quote it), the legal wording of the 1968 verdict (not in the film), how many people came to look ("thousands").
**Invented for the film:** every face (nobody is a likeness), the rooms and their light, the widow at the grave, the men at the bar, the receipt's layout, the shadows, the sheeted evidence, the writer's study, the cinema.

## Checked on the delivered file (2026-12-24)
3600 frames, 60/1 fps, 60.000 s video and audio, 1080x1920, H.264 High + AAC 320k, 85 MB. -14.0 LUFS, true peak -1.4 dBTP after AAC, sound offset 0 samples against `ED_GEIN.wav`. A speech recogniser reads the hook word for word out of the finished mix. No one-frame pops, no frozen stretch; sudden changes fall on cuts, musical hits and caption fades. At most 2.5 flashes in any one second (limit 3). The last frame joins frame 0 (difference 1.1 of 255). All captions stand at least 1.5 s.
Reviewed as stills, strips and contact sheets, and by measurement. Nobody has watched it in motion or listened to it yet.
