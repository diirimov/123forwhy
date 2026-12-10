# The Family That Couldn't Sleep — Original Soundtrack V2

**Status: delivered for review, not yet approved.** V1 (`../music/`) is untouched. Once V2 is approved it is LOCKED (CLAUDE.md §0.2).

**Italian tarantella × Eurodance × Balkan house, 140 BPM.** A new hook, "La Veglia", is chosen from a four-candidate lab (`HOOK_LAB.md`). It runs over a four-on-the-floor club kick, a bouncing 3+3+2 bass locked to the hook, on-beat tamburello, offbeat open hats, claps on 2 and 4, a Balkan darbuka and accordion offbeat stabs. The track dances from the first sample and never breaks down. The unsettling colour comes only from the minor melody: the harmonic-minor C♯ and a Neapolitan E♭. No voices, no horror effects, and two clock ticks in total.

## What changed from V1 (the feedback: not catchy or danceable enough)

| V1 | V2 |
|---|---|
| 136 BPM, 12/8 tarantella triplets over a 4/4 kick (the feet and the melody disagree) | 140 BPM, straight 16ths with a light swing: kick, bass, hook and percussion share one grid |
| long tremolo hook, dramatic violins, harmonic-minor drama | a short bouncing hook; the head (D-D-D) is identifiable in under 2 s |
| clock ticking through whole sections | 2 ticks in 65 s; the clock became a melody (the "Pendolo" drop riff) |
| stop-time freezes, a 'hypnotic' slowdown, a ring-out | no breakdown: the kick plays every beat from 0.000 to 63.429 except one 0.2 s kick drop before the final hook |
| gallop bass in triplets | the DP deep bass bouncing in the hook's own 3+3+2, octave bounces, walking approach notes into every chord |
| kick and bass lighter than the Dancing Plague benchmark | low end matched to the DP master (40–160 Hz within ±1.2 dB); the kick has a beater click so the beat reads on phones |

## Deliverables

| File | What |
|---|---|
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2.wav` | the master, 48 kHz / 24-bit stereo, 65.000 s |
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2_PREVIEW_15S.wav` | 0–15 s preview (intro, drop, the hook doubled) |
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2_HOOK_LAB.wav` | the four hook candidates over the same groove (see HOOK_LAB.md) |
| `stems/TFTCS_V2_STEM_0*.wav` | 7 stems: drums, percussion, bass, mandolin, accordion, violins, bells/clock/fx (they sum to the pre-limiter mix) |
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2_BEATMAP.json` | beats, downbeats, 16th grid, sections, cues, accents, per-layer events, every melody note, all with 60 fps frames |
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2_BEATS.csv / _EVENTS.csv` | the same as spreadsheets |
| `THE_FAMILY_THAT_COULDNT_SLEEP_V2_MARKERS_audacity.txt` | label track |
| `source/` | the generator (song.py = score, render.py = mix/master/exports, tar_inst.py, dp_engine.py, qa tools) |

## Tempo and grid

| | seconds | frames @ 60 fps |
|---|---|---|
| BPM | **140.0**, 4/4 | |
| beat | 0.428571 | 25.714 |
| 16th (off-16ths swung to 53 %) | 0.107143 | 6.429 |
| bar | 1.714286 | 102.857 |
| first kick + hook | 0.000 | 0 |
| full groove (drop) | 3.4286 | 206 |
| final hit | 63.4286 | 3806 |
| file end | 65.000 | 3900 |

Beat *n* (0-based) is at `n × 0.428571 s`; bar *k* (1-based) starts at `(k−1) × 1.714286 s`. The kick sits on every beat from 0.000 to 63.429 s; the claps fall on beats 2 and 4.

Downbeats (s): 0.000, 1.714, 3.429, 5.143, 6.857, 8.571, 10.286, 12.000, 13.714, 15.429, 17.143, 18.857, 20.571, 22.286, 24.000, 25.714, 27.429, 29.143, 30.857, 32.571, 34.286, 36.000, 37.714, 39.429, 41.143, 42.857, 44.571, 46.286, 48.000, 49.714, 51.429, 53.143, 54.857, 56.571, 58.286, 60.000, 61.714, 63.429

## Structure

| Section | Time (s) | Frames | Bars | What happens |
|---|---|---|---|---|
| intro_hook | 0.000–3.429 | 0–206 | 1–2 | the hook 'La Veglia' on mandolin from 0.000 s over kick, claps and offbeat hats; lean bass, so the narration sits on top |
| hook | 3.429–17.143 | 206–1029 | 3–10 | the full groove: four-on-the-floor, bouncing 3+3+2 bass, tambourine and open hats on the offbeats, accordion offbeat stabs; the hook twice (second time doubled, violins answer) |
| call_response | 17.143–24.000 | 1029–1440 | 11–14 | mandolin calls (A-A-Bb-A-G-F), the accordion answers 'pa-pa-pa'; pumping offbeat bass, darbuka; violins join the answers in bar 4 |
| signature | 24.000–37.714 | 1440–2263 | 15–22 | THE DROP RIFF 'Il Pendolo': the D-A see-saw (the clock, played as a melody) on mandolin + accordion in unison, galloping bass, all percussion; second half with violins an octave up |
| spin | 37.714–44.571 | 2263–2674 | 23–26 | the tarantella spins: 16th-note mandolin cells, the Neapolitan E-flat chord, accordion punching the hook's 3+3+2; the floor never stops |
| final_hook | 44.571–58.286 | 2674–3497 | 27–34 | the hook at full power: mandolins in octaves and thirds, accordion, violins an octave up, galloping bass, every percussion layer |
| tag | 58.286–63.429 | 3497–3806 | 35–37 | the signature riff once more (the replay hook), then the hook's head as three tutti hits and the turn |
| end | 63.429–65.000 | 3806–3900 | 38 | final D-minor hit, ring-out, one quiet clock tick at 64.286 |

## The hook: "La Veglia"

- `Dm: D5 . . D5 . . D5 . F5 . E5 D5 C#5 . D5 .   (3+3+2 head, then the turn)`
- `Bb: F5 . . F5 . . F5 . A5 . G5 F5 E5 . F5 .   (the same, a third up)`
- `C:  G5 . . G5 . . G5 . Bb5 . A5 G5 F5 . E5 .  (a third up again)`
- `A:  A5 . . G5 . . F5 . E5 . . . C#5 D5 E5 .   (the answer falls; the turn leads back to D)`

