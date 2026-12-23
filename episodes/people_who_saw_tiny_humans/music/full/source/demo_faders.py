"""python3 demo_faders.py: records the fader positions of the approved demo A -> faders.json, so that the full song keeps exactly its balance"""
import json, band, song_a_approved as m, samp
samp.reset(); band._LV["rec"] = {}; D = m.song(); band.mixdown(D, m.T, m.FX, m.INTRO); json.dump([[b, n, round(g, 4)] for (b, n), g in band._LV["rec"].items()], open("faders.json", "w")); print(len(band._LV["rec"]), "faders")
