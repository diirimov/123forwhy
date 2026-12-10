# THE ENGLISH SWEAT (Full Version): release

The full-length single, built from the approved 64 s TikTok soundtrack. The approved file `../THE_ENGLISH_SWEAT_FINAL.wav` and its source code in `../source/` are untouched (sha1 `a3e8d40a…`, as before).

| File | |
|---|---|
| `THE_ENGLISH_SWEAT_FULL_VERSION_MASTER_24BIT_48K.wav` | **the master**: 48 kHz / 24-bit stereo, **2:42.2**, **−10.5 LUFS** integrated, **−1.2 dBTP** true peak, 0 clipped samples |
| `THE_ENGLISH_SWEAT_FULL_VERSION_320.mp3` | MP3, 320 kbps CBR, 48 kHz, ID3 tags. It is encoded 0.5 dB lower so that the *decoded* MP3 also stays under −1 dBTP (measured −1.19 dBTP, −11.0 LUFS) |
| `SOUNDCLOUD.md` | title, description, genre and tags |
| `QA_REPORT.txt`, `release_analysis.png` | the objective checks (below) and the spectrogram / chroma / loudness map |
| `release_markers.json` | sections, cues, stops and lead-melody notes with times |
| `source/` | `song_full.py` (arrangement), `render_full.py` (mix and master), `analyze.py` (QA) |

**135 BPM · 4/4 · G minor → A minor · 89 bars + ring-out**

## How it was built (and why it is still the same song)

The release does not re-compose or re-sample the TikTok track. `song_full.py` imports the original `song.py`, cuts the original `arrange()` code at its section markers and **executes the original sections again**, shifted in time (and, once, transposed). The hook, groove, fever, development, hypnotic lament and peak are note for note the approved music. They use the same instruments (VCSL recorders, shawm pair, bowed fiddles, English harpsichord, psaltery, hurdy-gurdy, cracked bell, wine-glass fever, heartbeat kick) and the same mixer (`../source/render.py`: per-track chains, room / plate / church-hall sends, kick sidechain). Measured: the first 20 bars of the release match the approved soundtrack at **0.98 spectrogram correlation and 0.99 chroma (melody/harmony) correlation**, so the opening is the TikTok opening.

New material is written in the song's own language: Scotch snaps that leap up (short-LONG, the lub-DUB), the 3+3+2 cross-rhythm, a heartbeat "lub" before every kick, the band answering hanging notes, and the B♭/B♮ false relation.

| Time | Bars | Section | |
|---|---|---|---|
| 0:00 | 1–2 | Hook | original: the Scotch-snap hook from 0.000 s, big drum and cracked bell |
| 0:03 | 3–7 | Groove | original: four-on-the-floor + heartbeat, bouncing bass, claps; stop |
| 0:12 | 8–14 | Fever | original: climbing hook, harpsichord toccata, false relation, shaking hook; stop |
| 0:25 | 15–20 | Development | original: Tudor shawm pair, fiddle section, the climb; half-bar stop |
| 0:36 | 21–28 | **Galliard A** | **new theme**: a galliard on the Tudor dance ground (*passamezzo antico* Gm–F–Gm–D–B♭–F–Gm/D–Gm) in the 3+3+2 hemiola, recorder + fiddle in unison, a tom hemiola underneath; the soprano recorder joins an octave up in bar 25 |
| 0:50 | 29–36 | **Galliard B** | **new**: the Galliard on shawms + recorders + fiddles with a tenor-recorder counter-line; bar 36 brings the hook's first half back, then a stop |
| 1:04 | 37–43 | Hypnotic | original: chromatic lament bass G–F♯–F–E–E♭–D under the 3-against-4 cell; stop |
| 1:16 | 44–50 | Peak | original: everything at once; stop (**climax 1**) |
| 1:29 | 51–58 | **Street break** | **new**: two bars without the kick (heartbeat, log drums, the hook on a solo harpsichord, never empty), then a 3+3+2 bass riff with **call and response**: the shawms call each hook phrase, the recorders answer; the squeezed hook climbs over **E major**, the dominant of the new key; stop |
| 1:43 | 59–74 | **Final Fever (A minor)** | **new**: the key change. The hook a tone higher with every layer, a gong, a **fiddle descant** singing a third/sixth above, the closing phrase on A major, the **Galliard returning** in A over the cell, the climb to F6, the false relation, the shaking hook; stop (**climax 2**) |
| 2:12 | 75–81 | Lament reprise | the original lament code transposed to A, fuller: tenor recorder and low fiddles an octave below, toccata, sleigh bells; stop |
| 2:24 | 82–89 | **Coda** | **new**: the last hooks (**climax 3**), A major arrival, then a unison "tag" where the drums hammer every snap of the hook, and a real ending: an A-major final chord with big drum, gong and cracked bell, ringing out with one last heartbeat |

