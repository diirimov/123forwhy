"""
SoundFont rendering for the Christmas Truce soundtrack (the Possessed Nuns / Dark Christmas Legends route:
real sampled orchestral instruments through FluidSynth), with a disk cache.

    render(notes, bank, prog, ...) -> stereo float64 at 48 kHz, starting at t = 0

notes: list of dicts {t, d, m, v} (seconds, seconds, midi, velocity 0..1), optional per-note 'bend' (semitones,
applied from the note start), plus optional controller curves cc = {11: [(t, value0..127), ...], 1: [...]}.
Reverb and chorus of FluidSynth are OFF (the mix adds its own spaces).  Rendering is deterministic.

SoundFont: MuseScore General (MIT licence, apt package musescore-general-soundfont-lossless), the patches used:
  celesta 0/8, glockenspiel 0/9, music box 0/10, accordion 8/21 (Italian) + 18/21 (expr.), violin 17/40 (expr.),
  violins section 21/48 + 21/49 (expr.), violas 31/49, cello 17/42, basses 51/49, pizzicato 20/45 + 40/45,
  flute 17/73, whistle 17/78, harp 0/46, timpani 0/47, church bell 8/14.
"""
import os, hashlib, json, subprocess, tempfile
import numpy as np
import soundfile as sf
import mido

SR = 48000
SF2 = os.environ.get("XMAS_SF2", "/usr/share/sounds/sf2/MuseScore_General_Full.sf2")
CACHE = os.path.join(os.path.expanduser("~"), ".cache", "hms", "sf_cache")
os.makedirs(CACHE, exist_ok=True)
PPQ, TEMPO = 1920, 500000          # 120 BPM in the MIDI file: 1 tick = 0.26 ms


def _tick(t):
    return int(round(t * PPQ * 1e6 / TEMPO))


def render(notes, bank, prog, cc=None, gain=0.6, tail=2.5, bend_range=2, mono_legato=False, tag=""):
    if not notes:
        return np.zeros((1, 2))
    # same key re-struck while still sounding: end the earlier note 3 ms before the new one
    notes = sorted([dict(n) for n in notes], key=lambda n: n["t"])
    last = {}
    for n in notes:
        k = int(round(float(n["m"])))
        if k in last and last[k]["t"] + last[k]["d"] > n["t"] - 0.003:
            last[k]["d"] = max(0.02, n["t"] - 0.003 - last[k]["t"])
        last[k] = n
    key =json.dumps([[round(n["t"], 5), round(n["d"], 5), round(float(n["m"]), 3), round(n["v"], 4),
                       round(n.get("bend", 0.0), 3)] for n in notes] + [bank, prog, gain, tail, bend_range,
                      mono_legato, sorted((cc or {}).items()), SF2, 3])
    h = hashlib.sha1(key.encode()).hexdigest()[:20]
    path = os.path.join(CACHE, f"{tag}_{bank}_{prog}_{h}.wav")
    if not os.path.exists(path):
        ev = []        # (tick, order, msg)
        ch = 0
        ev.append((0, 0, mido.Message("control_change", channel=ch, control=0, value=bank)))
        ev.append((0, 1, mido.Message("program_change", channel=ch, program=prog)))
        # pitch-bend range
        for c, v in ((101, 0), (100, 0), (6, bend_range), (38, 0)):
            ev.append((0, 2, mido.Message("control_change", channel=ch, control=c, value=v)))
        ev.append((0, 3, mido.Message("control_change", channel=ch, control=91, value=0)))
        ev.append((0, 3, mido.Message("control_change", channel=ch, control=93, value=0)))
        if mono_legato:
            ev.append((0, 3, mido.Message("control_change", channel=ch, control=68, value=127)))
        for num, pts in (cc or {}).items():
            for (t, v) in pts:
                ev.append((_tick(max(0.0, t)), 4, mido.Message("control_change", channel=ch, control=int(num),
                                                               value=int(np.clip(round(v), 0, 127)))))
        for n in notes:
            m = float(n["m"]); mi = int(round(m)); frac = m - mi + n.get("bend", 0.0)
            t0, t1 = max(0.0, n["t"]), max(0.0, n["t"]) + max(0.02, n["d"])
            vel = int(np.clip(round(n["v"] * 127), 1, 127))
            if abs(frac) > 1e-3 or "bend" in n:
                pb = int(np.clip(round(frac / bend_range * 8192), -8192, 8191))
                ev.append((_tick(t0) - 1 if _tick(t0) > 0 else 0, 5, mido.Message("pitchwheel", channel=ch, pitch=pb)))
            ev.append((_tick(t0), 7, mido.Message("note_on", channel=ch, note=mi, velocity=vel)))
            ev.append((_tick(t1), 6, mido.Message("note_off", channel=ch, note=mi, velocity=0)))
        ev.sort(key=lambda e: (e[0], e[1]))
        mid = mido.MidiFile(ticks_per_beat=PPQ)
        tr = mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage("set_tempo", tempo=TEMPO, time=0))
        last = 0
        for tk, _, msg in ev:
            msg.time = max(0, tk - last); last = max(last, tk); tr.append(msg)
        end = _tick(max(n["t"] + n["d"] for n in notes) + tail)
        tr.append(mido.MetaMessage("end_of_track", time=max(0, end - last)))
        with tempfile.TemporaryDirectory() as td:
            mp = os.path.join(td, "x.mid"); wp = os.path.join(td, "x.wav")
            mid.save(mp)
            subprocess.run(["fluidsynth", "-ni", "-q", "-g", str(gain), "-r", str(SR), "-R", "0", "-C", "0",
                            "-o", "synth.polyphony=256", "-T", "wav", "-O", "float", "-F", wp, SF2, mp],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            x, sr = sf.read(wp, always_2d=True)
            assert sr == SR
            sf.write(path, x.astype(np.float32), SR, subtype="FLOAT")
    x, _ = sf.read(path, always_2d=True)
    return x.astype(np.float64)


def notes_from(items, vel_scale=1.0):
    """[(t, d, m, v)] -> note dicts"""
    return [dict(t=float(t), d=float(d), m=float(m), v=float(v) * vel_scale) for (t, d, m, v) in items]
