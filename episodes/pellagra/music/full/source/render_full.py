"""python3 render_full.py [--pack] : THE MISSISSIPPI FEVER, 62 s. Same desk, same master as the approved preview (its levels are measured on the preview's own bars, so nothing in it moves).
  ../PELLAGRA_MISSISSIPPI_FEVER_FULL.wav  the first 15 s are the approved WAV itself, sample by sample; ../*_MUSIC_ONLY.wav; ../stems/ (not committed); ../cues/*_BEATMAP.json"""
import sys, os, json, importlib, csv, shutil
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
from pellagra import *

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(HERE + "/.."); NAR = os.path.normpath(HERE + "/../../previews/narration"); PRE = os.path.normpath(HERE + "/../../previews/PELLAGRA_V3_MISSISSIPPI_FEVER")
MODS = dict(v1="v1_cornfields", v2="v2_devils_barn", v3="v3_fever")
Z = 15 * SR
CARVE, CARVE_CH, WIDE = (9., 13., 13.), (4., 6., 6.), 3.
MUSIC, VOICE, GAP = -16.8, -15.0, .030          # music under the narrator, the narrator (one channel), seconds between his last sound and the drop
GROUPS = dict(kick="01_kick", bass="02_bass", clap="03_claps", stomp="04_boots", answer_s="04_boots", impact="04_boots", box="05_drums", toms="05_drums", log="05_drums",
              wood="06_percussion", perc="06_percussion", shaker="06_percussion", tamb="06_percussion", hats="06_percussion", cym="06_percussion", banjo="07_banjo_lead", answer="09_answers", high="09_answers", low_a="09_answers",
              roll="08_banjo_roll", fiddle="10_fiddle", saw="10_fiddle", slide="11_slide_guitar", low_s="11_slide_guitar", harp="12_harmonica", shadow="12_harmonica", guitar="13_guitar", body="13_guitar", thumb="13_guitar", drone="14_drone", tail_drone="14_drone", hall="15_reverb", room="15_reverb", echo="15_reverb")


def voice(C, n, w):
    v, _ = sf.read(f"{NAR}/narration_{w}_dry.wav"); J = json.load(open(f"{NAR}/narration_{w}.json")); t0 = C.drop - GAP - J["end"]; i = int(round(t0 * SR)); q = np.zeros(n); q[i:i + len(v)] = v[: n - i]
    q = q * db(VOICE - M.integrated_loudness(v)); q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q); s = np.stack([q, q], 1)
    return s, s + hall(s, .35, .010, 5, 250, 3600) * db(-21), t0 + J["start"], t0 + J["end"], [(w, round(a + t0, 3), round(b + t0, 3)) for w, a, b in J["words"]]


def make_way(O, V, C):
    """the band steps back only where and when he sounds: three bands that carry his consonants; the women least, or their open vowel would close. The band opens to the sides, he stays in the middle"""
    v = V.mean(1); w = slice(int(.3 * SR), int((C.drop - .2) * SR)); key = []
    for b in ((300, 900), (900, 2000), (2000, 4000)):
        e = env(bw(v, "band", b, 2, True), .008, .09); key.append((b, np.clip(e / (np.percentile(e[w], 75) + 1e-9), 0, 1)))
    full = env(v, .010, .16); full = np.clip(full / np.percentile(full[w], 60), 0, 1); P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")): P[k] = x; continue
        most = CARVE_CH if k in ("i_voice", "hall") else CARVE
        for (b, q), m in zip(key, most): p = bw(x, "band", b, 1, True); x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2; mid = mid * db(-WIDE * full); sd = sd * db(.8 * WIDE * full); P[k] = np.stack([mid + sd, mid - sd], 1)
    return P



import fever_full as m


def make_way_(O, V, C): return make_way(O, V, C)


