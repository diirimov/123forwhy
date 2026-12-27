# THE GREAT LAFAYETTE: feedback log

## 2026-12-27, stage 1: three 15 s music previews with narration
- Brief: `BRIEF_MUSIC.md`. Line: "In 1911, a magician died in a theater fire. They found his body twice."
- Delivered: `music/previews/LAFAYETTE_V1_CURSED_CIRCUS.wav`, `..._V2_MAGICIANS_DANCE.wav`, `..._V3_FINAL_ILLUSION.wav` and the instrumentals. Waiting for the user's choice.

### Lessons from this build
- A fast organ tune at C5 to G5 was heard as "video game / MIDI" by the listener model; the same tune an octave lower with accordion and bounced violins gained about 5 points.
- Two-note brass stabs and close brass chords are heard as a car horn. A moving line with a scoop into the long note, one soloist at a time, is heard as a trumpet or a saxophone.
- Violins above about E6 are heard as an alarm; the same run an octave lower is heard as violins.
- The second-agent score review paid off twice: the first V3 riff (5 5 b6 5 b3 2 b3) was too close to a pop hook to risk, the V2 call had the pitch cell of "The Pink Panther", and all three leads began with the same rhythm.
- Applause built from single claps is mostly heard as fireworks or rain. A real CC0 recording would be better; none was found on a reachable host.

## 2026-12-27, V2 THE MAGICIAN'S DANCE approved; full song and opening animation ordered
> Music selection is confirmed. APPROVED TRACK: V2 — THE MAGICIAN'S DANCE. Preserve the approved musical identity, melody, instrumentation, groove, narrator and mixing.

- LOCKED: `music/approved/LAFAYETTE_V2_MAGICIANS_DANCE.wav` (md5 e6b12e880cf4d92a369519aeb9530f87) and its instrumental. V1 and V3 were not chosen.
- Ordered: the complete 60 s song (opening exactly preserved) and a 15 s animated opening, then stop for approval. Brief: `BRIEF_OPENING.md`. Plan: `film/FILM_PLAN.md`.

### Opening preview 0-15 s (built 2026-12-27, waiting for the user's approval)
- Delivered: `LAFAYETTE_OPENING_PREVIEW_15S_1080P60.mp4` (picture and sound notes in `film/README.md`) and the full song.
- Decisions of our own the user may want to change: the spoken line has its subtitle between the ordered captions ("a magician died in a theater fire." / "They found his body"), for people who watch without sound; the first body has no rings, the second has two (as in the history: the first was the double).
- The channel's film DEMONIC FACES is on no branch of the repository, so it could not be studied.
- What worked: the director draws the close-ups of the lead, four painters each own one place (stage, house, fire, props and hands) and borrow each other's sets; one written guide; review at full size with numbered notes; corrections in one or two rounds.
- Found and fixed on the way: the elbow parameter is a direction, not a point; shoulder seams of tailcoats and gowns left arcs and black crescents on shirt fronts (`film/src/jf_body.js`, worth copying back to the engine); a cane must run through the fist, not the wrist; flashes on diamonds must never hide the diamonds; bent fingers without tube-like joint arcs; stage smoke as one drawn cloud, not see-through balls; blurred light discs next to a head look like earrings; a caption must not cover the rings.
- `mixP(a, b, 0 or 1)` returns the preset itself: `Object.assign(mixP(...), {...})` changed the shared face and an eyebrow climbed frame by frame. Always `Object.assign({}, mixP(...), ...)`; the presets are now frozen. The segment joints of the render (`qc_film.py`, sudden change exactly at a joint) show such hidden state.

## 2026-12-27, opening APPROVED, full 60 s film ordered
> The 15-second opening preview is APPROVED. Proceed directly to the complete 60-second animation. [...] The existing opening is visually excellent. Preserve its artistic identity throughout the entire video.
Full text: `BRIEF_FULL.md`. The user named these faults of the opening: the second body too dark and too short, feet that slide and legs without weight, a cape made of rigid polygons, wrong wrists and elbows in the applauding crowd, a weak anatomy of the snapping hand, and the hidden double that could be mistaken for the magician. Biggest worry: "Do not let the animation become progressively simpler after the opening."

### Full film V1 (built 2026-12-27, waiting for the user's review)
- Delivered: `LAFAYETTE_FULL_V1_1080P60.mp4`; picture, sync and history notes in `film_full/README.md`, shot list in `film_full/FILM_PLAN.md`. `film/` (the approved opening) is untouched.
- Shared repairs that carried the whole film: steps as contacts (`laWalk`; feet in world distances whatever the size of the figure), real shoes and foot shadows, simulated cloth for the cape, the nape and neck of men in profile, the moustache in profile, the lapel of the cape seen edge-on.
- Eight painters, one place each; every shot seen by the director in strips and at full size; one or two rounds of numbered notes. The most frequent faults: elbows that stick out like a puppet's, hands that hover instead of holding, empty lower thirds, several people in one pose, a smile left on a face in danger, layers drawn in strips that leave light seams.
- The work stopped once at a usage limit; all files were on disk and the painters went on from there. Order "all shots first, then polish" proved right.

## 2026-12-27, the film seen; the MUSIC of the second half sent back (soundtrack V2, full text: `BRIEF_MUSIC_V2.md`)
> The opening music is excellent. However, the soundtrack loses its danceability and musical identity in the middle of the video. [...] The first 25 seconds of the current soundtrack are APPROVED. Preserve them exactly.
- 25-33 s "The main melodic hook disappears", 33-40 s "excessively busy, unfocused and less memorable", 40-47 s "like random instrumental improvisation", 58-60 s "The isolated piano ending sounds awkward and interrupts replayability".
- Order: two complete songs, A (original groove extended) and B (stronger second drop); no new video before the user has chosen.
- Lesson: "Repetition is absolutely acceptable when the original groove is already excellent." The first full song had a new idea in every section; the hook was heard in 8 of its 31 bars in the original key. Measured with `music/full_v2/source/diag.py`: hook likeness 0.8-1.0 up to 25 s, 0.1-0.3 after it.
- Lesson from the work on B: "more energy" by octave-jumping bass, clipped brass and extra claps made the drop sound like a video game to the listener model (-10 against -4.5 for the approved drop). Singing answers, the approved bass figure with a real electric bass, a harder kick and brighter hats gave more, not more notes.

## 2026-12-27, song V2A chosen; the film sent back for a major revision (full text: `BRIEF_FILM_V2.md`)
> The first version has excellent character design, beautiful environments and a strong opening. However, the second half loses visual energy, atmosphere and animation quality. Several sequences feel like illustrated slides with limited character movement.
- Highest priority: the second body, 49-53 s ("the ringed hand appears too casually. The discovery needs anticipation and progression").
- Named: lion stands still, white smoke at 33-34 s, rigid arms and hands at the locked door, people in a straight line at the identification, performers mistaken for a mirror image.
- Work: `film_v2/` (plan `PLAN_V2.md`), V1 stays in `film_full/`.
- Delivered 2026-12-27: `LAFAYETTE_FULL_V2_1080P60.mp4`. Found and corrected in the checks: a burning scrap hung over a spectator (never a burning person), flames behind a head, creases of the black coat drawn over the white waistcoat (looked like scratches), a cape that changed from front to back in one frame, a caption that still faded over the loop.
