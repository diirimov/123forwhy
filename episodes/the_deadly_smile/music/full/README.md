# THE DEADLY SMILE: the song (Version C, "Say Cheese", full length)

`THE_DEADLY_SMILE.wav`: 66.400 s, 48 kHz, 24 bit, instrumental, **locked**. 126 BPM funk-disco in F minor, swing 0.56, 34 bars and a last hit.
-13.5 LUFS, -2.5 dBTP. Its first eight bars are the approved 15 s demo, note for note (`source/ds_c_hook.py` is that demo, frozen; correlation with the
delivered demo 0.99998 once the level is matched).

**The idea.** The song is in F minor, and the tenor saxophone keeps bending the minor third (A flat) up to the major third (A): the sound of a
sad chord being forced to smile. The film uses the same bend as a muscle pulling at a face. Only once, at 59 s, does the harmony turn to F major by itself.

| Bars | Time | Section |
|---|---|---|
| 1-8 | 0.00-15.24 | HOOK, as approved: the grin (1, flat 3, 5, 3 bent up), the horns' "dum-da-dum", the line that slides down, the climb |
| 9-12 | 15.24-22.86 | CREEP: the slide becomes a tune; saxophone low, clavinet and bass in unison, violins answer |
| 13-16 | 22.86-30.48 | WIRES: the horns call, the saxophone answers over a rising floor; at 30.24 the saxophone alone, A flat to A |
| 17-24 | 30.48-45.71 | GRIN II: the hook with trumpets, high violins and a new string line |
| 25-28 | 45.71-53.33 | SPASM: the band hits only the rhythm of the grin (steps 0 3 5 6); the saxophone breaks out in between |
| 29-31 | 53.33-59.05 | GRIN III: everything, the loudest; the chords lift, D flat, E flat |
| 32 | 59.05-60.95 | THE SMILE: F major; the same notes, and nobody has to bend the third |
| 33-34 | 60.95-64.76 | CODA: the bent grin once more, almost alone; the climb |
| end | 64.76-66.40 | last hit, the third bent up and held; it leads back into bar 1 |

- `cues/THE_DEADLY_SMILE_BEATS.json` every note, hit, bend, section and stop, with times · `midi/` the score
- `source/ds_full.py` the score · `source/render_full.py` sound, mix, master · `source/full_qa.py` the checks
- `../samples/pack` every recording the song uses (28 banks), so a re-render needs no download

```bash
cd source && python3 render_full.py --out OUT && python3 full_qa.py OUT
```

All played by real recordings (credits in `../samples/README.md`; Rhodes: **jRhodes3d by Jeffrey Learman**, samples CC BY 4.0, music made with them CC0). No voice of any kind.
