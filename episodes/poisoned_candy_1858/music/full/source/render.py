"""python3 render.py [v1 v2 v3] [--tmp DIR] [--stems] [--pack]

Plays a score to its end (14 bars after the drop, about 29 s), mixes it, lays the narrator on it and writes
  ../POISONED_CANDY_Vx_....wav     the first 15.000 s, a plain cut: nothing is faded, stopped or resolved
  ../music_only/   the same without the narrator          ../continuous/   the whole piece
  ../cues/         beat map (JSON + CSV)                  ../stems/        with --stems (FLAC, whole piece)
--tmp DIR writes drafts somewhere else; --pack writes ../samples (the recordings really played)."""
import csv, functools, importlib, json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from candy import *

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(HERE + "/..")
NAR = OUT + "/narration"
Z = 15 * SR
VERSIONS = dict(v1="v1_shop", v2="v2_waltz", v3="v3_sweet")
MUSIC, VOICE = -16.5, -14.2      # loudness of the music under the narrator, and of the narrator (one channel)
CARVE, CARVE_HALL, WIDE = (10., 14., 13.), (7., 9., 9.), 3.0


def voice(C, n, gap):
    v, _ = sf.read(f"{NAR}/narration_dry.wav")
    J = json.load(open(f"{NAR}/narration.json"))
    t0 = C.drop - gap - J["end"]
    i = int(t0 * SR)
    q = np.zeros(n)
    q[i:i + len(v)] = v[: n - i]
    q = q * db(VOICE - M.integrated_loudness(v))
    q = np.where(np.abs(q) > .5, np.sign(q) * (.5 + .24 * np.tanh((np.abs(q) - .5) / .24)), q)
    s = np.stack([q, q], 1)
    s = s + hall(s, .35, .010, 5, 250, 3600) * db(-22)
    s[int((C.drop + .10) * SR):] = 0.
    words = [(w, round(a + t0, 3), round(b + t0, 3)) for w, a, b in J["words"]]
    return s, t0 + J["start"], t0 + J["end"], words, J


def make_way(O, V, C):
    """the band steps back only where and when he speaks, in the three bands that carry his consonants;
    it opens to the sides while he stays in the middle"""
    v = V.mean(1)
    w = slice(int(.3 * SR), int((C.drop - .2) * SR))
    key = []
    for band in ((300, 900), (900, 2000), (2000, 4200)):
        e = env(bw(v, "band", band, 2, True), .008, .09)
        key.append((band, np.clip(e / (np.percentile(e[w], 55) + 1e-9), 0, 1)))
    full = env(v, .010, .16)
    full = np.clip(full / np.percentile(full[w], 60), 0, 1)
    P = {}
    for k, x in O.items():
        if not (k.startswith("i_") or k in ("hall", "echo", "room")):
            P[k] = x
            continue
        most = CARVE_HALL if k in ("hall", "echo", "room") else CARVE
        for (band, q), m in zip(key, most):
            p = bw(x, "band", band, 2, True)
            x = x - p * (1 - db(-m * q))[:, None]
        mid, sd = x.mean(1), (x[:, 0] - x[:, 1]) / 2
        mid = mid * db(-WIDE * full)
        sd = sd * db(.8 * WIDE * full)
        P[k] = np.stack([mid + sd, mid - sd], 1)
    return P


def breath(O, C, depth=.22, lead=.085):
    """the opening draws back for the last twelfth of a second, so the downbeat lands on clean air (not a pause)"""
    t = np.arange(C.n) / SR
    u = np.clip((t - (C.drop - lead)) / (lead - .012), 0, 1)
    g = 1 - (1 - depth) * u * u * (3 - 2 * u)
    g[t >= C.drop - .004] = 1.
    return {k: (v * g[:, None] if k.startswith("i_") or k in ("hall", "echo", "room") else v) for k, v in O.items()}


