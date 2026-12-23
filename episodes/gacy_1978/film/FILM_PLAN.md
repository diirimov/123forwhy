# GACY: film plan (1080x1920, 60 fps, 60.000 s = 3600 frames)

Music: the user's track `../music/Rearview_136_original.mp3`, 136 BPM exactly, 34 bars, bar 1 at 0.000. Beat 0.44118 s, bar 1.76471 s, 16th 0.11029 s. `st(bar 1.., step 0..15)` = seconds.
The riff of the song hits steps **0 6 10 14** of bars 4 6 8 ..., and **2 6 10 14** of bars 5 7 9 ...: `riff(bar)` gives the four times. Gestures, looks, light changes answer the riff; feet and camera follow the kicks (every beat).
Engine: the house 2D canvas rig (THE PEOPLE WHO SAW TINY HUMANS), plus `gc_base` (light, clock), `gc_cast` (people).

## Idea
A man everybody liked. We never see him do what he did; we see the distance between his face and what is under his floor. The fear is psychological: a smile that stays on too long, a shadow that does not match, a hand that does not let go, eyes in a mirror, a smell from a heating vent.
**He is never cool, never funny, never a hero.** The film stands with the ordinary people. The victims are shown with respect: absence, light, silence. No violence, no blood, no remains, no weapon, nothing sexual, no real name except his.
**The film is a loop:** it ends in a dark hallway with three knocks on our own front door; frame 0 is the view through the peephole.

**Visual thread:** two smiles. The neighbour's smile (eyes join in, almost) and the smile that is left on when the eyes have stopped. `GF.neighbour` -> `GF.watch` -> `GF.wrong`. Once per shot he forgets himself for half a second, usually on step 10 or 14, and looks straight at US.

## Worlds (look: 1970s American colour film going bad)
DAY: golden, over-saturated late summer, oranges and avocado green, everything a little too nice. PARTY: balloons, wood panelling, warm bulbs, crepe paper. MIRROR: bulbs round a mirror, brown-black. NIGHT: December, snow, blue-black, one red neon sign, tail lights. HOUSE: brown panelling, orange lamp, clown pictures on the walls, low ceiling, brown carpet, no air. UNDER: black, torch beams, earth, lime, joists. LIGHTS: the city from above, 33 small lights. END: dead winter daylight, then a dark hallway.

## Shots
| # | bars | from | to | who draws | picture | caption |
|---|---|---|---|---|---|---|
| 1 | 1-3 | 0.000 | 5.294 | gc_open | THE PEEPHOLE. We look out through the lens of a door. He stands on the porch under a yellow bulb and looks at us | "This is Gacy, / you should fear him." (spoken 0.30-3.77) |
| 2 | 4 | 5.294 | 7.059 | gc_open | DROP. The door flies open: he stands in the light of his own house; his shadow on the path is the shadow of a clown. TITLE | TITLE: GACY |
| 3 | 5 | 7.059 | 8.824 | dy | SUMMER PARTY in the back yard. He at the grill, in the middle of neighbours who like him | "His neighbors / liked him." |
| 4 | 6 | 8.824 | 10.588 | dy | THE HANDSHAKE, close. His hand does not let go | "He shook / every hand." |
| 5 | 7 | 10.588 | 12.353 | dy | A JOB. His hand lands on the shoulder of a young workman | "He gave / young men work." |
| 6 | 8-9 | 12.353 | 15.882 | dy | THE CLOWN. A child's birthday; one child does not laugh | "And he dressed up / for children." |
| 7 | 10-11 | 15.882 | 19.412 | dy | THE MIRROR. He paints the mouth; the brush pulls the corner into a point | "Clowns paint / round smiles." then "His had / sharp points." |
| 8 | 12 | 19.412 | 21.176 | nt | DECEMBER. A pharmacy, snow, red neon; a boy goes out to a black car | "December 1978." |
| 9 | 13 | 21.176 | 22.941 | nt | THE REARVIEW MIRROR: his eyes | "A boy of 15 went to see / a man about a job." |
| 10 | 14 | 22.941 | 24.706 | nt | The car drives away into the snow. In the lit shop window his mother waits | "He never / came home." |
| 11 | 15 | 24.706 | 26.471 | nt | FOOTPRINTS in the snow. They end at the tyre tracks. The music stops | (holds, gone by 25.6) |
| 12 | 16 | 26.471 | 28.235 | hs | THE WATCH. Two policemen in a parked car; he waves at them from his lit window | "Police watched him / day and night." |
| 13 | 17 | 28.235 | 30.000 | hs | He leans down to the car window: come in, eat | "So he invited them / to dinner." |
| 14 | 18 | 30.000 | 31.765 | hs | DINNER under the lamp, clown pictures behind him | "“Clowns can get away / with murder,” he said." |
| 15 | 19 | 31.765 | 33.529 | hs | THE VENT. The furnace starts; warm air comes out of the floor grille; a policeman stops breathing. The music stops | "Then the heat / came on." |
| 16 | 20 | 33.529 | 35.294 | dw | Through the grille, down, THE HOUSE IN SECTION: warm room above, black space below | "The smell came from / under the floor." |
| 17 | 21 | 35.294 | 37.059 | dw | THE HATCH from below: a square of light opens, two faces look down | (holds) |
| 18 | 22-23 | 37.059 | 40.588 | dw | THE CRAWL SPACE. A torch beam finds numbered stakes, one after the other | "26 young men and boys / were buried there." |
| 19 | 24-25 | 40.588 | 44.118 | dw | THE LIGHTS. The city from above; 33 porch lights; 28 turn gold; five stay white | "33 victims." then "Five still / have no name." |
| 20 | 26 | 44.118 | 45.882 | dw | THE MAP. His hand draws a plan of his own crawl space for the police, calmly | "He drew the police / a map." |
| 21 | 27-28 | 45.882 | 49.412 | gc_mid | THE LAMP. Interrogation. The lamp swings: man, clown, man, clown | "The clown was never / the disguise." |
| 22 | 29-30 | 49.412 | 52.941 | gc_mid | THE CLOTH. He wipes the paint off. Then he wipes the neighbour off | "The neighbor was." |
| 23 | 31 | 52.941 | 54.706 | en | THE DOOR of a cell, bar by bar | "Guilty. / 33 times." |
| 24 | 32 | 54.706 | 56.471 | en | THE LOT. The house is gone; winter grass, a front path that leads to nothing | "His house was / torn down." |
| 25 | 33 | 56.471 | 58.235 | en | OUR STREET. The same doors, one after the other, faster and faster, up to one door | "He looked like / anyone's neighbor." |
| 26 | 34 | 58.235 | 60.000 | en | THE HALLWAY, inside, dark. Our own front door. Two feet block the light under it. Knock, knock, knock. The peephole comes closer until it is the frame | "Would you / open the door?" |

## Facts the film keeps to
John Wayne Gacy, contractor, Norwood Park Township beside Chicago. Popular summer parties; performed as a clown (Pogo) at children's parties and charity events; hired young men. The makeup with pointed corners is described in many accounts (professional clowns round them so as not to frighten children). December 1978: a 15-year-old told his mother he was going to talk to a contractor about a job. Police surveillance; he invited officers in to eat; an officer noticed the smell from a heating vent; second search warrant, 21 December 1978. "Clowns can get away with murder": reported by officers who watched him, wording varies.
26 victims in the crawl space, 33 murders in all; the Cook County Sheriff still lists five as unidentified. He drew a diagram for the police. Convicted of 33 murders in 1980. The house was demolished in 1979.
The boy, his mother, the officers and the neighbours in the film are invented figures and look like nobody.
