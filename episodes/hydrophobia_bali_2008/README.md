# Hydrophobia — The Fear of Water

Status: soundtrack V1 **approved** (2026-12-07); film V1 rejected (2026-12-07); film V2 set aside; V3 delivered (2026-12-07); film V4 (polish) delivered (2026-12-08); **film V5 delivered for review** (2026-12-12). Keep every earlier
version in its own folder (`film_v2/`, `music_v2/`); never overwrite.

## Deliverables and specs
| File | Spec |
|---|---|
| `music/HYDROPHOBIA_FINAL.wav` | 48 kHz / 24-bit, −14.0 LUFS, −1.2 dBTP, 138 BPM, 61.739 s, seamless loop (see `music/README.md`). Locked. |
| `HYDROPHOBIA_FINAL_1080P60.mp4` | 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3704 frames, 61.739 s, 68.0 MB; −14.0 LUFS, peak −1.1 dBFS after AAC; blackdetect clean |
| `HYDROPHOBIA_V2_FINAL_1080P60.mp4` | V2: 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3704 frames, 61.739 s, 78.0 MB; −14.0 LUFS, peak −1.2 dBFS after AAC; blackdetect clean; narration mix bit-identical to the approved WAV from 2.562 s |
| `film_v2/` | V2 source: `film.html`, `src/hp2_*.js` (alias, body, cast, sets, shots A–D, main), the beat-map check `BEATMAP.md`, narration `assets/narration_v2/` |
| `HYDROPHOBIA_V3_FINAL_1080P60.mp4` | V3 (V1 finished after review): 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3704 frames, 61.739 s, 71.4 MB; −14.0 LUFS, peak −1.1 dBFS after AAC; blackdetect clean; same FILM_MIX as V1 |
| `film_v3/` | V3 source: a copy of `film/` plus `src/hp3_fix.js` (sleeved hands, ward beds and lying patients, praying hands), `src/hp3_sets.js` (frangipani, shrine, umbrellas lifted from V2); edited shots in `hp_shots_a/c/d.js` |
| `HYDROPHOBIA_V4_FINAL_1080P60.mp4` | V4 (polish of V3): 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3704 frames, 61.739 s, 72.5 MB; −14.0 LUFS, peak −1.1 dBFS after AAC; blackdetect clean; same FILM_MIX as V1 and V3 |
| `film_v4/` | V4 source: a copy of `film_v3/` plus `src/hp4_polish.js`; edits in `hp_people.js`, `hp_sets.js`, `hp_world.js`, `hp_shots_a–d.js`, `hp_main.js` |
| `HYDROPHOBIA_V5_FINAL_1080P60.mp4` | V5 (V4 + phone-review fixes): 1080×1920, 60/1 CFR, H.264 High, AAC 320k 48 kHz, 3704 frames, 61.739 s, 73.0 MB; −14.0 LUFS, peak −1.1 dBFS after AAC; blackdetect clean; same FILM_MIX |
| `film_v5/` | V5 source: `film_v4/` plus `src/hp5_fix.js` |
| `film/` | V1 source: `film.html`, `src/hp_*.js` (water, world, people, dog, sets, shots A–D, main), `tools/hp_make_beatmap.py`, narration in `assets/narration/` |

## What changed and why (per version)
- Soundtrack V1 (2026-12-07): Balinese gamelan dance track in pelog selisir, water drops as the signature instrument. Approved.
- Film V1 (2026-12-07): 42 shots on the user's timeline. One opening line (Kokoro `bm_george`, speed 1.3, start 0.10 s,
  4 dB duck under the voice only; the music is sample-identical to the approved WAV from 4.009 s). 13 captions, Inter 800,
  the narration subtitled word by word. Engine: gen2 (Kuru V3 face rig) plus new episode modules: `hp_water.js` (drops,
  ripples, splashes, spills, rain, glass, puddles), `hp_world.js` (Balinese sky, Agung, palms, meru, candi bentar, bale,
  jukung, penjor, canang), `hp_people.js` (Balinese personas, bust and torso, villagers, crowds, grip hands, masks),
  `hp_dog.js`, `hp_sets.js` (village, beach, lane, room, hospital, camera helpers).
