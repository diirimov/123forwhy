# THE DANCING EPIDEMIC OF AACHEN (1374): three 15-second music previews

Phase 1, music only (`../../BRIEF_MUSIC.md`). Waiting for the selection: no full track and no animation before it.
48 kHz / 24-bit stereo, exactly 15.000 s, with the narrator (Kokoro bm_george). Plain cuts of longer pieces: no ending, fade or final hit.

| File | BPM | Drop | Narrator | Loudness / true peak | Idea |
|---|---|---|---|---|---|
| `AACHEN_V1_CURSED_FESTIVAL.wav` | 136, light swing | 5.29 s | 0.74 to 5.26 s | -10.9 LUFS / -2.3 dB | D dorian with C#, G#, Eb. Fiddle turns around its note and leaps, recorder answers; turning wheel, strummed lute, claps, stamps, rubber bass |
| `AACHEN_V2_DANCE_OF_POSSESSION.wav` | 134, straight | 5.37 s | 0.82 to 5.34 s | -11.0 / -2.3 | E phrygian. Women sing a slow "Aaah" figure under the voice; at the drop the figure becomes a 3+3+2 hook. Rolling bass, low bowed answer, old bells, frame drums, breathing |
| `AACHEN_V3_THE_ENDLESS_DANCE.wav` | 138, slight swing | 5.22 s | 0.66 to 5.19 s | -10.8 / -2.3 | A minor with D#. Galloping frame drums, stamps, octave-jumping bass, lyre and strumstick; the fiddle asks on A and answers a step higher, from bar 5 an octave up; reed pipe over it |

Also here: `*_MUSIC_ONLY.wav` (no narrator), `continuous/` (the same pieces going on for 12 bars after the drop, about 26 s),
`stems/` (FLAC, the whole continuous piece; they add up to the mix before the soft clipper and limiter), `cues/*_BEATMAP.json/.csv`
(bpm, drop, bars, beats, kicks, claps, stamps, every melody and bass note, the narrator's words), `samples/` (the recordings used).

## Checks (the machine that made these cannot hear: the ear test is yours)
| | V1 | V2 | V3 |
|---|---|---|---|
| Speech recogniser, plain and phone speaker | word for word | word for word | word for word |
| Same with street noise added | word for word | "plague" heard as "player", "In" lost | "In" lost, "collapse" |
| Tail at 15 s (`check_music_preview.py`) | full energy | full energy | full energy |
| Listener model, "makes you dance" minus "background music" | +2.3 | +9.8 | +1.5 |
| Grit (house guide about -21 dB, higher = rougher) | -19.0 | -21.6 | -16.8 |
| Closed "Mmm" in the women's voices (50 ms steps) | | none found | |

## Known weak spots
- V1: the sound classifier still partly takes the fiddle's opening figure for a horn (violin 29, horn 21).
- V3: the roughest of the three; the grit is in the fiddle strokes.
- V2: the classifier calls the women "opera / classical". Their vowel is open throughout.

## What is real and what is built
Real recordings: violins, violas, cellos, recorders, oboe (as the town piper's shawm), lyre, strumstick (the lute), tubular bells,
frame drums, rope drum, tambourine, shakers, hands, feet, women's choir. No free hurdy-gurdy recording was found: it is two or three
bowed strings held like a wheel with a driven copy as the buzzing bridge. The breathing is the air noise of a recorder player with the
note removed (not a recorded person breathing, and not a synthesised voice). Synthesised: kicks, basses, part of claps and hats.

**Credit line for the video description if V2 is chosen:** Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018),
CC BY 4.0, https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok). Everything else is CC0 (VCSL, VSCO-2-CE,
sfzinstruments body_percussion, cithara-barbarica).

## Studied first
Dancing Plague 1518, Kuru, Tetanus, The Deadly Smile, Scrofula, and the newest engines (Jiao Qi, Great Lafayette). No "Saint Anthony's Fire"
or "Demonic Faces" project was found in the repository's branch or folder names. A second reader of the scores found no melody matching
a known tune (from memory, not a database); it did find V3's first hook repeating V1's figure and two note clashes, which were rewritten.

## Rebuild
`pip install numpy scipy soundfile numba pyloudnorm && cd source && python3 render.py` (needs only `../samples` and `../narration`).
Scores: `source/v1_festival.py`, `v2_possession.py`, `v3_endless.py`; instruments: `aachen.py`. To extend the chosen one, lengthen its
`FORM` and the bar count in its `Clock`; `continuous/` already holds 12 bars after the drop.
