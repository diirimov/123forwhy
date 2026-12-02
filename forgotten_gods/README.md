# FORGOTTEN GODS: original soundtrack

An original dark ritual dance track for the animated TikTok about three forgotten religions: the **Cult of Cybele**, **Mithraism** and **Manichaeism**. The idea is to dance inside an ancient temple, surrounded by gods nobody prays to any more.

| | |
|---|---|
| `FORGOTTEN_GODS_FINAL.wav` | 48 kHz / 24-bit stereo, **64.96 s**, **−13.9 LUFS** integrated, **−1.2 dBTP** true peak (ffmpeg EBU R128), LRA 1.5 LU, crest 12 dB, max limiter gain reduction 0.5 dB (no clipping) |
| `FORGOTTEN_GODS_SYNC.json` | animation sync data: BPM, every beat (with energy), downbeats, 7 sections, **36 cues (one every 2.7–3.6 s)**, stops, accents, per-event times (kick, clap, frame drum, gong, impacts, bells, stones, forge metal, risers, harp glissandi, final hit) and every lead-melody note with its mode |
| `source/` | generator: score, instruments, mix and master |

**132 BPM · 4/4 · tonic A · 35 bars · final hit at 63.41 s**

## One hook in three modes

The three religions are three **modes** of the same hook on the same tonic, so the song never turns into three different tracks:

| Section | Mode | Colour |
|---|---|---|
| Cybele | A "Dorian ♯4" (A B C D♯ E F♯ G) | snake-charmer augmented 2nd C→D♯; ecstatic |
| Mithras | A Phrygian (A B♭ C D E F G) | the same hook pushed underground: every bright step flattened |
| Manichaeism | A Lydian (C♯, G♯) **against** A Phrygian, bar by bar | light against darkness |
| Climax | back to Dorian ♯4, with light above and darkness below | all of it at once |

### The hook ("the Serpent")

16th-note grid, 4 bars, enters at **0.000 s**:

```
X   E5' A5- G5 A5- E5-              'ta-TAA-ta-TAA-TAA'   (E5' = ney-style grace from D#5)  every bar
Y   C6- B5 A5 B5---                 hangs on B (a question)
Y2  C6- B5 A5 G5 F#5 E5 D#5         the serpent's tail: slides down into the next bar's E
Y4  C6 D#6 E6- D#6 C6 A5-           climbs the augmented 2nd C-D#-E and falls home to A

bar 1 = X+Y   bar 2 = X+Y2   bar 3 = X+Y   bar 4 = X+Y4
```

It sticks because one syncopated cell (X) opens every bar, and each bar ends differently: a question, a slide, a question, an answer. The exotic interval (C–D♯) only arrives at the peak of the phrase. It has none of Dancing Plague's material (that track was a descending stepwise pipe phrase over a D Phrygian drone) and none of English Sweat's (Scotch snaps over a fixed pedal).

## Instruments

