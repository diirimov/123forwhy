# QC checklist: run it on every contact sheet and on the final file

Every item here was a real complaint from the user. Fix these before showing anything.

## Opening (0–5 s)
- [ ] Frame 0 is inside the story, with motion and a strong image (not a slow exterior or establishing shot).
- [ ] **The narration has subtitles**, split at its pauses into at most 2 lines and synced to the voice.
- [ ] The title card (place and year) lands on the first impact and doesn't collide with captions.
- [ ] Something new happens about every beat: an accent, a head turn, an object falling.

## Frames & backgrounds
- [ ] **No empty space behind characters.** Streets are lined with detailed houses (timber frame, windows, doors,
      roofs, chimneys) all the way back, and the end of the street is closed by a building. No black gaps at the
      vanishing point, no bare floors, no abstract jagged lines or random diagonals.
- [ ] The background architecture reads as real buildings (towers have belfries and roofs; a spire is not a black
      obelisk).
- [ ] Each location is visually distinct from the others, and no set is reused for an unrelated place.

## Characters
- [ ] **Hands look natural:** no splayed fan-fingers near the face, no tiny claw hands, no crossed-over blobs.
- [ ] **Nothing shows where it shouldn't:** legs or robes under a windowsill, bodies through walls, limbs outside
      a doorway. Clip figures to openings.
- [ ] **Bodies are present where the story needs them.** Silhouette shots of the execution include the figure in
      every fire or stake shot.
- [ ] No cloned crowd. Faces, clothes, builds and gestures vary; heads turn toward the event; both genders appear.
- [ ] No static crowds with identically folded hands. Each extra has an action and responds to the music.
- [ ] Leads are recognisable in every shot (hat, hair, cross, eye colour).
- [ ] Expressions match the beat: fear, confusion and possession read clearly in close-ups.
- [ ] Lying, kneeling and sitting poses are on screen and anatomically plausible.
- [ ] Silhouettes of clergy don't accidentally read as horned or demonic (watch tonsures and hoods).

## Captions
- [ ] Every caption is large, outlined, has a dark band behind it, is at most 2 lines and is inside the safe zone.
- [ ] No caption covers a key face; the composition leaves room around y ≈ 1300.
- [ ] Two texts never overlap (title vs caption, caption vs final question).
- [ ] Each caption holds long enough to read (about 0.35 s per word, at least 2.5 s).

## Sync
- [ ] Walks plant on kicks, heads snap on claps, freezes happen during stops, and the big event is on each drop.
- [ ] The climax has the strongest coordinated movement involving many characters.
- [ ] The ending has a payoff image and holds the final question for at least 2.5 s.

## Final file (`scripts/qc.sh`)
- [ ] 1080×1920, `r_frame_rate=60/1`, duration matches the soundtrack, frame count ≈ duration × 60.
- [ ] Loudness about −12 to −14 LUFS integrated (current standard; films before Vampire measured −10 to −12), peak
      ≤ −1 dBFS **after AAC**.
- [ ] No black frames except intentional ones (`blackdetect`).
- [ ] The contact sheet of the encoded MP4 matches the previews (catches stale segments).
- [ ] The file is under 100 MB, committed and pushed, and sent with SendUserFile.
