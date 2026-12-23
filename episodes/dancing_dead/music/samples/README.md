# Recordings used by the three previews

`pack/` holds the exact trimmed, tuned and levelled clips the scores play: `bank_*` (pitched) and `kit_*` (drums), 24-bit FLAC, each with a
`.json` index (measured pitch, offsets, source files). `setup_samples.sh` fetches the full public libraries if a new sound is wanted.
**Everything is CC0 1.0 or public domain: no credit line is required.** No speech synthesis, voice model or MIDI sound module is used.

| Library (commit) | Licence | Used for |
|---|---|---|
| `sgossner/VCSL` @c1ea7bc | CC0 | marimba, balafon, thumb pianos (Tanzania, Kenya, Mozambique, Zimbabwe), bowed vibraphone, wine glass, congas, frame drum, slit drum, agogo, shakers, claves, claps, crash, snare |
| `sgossner/VSCO-2-CE` @4403009 | CC0 | flute, pizzicato and short strings, big drum |
| `sfzinstruments/karoryfer.gogodze-phu-vol-i` @7452f62 | CC0 | the bobobo hand drums (five drums from Ghana, four strengths, four takes each) |
| `sfzinstruments/legato_vocal_tutorial` @fac6461 | CC0 | the men: one singer, 92 short and 23 long "a" notes |
| `sfzinstruments/body_percussion` @4ac9d89 | CC0 | stamping feet, claps, snaps, body slaps |
| `sfzinstruments/karoryfer.swirly-drums` @c40dafe | CC0 | djembe, floor tom, hats, kick beater |
| `sfzinstruments/karoryfer.emilyguitar` @b4920dc | CC0 | steel-string guitar |
| `sfzinstruments/dsmolken.double-bass` @c2985eb | CC0 | the string thump on the front of every bass note |
| `sfzinstruments/jlearman.SteelDrum` @dc15a36 | Unlicense (public domain) | steel drum |
| `freepats/world-percussion` @e54eb29 | CC0 | egg shaker, maracas, claps |

Synthesised in `source/dd_inst.py`: the kick, the sub boom, the three basses, a faint tone under marimba, kalimba and talking drum.
The **talking drum** is a real quinto conga stroke bent in pitch; no talking-drum recording with a clean licence was found.
The **men** are one recorded singer: each voice takes another of his notes and moves it to the target, so the throat differs. Notes above his
top B flat are raised with the formants kept (Rubber Band R3).
