# JAKE LEG beat map

`src/beat_map.js` (`const BM`) is generated from the score and the locked master `music/full/JAKE_LEG_C_FINAL.wav`.
128 BPM, bar 1.875 s, beat 0.46875 s (28.125 frames), 16ths swung 0.56, 32 bars = 60.000 s = 3600 frames, loops to 0.
Bar 1 is `BM.bars[0]`; `ST(bar0, step)` in motion.js gives any swung 16th.

- `events.kick clap step lead banjo bass conga djembe bongo wood shaker`: objects with `t`, `v`; notes add `p` (MIDI) and `d`;
  steps add `foot` (L/R), `kind`, `bar`, `step`. `banjo` holds the banjo's own lines (it also doubles `lead` in bars 5-8, 21-32).
- `kind`: `slap` = the sole landing flat (foot-drop slap), `heel` = heel, `stomp` = whole foot, `scuff` = dragged toe.
- `env.mix lead banjo bass step conga kick`: 60 per second, read with `E(name, t)`.
- `accents`: s 3 section start, 2 loud slap or stomp, 1 backbeat (beats 2 and 4). `freezes`: the four stops (never a frozen picture; feet go on).

| Section | Bars | Time (s) |
|---|---|---|
| HOOK | 1-3 | 0.000-5.625 |
| STOP1 | 4-4 | 5.625-7.500 |
| HOOK2 | 5-7 | 7.500-13.125 |
| STOP2 | 8-8 | 13.125-15.000 |
| MYSTERY | 9-12 | 15.000-22.500 |
| SPEAKEASY | 13-16 | 22.500-30.000 |
| POISON | 17-20 | 30.000-37.500 |
| CONSEQUENCES | 21-24 | 37.500-45.000 |
| CLIMAX | 25-28 | 45.000-52.500 |
| LEGACY | 29-32 | 52.500-60.000 |

## Every footstep

| Bar | Start | Steps |
|---|---|---|
| 1 | 0.000 | 0.469 L heel, 0.938 R heel, 1.406 L slap, 1.538 L heel, 1.772 R stomp |
| 2 | 1.875 | 2.344 R heel, 2.812 L heel, 3.178 R stomp, 3.516 L stomp, 3.647 R scuff |
| 3 | 3.750 | 4.219 R heel, 4.688 L heel, 5.156 R slap, 5.287 R heel, 5.522 L stomp |
| 4 | 5.625 | 6.094 R heel, 6.562 L stomp, 6.797 R slap, 6.928 R heel, 7.162 L slap, 7.266 L heel |
| 5 | 7.500 | 7.969 L heel, 8.438 R heel, 8.906 L slap, 9.037 L heel, 9.272 R stomp |
| 6 | 9.375 | 9.844 R heel, 10.312 L heel, 10.678 R stomp, 11.016 L stomp, 11.147 R scuff |
| 7 | 11.250 | 11.719 R heel, 12.188 L heel, 12.656 R slap, 12.787 R heel, 13.022 L stomp |
| 8 | 13.125 | 13.594 L heel, 14.062 R stomp, 14.297 L slap, 14.428 L heel, 14.531 R slap, 14.662 R heel, 14.766 L slap, 14.897 L stomp |
| 9 | 15.000 | 15.469 R heel, 15.938 L heel, 16.406 R slap, 16.538 R heel, 16.772 L stomp |
| 10 | 16.875 | 17.344 R heel, 17.812 L heel, 18.178 R stomp, 18.516 L stomp, 18.647 R scuff |
| 11 | 18.750 | 19.219 L heel, 19.688 R heel, 20.156 L slap, 20.288 L heel, 20.522 R stomp |
| 12 | 20.625 | 21.094 L heel, 21.562 R stomp, 21.928 L slap, 22.031 L heel, 22.266 R stomp |
| 13 | 22.500 | 22.969 L heel, 23.438 R heel, 23.906 L slap, 24.038 L heel, 24.272 R stomp |
| 14 | 24.375 | 24.844 R heel, 25.312 L heel, 25.678 R stomp, 26.016 L stomp, 26.147 R scuff |
| 15 | 26.250 | 26.719 R heel, 27.188 L heel, 27.656 R slap, 27.788 R heel, 28.022 L stomp |
| 16 | 28.125 | 28.594 R heel, 29.062 L stomp, 29.531 R stomp, 29.663 L heel, 29.766 R slap, 29.897 R heel |
| 17 | 30.000 | 30.469 L heel, 30.938 R heel, 31.406 L slap, 31.538 L heel, 31.772 R stomp |
| 18 | 31.875 | 32.344 R heel, 32.812 L heel, 33.178 R stomp, 33.516 L stomp |
| 19 | 33.750 | 34.219 R heel, 34.688 L heel, 35.156 R slap, 35.288 R heel, 35.522 L stomp |
| 20 | 35.625 | 36.094 R heel, 36.562 L heel, 36.797 R slap, 36.928 R heel, 37.163 L stomp, 37.397 R scuff |
| 21 | 37.500 | 37.734 R scuff, 37.969 L heel, 38.438 L slap, 38.569 L heel, 38.803 R stomp, 39.038 L slap, 39.141 L heel |
| 22 | 39.375 | 39.609 L scuff, 39.844 R heel, 40.312 R slap, 40.444 R heel, 40.678 L stomp, 41.016 R stomp, 41.147 L scuff |
| 23 | 41.250 | 41.484 R scuff, 41.719 L heel, 42.188 L slap, 42.319 L heel, 42.553 R stomp, 42.788 L slap, 42.891 L heel |
| 24 | 43.125 | 43.359 L scuff, 43.594 R heel, 44.062 R stomp, 44.297 L slap, 44.428 L heel, 44.531 R slap, 44.663 R heel, 44.766 L slap, 44.897 L stomp |
| 25 | 45.000 | 45.469 L heel, 45.938 R heel, 46.406 L slap, 46.538 L heel, 46.772 R stomp |
| 26 | 46.875 | 47.344 R heel, 47.812 L heel, 48.178 R stomp, 48.516 L stomp, 48.647 R scuff |
| 27 | 48.750 | 49.219 R heel, 49.688 L heel, 50.156 R slap, 50.288 R heel, 50.522 L stomp |
| 28 | 50.625 | 51.094 R heel, 51.562 L stomp, 51.928 R slap, 52.031 R heel, 52.266 L stomp |
| 29 | 52.500 | 52.969 L heel, 53.438 R heel, 53.906 L slap, 54.038 L heel, 54.272 R stomp |
| 30 | 54.375 | 54.844 R heel, 55.312 L heel, 55.678 R stomp, 56.016 L stomp, 56.147 R scuff |
| 31 | 56.250 | 56.719 R heel, 57.188 L heel, 57.656 R slap, 57.788 R heel, 58.022 L stomp |
| 32 | 58.125 | 58.594 R heel, 59.062 L stomp, 59.297 R slap, 59.428 R heel, 59.663 L slap, 59.766 L heel, 59.897 R stomp |
