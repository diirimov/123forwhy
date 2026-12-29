"""python3 build.py : CURSED SUNLIGHT with the new narrator line. The approved instrumental is used sample for sample from the drop on (10 ms crossfade);
only the opening under the narrator grows from 8 to 10 beats, because the new line is longer: the hook's first two beats are played once more as a pick-up, from the same score code."""
import sys, os, json, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(H + "/.."); APP = os.path.normpath(H + "/../../previews"); sys.path.insert(0, APP + "/source")
import studio as S, song_v2
S.PREVIEW = 99.                                                            # no moving of notes at 15 s
SR = 48000; NAME = "PROTOPORPHYRIA_V2_CURSED_SUNLIGHT"
class Up(S.Song):                                                          # the same song with one more bar in front, of which only the second half is played
    def __init__(s, name, bpm, up, nb, swing=.5): super().__init__(name, bpm, up + 1, nb, swing)
song_v2.Song = Up
def pickup(D):
    d = lambda n, v=.8: S.S.drum(n, v)
    for t, l, m, v, q, i in D.line(-3, "8 1.8 E5 1 | 10 1 B4 .75 | 11 1.8 E5 .95 | 13 1 B4 .75 | 14 1 E5 .9 | 15 1 F5 .9", "hook (lute), pick-up"): D.add("i_lute", S.lute(m, l, v, i), t)
    for s in (8, 11, 14): D.add("i_drone", S.lute(S.nn("E1") + 12, .30, .9, s), D.t(-3, s), 1. if s == 8 else .7)
    for s, n, g in ((8, "dar_d", 1.), (11, "dar_t", .6), (12, "dar_k", .5), (14, "dar_d", .8)): D.add("i_hand", S.st(d(n), .2), D.t(-3, s), g)
    D.add("i_frame", S.st(d("frame", .9)), D.t(-3, 8)); D.add("i_clap", S.clap(4, 1., 0.), D.t(-3, 12))
    for s in range(8, 16): D.add("i_shake", S.st(d("shaker_s", .7), -.4), D.t(-3, s), .9 if s % 4 == 2 else .45)
    for s in (10, 13): D.add("i_str", S.short([S.nn("B3"), S.nn("E4")], .8, s, "sp"), D.t(-3, s))
D, LV, FX, STEMS, kw = song_v2.song(); pickup(D)
O = S.mix(D, LV, FX, **kw); y, info = S.master(D, sum(O.values()))
cut = int(round(2 * D.beat * SR)); y = y[cut:]; drop = D.drop - 2 * D.beat; i = int(round(drop * SR))
app, _ = sf.read(f"{APP}/instrumental/{NAME}_INSTRUMENTAL.wav"); a = int(round(8 * D.beat * SR)); app = app.copy()
n = min(len(y) - i, len(app) - a) ; f = int(.010 * SR); inst = np.vstack([y[:i], app[a:a + n]]); w = np.linspace(0, 1, f)[:, None]; inst[i - f:i] = y[i - f:i] * (1 - w) + app[a - f:a] * w
diff = y[: i][2 * int(D.beat * SR):] ; ref = app[2 * int(D.beat * SR) - cut + a - (i - cut) * 0: ][:0]
q = app[:a - f]; e = y[cut:cut + len(q)] - q; print("opening beats 3-10 against the approved opening: difference %.1f dB" % (20 * np.log10(np.sqrt((e ** 2).mean()) / np.sqrt((q ** 2).mean()))))
class T: pass
T = T(); T.drop = drop; S.ROOT = OUT; S.VSTART = .10
na, vo, pre, v = S.narrate(T, inst); r = np.random.default_rng(8); dith = lambda u: np.clip(u + (r.random(u.shape) - r.random(u.shape)) / 2 ** 23, -1, 1)
def save(path, u, L):
    u = u[:L].copy(); u[:24] *= np.linspace(0, 1, 24)[:, None]; u[-48:] *= np.linspace(1, 0, 48)[:, None]; sf.write(path, dith(u), SR, subtype="PCM_24")   # 1 ms against a click, no fade
save(f"{OUT}/{NAME}_OPENING_NARRATED_15S.wav", na, 15 * SR); save(f"{OUT}/{NAME}_NARRATED_CONTINUOUS.wav", na, len(na)); save(f"{OUT}/{NAME}_INSTRUMENTAL_CONTINUOUS.wav", inst, len(inst))
sf.write(f"{OUT}/narration/narration_treated.wav", v[: int(5 * SR)], SR, subtype="PCM_24")
sh = -2 * D.beat; J = dict(name=NAME, bpm=136, beat_s=D.beat, bar_s=4 * D.beat, drop_s=round(drop, 4), narrator=[round(float(u), 3) for u in vo], kicks=[round(t + sh, 4) for t in D.kicks], events=[dict(m, t=round(m["t"] + sh, 4)) for m in D.marks], notes=[dict(m, t=round(m["t"] + sh, 4)) for m in D.notes if m["t"] + sh > -.01])
json.dump(J, open(f"{OUT}/{NAME}_BEATMAP.json", "w"), indent=0)
print("drop %.4f  narrator %.3f-%.3f  music under him %.1f LUFS  after the drop %.1f LUFS" % (drop, *vo, S.lufs(pre[:i]), S.lufs(na[i:15 * SR])), info)
print("from the drop on identical to the approved WAV: max difference", np.abs(na[i + int(.3 * SR):15 * SR] - app[a + int(.3 * SR):a + 15 * SR - i]).max())
