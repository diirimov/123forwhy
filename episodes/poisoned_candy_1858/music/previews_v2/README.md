# THE POISONED CANDY: set 2, three new 15-second previews (2026-12-30)

Status: **waiting for the owner's choice.** Made after the owner sent the brief again; set 1 (`../previews/`) is
unchanged. New melodies, basslines, keys and arrangements; the same three styles, tempos and narrator line.

| | V1 THE CURSED CANDY SHOP | V2 ARSENIC WALTZ | V3 SWEET LITTLE DEATH |
|---|---|---|---|
| File (48 kHz, 24-bit, stereo, 15.000 s) | `POISONED_CANDY_V1_CURSED_SHOP_SET2.wav` | `POISONED_CANDY_V2_ARSENIC_WALTZ_SET2.wav` | `POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2.wav` |
| Tempo, key | 134 BPM, D minor (opening in D major) | 132 BPM, E minor, straight sixteenths | 136 BPM, F minor |
| Drop / narrator | 4.030 s / 0.28 to 3.99 s | 4.091 s / 0.34 to 4.05 s | 3.971 s / 0.22 to 3.93 s |
| The hook | a syncopated chant that spins on its first note, jumps a fifth and winds down | three slow steps down, then a swoon up and a sigh | a dotted zig-zag skipping rhyme, "DUM-da DUUUM" |
| Who carries it | detuned piano and short violins, a soft club pluck under them | violins; violas and cellos saw 3+3+3+3+2+2 | music box asks, a real clarinet answers, short soprano "Ah!" |
| Bass | a staccato tuba walking oom-pah | three rolling sixteenths after every kick | a sine that double-taps and slides |

Each preview is the first 15.000 s of a 29 s piece (`continuous/`), sample for sample.

## Measured on the delivered files

The machine that made these cannot hear. These are measurements and model opinions.

| | V1 | V2 | V3 | set 1 (V1, V2, V3) |
|---|---|---|---|---|
| Listener model (MusicCoCa), "makes you dance" minus "background, game, MIDI" | -6.9 | -1.2 | -5.9 | -5.9, -9.4, -7.1 |
| Loudness, LUFS / true peak, dBFS | -10.5 / -2.0 | -10.5 / -2.0 | -10.7 / -2.8 | |
| True peak after AAC 128k, dBFS | -1.3 | -1.6 | -1.9 | |
| Speech recogniser, plain and phone speaker | word for word | word for word | word for word | |
| Same with added street noise | "eating" heard as "meeting" | "In" lost | word for word | |
| Grit, median, dB | -22.3 | -22.1 | -20.8 | |

For scale on the listener model: Cholera V1 -6.2, Kuru -6.8, Tetanus -6.2 (approved tracks).

Originality: the longest run of identical intervals with any written tune in this repository, set 1 included, is 6
notes (`originality.py`). Second readers judged the tunes from memory, not against a database:

- Set 2's first drafts repeated set 1's habits (the same turn in two hooks, set 1's opening rhythm in V3, copied
  arrangement moves). All rewritten.
- V1's next hook opened like Purcell's Rondeau from *Abdelazer* (the theme of Britten's *Young Person's Guide*), and
  the one after had a faint echo of Bach's "Little" Fugue. Both rewritten. The final V1 hook differs from the last read
  by those notes only.
- Wrong-note clashes (bells, timpani, an echo, chord changes) were fixed.

## Known weak spots

- V1 reads as the most "background-like" to the listener model, though its "dance" reading is the highest.
- V3 stereo is narrower than the other two.

## Credit line if V3 is chosen

Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0,
https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok).

## Folder and rebuild

As set 1: `continuous/`, `music_only/`, `stems/`, `cues/`, `narration/`, `samples/` (only what is played), `source/`.

```bash
pip install numpy scipy numba soundfile pyloudnorm    # and ffmpeg
cd source && python3 render.py --stems    # reproduces the three previews exactly
```