- Film V2 (2026-12-07): a rebuild after the V1 review (see `FEEDBACK_LOG.md`). The soundtrack is unchanged.
  - **Art direction:** the semi-realistic V1 faces are gone. Every person is drawn on the Dead Queen V2 illustrated body
    rig (`mg_body` → `hp2_body.js`, with Balinese costume: kamen with batik, kebaya with lace edge, sash, saput, poleng,
    udeng headcloth, frangipani; rounded shoulders; a fixed limb end-cap bug that drew horn-like spikes). `hp2_cast.js`
    adds the leads (Made, Ayu, Putu, Wayan, a nurse, a doctor, a vaccinator), a seeded Balinese crowd generator
    (`bali(seed)`), sickness on the face (pallor, sweat beads that run, throat tendons and larynx for swallowing and
    spasms, surgical mask), and props held in the rig's hands (glass, coconut-shell bowl, oil lamp, syringe, incense,
    cloth). `hp2_sets.js` builds layered Balinese sets: the village street closed by a split gate, with family gates,
    walls, bale roofs, penjor, lanterns that swing on the kicks, foliage that drips on the water layer, a banyan with
    poleng; the bale interior (gedeg walls, carved posts, oil lamp, net, a door onto the rain); the family temple
    courtyard (shrines, umbrella, frangipani with falling petals, guardian statues); terraces under Agung; the village
    edge at sunset; the hospital corridor.
  - **Hook:** new line "This virus makes you terrified of water." (bm_george, speed 1.3, voice 0.12–2.48 s, "water" on the
    1.739 s drop answer). Frame 0 is a close-up of Made holding a trembling glass; it rises to his lips; three
    swallowing spasms land on the three drop answers (head jerks, tendons, eyes squeezed, the glass jerks away and drops
    fly off its rim, nothing from his mouth); on the gong he recoils clutching his throat; the glass shatters and his
    face appears in the puddle.
  - **Medical journey:** the bite scar in macro, a dive through the skin into a nerve, a flight inside the axon (myelin
    rings rushing past on the kicks, nodes of Ranvier flashing on the melody, bullet-shaped virions riding inward),
    the brain's network turning red from the kempur, a pull-out to his head.
  - **Epidemic:** a lively village before (procession with offering towers, a reyong player, dogs), a stray walking out
    of the mist (origin left unknown), a night dog fight, the island of Bali at night with village lights turning red
    from the south, families pulling children inside with a count to 221 on the fill, a crowded hospital corridor,
    104 lamps going out on the kotekan, mourning at the family shrine, dog vaccination, wound washing.
  - **Captions:** 13, word-timed narration subtitle; "ONE STUDY FOLLOWED / 104 PATIENTS" then "ALL 104 DIED" (the
    documented patient group of Susilawathi et al. 2012).

### Film V3 (2026-12-07): the V1 film, finished
The user preferred V1's look over V2 ("forget the new animation, let's finish the old one") and marked four shots:
- 39.13–40.0 two-shot: his hand was a bare stick ending in his mouth. Now his hand grips his collar below the jaw, its forearm runs down his chest in his shirt sleeve, and her hand rests on his shoulder in her lace kebaya sleeve. Both heads were raised so the caption sits under his chin.
- 14.13–14.78 bite: only a dog head was visible. Now the whole dog (legs, body, tail, raised hackles) runs in on the kicks and lunges, and its jaws close on his calf on the clap (14.348). The bite marks sit at the muzzle.
- 51.30–56.52 hospital: the overcrowded corridor became an isolation ward room ("why are they lying in the corridor"). It has a back wall with louvred windows, the RUANG ISOLASI sign, a red cross and a clock that ticks on the kicks; green wainscot; curtain rails with curtains drawn back; fluorescent tubes that stutter on the claps; a ceiling fan; and notices. Six framed beds hold patients under blankets with an arm on top, and the patients shiver on the kempli. Bedside cabinets hold water jugs and full glasses, which tremble on the water events. Relatives sit at the beds and lean in on the claps, and a masked nurse stands at a drip. The nurse close-up and the empty dawn ward (stripped beds, folded blankets) are set in the same room.
- After a frame-by-frame review of every shot (second round of feedback, "you didn't fix the hand, look at every frame"):
  - No bare stick forearms are left anywhere. `hand()` and the glass-gripping hand now always draw the owner's sleeve: his shirt, her lace kebaya, the girl's kebaya, the nurse's scrubs, or the vaccinator's khaki uniform over a glove.
  - 40 s: a clenched fist grips his collar (`hpFist`) instead of claw fingers.
  - 45 s: his hand is thrown up against the rain.
  - 58.7 s: a gloved hand holds the syringe, which used to float in the air.
  - 2.2 s: no water at his mouth; clear drops leave the far rim of the glass, and the lens drops are kept off his face.
  - Villagers have fuller limbs, sleeves to the elbow, a shaped torso with a neckline, a neck, and larger hands.
- 20.0–25.2 the body (third round, "make the body scenes more beautiful"): the flat red nerve, the line-drawn X-ray and the blob brain were replaced. Now:
  - A flight inside the axon: myelin rings rush past on the kicks, the nodes flash on the melody, and the virions ride the current (ported from V2).
  - A glass body with a glowing nervous system (brain, cord, plexus, sciatic nerves) and faint skeleton hints. The red infection climbs from the bitten calf up the leg nerve and the cord to the brain, one step per kick (`hpGlassBody`).
  - A living network of neurons that turns red from the brain stem on every melody note, then pulls back and closes into the glowing shape of a brain (`hpBrainNet`, `hpBrainShape`).
