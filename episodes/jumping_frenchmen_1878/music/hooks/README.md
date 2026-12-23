# THE JUMPING FRENCHMEN OF MAINE (1878): three music previews

15.000 s each, 48 kHz / 24-bit stereo, the same mix engine and master for all three (-12.5 LUFS, -1.35 dBTP), so they compare fairly.
**Nothing beyond these previews exists yet**: no full track, no animation. The user chooses first.

| File | BPM | Key | The idea |
|---|---|---|---|
| `JUMPING_FRENCHMEN_V1_LUMBERJACK_DANCE.wav` | 134 | E minor | the tune is a jump that misses the octave by a semitone, tries again, gets it, then startles |
| `JUMPING_FRENCHMEN_V2_OBEY_THE_RHYTHM.wav` | 136 | D minor, flat 2nd | a motif that ends in *knock, knock*; men shout, the band obeys |
| `JUMPING_FRENCHMEN_V3_MAD_FIDDLER.wav` | 130, triplets | C sharp minor | whatever the fiddle plays, the accordion is forced to copy |

One thought behind the three: **the symptom is the arrangement.** Startle = a tutti hit on the last offbeat. Echo = one instrument copying
another. Obedience = a shout, then the band. The animation can use these moments directly (`cues/*_BEATS.json`, list `moves`).

## What was studied first
KURU V3, TETANUS, DANCING PLAGUE (song + engine), JAKE LEG C, plus 47 RONIN V2 for the shouts. **DEMON FACE SYNDROME is not in this repository**
under any name or on any branch, so it could not be studied.

What the two strongest have in common, and what was taken over: kick on every beat with a 49-52 Hz tail; bass only *between* the kicks, with a rubber
pitch snap and octave pops; one clear melody line between C5 and C6 with empty space around it; a short rhythm cell with a "wrong" note; a signature
sound that answers the tune. No melody was taken over (`jf_melody.py`: no shared three-interval cell with KURU or TETANUS, nor with JAKE LEG or 47 RONIN; V1 and V2 each share one
passing cell with an unrelated older preview, COVID-19 hook 1 and Social Anxiety V2-2, never in the hook itself).

## V1, The Lumberjack Dance
Fiddle and banjo in unison, answered by axe, boots and claps. `B E Bb . | B E B . . F# G . E . E'` (16ths, swing .54).

| Bar | Time | What happens |
|---|---|---|
| 1-2 | 0.00 | hook; axe and claps on 2 and 4; startle at 1.57 and 3.36 |
| 3 | 3.58 | the same jump over C major / A minor |
| 4 | 5.37 | stop-time on B7: fiddle against axe, boots and kick in 3+3+2 |
| 5 | 7.16 | full band, second fiddle, congas; two startles (8.40, 8.73) |
| 6 | 8.96 | a fourth higher |
| 7 | 10.75 | STUCK: the missed jump loops in threes against the beat, second fiddle a semitone off, beat unbroken |
| 8 | 12.54 | last call, final hit 14.33 |

## V2, Obey the Rhythm
String section, solo violin and marimba in unison. `D . . C# D . F C# D . . . KNOCK . KNOCK .` (16ths, swing .515).

| Bar | Time | What happens |
|---|---|---|
| 1 | 0.00 | hook; the knock is the second backbeat |
| 2 | 1.76 | HEY! (3.09), the band jerks (3.31) |
| 3-4 | 3.53 | flat second; JUMP! (6.62) and one beat in the air |
| 5 | 7.06 | LAND, deepest bar |
| 6 | 8.82 | the motif turned upside down; HEY! (10.15), two jerks |
| 7 | 10.59 | three notes. AGAIN! (11.25) three notes. AGAIN! (12.13) |
| 8 | 12.35 | faster, higher; JUMP! (13.68), final landing 14.12 |

## V3, The Mad Fiddler
Fiddle calls, button accordion copies. `C# . G# E D# B#`, then `D# . G# F# E D#` (triplets over four on the floor).

