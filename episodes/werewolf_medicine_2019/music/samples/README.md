# Recordings used by the three hooks

`pack/` holds the exact trimmed, tuned and levelled clips the scores play: `bank_*` (pitched) and `kit_*` (drums), 24-bit FLAC, each with a
`.json` index (measured pitch, offsets, source files). **Everything is CC0 1.0: no credit line is required.** There are no voices of any kind.

| Library (commit) | Used for |
|---|---|
| `freepats/spanish-classical-guitar` @6f4eb1b | the nylon guitar of V3 (recorded in 2008 from a Spanish classical guitar) |
| `sgossner/VCSL` @c1ea7bc | hand chimes, glockenspiel, xylophone, FM piano and clavinet (TX81Z), hats, cajon, claps, shakers, woodblock, snare, crash, bowed vibraphone, wine glass |
| `sgossner/VSCO-2-CE` @4403009 | violins, violas, pizzicato, trumpet, trombone, timpani |
| `sfzinstruments/karoryfer.swirly-drums`, `dsmolken.double-bass`, `body_percussion`, `freepats/world-percussion` | kick beater, the string thump on the front of every bass note, claps, egg shaker (taken from `episodes/dancing_dead/music/samples` on `claude/serene-wozniak-1oc9vq`) |

Synthesised in `../hooks/source/wm_inst.py`: kick, sub, the three basses, soft lead, analog lead, arpeggio, pad, the steel tooth of the music box,
the wind-up key and the teletype. The baby's rattle and the tablet bottle are real shaker recordings played through small resonances.
