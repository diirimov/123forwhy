# PTSD: What It Feels Like · feedback log

## 2026-12-15 · brief 1 (music only)
Three 12–15 s hook prototypes, then stop for selection. Delivered `music/hooks/` (A Broken Memories, B Panic Attack,
C Two Realities).

## 2026-12-15 · brief 2 (full music + animation opening)
- "I APPROVE VERSION B — PANIC ATTACK." Expand it to about 62.6 s at 138 BPM (36 bars). "Do not rewrite the approved
  song." Subtle birthday music-box textures; no robotic screams, metallic scraping or excessive SFX.
  "Lock the soundtrack before beginning animation." → `music/full/PTSD_FINAL.wav` (locked).
- Reuse the proven Kuru / Tetanus / Black Death modules. "Do not rebuild a simplified animation engine from scratch."
- Father ~34–38: dark brown slightly messy hair, short natural beard, expressive eyebrows, warm slightly tired eyes,
  dark teal casual shirt; visually distinct from earlier protagonists. Daughter ~6–7: warm brown hair in two small
  ponytails, yellow birthday dress, small birthday crown.
- Birthday room: lived-in, warm amber/gold; cake with seven candles, balloons, decorations, presents, family photos,
  guests with individual movement, foreground depth. Accident: rainy night road, cold cyan / deep blue, detailed car
  interior, wipers, drops on the glass, reflections across his face. No empty backgrounds or placeholders.
- Narrator, exact words, only line: "The crash happened five years ago. He's still there." Title: PTSD /
  POST-TRAUMATIC STRESS DISORDER, readable about 3 s, not covering facial expressions.
- No graphic injuries; no random glitch or strobing; do not imply that touch instantly cures PTSD.
- Captions bold, high contrast, mobile-safe, at most two lines, never over eyes, faces or actions. Narrator clearly
  above the music with smooth ducking. No painfully loud pop or impact.
- Use dedicated agents (music, characters, environments, direction, independent QC). "Do not prioritize speed over
  quality."
- **Gate:** deliver `PTSD_FINAL.wav`, `PTSD_OPENING_PREVIEW_15S_1080P60.mp4`, `PTSD_OPENING_CONTACT_SHEET.png`.
  "Do not render the remaining film until I approve the opening preview."

## 2026-12-16 · brief 3 (PTSD V2 — WAR VETERAN), after the V1 opening preview
- "I APPROVE THE CURRENT ANIMATION STYLE. I genuinely like the visual direction, character designs, lighting,
  birthday environment and overall presentation. However, I want to change the underlying story."
- The cause is no longer a car accident: he is a military veteran; five years ago he lost a close friend in a war.
  Fictional and human-centred. "Do not associate it with a specific real-world conflict. Avoid national flags,
  political symbolism and the glorification of warfare. Focus on fear, loss, friendship, memory and recovery."
- Keep unchanged: soundtrack, father and daughter designs, birthday environment, illustration style, lighting and
  grade, PTSD title design, narrator voice, pipeline. "Do not restart the entire project. Create a separate V2 and
  preserve V1." → `film_v2/` (V1 stays in `film/`).
- New narration, only line: "He came home from war five years ago. But part of him never left." "Allow sufficient
  time for natural pronunciation."