Where: 0.000 intro, 3.429 drop, 10.286 doubled, 44.571 final, 51.429 final x2, 61.714 last head (tutti hits).  Signature drop riff: Il Pendolo (bars 15-22, 24.000-37.714; tag 58.286): D-A see-saw on 8ths + falling answer.

## Cue sheet (a new event at least every 1.71 s)

| Time (s) | Frame | Bar.step | Music |
|---|---|---|---|
| 0.000 | 0 | 1.0 | HOOK at 0.000: mandolin 'D-D-D, F-E-D-C#-D' + kick + one clock tick + distant bell |
| 1.714 | 103 | 2.0 | hook bar 2 climbs to F (B-flat chord); offbeat accordion 'chk' |
| 3.429 | 206 | 3.0 | DROP: full groove + hook (mandolin); bass bounces in the hook's own 3+3+2 |
| 5.143 | 309 | 4.0 | hook bar 2 (F-F-F); castanet 'ria' into bar 3 |
| 6.857 | 411 | 5.0 | hook bar 3 climbs to B-flat over C |
| 8.571 | 514 | 6.0 | the answer: A-G-F falling, E held, C#-D-E turn |
| 10.286 | 617 | 7.0 | HOOK AGAIN, doubled: accordion + low mandolin; the third D jumps an octave (D6) |
| 12.000 | 720 | 8.0 | violins answer the hook's turn |
| 13.714 | 823 | 9.0 | tambourine 16ths, accordion 'pa-pa' doubles |
| 15.429 | 926 | 10.0 | the hook closes on D (tremolo) + tom fill |
| 17.143 | 1029 | 11.0 | CALL & RESPONSE: mandolin call / accordion answer; pumping Eurodance bass |
| 18.857 | 1131 | 12.0 | the call drops to F (B-flat); answer rises D-E-F |
| 20.571 | 1234 | 13.0 | violins double the answer an octave up |
| 22.286 | 1337 | 14.0 | the call runs down to D; snare build + riser; the answer lands on C# |
| 24.000 | 1440 | 15.0 | SIGNATURE DROP: 'Il Pendolo' see-saw riff, mandolin + accordion unison, galloping bass |
| 25.714 | 1543 | 16.0 | the see-saw drops to D-F (B-flat) |
| 27.429 | 1646 | 17.0 | C-G see-saw; darbuka |
| 29.143 | 1749 | 18.0 | C#-E: the leading tone; darbuka roll |
| 30.857 | 1851 | 19.0 | SIGNATURE x2: violins join an octave up, full accordion register; the riff now leaps to D6 |
| 32.571 | 1954 | 20.0 | B-flat see-saw, accordion 'pa-pa' stabs |
| 34.286 | 2057 | 21.0 | C see-saw, castanets |
| 36.000 | 2160 | 22.0 | the riff climbs to C#6; tom fill |
| 37.714 | 2263 | 23.0 | SPIN: 16th tarantella mandolin, accordion stabs in 3+3+2, pumping bass |
| 39.429 | 2366 | 24.0 | the Neapolitan E-flat: the floor tilts |
| 41.143 | 2469 | 25.0 | back to D minor, the spin climbs to B-flat |
| 42.857 | 2571 | 26.0 | A7: mandolin tremolo crescendo + snare build into the final hook |
| 44.571 | 2674 | 27.0 | FINAL HOOK: everything; violins an octave up |
| 46.286 | 2777 | 28.0 | hook bar 2, castanets |
| 48.000 | 2880 | 29.0 | hook bar 3 |
| 49.714 | 2983 | 30.0 | the answer, tom fill |
| 51.429 | 3086 | 31.0 | HOOK x2: mandolins in thirds, the octave leap |
| 53.143 | 3189 | 32.0 | accordion 'pa-pa' doubles |
| 54.857 | 3291 | 33.0 | CLIMAX: the hook reaches C6 |
| 56.571 | 3394 | 34.0 | the hook closes on D; tom fill |
| 58.286 | 3497 | 35.0 | TAG: 'Il Pendolo' once more |
| 60.000 | 3600 | 36.0 | the see-saw on B-flat |
| 61.714 | 3703 | 37.0 | THREE TUTTI HITS on the hook's head (D-D-D), then the turn F-E-D-C# |
| 63.429 | 3806 | 38.0 | FINAL HIT: D minor tutti, boom, bell; one last clock tick in the ring-out |

