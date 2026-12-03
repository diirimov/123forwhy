# THE VAMPIRE EPIDEMIC — 1732 (soundtrack)

**`VAMPIRE_EPIDEMIC_FINAL.wav`**: stereo, 48 kHz, 24-bit, 65.33 s, 134 BPM, D minor with the Balkan raised 4th (G#).
Master: -11.0 LUFS integrated, -1.15 dBTP true peak, no clipped samples.

`VAMPIRE_EPIDEMIC_SYNC.json`: sections, every beat, every heartbeat, the hook notes and 83 sound-design
sync points (slams, creaks, bats, shovels, bells, risers) for the animation.

## The hook ("the Bite")
`A4 · D5 · F5 · G#5 A5 · G#5 F5 E5` in a 3+3+2 Balkan accent, answered by `D5 C#5 D5 E5 A4`.

## Structure (bar = 1.791 s)
| time | bars | section |
|---|---|---|
| 0.00 | 0 | Hook: coffin-lid slam + heartbeat kick + the Bite on lute and dulcimer |
| 1.79 | 1-6 | Groove: heartbeat kick, claps, bouncing bass, off-beat chops; sparse melody leaves room for narration |
| 12.54 | 7-13 | Dark verse: the hook inverted on low violins; darbuka, frame drum, shovel strikes |
| 25.07 | 14-20 | Build: gothic pipe organ + strings carry the hook, galloping bass, climb |
| 37.61 | 21 | Turn: stop-time, bats, creak, riser |
| 39.40 | 22-27 | Variation, "the Gravediggers' Dance": a 2-beat tune answered by shovels and bat wings; G minor / D / E-flat |
| 50.15 | 28 | Turn: dominant stop-time, racing heartbeat, creak + riser |
| 51.94 | 29-34 | Finale: the hook in full (organ, violins in octaves, dulcimer, lute, cascades, church bells) |
| 62.69 | 35 | Last call: heartbeat + the hook alone, mirroring the opening |
| 64.48 | 36 | Final coffin-lid slam on D, ring-out |

## Rebuild
Sources in `source/`: the shared engine (`dsp.py`, `samples.py`, `instruments.py`), `vamp_inst.py` (dulcimer, organ,
violins, creak, shovel, bats, wind, bells, risers), `song.py` (composition), `render.py` (mix/master), `qa.py`.
Samples: VCSL (CC0), sparse checkout at `$VCSL_DIR`.

    cd source && python3 render.py ..

---

# V2 — `VAMPIRE_EPIDEMIC_V2.wav` (current)
Same tempo, key, structure and hook DNA as V1; refined for groove and replay. V1 is preserved as
`VAMPIRE_EPIDEMIC_FINAL.wav` and `backup_v1/`; its score is frozen in `source/song_v1.py`.
Stereo, 48 kHz, 24-bit, 65.33 s, -11.0 LUFS, -1.15 dBTP. Sync map: `VAMPIRE_EPIDEMIC_V2_SYNC.json`
(119 events, 4 freezes, 42 strong accents never more than 3.6 s apart).

What changed:
- **Hook:** staccato 3+3+2 call with a double G#-A wobble: `A · D · F · G#A · G#A F E`. The answer ends on an
  octave pop (A4 to A5), and the empty half-beat after it is filled by a bat, shovel or coffin-knock reply.
- **Opening = ending:** bar 0 and bar 35 are a tutti unison hook. Lute, dulcimer, pizzicato, a church-bell
  carillon and the bass two octaves down all play it, with timpani on its 3+3+2 (organ and violins join at the end).
  The loop is seamless.
- **Groove:** four-on-the-floor heartbeat from bar 1, swing 5.5 % to 8 %, a rubber bass with slides into the
  octaves, ghost snares, coffin knocks on the off-beats, 16th tambourine.
- **Freezes** (band stops, a heartbeat, creak or bats reply): 6.7 s, 17.5 s, 31.8 s, 58.9 s.
- **Finale:** carillon bells double the hook, timpani on every downbeat, a 16th "drive" bass, a freeze at 58.9 s,
  then a bomb on B-flat. The last bar is the tutti hook, then the coffin slam.

---

# V3 CLEAN — `VAMPIRE_EPIDEMIC_V3_CLEAN.wav` (current)
V2 with two synthetic sound-effect layers muted at the mixer. The score, arrangement, humanisation and mix of
everything else are bit-identical to V2: the difference is under -55 dB outside the removed moments, and the
overall level shift is 0.02 dB from loudness re-normalisation. V2 is preserved in `backup_v2/` and as
`VAMPIRE_EPIDEMIC_V2.wav`.

Removed (nothing put in their place):
- **Bat flutters:** synthetic gated noise bursts at 27 Hz with an up-and-down filter sweep. They read as an electronic
  buzz/squeak and peaked +21 dB over the rest of the mix in the 2-6 kHz band.
- **Coffin creaks:** a regular pulse train through wood resonators. It rendered as a gliding sawtooth-like buzz, and
  was exposed solo in the 6.7 s freeze.

Kept: bells, the bell carillon, heartbeats, shovel strikes (real anvil recordings), coffin knocks, wind, risers, impacts.
Sync map: `VAMPIRE_EPIDEMIC_V3_CLEAN_SYNC.json` (bat and creak events removed; 98 events, 4 freezes).
Rebuild: `cd source && VAMP_MUTE=bats,creak VAMP_OUT=VAMPIRE_EPIDEMIC_V3_CLEAN.wav VAMP_OUT_JSON=VAMPIRE_EPIDEMIC_V3_CLEAN_SYNC.json python3 render.py ..`
