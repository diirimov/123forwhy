# PTSD: WHAT IT FEELS LIKE — "THE HAUNTED DANCE", full soundtrack (V3, locked)

**`PTSD_V3_FINAL.wav`**: 64.615 s (35 bars), 48 kHz / 24-bit stereo, −14.0 LUFS integrated, −1.35 dBTP.
This is the approved prototype `music/v3/PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav` (Revision 2), developed to full
length. Its tempo, key, harmony, instruments, hook A, hook B, the 3+3+2 accent bar, the violin answers, the tag
and the final are copied **verbatim** from the prototype source (`source/proto.py` is kept here for reference).
Everything new is variation, countermelody, call and response and rhythmic development on the same instruments.
The prototype WAV and `music/v3/B_haunted_dance/` were not touched.

| | |
|---|---|
| Tempo / metre | 130 BPM, 4/4, straight 16ths; beat 0.4615 s, bar 1.8462 s; 35 bars; 3877 frames at 60 fps |
| Key | D Ukrainian Dorian (D E F G♯ A B C) |
| Vamp | Dm \| E7 \| Dm \| A7(♭9). The dominant carries the Hijaz B♭–C♯ colour |
| Loop | The tail decays to silence (the last 10 ms peak at −102 dBFS; first and last samples are 0), so the file loops cleanly back into the bar-1 kick |

## Form and cue sheet (bar numbers 1-based; all cues on bar lines unless marked)
| Bar | Time (s) | Section | Music | Suggested picture |
|---|---|---|---|---|
| 1–4 | 0.000 | **OPENING** | Hook A from sample 0 (bayan + cimbalom unison), full groove, the violin answer at the end of bar 2 (3.231 s), then the A7 phrase. Lighter by about 3 dB at 1–4 kHz in bars 1–2 (ramping back during bar 3) to leave room for the narration. About 2.4 LU under the integrated level | Narration "He came home from war five years ago. / But part of him never left." Birthday room |
| 5 | 7.385 | **MEMORY** | Hook A head + **violin countermelody** (new) | Memory of the friend |
| 6 | 9.231 | **IMPACT** | The approved **3+3+2 accent bar**: tapan + kick + bass + bayan/cimbalom A7♭9 hits at **9.231, 9.577, 9.923, 10.154, 10.500**, then a darbuka roll + bellows swell (10.62–11.08) | Explosion (9.23 = the blast; the later hits = dust, debris, loss of balance) |
| 7 | 11.077 | **HANDS** | Hook A head + violin countermelody, full groove | Reaching hands |
| 8 | 12.923 | **BALLOON** | Hook A bar 2. **One suspended beat at 13.846**: drums and bass stop; a cimbalom E7♭9 chord rings and the bayan's B4 trembles (bellows shake). At **14.308** the approved violin answer and a darbuka pickup bring the groove back | Hand → broken red balloon (13.85) |
| 9–12 | 14.769 | **BODY** | Hook A + A7 phrase, building: darbuka 16ths (the racing pulse, 3+3+2 accents), a **cimbalom inner pulse** (repeated 16ths, crescendo), tambourine 16ths from bar 11, tapan on the 1, a growing violin countermelody, bayan low octave in bar 11. Bar 12: two pre-drop hits (**21.231, 21.577**), darbuka roll + bellows swell | His body reacts: trembling, breathing, sweat, the stress-response anatomy |
| 13–20 | **22.154** | **DROP / FLASHBACK** (strongest) | Bars 13–16: hook A at full strength (bayan + cimbalom + bayan an octave lower) with the **violin countermelody** on top. Bars 17–20 (**29.538**): **hook B** as approved (bayan + violin + cimbalom unison, octave-low bayan, violin answers, the cimbalom recalling hook A). Tapan on 1, the "a" of 2, the "&" of 3 and the "a" of 4; frame drum; cimbalom off-beat chords; bass "a" push. Loudest section: −12.8 LUFS | The main war flashback (29.54 = second wave, peak) |
| 21–24 | 36.923 | **DEVELOP 1** | **Call and response**: the bayan calls with the hook heads and the violin answers with new phrases; the darbuka shifts to 3+3+2 accents, with tapan on 0, 6 and 11 | Story continues (present day) |
| 25–28 | 44.308 | **DEVELOP 2** | Hook B one notch below the climax, with a **low violin countermelody** (held notes) and violin answers | Story continues (the daughter reaching him) |
| 29 | 51.692 | **ACCENT 2** | The 3+3+2 accent bar again (51.692, 52.038, 52.385, 52.615, 52.962) + roll | A turning point / realisation |
| 30–33 | **53.538** | **WARM** | Hook A **re-voiced warm**: bayan with its 16' low reed prominent and a darker tone, slower reed beating; soft, dampened cimbalom (felt-soft hammers); the violin countermelody **an octave down** in its low register; a warm bayan chord bed and a soft bowed low-string pad. Kick, bass, clap and light percussion continue (no tapan) | Emotional resolution |
| 34 | 60.923 | **TAG** | The approved tag (hook A head over E7 → A7, leading tone C♯) | — |
| 35 | **62.769** | **FINAL HIT** | D minor: kick, tapan, frame drum, clap, D2 bass, D-minor cimbalom chord; the bayan closes its bellows; natural ring-out to 64.615 (last 0.25 s faded) | Final image / title |