Every stop lasts half a bar to one bar and resolves into a payoff on the next downbeat. The only passage without the kick is 3.6 s long (the first two bars of the street break). There is no slow intro: the hook starts at 0.000 s, as in the video.

## Release-mix changes (compared with the TikTok mix)

- **Master EQ for a stand-alone single**: −1 dB at 34 Hz (less rumble), +1 dB at 95 Hz (bass punch that survives on phones and laptops), +1.8 dB air shelf at 11 kHz. Sub energy moved from −2.6 to −3.6 dB of total, bass from −6.9 to −6.2 dB.
- **Less harshness**: the wine-glass "fever whine" −3 dB, the 16th "sweat" hiss −2.5 dB, vibraslap/ratchet −2 dB; the new sections use no ratchet at all.
- **Loudness for a dance release**: −10.5 LUFS instead of the video's −14 LUFS. It gets there with an oversampled soft-clip stage (rounds off only the very top of kick/clap transients) and a 4× oversampled true-peak limiter that does **≤ 1.9 dB at most and 0.26 dB on average**. Dynamics stay intact: PLR 9.3 LU, crest 10.5 dB. The arrangement builds from −12.3 LUFS (hook) to −9.7 LUFS (final fever).
- Bass stays mono (side/mid below 120 Hz: −30.5 dB) while the upper instruments spread across the stereo field.

## What was verified, and how (honestly)

I cannot listen to audio. Everything below is measured on the exported files (`QA_REPORT.txt`; tools: ffmpeg EBU R128, and numpy/scipy/librosa in `source/analyze.py`):

| Check | Result |
|---|---|
| Format | WAV 48 000 Hz, 24-bit PCM, stereo, 162.222 s; MP3 320 kbps CBR 48 kHz |
| Loudness | −10.53 LUFS integrated (ffmpeg: −10.5), LRA 1.8 LU, short-term max −9.4 LUFS |
| Peaks | true peak −1.22 dBTP (4× oversampled; ffmpeg −1.2); decoded MP3 −1.19 dBTP; **0 clipped samples** in both |
| Dynamics | PLR 9.3 LU, crest 10.5 dB, limiter GR max 1.9 dB |
| Mono compatibility | L/R correlation 0.93, mono fold-down −0.39 LU, no low-end side content |
| Timing | onsets sit on the 135 BPM grid (median −2.9 ms); librosa's tracker reads 136.0, the same as for the approved track |
| Gaps and dropouts | none outside the composed stops; the ring-out fades to silence in the last 1.5 s |
| DC offset | < 1e-4 |
| Identity | first 20 bars vs the approved soundtrack: spectrogram r = 0.98, chroma r = 0.99 |
| Original untouched | `../THE_ENGLISH_SWEAT_FINAL.wav` sha1 `a3e8d40a3b829614fbcc8e7467bd2ea256282f1f`; `../source/render.py` still renders it bit-identically |

Not verifiable without listening: whether the new Galliard theme and the transitions *feel* right, and how natural the synthesised instruments (fiddles, shawms, glass, heartbeat) sound when exposed. Please listen before uploading, especially at 0:36 (Galliard), 1:29 (street break), 1:43 (key change) and 2:36 (ending).

## Rebuild

```
cd english_sweat/release/source
python3 render_full.py ..            # about 5 min; add --stems for 7 stems (not committed: ~330 MB)
python3 analyze.py ../THE_ENGLISH_SWEAT_FULL_VERSION_MASTER_24BIT_48K.wav ../release_markers.json ../release_analysis.png --orig ../../THE_ENGLISH_SWEAT_FINAL.wav
ffmpeg -i ../THE_ENGLISH_SWEAT_FULL_VERSION_MASTER_24BIT_48K.wav -af volume=-0.5dB -c:a libmp3lame -b:a 320k ../THE_ENGLISH_SWEAT_FULL_VERSION_320.mp3
```

It needs the VCSL sample library (CC0) at `$VCSL_DIR`, as the original soundtrack does.
