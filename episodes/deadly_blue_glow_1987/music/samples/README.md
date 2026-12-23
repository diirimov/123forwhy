# Recordings used by the three demos

`pack/` holds only the clips the scores play: trimmed, tuned to the measured pitch, levelled, 24-bit FLAC, each with a `.json` index. `make_pack.py` writes it; a build from
the pack and a build from the full libraries give identical audio on every channel. There are no singing or shouting voices in the music.

| Library (commit) | Used for | Licence |
|---|---|---|
| `sfzinstruments/karoryfer.black-and-blue-basses` @6e7d674 | the electric basses of A and C | CC0 1.0 |
| `sfzinstruments/karoryfer.black-and-green-guitars` @b3b3249 | rhythm guitar | CC0 1.0 |
| `sfzinstruments/karoryfer.weresax` @a4d756b | alto sax | CC0 1.0 |
| `sfzinstruments/karoryfer.big-rusty-drums` @f07ce00 | live snare, hats, toms, crash, surdo (22-inch tom), kick beater | CC0 1.0 |
| `sgossner/VCSL` @c1ea7bc | Steinway B, vibraphone, hand chimes, congas, agogo, whistle, cowbell, shakers, tambourine | CC0 1.0 |
| `sgossner/VSCO-2-CE` @4403009 | violins, violas, cellos, trumpet, trombone, flute | CC0 1.0 |
| `freepats/world-percussion` @e54eb29, `sfzinstruments/body_percussion` @4ac9d89 | egg shaker, pandeiro strokes, claps | CC0 1.0 |
| `sfzinstruments/jlearman.jRhodes3d` @4508215 | Rhodes electric piano (`bank_rh*`) | see below |

**Rhodes:** jRhodes3d by Jeff Learman. Music made with it is free of conditions; the sound files themselves are CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
The clips in `pack/bank_rh.flac` and `pack/bank_rh_h.flac` were shortened, retuned and levelled. **The finished music needs no credit line.**

Synthesised in `../hooks/source`: kicks, sub, the FM bass of B, the sequencer layer of A's bass, the ondes, the counter's click, machine snare, clap and hats, tamborim.

`voice/narration_raw_24k.wav`: the locked line, Kokoro `bm_george`, en-gb, speed 1.05, one take (`../hooks/source/voice_raw.py`).
