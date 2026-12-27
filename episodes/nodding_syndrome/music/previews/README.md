# Three music previews

Each file is the first 15.000 s of a piece that plays on (`continuous/`, about 28 s, 14 bars after the drop). The cut is plain: no fade, no last hit, no resolution. 48 kHz, 24-bit, stereo.

| | V1 CURSED RHYTHM | V2 UNCONTROLLABLE | V3 SILENT VILLAGE |
|---|---|---|---|
| Tempo, key, feel | 134, A minor with a raised 7th, light swing | 136, G minor with a tritone, dead straight | 130, C sharp minor, soft swing |
| Hook | E C E F, then it lands on the wrong note (B, a tritone away) | a tic: B flat, G every three sixteenths, then a long note where nobody expects it | a step, a leap and a long rolled note, bar after bar; the fourth lands a tritone away |
| Lead / answer | real kalimbas / balafon | dark plucked synth with a real thumb piano inside / bass and pluck riff | real marimba / folk harp and strumstick, wine glass |
| Bass | bouncing log bass | heavy, fills the holes the tic leaves | round, rolling sixteenths |
| Drums | club kick, bobobo drums (Ghana), talking drum, gourd, wood | hard short kick, claps, darbuka, bongos, djembe in threes | four on the floor, congas, djembe, shakers |
| Narrator / drop | 0.13 to 3.55 s / 3.582 s | 0.08 to 3.50 s / 3.529 s | 0.13 to 3.66 s / 3.692 s |

The narrator is the channel's `bm_george`: "Uganda, 2009. Children couldn't stop nodding." The hook is already playing under him from the first sample; the drop comes 30 ms after his last sound.

## Checks on the delivered files (measured; nobody has listened with ears)

| | V1 | V2 | V3 |
|---|---|---|---|
| Loudness of the drop, LUFS | -11.9 | -11.5 | -11.9 |
| Music under the narrator, LUFS (first second) | -16.7 (-17.9) | -17.4 (-17.8) | -16.8 (-17.3) |
| True peak; peak after AAC 128k | -3.3; -0.7 | -3.3; -1.7 | -3.3; -2.5 |
| Rise at the drop, full range / phone speaker | 4.9 / 6.2 dB | 5.8 / 6.3 dB | 4.9 / 5.6 dB |
| Loss in mono | 0.2 dB | 0.3 dB | 0.3 dB |
| `grit_check.py`, median | -21.6 ok | -17.4 WARN | -22.9 ok |

- Speech recognition (Whisper base) gets the line right in all three plain and through a simulated phone speaker (V1 plain spells the last word "Notting"). With added street noise V2's last word was heard as "running".
- V2's grit warning comes from the fast plucked lead (without it: -23.9). Seven other versions of the sound moved it by about 1 dB at most, and the approved JIAO QI hook reads -18.1.
- YAMNet hears no human sound in the music (strongest score 0.002 of 1). There are no voice recordings in it.
- Originality: the leads were compared, in any key, with the 429 note sequences found in the sources and note lists of the earlier projects available here. V1 and V2 share no run of five intervals with any of them. V3 shares one run of five with a side theme of Kuru, across a bar line, with another rhythm.

## Rebuild
    cd source && python3 render.py [v1 v2 v3] [--tmp DIR]      # uses ../samples only; needs numpy scipy numba soundfile pyloudnorm
    python3 check.py DIR                                       # after --tmp DIR
Scores: `v1_cursed.py`, `v2_uncontrollable.py`, `v3_village.py`. Instruments: `nod.py`. Desk and master: `desk.py`. Narrator: `narrator.py` (`--speak` needs Kokoro). `NOD_BARS=7` renders a short draft.
