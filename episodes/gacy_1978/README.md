# GACY (1978)

One-minute illustrated horror-disco short about how John Wayne Gacy deceived everybody around him. 1080x1920, 60 fps, 60.000 s, built as a loop.

| File | What |
|---|---|
| `GACY.mp4` | the film |
| `GACY.jpg` | the cover (title, face and all key elements inside Y = 240-1680) |
| `GACY.wav` | the film's sound: the supplied track, the narrator, quiet effects |
| `BRIEF.md` | the brief, condensed |
| `music/Rearview_136_original.mp3` | the supplied track, untouched |
| `film/` | everything the film is made of |

## The idea
We never see what he did. We see the distance between his face and what was under his floor. The film stands with the ordinary people; the victims are shown through absence and light (footprints that end, 33 porch lights). No gore, no violence, no weapon, no remains.
"The clown was never the disguise. The neighbor was."

**Loop:** it ends in our own dark hallway with three knocks at the door and the question "Would you open the door?"; the camera goes into the peephole, and there is frame 0: him, on the porch.

## Sound
- **Track:** 136 BPM, 34 bars, exactly 60 s, not cut, not re-timed. Changes: ducked 4.5 dB under the one spoken line (0.16-4.07 s), one fixed gain of -0.3 dB, effects laid over it. `film/audio/mix_report.txt` lists every effect with its time and level.
- **Narrator:** "This is Gacy, you should fear him." Kokoro, a blend of `am_onyx` (72 %) and the whispering `af_nicole` (28 %), slow, 0.7 semitones lower, with a whispered double under it. "Gacy" ends on the hit of bar 2; "him" ends on the first tom (3.74 s); four toms, a breath, and the drop at 5.294 s.
- -14.0 LUFS, true peak below -1.3 dBTP before AAC.

## Rebuild
```bash
cd film
python3 tools/make_beats.py                                   # the track -> src/gc_beats.js        (numpy, soundfile, librosa)
python3 tools/narrator.py KOKORO_DIR                          # the spoken line                     (kokoro-onnx, pyworld, pyloudnorm)
python3 tools/mix.py                                          # audio/film_mix.wav
node tools/audit.js                                           # shots tile 0..60, captions readable
node tools/look.js film.html out.jpg "0,3.6,4.6,6.5" 360 4    # stills
bash tools/render_segments.sh film.html 3600 OUT 20           # four workers
bash tools/deliver.sh OUT                                     # ../GACY.mp4
python3 tools/qc_film.py ../GACY.mp4                          # pops, freezes, black frames, loop
node tools/still.js cover.html cover.png 0                    # the cover
```
Story, shot table and rules: `film/FILM_PLAN.md`. The engine: `film/ENGINE_GUIDE.md`. Reusable from this episode: `gc_cast.js` (coats cut on the body, ties, the clown, two faces on one skull with a moving border), the peephole lens in `gc_open.js`, `gc_mid.js` (lamp, cloth), the sets `dy_ nt_ hs_ dw_ en_`.

## Music to picture
| Time | In the music | In the picture |
|---|---|---|
| 1.76 | the wrong note of bar 2 | his smile stays, his eyes do not; he leans in |
| 3.74 / 4.08 / 4.40 / 4.63 | four toms | the bulb dips / goes out: the grin / goes out: the clown / dies |
| 5.29 | drop | his own front door; the shadow on the path is not his |
| 12.35 | second phrase | a balloon bursts; the clown |
| 17.65, 18.31 | two hits | the brush pulls the corners of the mouth into points |
| 18.53-19.41 | snare roll | the grin opens, step by step |
| 25.92-26.47 | the music stops | the footprints stop |
| 31.76 | hit | the furnace starts |
| 33.09-33.53 | the music stops | he looks at the floor under his shoes |
| 33.53-45.88 | only kick and bass | down: the house in section, the hatch, one numbered stake per kick, 33 lights |
| 45.88 | the riff returns | the lamp swings: man, clown, man, clown |
| 53.60 / 54.04 / 54.49 | riff | three barred doors |
| 57.35-58.24 | snare roll | one front door per 16th |
| 59.28 / 59.50 / 59.72 | silence | knock, knock, knock |

## Facts
Checked against several published accounts by web search on 2026-12-23 (Wikipedia itself could not be opened from the build machine). Contractor in Norwood Park Township beside Chicago; popular parties; performed as a clown at children's parties; hired young men. December 1978: a boy of 15 told his mother he was going to see a contractor about a job. Police watched Gacy round the clock; he invited officers in to eat; one of them noticed the smell when the heating came on; second search warrant 21 December. 33 murders, 26 victims in the crawl space; the Cook County Sheriff lists five who still have no name. He drew a plan of the crawl space for the police. Convicted of all 33 murders in 1980. House demolished in April 1979.
Reported, not certain: "Clowns can get away with murder" is quoted by officers who watched him, with varying wording and setting. The pointed corners of his clown make-up are described in many accounts that seem to share one source.
The boy, his mother, the officers, the neighbours, the clown pictures and the rooms are invented and copy nobody.

## Checked on the delivered file (2026-12-23)
3600 frames, 60/1 fps, 60.000 s, H.264 High + AAC 320k, 82.8 MB. -14.0 LUFS, true peak -1.5 dBTP after AAC, sound offset 0 samples against `GACY.wav`. A speech recogniser reads the opening line word for word out of the finished mix. No one-frame pops, no frozen stretch, no gap in the shot table; sudden changes fall only on cuts and musical hits. The last frame joins frame 0 (difference 1.4 of 255). All captions stand at least 1.2 s.
Reviewed as stills, strips and contact sheets, and by measurement. Nobody has watched it in motion or listened to it yet.
