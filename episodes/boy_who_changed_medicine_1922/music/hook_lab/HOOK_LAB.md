# Hook lab — how the melody was chosen

The brief asked for a melody that is recognisable after one listen and for experiments with several melodic ideas
before choosing. `source/hooklab.py` wrote 7 original candidates, rendered each as an 8-bar preview (the phrase
in A minor, then the same phrase in A major, since the film ends brighter) and measured them:

- **singability**: range, share of steps, largest leap and whether leaps are recovered by step;
- **harmony**: share of strong-beat notes that are chord tones, in minor *and* in major;
- **memorability**: repetition of rhythm and contour between bars (a hook needs a repeated cell);
- **groove**: syncopation (share of onsets off the beat);
- **originality**: interval-3-gram Jaccard and rhythm cosine against the hooks of TETANUS, KURU V2 and Dancing
  Plague (the three references the user named).

The full table and every candidate's notes are in `HOOK_LAB_TABLE.md`; the previews are `HOOK_C1…C7_*.wav`.

**Chosen: C7 "heartbeat riff"** (score 4.60, tied with C6). C6 had the same riff but walked Am–G–F–E, which is
KURU's Andalusian progression; C7 keeps the riff and moves to Am–F | G–C | F–Dm | E, and ends with a 3+3+2
climb to E (a question that the A-major version answers). Its core cell, a 16th + dotted 8th that leaps up a
4th, is the heartbeat inside the melody, which ties the hook to the heartbeat percussion. Range 10 semitones,
75 % rhythmic repetition, 50 % syncopation, interval overlap with all three references 0.00.

Runner-up material that was not used: C2's Charleston climb (a strong 1920s colour, but a 9-semitone leap and
closer to TETANUS's rhythm, 0.57) and C4's rising sigh (lyrical but too slow for the dance brief).
