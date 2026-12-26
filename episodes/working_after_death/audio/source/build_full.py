"""WORKING AFTER DEATH - the whole song.   python3 build_full.py   -> ../../WORKING_AFTER_DEATH_FULL_SONG.wav, ../stems_full/*.flac, ../cues/WORKING_AFTER_DEATH_FULL_CUES.json

Nothing of the approved demo is made again: 0.000-15.000 s ARE its samples. Up to bar 10 (17.3 s) the song is the same continuous take the demo was cut from (../stems/_continuous_19s_with_narrator.flac);
there it goes over, inside one bar of the same music, to this file's render. The Egyptian track runs on uncut to its own last note, 38 bars = 67.059 s. No tempo, pitch or form is touched.
The added layers follow the song's real form (read from both supplied files): main tune, break (bar 19), second theme on D A G A (bars 20-27), two bars of break (28, 29), climax (30-35), last hits (36), tail (37)."""
import os; os.environ["WAD_BARS"] = "38"
import json, numpy as np, soundfile as sf
import build as B
from build import *
LIVE = [k for k in range(DROP, 38) if EDIT[k] not in (18, 27, 28, 35, 36)]; BREAK = {19: 1, 28: 0, 29: 1, 36: 0}                     # new bars of the breaks; 1: hands roll into the next bar
PH = {}; [PH.__setitem__(s, (s - 2) % 4) for s in range(2, 18)]; PH.update({9: "climb", 17: "climb", 29: 0, 30: 1, 31: 2, 32: 3, 33: 0, 34: "climb"}); PH.update({19: "D", 20: "A", 21: "G", 22: "A", 23: "D", 24: "A", 25: "G", 26: "Aup"})
line = lambda m, last: [(2, 2, m), (6, 2, m), (10, 2, m), (14, 1, m), (15, 1, last)]; SUBS = {0: SUB[0], 1: SUB[1], 2: SUB[2], 3: SUB[3], "climb": SUB[3], "D": line(D, CS), "A": line(AA, 32), "G": line(G, 32), "Aup": line(AA, CS)}
TUNES = {0: TUNE[0], 1: TUNE[1], 2: TUNE[2], 3: TUNE[3], "climb": [(0, 3, 69), (3, 3, 70), (6, 4, 73), (11, 5, 74)]}                 # the second theme is left to the Egyptian track alone


