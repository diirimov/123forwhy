# THE BORROWED EYES: three 15-second hooks (phase 1, music only)

| | File | BPM | Key | Feel | Hook |
|---|---|---|---|---|---|
| 1 | `BORROWED_EYES_V1_FELINE_GROOVE.wav` | 134 | C# minor (blues flat 5) | swing .55 | slink, crouch, pounce: `G# G F# / C# C# B`, and a real cat sings the missing last note, `E` |
| 2 | `BORROWED_EYES_V2_SOMETHING_IS_WATCHING.wav` | 136 | G minor (flat 2) | straight | two pairs of eyes: `G G Ab G / C# C# D ?`. The `?` climbs one step closer each time: G, Bb, C, Eb, F, F#, and G on the last hit |
| 3 | `BORROWED_EYES_V3_THE_WRONG_EYES.wav` | 128 | G major | swing .60 | `D G B A`, answered by a copy with exactly one wrong note, a different one each bar |

48 kHz, 24-bit stereo, 15.000 s, all at -9.5 LUFS and -1.4 dBTP. MP3 (320 kbit/s) in `previews/`. V3 is a seamless loop: its end runs into its start.
`cues/*_BEATS.json` holds every note, chord, kick, section and cue with its time.

## What was taken from the best tracks
From KURU, TETANUS, DANCING PLAGUE, Toxic London and Jake Leg (code and masters, on their own branches):
- full beat and hook on the first sample; no intro;
- a kick with a long tuned tail near 49 Hz, bass in the gaps between kicks, octave pops;
- a short motif with one "wrong" note, a planned hole, and a signature sound that fills the hole (Kuru's laugh; here, the cat);
- real percussion recordings, light swing, a stop that is paid off on the next downbeat.

DEMON FACE SYNDROME is not in this repository on any branch, so it could not be studied.

## Form
| Bars | V1 | V2 | V3 |
|---|---|---|---|
| 1-2 | full beat, hook, cat | hook, kick, offbeat bass; a voice that starts human and ends as a cat | tune (marimba, music box), wrong copy (clarinet) |
| 3-4 | claps, chords, congas; turn | **drop at 3.53 s**: rolling bass, brake drum, human and cat chops | claps, piano, bongos |
| 5-7 | harmony; the cat learns part of the hook | a person sings the lower pair, a cat the upper | the instruments swap places |
| 8 | band stops, cat alone, final hit | phrase stops, human into cat, final hit | unison at last, one wrong note, two knocks, loop |

## Cat and voice
The cats and the human "ah" are real CC0 recordings, tuned by at most about four semitones (`../samples/README.md`: sources, licences and
**one thing to do before release**). The purr is synthesised: three pulses per 16th note, 26.8 per second, the rate of a real cat.

## How they were checked
By measurement and by reading the score, not by ear: loudness, peaks, groove and low end against the older masters (`source/be_qa.py`,
`source/groove.py`), tuning of every lead, clashes between parts, mono and phone-band balance. The melodies were compared with
143 melody lines from earlier tracks (`source/be_similarity.py`). The first hooks of V1 and V2 were too close to KURU and Toxic London and
were rewritten. V1 reads slightly high on the house grit check (-19.7 dB, target -20.5); the source is mainly the cat's own voice.

## Rebuild
Clone github.com/sgossner/VCSL (c1ea7bc) and VSCO-2-CE (4403009), both CC0, set `VCSL_DIR` and `VSCO2_DIR`, then
`python3 source/render_be.py 1 2 3 [--stems DIR]` (numpy scipy numba soundfile pyloudnorm librosa). The output is bit-identical.
`source/be_v1.py`, `be_v2.py`, `be_v3.py` are the scores, `be_kit.py` the instruments, `be_master.py` the master; the rest is the house engine
(one fix in `dsp.py`: a kick on the first sample now ducks the bass too).
