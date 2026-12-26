# SCROFULA - THE KING'S EVIL (1660): feedback log

## 2026-12-25, phase 1: three 15 s music previews
- Brief: `BRIEF_MUSIC.md` (word for word). Music only; no animation until one version is approved.
- Delivered: V1 Royal Touch, V2 The King's Evil, V3 Golden Curse (`music/previews/`). Waiting for the user's choice.

### Lessons from this build
- A harpsichord or lyre lead in its bare upper octave is heard as "video game / MIDI"; the same tune an octave lower with the 4-foot stop (or the psaltery) singing at pitch is not. Answers in low strings beat answers in violins.
- `scrof.soloist`: one solo violin is recognised as a violin at 83 %; the same line doubled in octaves is heard as an organ or a car horn. Close brass chords with a trumpet on top are heard as a car horn; low open fifths are not.
- Put the drop at bar 5, not at bar 9: a fill in bar 8 and a crash on bar 9 make the cut at 15 s sound like an ending, even if the file is a plain excerpt.
- 15.000 s falls exactly on a 16th at 132, 134 and 136 BPM: strokes that start a few ms early leave a sliver before the cut (`scrof.Court` moves them).

## 2026-12-25, the user's answer to the first three previews
> I like the overall musical direction, but something important is missing — our signature opening structure from our older successful episodes. (...) I want to feel the same excitement that our older successful videos created when the narration ended and the music kicked in.

- Full text: `BRIEF_MUSIC_REVISION.md`. Locked hook, word for word: "In 1660, thousands believed only a king could cure this disease." Three revised 15 s previews WITH narration. No animation yet.
- The first three previews stay untouched in `music/previews/`; the revision is in `music/previews_v2/`.
- Delivered the same day: `music/previews_v2/SCROFULA_V1_ROYAL_TOUCH_NARRATED.wav`, `..._V2_THE_KINGS_EVIL_...`, `..._V3_GOLDEN_CURSE_...`. Waiting for the user's choice.

### Lessons from the revision
- The channel's opening is a CONTRAST: under the narrator one instrument, no bass, almost no kick; one beat of breath after his last word; then kick, bass and tune at once. A full groove from sample 0 leaves nothing to release.
- In the old hits the tune stands 6 to 10 dB in front of the band (350 to 4500 Hz) and drum and bass simply take turns on eighths, with a tiny gap before every kick.
- The listener model (MusicCoCa) rates Tetanus and Kuru low, yet they are the user's favourites: calibrate on the old tracks, not on the model.
- The narrator must sit a few dB UNDER the drop, or the drop does not feel like one. Carving 700 to 4200 Hz out of the music while he speaks keeps him clear at that level.
- A hook that comes home to a long tonic note and leaves a hole for an answer (staff, HOH, harpsichord) is easier to hum than one that keeps running.
- Repeated metallic pings sound like a smoke alarm; a reversed chord sounds like an accordion.

## 2026-12-25, V1 ROYAL TOUCH approved, with one revision: the choir
> I really like this version. Keep the existing composition, narrator, melody, bassline, drums and drop. (...) The atmospheric "Aaaaaah" choir heard during the opening narration sounds beautiful. I want that same choir to become an important musical element throughout the actual dance track.

- Full text: `BRIEF_CHOIR_REVISION.md`. V2 and V3 were not chosen. No animation yet.
- The approved file is kept in `music/approved/SCROFULA_V1_ROYAL_TOUCH_APPROVED.wav` (md5 b82c27067b508157f218a3fe30b607d6, identical to `music/previews_v2/SCROFULA_V1_ROYAL_TOUCH_NARRATED.wav`). LOCKED: composition, narrator, melody, bass, drums, drop at 4.478 s.
- Answer: `music/previews_v3_choir/`, V1A (smooth, majestic) and V1B (hook in threes, answers with the usher's staff). Only the choir after the drop is new. No verdict yet.

## 2026-12-25, V1B approved, one audio fix
> V1B — APPROVED. MINOR AUDIO FIX ONLY. I really like this version. Keep everything exactly as it is, except for one issue. Occasionally, the choir produces a strange nasal "Mmmm" sound instead of a clean, open "Aaaaaah" vowel.

- Full text: `BRIEF_V1B_VOWEL_FIX.md`. LOCKED besides that: beat, bass, narrator, drop, melody, arrangement, choir melody and rhythm. V1A was not chosen.
- Answer: `music/previews_v4_v1b_open_vowel/`. Cause: high medium-loud takes with no overtones above 1.8 kHz, long slides that bend the vowel, the same recording doubled. No verdict yet.

## 2026-12-25, the "Mmmm" is still there: rebuild from scratch
> The unwanted "Mmmm" sound is STILL present in the latest OPEN VOWEL version. Interestingly, the isolated choir file sounds clean. The problem seems to appear when everything is combined in the final mix. (...) I absolutely love the musical concept of V1B, so preserve its creative direction.

- Full text: `BRIEF_V2_REBUILD.md`. Answer: `music/v2_rebuilt/` (narrated, instrumental, no choir). No verdict yet.
- Cause: the arrangement, not the choir. Harpsichord and synth held the tune an octave below, in the singers' register, and the violins covered the bright part of the vowel. Lesson: a fault that is gone when a layer is soloed is masking; look at what the OTHER layers do in its register before treating the layer.

## 2026-12-25, the soundtrack is approved; full production ordered
> The latest corrected soundtrack is officially approved. Proceed with the complete 60-second soundtrack and the full 60-second animated episode. (...) The narrator section currently feels slightly too empty. Increase the background music underneath the narrator.

- Full text: `BRIEF_FULL.md`. No intermediate approval. The song: `music/full/`; the film: `film/`.

## 2026-12-26, SCROFULA_FULL_V1 delivered
- `SCROFULA_FULL_V1_1080P60.mp4`, film sources in `film/`, song in `music/full/`. No verdict yet.
- Changed after the first full render: geese and clouds between the antibiotic scene and the palace (a quarter of a second of empty sky), his walk at 14.9 s, the button's flight at 19.9 s, captions of the royal touch moved onto their actions.

## 2026-12-26, V1 approved overall, final polish V2 ordered
> The overall animation is approved. I really like the visual direction, historical atmosphere, character design, palace sequence and medical illustrations. (...) The background music during the narrator introduction is still too quiet. I want the music to be clearly audible from the very first frame.

- Full text: `BRIEF_V2_POLISH.md`. Five points: opening music +5 to +7 dB, shorter dark transition before the drop, stronger mirror acting, 6,725 held at least two seconds, checks on the exported file. The music after the drop and the other scenes stay as they are.
- Delivered 2026-12-26: `SCROFULA_FULL_V2_1080P60.mp4` (`film_v2/`, `music/full_v2/`). No verdict yet.
- Lesson: in V1 the bed under the narrator lay 11 dB under him and had almost nothing above 1 kHz; level alone would have covered him. Louder and still clear: step back per frequency band only while he speaks, open to the sides, light above 5 kHz.
- Lesson: `mixP` takes a control that only one of two faces names at full strength at once: name every control in every key face.
