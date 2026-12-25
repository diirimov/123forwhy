# SCROFULA, ROYAL TOUCH V1B: the open vowel

Brief: `../../BRIEF_V1B_VOWEL_FIX.md`. The approved V1B stays as it was in `../previews_v3_choir/`.

- `SCROFULA_ROYAL_TOUCH_V1B_CROWD_HOOK_CHOIR_OPEN_VOWEL_NARRATED.wav`: the corrected preview, 15.000 s, 48 kHz / 24 bit, a plain excerpt.
- `music_only/`: without the voice, the whole piece, and `*_CHOIR_ALONE.wav` (the choir layer by itself).

## Where the "Mmmm" came from
1. **The recordings.** The singers' medium-loud "ah" on high notes (E5 to G5) has almost nothing above 1.8 kHz (about 27 dB down): two lone overtones, which is a hum. A few takes (mostly the E's) are closed towards "oh" as well.
2. **The slide.** A tied note slid in over the whole interval by bending the recording, and that bends the vowel down too: "mmm-aah", worst on the leap of a fourth, D to G, at 5.5 s and 9.1 s.
3. **The doubling.** On the highest notes both groups of a section played the same recording 9 ms apart; that cancels overtones and sounds hollow.

## What was changed (only in the choir; same notes, chords, times, side-chain, hall, loudness)
- `source/vowel.py` holds every sung note at the singers' own open "ah" from its first moment to its last: a slow equaliser on the real voices, with the ring at 2 to 4.5 kHz that an open "ah" has. The yardstick is the "Aaaah" on "king".
- The two groups never sing from the same recording, and closed takes are used only when nothing else is near.
- Slides are a whole tone at most; tied notes pass into each other at equal power just before the step, with a light push on every new note so that the rhythm stays.

## Measured (the machine that made this cannot hear)
| | approved V1B | corrected |
|---|---|---|
| Ring of the choir layer, 1900-4500 Hz against 150-1900 Hz ("Aaaah" on "king": -12.1 dB), median | -13.9 | -10.5 |
| the same at 5.55 to 5.78 s / 9.13 to 9.36 s (the weakest moments of the whole piece before) | -16 to -17 / -16 | -12 / -12 |
| Moments in which a single voice is nearer to "oh" or "oo" than to "ah" | 26 % | 0.6 % |
| Jump in level at the joints between notes, worst tenth | +6.1 dB | +4.0 dB |
| Loudness, whole / drop (LUFS) | -11.54 / -10.73 | -11.53 / -10.72 |
| Complete mix by bands: below 120 Hz, 150-900 Hz, 1.9-4.5 kHz, above 5 kHz | - | 0.00, +0.07, +0.75, +0.02 dB |
| Choir against the tune, 350 to 4500 Hz | -0.6 dB | -0.7 dB |
| Tuning, 90 % of the sung notes within | 13 cents | 14 cents |

The ring measure was not told where to look: it named 5.55-5.78 s and 9.13-9.36 s by itself, the two places the user heard. (The "ah / oh / oo" measure shares its reference with the correction, so by itself it would prove little.) Until 4.465 s, where the choir begins, the file is identical to the approved one. The tune is found 100 %, the narrator's line is recognised as before, peak after AAC 128k -1.8 dBFS, grit -21.5 dB, rebuild bit-identical, excerpt rule passed.

## Rebuild
`cd source && python3 render_choir.py b` (needs `../samples`, `../../previews_v2/samples`, `../../previews_v2/narration`). Checks after `render_choir.py b --tmp --stems`: `hum_check.py`, `vowel_check.py`, `joins.py` (with `parts.py`), `choir_tune.py`, `look3.py`. `python3 vowel.py` learns `vowel.json` again (needs the choir library).

Credit line for the video: *Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513*
