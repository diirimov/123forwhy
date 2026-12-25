# THE BIRD THAT COUNTED THE LIVING: feedback log

## 2026-12-25, stage 1
- Brief: `BRIEF.md`. Deliver story, timeline, three demos (with narrator, music only), creature design; then stop and wait.
- Delivered: demos A, B, C, a countdown voice test on B, two concept images. Waiting for the user's choice.

## 2026-12-25, approval
- Approved: hook and narrator delivery, demo B with narrator, the core story, 67 seconds exactly. Order for the full production: `BRIEF_FULL_PRODUCTION.md`.
- Pictures follow the established style of this account; nothing from BRO ANIMS V4; global rules, shared tools and memory of the repository stay untouched; no extra approval stages.
- Delivered: full song, film, cover. Waiting for remarks.

### Lessons from this build
- Low winds doubled by violins on a running tune were heard as background and game music (listener model -7.4). A tune with one long note per phrase, recorder in front of clarinet and bassoon, a sequencer below and a heavier kick brought it to -0.5.
- Choosing a tempo so that whole or half bars fill the film's exact length (bars x 240 / 67) avoids a leftover at the end.
- A spoken number held on one pitch of the song stays understandable and sounds like nobody: pitch flattened with Praat, throat lengthened, second voice an octave above.
- The demo's sample pack only holds the demo's notes: a longer version needs its own pack, or new notes are silent.
- One thing that never moves needs everything else to move: weather, light, people and the counter carry the motion, the bird only breathes.
- A counter needs one fixed place. It stands above every face; in the street, where the bird's head is at the top, under it.
- A hand that lies on something is drawn in a second pass, and only that hand; the hand under it must stay out of that pass.
- Numbers of three words on one pitch are understood from about 1.1 s; "eight billion" and "thirteen" stay hard to understand and need the figure on screen.
- Short stretches rendered alone showed a sky without clouds and stopped on a missing set, because the page paints only the sets named in `need()`. Comparing the ends of every stretch with the full render finds this.
- ffmpeg's overlay with shifted timestamps kept only one frame of every corrected stretch and gave no error. Looking at the finished file, not at the parts, found it; `film/tools/patch.py` now replaces frame by frame and counts them.