def codec_safe(x, ceiling=-1.2, kbps=128, passes=8):
    """phones and video sites play a compressed copy, and compression can push a transient past full scale: encode to
    AAC exactly what will be delivered, find where its true peak overshoots `ceiling` dBFS and turn down just those
    40 ms (needs ffmpeg). If a spot will not settle, the whole file is lowered by what is left."""
    def decoded_peak(sig):
        with tempfile.TemporaryDirectory() as q:
            sf.write(q + "/a.wav", sig, SR, subtype="PCM_24")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", q + "/a.wav", "-c:a", "aac", "-b:a", f"{kbps}k", q + "/a.m4a"], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", q + "/a.m4a", "-c:a", "pcm_f32le", q + "/b.wav"], check=True)
            z = np.abs(resample_poly(sf.read(q + "/b.wav")[0][: len(sig)], 4, 1, axis=0)).max(1)     # true peak
        return z[: len(sig) * 4].reshape(-1, 4).max(1)

    first = None
    for _ in range(passes):
        y = decoded_peak(x)
        first = 20 * np.log10(y.max() + 1e-12) if first is None else first
        over_ = np.where(y > db(ceiling))[0]
        if not len(over_):
            return x, first
        g = np.ones(len(x))
        half = int(.020 * SR)
        for group in np.split(over_, np.where(np.diff(over_) > half)[0] + 1):
            c = int(group[np.argmax(y[group])])
            cut = db(ceiling - .3 - 20 * np.log10(y[c]))
            a, b = max(c - half, 0), min(c + half, len(x))
            g[a:b] = np.minimum(g[a:b], 1 - (1 - cut) * np.hanning(2 * half)[a - (c - half): b - (c - half)] ** .5)
        x = x * g[:, None]
    for _ in range(4):
        left = 20 * np.log10(decoded_peak(x).max() + 1e-12) - ceiling
        if left <= 0:
            break
        x = x * db(-left - .2)
    return x, first


def stem_of(bus):
    if bus.startswith("i_"):
        return "08_opening_bed"
    if bus == "kick":
        return "01_kick"
    if bus == "bass":
        return "02_bass"
    if bus in ("clap", "hats", "ohat", "shaker", "wood", "tri", "tamb", "fill", "perc", "rim", "snap", "timp", "snare", "impact", "tick", "sw"):
        return "03_drums_percussion"
    if bus in ("organ", "violins", "violins2", "mbox_lead", "mbox_top", "pno_mel", "pizz_lead", "pluck", "pluck_q", "vln", "vln_low", "mbox", "lead", "lead_box", "lead_pz", "lead_low"):
        return "04_lead_melody"
    if bus in ("bells", "toll", "bell", "revbell"):
        return "07_bells"
    if bus == "choir":
        return "06_choir"
    if bus in ("hall", "room", "echo"):
        return "09_reverb_returns"
    return "05_harmony_and_answers"