def layers_full(b):
    rng = np.random.default_rng(1365); L = {n: np.zeros((N, 2)) for n in ("kick", "sub", "clap", "riq", "darbuka", "sagat", "frame", "qanun")}; hum = lambda s=.0025: float(rng.normal(0, s)); sub = np.zeros(N); q = []
    kk = I.kick(1.0, tail_hz=49.0, length=.36, punch=.8, seed=3); kk /= np.abs(kk).max(); kl = lowpass(kk, 2600); clap = [smp("Clap_rr1", .22, 500, 9000), smp("Clap_rr5", .22, 500, 9000)]; riq = [smp("Tamb2_Hit_v2_rr2_Mid", .16, 2500, 11000), smp("Tamb1_Hit_v2_rr1_Mid", .20, 2500, 11000)]
    tek = [smp("Darbuka_2_hit_vl2_rr1", .20, 300, 9500), smp("Darbuka_2_hit_vl2_rr2", .20, 300, 9500)]; ka = [smp("Darbuka_3_hit_vl2_rr1", .16, 300, 9500), smp("Darbuka_3_hit_vl2_rr2", .16, 300, 9500)]; doum = smp("Darbuka_1_hit_vl2_rr1", .4, 60, 6000); sag = smp("Fing_Cymb", 1.3, 1800, 11000); fr = smp("HDrumL_Hit_v3_rr2_Sum", 1.2, 40, 5000)
    for k in LIVE:
        s0 = EDIT[k]; ph = PH[s0]; theme2 = isinstance(ph, str) and ph != "climb"; last = ph in (3, "climb", "Aup"); first = ph == 0 or s0 in (19, 23)
        for s in (0, 4, 8, 12): put(L["kick"], kk if s in (0, 8) else kl, at(k, s), db(CFG["kick"]) * (1 if s in (0, 8) else db(CFG["kick_24"])))
        for s, ln, m in SUBS[ph]:
            n = int((ln * S16 - .008) * SR); t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12); y = np.sin(2 * np.pi * f * t) + .34 * np.sin(4 * np.pi * f * t + .4) * np.exp(-t / .14) + .20 * np.sin(6 * np.pi * f * t) * np.exp(-t / .07); e = np.minimum(t / .006, 1) * (.55 + .45 * np.exp(-t / .10)); r = int(.018 * SR); e[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2; i = int(at(k, s) * SR); j = min(N, i + n); sub[i:j] += (np.tanh(1.3 * y) / 1.3 * e)[: j - i]
        for z, s in enumerate((4, 12)): put(L["clap"], clap[z], at(k, s) - .012, db(CFG["clap"]) * (1, .85)[z], (-.12, .12)[z])
        for s in range(16): v = (.16, .12, 1., .22)[s % 4] * float(rng.uniform(.88, 1.08)); put(L["riq"], riq[s % 2 if s % 4 != 2 else 0], at(k, s) + hum(), db(CFG["riq"]) * v, .28)
        for s, v, d in ((3, .45, ka), (5, .35, ka), (7, .60, tek), (10, .50, ka), (11, .70, tek), (13, .35, ka), (15, .60, tek)): put(L["darbuka"], d[(k + s) % 2], at(k, s) + hum(), db(CFG["darb"]) * v * (1.12 if theme2 else 1) * float(rng.uniform(.9, 1.08)), -.30)
        if last:
            for z, s in enumerate((12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5)): put(L["darbuka"], (tek + ka)[z % 4], at(k, s) + hum(.0015), db(CFG["darb"]) * (.45 + .09 * z), -.30 + .07 * z)
        if ph in (0, 2) or first: put(L["sagat"], sag, at(k), db(CFG["sagat"]) * (1.25 if k in (DROP, 20, 30) else 1), .4)
        put(L["sagat"], sag[: int(.35 * SR)] * np.linspace(1, 0, int(.35 * SR)), at(k, 14) + hum(), db(CFG["sagat"]) * .5, .4)
        if first: put(L["frame"], fr, at(k), db(CFG["frame"]) * (1 if k in (DROP, 20, 30) else .6))
        for s, ln, m in TUNES.get(ph, []): q.append((k, dict(t=at(k, s) + abs(hum(.002)), dur=ln * S16 * .92, m=m, v=.8 if s % 4 == 0 else .66, oct=False)))
    hits = lambda k, s: (put(L["kick"], kk, at(k, s), db(CFG["kick"])), put(L["frame"], fr, at(k, s), db(CFG["frame"]) * .8), put(L["sagat"], sag, at(k, s), db(CFG["sagat"]), .4))
    for k, roll in BREAK.items():
        hits(k, 0)
        if roll:
            for z, s in enumerate((8, 10, 11, 12, 12.5, 13, 13.5, 14, 14.25, 14.5, 14.75)): put(L["darbuka"], doum if s == 8 else (tek + ka)[z % 4], at(k, s) + hum(.0015), db(CFG["roll"]) * .85 * (.22 + .78 * ((s - 8) / 6.75) ** 1.6), -.25 + .05 * z)
    put(L["sagat"], sag, at(37, 8), db(CFG["sagat"]) * 1.1, .3)                                                                       # one last ting on the track's own last note
    low = np.abs(sosfiltfilt(butter(2, [35, 105], "band", fs=SR, output="sos"), (b + L["kick"]).mean(1))); env = uniform_filter1d(low, int(.020 * SR)); i0, i1 = int(at(DROP) * SR), int(at(11) * SR); env = env / np.percentile(env[i0:i1], 97); sub *= np.clip(1 - 1.05 * env, .12, 1); L["sub"][:] = lowpass(sub, 420)[:, None] * db(CFG["sub"]) * 1.6
    def qan(notes, seed, br, lv, pan): y = I.qanun(notes, N / SR, seed=seed, bright=br, ring=.7); z = y[: i1]; y /= np.percentile(np.abs(z[np.abs(z) > 1e-4]), 99); put(L["qanun"], y, 0, db(lv) * 2, pan)
    qan([n for _, n in q], 5, 1.1, CFG["qanun"], -.18); qan([{**n, "m": n["m"] + 12, "v": n["v"] * .8} for k, n in q if k >= DROP + 4], 6, 1.0, CFG["qanun_top"], .30)
    room = lambda x, g: x + np.stack([fftconvolve(x.mean(1), B.IR[:, c])[:N] for c in (0, 1)], 1) * db(g)
    for n, g in (("clap", -15), ("riq", -20), ("darbuka", -15), ("sagat", -14), ("frame", -16), ("qanun", -12)): L[n] = room(L[n], g)
    return L


def main():
    b = base(); L = layers_full(b); gain = json.load(open(f"{A}/cues/WORKING_AFTER_DEATH_CUES.json"))["master_gain_db"]; mix = (b + sum(L.values())) * db(gain); y, gr = limiter(mix, CFG["ceiling"])
    demo, _ = sf.read(f"{A}/../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav"); cont, _ = sf.read(f"{A}/stems/_continuous_19s_with_narrator.flac"); x0, x1 = int(17.20 * SR), int(17.55 * SR); f = np.linspace(0, 1, x1 - x0)[:, None]; same = np.corrcoef(cont[x0:x1].mean(1), y[x0:x1].mean(1))[0, 1]
    out = y.copy(); out[:x0] = cont[:x0]; out[x0:x1] = cont[x0:x1] * (1 - f) + y[x0:x1] * f; out[: len(demo)] = demo; total = 4024 * SR // 60; out = np.concatenate([out, np.zeros((max(0, total - len(out)), 2))])[:total]
    sf.write(f"{A}/../WORKING_AFTER_DEATH_FULL_SONG.wav", out, SR, subtype="PCM_24"); chk, _ = sf.read(f"{A}/../WORKING_AFTER_DEATH_FULL_SONG.wav"); os.makedirs(f"{A}/stems_full", exist_ok=True)
    for k, x in {"egyptian_track": b, **L}.items(): sf.write(f"{A}/stems_full/{k}.flac", np.clip(x * db(gain), -1, 1), SR, subtype="PCM_16")
    json.dump(dict(bpm=BPM, bar_s=BAR, drop_s=at(DROP), length_s=total / SR, bars=[dict(bar=k, start=round(at(k), 4), egypt_bar=EDIT[k], layer=str(PH.get(EDIT[k], "break")) if k >= DROP else "intro") for k in range(38)]), open(f"{A}/cues/WORKING_AFTER_DEATH_FULL_CUES.json", "w"), indent=1)
    print("%.4f s; approved demo inside, largest difference %.1e; the two takes at the seam (17.2-17.55 s) correlate %.4f; %.2f LUFS; most limiting %.1f dB" % (len(chk) / SR, np.abs(chk[: len(demo)] - demo).max(), same, M.integrated_loudness(chk), -20 * np.log10(gr.min())))


if __name__ == "__main__": main()
