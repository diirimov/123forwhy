# THE 10 PLAGUES OF EGYPT — film (opening preview)

**Deliverable:** `THE_TEN_PLAGUES_OF_EGYPT_OPENING_PREVIEW_1080P60.mp4`, the first 10.75 s (645 frames). It covers the
hook and the first plague, and it exists to approve the direction before the full film is rendered. The full film
has **not** been rendered: we stop here as the brief asked.

The story is told as the **biblical account (Exodus 7:14–24)**, not as verified history. The title card says
"According to the Book of Exodus.", and the one spoken line says "According to Exodus, ten plagues struck ancient Egypt."

## Specs

| Item | Value |
|---|---|
| Picture | 1080×1920, 60/1 fps CFR, H.264 High 4.2, yuv420p, CRF 19, maxrate 10M, faststart |
| Audio | AAC 320k, 48 kHz stereo |
| Music | The **locked** `music/EGYPT_A_PHARAOHS_CURSE.wav` (sha256 `76b987c3…`, asserted by `tools/make_beatmap.py`) |
| Narration | Kokoro TTS `bm_george`, speed 1.3, starting at 0.16 s (voice 0.16–3.23 s); the house voice chain |
| Duck | 6 dB, only under the line: 0.12 s raised-cosine attack, 0.40 s release |
| Identity | The mix is bit-identical to the approved WAV from 3.63 s onward (asserted by `tools/mix_film.py`) |
| Preview end | The last 0.30 s of the preview fade to silence exactly at the bar-7 downbeat (10.746 s), so the next impact never leaks in. `tools/trim_preview.py` asserts identity up to 10.45 s. |
| Verified (ffprobe / ebur128 on the delivered MP4) | 1080×1920, 60/1, **645 frames**, 10.750 s, H.264 High 4.2 yuv420p; **−14.3 LUFS integrated, peak −1.7 dBFS, LRA 2.7 LU** after AAC; no black frames; 11.9 MB (`qc/QC_OPENING_PREVIEW.txt`, encoded contact sheet `qc/OPENING_PREVIEW_ENCODED_SHEET.jpg`) |

## What the preview shows

The shot list is in `STORYBOARD.md`, together with the plague map for the whole film.

| t (s) | Music event (measured) | Picture |
|---|---|---|
| 0.000 | Hook note 1 + impact | Frame 0: over Pharaoh's shoulder on the palace terrace, the city, temples and the Nile at sunset; already moving (a push and crane, ibises, dust in the light) |
| 0.000–1.791 | 7 hook notes | The crimson tide crawls downstream toward the palace, one surge per note |
| 0.17–3.05 | Narration | Word-by-word subtitle: "According to Exodus, / ten plagues struck" → "ancient Egypt." |
| 1.791 | Bar 2 downbeat | Cut: the jar goes into the water; rings |
| 2.015 / 2.239 / 2.354 | Hook notes | Three red blooms open around the jar |
| 2.687 | High E-flat of the hook, on the word "Egypt" | Cut: Nefret recoils, a gasp |
| 3.582 | **Groove drop** (impact) | Flash, one camera punch, the aerial: the tide sweeps the whole Nile; the title drops in letter by letter under the winged sun disc |
| 6.269 | Bar 4, beat 3 (kick) | Cut to the quay; PLAGUE I · BLOOD; "The Nile turned to blood." |
| 6.716 | Clap | Meryt pulls Kha back from the edge |
| 7.164 | Bar 5 downbeat | Sahu heaves his net; it pours red |
| 8.507 | Clap | Cut to Pharaoh, lit red from below |
| 9.403 | Clap | His chin lifts and his lids lower: the heart hardens |
| 10.299 | Clap | He turns his face away and walks out of frame, revealing the red Nile |

## Visual identity

**Palette (the brief):**

| Colour | Hex | Use |
|---|---|---|
| Lapis | `#1f3f94` | Night-blue sky top, nemes stripes, collar beads, the base grade |
| Gold | `#e2b046` | Sun, rim light, title, cartouche, jewellery, temple gilding |
| Turquoise | `#2fa6a0` | Faience beads, malachite eyelids, lotus pads, the bank strip |
| Ink | `#1c0f08` | Never pure black |
| Carnelian | `#b8402c` | Crimson blood `#8e1016` → `#d23a2a` |

**Light:** a low western sun ahead of the camera (backlit city, long shadows, gold rims), with violet shade faces.
Close to the river, a red under-light.