def cue_files(out, name, m, B, a, z, words):
    C = m.C
    beats = [round(C.drop + (i - BEATS_BEFORE_DROP) * C.beat, 4) for i in range(int(round(C.end / C.beat)) + 1)]
    bars = [round(C.t(b, 0), 4) for b in range(-2, C.bars)]
    form = getattr(m, "FORM", [])
    sections = [dict(t=0., name="opening: narrator over the signature tune"), dict(t=round(C.drop, 4), name="drop")]
    for b in range(1, C.bars):
        if form and (b % 2 == 0):
            sections.append(dict(t=round(C.t(b, 0), 4), name=f"bars {b}-{b + 1} ({form[b]}{form[(b + 1) % len(form)]})"))
    ev = {k: sorted(v, key=lambda q: q if isinstance(q, float) else q[0]) for k, v in B.log.items()}
    J = dict(name=name, bpm=C.bpm, beat_s=round(C.beat, 6), bar_s=round(C.bar, 6), grid_per_bar=C.steps, swing=C.sw,
             drop_s=round(C.drop, 4), preview_s=15.0, continuous_s=round(C.end, 4), fps60_drop_frame=int(round(C.drop * 60)),
             narrator=[round(a, 3), round(z, 3)], words=words, beats=beats, downbeats=bars, sections=sections, events=ev)
    json.dump(J, open(f"{out}/cues/{name}_BEATMAP.json", "w"), separators=(",", ":"))
    rows = [(t, "beat", "") for t in beats] + [(t, "downbeat", "") for t in bars] + [(s["t"], "section", s["name"]) for s in sections]
    rows += [(a_, "word", w) for w, a_, b_ in words]
    for k, v in ev.items():
        rows += [(q, k, "") if isinstance(q, float) else (q[0], k, f"midi {q[1]} len {q[2]} vel {q[3]}") for q in v]
    with open(f"{out}/cues/{name}_BEATMAP.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "frame_60fps", "type", "value"])
        w.writerows((f"{t:.4f}", int(round(t * 60)), k, x) for t, k, x in sorted(rows, key=lambda r: r[0]))


def go(x, tmp=None, stems=False):
    m = importlib.import_module(VERSIONS[x])
    C = m.C
    S.reset()
    B = m.play()
    busy = slice(int(C.drop * SR), Z)
    O = desk(B, C, m.SPEC, m.KICKS, busy)
    V, a, z, words, J = voice(C, C.n, m.GAP)
    intro = slice(int(.05 * SR), int((C.drop - .02) * SR))
    g = getattr(m, "INTRO_TRIM", 1.)
    for i in range(3):                                  # the opening is levelled where it is heard: after desk, ducking and master
        G = {k: v * (g if k.startswith("i_") else 1.) for k, v in O.items()}
        P = breath(make_way(G, V, C), C)
        mus, info = master(sum(P.values()), C, m.LUFS, n=2 if i < 2 else 6)
        g *= db(getattr(m, "MUSIC", MUSIC) - M.integrated_loudness(mus[intro]))
    f = np.linspace(0, 1, 32)[:, None]
    mus[:32] *= f
    full = mus + V
    full = full * limiter_gain(full, ceiling_db=getattr(m, "CEILING", -2.0))[:, None]
    end = int(C.end * SR)
    out = tmp or OUT
    for d in ("music_only", "continuous", "cues"):
        os.makedirs(f"{out}/{d}", exist_ok=True)
    r = [np.random.default_rng(s).random(full.shape) for s in (7, 8)]
    dith = lambda y: np.clip(y + (r[0] - r[1]) / 2 ** 23, -1, 1)
    full = dith(full)
    full[:Z], before = codec_safe(full[:Z])              # the preview is checked exactly as it is delivered
    info["aac_peak_before_db"] = round(float(before), 2)
    sf.write(f"{out}/{m.NAME}.wav", full[:Z], SR, subtype="PCM_24")
    sf.write(f"{out}/music_only/{m.NAME}_MUSIC.wav", dith(mus)[:Z], SR, subtype="PCM_24")
    sf.write(f"{out}/continuous/{m.NAME}_CONTINUOUS.wav", full[:end], SR, subtype="PCM_24")
    cue_files(out, m.NAME, m, B, a, z, words)
    if stems:
        q = f"{out}/stems/{m.NAME}"
        os.makedirs(q, exist_ok=True)
        groups = {}
        for k, v in P.items():
            groups[stem_of(k)] = groups.get(stem_of(k), 0) + v[:end]
        groups["00_narrator"] = V[:end] * db(-info["gain_db"])
        for k, v in sorted(groups.items()):
            sf.write(f"{q}/{k}.flac", np.clip(v * db(info["gain_db"]), -1, 1), SR, subtype="PCM_24")
    if tmp:
        np.savez(f"{tmp}/{x}.npz", V=V[:Z].astype(np.float32), mus=mus[:Z].astype(np.float32), gain=db(info["gain_db"]),
                 **{"b_" + k: v[:Z].astype(np.float32) for k, v in P.items()})
    L = lambda y, s: M.integrated_loudness(y[s])
    print("%s drop %.3f s | narrator %.2f-%.2f | whole %.1f LUFS, music under him %.1f, drop %.1f | %s" % (
        m.NAME, C.drop, a, z, L(full, slice(0, Z)), L(mus, intro), L(mus, busy), info), flush=True)
    return S.USED, S.NEED


if __name__ == "__main__":
    a = sys.argv[1:]
    tmp = a[a.index("--tmp") + 1] if "--tmp" in a else None
    X = [q for q in a if q in VERSIONS] or list(VERSIONS)
    stems = "--stems" in a
    if len(X) == 1:
        R = [go(X[0], tmp, stems)]
    else:
        with ProcessPoolExecutor(3) as p:
            R = list(p.map(functools.partial(go, tmp=tmp, stems=stems), X))
    if "--pack" in a:                                  # keep the recordings that were really played: a rebuild then needs no library
        U = {}
        for used, need in R:
            for k, v in used.items():
                U.setdefault(k, set()).update(v)
            for k, v in need.items():
                S.NEED[k] = max(S.NEED.get(k, 0), v)
        S.pack(U)
