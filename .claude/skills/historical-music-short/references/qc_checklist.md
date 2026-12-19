# QC checklist: run it on every contact sheet and on the final file

Every item here was a real complaint from the user. Fix these before showing anything.

## Opening (0–5 s)
- [ ] Frame 0 is inside the story, with motion and a strong image (not a slow exterior or establishing shot), with
      no fade from black. The incident starts by about 1 s.
- [ ] The title stays readable for at least 2–2.5 s and doesn't hide the hook caption.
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

## Acting and anatomy (December 2026 complaints; details in `acting_and_anatomy.md`)
Judge these from full-size frames and from motion strips of consecutive frames, never from thumbnails alone.
- [ ] **No puppets:** no limbs rotating around fixed joints, no motion carried by zooms or shake, and every face has a
      performance curve instead of one default expression. No identical smiles; no smile during a disaster.
- [ ] **No unison:** reactions, smiles, crouches and raised arms are staggered and varied.
- [ ] **Walks and entrances:** planted feet, no sideways skating, no sliding cardboard cutouts.
- [ ] **Every arm is one continuous tapered shape from its owner's shoulder:**
  - no arm from the frame edge, no swapped or vanishing second arm;
  - no circular joint discs, tube forearms or triangle elbows;
  - no gap at the shoulder, no squared cuff or angular wrist;
  - no hand separating from its sleeve, no hand passing through clothes or faces.
- [ ] **Hands are sized against their own head,** neither tiny nor oversized. No "cylindrical" fingers, no hand that
      "looks like a foot". Holding hands show their back to a front camera. Fingers never cross over a mug, and a
      phone touches the ear.
- [ ] **Children have child proportions** (short neck, big cranium, plump short fingers, a sweet closed-lip smile),
      and their feet are on the floor.
- [ ] **No two faces approach each other** (embraces, cheek to cheek, leaning in): this user reads it as a kiss.
      Hugs, when asked for, wrap for real and are shot over the shoulder.
- [ ] **Props never teleport** between owners and never stick to a body. They are held by fingers, sit on surfaces
      with a contact shadow, and stay continuous across cuts.
- [ ] **Nothing floats:** busts run past the frame edge; tables, beds and cakes are grounded; lying figures rest on
      furniture and still read as alive; no free legs behind a bed. Necks stop at the neckline, with no throat bulge.
- [ ] **Eyes:** no cross-eyed frames (irises off their limits), no catchlights on closed lids, no random blinks
      mid-acting.
- [ ] **No gesture that misreads:** no palm-out "stop", no lead resembling another episode's lead, no caps or hoods
      on men unless the story needs them (the user's request on Black Death).
- [ ] **A fixed class of problem is fixed everywhere in the film,** not just in the screenshotted frame.

## Sets, light and effects (December 2026 complaints)
- [ ] No generic blurred gradient behind a close-up; the real set shows, lightly defocused. No heavy foreground blur.
- [ ] Light comes from one motivated source per shot and lands on the figures. No light that looks like an
      overlay, and no foreground object that looks like a sticker.
- [ ] Interiors are to scale (people fit doorways). Contemporary streets are in true perspective, not flat boxes.
- [ ] Hospitals and labs are plausible: patients in rooms, not corridors; beds with frames; no mirrored beds.
- [ ] Medical and anatomy shots look premium: full screen, one idea each, no split screens, no tiny icons.
- [ ] Effects have physics: hail bounces, fire spreads, blasts have debris. Imagined elements sit in depth.
- [ ] Night and darkness shots keep about 0.3 of the lit brightness, so faces still read on a phone.
- [ ] Detail does not drop in wide shots or toward the end ("Do not reduce detail toward the end").
- [ ] Animals are drawn whole.

## Captions
- [ ] Every caption is large, outlined, has a dark band behind it, is at most 2 lines and is inside the safe zone.
- [ ] No caption covers a key face; the composition leaves room around y ≈ 1300.
- [ ] Two texts never overlap (title vs caption, caption vs final question).
- [ ] Each caption holds long enough to read (about 0.35 s per word, at least 2.5 s). The final quote holds for
      at least 2.5 s (4 s when the brief asks), and the ending has no fast captions.
- [ ] Captions sit off faces, hands and key impacts; move them per shot (top or low) when a hand rises.
- [ ] A spoken line's subtitle ends before the cut to the listener. Facts, dates and statistics in captions are
      accurate and scoped.
- [ ] Clocks, deadlines and on-screen text agree from shot to shot.

## Sync
- [ ] Walks plant on kicks, heads snap on claps, freezes happen during stops, and the big event is on each drop.
- [ ] The climax has the strongest coordinated movement involving many characters.
- [ ] The ending has a payoff image and holds the final question for at least 2.5 s.

## Final file (`scripts/qc.sh`)
- [ ] 1080×1920, `r_frame_rate=60/1`, duration matches the soundtrack, frame count ≈ duration × 60.
- [ ] Loudness about −12 to −14 LUFS integrated (current standard; films before Vampire measured −10 to −12), peak
      ≤ −1 dBFS **after AAC**.
- [ ] No black frames except intentional ones (`blackdetect`).
- [ ] The contact sheet of the encoded MP4 matches the previews (catches stale segments). One encoded frame per
      render segment against a fresh still gives a similar PSNR in every segment (about 36–37 dB at CRF 19 with
      grain).
- [ ] A 6 s sample holds 360 distinct frames, and motion strips from the encoded file show no stutter or pops.
- [ ] Narration: the voice sits above the ducked music on a phone (at least 2 LU; measured on the mono stem). No
      voice after the hook line. SFX stay at least 12 LU under the music in every 0.4 s window (down to about 8 LU
      only for sounds the user asked to be louder).
- [ ] The file is under 100 MB, committed and pushed, and sent with SendUserFile.
