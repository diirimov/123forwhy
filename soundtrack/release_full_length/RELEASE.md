# The Possessed Nuns — 1632 (Full Version) · SoundCloud release

## Deliverables
| File | What |
|---|---|
| `THE_POSSESSED_NUNS_FULL_LENGTH.wav` | Master: 48 kHz / 24-bit PCM stereo, 2:46.0 (166.0 s) |
| `THE_POSSESSED_NUNS_FULL_LENGTH_320.mp3` | 320 kbps CBR MP3, 48 kHz, ID3 title and genre |
| `score_extended.py` | The full-length arrangement (88 bars plus the final chord), built on the approved `../score.py` |
| `render_extended.py` | The release render. It runs the approved `../render.py` synthesis, mix and master with release settings applied at run time |
| `analyze_release.py`, `RELEASE_QC.json`, `RELEASE_OVERVIEW.png` | Objective checks, with the spectrogram and loudness curve per section |

The approved film soundtrack (`../THE_POSSESSED_NUNS_FINAL.wav`, `../score.py`, `../render.py`) is **untouched**. The WAV's SHA-1 is still `ebdc0050be4b36ad272d7a6d19e9ba9fce32a55b`.

Rebuild: `python3 render_extended.py && python3 analyze_release.py`, then encode the MP3 with
`ffmpeg -i THE_POSSESSED_NUNS_FULL_LENGTH.wav -codec:a libmp3lame -b:a 320k THE_POSSESSED_NUNS_FULL_LENGTH_320.mp3`.

---

## Suggested title
**The Possessed Nuns — 1632 (Full Version)**

It matches the TikTok video, so viewers can find it. Alternatives for a more "single" feel: *Loudun, 1632*,
*Possessed (Loudun 1632)*, *Ursulines*.

## SoundCloud description
> In 1632, the Ursuline convent of Loudun, France, fell into what the Church called demonic possession. The exorcisms
> drew crowds from across the country, and a priest, Urbain Grandier, was burned for it.
>
> This is the full-length version of the soundtrack from our animated short *The Possessed Nuns — 1632*. Harpsichord,
> pipe organ, church bells and a lamenting oboe meet a driving dance beat at 132 BPM: a forbidden ritual that turns into
> a song you can't stop moving to. Demons… or mass hysteria?
>
> 100 % instrumental · composed, synthesised and produced from code.

## Genre & tags
- **Genre:** Dark Folk (alternatives: Medieval Dance, Dark Baroque)
- **Tags:** dark folk, medieval dance, baroque, dark baroque, pipe organ, harpsichord, church bells, gothic, dark
  academia, historical, loudun, possessed nuns, 1632, witch trial, occult, instrumental, tiktok, soundtrack,
  medieval, dance, folk electronic, dark ambient dance
- **Key / tempo:** D minor (harmonic minor, Phrygian E♭ colour), 132 BPM, 4/4

---

## Structure
| Time | Bars | Section | What happens |
|---|---|---|---|
| 0:00 | 1–8 | Intro | The hook from the very first downbeat on harpsichord and bells. Kick, bass and woodblocks join at 0:07 with an impact and a reversed organ swell. |
| 0:14 | 9–16 | Theme | The full groove. The hook twice, with mordents and a low-octave doubling. The fourth bar climbs instead of falling. |
| 0:29 | 17–22 | Lament | The oboe lament against the hook, pizzicato off-beats, galloping 16th bass. |
| 0:40 | 23–24 | Lift | G minor to A7: the harpsichord sequence and A–B♭ tremolo, a clap roll (8ths, 16ths, 32nds), a riser and a reversed organ. |
| **0:43** | 25–32 | **Drop 1: the organ** | The possessed organ toccata over the four-on-the-floor, with harpsichord stabs and bells on the 3-3-2 accents (climax 1). |
| **0:58** | 33–40 | **Hook drop** | The hook moves to the organ, the toccata to the harpsichord, the lament an octave up, bells every bar. It ends on the climbing cadence (climax 2). |
| 1:12 | 41–48 | **Hymn (new)** | A new B-theme in the relative major (B♭–F–Gm–A) on oboe and harpsichord, with the recorder an octave up on the answer phrase. It is built on the hook's 3-3-2 rhythm. |
| 1:27 | 49–52 | Descent | The darker harmony (Gm–E♭–Cm–D7) in half-time, with bells carrying the hook in C Phrygian. The kick stays. |
| 1:34 | 53–56 | Rise | The hook in G climbs back with the organ, toms, a riser and a roll. |
| **1:41** | 57–64 | **Drop 2** | The toccata again, with the hook on harpsichord above it. |
| 1:56 | 65–72 | Twist | The hook in D major (the "false salvation") on recorder and dulcimer. The 3-3-2 groove opens into full drums. |
| **2:10** | 73–80 | **Final climax** | Everything at once: the organ hook, the toccata, bells, the lament, and a new recorder descant on top (climax 3). |
| 2:25 | 81–86 | Coda | The hook returns on harpsichord and low organ while the groove gently thins. |
| 2:36 | 87–88 | Cadence | The hook in G, then E♭ to A7 with the climbing run and a roll. |
| 2:40 | 89 | Final chord | A D-minor tutti (organ, harpsichord, bells, bass, kick) ringing out to 2:46. |

