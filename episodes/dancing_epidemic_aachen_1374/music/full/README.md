# AACHEN 1374, Dance of Possession: the full minute

Order: `../../BRIEF_FULL_FILM.md`, "MUSIC — FULL 60-SECOND ARRANGEMENT". 134 BPM, 134 beats, exactly 60.000 s (2 880 000 samples), 48 kHz / 24 bit.
Beat n is at n x 60/134 s. Beat 0 = 0.000, the drop = beat 7 = 3.1343 s, bar n after the drop = 3.1343 + n x 1.791045 s.

| File | What |
|---|---|
| `AACHEN_FULL_SOUNDTRACK_V2.wav` | the soundtrack, narrator in the hook only |
| `AACHEN_FULL_SOUNDTRACK_V2_MUSIC_ONLY.wav` | the same without him |
| `stems/` | FLAC, 20 parts; they add up to the mix before the master |
| `cues/AACHEN_FULL_BEATMAP.json`, `.csv` | the format of the opening's map, plus `sections`, `accents`, `soft_kicks` (the heartbeat of the night) and more parts under `events` |
| `source/`, `samples/` | everything needed to rebuild; the other recordings are read from `../previews/samples` |

0 to 15 s are the samples of the approved opening (`../opening_v2/`): bit for bit up to 14.6 s, at most one 24-bit step apart up to 15 s.

## Sections
| Time (s) | Beats | Bars | Section | Against the first drop | What is new |
|---|---|---|---|---|---|
| 0.000 - 3.134 | 0-6 | | hook, narrator | -0.9 LU | approved |
| 3.134 - 15.672 | 7-34 | 0-6 | first drop | 0 (-11.1 LUFS) | approved |
| 15.672 - 22.836 | 35-50 | 7-10 | development A, calls and answers | +0.1 | the figure upside down (E D E, G F G, A G A) climbing over a falling bass (A G F E); altos, a low recorder and short bows answer; lute, tambourine; a heartbeat drum in bars 7-8; louder breathing in bars 8-10 |
| 22.836 - 30.000 | 51-66 | 11-14 | development B, the climb | -0.1 | starts low on B4 and climbs with every bar to A5 over a rocking E and F; field drum; the kick is silent for the last beat |
| 30.000 - 36.269 | 67-80 | 15-18.5 | second peak, sea of blood | +1.4 | four parts of women in full chords, the old tune in the middle and a new one on top; swelling held voices far left and right; bass in octaves, feet on every beat |
| 36.269 - 38.955 | 81-86 | 18.5-19 | dry groove | -0.1 | **beat 81: one stroke, the choir and the whole room are gone.** Kick, bass, hands, feet, strings |
| 38.955 - 46.119 | 87-102 | 20-23 | church | +0.1 | the figure in the mirror (E D E G F E) in the lowest voices, a fifth above it, far sopranos, a small organ, bells on every half bar; B flat against E in bar 23 |
| 46.119 - 49.702 | 103-110 | 24-25 | lift, Cologne | +1.5 | one stroke, one beat of drums and rising bows, then on **beat 104 = 46.567 s** the whole town in F and G |
| 49.702 - 56.866 | 111-126 | 26-29 | the motif returns | +0.3 | the hook in two parts, a varied third bar, the drums of the peak |
| 56.866 - 59.552 | 127-132 | 30-31.5 | night | -1.4 | one low voice, heartbeat, bass; fingertips on the beats, a heel on beats 129 to 132 |
| 59.552 - 60.000 | 133 | | final stroke | +1.4 | the dance is back, a drum run leads into beat 0 |

## Strongest strokes
Measured in the finished mix, the six hardest beats of the minute: 67 (30.000), 104 (46.567), 133 (59.552), 81 (36.269), 87 (38.955), 7 (3.134 s). Next: 111 (49.702).
Smaller: 55 (24.627 s, a low fall: boom and feet, for the collapse), 35 (15.672), 75 (33.582), 103 (46.119).

## Checks
| | |
|---|---|
| Loudness, true peak | -10.8 LUFS, -2.3 dB; after AAC 320k -10.8, -2.2 (approved cut: -11.2, -2.3) |
| 5 s windows from 15 to 50 s, against the first drop | -0.4 to +1.4 LU; through a phone speaker -1.1 to +1.3 |
| Holes | quietest half beat -16.6 dB, in the night; longest stretch without a kick 0.90 s (the roll before the peak) |
| Loop | no click: the burst at the seam is weaker than an ordinary beat; the beats go on 447.8 ms apart |
| Kicks against the beat map | 120, worst 0.08 ms |
| Clashes (`clash.py`) | the F over E of the mode, as in the approved track, and passing notes over the soft held bows; no two voices a semitone apart (one major seventh, E over F, in the lift) |
| Grit, median / worst second | -22.9 / -17.1 dB (approved opening -23.5 / -17.1); the lift alone -19.9, all of it from the high voices |
| Closed "Mmm" in the women's voices | none |
| Listener model, "makes you dance" minus "background music" | first drop +8.5, development +6.0 and +6.1, peak +4.8, dry groove -0.2 (only 2.7 s long, so a rough reading), church +3.1, lift +4.9, return +5.8, night +4.2 |
| Sound classifier, whole mix | music in every section; no horn, alarm, scream or synthetic voice |

Nobody has listened to it: the machine measures, the ear test is still open.

## Tried and dropped
Fiddle (cost dance feeling in every section), a turning lyre and plucked answers (sounded like a video game), long held tunes, two-note echoes of pipe and bows (heard as a car horn), a church a fifth lower in A.

## Rebuild
`pip install numpy scipy soundfile numba pyloudnorm && cd source && python3 render.py` (about 4 minutes, 5 GB of memory). Then `energy.py`, `accents.py`, `final_check.py`, `clash.py`, `listen.py`, `grit_check.py`.
Score: `source/possession_full.py`; the approved bars come from `source/possession_opening.py`.

**Credit line for the video description:** Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513 (epic-choir by thepok).
Everything else is CC0 (VCSL, VSCO-2-CE, sfzinstruments body_percussion).
