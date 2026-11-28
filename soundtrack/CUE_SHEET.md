# THE POSSESSED NUNS — 1632 · Original Soundtrack

**File:** `THE_POSSESSED_NUNS_FINAL.wav` · 48 kHz / 24-bit stereo · 66.5 s
**Tempo:** 132 BPM (one bar = 1.818 s, one beat = 0.455 s) · **Key:** D minor (harmonic minor with a Phrygian E♭)
**Master:** −10.5 LUFS integrated, −2.0 dBTP true peak, LRA 4 LU. The bass is mono below 120 Hz.

## Musical identity

- **The hook:** a 3-3-2 syncopated harpsichord figure, D–A–D–**E♭**–D–C♯–D–A. The E♭ is a forbidden neighbour note that gives the motif its "wrong-but-beautiful" pull. In its third bar the whole figure slips up a semitone (the "Phrygian slip"), which is the creepy fingerprint of the track.
- **Cadence signature:** ♭II/♭VI → V (E♭→A, B♭→A) recurs at every section seam.
- **The possessed organ:** a bariolage toccata that whips sixteenths around a fixed pedal note, accented 3-3-2 against the four-on-the-floor kick.
- **The lament:** a descending oboe/shawm counter-line (A–G–F–E–D … E–C♯) under the hook.
- No voices of any kind, and no drones or jump-scare stingers. All the effects (bells, wood, rattles, reversed organ, impacts) land on the grid.

## Cue sheet (for animation sync)

| Time (s) | Bar | Section | What happens (sync point) |
|---|---|---|---|
| 0.00 | 1 | **Intro: hook** | Harpsichord hook, low church bell D, tubular bell. Kick is filtered and the space is left open for narration. |
| 1.82 | 2 | | Hook answer (F–E–D–C♯–B♭–A). Castanet flurry and a metallic rattle swell. |
| 3.64 | 3 | **A: main rhythm** | Impact and reversed-organ suck-in. The groove starts: kick, clap, woodblocks in 3-3-2, bouncy bass. |
| 5.45 | 4 | | B♭ bar. Woodblock fill on beat 4. |
| 7.27 | 5 | | **Phrygian slip**: the hook jumps up a semitone (E♭). Second church bell. |
| 9.09 | 6 | | Dominant A. Rattle on beat 4. |
| 10.91 | 7 | **B: energy up** | Lament counter-melody (oboe) enters with pizzicato off-beats, shaker and galloping 16th bass. The hook gains mordents and a low octave. |
| 12.73 | 8 | | Woodblock fill. |
| 14.55 | 9 | | Slip bar again, with a tom fill. |
| 16.36 | 10 | | The hook *climbs* (G–A–C♯) instead of falling. |
| 18.18 | 11 | **Build** | G minor sequence (G–D–G–A♭). Tension riser begins. |
| 20.00 | 12 | | Harpsichord A–B♭ tremolo with a clap roll (8ths → 16ths → 32nds). |
| 21.82 | 13 | **C: organ dance** | **Big impact.** The possessed organ toccata takes over. Harpsichord off-beat stabs. |
| 23.64 | 14 | | Toccata moves to C major. Castanet fill. |
| 25.45 | 15 | | B♭ with "breathing" gaps in the organ. Frame drums and extra castanets join. |
| 27.27 | 16 | | Organ climbs (C♯–D–E–F–G). Tom fill. |
| 29.09 | 17 | | Organ leaps up an octave (A5–B♭5 peaks). |
| 30.91 | 18 | | Split bar E♭→A. Long tom run and rattle. |
| 32.73 | 19 | **D: darker** | Hook transposed to **G minor (A♭)**. Reversed organ. Deep bell G. |
| 34.55 | 20 | | **Half-time** drums: heavy, lurching. |
| 36.36 | 21 | | **Drop-out: the bells alone play the hook in C Phrygian.** Woodblocks plus a long rattle. |
| 38.18 | 22 | | Everything slams back on D7, with a tom fill. |
| 40.00 | 23 | | **7/8 stumble bar** (2+2+3). Organ stabs and a harpsichord run up the scale. |
| 41.59 | 24 | **E: climax** | **Biggest impact.** The hook moves to the organ, the harpsichord plays the toccata underneath, the oboe lament comes in an octave up, and bells hit every bar. |
| 43.41 | 25 | | Climax continues. Woodblock fill. |
| 45.23 | 26 | | Phrygian slip at full force. Toms. |
| 47.05 | 27 | | Dominant. Rattle. |
| 48.86 | 28 | | Hook in G minor on the organ. Riser starts. |
| 50.68 | 29 | | Climbing cadence to the top: G–B♭–A–C♯–E (highest point of the track). |
| 52.50 | 30 | **F: the twist** | **Sudden D MAJOR ("false salvation").** Recorder and dulcimer play the hook in major. 3-3-2 kick groove, no clap. |
| 54.32 | 31 | | B minor. Castanets. |
| 56.14 | 32 | | G major, the brightest moment. |
| 57.95 | 33 | | **The floor drops back into minor** (B♭ with F♮). The groove cuts out on beat 4. |
| 59.77 | 34 | **Outro** | Impact. The original hook returns, doubled by a low organ. |
| 61.59 | 35 | | Hook answer. Drums stop after beat 2. |
| 63.41 | 36 | | Hook tail falls onto a held dominant A with a B♭ (♭9), which stays unresolved. Reversed organ swells. |
| 65.23 | (37) | **Loop point** | Final low bell D plus a harpsichord D: resolves into bar 1 if looped. Ring-out to 66.5 s. |

To loop seamlessly, cut at **65.23 s** and go back to 0.00. The reversed-organ swell then resolves straight into the opening hook.

## Rebuilding

```
apt-get install fluidsynth fluid-soundfont-gm
pip install numpy scipy soundfile pedalboard mido pyloudnorm
python3 soundtrack/render.py
```

- `score.py` holds every note, drum hit and effect of the composition, with humanised timing, velocity and swing.
- `render.py` handles synthesis and the mix and master. It uses an additive pipe organ, Hemony-style church bells, a synthesized drum kit, wood and metal percussion, and a convolution "stone nave" reverb. Harpsichord, oboe, recorder, dulcimer, pizzicato and tubular bells come from FluidR3 GM.
