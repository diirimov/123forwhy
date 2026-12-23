"""THE DEADLY BLUE GLOW: sample layer (from THE WEREWOLF MEDICINE's wm_samp.py, with this episode's own banks: fretted electric basses, Rhodes, funk guitar,
alto sax, horns, strings, a live kit). Licences: ../../samples/README.md. Pitched zones: onset trimmed to the strike, loudness levelled, pitch
MEASURED and retuned (labels in these libraries are often an octave or some cents off). Drums: the velocity picks a
real softer or harder stroke, and neighbouring hits never repeat a take, so a pattern sounds played, not triggered."""
import os, re, glob, functools, zlib
import numpy as np, soundfile as sf
from numba import njit
from scipy.signal import butter as _b, sosfilt, resample_poly
from dsp import SR

HOME = os.environ.get("HMS_CACHE", os.path.expanduser("~/.cache/hms"))
LIB = os.environ.get("LIB_DIR", f"{HOME}/lib"); VC = f"{LIB}/VCSL"; VS = f"{LIB}/VSCO-2-CE"; BB = f"{LIB}/karoryfer.black-and-blue-basses/Samples"; GG = f"{LIB}/karoryfer.black-and-green-guitars/Samples"; SX = f"{LIB}/karoryfer.weresax/Samples/alto"; RH = f"{LIB}/jlearman.jRhodes3d/jRhodes3d-mono"; BR = f"{LIB}/karoryfer.big-rusty-drums/Samples"; WP = f"{LIB}/world-percussion/samples"; BP = f"{LIB}/body_percussion/Samples/body"; SW = f"{LIB}/karoryfer.swirly-drums/Samples"
IDS = f"{VC}/Idiophones/Struck Idiophones"; IDP = f"{VC}/Idiophones/Plucked Idiophones"; MEM = f"{VC}/Membranophones/Struck Membranophones"
SMP = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../samples"))
PC = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
USED = set()                                                        # every file actually read (written to the manifest)


def rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))