**Typography:**
- Captions: Inter 800, white with red `#ff5a46` or gold `#f2c063` key words, a 12 px stroke, on a steady dark band at y ≈ 1390.
- Title: Cinzel 700 with a gold gradient, a winged sun disc and a light sweep.
- Plague label: a gold-rope cartouche at the top (y ≈ 262).

## Reused, not rebuilt

| Piece | Source | What was added |
|---|---|---|
| Face system | The Boy Who Changed Medicine V2 (`k2_*`, `tt_face`, `tt_expr`, `tt_body`, `core`, `motion`, `stage`, `fx`): natural mouth, expressions, eyes, hands | — |
| Driver | The same film's `lt_main.js` (steady caption band, word-timed subtitles, letter-drop title, per-shot post) | — |
| Beat map | Built from the score (`tools/make_beatmap.py`); events verified against the audio (`BEATMAP.md`) | — |
| `src/eg_cast.js` | **New** (no reused faces) | Egyptian heads and dress (nemes with uraeus and royal beard, bob wigs with fillets, sidelock of youth, shaved heads, kohl and malachite lids), usekh collars, pectoral, the sheath dress with bare arms, a rear view of the nemes, and a seeded crowd generator `egCitizen(seed)` |
| `src/eg_body.js` | **New** | Full Egyptian figures (kilts, sheaths, bare feet) on the tt skeleton (background use only for now) |
| `src/eg_world.js` | **New** | A perspective city on the Nile (crane and aerial cameras): temples with pylons, reliefs, pennants, obelisks, colossi, sphinx avenues; a dense block city with roof huts, palms and fields; boats; the river; and the advancing blood tide with tendrils and plumes. The sky has cached cloud sprites lit from below, and there are ibis flights. |

### Cast (new characters)

| Character | Design |
|---|---|
| Pharaoh | Long face, high cheekbones, an aquiline nose, heavy-lidded amber eyes; the striped nemes, uraeus and plaited beard are his silhouette |
| Nefret | Round face, large wide-set eyes, malachite lids, a gold fillet |
| Meryt | Longer bob, lapis lids |
| Kha | Child, sidelock of youth |
| Sahu | Fisherman, cropped hair, stubble |
| The elder | Shaved head, umber skin, broad nose; on the model sheet (`lab/cast.html`), not yet on screen |

## Known weak spots (honest)

- **The two narration subtitle pages** run at the voice's speed (19.6 and 12 chars/s; 1.99 s and 1.17 s on screen),
  because they reveal word by word on the measured voice onsets.
- **The two story captions are 2.05 s and 2.04 s**, a hair under the 2.1 s house minimum (at 12 chars/s). The quay
  and Pharaoh shots are each 2.24 s between beat-locked cuts, and every text now enters about 0.1 s after a cut and
  has fully faded out before the next cut, so nothing is ever carried across a cut (`SUBTITLE_TIMING_REPORT.md`).

- **Full-body figures** are still stiff (see `lab/cast.html`, page 2). The preview avoids them: busts, hands, a silhouette.
- **Pharaoh's turn is a 2.5D yaw.** The nemes barely rotates with the face, so the yaw is capped at 0.3 (a 3/4 look
  away, eyes leading) and the turn is sold by the exit move.
- **The S2a insert** uses long straight forearms from the frame corners.
- **Women's linen sheaths** read a little flat below the collar.
- **No eyes or ears on the result.** The film was reviewed through still frames and contact sheets only; motion and
  sound were not watched or heard. The audio checks are numerical (identity assertions, loudness, true peak).

## Rebuild

```bash
cd episodes/ten_plagues_egypt/film
python3 tools/make_beatmap.py --stems <stems dir>          # src/beat_map.js + BEATMAP.md (asserts the WAV hash)
python3 tools/mix_film.py --music ../music/EGYPT_A_PHARAOHS_CURSE.wav --voice assets/narration.wav \
   --start 0.16 --duck 6 --attack 0.12 --release 0.4 --voice-rms -13 --out FILM_MIX.wav
python3 tools/trim_preview.py FILM_MIX.wav PREVIEW_MIX.wav
node tools/contact.js preview.html /tmp/st 0.5 2.2 3.0 4.6 7.0 9.8   # stills
bash tools/render_segments.sh preview.html 645 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i PREVIEW_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower \
   -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
   -movflags +faststart THE_TEN_PLAGUES_OF_EGYPT_OPENING_PREVIEW_1080P60.mp4
bash tools/qc.sh THE_TEN_PLAGUES_OF_EGYPT_OPENING_PREVIEW_1080P60.mp4
```
Labs: `lab/cast.html` (model sheets, pages 0–2) and `lab/world.html` (city cameras).
