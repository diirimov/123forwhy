# Three 15-second demos with the narrator
48 kHz / 24-bit stereo, exactly 15.000 s, -12.2 LUFS each. Every demo is a plain cut out of a longer piece (`continuous/`, 23 to 26 s): no ending, no fade. Music alone: `music_only/`.

| File | Tempo, key | Drop | The idea |
|---|---|---|---|
| `THE_FIRST_FAVELA_A_WITH_NARRATOR.wav` THE SONG THAT NEVER GETS HOME | 116, D major, light samba swing | 4.66 s | The tune lies on the bossa nova clave: five notes that fall and come half way back, then the same five with two of them gone dark. The chords always head for D major, the home chord, and never arrive: the soldiers were promised houses |
| `THE_FIRST_FAVELA_B_WITH_NARRATOR.wav` CLIMB THE HILL | 130, F sharp minor, straight | 4.62 s | One small shout, repeated a step higher each time: the tune climbs the hill. At the top a long sliding shout, then three notes down and the hill laughs (cuica, "hey!") |
| `THE_FIRST_FAVELA_C_WITH_NARRATOR.wav` THE MARCH THAT LEARNED TO DANCE | 122, A minor with F sharp, every beat in three | 4.43 s | Soldiers whistle their way home. The long note always comes a third of a beat early: that push is the swagger. Their boots are the kick drum, and they stamp twice after every phrase |

Narrator: Kokoro `bm_george`, speed 1.05, one take: the voice and speed of THE DEADLY BLUE GLOW. That recording used British sounds; the brief asks for American English, so here the same voice reads American phonemes, written by hand (the dictionary would have said "fayv-la"). He speaks from 0.1 to 4.2 s.

## The tunes (16 steps per bar, a dash holds; in C the steps of a beat are its three thirds)
```
A  G   F#- - E - - D - - - B - - D - -  |  Gm C9  F - - E - - D - - - Bb- - D - -  |  F#m B7  E - - C#- - B - - - D#- - F#- -  |  Em A7  G - - F#- - E - - - - - C#- E -
B  F#m C#7  F#- F# A - - F#- G#- G# B - - G#-  |  D B  A - A C#- - A - B - B D#- - B -  |  A E  C#- - C#- - E - - - - - C#- B -  |  F#m  A - A G#- - F#- -  [the hill laughs]
C  Am  G . E D . E - - - [stamp stamp]  |  F  C . D E . A - - - [D E]  |  D9  G . E D . E - - - [stamp stamp]  |  E7  C . D E . B - - - [D E]
```

## Who plays
- **A:** with the narrator a nylon guitar alone, a hand drum far away. Drop: button accordion and nylon guitar in unison, cavaquinho, electric bass, disco drums, surdo, pandeiro, tamborim, violins. Second round (12.9 s): a second voice a third below, flute, agogo.
- **B:** with the narrator a trombone and hand claps. Drop: trombones with real slides, tenor saxophone, a soft trumpet above, a crowd of men on the long shout; rubber bass, the baile funk clap (steps 3, 6, 12) over four on the floor, congas, tamborim, house piano. Second round (12.0 s): a second saxophone voice above.
- **C:** with the narrator one man whistling, a few boots, a field drum. Drop: four whistlers, men singing the tune three octaves below, tuba and round bass, boots, field snare, claps, the 12/8 bell pattern of Bahia on an agogo. Half a bar of boots and drum alone at 11.3 s, then trombones and flutes (12.3 s).

## Checks (measurements and models, not a listening test: the machine that made these files cannot hear)
| | A | B | C | guide |
|---|---|---|---|---|
| One-beat pulse | .84 | .73 | .86 | approved songs .6 to .9 |
| Written tune found in the finished mix by a transcription network | 100 % | 100 % | 95 to 100 % | |
| Tune against the band on a phone band, drop, dB | +2.7 | +2.5 | +3.9 | previous demos 0 to +1.5 |
| Low end between the kicks against on them, dB | -5.5 | -4.1 | -5.1 (triple time, meter less exact) | approved about -2 to -4 |
| Voice over music in the speech band, median / weakest tenth, dB | +8.1 / +0.2 | +6.4 / +0.6 | +7.7 / -2.3 | |
| 3-8 kHz against the whole, dB (higher = harsher) | -17.5 | -21.9 | -22.8 | -18 to -22.5 |
| Listener model (MusicCoCa), "makes you dance" minus "background music" | -3.6 | -3.2 | +1.0 | THE DEADLY BLUE GLOW B (approved) +3.3 |
| True peak after 128k AAC, dB | -2.1 | -2.7 | -2.0 | |

- A speech recogniser that does not know the line writes it down word for word in all three, plain and through a simulated phone speaker.
- The listener model rates A and B below the approved Blue Glow song. Pushing the kick up and the tune down raises the score; the brief puts the tune first, so that was not done. It has also rated songs low that the user loved.
- An independent agent read the first scores. Changed because of it: B's chords were those of the *Stairway to Heaven* intro in the same order; C's second bar was one note away from *When Johnny Comes Marching Home*; the tamborim and cavaquinho of A stood on the wrong half of the bar against the tune; a tritone leap in A; about six clashes. The corrections are its own proposals; the corrected scores were not read a second time. Resemblance was judged from memory, not against a database.
- Tried and dropped: a wordless soprano on A's tune (a sound classifier heard "opera"), clarinet, trumpet and saxophone stacks on the leads.

## Rebuild
```bash
pip install numpy scipy soundfile numba pyloudnorm
cd source && python3 render.py a b c && python3 narrate.py a b c     # about 40 s, needs only ../samples and ../narration
```
`song_a.py` `song_b.py` `song_c.py` are the scores and mixes, `hill.py` the players of this episode, the rest a frozen copy of the studio of earlier episodes. `cues/*.json` holds every beat, kick, note and event with its time (bar 1 = the drop), `NOTATION.txt` the written parts. `../../tools/check_music_preview.py` checks the rule that a preview is a plain excerpt.
To expand the chosen song: raise `NB`; bars up to 5 stay as they are. New notes need the wide pool: `python3 pool.py DIR`, then `python3 pool_extra.py` (accordion, ukulele, nylon guitar, Brazilian drums).
