# THE DEADLY SMILE: three 15-second demos

| File (48 kHz, 24-bit stereo) | Length | BPM | Key | The idea |
|---|---|---|---|---|
| `THE_DEADLY_SMILE_A.wav` Nightmare Disco | 15.75 s | 130 | A minor against D flat major | the melody is drawn like a mouth: down a minor chord, up a major one, each voice pulled by a semitone |
| `THE_DEADLY_SMILE_B.wav` Sardonic | 15.40 s | 132, 12/8 | G minor, forced into G major | a tarantella on a disco floor; the same tune is suddenly made to smile |
| `THE_DEADLY_SMILE_C.wav` Say Cheese | 16.00 s | 126, swung | F minor / F major | funk-disco with a tenor sax whose minor third is always bent up into a grin |

The hook plays from the first millisecond. Bars 1-2 leave room for the locked narration, "smile" falls on the bar-2 downbeat in all three, the band
stops on the last beat of bar 2, and the full groove enters at **3.69 s (A), 3.64 s (B), 3.81 s (C)**. The files contain no narration.

## A, Nightmare Disco
```
grin      E . C A . . Ab . Db . . F~~~~     Am > Db     two voices up a semitone, one down; the F is then dragged further up
grimace   E . C A . . Ab . B  . . Eb~~~     Am > Abm    all three voices sink a semitone
```
| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | violins and harpsichord, rolling octave bass, kick; stop at 3.23 with trembling strings and a vibraslap (the modern jawbone rattle) |
| 3-4 | 3.69 | **title**: clavinet, congas, low strings; a dry bassoon chuckle answers |
| 5 | 7.38 | the violins drop out and men hum the tune through closed teeth |
| 6 | 9.23 | one note twitches, twitches faster, and locks: what "tetanic" means in a muscle. Then silence |
| 7-8 | 11.08 | **drop** in three octaves; a laugh through the teeth; everybody runs up the six notes |
| 9 | 14.77 | D flat major over the wrong bass note |

## B, Sardonic
```
skip      G . Bb D . Eb D . Bb G' . .       limp   F# . Eb . D . A . . CLAP CLAP CLAP        (steps of two inside beats of three)
```
"Sardonic" is the grin of Sardinia, and in folklore the tarantella was danced as a cure for a bite that caused spasms. Mandolins, reed pipes, tamburello, disco strings.

| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | the tune over a galloping bass; the band stops, three claps answer |
| 3-4 | 3.64 | **title**: the whole village; the second ending turns upward |
| 5-6 | 7.27 | the forced smile: the same tune in G major |
| 7 | 10.91 | the spasm: everything stops except six equal blows across four kicks |
| 8-9 | 12.73 | up the scale, claps, final chord dragged from minor to major |

## C, Say Cheese
```
grin      F . . Ab . C A~~~     root, minor third, fifth, and the third again, bent up into major
```
| Bar | Time | |
|---|---|---|
| 1-2 | 0.00 | tenor sax, a bass that speaks the same rhythm, horns; stop at 3.33 with only the sax, A flat to A |
| 3-4 | 3.81 | **title**: clavinet, bongos, strings; in bar 4 the line slides down by semitones and springs back |
| 5-6 | 7.62 | the grin with trumpets and violins, then turned upside down |
| 7-8 | 11.43 | it climbs: F, Ab, B, D, every one forced |
| 9 | 15.24 | F7, the third bent up and held |

## Measurements (`qa_report.txt`)
| | Loudness | Low end between vs on the kicks | Tune heard by a transcription network | Voice over music, 300 Hz-4 kHz, no ducking | Peak after 128k AAC |
|---|---|---|---|---|---|
| A | -12.5 LUFS | -3.6 dB | 98 % | +6.7 dB | -1.8 dBFS |
| B | -12.5 LUFS | -2.7 dB | 100 % | +4.8 dB | -1.2 dBFS |
| C | -12.5 LUFS | -3.2 dB | 100 % | +5.9 dB | -1.1 dBFS |

House references for the second column: Dancing Plague, Kuru and Tetanus -1.5 to -3.5 dB, rejected tracks -4.3 to -5.1. No 5-note run of any hook matches
one of the 234 melodic lines stored in the repository or the Tetanus theme, except a passing scale turn in B's bar 8.

**Plainly:** the machine that made these cannot hear. Notes, tuning, balance and groove are measured and the scores were read by an independent
reviewer; the ear test is the user's. The one-beat pulse of the low end reads 0.36-0.44 against 0.48-0.82 on earlier tracks, because these basses are
busier; the full-band pulse is 0.65-0.78. A sits 0.1 dB outside the reference range. C is the one whose identity rests most on a solo player.

## A lesson worth keeping
When a kick tail and a bass note share a pitch they can cancel for the first note after the kick (6.6 dB in A, 12 dB in B before the fix).
`ds_inst.phase_to_kick` starts every bass note in phase with the tail under it.

## Rebuild
```bash
cd source; python3 render_ds.py a b c --out ..        # byte-identical, needs only ../samples/pack; --stems writes every layer
```
Needs `numpy scipy soundfile pyloudnorm numba mido` (QA also `librosa onnxruntime`). `ds_a.py` `ds_b.py` `ds_c.py` are the scores, `ds_inst.py` the band,
`ds_play.py` the grid. `dd_*`, `gw_mix.py`, `synthcore.py`, `dsp.py` and the song / master files are the shared engine.
