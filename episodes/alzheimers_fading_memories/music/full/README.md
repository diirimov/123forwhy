# ALZHEIMER'S — full soundtrack (from HOOK 1 "Paper Carousel")

The 60 s score for the film *ALZHEIMER'S — THE MEMORY THAT FADED*, built from the chosen **Hook 1** (130 BPM,
A minor, music box + old upright piano over a four-on-the-floor). **Locked**: the film cuts to this file, and it is
never overwritten. A new version would be `ALZHEIMERS_FINAL_V2.wav`.

| File | What it is |
|---|---|
| `ALZHEIMERS_FINAL.wav` | master, 48 kHz / 24-bit stereo, 60.40 s, **−14.0 LUFS**, true peak **−1.8 dBTP** |
| `stems/ALZ_STEM_01..12_*.flac` | 12 stems (bass, clap, harp, hats, kick, music box, perc, piano, piano chords, string pad, string theme, vintage crackle); they sum to the master before the master bus |
| `score_events.json` | the beat grid, sections, chords per bar, cues, every instrument's onsets and the lead notes (the film's `tools/az_beatmap.py` reads it) |
| `source/` | `score_full.py` (the composition), `render_full.py` (mix and master); engine files `dsp.py`, `instruments.py`, `alz_inst.py`, `samples.py` (VCSL CC0 samples) |

Re-render: `cd source && python3 render_full.py` (needs the VCSL samples in `~/.cache/hms/VCSL`).

## Cue sheet (bar = 1.846 s)

| Time | Section | Music | Film |
|---|---|---|---|
| 0.00 | hook | the music-box hook from sample 0 over a kick-and-bass pulse; no intro | the table, the hook line, the first flash at 1.846 |
| **3.69** | past (**drop**) | full drums and crash, the hook with a string countermelody (Am, F, C, E7) | the warm past: laughing, dancing, wedding, baby, dinner |
| 11.08 | brain | tighter drums, piano doubling the box, harp "neuron sparkle" arpeggios that thin out, tom fill | neural pathways glow, then weaken |
| 16.62 | small | the first phrase stumbles and repeats; tight drums | small losses (keys, kettle, a name) |
| 22.15 | strange | the chords slide off-key (Fm, A♭, E7♭9) while the piano double fades away | a familiar hallway distorts |
| 29.54 | old | the hook returns warm with a pad; its answer never comes | the photo album, she smiles at him |
| 36.92 | break | a held high E ("Mom?"); **stop-time at 38.77** with the phrase breaking off ("Who are you?"); **shatter hit at 40.62** | the daughter's face falls, faces vanish |
| **44.31** | climax | maximum drums, the hook an octave up with the countermelody | the montage of collapse |
| 53.54 | final | soft drums and pad; a closing phrase on Dm6, E7 | the hands, the smile |
| **59.08** | final hit | last downbeat, short ring-out | the final caption |

QA: per-bar loudness −12…−15 LUFS through the groove (the stop-time bar is −20 by design), with no harsh or grinding
content (`grit_check.py`, median −25.7, worst −22.6). No voices or vocal samples of any kind; the vintage crackle stem sits far below the mix (−67 LUFS).
