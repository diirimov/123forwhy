"""python3 render_full.py [--stems DIR] -> ../BURNING_MEN_V3_FULL_60S.wav + ../score_log.json   (VCSL_DIR, VSCO2_DIR as for the hooks)

The approved hook is rendered by its own code; the gain of every track, of the mix and of the master is read from that render and
frozen, then bars 9-33 are played into the same desk. So 0-14.5 s is the approved recording, not a re-interpretation of it.
The song is mastered as a circle: what rings after bar 33 rings into bar 1."""
import os, sys, json, time, pickle
import score_full as F                                                                                  # (puts the frozen engine on sys.path)
import numpy as np, soundfile as sf, pyloudnorm as pyln
from multiprocessing import get_context
import v3_kings_last_ball as V3, bm_kit
from dsp import SR, db, butter, compressor_gain, limiter_gain
from gw_mix import mix
from kz_song import Song
from render_bm import tone
OUT = os.path.normpath(os.path.join(F.HERE, "..")); N = 60 * SR; TAIL = int(3.0 * SR); REF = -20.0; CEIL = -1.2 - .15


def hook():
    """The approved build, stopped just before its track levelling: raw tracks, the gains it would have applied, its master gains."""
    cap = {}
    def pb(s, amount=.5): cap["bass_peak"] = np.max(np.abs(s.tracks["bass"])) + 1e-9; bm_kit.phone_bass(s, amount)
    def lv(s, ref=REF, crest=None): cap["raw"] = {k: x.copy() for k, x in s.tracks.items()}; M = pyln.Meter(SR); cap["g"] = {k: db(ref - M.integrated_loudness(x[:s.N])) for k, x in s.tracks.items()}; bm_kit.level(s, ref, crest)
    V3.phone_bass, V3.level = pb, lv; s = V3.build(); m, _ = mix(s, V3.MIX, V3.DELAY); n = s.N; M = pyln.Meter(SR)
    x = tone(butter(m, "high", 26, order=2)); g0 = db(-18. - M.integrated_loudness(x[:n])); x = x * g0; glue = compressor_gain(np.max(np.abs(x), axis=1), -12., 1.7, .02, .16, knee=8.); pre = 1.
    for _ in range(7): y = x * (glue * pre)[:, None]; lim = limiter_gain(y, ceiling_db=CEIL); out = y * lim[:, None]; used = pre; pre *= db(-12.5 - M.integrated_loudness(out[:n]))
    return s, cap, g0, used