## Strongest accents (cuts and impacts)

| Time (s) | Frame | Type | Description |
|---|---|---|---|
| 0.000 | 0 | hook | the hook starts on sample 0 |
| 3.429 | 206 | drop | the full groove lands |
| 10.929 | 656 | hit | the octave leap D6 |
| 17.143 | 1029 | section | call & response |
| 24.000 | 1440 | drop | the signature drop |
| 32.357 | 1941 | hit | leap to D6 |
| 37.500 | 2250 | hit | C#6 |
| 37.714 | 2263 | section | spin |
| 39.429 | 2366 | hit | E-flat chord |
| 44.357 | 2661 | stop | kick drop: only snare, fx, cym, mando, vln, acc, acc_st, fid for 2 16ths |
| 44.571 | 2674 | drop | final hook |
| 52.071 | 3124 | hit | octave leap D6 |
| 55.714 | 3343 | hit | C6 climax |
| 61.714 | 3703 | hit | tutti hit (hook head) |
| 62.042 | 3723 | hit | tutti hit (hook head) |
| 62.357 | 3741 | hit | tutti hit (hook head) |
| 63.429 | 3806 | final | final D-minor hit |

For choreography: kicks for feet (every beat); claps for head snaps (beats 2 and 4); the hook's D-D-D (steps 0, 3, 6) for shoulder pops; the accordion answers for the second group's reply; the Pendolo see-saw (8ths) for side-to-side sway; the spin's 16ths for whirls. All of them are in `events`.

## Measured (`source/qa.py`, `grit_check.py`, `chordcheck.py`, `hookscore.py`)

- **−14.00 LUFS integrated, −1.20 dBTP**, sample peak −1.21 dBFS, max limiter gain reduction 0.9 dB, 65.000 s.
- Sections (LUFS): intro −15.4 (room for the narrator) · hook −14.1 · call&response −14.3 · signature −13.8 · spin −14.0 · final hook −13.7 · tag −13.8. Short-term loudness per 2 bars after the intro stays between −14.4 and −13.7: no energy dips.
- **Groove:** the beat tracker finds 139.7 BPM, locked to the grid (median offset 31 ms; the DP master measures 35 ms). The low end matches the DP master within ±1.2 dB from 40 to 160 Hz.
- Mono fold-down −0.14 LU; phone proxy −6.1 LU (DP −8.1).
- Grit (non-tonal 1.5–10 kHz residual): **median −26.4 dB** (clean target ≤ −22; V1 −23.6).
- Mandolin hook pitch vs score: 105 notes, median +1 cent, none above 40 cents. Chord check (chroma vs harmony) median 0.67; the lowest bars are intended colour notes (D over E♭, C♯ over D minor).
- No clicks in the mix.
- Tonal balance vs DP: +6 dB at 640 Hz–1.3 kHz (mandolin and accordion carry the hook where DP's pipe sat higher), and −2 dB at 5–10 kHz.

## Sound design

- **Mandolin** (`tar_inst.mandolin`): phase-continuous modal steel strings, two per course; short notes picked and detached (bouncy), long notes in tremolo locked to the tempo (14 Hz = 6 strokes per beat at 140 BPM).
- **Accordion**: musette reeds (±13 cents) for the melody, a dry register for the offbeat stabs, the full 'master' register in the drops.
- **Violins**: the DP fiddle model, one bow stroke per note, in pairs left and right, for the playful answers; a sustained section only under the spin.
- **Drums**: the DP club kick plus a beater click and 170 Hz knock; VCSL (CC0) group claps, snare, hi-hats, tambourines, small shaker and darbuka (dum/tek/ka). The tamburello accents the beat; the open hat takes the offbeat.
- **Bass**: the DP deep bass (sub + growl), sidechained to the kick (−6 dB), mono below 120 Hz.
- De-grit (from the Vampire clean master) per layer: violins, mandolins, accordion, tambourine.

## Rebuild

```bash
source setup/env.sh                                   # VCSL_DIR
cd episodes/family_that_couldnt_sleep/music_v2/source
python3 render.py .. --preview --fresh                # V2 wav, preview, stems, beat map, CSVs, markers (~2 min)
python3 render.py .. --lab                            # the hook lab
python3 qa.py .. ../../../../archive/episodes/dancing_plague_1518/dancing_plague_1518/DANCING_PLAGUE_1518_EXTENDED.wav
python3 grit_check.py ../THE_FAMILY_THAT_COULDNT_SLEEP_V2.wav && python3 chordcheck.py .. && python3 hookscore.py
```