- 56.52–58.26 mourning: the hands were stick arms with splayed fingers and the background was a flat wall with a box shrine. Now her pressed palms (sembah) hold a frangipani, with her sleeves at the forearms. Behind her is a family temple at dawn: Agung, thatched meru shrines, a brick split gate, ceremonial umbrellas, a frangipani tree dropping petals on the melody, a carved shrine with offerings and incense, and stone paving with canang.

- **Film V4 (2026-12-08): a polishing pass on V3, not a remake.** The art style, characters, palette, soundtrack, narration, captions, story and timing are unchanged; the FILM_MIX is the V1/V3 one, byte for byte. V3 is untouched in `film_v3/` and `HYDROPHOBIA_V3_FINAL_1080P60.mp4`. All new code is in `film_v4/src/hp4_polish.js` (overrides that load after `hp3_body.js`) plus targeted edits in the shot files:
  - 0–4 s and 60.5 s: a new anatomical grip hand (`hpGripHand` override). It has jointed, tapering fingers with nails and creases, the thumb seen through the glass, contact shadows on the glass, tendons and a sleeve with a cuff.
  - 5–7 s village and procession: perspective paving and curbs, a pool of light at the gate, lanterns, canang offerings with incense smoke, petals, fireflies, paras-stone and carved wall bands, and shrines. Villagers now have tapered short sleeves and relaxed hands instead of balloon sleeves.
  - 8–11 s beach: wavering mirrored boat reflections and wakes, painted hulls with eyes and stripes, real outrigger arms, a sun streak on wet sand, receding foam lines, ripples and shells.
  - 12–16 s dog: a new body built from IK legs with elbow, wrist, pastern, stifle and hock, a trotting gait, a deep chest and tuck, and fur and hackles. The bite now sinks into the calf, which is clipped around the muzzle, with skin creases.
  - 17–20 s fields: continuous terraces with earth walls and grassy lips, grown and flooded paddies, glints, and reflected rows.
  - 20–25 s body: organic cells and two-tone light in the axon flight. The virions wobble, turn and trail.
  - 26–35 s: a real pillow and a batik blanket in the fever bed, the hand on the blanket with a short sleeve, and a pained (not smiling) expression. In the curled pose, the arms hug shaded knees. The hallucination is a slow, wrong warp of the wife's face with dark eye sockets, no longer comic.
  - 36–41 s: her hand supports the cup and then drops away. In the two-shot, her forearm and hand rest on his shoulder; there is no arm entering from the frame edge.
  - 42–44 s: the bowl stands on a low wooden table (dulang) with a contact shadow.
  - 44–46 s: the raised arm is bent: upper arm, elbow, then a forearm in front of his face with the palm to the rain. It jerks on the kicks and the fingers clench. Rain beads run on the arm.
  - 51–58 s: a footnote under "104 HUMAN CASES" / "ALL 104 DIED" reads "documented patients, Bali 2008–2010", so the number refers to the documented patient cohort, not every case on the island. The ward beds are no longer mirror images. Each bed has its own things: sandals, a basin, a thermos, a bag, a towel.
  - 56.5–58 s: the sembah hands are redrawn as two hands, at a natural size, with stacked fingers, thumbs and wrists. Before, they read as a cone.

- **Film V5 (2026-12-12): three fixes from the phone review of V4.** Everything else is V4, unchanged. The code is in `film_v5/src/hp5_fix.js` plus small edits in `hp_shots_a.js`, `hp_shots_c.js`, `hp_world.js` and `hp_sets.js`.
  - 30.4–32.2 s: the curled man hugs his knees with his own arms. The upper arms run from his shoulders down outside the knees, the forearms cross the shins, and the hands lock together. Before, two sleeves came from the frame edges and met at an unclear point.
  - 6.1–7.8 s and 13.0–14.1 s: villagers have a real frontal walk. Steps alternate and the forward foot lands closer while the other lifts heel-first. The body bobs and the hips sway. The arms swing against the legs with bent elbows. The bucket hangs from the hand. People walk toward the camera instead of sliding sideways, and the background procession no longer skates.
  - 7.8–11.3 s: the boats ride a slow swell, with the pitch lagging the heave. The jolt on every kick that read as shaking is gone, the reflection ripples more slowly, and the camera kick is softer.