if __name__ == "__main__":
    C = m.C; B = m.make(); B["i_drone"] = degrit(B["i_drone"]); B["tail_drone"] = degrit(B["tail_drone"])
    N = int(round(m.END * SR)); busy = slice(int(C.drop * SR), Z); O = desk(B, C, m.SPEC, m.KICKS, busy)
    dry, V_, na, nz, words = voice(C, C.n, m.NAR); intro = slice(0, int((C.drop - .02) * SR)); g = 1.
    for i in range(3):
        up = 1 + 1.25 * np.clip((np.arange(C.n) / SR - (C.drop - .60)) / .45, 0, 1)[:, None]
        up = up * db(-5. * np.clip(1 - (np.arange(C.n) / SR - na - .16) / .20, 0, 1))[:, None]
        G = {k: x * (g * up if k.startswith("i_") else 1.) for k, x in O.items()}; P = make_way(G, dry, C)
        mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6); g *= db(MUSIC - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]; mus[:32] *= f; V_[:32] *= f; full = mus + V_; full = full * limiter_gain(full, ceiling_db=-2.3)[:, None]
    r = [np.random.default_rng(s).random((N, 2)) for s in (7, 8)]; dith = (r[0] - r[1]) / 2 ** 23; out = {}
    for tag, y in (("", full), ("_MUSIC_ONLY", mus)):
        y = np.clip(y[:N] + dith, -1, 1); a, _ = sf.read(PRE + tag + ".wav", always_2d=True); d = np.abs(a - y[:Z]); print("against the approved preview%s: largest difference %.1f dB, in the last 20 ms %.1f dB" % (tag, 20 * np.log10(d.max() + 1e-12), 20 * np.log10(d[-960:].max() + 1e-12)))
        q = int(.010 * SR); w = np.linspace(0, 1, q)[:, None]; y[:Z - q] = a[:Z - q]; y[Z - q:Z] = a[Z - q:] * (1 - w) + y[Z - q:Z] * w; y[-64:] *= np.linspace(1, 0, 64)[:, None]; out[tag] = y          # the approved samples; a cross-fade of 10 ms between two equal waves
        sf.write(f"{OUT}/{m.NAME}{tag}.wav", y, SR, subtype="PCM_24")
    full = out[""]
    os.makedirs(f"{OUT}/stems", exist_ok=True); os.makedirs(f"{OUT}/cues", exist_ok=True); gain = db(info["gain_db"]); S_ = {}
    for k, x in P.items(): key = GROUPS[k[2:] if k.startswith("i_") else k]; S_[key] = S_.get(key, 0) + x[:N] * gain
    S_["00_narrator"] = V_[:N]; pad = min(1., .99 / max(np.abs(x).max() for x in S_.values()))
    for k, x in sorted(S_.items()): sf.write(f"{OUT}/stems/{k}.flac", x * pad, SR, subtype="PCM_24")
    ev = {k: [dict(t=round(float(q[0]), 4), midi=int(q[1]), dur=round(float(q[2]), 4)) if isinstance(q, tuple) else round(float(q), 4) for q in sorted(z)] for k, z in m.LOG.items()}
    json.dump(dict(name=m.NAME, bpm=C.bpm, meter="4/4", swing=C.sw, beat_s=round(C.beat, 6), bar_s=round(4 * C.beat, 6), drop_s=round(C.drop, 4), duration_s=m.END, sample_rate=SR, narrator=dict(start=round(na, 3), end=round(nz, 3), words=words), bars=[round(C.t(b), 4) for b in range(-2, m.NB + 1)], kicks=[round(float(t), 4) for t in m.KICKS], events=ev, master=info), open(f"{OUT}/cues/{m.NAME}_BEATMAP.json", "w"))
    L = lambda a, b: M.integrated_loudness(full[int(a * SR):int(b * SR)])
    print(info); print("whole %.1f LUFS, peak %.2f dBFS" % (M.integrated_loudness(full), 20 * np.log10(np.abs(full).max())), " | ".join("bar %d %.1f" % (b, L(C.t(b), C.t(b + 1))) for b in range(m.NB)))
    if "--pack" in sys.argv: S.pack(S.USED)
