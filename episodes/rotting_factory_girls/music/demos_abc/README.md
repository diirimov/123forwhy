# Three 15-second demos with the narrator
48 kHz / 24-bit stereo, exactly 15.000 s, about -11.9 LUFS each. Every demo is a plain cut out of a longer piece (`continuous/`, 17.6 to 19 s): no ending, no fade. Music alone: `music_only/`.

| File | Tempo, key | Drop | The idea |
|---|---|---|---|
| `A_ROTTING_FACTORY_GIRLS_WITH_NARRATOR.wav` STRIKE ANYWHERE | 136, E minor with F natural and D sharp, straight | 6.18 s | **The tune strikes twice and catches fire**: two short notes, one long one that slides. Alone with the narrator: one violin, a tick-tock clock, a match, a kick behind the wall. Drop: violins, squeezebox and saws in octaves, bass in the holes of the kick |
| `B_ROTTING_FACTORY_GIRLS_WITH_NARRATOR.wav` THE DIPPING ROOM | 130, C minor with D flat and F sharp, straight | 5.54 s | **The tune is the dipping frame**: held, held, down (3 + 3 + 2); the second time too far, into the tritone. Tune, kick and bass interlock like gears over one low C. Hammers on the backbeat, a steam valve as open hat, a piston against the beat, a singing glass |
| `C_ROTTING_FACTORY_GIRLS_WITH_NARRATOR.wav` ONE TOOTH SHORT | 126, G minor with C sharp, swung .54 | 5.71 s | **The tune has a gap**: where the last note of every bar should be there is only a knock. In the fourth bar the teeth fall out one by one in semitones. Pub piano, low clarinet, synth, slap bass, disco guitar |

Narrator: Kokoro `bm_george`, speed 0.95, one take. He speaks 5.42 / 5.04 / 5.17 s; "rotted" falls on beat 12 (A) and on an offbeat (B, C).

## The tunes (16 steps per bar, a dash holds)
```
A  B - B - C - - - A - A - G - - - | A - A - B - - - G - F E - - - - | C - C - E - - - D - C - A - - - | B - C - D#- - - C - D#- F#- (match)
B  C - - C - - G - C - - Db- - C - | C - - C - - F#- G - - - [hammers] | Eb- - Eb- - Ab- Eb- - F - - Eb- | B - - D - - F - Ab- - - [three blows]
C  G - Bb D - - C# D - - Bb- G - tok | F#- A C - - B C - - A - F#- tok | G - C Eb- - D Eb- - C - G - tok | D - C# C - - B Bb- - A - Ab- tok
```

## What was measured in the reference (GLOWING FACTORY GIRLS)
Drums, bass, melody and voice were separated with source-separation networks, the notes read by a transcription network.
- **136 BPM**, straight, 38 bars. D minor with E flat and C sharp; Dm Dm Gm A, later Dm A Gm A.
- **Kick and bass take turns**: kick on every beat, one bass note on every offbeat, only 2 to 3 dB quieter. The low end never stops; that is the bounce. The drums are plain: clap on 2 and 4, soft offbeat hat.
- **The tune is all eighths**, 8 per bar, then one long note with a hole after it. It swings between two notes, falls stepwise, lands through the flat second. Violins slide up into the aching note. Two octaves at once, about 7 dB in front of the band.
- **Opening**: 3 bars, a violin alone, a low D, a clock that alternates two pitches on every eighth, a riser. No kick, no bass. Voice 0.14 to 3.74 s, drop at 5.29 s, about 7 LU louder than the opening.
- **Form**: 8 bars tune, 8 bars tune with a long counter-line, a 1.5-bar break without drums, 8 bars violin over offbeat chords, a 3-bar break, 6 bars return, 2 bars out. Nothing builds for long.
- Dark on top: 3-8 kHz far below the rest.

What A keeps: tempo, turn-taking of kick and bass, plain drums, sliding violin alone with a two-note clock, octaves, a long note with a hole, the flat second, i i iv V. What is new: rhythm (short short long instead of running eighths), melody, key, popped bass octave, squeezebox, matches. No sample of the reference is used, and the file is not in the repository.

## Checks (measurements and models, not a listening test: the machine that made these files cannot hear)
| | A | B | C | guide |
|---|---|---|---|---|
| One-beat pulse | .77 | .69 | .61 | approved songs .6 to .9 |
| Listener model (MusicCoCa), "makes you dance" minus "background music" | +0.5 | +4.2 | +7.9 | reference -7.5 to +0.5 |
| Written tune found in the finished mix, section by section | 100 % | 100 % | 93 to 100 % | |
| Voice over music in the speech band, median / weakest tenth, dB | +9.5 / +2.2 | +9.9 / +4.0 | +11.7 / +5.1 | |
| Low end between the kicks against on them, dB | -4.6 | -4.3 | -6.3 | reference -2 to -3 |
| 3-8 kHz against the whole, dB (higher = harsher) | -19.9 | -21.6 | -21.0 | -18 to -22.5 |
| True peak after 128k AAC, dB | -2.5 | -2.2 | -2.1 | |

- A speech recogniser that does not know the line writes it down word for word in all three, plain and through a simulated phone speaker.
- The tune stands less far in front of the band (0 to +1.5 dB by the house meter) than in the reference.
- The listener model also helped to choose bass lines and faders, so it flatters these three. It is a direction finder, not proof.
- A second agent read the first scores. Changed because of it: A's first bar followed the reference's own fall (b6 5 4 b3); C's fourth bar in plain eighths was the descent of Bizet's Habanera and now has the tune's rhythm (the seven notes are still a chromatic descent, and under the narrator they are still even eighths); B moved onto a pedal note because its chords were too close to A's. Its idea to drop B's bass note on step 9 lost the groove in the test and was not kept. The revised scores were checked with `clash.py`, not read a second time. Resemblance to known tunes was judged from memory, not against a database.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c && python3 narrate.py a b c     # about 40 s, bit-identical, needs only ../samples and ../narration
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `strike.py` the players and factory sounds of this episode, the rest a frozen copy of the studio of earlier episodes. `cues/*.json` holds every beat, kick, note and event with its time (bar 1 = the drop), `NOTATION.txt` the written parts.
To expand the chosen song: `python3 pool.py` rebuilds the wide pool of recordings (`../samples` holds only what the demos play), then raise `NB`; bars up to 5 stay as they are. Lengths that fit 62 to 70 s: A 14 beats + 34 bars = 66.2 s, B 36 bars = 66.5 s, C 35 bars = 66.7 s.
