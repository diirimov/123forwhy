"""python3 render_full.py : mix and master of the complete piece.
0.000-15.000 s are the APPROVED samples, bit for bit; the new part joins inside the same groove just after 15 s, where the approved
continuous render and this one play the same bar. Writes ../Y2K_FULL_SOUNDTRACK_V2.wav (narrator + music), ../music_only/, ../stems/, ../cues/"""
import csv, json, os, shutil
from y2k import *
import full
OUT = os.path.normpath(HERE + "/.."); EP = os.path.normpath(OUT + "/../..")
C = full.C
Z = 60 * SR


def desk2(S, spec):
    n = C.n
    body = slice(int(C.drop * SR), int((C.drop + 6 * C.bar) * SR))
    O, sends, dips = {}, dict(hall=[], echo=[]), {}
    for k, x in S.B.items():
        p = spec[k]
        if p.get("hp"): x = hp(x, p["hp"])
        if p.get("lp"): x = lp(x, p["lp"])
        for b in p.get("eq", ()): x = filt(x, *b)
        if p.get("wide"): x = side(x, p["wide"])
        seg = x[slice(0, int(C.drop * SR)) if k.startswith("i_") else body]
        if np.abs(seg).max() < 1e-7: seg = x          # a bus of the new part: levelled over its own playing time
        e = np.abs(seg).max(1)
        act = seg[env(seg, .002, .25) > .06 * e.max()]
        if len(act) < SR // 2: act = np.concatenate([act] * (SR // max(len(act), 1) + 1))
        x = x * db(p["l"] - M.integrated_loudness(act))
        for s in sends:
            if s in p: sends[s].append(x * db(p[s]))
        if p.get("dip"):
            if p["dip"] not in dips: dips[p["dip"]] = kickdip(n, S.KICKS, p["dip"])
            x = x * dips[p["dip"]]
        O[k] = x
    pump = kickdip(n, S.KICKS, .55, .02, .18)
    O["hall"] = hall(sum(sends["hall"]), 1.5) * pump
    e = sum(sends["echo"])
    O["echo"] = pingpong(hp(e, 500), C.beat * .75, .33, 4200., 500., C.beat * .75) * pump
    return O


def curve(pts, n):
    t = np.arange(n) / SR
    return db(np.interp(t, [a for a, _ in pts], [b for _, b in pts]))[:, None]


S = full.make()
O = desk2(S, full.SPEC)
n = C.n
t23 = C.t(23)
# the band leaves room for the people who count
room = np.ones(n)
t = np.arange(n) / SR
for _, c in full.COUNT:
    room *= 1 - .60 * np.clip((t - c + .05) / .05, 0, 1) * np.clip((c + .52 - t) / .16, 0, 1)
hold = 1 - np.clip((t - full.GAP[0]) / .014, 0, 1) * np.clip((full.GAP[1] - .003 - t) / .002 + 1, 0, 1)          # 0.2 s of nothing
form = curve([(0, 0), (17.7, 0), (17.8, -.2), (28.4, .1), (28.5, .3), (37.3, .3), (37.4, -.4), (43.5, .4), (44.4, .4), (44.45, -.3), (56.8, -.3), (56.95, .2), (60, .2)], n)[:, 0]
end = np.interp(t, [0, 59.35, 59.99, 70], [1, 1, 0, 0]) ** 1.5
P = {}
for k, x in O.items():
    g = hold * form * end
    if k in ('kick', 'bass'): g = g * db(np.interp(t, [17.7, 17.8, 56.8, 56.9], [0, .7, .7, 0]))          # the feet stay in front
    if k not in ("count", "kick"): g = g * room
    P[k] = x * g[:, None]
mus, info = master(sum(P.values()), C, target=-10.4)
mus = mus * (hold * (1 - 0) + 0)[:, None]
r = [np.random.default_rng(s).random((n, 2)) for s in (7, 8)]
mus = np.clip(mus + (r[0] - r[1]) / 2 ** 23, -1, 1)[:Z]
cont, _ = sf.read(f"{EP}/music/continuous/Y2K_V2_DANCE_BEFORE_THE_END_CONTINUOUS.wav")
appr, _ = sf.read(f"{EP}/music/music_only/Y2K_V2_DANCE_BEFORE_THE_END_MUSIC_ONLY.wav")
film, _ = sf.read(f"{EP}/film_opening/audio/FILM_MIX.wav")
w = slice(int(15.0 * SR), int(17.7 * SR))
print("same bar, approved vs new render: corr %.5f, level %+.2f dB" % (np.corrcoef(cont[w][:, 0], mus[w][:, 0])[0, 1], M.integrated_loudness(mus[w]) - M.integrated_loudness(cont[w])))
a, b = 15 * SR, int(15.4 * SR)
f = np.linspace(0, 1, b - a)[:, None]
mus[a:b] = cont[a:b] * (1 - f) + mus[a:b] * f
mus[:a] = appr
mix = mus.copy(); mix[:a] = film
os.makedirs(f"{OUT}/music_only", exist_ok=True)
sf.write(f"{OUT}/Y2K_FULL_SOUNDTRACK_V2.wav", mix, SR, subtype="PCM_24")
sf.write(f"{OUT}/music_only/Y2K_FULL_SOUNDTRACK_V2_MUSIC_ONLY.wav", mus, SR, subtype="PCM_24")
gain = db(info["gain_db"])
shutil.rmtree(f"{OUT}/stems", ignore_errors=True); os.makedirs(f"{OUT}/stems")
pk = min(1., .99 / max(np.abs(x * gain).max() for x in P.values()))
for k, x in P.items():
    if k.startswith("i_"): continue
    sf.write(f"{OUT}/stems/{k}.flac", (x * gain * pk)[:Z], SR, subtype="PCM_16")
S.LOG["count"] = [dict(t=round(c, 4), n=q) for q, c in full.COUNT]
bm = dict(name="Y2K_FULL_SOUNDTRACK_V2", bpm=135, beat_s=C.beat, bar_s=C.bar, drop_s=C.drop, midnight_s=t23, gap_s=full.GAP, length_s=60.0,
          bars=[round(C.t(b), 4) for b in range(-2, 32)], events=S.LOG, stem_gain_db=round(float(20 * np.log10(pk)), 2), master=info)
json.dump(bm, open(f"{OUT}/cues/Y2K_FULL_BEATMAP.json", "w"))
with open(f"{OUT}/cues/Y2K_FULL_BEATMAP.csv", "w") as fh:
    wr = csv.writer(fh); wr.writerow(["time_s", "event", "midi", "dur_s"])
    wr.writerows(sorted(((q["t"], k, q.get("midi", ""), q.get("dur", "")) for k, z in S.LOG.items() for q in z), key=lambda q: (q[0], q[1])))
lv = lambda y, a, b: M.integrated_loudness(y[int(a * SR):int(b * SR)])
print(info, "all %.1f LUFS" % M.integrated_loudness(mix), "peak %.2f" % (20 * np.log10(np.abs(mix).max())))
for nme, a, b in (("groove", 3.6, 15), ("error", 17.8, 28.4), ("bells", 28.5, 37.3), ("count", 37.4, 44.2), ("gap", 44.262, 44.436), ("midnight", 44.45, 56.8), ("27 years", 56.9, 60)):
    seg = mix[int(a * SR):int(b * SR)]
    print("%-9s %6.1f LUFS  low(40-120) %.1f dB" % (nme, lv(mix, a, b) if b - a > .5 else 20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9), 20 * np.log10(np.sqrt((bp(seg, 40, 120) ** 2).mean()) + 1e-9)))