def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(_b(o, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(_b(o, hi, "low", fs=SR, output="sos"), x, axis=0)
    return x


def read(p):
    USED.add(os.path.realpath(p)); x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    return x


def loud(x, a=0., b=.2):
    """max 40 ms RMS with a gentle presence weighting inside [a, b] seconds"""
    y = flt(x[int(a * SR): int(b * SR)], 90); y = y + .8 * flt(y, 1500); w = int(.04 * SR)
    return float(np.sqrt(np.convolve(y ** 2, np.ones(w) / w, "valid").max())) if len(y) > w else float(np.sqrt(np.mean(y ** 2)) + 1e-9)


def f0_near(x, m, a=.05, b=.45, w=.9):
    """harmonic-sum pitch within +-w semitones of midi m"""
    s = x[int(a * SR): int(b * SR)]
    if len(s) < 4000: s = x[:12000]
    s = s * np.hanning(len(s)); S = np.abs(np.fft.rfft(s, 1 << 18)); hz = SR / (1 << 18); c = np.arange(m - w, m + w, .01); f = 440 * 2 ** ((c - 69) / 12)
    sc = sum(np.interp(f * h, np.arange(len(S)) * hz, S) / h ** .6 for h in range(1, 7)); return float(c[int(np.argmax(sc))]), float(sc.max())


@njit(cache=True)
def interp(x, pos):
    n = len(x); out = np.zeros(len(pos))
    for i in range(len(pos)):
        p = pos[i]; k = int(p); f = p - k
        if k < 1 or k + 2 >= n: continue
        a, b, c, d = x[k - 1], x[k], x[k + 1], x[k + 2]
        out[i] = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return out


# name: (glob, regex note/acc/octave, loudness window, onset threshold, seconds kept, pitch window)
ST = f"{VS}/Strings"; BZ = f"{VS}/Brass"
BANKS = {
    # the rhythm section
    "eb_f": (f"{BB}/darkblack/reg/*_f_rr[1-3].wav", r"_([a-g])(b?)(\d)_f_rr", .25, .10, 1.6, (.06, .5)),              # fingered electric bass, hard
    "eb_m": (f"{BB}/darkblack/reg/*_mf_rr[1-3].wav", r"_([a-g])(b?)(\d)_mf_rr", .25, .10, 1.6, (.06, .5)),
    "eb_st": (f"{BB}/darkblack/stac/*.wav", r"_([a-g])(b?)(\d)_stac", .15, .10, .5, (.03, .2)),
    "eb_btb": (f"{BB}/darkblack/btb/*.wav", r"_([a-g])(b?)(\d)_btb", .25, .10, 1.2, (.06, .5)),                       # plucked hard by the bridge
    "bl_f": (f"{BB}/babyblue/reg/*_ff_rr[1-3].wav", r"_([a-g])(b?)(\d)_ff_rr", .25, .10, 1.6, (.06, .5)),              # the brighter bass, hardest stroke
    "rh": (f"{RH}/A_*_4.flac", r"__([A-G])([#b]?)(\d)_4", .25, .06, 2.4, (.08, .6)),                                   # Rhodes Mark I
    "rh_h": (f"{RH}/A_*_5.flac", r"__([A-G])([#b]?)(\d)_5", .25, .06, 2.4, (.08, .6)),
    "gt": (f"{GG}/green/ord/*_mf_rr*.wav", r"_([a-g])(b?)(\d)_mf", .2, .10, 1.2, (.05, .45)),                          # Stratocaster-type guitar
    "gt_f": (f"{GG}/green/ord/*_f_rr*.wav", r"_([a-g])(b?)(\d)_f_", .2, .10, 1.2, (.05, .45)),
    "gt_st": (f"{GG}/green/stac/*.wav", r"_([a-g])(b?)(\d)_rr", .1, .10, .35, (.02, .15)),
    "pno": (f"{VC}/Chordophones/Zithers/Grand Piano, Steinway B/Sus/*_vl4_*.wav", r"_([A-G])(#?)(\d)_", .2, .08, 1.8, (.05, .5)),
    # winds and horns
    "sax": (f"{SX}/*_f_rr*_cnd.wav", r"/([a-g])(b?)(\d)_f", .3, .20, 1.8, (.10, .5)),
    "sax_p": (f"{SX}/*_p_rr*_cnd.wav", r"/([a-g])(b?)(\d)_p", .3, .20, 1.8, (.10, .5)),
    "tpt": (f"{BZ}/Trumpet/stac/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .14, .25, .5, (.02, .15)),
    "tpt_s": (f"{BZ}/Trumpet/sus/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .4, .25, 1.6, (.1, .6)),
    "tbn": (f"{BZ}/Tenor Trombone/stac/*_v4_*.wav", r"_([A-G])(#?)(\d)_v", .14, .25, .5, (.02, .15)),
    "tbn_s": (f"{BZ}/Tenor Trombone/sus/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .4, .25, 1.6, (.1, .6)),
    "tbn_fall": (f"{BZ}/OldTrombone/Fall/*.wav", r"_([A-G])(#?)(\d)_\d", .2, .15, 1.2, (.02, .12)),
    "fl": (f"{VS}/Woodwinds/Flute/stac/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .15, .12, .6, (.03, .2)),
    "fl_s": (f"{VS}/Woodwinds/Flute/susvib/*.wav", r"_([A-G])(#?)(\d)_v", .8, .25, 2.4, (.4, 1.2)),
    # strings
    "vn_sp": (f"{ST}/Violin Section/Spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .6, (.02, .25)), "va_sp": (f"{ST}/Viola Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .6, (.02, .25)), "vc_sp": (f"{ST}/Cello Section/spic/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .16, .35, .6, (.02, .25)),
    "vn_su": (f"{ST}/Violin Section/susVib/*_v2.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.8, (.3, 1.2)), "va_su": (f"{ST}/Viola Section/susvib/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.8, (.3, 1.2)), "vc_su": (f"{ST}/Cello Section/susvib/*_v3_*.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.8, (.3, 1.2)),
    "vn_tr": (f"{ST}/Violin Section/Trem/*_v2.wav", r"_([A-G])(#?)(\d)_v", .8, .30, 2.4, (.3, 1.2)),
    "vn1": (f"{ST}/Solo Violin/Arco Vib/*_f.wav", r"_([A-G])(#?)(\d)_f", .8, .30, 2.4, (.3, 1.2)),
    # things that glow
    "vibe": (f"{IDS}/Vibraphone/Soft Mallets/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .2, .08, 3.0, (.1, .6)), "vibe_h": (f"{IDS}/Vibraphone/Hard Mallets/*_v2_*.wav", r"_([A-G])(#?)(\d)_v", .2, .08, 1.4, (.1, .6)),
    "vibe_b": (f"{IDS}/Vibraphone/Bowed/*.wav", r"_([A-G])(#?)(\d)_rr", 2.5, .25, 2.6, (.8, 2.0)), "wglass": (f"{VC}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav", r"_([A-G])(#?)(\d)_Slow", 2.0, .3, 2.9, (.8, 2.0)),
    "glock": (f"{IDS}/Glockenspiel/glock_medium_*.wav", r"_([A-G])(#?)(\d)_01", .15, .10, 1.2, (.03, .30)), "chime": (f"{IDS}/Hand Chimes/*.wav", r"_([A-G])(#?)(\d)_r", .30, .10, 1.6, (.05, .5)), "harp": (f"{VC}/Chordophones/Composite Chordophones/Concert Harp/KSHarp_*_f1.wav", r"_([A-G])(#?)(\d)_f", .15, .10, 1.4, (.03, .4)),
}


PACK = f"{SMP}/pack"; SCALE = {}; NEED = {}                              # NEED[(kind, bank)][clip] = samples actually played (what the pack has to hold)


def _need(kind, name, i, n): d = NEED.setdefault((kind, name), {}); d[i] = max(d.get(i, 0), int(n))


def _disk(kind, name, spec, make):
    """where a bank comes from: 1. ../../samples/pack (the trimmed, tuned clips these scores play, lossless, in the repository);
    2. the measured cache; 3. the public libraries (LIB_DIR), measured now"""
    import pickle, json
    q = f"{PACK}/{kind}_{name}"
    if os.path.exists(q + ".flac") and not os.environ.get("NO_PACK"):
        I = json.load(open(q + ".json")); x, _ = sf.read(q + ".flac"); x = x * I["scale"]; cut = lambda o, n, full: None if o is None else np.concatenate([x[o:o + n], np.zeros(full - n)])
        # takes an earlier episode never played are not in the pack: skip them
        if kind == "bank": return I["octave"], [(m, cut(o, n, f)) for m, o, n, f in I["zones"] if o is not None]
        L = [[cut(*z) for z in l if z[0] is not None] for l in I["layers"]]; return [l for l in L if l]
    d = f"{HOME}/dbg_cache"; os.makedirs(d, exist_ok=True); p = f"{d}/{kind}_{name}_{zlib.crc32(repr((5, spec)).encode()):08x}.pkl"
    if os.path.exists(p):
        with open(p, "rb") as f: files, out, SCALE[kind, name] = pickle.load(f)
        USED.update(files); return out
    a = set(USED); USED.clear(); out = make(); files = set(USED); USED.update(a)
    # 24-bit clips from the start, so that the pack and the libraries give the same bytes
    w = [x for _, x in out[1]] if kind == "bank" else [x for l in out for x in l]; sc = float(max(np.abs(x).max() for x in w) / .95); r = lambda x: np.round(x / sc * 8388608) / 8388608 * sc
    out = (out[0], [(m, r(x)) for m, x in out[1]]) if kind == "bank" else [[r(x) for x in l] for l in out]
    with open(f"{p}.{os.getpid()}", "wb") as f: pickle.dump((files, out, sc), f); SCALE[kind, name] = sc
    os.replace(f"{p}.{os.getpid()}", p); return out


def pack():
    """writes every clip in NEED to ../../samples/pack: 24-bit FLAC, only as long as it is played, plus an index that keeps the places of the clips left out"""
    import json
    os.makedirs(PACK, exist_ok=True); tot = 0
    for (kind, name), u in sorted(NEED.items()):
        o = bank(name) if kind == "bank" else takes(name); w = [x for _, x in o[1]] if kind == "bank" else [x for l in o for x in l]; sc = SCALE[kind, name]; out = []; pos = 0; z = []
        for i, x in enumerate(w):
            if i in u: n = min(len(x), u[i] + 8); out.append(x[:n]); z.append([pos, n, len(x)]); pos += n
            else: z.append([None, 0, len(x)])
        I = dict(scale=sc)
        if kind == "bank": I.update(octave=o[0], zones=[[m, *z[i]] for i, (m, _) in enumerate(o[1])])
        else:
            k = 0; I["layers"] = []
            for l in o: I["layers"].append(z[k:k + len(l)]); k += len(l)
        sf.write(f"{PACK}/{kind}_{name}.flac", np.concatenate(out) / sc, SR, subtype="PCM_24"); json.dump(I, open(f"{PACK}/{kind}_{name}.json", "w")); tot += pos
    print("packed", len(NEED), "banks,", round(tot / SR), "s of sound")


@functools.lru_cache(maxsize=None)
def bank(name): return _disk("bank", name, BANKS[name], lambda: _bank(name))


def _bank(name):
    """[(measured midi, wave)] sorted by pitch"""
    pat, rx, lw, thr, keep, (pa, pb) = BANKS[name]; raw = []
    for p in sorted(glob.glob(pat)):
        m = re.search(rx, p)
        if not m: continue
        lab = 12 * (int(m.group(3)) + 1) + PC[m.group(1).lower()] + {"#": 1, "b": -1, "": 0}[m.group(2)]
        try: x = read(p)
        except sf.LibsndfileError: USED.discard(os.path.realpath(p)); continue                 # a few files of the guitar library are damaged in its repository
        e = np.sqrt(np.convolve(x ** 2, np.ones(96) / 96, "same")); pk = e[: int(1.2 * SR)].max(); i = int(np.argmax(e > thr * pk))
        x = x[max(i - int(.0015 * SR), 0):][: int((keep + .6) * SR)].copy(); k = min(len(x), 48); x[:k] *= np.linspace(0, 1, k); raw.append((lab, x))
    if not raw: raise RuntimeError(f"empty bank {name}: {pat}")
    votes = {-12: 0., 0: 0., 12: 0.}
    for lab, x in raw[:: max(1, len(raw) // 14)]:
        s = x[int(pa * SR): int(pa * SR) + 12000]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.arange(len(S)) * SR / (1 << 17); best = {}
        for o in votes:
            f = 440 * 2 ** ((lab + o - 69) / 12); w = lambda q: max(np.interp(q * r, fr, S) for r in (.98, .985, .99, .995, 1, 1.005, 1.01, 1.015, 1.02))
            best[o] = sum(w(f * h) for h in (1, 3, 5)) + .5 * w(2 * f) - sum(w(f * (h + .5)) for h in (0, 1, 2))
        votes[max(best, key=best.get)] += 1
    off = max(votes, key=votes.get); out = []
    for lab, x in raw: out.append((f0_near(x, lab + off, pa, pb)[0], x / (loud(x, 0, lw) + 1e-9) * .1))
    out.sort(key=lambda z: round(z[0], 2)); return off, out


def play(name, midi, dur, vel=.9, idx=0, rel=.05, scoop=0., scoop_t=.05, fall=0., fall_t=.10, bend=None, start=0., att=0., tilt=True, zone=0.):
    """bend: [(seconds, semitones)]; zone: take the recording from this many semitones away (another throat, another bar)"""
    zs = bank(name)[1]; tg = midi + zone; d = min(abs(z[0] - tg) for z in zs); c = [i for i, z in enumerate(zs) if abs(z[0] - tg) < d + .35]; zi = c[idx % len(c)]; m0, x = zs[zi]
    n = int((dur + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(midi) - m0)
    if scoop: p -= scoop * np.exp(-t / (scoop_t / 2.5))
    if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
    if fall: p -= fall * np.clip((t - (dur - fall_t)) / (fall_t + rel), 0, 1) ** 1.5
    ps = 1 + start * SR + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12); _need("bank", name, zi, ps[-1] + 4); y = interp(x, ps); k = int(dur * SR); y[k:] *= np.cos(np.linspace(0, np.pi / 2, n - k)) ** 2
    if att: y *= np.clip(t / att, 0, 1) ** .7
    if tilt and vel < .85: y = .5 * y + .5 * flt(y, hi=1200 + 6000 * vel, o=1)
    return y * vel


# ---------------------------------------------------------------------------------------------------- drums
v_ = lambda d, stem, vs, mic="cl": [f"{BR}/{d}/{mic}/{stem}_vl{i}_rr*.flac" for i in vs]
KIT = {  # name: ([one glob per velocity layer, soft -> hard], seconds kept, high-pass)
    # the live kit (Big Rusty Drums): close microphones, the room is added in the mix
    "sn": (v_("snare_14/center", "sn_center", (3, 5, 7, 9), "top"), .30, 110), "sn_rim": (v_("snare_14/rimshot", "sn_rims", (3, 4, 5, 6), "top"), .30, 110), "sn_tight": (v_("snare_14/tcenter", "sn_tall", (2, 4, 6), "top"), .28, 130), "stick": (v_("snare_14/sidestick", "sn_ss", (2, 3, 4), "top"), .16, 250),
    "hh_c": (v_("hihat_14/tc", "ht_tc", (2, 4, 6, 8)), .10, 2600), "hh_t": (v_("hihat_14/tc_s", "ht_tc_s", (2, 4, 6, 8)), .12, 2200), "hh_o": (v_("hihat_14/open", "ht_open", (3, 4, 5, 6)), .55, 1800), "hh_h": (v_("hihat_14/ho", "ht_ho", (2, 3, 4)), .40, 1800), "hh_p": (v_("hihat_14/chik", "ht_chik", (3, 4, 5)), .12, 1800),
    "ride": (v_("ride_22/rd", "rd", (3, 5, 7)), .7, 900), "rbell": (v_("ride_22/bl", "rd_bl", (2, 3, 4)), .7, 700), "crash": (v_("crash_17/cr", "cr", (3, 4, 5), "oh"), 2.2, 400),
    "tom_h": (v_("tom_14/center", "t14", (4, 5, 6)), .45, 70), "tom_m": (v_("tom_15/center", "t15", (4, 5, 6)), .5, 60), "tom_l": (v_("tom_18/center", "t18", (4, 6, 7)), .6, 50), "bd": (v_("kick_24/kick", "k", (4, 5, 6), "kick"), .30, 35), "surdo": (v_("tom_22/mallet", "t22_m", (4, 5, 6)), .8, 40), "surdo_m": (v_("tom_22/center", "t22", (3, 4)), .22, 45),
    # hands and small things
    "clap1": ([f"{IDS}/Claps/SoloClap_vl*.wav"], .15, 250), "clapb": ([f"{BP}/handclap_vl1_*.wav", f"{BP}/handclap_vl2_*.wav"], .22, 250), "clapw": ([f"{WP}/HandClap/*.flac"], .2, 250), "snap": ([f"{BP}/snap_[lr]_*.wav"], .16, 500),
    "conga": ([f"{MEM}/Conga/Conga_HitN_v{i}_*.wav" for i in (1, 2, 3)], .4, 60), "conga_m": ([f"{MEM}/Conga/Conga_HitFM_v{i}_*.wav" for i in (1, 2)], .2, 60), "quinto": ([f"{MEM}/Conga/Quinto_HitN_v{i}_*.wav" for i in (1, 2, 3)], .4, 60), "tumba": ([f"{MEM}/Conga/Tumba_HitN_v{i}_*.wav" for i in (2, 3, 4)], .45, 50),
    "bongo_h": ([f"{MEM}/Bongos/BongoH_Hit1_v{i}_*.wav" for i in (1, 2, 3)], .25, 120), "bongo_l": ([f"{MEM}/Bongos/BongoL_Hit1_v{i}_*.wav" for i in (1, 2, 3)], .3, 90),
    "ago_h": ([f"{IDS}/Agogo Bells/Agogo_High_v{i}_*.wav" for i in (1, 2, 3)], .30, 500), "ago_l": ([f"{IDS}/Agogo Bells/Agogo_Low_v{i}_*.wav" for i in (1, 2)], .34, 400), "cowbell": ([f"{IDS}/Cowbells/Cowbell1_Muted_v{i}_*.wav" for i in (2, 3)], .2, 300),
    "pand_d": ([f"{IDS}/Tambourine 3 - Legacy/tambourine_down_rr*.wav"], .16, 1200), "pand_u": ([f"{IDS}/Tambourine 3 - Legacy/tambourine_up_rr*.wav"], .14, 1200), "pand_f": ([f"{WP}/Tambourine/fast_*.wav"], .12, 1000),
    "tamb": ([f"{IDS}/Tambourine 1/Tamb1_Hit_v*_rr1_Mid.wav"], .20, 1200), "shk_d": ([f"{IDS}/Shaker, Small/Mid_ShakerLowFaster_Down_*.wav"], .12, 1500), "shk_u": ([f"{IDS}/Shaker, Small/Mid_ShakerLowFaster_Up_*.wav"], .10, 1500), "cabasa": ([f"{IDS}/Cabasa/Cabasa1_Hit_*.wav"], .12, 1500), "egg": ([f"{WP}/EggShaker/fast_*.flac"], .11, 1500),
    "wood": ([f"{IDS}/Woodblock/wood_click_{d}*.wav" for d in ("pp", "mp", "f_")], .09, 600), "tri": ([f"{IDS}/Triangles/Triangle1_HitFM_v1_*.wav"], .2, 1500), "tri_o": ([f"{IDS}/Triangles/Triangle1_Hit_v1_*.wav"], .9, 1500), "apito": ([f"{VC}/Aerophones/Edge-blown Aerophones/Ball Whistle/*.wav"], 1.2, 800),
}


for _k in ("timb_h", "timb_l", "guiro", "sn_g", "maraca"): KIT.setdefault(_k, ([], .5, 60))          # read from the pack only


@functools.lru_cache(maxsize=None)
def takes(name): return _disk("kit", name, KIT[name], lambda: _takes(name))


def _takes(name):
    pats, L, hp = KIT[name]; lay = []
    for pat in pats:
        out = []
        for p in sorted(glob.glob(pat)):
            x = flt(read(p), hp); e = np.abs(x); e = np.maximum.accumulate(e[: int(.6 * SR)]); pk = e[-1] + 1e-12; i = int(np.argmax(e > .22 * pk)); x = x[max(i - int(.0012 * SR), 0):][: int(L * SR)].copy(); k = min(len(x), 40); x[:k] *= np.linspace(0, 1, k)
            k = min(len(x) // 2, int(.03 * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; out.append(x / (loud(x, 0, .12) + 1e-9) * .1)
        if out: lay.append(out)
    if not lay: raise RuntimeError(f"no takes for {name}: {pats}")
    return lay


_rr = {}


def reset(): _rr.clear()


def drum(name, vel=1., idx=None, pitch=0., length=None, decay=None, bend=None):
    """vel 0..1 chooses the recorded stroke strength AND scales it. bend: [(s, semitones)] (hand pressure on the skin)"""
    lay = takes(name); li = min(int(np.clip(vel, 0, .999) * len(lay)), len(lay) - 1); L = lay[li]
    if idx is None: idx = _rr.get(name, 0); _rr[name] = idx + 1
    ti = (idx * (3 if len(L) % 3 else 1)) % len(L); x = L[ti]; _need("kit", name, sum(len(l) for l in lay[:li]) + ti, len(x))
    if pitch or bend:
        n = int((len(x) - 4) / 2 ** ((pitch + min([b[1] for b in bend] if bend else [0]) if bend else pitch) / 12)); t = np.arange(n) / SR; p = np.full(n, float(pitch))
        if bend: p += np.interp(t, [b[0] for b in bend], [b[1] for b in bend])
        x = interp(x, 1 + np.cumsum(2 ** (p / 12)) - 2 ** (p[0] / 12))
    if length and length * SR < len(x): x = x[: int(length * SR)].copy(); k = int(min(.02, length / 3) * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    if decay: x = x * np.exp(-np.arange(len(x)) / (decay * SR))
    return x * vel


def tame(x, c):
    """rounds the needle-sharp first millisecond (4x oversampled) so the body can be mixed loud"""
    u = resample_poly(x, 4, 1); u = c * np.tanh(u / c); return resample_poly(u, 1, 4)[: len(x)]


def put(out, y, o=0, g=1.):
    o = max(int(o), 0); m = min(len(y), len(out) - o)
    if m > 0: out[o:o + m] += g * y[:m]
    return out


if __name__ == "__main__":
    import sys
    for n in sys.argv[1:]:
        if n in KIT: print(n, [[round(len(x) / SR, 2) for x in l] for l in takes(n)]); continue
        off, z = bank(n); print(f"{n:9s} off {off:+3d} n {len(z):3d} range {z[0][0]:.2f}..{z[-1][0]:.2f} cents-off max {max(abs(a[0]-round(a[0])) for a in z)*100:.0f} len {np.mean([len(a[1]) for a in z])/SR:.2f}s  zones", " ".join("%.1f" % a[0] for a in z[:40]))