- Opening: softer, more affectionate smile; eye contact with his daughter; in his eyes "distant orange flashes and
  the silhouette of a ruined building" instead of headlights; the car sequence is completely replaced by a detailed
  war-torn street, the same man five years younger in a dusty uniform ("immediately recognizable through his
  eyebrows, eyes, facial structure and hair"), his closest friend with "a faded red wristband", a hand on the
  shoulder and a nervous smile, a distant explosion, dust, "Their fingertips almost touch. The memory cuts away
  before they make contact." "No graphic injuries. No gore. No action-movie spectacle."
- Captions: "Five years earlier." / "They promised to go home together." / "Only one came home." /
  "His heart starts racing."
- Match cut from his outstretched hand to his trembling hand at the table; "improve the physical tension in his
  fingers"; he lowers head and shoulders; "His daughter looks confused and concerned."
- Rest of film (after approval): body response 15–22; main flashback 22–38 with match cuts (candles → burning
  buildings, confetti → ash, daughter's hand → friend's hand, red balloon ribbon → red wristband), captions "He's
  not just remembering the war." / "For a moment, he's back there."; 38–46 "Dad?", a tear; 46–56 the reaching
  composition again, sleeve becomes her yellow dress, he takes her hand, "He's home." / "He's safe."; 56–62.6 hug,
  framed photo of him and his friend (red wristband), pullback, "The war ended for him years ago." / "The memories
  didn't." / "PTSD is treatable."
- "Do not make the war scenes look like a slideshow. Do not use basic silhouettes as primary characters. Do not
  rely on camera shake to create movement."
- **Gate:** `PTSD_WAR_V2_OPENING_PREVIEW_15S_1080P60.mp4`; compare against the V1 opening; stop and wait for
  approval before the complete episode.

## 2026-12-16 — V2 war-veteran opening delivered (awaiting approval)

`PTSD_WAR_V2_OPENING_PREVIEW_15S_1080P60.mp4` (900 frames, 15.000 s, −15.2 LUFS, peak −1.2 dBFS) and
`PTSD_WAR_V2_OPENING_CONTACT_SHEET.png`, built in `film_v2/`. V1 (`film/`, its MP4 and sheet) untouched; soundtrack
unchanged. An independent QC pass against the V1 opening found and had fixed: dark ash flakes reading as marks on
faces, a detached-looking hand on the shoulder with the wristband at the throat, a flat "vector bubble" dust wall,
an empty ground shot, grey under the father's eyes, the last caption cut by the fade. Not done: "sound becomes
briefly muffled" (the soundtrack is locked). The remaining film (15–62.6 s) is not built until the user approves.

## 2026-12-16 — "IMPORTANT CREATIVE RESET — PTSD MUSIC V3"
User: "I like the current animation direction. Preserve the animation project and all existing assets. However, I am
completely rejecting the current soundtrack." "Our music quality has been declining over recent episodes." The track
"sounds overly playful, repetitive and emotionally disconnected from the story. It feels like generic background
music." "I want a SONG people would voluntarily listen to, save, replay and request a full version of."
Asked for: a study of Kuru Jungle Dance V2, Tetanus and the original Dancing Plague; three 18 s prototypes from a
blank composition (A THE OLD MAGIC, B THE HAUNTED DANCE, C YOUR BEST ORIGINAL IDEA); "Do not produce three
variations of the same song"; "DO NOT continue animation yet … Wait for my selection."
Delivered: `music/v3/` (study + three prototypes, revision 2 after an independent critic). Waiting for selection.

## 2026-12-16 — "PTSD — FINAL PRODUCTION APPROVED"
User: "I APPROVE THE SECOND MUSIC PROTOTYPE: PTSD_MUSIC_V3_B_HAUNTED_DANCE.wav" and "I also approve the visual
direction of: PTSD_WAR_V2_OPENING_PREVIEW_15S_1080P60.mp4". "You have permission to proceed with the complete
production without another preview approval."
Phase 1: develop B into a complete 62–65 s soundtrack. "Do not rewrite the hook. Do not replace the approved
instruments." Strongest section = main war flashback; the final emotional section reinterprets the main melody with
warmer instrumentation. Export, lock, beat map, re-time the animation.
Phase 2: continue film_v2 (do not restart). Keep the narration "He came home from war five years ago. / But part of
him never left." Fixes: 4–6 s protagonist too stationary (shoulders, torso, breathing, posture, head; an emotional
response); 7–9 s friendship (eye contact, facial reactions, a reassuring gesture, physical interaction); 9.5–11 s
the explosion reads as a soft cloud and the characters "simply disappear downward" (layered dust, dynamic light,
small debris, environmental movement, believable loss of balance and fall, brief auditory disorientation; no
exaggerated shake, nothing graphic); 11–13 s reaching hands (articulated fingers, wrist, perspective, trembling,
contact shadows; keep the hand → broken red balloon transition).
Phase 3: references Kuru, Tetanus and The Black Death V3. 15–22 s HIS BODY REACTS (trembling fingers, unsteady
breathing, sweat at the temple, tightening shoulders, rapid heartbeat, trouble focusing; an illustrated anatomical
stress-response sequence; captions "His heart starts racing." / "His body prepares for danger." / "Even though
he's safe."). 22–38 s THE MAIN FLASHBACK, "THIS IS THE VISUAL CENTERPIECE OF THE ENTIRE" — the pasted brief ends
here, mid-sentence; the rest is still to come.

## 2026-12-16 — 0-22 s V3 progress render reviewed: "The direction is APPROVED."
User: "I genuinely like the new music, visual identity, emotional atmosphere and storytelling. Keep the selected Haunted
Dance soundtrack. Continue directly to the complete 62–65 second film. Do not stop for another preview."
Targeted improvements: (1) 4–7 s shorten the solo soldier moment; "a small, genuine human interaction. Make us
emotionally care about their friendship." (2) 9–10 s "Both characters currently raise their arms almost identically.
Introduce independent reaction timing, different poses, body weight, momentum and natural secondary motion." (3)
"Preserve the beautiful reaching-hands transition. Strengthen the visual connection between the red wristband and the
red balloon fragment." (4) 17–19 s anatomy: "Keep the torso large, detailed and cinematic. Remove tiny unreadable
labels. Synchronize the heartbeat and nervous system animation with the musical rhythm." (5) "Check spatial continuity
between the father, daughter and birthday table around 20–21s." (6) "Preserve the eye reflection transition at 22s.
It is excellent."
Remaining film: the flashback is "the visual and musical peak of the entire episode"; intercut party and battlefield
with match cuts (candles ↔ distant fire, confetti ↔ falling ash, red balloon ribbon ↔ the friend's red wristband, his
daughter's hand ↔ his lost friend's hand); "a warm memory of the two friends laughing together before returning to the
traumatic memory". "Make the ending emotionally powerful and human. His daughter helps him reconnect with the present.
Avoid implying that a single hug cures PTSD." Narration only in the opening; readable English captions throughout.
Quality bar: Kuru V2 and Tetanus. "Review the complete rendered film, fix visible defects and deliver the final
1080x1920, 60 FPS version."

## 2026-12-16 — Final V3 film delivered
`PTSD_V3_FINAL_1080P60.mp4` (64.615 s, 3877 frames, -14.1 LUFS, -1.3 dBFS, 79.2 MB). All six targeted fixes from the
0-22 s review were applied; the flashback (22-37 s) and the ending (37-64.6 s) were built from `film_v3/STORYBOARD_V3.md`
and reviewed in 2-3 rounds each. Awaiting the user's verdict.
