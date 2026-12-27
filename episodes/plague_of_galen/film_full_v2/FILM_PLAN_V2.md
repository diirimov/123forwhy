# THE PLAGUE OF GALEN, film V2: atmosphere and bodies
Client's brief, word for word: `../BRIEF_V2.md` (**the law; read it completely, your time range twice**). V1 got 7.5 of 10. V1 (`../film_full/`, `../GALEN_FULL_V1_1080P60.mp4`) stays untouched; this folder is V2. Song, narrator, captions, title, cut on the beat: unchanged. 136 BPM, beat 0.441176 s, `bt(n)` = beat n.

## What was wrong with V1
1. **Too comfortable.** Every room was lit evenly from everywhere. What makes KURU and TETANUS uneasy: ONE light that comes from somewhere, the rest falls away; narrow framing; somebody in the dark who watches; few colours.
2. **Bodies without weight.** Measured in V1's collapse (`tools/limbs.js`): a hand asked to reach 1.34 times the length of the arm, an elbow that jumps 37 cm in one frame, feet that slide 11 cm per frame. That is what the client calls "puppet".
3. **Neutral faces.** The family looks the same on day one and on day ten.

## The light tells the story (moods of the bedroom are rebuilt in `src/bd_set.js`: BDM)
| Time | Place, hour | Light | Colours | Feeling |
|---|---|---|---|---|
| 0-13.2 | Rome, late afternoon | hard low sun from the upper right, long shadows, haze in the distance, dust in the beams | gold, crimson, travertine; violet shade | glory, and people who begin to look at each other |
| 13.2-17.65 | workshop, the same evening | one shaft of sun, the corners already dark | ochre, red brown | something is wrong with him |
| 17.65-19.41 | bedroom, first night (`night`) | brazier left, moon stripes right | amber against blue | alone in the dark |
| 19.41-22.94 | two days later, afternoon (`grey`) | shutters almost closed, one narrow beam | dull ochre, violet grey | effort, smell, tiredness |
| 22.94-27.35 | day nine (`morning`) | stripes of hard sun in a dark room | yellow, dark violet | discovery |
| 27.35-32.65 | the skin, the mirror | the stripes sink, warmth goes | rust, wine | horror comes close |
| 32.65-37.06 | inside him | lamp from one side, deep dark | wine, bone, muted blue | |
| 37.06-42.35 | day ten, sunset (`dusk`) | red sun through the window, the lamp already burns, shapes behind the curtain | burgundy, amber, muted blue | the worst hours, everybody is trapped here |
| 42.35-46.76 | night (`lamp`) | one lamp | amber, black brown | the only calm man |
| 46.76-50.29 | before dawn (`dawn`) | cold window, lamp goes out | blue grey, a last ember | they expect the worst |
| 50.29-52.06 | day twelve (`sun`) | soft morning, shutters open | warmth comes back | disbelief, relief |
| 52.06-56.03 | Rome, emptied: noon haze to sunset | long shadows, smoke of pyres | dust, then the red dusk of the helmets | silence |
| 56.03-60 | papyrus, marble | lamp, then stone cold light | | the question |

Build it from the lamps and windows that are there. No dark sheet over the picture, no heavier vignette; faces and hands stay readable on a phone.

**The room grows old** (done in bd_set.js by `age` of the mood): garlands wither, soot over the lamp, stains, a blanket on the chair where they sleep in turns, used cloths, basket and basin (`pile`), and **the clay woman he was painting when he fell ill, her mantle half red** (`bdDoll(x, X, Y, s, flip)`), on the table beside his bed from day three on. She falls off his table at 16 s, is NOT broken, and lies there; somebody puts her by his bed; when he wakes on day twelve he sees her.
**The family tires:** face.ink (lucInk works on every head: { k: strain, thin: hollow }), lower lids (lidU 0.62 -> 0.45), shoulders lower, hair looser, slower blinks. Day 1 alarm, day 3 busy and disgusted and tender, day 9 asleep on their feet, day 10 at the end of their strength, day 12 they do not trust their eyes. Never the same expression on two faces.

## Shots (tile the time exactly, every cut on a beat)
| # | Beats, time | owner | What changes against V1 |
|---|---|---|---|
| H1-H3 | 0-10, 0.000-4.412 | main | neck, shoulders, fingers on the helmet, jaw, breath |
| D1 G1 G2 M1-M4 | 10-29.5, 4.412-13.235 | op | sun, shadow, haze, smoke, weathered stone, unease in the crowd, weight in every step |
| Y1 Y2 | 29.5-33, 13.235-14.559 | | unchanged, except the light |
| Y3 | 33-34, 14.559-15.000 | fv | the approved close-up, one beat shorter |
| F1 | 34-38, 15.000-16.765 | fv | **new choreography**: grip, trembling, shoulders sink, support, knee, forearm takes the weight, things fall |
| F2 | 38-40, 16.765-17.647 | fv | **new**: balance is lost for good, the legs go, father catches him under the arms, mother his head |
| F3 | 40-44, 17.647-19.412 | wk | **new body and blanket** |
| W1 W2 W3 | 44-48-50-52, 19.412-22.941 | wk | **who holds whom**: one carries his upper body, one holds the basin |
| N1 N2 N3 | 52-55-58-62, 22.941-27.353 | d9 | same pictures, real acting: he sees it, does not want to know, looks |
| B1 B2 | 62-66-69, 27.353-30.441 | bk | skin that swells, vessels that beat, crust that forms, one way from the surface into the cut |
| B3 B4 | 69-72-74, 30.441-32.647 | bk | the mirror obeys him exactly; bronze is no glass; tremor |
| A1 A2 A3 | 74-77-81-84, 32.647-37.059 | an | the body breathes, all parts together |
| T1 | 84-88, 37.059-38.824 | dt | **new cough**: inhale, hold, burst, fall forward, exhausted pause; one hand on his back, one cloth |
| T2 T3 | 88-90-93, 38.824-41.029 | dt | hands readable, cloth unfolds like cloth |
| T4a | 93-94, 41.029-41.471 | dt | **new**: his eyes, very close |
| T4b | 94-96, 41.471-42.353 | dt | **new composition**: one near and cut by the frame, one half hidden, one steps back, his hand trembles |
| P1-P4 | 96-99-102-104-106, 42.353-46.765 | main | the lamp breathes, eyes follow, the pen writes |
| R1 | 106-109, 46.765-48.088 | rc | the watch before dawn, his hand in hers |
| R2 | 109-111, 48.088-48.971 | rc | the fingers answer |
| R3a | 111-112, 48.971-49.412 | rc | his eyes open and find the clay woman |
| R3b | 112-114, 49.412-50.294 | rc | **new**: head, father's arm behind his shoulders, he pushes himself up to sit |
| R4a | 114-115, 50.294-50.735 | rc | **new**: the feet reach the floor and take weight |
| R4b | 115-118, 50.735-52.059 | rc | **new**: torso forward, weight over the feet, hips and knees open slowly, two hold him; he stays bent |
| C1-C4 | 118-120-122-125-127, 52.059-56.029 | ct | the emptied city, the market of the beginning from the same place, long shadows, smoke, birds |
| E1 E2 | 127-130-end, 56.029-60 | main | unchanged but for small things |