---

## How the original was expanded and improved
**Kept, so it is recognisably the TikTok track:**
- The 4-bar hook (D–A–D–E♭… with the semitone "Phrygian slip"), the 132 BPM groove and the key.
- All instruments and sound design: FluidSynth harpsichord, oboe, recorder, dulcimer, pizzicato and tubular bells; the synthesised pipe organ, church bells, bass and drums; the stone-nave reverb.
- The organ toccata, the oboe lament, the climbing cadence, the D-major twist, and the exact mix and master code.
- The chroma match of the opening against the film soundtrack's opening is 0.89; the main theme section scores 0.88.

**Removed, because they only made sense under picture:**
- The full-band stops (twist stop, outro stop) and the 7/8 "stumble" bar.
- The drums-out bells bar and the stop-time ending.
- In this version the kick never drops out.

**New:**
- The **Hymn**, a B-theme that gives the song a second melody and a relative-major lift.
- A recorder **descant** over the final climax.
- A real **cadence and final chord** instead of a loop point.
- Three distinct climaxes, each 8-bar section ending with a fill, riser or roll, and a 4-bar descent instead of a long breakdown.

**Production for release (run-time settings, the approved code is unchanged):**
- Mid/side widening of the pads, harpsichord, organ, bells and reverb returns, while everything below 120 Hz stays mono.
- Metallic rattles and noise risers turned down 2–3 dB, so there is no grinding.
- The kick's beater click is band-limited to 2.5–7 kHz, and the kick and clap get a 0.4 ms attack ramp. This removed 3 single-sample clicks that QC found.
- The chord under the recorder descant was checked bar by bar. The descant was rewritten where it formed a tritone with the harmony.
- A macro-dynamics arc keeps the breakdowns lower and lifts each climax.
- The master runs at −9.5 LUFS with a −1.8 dB true-peak ceiling, so the MP3 also stays at or below −1 dBTP.

## Objective verification (`RELEASE_QC.json`)
| Check | Result |
|---|---|
| Format | WAV PCM 24-bit, 48 kHz, stereo, 166.0 s |
| Integrated loudness | −9.5 LUFS (club and streaming-competitive for dark folk-dance; SoundCloud does not normalise) |
| True peak | WAV −1.8 dBTP · MP3 320 −1.0 dBTP |
| Clipping, NaN, DC offset | 0 clipped samples, no NaN, DC below 0.0002 |
| Clicks / discontinuities | 0 (3 found and fixed in an earlier pass) |
| Limiter gain reduction | Never more than 2 dB for any measurable time; dynamics are not crushed |
| Loudness range (LRA) / crest factor | 4.0 LU / 10.6 dB |
| Holes or empty sections | None: no bar is more than 8 LU below the track average (per-bar range −14.5 to −6.8 LUFS, the quietest being the intro) |
| Stereo | L/R correlation 0.71; side/mid −7.8 dB; mono fold-down loses 0.85 dB; bass below 120 Hz is effectively mono (side/mid ratio 0.08) |
| Tonal balance vs film track | Within 0.8 dB in every octave band (20 Hz–16 kHz). The 2–5 kHz presence share is the same (−9.2 vs −9.0 dB), so no added harshness |
| Ending | The final chord decays naturally: −16 dB two seconds after the hit, −34 dB at the end of the file |
| Harmonic audit | Every non-chord strong-beat note in the new sections is an intentional tension carried over from the original hook (appoggiaturas, Phrygian A♭) or a passing tone of the Hymn |

**What could not be verified.** I can't listen to audio. Everything above is measurement: loudness, peaks,
spectra, correlation, transient and click detection, chroma similarity, and a note-by-note harmony check of the
score. Whether the new Hymn melody and the transitions *feel* right is a listening judgement. Please play it
through once on good headphones and once on a phone speaker before publishing.