def main(stems=None):
    t0 = time.time(); ctx = get_context("spawn")
    # BM_CACHE=dir keeps the rendered parts; BM_DO=0,2 re-plays only those (0: 9-16, 1: 21-27, 2: 17-20, 3: 28-33). Without it everything is rendered.
    C = os.environ.get("BM_CACHE"); do = os.environ.get("BM_DO"); do = list(range(4)) if do is None or not C else [int(x) for x in do.split(",") if x]
    with ctx.Pool(2) as p:
        job = p.map_async(F.chunk, do, 1); hp = f"{C}/hook.pkl"
        if C and os.path.exists(hp): kicks, notes, cues, tr, cap, g0, pre = pickle.load(open(hp, "rb"))
        else:
            hs, cap, g0, pre = hook(); kicks, notes, cues, tr = hs.kicks, hs.notes, hs.cues, list(hs.tracks)
            if C: pickle.dump((kicks, notes, cues, tr, cap, g0, pre), open(hp, "wb"), 4)
        new = dict(zip(do, job.get()))
    if C: [pickle.dump(v, open(f"{C}/part{k}.pkl", "wb"), 4) for k, v in new.items()]
    parts = [new[k] if k in new else pickle.load(open(f"{C}/part{k}.pkl", "rb")) for k in range(4)]
    s = Song("BURNING_MEN_V3_FULL_60S", "THE KING'S LAST BALL", F.BPM, 60.0, swing=.5); s.n = N + TAIL; n = s.n; ext = {}
    for i0, trk, lg in parts:
        for k, x in trk.items(): y = ext.setdefault(k, np.zeros((n, 2))); m = min(len(x), n - i0); y[i0:i0 + m] += x[:m]
    b = ext["bass"] / cap["bass_peak"] * 3.0; b = np.tanh(b + .35) - np.tanh(.35); ext["bassmid"] = butter(butter(b, "high", 190, order=4), "low", 850, order=2) * .5
    # rides per part, 60 ms ramps across the bar line
    M = pyln.Meter(SR); w = np.hanning(int(.06 * SR)); w /= w.sum(); edge = dict(A2=(8, 16), T=(16, 20), F=(20, 27), D=(27, 31), E=(31, 33))
    for k in ext:
        g = np.zeros(n)
        for z, (a, e) in edge.items():
            r = F.RIDE.get(z, {}).get(k)
            if r: g[int(F.T(a, 0) * SR):int(F.T(e, 0) * SR) if e < 33 else n] = r
        if g.any(): ext[k] = ext[k] * db(np.convolve(g, w, "same"))[:, None]
    for k in sorted(set(cap["raw"]) | set(ext)):
        x = np.zeros((n, 2)); g = cap["g"].get(k); h = cap["raw"].get(k)
        if h is not None: x[:len(h)] += h
        if k in ext: x += ext[k]
        if g is None: g = db(REF - M.integrated_loudness(x))
        x = x * g; c = F.CREST.get(k, 18. if k in bm_kit.PERC else 13.); s.tracks[k] = x * limiter_gain(x, REF + c, lookahead=.0015, release=.03, os=1)[:, None]
    s.kicks = sorted(set(round(t, 6) for t in kicks) | set(round(t, 6) for _, _, lg in parts for t in lg["kicks"]))
    order = tr + sorted(k for k in s.tracks if k not in tr); s.tracks = {k: s.tracks[k] for k in order}
    m, st = mix(s, F.MIX, V3.DELAY)
    fold = lambda x: (lambda y: (y.__setitem__(slice(0, TAIL), y[:TAIL] + x[N:N + TAIL]), y)[1])(x[:N].copy())
    m = fold(m); st = {k: fold(v) for k, v in st.items()}
    # master on the circle: 4 s of the end before, 1 s of the beginning after
    A, Z = 4 * SR, SR; c = np.concatenate([m[-A:], m, m[:Z]]); x = tone(butter(c, "high", 26, order=2)) * g0; glue = compressor_gain(np.max(np.abs(x), axis=1), -12., 1.7, .02, .16, knee=8.); y = x * (glue * pre)[:, None]; lim = limiter_gain(y, ceiling_db=CEIL); out = (y * lim[:, None])[A:A + N]
    r = np.random.default_rng(33); out24 = out + (r.random(out.shape) - r.random(out.shape)) / 2 ** 23
    sf.write(f"{OUT}/BURNING_MEN_V3_FULL_60S.wav", out24, SR, subtype="PCM_24")
    sl = slice(A, A + N); info = dict(lufs=round(M.integrated_loudness(out), 2), glue_gr_db=round(-20 * np.log10(glue[sl].min()), 2), limiter_gr_db=round(-20 * np.log10(lim[sl].min()), 2), limiter_gr_at=round(int(lim[sl].argmin()) / SR, 2), pre_db=round(20 * np.log10(pre), 2))
    notes0, notes = notes, {}
    for src in [notes0] + [lg["notes"] for _, _, lg in parts]:
        for k, v in src.items(): notes.setdefault(k, []).extend(dict(q, t=round(q["t"], 4)) for q in v if q["t"] < 60)
    cues = list(cues) + [q for _, _, lg in parts for q in lg["cues"]]
    json.dump(dict(kicks=[round(t, 4) for t in s.kicks], notes={k: sorted(v, key=lambda q: q["t"]) for k, v in notes.items()}, cues=sorted(cues, key=lambda q: q["t"]), master=info), open(f"{OUT}/score_log.json", "w"))
    if stems:
        os.makedirs(stems, exist_ok=True); [os.remove(f"{stems}/{f}") for f in os.listdir(stems) if f.endswith(".wav")]
        for k, v in dict(st, premaster=m).items(): sf.write(f"{stems}/{k}.wav", v, SR, subtype="FLOAT")
    print(json.dumps(info), f"{time.time() - t0:.0f} s")


if __name__ == "__main__": main(sys.argv[sys.argv.index("--stems") + 1] if "--stems" in sys.argv else None)
