# NODDING SYNDROME, music round 3: African identity, club groove

| File | Tempo, key | Narrator ends | Drop |
|---|---|---|---|
| `NODDING_V4_AFRICAN_FUNK.wav` | 134 BPM, E minor | 3.55 s | 3.582 s |
| `NODDING_V5_JUNGLE_GROOVE.wav` | 136 BPM, C minor | 3.50 s | 3.529 s |
| `NODDING_V6_DARK_AFRO_HOUSE.wav` | 130 BPM, F minor, deep swing | 3.66 s | 3.692 s |

48 kHz, 24-bit, stereo, 15.000 s; a plain cut out of a longer arrangement (`continuous/`, 28 to 30 s), no fade, no ending. `music_only/` is without the narrator, `groove_only/` is drums and bass alone from the drop, `cues/` holds beats, kicks and the notes of the tune.
(The numbers V4 to V6 are used twice: round 2 in `previews_2/` had other songs under them.)

## The groove first
Measured on Kuru: its bass notes on the off-beats are as loud as the kick (-0.3 to -1.5 dB, 30-150 Hz) and the kick rings about 100 ms. In the rejected V1 they were 5 to 6 dB weaker and the kick rang 67 ms. Here: -0.8 to -2.8 dB and 98 to 110 ms. The drum and bass parts were written and measured before the tunes were mixed in.

## The songs
- **V4**: the funk of Rio (boom . . cha . . cha . boom . boom . cha) on djembe, Ghanaian bobobo drums, agogo, log drum and gourd. No kick on beat two: the bass plays it. Kalimba call, two high knocks, a drop, two steps up (the second time onto the wrong note, B flat); two balafons answer inside the same bar. Drum fill at the end of bar 4, then a straight kick joins and the tune lifts.
- **V5**: straight kick with a broken low drum across it, djembe and congas in sixteenths, two shakers, a bass that stretches from note to note, marimba in threes. A low, airy wooden flute flips up a fourth and falls back, and ends differently in every bar; in bar 5 it comes in late on purpose.
- **V6**: four on the floor, a bass that leans on the off-beats, congas, djembe, clave, talking drum. Kalimba and marimba sing one falling figure over F minor, D flat, B flat minor and then G flat, the wrong floor; balafon and thumb pianos play only in its gaps.

## Sound sources
Recordings, all CC0: kalimbas (Tanzania, Kenya), mbira (Zimbabwe), nyunga nyunga (Mozambique), balafon, marimba, wooden flute (baroque recorders from the VCSL library, played with scoops, flips and breath: no free recording of an African flute was found), bobobo drums (Ghana), djembe, congas, slit drum, agogo, claves, gourd shaker, claps; club kick and hats from the Sonic Pi set. Synthesised: the hollow bass, some breath and risers; Surge XT 1.3.4 for the bite of the bass and the soft layers of V6. No voices of any kind apart from the narrator (`bm_george`, the recording of round 1).

## Rebuild
As in `previews_2/README.md` (Surge XT, `SURGE_USR`); `cd source && python3 render.py [v4 v5 v6]`. Uses only `../samples` and `../../previews/narration`. Surge's oscillators run free, so V6 comes out very slightly different: the WAVs here are the reference.

## Checked on the delivered files
- 720 000 frames, no clipping, the cut equals the continuous version; -11.9 LUFS; peak after AAC -0.8 / -2.5 / -1.8 dBFS (worst of 128k and 192k); no gap before the drop or in the fills.
- Speech recognition gets the full line in all three, also through a simulated phone speaker; in simulated street noise it slips on a word in V4 and on the start of the line in V6.
- No human sounds found in the music by a sound classifier.
- Melodies against every score in the repository and the other songs that were found: no run longer than 6 intervals. Two first drafts were thrown out here: V4 repeated the hook of an earlier Afro dance draft, V5 a run of a PTSD draft.
- `grit_check.py`: V4 ok (-20.9), V5 and V6 WARN (-19.7 / -20.4 against -21), slightly rough.
- A music/text listening model puts "makes you want to dance" level with Kuru for V4 and V6 and above it for V5. It also puts the rejected V1 level with Kuru, so this is a weak hint. Nobody has listened by ear.
