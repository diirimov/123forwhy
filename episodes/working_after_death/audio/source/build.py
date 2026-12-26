"""WORKING AFTER DEATH - 15 s audio demo.   python3 build.py   -> ../../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav, ../stems/*.flac, ../cues/*.json

The foundation is the supplied Egyptian adaptation (../input/Canary_Egypt_V2.mp3), decoded and never re-pitched or re-timed. Everything here is
an edit list, a tone setting or an added layer, so each decision can be changed on its own and the same script grows to the full song:
raise BARS (the edit list already runs to the end of the track) and the layers follow the bar grid.

  EDIT      which bars of the Egyptian track play, in order. The intro is one bar longer: bars 0, 1, then the track's OWN lead-in to its
            second drop (bar 28: A - Bb - C# - slide to D), then the first drop (bar 2, which opens on that same D).
  LAYERS    kick, sub, clap, riq, darbuka, sagat, frame drum, qanun. From the drop on; only the roll sits in front of it.
  VOICE     Kokoro bm_george, one take, "work" on the downbeat of bar 2.
Everything is seeded: two runs give the same file."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve, firwin
from scipy.ndimage import minimum_filter1d, uniform_filter1d
import egypt_inst as I
from dsp import filt

H = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(H, ".."); SR = 48000; BPM = 136.0; BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
BARS = int(os.environ.get('WAD_BARS', 11))   # bars rendered (11 = 19.4 s, 38 = the whole song); the demo is a plain cut of the first DEMO seconds
DEMO = 15.0
EDIT = [0, 1, 28] + list(range(2, 37))      # new bar -> bar of the Egyptian track
DROP = 3                                    # new bar on which the drop falls (5.294 s)
VOICE_AT = 0.125                            # s, start of the narrator's file; "work" then opens on 3.53 s
CFG = dict(                                 # dB unless noted. Zero every line in this block and only the edited original is left
    base_low=1.5, base_mud=-1.2, base_high=3.0, base_drums=2.0,
    kick=-11.0, kick_24=-4.0, sub=-15.0, clap=-9.0, riq=-13.0, darb=-9.0, sagat=-17.0, frame=-9.0, roll=-6.5, qanun=-21.0, qanun_top=-24.0,
    duck_all=-5.0, duck_speech=-6.0, hole=-14.0, voice_lufs=-14.3, target=-12.2, ceiling=-1.5)
CFG.update(json.loads(os.environ.get("WAD_CFG", "{}")))
db = lambda x: 10 ** (np.asarray(x, float) / 20); M = pyln.Meter(SR); N = int(round(BARS * BAR * SR)); rng = np.random.default_rng(1365)
at = lambda bar, step=0.0: (bar * 16 + step) * S16


def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x, axis=0)
def lowpass(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def highpass(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)


def put(bus, x, t, g=1.0, pan=0.0):
    if x.ndim == 1: th = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * 1.4142
    i = int(round(t * SR)); j = min(len(bus), i + len(x))
    if 0 <= i < len(bus): bus[i:j] += x[: j - i] * g


# ------------------------------------------------------------------------------------------------ the Egyptian track, edited
def decode():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{A}/input/Canary_Egypt_V2.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], stdout=subprocess.PIPE, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


JOIN = {2: (-.260, .060), 3: (-.016, .010)}  # crossfade in s before the bar line and its length: before the pick-up of bar 28 / right in front of the drop


def edit(x):
    """lay the bars of EDIT one after another; neighbours that were neighbours stay one piece, only real joins are crossfaded"""
    out = np.zeros((N + SR, 2)); k = 0
    while k < BARS:
        e = k + 1
        while e < len(EDIT) and EDIT[e] == EDIT[e - 1] + 1: e += 1
        pre, fl = JOIN.get(k, (0, 0)); post, fr = JOIN.get(e, (0, 0)) if e < BARS else (0, 0); d = (k - EDIT[k]) * BAR
        a, b = k * BAR + pre, min(e * BAR + post + fr, (N + SR // 2) / SR); i, j = int(round(a * SR)), int(round(b * SR)); o = int(round(d * SR)); seg = x[max(0, i - o): max(0, j - o)].copy(); j = i + len(seg)
        if fl: n = int(fl * SR); seg[:n] *= np.sin(np.linspace(0, np.pi / 2, n))[:, None]
        if fr: n = int(fr * SR); seg[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None]
        out[i:j] += seg; k = e
    return out[:N]


def base():
    y = edit(decode()); dr = edit(sf.read(f"{A}/stems/_separated_egypt_drums.flac")[0])          # the separated drums are only ever ADDED to the full track: no hole, no artefact in the open
    y = y + dr * (db(CFG["base_drums"]) - 1)
    for c in (0, 1):
        y[:, c] = filt(y[:, c], "lowshelf", 95, .7, CFG["base_low"]); y[:, c] = filt(y[:, c], "peak", 270, .8, CFG["base_mud"]); y[:, c] = filt(y[:, c], "highshelf", 5200, .7, CFG["base_high"])
    g = np.ones(N); a, b = int(at(DROP, -1) * SR), int((at(DROP) - .008) * SR); f = int(.012 * SR)     # the last sixteenth before the drop holds its breath
    g[a:b] = db(CFG["hole"]); g = np.minimum(g, 1); g = uniform_filter1d(g, f); g[b:] = 1; g[b - f // 2:b] = np.linspace(g[b - f // 2], 1, f // 2)
    return y * g[:, None]


# ------------------------------------------------------------------------------------------------ layers
def smp(name, cut=None, hp_=None, lp_=None):
    x, sr = sf.read(f"{A}/samples/{name}.wav", always_2d=True); x = x.mean(1); on = int(np.argmax(np.abs(x) > .1 * np.abs(x).max())); x = x[max(0, on - int(.001 * sr)):]
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    if hp_: x = highpass(x, hp_)
    if lp_: x = lowpass(x, lp_)
    if cut: x = x[: int(cut * SR)]; n = int(min(.03, cut / 3) * SR); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return x / np.abs(x).max()


D, G, AA = 38, 31, 33; CS, EB, BB = 37, 39, 34                             # D2 G1 A1, C#2 Eb2 Bb1
# the original's bass, thinned: it answers the kick on the last two sixteenths of the beat and leans into the next chord (C#, Eb and A are the original's own pick-ups)
SUB = [[(2, 2, D), (6, 2, D), (10, 2, D), (14, 1, D), (15, 1, CS)], [(2, 2, D), (6, 2, D), (10, 2, D), (14, 1, D), (15, 1, EB)],
       [(2, 2, G), (6, 2, G), (10, 2, G), (14, 1, G), (15, 1, BB)], [(2, 2, AA), (6, 2, AA), (10, 2, D), (14, 1, AA), (15, 1, CS)]]
# the signature tune (step, length, pitch), the same notes in both supplied files
TUNE = [[(0, 2, 74), (2, 2, 69), (4, 2, 74), (6, 2, 69), (8, 3, 70), (11, 1, 69), (12, 2, 67), (14, 2, 65)], [(0, 4, 69), (4, 2, 67), (6, 2, 63), (8, 6, 62)],
        [(0, 2, 65), (2, 2, 62), (4, 2, 65), (6, 2, 62), (8, 3, 67), (11, 1, 65), (12, 2, 63), (14, 2, 62)], [(0, 2, 61), (2, 2, 64), (4, 2, 67), (6, 2, 63), (8, 6, 62)]]


def full(k): return k >= DROP and EDIT[k] not in (18, 27, 28, 35, 36)       # bars in which the Egyptian track itself has its groove


def layers(b):
    B = {n: np.zeros((N, 2)) for n in ("kick", "sub", "clap", "riq", "darbuka", "sagat", "frame", "qanun")}; hum = lambda s=.0025: float(rng.normal(0, s)); live = [k for k in range(DROP, BARS) if full(k)]
    kk = I.kick(1.0, tail_hz=49.0, length=.36, punch=.8, seed=3); kk /= np.abs(kk).max(); kl = lowpass(kk, 2600)
    clap = [smp("Clap_rr1", .22, 500, 9000), smp("Clap_rr5", .22, 500, 9000)]; riq = [smp("Tamb2_Hit_v2_rr2_Mid", .16, 2500, 11000), smp("Tamb1_Hit_v2_rr1_Mid", .20, 2500, 11000)]
    tek = [smp("Darbuka_2_hit_vl2_rr1", .20, 300, 9500), smp("Darbuka_2_hit_vl2_rr2", .20, 300, 9500)]; ka = [smp("Darbuka_3_hit_vl2_rr1", .16, 300, 9500), smp("Darbuka_3_hit_vl2_rr2", .16, 300, 9500)]; doum = smp("Darbuka_1_hit_vl2_rr1", .4, 60, 6000)
    sag = smp("Fing_Cymb", 1.3, 1800, 11000); fr = smp("HDrumL_Hit_v3_rr2_Sum", 1.2, 40, 5000); q = []; sub = np.zeros(N)
    for k in live:
        ph = (EDIT[k] - 2) % 4; last = ph == 3
        for s in (0, 4, 8, 12): put(B["kick"], kk if s in (0, 8) else kl, at(k, s), db(CFG["kick"]) * (1 if s in (0, 8) else db(CFG["kick_24"])))
        for s, L, m in SUB[ph]:
            n = int((L * S16 - .008) * SR); t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12); y = np.sin(2 * np.pi * f * t) + .34 * np.sin(4 * np.pi * f * t + .4) * np.exp(-t / .14) + .20 * np.sin(6 * np.pi * f * t) * np.exp(-t / .07)
            e = np.minimum(t / .006, 1) * (.55 + .45 * np.exp(-t / .10)); r = int(.018 * SR); e[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2; i = int(at(k, s) * SR); j = min(N, i + n); sub[i:j] += (np.tanh(1.3 * y) / 1.3 * e)[: j - i]
        for z, s in enumerate((4, 12)): put(B["clap"], clap[z], at(k, s) - .012, db(CFG["clap"]) * (1, .85)[z], (-.12, .12)[z])
        for s in range(16):
            v = (.16, .12, 1., .22)[s % 4] * float(rng.uniform(.88, 1.08)); put(B["riq"], riq[s % 2 if s % 4 != 2 else 0], at(k, s) + hum(), db(CFG["riq"]) * v, .28)
        for s, v, d in ((3, .45, ka), (5, .35, ka), (7, .60, tek), (10, .50, ka), (11, .70, tek), (13, .35, ka), (15, .60, tek)): put(B["darbuka"], d[(k + s) % 2], at(k, s) + hum(), db(CFG["darb"]) * v * float(rng.uniform(.9, 1.08)), -.30)
        if last:                                                         # every fourth bar the hands run into the next line
            for z, s in enumerate((12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5)): put(B["darbuka"], (tek + ka)[z % 4], at(k, s) + hum(.0015), db(CFG["darb"]) * (.45 + .09 * z), -.30 + .07 * z)
        if ph in (0, 2): put(B["sagat"], sag, at(k), db(CFG["sagat"]) * (1.25 if k == DROP else 1), .4)
        put(B["sagat"], sag[: int(.35 * SR)] * np.linspace(1, 0, int(.35 * SR)), at(k, 14) + hum(), db(CFG["sagat"]) * .5, .4)
        if ph == 0: put(B["frame"], fr, at(k), db(CFG["frame"]) * (1 if k == DROP else .6))
        for s, L, m in TUNE[ph]:
            q.append((k, dict(t=at(k, s) + abs(hum(.002)), dur=L * S16 * .92, m=m, v=.8 if s % 4 == 0 else .66, oct=False)))
    # sub fills the holes the doum leaves: it ducks under the Egyptian track's own low drum and under the kick
    low = np.abs(sosfiltfilt(butter(2, [35, 105], "band", fs=SR, output="sos"), (b + B["kick"]).mean(1))); env = uniform_filter1d(low, int(.020 * SR)); env = env / np.percentile(env[int(at(DROP) * SR):], 97); sub *= np.clip(1 - 1.05 * env, .12, 1); B["sub"][:] = lowpass(sub, 420)[:, None] * db(CFG["sub"]) * 1.6
    # the qanun picks the tune with it, an octave higher from the second pass on
    n1 = [n for _, n in q]; y = I.qanun(n1, N / SR, seed=5, bright=1.1, ring=.7); y /= np.percentile(np.abs(y[np.abs(y) > 1e-4]), 99); put(B["qanun"], y, 0, db(CFG["qanun"]) * 2, -.18)
    n2 = [{**n, "m": n["m"] + 12, "v": n["v"] * .8} for k, n in q if k >= DROP + 4]
    if n2: y = I.qanun(n2, N / SR, seed=6, bright=1.0, ring=.7); y /= np.percentile(np.abs(y[np.abs(y) > 1e-4]), 99); put(B["qanun"], y, 0, db(CFG["qanun_top"]) * 2, .30)
    # into the drop: hands on the darbuka, louder and denser, then one sixteenth of nothing
    for z, s in enumerate((8, 10, 11, 12, 12.5, 13, 13.5, 14, 14.25, 14.5, 14.75)): put(B["darbuka"], doum if s in (8,) else (tek + ka)[z % 4], at(DROP - 1, s) + hum(.0015), db(CFG["roll"]) * (.22 + .78 * ((s - 8) / 6.75) ** 1.6), -.25 + .05 * z)
    room = lambda x, g: x + np.stack([fftconvolve(x.mean(1), IR[:, c])[:N] for c in (0, 1)], 1) * db(g)
    for n, g in (("clap", -15), ("riq", -20), ("darbuka", -15), ("sagat", -14), ("frame", -16), ("qanun", -12)): B[n] = room(B[n], g)
    return B


def impulse(seed, t60, lo, hi):
    r = np.random.default_rng(seed); k = np.arange(int(t60 * SR)) / SR; ir = np.stack([bp(r.standard_normal(len(k)) * np.exp(-6.9 * k / t60), lo, hi) for _ in (0, 1)], 1); return np.concatenate([np.zeros((int(.011 * SR), 2)), ir / np.sqrt((ir ** 2).sum(0))])


IR = impulse(41, .9, 250, 6500); TOMB = impulse(42, 1.5, 180, 3200)


# ------------------------------------------------------------------------------------------------ narrator
WORDS = [(0, 0), (.66, 0), (.72, 1.5), (1.30, 1.5), (1.50, 0), (3.02, 0), (3.06, -2.), (3.18, -2.), (3.24, .5), (3.34, 3.), (3.90, 3.5)]      # (s in the take, dB): 'Egypt' a little up, 'out' down, the punchline 'work' up


def voice():
    a, sr = sf.read(f"{A}/narration/narrator_take_24k.wav"); y = resample_poly(a, 2, 1); y = highpass(y, 75); y = filt(filt(filt(y, "peak", 135, .8, 2.0), "peak", 380, 1., -2.), "peak", 3000, .9, 3.0)
    env = np.sqrt(np.convolve(y ** 2, np.ones(960) / 960, "same")) + 1e-6; ref = np.percentile(env[env > .01], 60); y *= np.clip((ref / env) ** .50, .5, 2.0)
    y *= db(np.interp(np.arange(len(y)) / SR, *zip(*WORDS)))
    n = int(.006 * SR); y[:n] *= np.linspace(0, 1, n); y[-4 * n:] *= np.linspace(1, 0, 4 * n); v = np.zeros(N); i = int(VOICE_AT * SR); v[i:i + len(y)] = y; on = np.where(np.abs(v) > .02 * np.abs(v).max())[0]; end = on[-1] / SR
    st = np.stack([v, v], 1); st *= db(CFG["voice_lufs"] - M.integrated_loudness(st[: int(end * SR)])); pk = np.abs(st[:, 0]); st *= uniform_filter1d(minimum_filter1d(np.minimum(1, .62 / np.maximum(pk, 1e-9)), 481), 241)[:, None]
    wet = np.stack([fftconvolve(st[:, 0], TOMB[:, c])[:N] for c in (0, 1)], 1) * db(-19)                    # a little stone around him, gone before the drop
    wet *= np.clip((at(DROP) - .05 - np.arange(N) / SR) / .25, 0, 1)[:, None]; return st + wet, on[0] / SR, end


def step_back(b, t0, end):
    t = np.arange(N) / SR; d = np.interp(t, [0, max(.02, t0 - .02), t0 + .10, end - .03, end + .24], [.35, .35, 1, 1, 0]); d = d * d * (3 - 2 * d); h = firwin(2401, [300, 4500], pass_zero=False, fs=SR)
    band = np.stack([fftconvolve(np.pad(b[:, c], 1200), h, "valid") for c in (0, 1)], 1); return band * db((CFG["duck_all"] + CFG["duck_speech"]) * d)[:, None] + (b - band) * db(CFG["duck_all"] * d)[:, None]


# ------------------------------------------------------------------------------------------------ master
def limiter(y, ceil):
    up = np.abs(resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[: len(y)]; need = np.minimum(1, db(ceil) / np.maximum(up, 1e-9)); w = int(.004 * SR) | 1; g = uniform_filter1d(minimum_filter1d(need, w), w); r = np.ones(len(g)); s = 1.0; k = np.exp(-1 / (.07 * SR))
    for i in range(len(g)): s = min(g[i], 1 - (1 - s) * k); r[i] = s
    return y * uniform_filter1d(r, 97)[:, None], r


def main():
    b = base(); L = layers(b); v, t0, end = voice(); bus = {"egyptian_track": step_back(b, t0, end), **L, "narrator": v}
    mix = sum(bus.values()); g = 0.; n = int(DEMO * SR)
    for _ in range(4): y, gr = limiter(mix * db(g), CFG["ceiling"]); g += CFG["target"] - M.integrated_loudness(y[:n])
    y, gr = limiter(mix * db(g), CFG["ceiling"]); out = os.environ.get("WAD_OUT", f"{A}/../WORKING_AFTER_DEATH_15S_AUDIO_DEMO.wav"); dith = np.random.default_rng(7).uniform(-.5, .5, (2, N, 2)).sum(0) / 2 ** 23
    sf.write(out, (y + dith)[:n], SR, subtype="PCM_24"); m, _ = limiter((mix - v) * db(g), CFG["ceiling"])
    if "--fast" not in sys.argv:
        for k, x in bus.items(): sf.write(f"{A}/stems/{k}.flac", np.clip(x * db(g), -1, 1), SR, subtype="PCM_24")
        sf.write(f"{A}/stems/_continuous_19s_with_narrator.flac", y, SR, subtype="PCM_24")
        json.dump(dict(bpm=BPM, bar_s=BAR, drop_s=at(DROP), edit=[dict(bar=k, start=round(at(k), 4), egypt_bar=EDIT[k]) for k in range(BARS)], narrator=dict(text="In ancient Egypt, even death couldn't get you out of work.", voice="Kokoro bm_george 1.02", start=round(t0, 3), end=round(end, 3)), settings=CFG, master_gain_db=round(float(g), 2)), open(f"{A}/cues/WORKING_AFTER_DEATH_CUES.json", "w"), indent=1)
    print("voice %.3f-%.3f s, drop %.3f s, gain %+.2f dB, most limiting %.1f dB, 99%% of the time under %.1f dB, %.2f LUFS" % (t0, end, at(DROP), g, -20 * np.log10(gr[:n].min()), -20 * np.log10(np.percentile(gr[:n], 1)), M.integrated_loudness(y[:n])))


if __name__ == "__main__": main()
