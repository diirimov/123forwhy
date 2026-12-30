# THE POISONED CANDY — groove pass on the approved track (three versions)

Waiting for the client's choice. No full episode and no animation change until then.

| File | What it is |
|---|---|
| `POISONED_CANDY_V3A_BOUNCY_CARNIVAL.wav` | rubber bass with octave pops and pickups, punchy floor kick, claps, open off-beat hats, shuffled sixteenths, a barrel organ's sly turns |
| `POISONED_CANDY_V3B_VICTORIAN_CLUB.wav` | rolling sixteenth bass under a heavier club kick, staccato strings on 3+3+2, harpsichord stabs, held violas/cellos, a Gb variation at 10.6 s |
| `POISONED_CANDY_V3C_INFECTIOUS_GROOVE.wav` | call-and-answer wooden bass, frame drum with the kick, woodblock and low tom in threes, harpsichord/psaltery replies (the KURU/TETANUS rules, new notes) |
| `rhythm_only/` | the same previews with the tune, choir and harmony muted (kick, bass, percussion) |
| `make_videos.sh` | writes `video/*_WITH_ANIMATION_1080P60.mp4`: the V2 picture stream copied unchanged, new audio |

All are 15.000 s, 48 kHz / 24-bit, -10.8 LUFS (the same as the current film track), a plain cut of a longer piece.

## Kept from the approved track
136 BPM, F minor, grid and swing, drop on 3.529 s, form and chords, the music-box tune and clarinet answers, the sopranos'
short "Ah!" (same places, no new choir), backwards bells, kick on every beat and clap on 2 and 4 (the animation is cut to
them), the narration recording and its position. All three share one opening (version A's) so that only the grooves differ.

## Rebuild
`python3 source/gv_render.py a b c --stems` (needs the sample library in `~/.cache/hms`, see `setup/setup_env.sh`; or
`CANDY_PACK=../samples` for the recordings packed here), then `python3 source/finalize.py`, then `bash make_videos.sh`.
Credit if published (choir): VocalSet, CC BY 4.0, https://doi.org/10.5281/zenodo.1442513.