| Bar | Time | What happens |
|---|---|---|
| 1-2 | 0.00 | call and perfect copy, twice; pizzicato on the swung steps |
| 3 | 3.69 | the first wrong copy |
| 4 | 5.54 | unison run into a stop |
| 5-6 | 7.38 | the copy comes in one beat late, on top of the tune (a round) |
| 7 | 11.08 | three-note snatches, creeping up by semitones |
| 8 | 12.92 | one instrument; final hit 14.31 |

## Measured against KURU and TETANUS (`jf_qa.py`, `tune_clarity.py`; same meters, same window length)
| | Loudness LUFS | Crest dB | Off-beat vs beat dB | Beat pulse (mids) | Lead clarity dB | Mid fill dB | Harsh 3-8 k dB | Grit dB |
|---|---|---|---|---|---|---|---|---|
| KURU V3, 0:07 | -12.7 | 11.8 | -2.1 | .74 | 15.0 | 2.7 | -21.9 | -24.8 |
| KURU V3, 0:48 | -11.9 | 11.1 | -2.5 | .72 | 12.5 | 3.3 | -21.2 | -21.8 |
| TETANUS, 0:04 | -13.0 | 12.5 | -2.8 | .72 | 12.4 | 1.2 | -21.1 | -22.9 |
| TETANUS, 0:39 | -11.8 | 12.5 | -3.4 | .63 | 11.7 | 1.4 | -20.5 | -21.6 |
| **V1** | -12.5 | 12.1 | -2.4 | .67 | 12.2 | 2.2 | -21.3 | -23.7 |
| **V2** | -12.5 | 12.5 | -2.3 | .57 | 11.7 | 2.5 | -19.2 | -20.3 |
| **V3** | -12.5 | 12.2 | -1.6 | .68 | 12.7 | 4.6 | -20.4 | -24.4 |

Also checked: exactly 720000 frames; first sound within 1 ms; lead notes within 35 cents of the score (0 misses); no bass note starts on or runs into a
kick except the final hit; stems sum to the pre-master (residual below -120 dB); a second render is byte-identical.

Weak spots, stated plainly: V3 has a fuller middle than the references. V2's motif is shorter and more broken than a KURU line, and it is the brightest
of the three. A speech recogniser given the V2 vocal stem alone gets JUMP and AGAIN right; in the full mix it gets only the last JUMP nearly right
("jumped") and misses the rest, so the words may need the cleaner studio / ElevenLabs shouts.

What the comparison changed before delivery: V1 got a new hook (the first one resembled a famous rock riff) and moved up to E minor so the tune sits where
KURU's and TETANUS's do; V2's knock was brought forward and bar 6 inverted; V3's hook lost a leap it shared with KURU, its round was made clean and its bass thinned.

These are measurements. The machine that made the files cannot listen; the ear test is the user's.

## Files
- `cues/<NAME>_BEATS.json`: tempo, beats, kicks, sections, chords, `moves` (jumps, stomps, landings, knocks), `commands` (V2), every lead / bass / stab / copy note.
- `cues/..V2.. "vocal_slots"`: where a studio or ElevenLabs shout could replace the crowd later: word, file name, time of the vowel, direction. `stems/..V2../vox.flac` and `fx_voice.flac` can simply be left out.
- `midi/<NAME>.mid`: every played note, one track per instrument, drums on channel 10, sections and commands as markers.
- `stems/<NAME>/*.flac`: all layers after their channel processing plus `fx_*` returns; they sum to `premaster.flac`.
- `source/`: `jf_v1.py` `jf_v2.py` `jf_v3.py` (scores), `jf_play.py` (players), `jf_inst.py` (instruments), `gains_v*.json` (levels), `build_voices.py` (the men), `render_jf.py`. The rest are unchanged copies of the shared engine from the JAKE LEG and TETANUS episodes.
- `../samples/README.md`: every sample source and licence. V2 needs a CC BY 4.0 credit (voices, breath).

```bash
python3 render_jf.py 1 2 3 --stems      # same bytes every time
REF_DIR=/path/with/KURU_V3.wav+TETANUS.wav python3 jf_qa.py ..
```
