# FORGOTTEN GODS

An original song about the mystery of forgotten religions, written to stand on its own rather than as background for a video. The mbira dzaVadzimu, "the mbira of the ancestral spirits", is played in Zimbabwe to call ancestors who would otherwise be forgotten. Here it calls them onto a dance floor.

| | |
|---|---|
| `FORGOTTEN_GODS_FINAL.wav` | 48 kHz / 24-bit stereo, **63.15 s**, **−12.0 LUFS** integrated, **−1.0 dBTP** true peak (ffmpeg EBU R128), LRA 1.7 LU, max limiter gain reduction 1.2 dB, no clicks or clipping |
| `FORGOTTEN_GODS_FINAL.mp3` | 320 kbps copy for phones and sharing |
| `FORGOTTEN_GODS_SYNC.json` | for the animation (to be cut to the music): beats, downbeats, sections, 27 cues, tape stop, events (kick, cajon slaps, log-drum notes, guiro, chords, swells, mbira answer, final hit) and every hook note |
| `source/` | generator: `voices.py` (instruments), `song.py` (score), `render.py` (mix and master) |

**114 BPM · 4/4 · swung 16ths (58 %) · F♯ minor, rising to G♯ minor · final hit at 61.05 s**

## Why it doesn't sound like our earlier tracks

Before writing a note I audited the code of all 13 earlier soundtracks (Dancing Plague, Follow the Piper, English Sweat, Forgotten Gods v1, Brazen Bull, Christmas, Danse Macabre, Lovestruck, Possessed Nuns, medieval medicine, weird jobs and others). They share one formula. This song breaks every part of it:

| Habit in the earlier tracks | FORGOTTEN GODS |
|---|---|
| 128–136 BPM (all of them) | **114 BPM**, heavily swung (amapiano-style lilt) |
| kick on every beat; offbeat octave or sub bass | kick on **1 and 3** only. The bass is a **pitched log drum** that slides between notes (one continuous oscillator, so the glides are real) |
| recorder, pipe, fiddle, hurdy-gurdy or shawm lead | **mbira dzaVadzimu** (Zimbabwe) and **kalimba** (Tanzania): lamellophones, the oldest keys in Africa |
| one-chord modal drone (Phrygian/Dorian pedal) | a real progression **F♯m9 – Dmaj9 – Bm9 – C♯7(♭9)**, a relative-major lift, and a **key change** for the last statement |
| frame drum, tambourine, 16th shaker, claps, toms | **cajon** (slaps, ghost notes, bass tones), **cabasa**, **guiro** scrapes; no shaker, tambourine, clap, frame drum or toms |
| white-noise and glass risers, gong and crash impacts, "stop then drop" | **reversed mbira chords** swelling into sections, an **ocean drum**, and a **tape stop** (the whole band slows and dives in pitch). No risers, gongs or cymbals |
| a melodic lead plus a percussion bed | **call and response between treble and bass**: the mbira asks, the log drum answers. Later the log drum plays the hook and the mbira answers |
| no human-like voice (or synthetic voices) | a **saxello** (curved soprano sax) sings the lift and the final counter-line: a human voice with no singing, chanting or words |
| pedal or snap-style hooks (see `git log`) | a "da-da-DUM" cell climbing three times (C♯-E-**F♯**, E-F♯-**A**, then **C♯**), then a falling answer |
| single-take loops repeated | a **canon**: the hook in two mbiras three 16ths apart, panned left and right |

Quick objective check (librosa; `low-band onset grid` = where the bass and kick hit in a bar):

```
earlier tracks   tempo 129–136   grids  XxXxXxXxXxX.XxXx  XxXXXxXXXxXXXxxX  X.x.X.x.X.xxX.x.  ...   (kick or bass on the quarter notes)
FORGOTTEN GODS   tempo 112–114   grid   x.XxX..xx.X.X.x.                                          (syncopated, no quarter pulse)
```

## The hook ("Who Remembers?")

16th grid, swung. It enters at 0.000 s, and the whole climbing cell is heard within the first second:

```
bar 1  F#m9    C#5 E5 F#5-  | E5 F#5 A5-   | G#5 F#5 E5-    | C#5 E5---
bar 2  Dmaj9   C#5 E5 F#5-  | E5 F#5 C#6-  | B5  A5  F#5-   | (the log drum answers)
bar 3  Bm9     = bar 1
bar 4  C#7b9   C#5 E#5 G#5- | E#5 G#5 B5-  | A5 G#5 F#5 E#5 | F#5---  (suspended over the dominant: it loops back)
```

The same three-note cell appears three times, each time landing higher. The fourth bar swaps E for E♯ over C♯7(♭9), and that one half-step gives the song its "ancient" colour without any modal cliché. The log drum's answer in bar 2 is what people will move to.

## Structure

| Time | Section | |
|---|---|---|
| 0.00–4.21 | **hook** | mbira hook, log-drum answers, kick on 1 and 3, cabasa |
| 4.21–21.05 | **groove** | second mbira interlocks on the "a" of every beat (kutsinhira); vibraphone chords; kalimba doubles from 12.6 s; cajon fills |
| 21.05–29.47 | **lift** | relative-major lift; saxello melody grown from the hook's cell; mbiras "rain" in 16ths; ends in a **tape stop** at 28.95 |
| 29.47–37.89 | **log-drum hook** | the drop: the bass plays the hook; balafon octaves; at 33.16 the roles reverse and the mbira answers |
| 37.89–46.32 | **ancestors** | the hook as a two-mbira canon over bowed vibraphone; the kick rests 2 bars (the log drum keeps walking), then one bar of four-on-the-floor pushes into... |
| 46.32–54.74 | **final** | ...a **key change to G♯ minor**: hook + saxello counter-line + kalimba + balafon |
| 54.74–63.15 | **tag** | the hook once more with everything; the last dominant hangs; final G♯m(add9) hit at **61.05** while the log drum slides down an octave |

The cue list (27 cues, one every 0.3–4.2 s) is in `FORGOTTEN_GODS_SYNC.json`.

## Sound and mix

- The mbira and kalimba keys are retuned to equal temperament. Each VCSL key was measured by the pitch of its first 150 ms (what the ear hears in a pluck). The hook is accurate to ≤ 10 cents on every note.
- The mbira's bottle-cap buzz (deze) is reinforced with an envelope-following rattle.
- The log drum is FM synthesis: a pitch pop on the stick impact, a wah filter that opens on each strike, a wooden knock and soft saturation.
- Spaces: a short wooden room, a plate, a dark 2.6 s stone-cave reverb, and a 1/8-triplet ping-pong delay whose swing crosses the groove's swing.
- Master: bus glue, a gentle soft clip, and a 4× oversampled true-peak limiter at −12 LUFS (louder than our −14 LUFS soundtracks, because this is meant as a standalone release).

## Rebuild

```bash
git clone https://github.com/sgossner/VCSL /path/to/VCSL      # CC0 samples
pip install numpy scipy soundfile librosa pyloudnorm numba
cd source && VCSL_DIR=/path/to/VCSL python3 render.py .. --stems
```

The build is deterministic and takes about 40 s. Set `GODS_LUFS=-14` for a −14 LUFS master.
