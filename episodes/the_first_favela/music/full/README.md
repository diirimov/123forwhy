# CLIMB THE HILL, the whole song (66.467 s = 3988 film frames, 130 BPM, 48 kHz / 24 bit, -12.1 LUFS, true peak -2.5 dB)
**The approved 15 seconds are not re-made.** The approved file (`../demos_abc/THE_FIRST_FAVELA_B_WITH_NARRATOR.wav`) was exactly 15.000 s long; samples 0 to 720000 of `THE_FIRST_FAVELA_FULL.wav` ARE that file, bit for bit. The rest continues the same composition from its own score with the same players, the same mix gains, the same master. The long version's own first 15 s differ from the approved file by at most 0.0004 (-67 dB), in the 50 ms before the join by 0.00001: the join cannot be heard in the numbers. No narration and no words were added after 4.2 s.

| Film bars | Seconds | |
|---|---|---|
| to 8 | 0-19.4 | the approved piece runs on (its second round was written before the preview was cut) |
| 9-12 | 19.4-26.8 | THE WAR: the same shout walks down the hill; boots, field drum, violas |
| 13-16 | 26.8-34.2 | LIFE: A major, a second tune in the rhythm of the long shout; cavaquinho |
| 17-20 | 34.2-41.5 | THE CITY COMES: three blows and a silence, twice; the climb in double time; a held breath |
| 21-24 | 41.5-48.9 | the climb with everybody, agogo |
| 25-28 | 48.9-56.3 | one tone higher |
| 29-32 | 56.3-63.7 | HOME: the second tune with the whole band |
| 33-34 | 63.7-66.5 | the last phrase, which always fell back to F sharp, ends on A; last hit; the hand claps of the beginning lead back into the loop |

Rebuild: `cd source && python3 render_full.py` (about a minute; needs only `../samples` and `../narration`; rebuilt from these files alone it differed by 1e-7). `THE_FIRST_FAVELA_FULL_BEATS.json`: every note and event with its time; `NOTATION.txt`: the parts.

## Checks (measurements and models; nobody here can listen)
A transcription network finds the written tune to 100 % in seven of eight sections and 92 % in the drum-roll climb; pulse .61/.66/.79 (approved songs .6 to .9); grit -25.7 dB; the tune stands 1 to 4 dB above the band on a phone; a listener model scores the new sections between -3.9 and +2.0 (the approved drop: -1.9).
An independent agent read bars 9 to 34 and compared both tunes with some 23,700 pop and film melodies and 68,000 folk tunes: nothing close over two bars. Its seven corrections (one real wrong note, an unprepared key change, a laugh in the wrong key, ...) are all in. Not compared: "Cidade Maravilhosa", whose notes could not be opened.