All are sampled from the CC0 [VCSL](https://github.com/sgossner/VCSL) library or synthesised:

- **Temple flute (lead):** baroque alto recorder layered with a clay ocarina and breath noise, with ney-style scoops, grace notes, trills and vibrato. A soprano recorder doubles it an octave up and a tenor recorder an octave down (Mithras).
- **Aulos:** a synthesised double pipe (a melody pipe plus a drone pipe), the instrument of Cybele's priests.
- **Plucked strings:** a dan tranh zither (plucks, press-bends, tremolo) and a folk harp (light arpeggios and glissandi).
- **Bells and metal:** finger cymbals (krotala), Nepalese hand bells, hand chimes, tubular-bell tolls (cracked and detuned), agogo bells, a brake drum and anvil (the forge in Mithras' cave), gong, reversed gongs and suspended cymbal.
- **Drums:** frame drum (Cybele's tympanon), darbuka (maqsum rhythm, swung), timpani, toms, bongos, slit drum, claps, tambourine, shaker, and resonant **stone slabs** (modal synthesis).
- **Modern low end:** a punchy kick tuned to A, a bouncing plucked bass with a filter "bounce", a dark detuned **reese** bass (the darkness of Manichaeism and the Mithras cave), 808 sub booms on every impact, a low pad, and a didgeridoo drone in the cave.
- **Mix:** kick sidechain on bass, pad and reverbs; room, plate and a 3.4 s "stone temple" hall; a dotted-8th dub delay; filter sweeps and short stops at transitions; bus glue compression; a 4× oversampled true-peak limiter.

There are no voices, chanting, screams or spoken words.

## Structure and cues (for the animation)

| Time | Section | |
|---|---|---|
| 0.00–3.64 | **invocation** | hook from 0.000 s over frame drums, gong and sub boom; no intro |
| 3.64–21.82 | **Cybele** | drop: kick, bouncing bass, darbuka, finger cymbals, agogo; the aulos joins at 10.91; stop at 14.09; call and response at 18.18; reversed-gong silence at 21.36 |
| 21.82–40.00 | **Mithras** | the cave: the hook in Phrygian an octave down, rolling 16th bass, forge metal, stone, didgeridoo, bell tolls; the "secret line" on the aulos from 29.09; build from 36.36; stop at 39.09 |
| 40.00–58.18 | **Manichaeism** | light (Lydian: chimes, harp, soprano) against dark (Phrygian: aulos, reese, timpani) bar by bar; from 47.27 light and dark trade inside every bar; battle every 2 beats from 54.55; 16th-note hook and riser at 56.36 |
| 58.18–64.96 | **climax** | full hook with everything; final hit on A at **63.41** (gong, drum, sub, bell, chimes), then ring-out |

| Time (s) | Bar | Cue |
|---|---|---|
| 0.00 | 1 | HOOK at 0.000 s: E5 grace → A5, frame drum + gong + sub boom: the temple door opens |
| 0.91 | 1 | the call 'ta-TAA-ta-TAA-TAA' and the question hanging on B |
| 2.73 | 2 | second call; the serpent's tail slides G-F♯-E-D♯ into the drop |
| 3.64 | 3 | DROP / CYBELE: kick, bouncing bass, claps + frame drum, darbuka maqsum, finger cymbals |
| 6.82 | 4 | darbuka break tek-ka-tek-DOUM answers the serpent's tail |
| 7.27 | 5 | agogo bells join on a 3+3+2 cross-rhythm; Nepalese hand bell |
| 10.00 | 6 | the hook climbs C-D♯-E6 (chime) and falls home to A; tom fill |
| 10.91 | 7 | the AULOS doubles the hook an octave below; tambourines |
| 14.09 | 8 | STOP on beat 4: the darbuka alone |
| 14.55 | 9 | soprano recorder an octave above + hand chimes on every accent |
| 17.27 | 10 | the climb to E6 again; four-stroke tom fill |
| 18.18 | 11 | CALL & RESPONSE: flute calls, the zither answers; frame drums go double-time |
| 21.36 | 12 | high-pass sweep, then half a bar of silence with a REVERSED gong |
| 21.82 | 13 | MITHRAS: low bell toll, the hook in A Phrygian an octave lower, rolling bass |
| 25.00 | 14 | the bass sinks to B♭; anvil + timpani |
| 25.45 | 15 | a second, cracked bell deeper in the cave |
| 28.64 | 16 | stone-slab fill |
| 29.09 | 17 | THE SECRET LINE: low aulos with drone pipe; the flute answers from the dark |
| 31.82 | 18 | zither tremolo ostinato; anvil |
| 32.73 | 19 | timpani + bell: the bull is struck |
| 35.91 | 20 | slit-drum fill |
| 36.36 | 21 | BUILD: the call climbs step by step; darbuka roll; filter opens |
| 39.09 | 22 | STOP: darbuka + trilled E pull us back up into the light |
| 40.00 | 23 | LIGHT: the hook in A Lydian on flute + soprano + chimes, harp glissando |
| 41.82 | 24 | DARKNESS answers: the hook in Phrygian on aulos + tenor; reese bass; timpani |
| 43.64 | 25 | LIGHT again, brighter |
| 46.36 | 26 | DARKNESS climbs C-D-E and falls to A; anvil |
| 47.27 | 27 | CONFLICT: the original hook; light and dark trade every half-bar |
| 50.91 | 29 | aulos + soprano join: all three voices at once |
| 54.09 | 30 | climb to E6; bongo/tom fill |
| 54.55 | 31 | BATTLE: light and dark answer every 2 beats |
| 56.36 | 32 | the hook squeezed into 16ths, climbing to a trilled E6; roll; riser |
| 58.18 | 33 | CLIMAX: the full hook with everything |
| 61.36 | 34 | the serpent's tail one last time; tom fill |
| 61.82 | 35 | final call; climb C-D♯-E6 |
| 63.41 | 35 | FINAL HIT on A; ring-out |

## Rebuild

```bash
git clone https://github.com/sgossner/VCSL /path/to/VCSL      # CC0 samples
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && VCSL_DIR=/path/to/VCSL python3 render.py .. --stems
```

The render takes about 90 s and is deterministic (seeded). `source/` extends the shared engine from THE ENGLISH SWEAT (`dsp.py`, `samples.py`, `instruments.py`, `extra_inst.py`). Everything new is in `gods_inst.py` and `song.py`.
