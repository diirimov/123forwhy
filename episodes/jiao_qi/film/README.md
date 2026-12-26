# JIAO QI · opening animation preview (first 15 seconds)

Picture for the approved music V1 "The Forbidden Dynasty" (music/previews/JIAO_QI_V1_FORBIDDEN_DYNASTY.wav, md5 f15d81028f3ceaf0674b52deac2ac6c5, never changed).
1080x1920, 60 fps, 900 frames, strictly 2D: every frame is drawn on an HTML5 canvas and is a pure function of the time.

Delivered file: ../JIAO_QI_OPENING_PREVIEW_15S_1080P60.mp4. The remaining 45 seconds are not made: they wait for approval.

## Shots (all cuts on the beat, 134 BPM, the drop is at 5.373 s)

| Shot | Time | Picture | Music |
|---|---|---|---|
| C1 | 0.000-0.448 | the leg: something moves under the skin, the toes clench | strings enter, toes on the eighth |
| C2 | 0.448-1.343 | his face: notices, looks down, takes fright | |
| S1 | 1.343-2.687 | the lantern street of the Sui capital, he walks on | |
| S2 | 2.687-3.582 | the leg gives way | |
| A1 | 3.582-5.373 | shadows like fingers climb from the feet to the heart, on the narrator's words | the rise |
| S3 | 5.373-7.164 | he falls; title JIAO QI | the drop, one red pulse |
| S4 | 7.164-8.060 | he tries to rise | |
| R1 | 8.060-9.403 | his room: he takes off the sandal | |
| C3 | 9.403-10.299 | toes twitch, the muscle jumps, fingers leave white marks | sixteenths |
| R2, R3 | 10.299-12.090 | he rubs the leg, pinches the numb skin; the camera dives at the calf (one shot) | |
| A2 | 12.090-13.881 | under the skin: muscle, nerve, what it FELT like (a sensation, not parasites) | |
| R4 | 13.881-15.000 | terror, he scratches; hard cut in motion | |

## Files

src/ji_*.js are new for this film (beats, base and light, face, cast, leg, title and captions); cu_ (close-ups), st_ (street), an_ (under the skin), rm_ (room) hold the sets and shots.
The rest of src/ is the channel's engine, copied from THE KING'S EVIL (Scrofula) film_v2; gz_face.js (upper teeth) and gs_hand3.js (wrist) have small corrections here, the originals are untouched.

## Rebuild

    python3 tools/make_beats.py          # beats from the score -> src/ji_beats.js
    python3 tools/mix.py                 # approved song + quiet physical sounds -> audio/film_mix.wav
    node tools/audit.js                  # shots tile, captions readable
    bash tools/final.sh /tmp/jq          # render (15 segments) and deliver
    python3 tools/qc_film.py ../JIAO_QI_OPENING_PREVIEW_15S_1080P60.mp4

Fonts: Inter, Cinzel (OFL); LXGW WenKai TC and Noto Serif TC (OFL), cut down to the two characters of the title.
The choir in the music needs this line in the video's description: Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
