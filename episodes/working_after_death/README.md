# WORKING AFTER DEATH

**Stage 3, the full episode: `WORKING_AFTER_DEATH_FINAL.mp4`** (67.067 s, 4024 frames, 1080x1920, 60 fps) and `WORKING_AFTER_DEATH_COVER.jpg` (1080x1920). Sources in `film_full/` (`README.md`, shot list with every bar in `FILM_PLAN_FULL.md`), song `WORKING_AFTER_DEATH_FULL_SONG.wav`. Its first 900 frames and its first 15.000 s of sound are the approved demo itself.

Stage 2, animation demo: `WORKING_AFTER_DEATH_15S_DEMO.mp4` (15 s, 900 frames), sources in `film/`. Approved 2026-12-26 and locked.

Stage 1, audio demo: `WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav` (15.000 s, 48 kHz / 24 bit stereo, -12.2 LUFS, -1.3 dBTP). Approved 2026-12-26 and locked.

## What the two supplied files have in common, and what they do not
| | Original | Egyptian adaptation |
|---|---|---|
| Tempo, length | 136.00 BPM, 65.32 s | the same, on the same grid |
| Tune | D5 A4 D5 A4 / Bb4 A4 G4 F4, answered by A4 G4 Eb4 D4; 4 bars over D, D, G, A-D | the same tune and chords |
| Groove | four on the floor, sub rolling between the kicks, clap on 2 and 4, offbeat hats | doum-tek pattern (doum on 1 and 3), nothing below 75 Hz between the doums |
| 20-120 Hz / 6-16 kHz | -17 / -35 dB | -23 / -44 dB: thinner and darker |
| Drop | 3.53 s | 3.53 s, too early for the hook |

## What was changed
| Time | |
|---|---|
| 0.00 | bars 1 and 2 of the Egyptian track, stepped back under the voice |
| 0.14 - 3.92 | the hook, Kokoro bm_george, one take, never stretched; "work" on the downbeat at 3.53 s |
| 3.53 | one added bar: the track's own lead-in to its second drop (its bar 29), climbing A - Bb - C# with a slide up to D; darbuka roll; a sixteenth of near silence |
| **5.294** | **drop**, on that same D. The Egyptian track from its first drop on, uncut |
| 15.000 | plain cut while the music plays on |

Added from the drop on: soft kick and rolling sub (the groove of the original), claps, riq, darbuka, finger cymbals, frame drum, and a qanun on the tune (octave higher from 12.35 s). The Egyptian file itself is only equalised, its drums are 2 dB up. Nothing is re-pitched or re-timed.

## Editing it
`audio/input/` the two supplied files, untouched. `audio/stems/` one FLAC per layer, all starting at 0, summing to the mix before the limiter. `audio/source/build.py`: `CFG` holds every level, `EDIT` the order of bars, `WORDS` the narrator's word levels.
Rebuild: `pip install numpy scipy soundfile pyloudnorm numba`, then `python3 audio/source/build.py` (10 s, bit-identical); `check.py` prints the measurements. 
`separate.py` made `stems/_separated_egypt_drums.flac` (KUIELab MDX-Net model from the UVR release). Percussion samples: VCSL, CC0. Qanun and kick: `egypt_inst.py`, `dsp.py`, frozen copies from THE TEN PLAGUES OF EGYPT.

## The whole song (67.067 s, 136 BPM, 38 bars)
`audio/source/build_full.py` -> `WORKING_AFTER_DEATH_FULL_SONG.wav` and `audio/stems_full/`; `check_full.py` measures it. 0-15.000 s are the approved samples. Up to 17.2 s the song is the same take the demo was cut from; there it crosses in a third of a second into a new render of the same music. The Egyptian track runs on uncut to its own last note, at its own speed. The added layers (kick, sub, claps, percussion, qanun) follow its form: main tune 5.3-33.5, break 33.5, second theme on D A G A 35.3 (no qanun there, the track keeps its own tune), break with the climbing notes 49.4, main tune again 52.9, last hits 63.5, last note 66.2.

## History
The dead were called up in the Field of Reeds to till the land, water the banks and carry sand "from east to west"; a spell on the shabti makes it answer "Here I am". Rich burials of the later periods could hold a full set of 401: 365 workers, one for each day, and 36 overseers, one for every ten. Our invention: Khu himself, the jackal overseer, the list, a poor man's shabti calling others for help, and shabtis that make shabtis.
