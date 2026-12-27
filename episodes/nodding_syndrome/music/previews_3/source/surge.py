"""Surge XT 1.3.4 (surge-synthesizer.github.io, GPL-3 synthesizer; music made with it is free of any claim) played offline by DawDreamer.
play("Leads/Generic", notes, seconds, bpm) -> stereo audio. notes = [(start s, length s, midi, velocity 0..1)]. SURGE_USR = the unpacked `usr` folder of the .deb"""
import glob, os, re, struct, tempfile, functools
import numpy as np
USR = os.environ.get("SURGE_USR", os.path.expanduser("~/.cache/hms/surge/usr")); DATA = USR + "/share/surge-xt"; os.environ["SURGE_DATA_HOME"] = DATA
SR = 48000; _E = {}; T = ".ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"


def _b64(b):
    n = len(b); v = np.unpackbits(np.frombuffer(b, np.uint8), bitorder="little"); k = (n * 8 + 5) // 6; v = np.concatenate([v, np.zeros(k * 6 - len(v), np.uint8)]).reshape(-1, 6) @ (1 << np.arange(6)); return f"{n}." + "".join(np.array(list(T))[v])


def path(name):
    if os.path.exists(name): return name
    r = [f for f in glob.glob(DATA + "/patches_*/**/*.fxp", recursive=True) if f[:-4].endswith("/" + name)]
    if not r: raise KeyError(name)
    return sorted(r)[0]


def state(name):
    """a factory .fxp wrapped the way a VST3 host stores the synth's memory"""
    d = open(path(name), "rb").read(); n = struct.unpack(">I", d[56:60])[0]; x = f'<?xml version="1.0" encoding="UTF-8"?> <VST3PluginState><IComponent>{_b64(d[60:60 + n])}</IComponent></VST3PluginState>'.encode(); return b"VC2!" + struct.pack("<I", len(x)) + x + b"\0"


def _engine():
    if not _E: import dawdreamer as dd; _E["e"] = dd.RenderEngine(SR, 64); _E["p"] = _E["e"].make_plugin_processor("surge", USR + "/lib/vst3/Surge XT.vst3"); _E["e"].load_graph([(_E["p"], [])]); _E["i"] = {d["name"]: d["index"] for d in _E["p"].get_parameters_description()}
    return _E["e"], _E["p"]


def play(name, notes, dur, bpm=120., set=None, auto=None, pre=.25):
    """set = {parameter: 0..1}, auto = {parameter: array over the whole time, or fn(t)}. `pre` = silence rendered in front so that the patch is loaded and settled"""
    e, p = _engine(); e.set_bpm(bpm)
    if _E.get("now") != name: f = tempfile.NamedTemporaryFile(suffix=".state", delete=False); f.write(state(name)); f.close(); p.load_state(f.name); os.unlink(f.name); _E["now"] = name if not (set or auto) else None
    p.clear_midi(); e.render(.15)
    for k, v in (set or {}).items(): p.set_parameter(_E["i"][k], float(v))
    beat = 60 / bpm; bar = 4 * beat; pre = np.ceil(pre / bar) * bar                                 # whole bars, so that synced movement starts on the grid
    for k, v in (auto or {}).items(): t = np.arange(int((dur + pre) * SR)) / SR - pre; p.set_automation(_E["i"][k], np.asarray(v(t) if callable(v) else v, np.float32), ppqn=0)
    for t, d, m, v in notes: p.add_midi_note(int(m), int(np.clip(round(v * 127), 1, 127)), float(t + pre), float(d))
    e.render(dur + pre); y = e.get_audio().T[int(round(pre * SR)):]; p.clear_midi(); return np.nan_to_num(y.astype(float))


def params(): _engine(); return _E["i"]
