# THE MAD HATTERS - beat map

132 BPM, 8th swing 0.59, 60.0 s, 33 bars (bar = 1.8182 s). Events per track (exact, from the score code):

- `bass`: 267
- `bass_sub`: 87
- `bass_wood`: 128
- `beat`: 132
- `block`: 75
- `boom`: 6
- `cello_pizz`: 52
- `clap`: 64
- `clar2`: 12
- `clarinet`: 274
- `crash`: 6
- `cue_drop`: 4
- `cue_final_hit`: 1
- `cue_freeze`: 2
- `cue_mercury_hit`: 1
- `down`: 33
- `eighth`: 264
- `hat`: 226
- `kick`: 137
- `mbox`: 25
- `n_bass`: 265
- `n_clar_low`: 31
- `n_harm`: 12
- `n_lead`: 274
- `n_mbox`: 25
- `n_pizz`: 190
- `piano_chop`: 128
- `piano_lead`: 241
- `pizz`: 191
- `pizz_lead`: 31
- `scissors`: 31
- `snare`: 83
- `tamb`: 190
- `watch`: 262

Sections:

- bar  1   0.000 s  hook: Clarinet + staccato piano hook from sample 0 (the approved preview)
- bar  3   3.636 s  answer: The answer climbs (blue F#5, Ab5); freeze on beat 4 of bar 4
- bar  5   7.273 s  hook_full: Drop: hook with piano octaves, cellos, tambourine
- bar  7  10.909 s  slip: The hook slips a semitone onto the Neapolitan Db
- bar  8  12.727 s  run: G7(b9) run up into the MERCURY hit
- bar  9  14.546 s  mercury: MERCURY: tutti hit on C, 2 beats of the watch alone, the tic as a pickup; ANS2 over Ab7-G7
- bar 11  18.182 s  body: Pizzicato takes the hook in the high octave, the clarinet doubles it low; watch forward
- bar 15  25.454 s  symptoms: The hook with the tic doubled (tremor turns); freeze 2 on beat 4 of bar 18
- bar 19  32.727 s  drop2: Drop 2: crash + sub, hook in piano octaves, tambourine
- bar 21  36.364 s  slam: The slip onto Db with a crash (the slam), then ANS2
- bar 23  40.000 s  street: Climax: ANS1 + its sequence, hook in two octaves, tambourine 16ths, scissors + block
- bar 27  47.273 s  payoff: False relief: the hook in A-flat major and E-flat major, then Fm-G7 / Ab7-G7
- bar 31  54.545 s  ending: The hook returns (loop link)
- bar 32  56.364 s  final_run: G7(b9) run up into the final hit
- bar 33  58.182 s  final_hit: Final hit on C; the pocket watch ticks on into the loop

Freezes: 6.818-7.273, 32.273-32.727

Verification (logged events vs measured onsets of the stems, 30 ms window): {"kick": {"rate": 1.0, "median_ms": 1.6, "n": 137}, "clap": {"rate": 1.0, "median_ms": 0.6, "n": 64}}
