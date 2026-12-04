# THE DEAD QUEEN'S DANCE (1863): soundtrack

This is an original dark dance song for the animated short about the 1863 Ramanenjana in Madagascar. It is music
only: the animation comes later and syncs to the beat map.

| | |
|---|---|
| Tempo | **142 BPM**, 4/4, light shuffle on the off-16ths (beats and 8ths sit exactly on the grid) |
| Key | C# minor (harmonic: the B# leading tone gives the "spirit" colour) |
| Length | 65.00 s: 38 bars to the loop point at **64.225 s**, then a short ring-out |
| Master | 48 kHz / 24-bit stereo WAV, **-14.0 LUFS** integrated, **-1.4 dBTP** true peak (ffmpeg ebur128) |

## Deliverables

| File | What |
|---|---|
| `THE_DEAD_QUEENS_DANCE_FINAL.wav` | the master |
| `stems/DQD_01..10_*.wav` | 10 instrumental stems, 48 kHz / 24-bit: kick, drums, percussion, crowd (claps/stomps), bass, valiha lead, valiha ostinato, sodina flute, atmosphere, fx/transitions. Each carries its own reverb. They have the master's EQ and gain but not its compressor and limiter, and share one common trim, so summed they rebuild the master (correlation 0.995). |
| `THE_DEAD_QUEENS_DANCE_BEATMAP.json` | BPM, every beat (time, bar, beat, downbeat, frame at 30/60 fps), sections, hook phrase onsets, every kick and clap, and about 190 ranked sync events (strength 3 = drops, stop-time hits, loop) |
| `THE_DEAD_QUEENS_DANCE_BEATMAP_beats.csv` | the beat grid as a spreadsheet |
| `THE_DEAD_QUEENS_DANCE_BEATMAP.md` | readable sync sheet: sections + key sync points |
| `source/` | the generator (rebuild below) |

## The music

**The hook, "Ra-ma-NEN-ja-na".** The signature melody is built on the rhythm of the word itself: five valiha plucks
on 16ths 0-3-6-8-10 (3+3+2+2), always the same head G#-G#-A-G#, and four different tails:

```
a (C#m)  G# . . G# . . A . G# . F# E F#~~~        the question
b (G#)   G# . . G# . . A . G# . C#6 . B# . G# .   the leap to the leading tone
c (A)    G# . . G# . . A . G# . F# E F# . E .     the question, darker chord
d (G#)   E . D# E . . F# . D#~~~ . B# . C#        the answer falls home (C# anticipated)
```

The harmony is i-V-VI-V (C#m, G#, A, G#). The same 3+3+2 grouping drives the kaiamba rattle accents, the slit-drum
calls and the bass bounce, so the whole band "speaks the word". The track opens on the hook at 0.00 s, and it is
heard about 7 times in full.

| Time | Bars | Section |
|---|---|---|
| 0.00 | 1-2 | **Intro**: hook a, b on valiha alone over a bowed-psaltery "ghost" note and a dark low bed, leaving room for the narration |
| 3.38 | 3-4 | **Rise**: hook c, d; kaiamba, congas, slit drum and the first bass bounce open up through a filter; snare roll |
| 6.76 | 5-12 | **Drop 1**: four-on-the-floor kick, rubber bounce bass, claps, congas, hats; hook twice with an octave double |
| 20.28 | 13-18 | **Spirit**: new B-melody (same rhythm, a descending sequence), ghost psaltery chords, interlocking valiha ostinato, bongos, clave; the hook returns |
| 30.42 | 19 | One-bar build: the kick drops out for 2 beats, snare roll, reverse valiha swell |
| 32.11 | 20-27 | **Drop 2**: hook + sodina (end-blown flute) descant, bamboo stamping tubes, busier sliding bass, 16th hats |
| 45.63 | 28-35 | **Frenzy**: hook in octaves (and in thirds for the last 4 bars), crowd of real hand-claps and stomps, rolling bass, everything |
| 59.15 | 36 | **Last call**: stop-time tutti on "Ra-ma-NEN-ja-na", landing on high C# |
| 60.85 | 37-38 | **Return**: hook c, d in the intro texture, flowing back into bar 1 (loop point 64.225 s) |

## Sounds

All acoustic sounds are real CC0 recordings from the [VCSL](https://github.com/sgossner/VCSL) library, measured
and resampled to exact pitch:

- **Valiha**: a Vietnamese dan tranh, the library's closest relative of the valiha (steel strings over a long
  resonant body), in three dynamics, with grace notes and re-plucks.
- **Ghost voice**: a bowed psaltery played with long bows.
- **Sodina**: a recorder played with breath scoops and slurs.
- **Percussion**: a large shaker for the kaiamba, congas, bongos, a slit drum, claves, darbuka, toms, frame drum,
  tambourine and hi-hat. The crowd is 10-14 layered solo hand-claps or frame-drum stomps per hit, with human
  timing spread.

The electronic layer is synthesised: punch kick, rubber bounce bass with a phone-speaker harmonic layer, a band-limited
pluck double, a dark detuned pad, the bamboo stamping tubes (tuned tube modes) and soft risers.

**Female vocals were left out on purpose.** The library has no real voice recordings, and every synthetic option
(formant synthesis, speech TTS made to sing) would sound artificial, which the brief ruled out. The supernatural,
voice-like role went to the bowed psaltery, which sounds like a sustained, wordless tone. If you have real
female-vocal recordings (sustained "ah/oo" or chant phrases in C# minor), they can be placed on the beat map
without changing the rest of the song.

There are no screams, laughter, scraping, horror effects or drones under the groove.

## Rebuild

```
pip install numpy scipy soundfile pyloudnorm librosa numba matplotlib
git clone --filter=blob:none --sparse https://github.com/sgossner/VCSL.git /home/user/sgossner/vcsl
# sparse-checkout: Chordophones/Zithers/{Dan Tranh,Psaltery, Bowed and Plucked}, Idiophones/Plucked Idiophones,
# the percussion folders named in source/samples.py, Aerophones/Edge-blown Aerophones/Baroque Alto Recorder
cd source && python3 render.py ..        # about 75 s; writes the master, stems and beat maps
```

`DQ_REUSE=1` reuses the composed tracks for mix-only passes. QA scripts are in `source/qa/`: levels per section,
master balance and spectrogram, comparison with a reference track, lead clarity, and a click scan.
