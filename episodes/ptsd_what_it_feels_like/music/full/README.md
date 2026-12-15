# PTSD: WHAT IT FEELS LIKE · full soundtrack (LOCKED)

`PTSD_FINAL.wav` — grown from the approved hook B "Panic Attack". **138 BPM, 4/4, 36 bars = 62.609 s**, C♯ minor → E major,
48 kHz / 24-bit, **-14.0 LUFS integrated, -1.2 dBTP**. Do not re-time, re-pitch or re-arrange (CLAUDE.md §0.2).

The first 8 bars are the approved hook (same score, instruments, stem levels; correlation with the hook file 0.97,
the difference is a faint music box doubling the top notes in bars 1–2). Nothing in the hook was rewritten.

## Form

| Section | Bars | Time | What happens |
|---|---|---|---|
| I Hook | 1–8 | 0.00–13.91 | The approved hook. Bar 3 (3.48 s) full groove; bar 5 the heart doubles; bar 7 (10.43 s) the climb E–F♯–G♯; bar 8 from 13.04 s the heart alone |
| II Tension | 9–13 | 13.91–22.61 | The surge twice per bar, its top note climbing every half bar; spiccato strings; bar 13 (20.87 s) the dim7 rocket, snare build, breath in |
| III Dance | 14–21 | 22.61–36.52 | The strongest section: hook phrase in octaves with music-box ghosts in the gaps, then the lifted variation A–B–C♯m (29.57 s) with a violin counter-line; highest held note 33.37 s |
| Hit | 22 | 36.52–38.26 | Chord hit, the music box falls, only the heart is left |
| IV "Dad?" | 23–26 | 38.26–45.22 | Half-time heart; the zither whispers the launch and the music box answers; the harmony turns towards major (E at 41.74 s) |
| V Warmth | 27–32 | 45.22–55.65 | The same surge in E major; kick and bass return at 45.22, claps at 48.70 |
| VI Resolution | 33–36 | 55.65–62.61 | E–A–B–E; the top note steps down home; final chord 60.87 s, calm heartbeat; loops into bar 1 |

## Cues (also in `PTSD_BEATMAP.json` → `cues`, with 60 fps frames)

| Time | Frame | Bar.step | Cue |
|---|---|---|---|
| 0.000 | 0 | 1.0 | hook: surge 1 |
| 0.326 | 20 | 1.3 | top note C# |
| 2.065 | 124 | 2.3 | top note D# |
| 3.478 | 209 | 3.0 | groove bar 3 (cut to memory) |
| 3.804 | 228 | 3.3 | top note E |
| 6.957 | 417 | 5.0 | hook restated, heart races |
| 10.435 | 626 | 7.0 | climb E-F#-G# (impact bar) |
| 11.304 | 678 | 7.8 | peak G# |
| 13.261 | 796 | 8.10 | heart alone |
| 13.913 | 835 | 9.0 | TENSION |
| 20.870 | 1252 | 13.0 | build: dim7 rocket |
| 21.630 | 1298 | 13.7 | held A (b9) |
| 22.609 | 1357 | 14.0 | DROP: the dance |
| 29.565 | 1774 | 18.0 | lifted variation A-B-C#m |
| 33.370 | 2002 | 20.3 | highest held note G# |
| 36.522 | 2191 | 22.0 | THE HIT |
| 37.391 | 2243 | 22.8 | heart only |
| 38.261 | 2296 | 23.0 | DAD? half-time |
| 41.739 | 2504 | 25.0 | first major chord (E) |
| 45.217 | 2713 | 27.0 | WARMTH: surge in E major |
| 48.696 | 2922 | 29.0 | claps return |
| 55.652 | 3339 | 33.0 | RESOLUTION |
| 60.870 | 3652 | 36.0 | FINAL CHORD |
| 61.196 | 3672 | 36.3 | home note E |

## Beat map

`PTSD_BEATMAP.json`: grid (144 beats with frames), sections, chords per bar, cues, and every event per layer
(`kick`, `kick_soft`, `lub`, `dub`, `clap`, `rim`, `snare_fill`, `cym`, `ohat`, `lead` notes with pitch/length, `lead_top`,
`surge` launch times, `bass`, `stab`, `box`, `breath` in/out, `counter`) plus 60 fps loudness envelopes of the mix and each stem (`env60`).

## QA

Section loudness: I −14.1, II −13.6, III −13.7, hit −13.9, IV −15.5, V −14.2, VI −13.5 LUFS; short-term max −12.7.
Limiter max gain reduction 2.6 dB; mono fold-down −0.3 dB; no samples at full scale; grit median −23.8 dB (clean ≤ −22).

## Source

`source/song.py` (score), `source/render_full.py` (instruments, levels, master, beat map), the rest is the frozen hook engine.
Re-render: `cd source && python3 render_full.py ../` (about 90 s, deterministic). Stems go to `stems/` (git-ignored).
