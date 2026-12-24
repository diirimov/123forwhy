"""Surge XT 1.3.4 (GPL-3 synthesiser; sound made with it is free of any licence) played from Python. Every part is programmed here from the
initial patch (no factory sounds), performed with note timing, velocity and pitch bends, and kept in ../parts as 24-bit FLAC: a rebuild
reads those files and needs no synthesiser. Delete a file there (and install Surge, see the README) to play the part again."""
import os, re, struct, json, zlib
import numpy as np, soundfile as sf
SR = 48000
PARTS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../parts")); USED = set()
VST = os.environ.get("SURGE_VST3", "/usr/lib/vst3/Surge XT.vst3"); DATA = os.environ.get("SURGE_DATA", "/usr/share/surge-xt")
_A = ".ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+"; _p = {}


def _enc(d):
    b = np.unpackbits(np.frombuffer(d, np.uint8), bitorder="little"); b = np.pad(b, (0, (-len(b)) % 6)).reshape(-1, 6); return "%d." % len(d) + "".join(_A[i] for i in (b * (1 << np.arange(6))).sum(1))


def plugin(init="Init Saw"):
    if "p" not in _p:
        from pedalboard import load_plugin
        _p["p"] = load_plugin(VST)
    p = _p["p"]; x = p.raw_state; i = x.index(b"<?xml"); s = x[i:].split(b"\0")[0].decode(); old = re.search(r"<IComponent>(.*?)</IComponent>", s, re.S).group(1)
    d = open(f"{DATA}/patches_factory/Templates/{init}.fxp", "rb").read()[60:]; b = s.replace(old, _enc(d)).encode(); p.raw_state = x[:4] + struct.pack("<I", len(b)) + b + b"\0"; p([], duration=.05, sample_rate=SR, num_channels=2, buffer_size=512); return p


def setp(p, k, v):
    if v is True and ("mute" in k or "retrigger" in k or "keytrack" in k): setattr(p, k, True); return
    q = p.parameters[k]
    if isinstance(v, (int, float)) and not isinstance(v, bool):              # numbers go to the nearest step of the parameter
        vals = q.valid_values
        if isinstance(vals[0], str): num = [_num(z) for z in vals]; v = vals[int(np.argmin([abs(z - v) for z in num]))]
        else: a = np.array([z if np.isfinite(z) else -1e9 for z in vals], float); v = vals[int(np.argmin(np.abs(a - v)))]
    setattr(p, k, v)


def _num(z):
    m = re.match(r"\s*(-?[\d.]+)\s*(ms|s\b)?", z); return 1e9 if not m else float(m.group(1)) * (1000. if m.group(2) == "s" else 1.)


def perform(name, patch, notes, length, init="Init Saw", bend=None, bend_range=12, auto=None, tail=1.):
    """notes: (t, dur, midi, vel 0..1); bend: [(t, semitones)] break points; auto: {parameter: [(t, value)]}; times in ms for envelopes -> stereo array"""
    key = json.dumps([patch, [[round(float(v), 5) for v in n] for n in notes], length, init, bend and [[round(float(v), 5) for v in b] for b in bend], bend_range, auto], sort_keys=True); f = f"{PARTS}/{name}_{zlib.crc32(key.encode()):08x}"; USED.add(f)
    if os.path.exists(f + ".flac"): x, _ = sf.read(f + ".flac", always_2d=True); return x * json.load(open(f + ".json"))["scale"]
    from mido import Message
    p = plugin(init); sm = p.parameters
    for k, v in patch.items(): setp(p, k, v)
    if bend: [setp(p, k, "%d semitones" % bend_range) for k in ("a_pitch_bend_up_range", "a_pitch_bend_down_range")]
    ev = []
    for t, d, m, v in notes: ev.append((t, 1, Message("note_on", note=int(m), velocity=int(np.clip(round(v * 127), 1, 127))))); ev.append((t + d, 0, Message("note_off", note=int(m))))
    if bend:
        T = np.arange(0, length, .002); B = np.interp(T, [b[0] for b in bend], [b[1] for b in bend]); last = None
        for t, b in zip(T, B):
            w = int(np.clip(round(b / bend_range * 8191), -8191, 8191))
            if w != last: ev.append((t, .5, Message("pitchwheel", pitch=w))); last = w
    ev.sort(key=lambda z: (z[0], z[1])); L = length + tail
    if not auto: M = [m.copy(time=float(max(t, 0))) for t, _, m in ev]; y = p(M, duration=L, sample_rate=SR, num_channels=2, buffer_size=128, reset=True).T
    else:
        ch = 384; out = []; i = 0
        for c in range(int(np.ceil(L * SR / ch))):
            t0, t1 = c * ch / SR, (c + 1) * ch / SR; M = []
            while i < len(ev) and ev[i][0] < t1: M.append(ev[i][2].copy(time=float(max(ev[i][0] - t0, 0)))); i += 1
            for k, a in auto.items(): setp(p, k, float(np.interp(t0, [q[0] for q in a], [q[1] for q in a])))
            out.append(p(M, duration=ch / SR, sample_rate=SR, num_channels=2, buffer_size=128, reset=c == 0).T)
        y = np.concatenate(out)
    sc = float(np.abs(y).max() / .95 + 1e-12); os.makedirs(PARTS, exist_ok=True); g = f"{f}.{os.getpid()}"
    with open(g + ".json", "w") as h: json.dump(dict(scale=sc, patch=patch, init=init), h, indent=0)
    sf.write(g + ".flac", y / sc, SR, subtype="PCM_24"); os.replace(g + ".json", f + ".json"); os.replace(g + ".flac", f + ".flac")          # whole files only, even if two renders run at once
    x, _ = sf.read(f + ".flac", always_2d=True); return x * sc
