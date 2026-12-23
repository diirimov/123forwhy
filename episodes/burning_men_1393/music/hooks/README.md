# THE BURNING MEN (1393): three 15-second hook previews

Phase 1, music only. The brief is in `../../BRIEF_MUSIC.md`. Nothing past this point (60 s track, narration, animation)
is started until one version is selected.

| File (.wav master, .mp3 preview) | Tempo | Idea in one line |
|---|---|---|
| `BURNING_MEN_V1_ROYAL_MADNESS` | 134 | shawm dance tune over a bouncing house bass, claps, crowd |
| `BURNING_MEN_V2_DANCE_UNTIL_YOU_BURN` | 136 | one-bar reed riff, the crowd answers HEY!, stomps and chains |
| `BURNING_MEN_V3_KINGS_LAST_BALL` | 132 | fiddle and hurdy-gurdy jig, HEY! clap-clap, then the tune goes wrong |

Each one is 8 bars plus a final hit, exactly 15.000 s. Hook, kick and bass all start on sample 0. `cues/*.json` holds every beat,
kick, shout, chord and melody note with its time, for syncing animation later.

## The tunes

**V1, C dorian with F# and B.** Same tune twice, open ending then closed ending, like a medieval estampie.
```
| G A G-  Eb- C-- D Eb----  | F G F-  D- Bb-- C D---- HEY! |
| G A G-  Eb- C-- D C- D- Eb- | B-- D-- F#- G-------- HEY! |     open ending
| G A Bb- C-  Bb-- A G----  | F#-- D-- B- C-------- HEY!   |     closed ending (bars 7-8)
```
The uneasy cadence (D-F#-B into C-G-C) is the "double leading tone" cadence of 14th-century French music.

**V2, A phrygian with Eb.** The crowd owns beat 4.
```
| A . . A C . . Bb A . Bb . HEY! . . . | A . . A C . . D  Eb~~. D HEY! . HEY! . |
| A . . A C . . Bb A . E .  HEY! . . . | D . . C Bb. . C  A ----- HEY! . HEY! . |
```
Bars 5-8 keep the riff while the bass moves A - F - D - Bb/A and a high reed climbs above it.

**V3, A mixolydian, 12 triplets per bar.**
```
| A- F# E- C# D E D C#---  | B- C# D- B D E F# G---        |
| A- F# E- C# D E F# E---  | G F# E D C# B A--- . E G      |     HEY! clap-clap
| A- F  E- C  D E F  E---  | G F  E D C  Bb A------        |     bars 7-8: F#, C#, B turn into F, C, Bb
```

## Measurements (delivered files)

| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness | -12.5 LUFS | -12.5 LUFS | -12.5 LUFS |
| True peak | -1.35 dBTP | -1.35 dBTP | -1.35 dBTP |
| Clipped samples | 0 | 0 | 0 |
| Limiter gain reduction, max | 0.4 dB | 2.4 dB | 1.0 dB |
| Loudness change in mono | -0.2 LU | -0.2 LU | -0.2 LU |
| Loudness above 280 Hz (phone speaker) | -15.4 | -15.2 | -15.6 |
| Lead against everything else, 0.5-5 kHz | 0 dB | 0 dB | -1 dB |
| Lead tuning error, median | 2 cents | 2 cents | 4 cents |
| 4 kHz / 8 kHz bands against 63 Hz | -18 / -21 dB | -16 / -23 dB | -16 / -21 dB |
| Grit (house check, target -20.5 or lower) | -21.1 dB | -21.8 dB | -22.4 dB |

All three re-render bit for bit. These are measurements, not a listening test. MP3s are 320 kbps and 0.5 dB lower,
so their peaks stay under the ceiling after encoding (-1.8 dBTP).

## Sound sources and licences

| Source | Used for | Licence |
|---|---|---|
| VCSL (Versilian Community Sample Library) | recorders, saxello, lute (strumstick and harp plucks), drums, tambourine, claps, iron for the chains | CC0 1.0 |
| VSCO 2 Community Edition | solo violin (fiddle), oboe and bassoon (driven into shawm and bombard), flute | CC0 1.0 |
| `samples/voices`, cut from Google Speech Commands v0.02 | crowd HEY! and HO! | **CC BY 4.0, credit required** |
| `samples/vox_cc0` | single extra shouts, choir "ooh" | CC0 1.0 |
| Synthesised in `source/` | kick, bass, hurdy-gurdy, body of the big drums | own work |

Credit line for the video description: `Speech Commands dataset by Pete Warden / Google, CC BY 4.0`

The crowd is made from real men's recordings. Each HEY or HO joins two syllables spoken by the same man (the "h" of "happy" and the vowel
of "eight" or "go"), then many men are stacked. No speech synthesis and no voice model.

## Rebuild

Download VCSL and VSCO 2 CE, then:

```bash
cd source
VCSL_DIR=/path/VCSL VSCO2_DIR=/path/VSCO-2-CE python3 render_bm.py 1 2 3 --stems /tmp/bm_stems
python3 qa_bm.py /tmp/bm_stems
python3 grit_check.py ../*.wav
```
`bm_inst.py` holds the instruments, `bm_kit.py` claps and bass helpers, `v1_*.py`, `v2_*.py`, `v3_*.py` the scores and mixes.
The other modules are a frozen copy of the house engine from earlier episodes.
