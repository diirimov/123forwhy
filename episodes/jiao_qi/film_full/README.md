# JIAO QI · the full film (60.000 s, 3600 frames, 1080x1920, 60 fps)

Delivered file: ../JIAO_QI_FULL_V1_1080P60.mp4. Song: ../music/full/ (134 BPM; 60 s = 134 beats). Brief: ../BRIEF_FULL.md. Shot table: FILM_PLAN_FULL.md (15-60 s) and FILM_PLAN.md (the approved opening, 0-15 s).
Strictly 2D: every frame is drawn on an HTML5 canvas and is a pure function of the time.

**0:00-0:15 is locked.** Its frames come from the master segments of the approved opening; this folder's code draws the same frames (ten compared, pixel-identical), and its sound is the approved mix, sample for sample (audio/opening_mix.wav).

| Prefix | Time | Scene |
|---|---|---|
| cu st an rm | 0-15.0 | the approved opening |
| lo | 15.00-19.70 | he tries to stand, his legs fail, the bowl breaks |
| fa | 19.70-25.97 | a farmer in the rice fields: the fall, three attempts, the crawl |
| sw | 25.97-32.24 | the physician's room: swollen legs, the finger pit that stays, fluid in the tissue, the thin leg beside the thick one |
| hr, he | 32.24-46.57 | finger shadows under the skin, nerves, chest, heart, lungs (hr = Lin, he = inside the body) |
| de | 46.57-51.94 | the physician at his bed |
| mo | 51.94-60.00 | the book of 610, the body as we know it, beriberi, rice and vitamin B1, back into the first frame |

History and medicine
- The manuscript shows the opening of the chapter on jiao qi in the Zhubing yuanhou lun (610 AD), traditional characters; it describes numbness from the knee to the foot and a feeling "as if insects were crawling". NOT fully verified: a web search confirmed the key phrases (caused by "wind poison", often not noticed at first, numbness from knee to foot, a feeling like insects) in the quotation of this chapter in the Ishinpo, juan 8; the text as a whole was written down from memory and could not be compared character by character with an edition (Wikisource and ctext were not reachable).
- Beriberi is given as a possible explanation ("Some cases may have been"), never as a certainty for every case of jiao qi.
- Pitting oedema (the pit stays after pressing), foot drop, peripheral nerves failing from the feet upward and an enlarged, fast heart are signs of thiamine deficiency; vitamin B1 sits in the outer layers and the germ of the rice grain and is lost by milling.
- Fingers, shadows and insects inside the body are pictures of a sensation, not beings or parasites.

Rebuild

    python3 tools/make_beats.py                       # song -> src/ji_beats.js
    python3 tools/mix.py                              # song + quiet physical sounds -> audio/film_mix.wav
    node tools/audit.js                               # shots tile 0-60 s, captions readable
    LOCKED=dir_with_seg_0..14 bash tools/final.sh DIR # render from a frozen copy and deliver (without LOCKED all 60 seconds are drawn anew)
    python3 tools/qc_film.py ../JIAO_QI_FULL_V1_1080P60.mp4

Fonts: Inter, Cinzel (OFL); LXGW WenKai TC and Noto Serif TC (OFL), cut down to the characters used.
The choir needs this line in the video's description: Choir samples derived from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018), CC BY 4.0, https://doi.org/10.5281/zenodo.1442513
