# CLAUDE.md: standing instructions for this repository

Short-form historical animation channel: original dance soundtrack, one short spoken hook, captions, 2D illustrated films (1080x1920, 60 fps).
The full production bible, the skill and the engines are on the branch `production` (`CLAUDE.md`, `PRODUCTION_MEMORY.md`, `.claude/skills/historical-music-short/`). The rules below hold on every branch and win over older text there.

## PERMANENT RULE: a 15-second music preview is an excerpt, never a song

Set by the user on 2026-12-24 for ALL FUTURE EPISODES.

A 15-second music preview is always an excerpt from a continuous soundtrack. NEVER treat a 15-second preview as a complete standalone song.

- NO artificial musical endings at 15 seconds.
- NO final dramatic hits.
- NO outro effects.
- NO ending transitions.
- NO fade-outs.
- NO decelerating rhythm.
- NO unnecessary pauses.
- NO preview-specific musical resolutions.
- NO instruments suddenly disappearing because the preview ends.
- NO special ending added for the opening animation preview.

The music must feel like it naturally continues beyond the preview boundary. A preview simply cuts at exactly 15 seconds while the music is still playing at full energy.

**How to work with it**

1. Compose past the boundary: write the score for at least 4 bars beyond 15 s before exporting any preview. The bar that contains 15.000 s is an ordinary bar of the song at full energy.
2. Export by cutting: `preview = track[: 15 * SR]`. Nothing is applied to the last samples: no fade, no taper, no limiter release, no "ring" time, no loop fold-over.
3. The opening animation preview uses the same cut. Its last picture is a shot of the film, not a closing image, and its sound mix adds no closing hit.
4. Check it: `python3 tools/check_music_preview.py PREVIEW.wav [FULL.wav]` must pass. It fails when the last half second loses energy, when a fade is found, or when the preview is not sample-identical to the full track (up to one fixed gain).
5. Older notes that ask for "8 bars plus a final hit", "at least 0.6 s of ring" or "bars 7-8 are the payoff" in a preview are withdrawn.

A finished full-length episode may still have its own ending. This rule is about previews and about the joint between the first 15 seconds and the rest: nobody may hear that the opening was ever a separate file.

## Other standing preferences

- Strictly 2D illustrated animation. No 3D models, no 3D-looking characters.
- Never overwrite an approved render or soundtrack; new versions get new files.
- Log the user's feedback in the episode's `FEEDBACK_LOG.md`.
