# ADHD — BEAUTIFUL CHAOS · full soundtrack (LOCKED 2026-12-15)

`ADHD_BEAUTIFUL_CHAOS_FINAL.wav` — 62.000 s, 136 BPM, F♯ minor, 48 kHz / 24-bit, **−13.0 LUFS, −1.2 dBTP**
(limiter max 1.0 dB). Built from the approved Hook A; no samples, no voices.
`ADHD_BEAUTIFUL_CHAOS_SYNC.json` — beats (with 60 fps frames), sections, chords per bar, cues, kicks, and every
note of every melodic layer and every clock / keyboard / pen / drip / phone sound.

**Do not re-time, re-arrange or remix this file** (house rule 0.2). The film may only duck it under the narration.

The first 8 bars are the approved preview note for note: same code path, same random sequence, same stem gains.
Against the preview WAV the first 14 s correlate 0.9999 (residual −37 dB, i.e. only master-limiter differences;
the full master sits 1.3 dB lower because its target is −13 LUFS instead of −12).

| Bars | Time | Section | What happens |
|---|---|---|---|
| 1–8 | 0.00–14.12 | HOOK | the approved preview: pluck tune X, bell cascade Y and chip lead Z interrupt each other, then reconnect |
| 9–14 | 14.12–24.71 | THOUGHTS | a fourth voice W (whistle + soft lead, long notes) sings over the top while X keeps starting and losing its place; Z takes over (17.6 s); a different voice on every beat (21.2 s) |
| 15–20 | 24.71–35.29 | THE ROOM | busier bass bounce with slides and ghost notes; the room joins the drums: clock on the off-beats, keyboard bursts, pen clicks, water drips tuned to the chords, three phone dings (27.8, 30.4, 33.1 s) |
| 21–24 | 35.29–42.35 | THE TUNE | X finally completes all four bars without being interrupted: pluck + chip in unison, bell octave on the answers, whistle harmony, chords shouting the tune's rhythm |
| 25–28 | 42.35–49.41 | WARM | relative major (Dmaj9 – E – C♯m7 – F♯m7/C♯7): X at half speed on the soft lead and whistle, pad, twinkling bell; kick and clap never stop |
| 29–32 | 49.41–56.47 | TOGETHER | X (pluck), W (whistle above), Z (chip answers) and Y (bell cascades) in one arrangement, each in its own register |
| 33–34 | 56.47–60.00 | ENDING | the whole tune in unison, then the hook's fragment bar and run-up |
| 35 | 60.00–62.00 | HIT | F♯m9; the bell echoes the first five notes of X and the clock ticks twice, so the end loops into bar 1 |

34 bars of groove are exactly 60.000 s; there is one one-beat hole (the hook's own, 6.2 s) and no breakdown.

## Rebuild
```bash
cd source && python3 render_full.py ..     # ~40 s, deterministic; writes ../stems/ (git-ignored)
```
`source/`: `score_full.py` (sections 2–8) · `hook_core.py` (bars 1–8 = the preview's score) · `render_full.py` ·
`adhd_synth.py`, `adhd_mix.py`, `dsp.py` (same engine as the previews).

Not auditioned by a human before delivery: checked by measurement only (per-bar loudness −14.9…−12.1 LUFS,
mono fold-down −0.28 LU, grit check −19.3 dB median for the same detuned-unison reason as the preview).