## The hook (16ths; `g=` grace, `m=X` mordent, `v` vibrato, `s` bellows shake, `/X` violin slide)
```
Hook A  (Dm)  A4:3 g=B4 | G#4:1 | A4:2 | F4:2 | E4:4 v | r:2 | D4:1 | E4:1
        (E7)  F4:3 m=E4 | E4:1 | G#4:2 | B4:6 vs | r:4          violin answer: E5 (/B4) D5 B4
        (Dm)  C5:3 g=D5 | B4:1 | A4:2 | G#4:2 | A4:4 v | r:2 | G#4:1 | A4:1
        (A7)  C#5:3 g=D5 | Bb4:1 | A4:2 | G4:2 | A4:6 vs | r:2      (= hook B bar 4)
Hook B  (Dm)  D5:3 g=E5 | C5:1 | D5:2 | A4:2 | F4:4 v | r:2 | E4:1 | F4:1
        (E7)  G#4:3 m=A4 | A4:1 | B4:2 | E5:6 vs | r:4
        (Dm)  F5:3 | E5:1 | D5:2 | C5:2 | B4:4 v | r:2 | C5:1 | D5:1
        (A7)  C#5:3 g=D5 | Bb4:1 | A4:2 | G4:2 | A4:6 vs | r:2
Accent bar (A7b9): hits on 16ths 0 3 6 | 8 11, roll from 12
```
New countermelody over hook A (violin): `D5:6 C5:2 C5:4 D5:2 E5:2 | B4:4 D5:4 E5:6 r:2 | F5:6 D5:2 E5:4 D5:2 C5:2 |
E5:6 D5:2 C#5:4 E5:4`. The full notation of every line is in `source/full.py`.

**Bass** (short 8ths on the "&", sidechained 12 dB): `D2 D2 A1 D2 | E2 E2 B1 E2 | … | A1 A1 E2 A1`, with the "a"
push on 15 in the body, drop and development sections. It has no octave leaps.

## Instruments (the same as the prototype)
Bayan (additive free-reed model: reeds 6.5 Hz apart below 1.5 kHz, 16' reed, key onset, bellows arcs, shake,
ornaments). Violin (bowed model, slides). Cimbalom (Karplus-Strong 4-string courses). PolyBLEP + sub bass. B's
D-tuned kick with the tapan skin. VCSL (CC0) darbuka, frame drum, bass drum (tapan), tambourine and claps; a
synthetic shaker. The warm section adds one sustained colour, a soft bowed low-string pad (the same bowed model
with a cello body, dark and slow). FX are hall + room and the dotted-8th "memory" echo. There are no voices, SFX,
heartbeat, snare or march.

## Deliverables
- `PTSD_V3_FINAL.wav`: the master.
- `stems/PTSD_V3_STEM_{DRUMS,PERC,BASS,ACCORDION,CIMBALOM,VIOLIN,PADS_OTHER}.flac` (24-bit). Their sum equals the
  pre-glue, pre-limiter master input × −1.16 dB (sum error −125 dB). The reverb, room and echo returns are in
  PADS_OTHER together with the low-string pad.