## Sync table (time → music → picture)
| Time (s) | Music event | Picture |
|---|---|---|
| 0.0–1.7 | suling hook E E F | the glass trembles harder on each note, a ripple per note |
| 1.739 / 1.848 / 1.956 | water-drop answers | the throat spasms; water spills from his lips, one gush per drop |
| 2.609 | GONG, beat in | ECU of the eyes, camera punch; "OF WATER" title drips |
| 9.565 | kempur, drips enter | the dog jumps from the boat and shakes off water |
| 12.391 / 12.717 | angsel | the dog's snarl and head snap |
| 14.348 | kick + clap | THE BITE |
| 18.3–20.0 | kicks | the calendar flips one month per kick |
| 26.304 | angsel | the fever patient jolts up; the word FEAR lands |
| 30.435 | gong + first plunk (dark section) | the corner bulges: hallucinations begin |
| 36.957–37.391 | STOP 1 | freeze frame with spasm drops |
| 37.391 | kempur + plunk | he slams the cup away |
| 43.478–44.348 | STOP 2 | eye ECU, held breath, rain on the sill |
| 44.348 | CLIMAX gong | lightning, the shutters burst open, rain pours in |
| 44.3–47.8 | the drops double the melody | a splash per melody drop; his reflection breaks per drop |
| 47.8–50.87 | melody drops, fill 50.87 | the villages turn red one drop at a time; the counter locks at 221 on the fill |
| 51.304 | gong | the overwhelmed hospital |
| 54.130 | angsel | the nurse looks straight at the camera |
| 54.783 | kempur | the empty ward |
| 59.13 | kendang fill | the tap water wobbles on the fill |
| 60.000 | FINAL HIT | the glass, still; a bloom |
| 60.870–61.522 | last drops E6 B5 G5 F5 | four drops fall into the glass; the frame eases back to frame 0 (loop) |

Constant layers: the kick drives camera kicks, bows and walks; the claps drive head snaps; the water layer drives IV
chambers, drips and ripples in nearly every shot; captions pop on their entries.

## Story table
| Time (s) | Scene |
|---|---|
| 0–4.3 | Hook: Made cannot drink; the glass shatters |
| 4.3–7.8 | Bali, 2008: a village at dusk, a temple procession |
| 7.8–16.5 | The virus arrives: a dog off a boat; the bite |
| 16.5–20.0 | Incubation: months pass |
| 20.0–25.2 | Along the nerves to the brain |
| 25.2–30.4 | Fever, fear, confusion |
| 30.4–35.7 | Hallucinations |
| 35.7–44.3 | He wants water but can't swallow |
| 44.3–47.8 | Hydrophobia: rain and reflections become terror |
| 47.8–51.3 | The outbreak on the map of Bali |
| 51.3–58.3 | Hospital, the empty beds, mourning |
| 58.3–61.7 | Prevention: dog vaccination, washing a bite, the glass again (loop) |

## History notes
- Rabies reached Bali, until then rabies-free, in 2008. The first confirmed cases were in late 2008 on the Bukit
  peninsula (Ungasan, Badung) in the south; the virus most likely arrived with a dog brought by boat from a
  neighbouring island (that is a common account, dramatised here as a boat at dusk).
- It spread across the whole island over the next two years. The figures on screen (221 villages, 104 human cases,
  all fatal) are the ones in the user's brief and are used as given; they match the order of magnitude reported for
  2008–2010 but were not independently verified in this session.
- Hydrophobia: in furious rabies, attempts to swallow trigger painful spasms of the throat, until the sight or sound
  of water alone can set them off. Clinical rabies is almost always fatal; it is prevented by vaccinating dogs and by
  washing a bite at once with soap and running water and getting post-exposure vaccination quickly (WHO guidance).
  Bali answered with island-wide mass dog vaccination.
- Made, his wife and daughter are fictional, a human face for the story. Hallucination imagery is dramatisation.

## Rebuild
```bash
source setup/env.sh                                    # from the repository root
cd episodes/hydrophobia_bali_2008/film
python3 tools/hp_make_beatmap.py                       # music JSON + stems -> src/beat_map.js
python3 tools/mix_film.py --music ../music/HYDROPHOBIA_FINAL.wav --voice assets/narration/narration_bm_george_1.30.wav \
  --start 0.10 --duck 4 --out FILM_MIX.wav
node tools/subtitle_report.js film.html
bash tools/render_segments.sh film.html 3704 /tmp/render 8
ffmpeg -f concat -safe 0 -i /tmp/render/list.txt -i FILM_MIX.wav -map 0:v -map 1:a -c:v libx264 -preset slower -crf 19 \
  -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 \
  -movflags +faststart ../HYDROPHOBIA_FINAL_1080P60.mp4
bash tools/qc.sh ../HYDROPHOBIA_FINAL_1080P60.mp4
```
