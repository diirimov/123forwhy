# Recordings used by the song

Only the notes and hits the scores really play: trimmed, tuned to the measured pitch, levelled, 24-bit FLAC with a `.json` index. Written by `../source/pack.py` (52 banks, 548 recordings); a render needs no download.

| Library | Used for | Licence |
|---|---|---|
| `sfzinstruments/karoryfer.black-and-green-guitars` | Gretsch Anniversary, Hofner Club | CC0 1.0 |
| `sfzinstruments/karoryfer.growlybass`, `karoryfer.black-and-blue-basses`, `karoryfer.emilyguitar`, `karoryfer-bigcat.cello` | basses, muted guitar, cello strokes in the string section | CC0 1.0 |
| `sgossner/VCSL` | tenor saxophone, Steinway, TX81Z, tubular bells, wood block, whip, tambourine | CC0 1.0 |
| `sgossner/VSCO-2-CE` | violins, violas, trumpets, trombones, flute, timpani | CC0 1.0 |
| `sfzinstruments/virtuosity_drums`, `body_percussion`, `freepats/world-percussion` | drum kit, congas, timbale strokes, cowbell, claps, snaps, shakers | CC0 1.0 |
| **jRhodes3d** by Jeffrey Learman, https://github.com/sfzinstruments/jlearman.jRhodes3d | Rhodes in B (`bank_rhodes*`) | **samples CC BY 4.0** (music made with them: CC0) |

**When cloning the Gretsch library**, its `.gitattributes` converts line endings inside the WAV files and turns them into noise. Before checkout: `echo '* -text -eol' > .git/info/attributes` (or re-checkout after that).
`../parts` holds the synthesiser parts (Surge XT 1.3.4, programmed here) as 24-bit FLAC; to change one, install Surge and see `../source/surge.py`.