- `PTSD_V3_BEATMAP.json`, which contains:
  - bpm, duration, 140 beats (t, bar, beat, energy), downbeats and chords;
  - sections (name, start, end, bar, LUFS) and cues;
  - ranked accents;
  - `drop`, `impact`, `balloon`, `warm` and `final_hit`;
  - per-layer events (kick, clap, tapan, frame, darbuka with kind, tambourine, bass / accordion / violin /
    cimbalom / pad notes with midi, dur, vel and layer);
  - 60 fps RMS envelopes of the mix and every stem.
- `PTSD_V3_MARKERS.csv` (downbeats + cues with 60 fps frame numbers) and `PTSD_V3_AUDACITY_LABELS.txt`.
- `QA_REPORT.json`.

## QA (measured on the final file)
| Check | Result |
|---|---|
| Integrated / TP / LRA | **−14.0 LUFS**, **−1.35 dBTP** (4× oversampled; ffmpeg −1.3), **LRA 2.8 LU** |
| Master chain | EQ → glue compressor (≤ 1.0 dB) → 4× oversampled look-ahead limiter (at most 2.0 dB, p99 0.3 dB) → TPDF dither |
| Section loudness (LUFS) | OPENING −16.5 · MEMORY −13.5 · IMPACT −15.7 · HANDS −13.1 · BALLOON −16.3 · BODY −14.2 (rising −15.0 → −13.9) · **DROP −12.8** (short-term peak −12.1) · DEVELOP 1 −14.3 · DEVELOP 2 −14.0 · ACCENT 2 −15.8 · WARM −13.6 · TAG −14.2 · FINAL −17.0 |
| Grit (`grit_check.py`) | median **−26.5 dB**, worst −21.3 dB (in the clean group) |
| Clicks / NaN | none (HF second-difference scan on the mix) / none |
| Lead pitch vs score (pYIN, 10-cent resolution) | bayan −8.7 c (103 notes), warm bayan +1.3 c, violin unison +1.3 c, violin countermelody −3.0 c, violin answers −8.0 c (medians; all within ±10 c) |
| Beat-map verification | kick events vs onsets of the kick track 138/138 (100 %, median 0.6 ms); tapan 68/68 (100 %, 1.6 ms); kick events vs low-band onsets of the **final mix** 137/138 (99.3 %, median 3.3 ms) |
| Groove | kick bloom 126 ms; bounce (sub on the "&" vs the beat) +13.6 dB in the drop and +13.1 dB in the opening; 0 bass octave jumps |
| Mono below 120 Hz | side/mid −26 dB below 120 Hz |
| Octave balance (drop) 2k/4k/8k | −15.4/−21.4/−29.0 dB (darker than Tetanus) |
| Loop seam | first and last samples 0.0; last 10 ms peak −102 dBFS |
| Deterministic | identical md5 on two renders (`8990ff0a…`) |

## Rebuild
```bash
cd source
NUMBA_CACHE_DIR=/tmp/numba python3 render_full.py --tracks /tmp/ptsd_tracks   # WAV, stems, beat map, markers
python3 qa_full.py /tmp/ptsd_tracks                                         # QA_REPORT.json
```
`full.py` is the arrangement, `render_full.py` the mix, master, stems and beat map, and `inst.py` / `dsp.py` /
`score.py` the engine (copied from the prototype; `inst.py` adds only `cello_pad`). `proto.py` and `render.py`
are the untouched prototype files, kept for reference.

## Honest notes
- I cannot listen. Everything was designed from the score and verified by measurement.
- The development sections sit about 1.3 LU under the drop. The material changes (call and response, 3+3+2 darbuka,
  low violin), but the loudness step from the drop is clear. The groove never stops.
- The opening and the balloon bar are the quietest musical parts (about −16.4 LUFS) by design: the narration and
  the one suspended beat.
- The 2.4 LU narration window covers bars 1–2. The exact narration duck (3–6 dB) is applied at film-mix time,
  not here.
