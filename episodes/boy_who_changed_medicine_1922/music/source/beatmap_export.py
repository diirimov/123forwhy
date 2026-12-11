"""Beat map, cue sheet, markers and MIDI for THE BOY WHO CHANGED MEDICINE.

Writes (next to the WAV):
  <NAME>_BEATMAP.json   bpm, swing, grid, bars (chords, sections), beats (+energy), sections, ranked cues (impacts,
                        stops, stabs, final), per-layer event times (kick, ghost kick, clap, hats, heartbeat lub/dub,
                        every melody note with pitch and length, piano melody, glockenspiel, pizzicato, woodblock,
                        fills), and 60 fps loudness envelopes of the mix and of every stem (0..1) for animation
  <NAME>_BEATMAP.csv    every marker with timecode, 30/60 fps frames, bar.beat.16th, category, strength
  <NAME>_AUDACITY_LABELS.txt  strength >= 2 cues as an Audacity label track (File > Import > Labels)
  <NAME>_CUE_SHEET.md   sections, the sync-cue table, a bar-by-bar map
  source/<NAME>_SCORE.mid  multitrack MIDI of every note and drum hit (editable in any DAW), 134 BPM, swing baked in
"""
import os
import json
import numpy as np
from dsp import SR, BPM, BEAT, BAR, SIX, DURATION, N_BARS, SWING, t16
from score import LABEL, SECTIONS, T

CAT_ORDER = ["SECTION", "IMPACT", "FINAL", "STOP", "STAB", "build", "fill", "harmony", "section_detail", "melody",
             "piano_melody", "glock", "pizz", "accent_332", "piano_chord", "kick", "ghost_kick", "clap", "hat",
             "woodblock", "heartbeat_lub", "heartbeat_dub", "bar", "beat"]


def pos_of(t):
    """seconds -> (bar 1-based, beat 1-based, 16th 1-based float) on the swung grid."""
    grid = np.array([t16(k) for k in range(N_BARS * 16 + 1)])
    k = int(np.clip(np.searchsorted(grid, t + 1e-4) - 1, 0, len(grid) - 2))   # 0.1 ms: cues on a grid line
    frac = max(0.0, (t - grid[k]) / (grid[k + 1] - grid[k]))                  # belong to it, not the 16th before
    k16 = k + frac
    return int(k16 // 16) + 1, int((k16 % 16) // 4) + 1, round((k16 % 4) + 1, 2)


def tc(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:06.3f}"


def section_of(bar0):
    name = SECTIONS[0][1]
    for b, n, d in SECTIONS:
        if bar0 >= b:
            name = n
    return name


def env60(x):
    """60 fps RMS envelope, normalised 0..1 (per-file max)."""
    m = x.mean(axis=1) if x.ndim > 1 else x
    hop = SR // 60
    n = int(np.ceil(len(m) / hop))
    e = np.array([np.sqrt(np.mean(m[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    return np.round(e / (e.max() + 1e-12), 4).tolist()


def export(E, M, final, stems, out_dir, name):
    meter_bars = []
    for b in range(N_BARS):
        seg = final[int(T(b, 0) * SR):int((T(b + 1, 0) if b + 1 < N_BARS else DURATION) * SR)]
        meter_bars.append(10 * np.log10(np.mean(seg ** 2) + 1e-12))
    mb = np.array(meter_bars)
    energy = np.round((mb - mb.min()) / (mb.max() - mb.min()), 3)
    bars = []
    for b in range(N_BARS):
        bars.append(dict(bar=b + 1, t=round(T(b, 0), 4), frame60=int(round(T(b, 0) * 60)),
                         chords=list(LABEL[b]), section=section_of(b), energy=float(energy[b])))
    beats = []
    for b in range(N_BARS):
        for k in range(4):
            t = T(b, k * 4)
            beats.append(dict(t=round(t, 4), bar=b + 1, beat=k + 1, downbeat=k == 0, frame30=int(round(t * 30)),
                              frame60=int(round(t * 60)), energy=float(energy[b])))
    secs = []
    for i, (b, n, d) in enumerate(SECTIONS):
        b1 = SECTIONS[i + 1][0] if i + 1 < len(SECTIONS) else N_BARS
        secs.append(dict(name=n, bars=[b + 1, b1], t0=round(T(b, 0), 4),
                         t1=round(T(b1, 0) if b1 < N_BARS else DURATION, 4), description=d))
    layers = {}
    for m in M:
        if m["cat"] in ("bar", "beat", "SECTION"):
            continue
        d = dict(t=m["t"])
        for k in ("midi", "dur", "strength", "vel", "phrase"):
            if k in m:
                d[k] = m[k]
        layers.setdefault(m["cat"], []).append(d)
    cues = [dict(t=m["t"], frame30=int(round(m["t"] * 30)), frame60=int(round(m["t"] * 60)), kind=m["cat"],
                 label=m["label"]) for m in M if m.get("strength", 0) >= 3 and m["cat"] != "SECTION"]
    stops = [c for c in cues if c["kind"] == "STOP"]
    # gaps between consecutive strong (>=2) cues: the animation needs an accent at least every ~2.8 s
    strong = sorted(set(round(m["t"], 3) for m in M if m.get("strength", 0) >= 2))
    gaps = np.diff([0.0] + strong + [DURATION])
    J = dict(title="THE BOY WHO CHANGED MEDICINE - 1922", file=f"{name}_FINAL.wav", bpm=BPM, swing_16th=SWING,
             time_signature="4/4", key="A minor -> A major", sample_rate=SR, duration_s=round(DURATION, 4),
             n_bars=N_BARS, beat_s=round(BEAT, 6), bar_s=round(BAR, 6), sixteenth_s=round(SIX, 6),
             frames_per_bar_60fps=round(BAR * 60, 3), loop="bar 35 -> bar 1 is seamless (ring-out ends in the "
             "heartbeat, which also opens bar 1)",
             note="every time is the musical event time (the score), verified against the rendered audio by qa.py "
                  "(see QA_REPORT.md for the per-layer match rates and offsets)",
             sections=secs, bars=bars, beats=beats, cues=cues, stops=stops, layers=layers,
             max_gap_between_strong_cues_s=round(float(gaps.max()), 3),
             envelopes_60fps=dict(mix=env60(final), **{k: env60(v) for k, v in stems.items()}))
    json.dump(J, open(os.path.join(out_dir, f"{name}_BEATMAP.json"), "w"), indent=1)

    rows = ["time_s,timecode,frame_30fps,frame_60fps,bar,beat,sixteenth,category,strength,label,midi"]
    for m in M:
        b, bt, s = pos_of(m["t"])
        rows.append(f'{m["t"]:.4f},{tc(m["t"])},{int(round(m["t"] * 30))},{int(round(m["t"] * 60))},{b},{bt},{s},'
                    f'{m["cat"]},{m.get("strength", 0)},"{m["label"]}",{m.get("midi", "")}')
    open(os.path.join(out_dir, f"{name}_BEATMAP.csv"), "w").write("\n".join(rows) + "\n")
    lab = [f'{m["t"]:.6f}\t{m["t"]:.6f}\t{m["cat"]}: {m["label"]}' for m in M
           if m.get("strength", 0) >= 2 and m["cat"] not in ("bar", "beat", "heartbeat_dub")]
    open(os.path.join(out_dir, f"{name}_AUDACITY_LABELS.txt"), "w").write("\n".join(lab) + "\n")
    write_cue_sheet(J, M, out_dir, name)
    write_midi(E, os.path.join(out_dir, "source", f"{name}_SCORE.mid"))
    return J


def write_cue_sheet(J, M, out_dir, name):
    L = [f"# THE BOY WHO CHANGED MEDICINE — 1922 · cue sheet and sync map", "",
         f"**134 BPM · 4/4 · 16th swing {SWING} · A minor → A major · 35 bars · {DURATION:.3f} s · 48 kHz / 24-bit**  ",
         f"1 beat = {BEAT * 1000:.2f} ms · 1 bar = {BAR:.4f} s = {BAR * 30:.2f} frames @30 / {BAR * 60:.2f} frames "
         f"@60 · loops seamlessly (bar 35 → bar 1)", "",
         f"Machine-readable: `{name}_BEATMAP.json` (every event + 60 fps envelopes), `{name}_BEATMAP.csv`, "
         f"`{name}_AUDACITY_LABELS.txt`. Longest gap between strong sync accents: "
         f"**{J['max_gap_between_strong_cues_s']:.2f} s**.", "", "## Sections", "",
         "| Section | Bars | Start | End | Music |", "|---|---|---|---|---|"]
    for s in J["sections"]:
        L.append(f"| **{s['name']}** | {s['bars'][0]}–{s['bars'][1]} | {tc(s['t0'])} | {tc(s['t1'])} | "
                 f"{s['description']} |")
    L += ["", "## Big sync cues (strength 3)", "", "| Time | Frame @30 | Frame @60 | Bar.beat | Cue |",
          "|---|---|---|---|---|"]
    for c in J["cues"]:
        b, bt, s = pos_of(c["t"])
        L.append(f"| {tc(c['t'])} | {c['frame30']} | {c['frame60']} | {b}.{bt} | **{c['kind']}** {c['label']} |")
    L += ["", "## Bar-by-bar map", "", "| Bar | Time | Frame @60 | Chords | Section | Energy | What happens |",
          "|---|---|---|---|---|---|---|"]
    notes = {}
    for m in M:
        if m.get("strength", 0) >= 2 and m["cat"] in ("IMPACT", "STOP", "STAB", "FINAL", "build", "fill",
                                                        "harmony", "section_detail"):
            b, _, _ = pos_of(m["t"])
            notes.setdefault(b, []).append(m["label"])
    for bar in J["bars"]:
        what = "; ".join(dict.fromkeys(notes.get(bar["bar"], [])))
        ch = " → ".join(dict.fromkeys(bar["chords"]))
        L.append(f"| {bar['bar']} | {tc(bar['t'])} | {bar['frame60']} | {ch} | {bar['section']} | "
                 f"{bar['energy']:.2f} | {what} |")
    L += ["", "## Layer → picture (suggested sync grammar, CLAUDE.md §6)", "",
          "| Layer (JSON `layers.*`) | Count | Suggested use |", "|---|---|---|"]
    use = {"kick": "footfalls, impacts, camera punches", "ghost_kick": "the 'dub' after the kick in HOPE: a second "
           "bounce / heartbeat pulse in the picture", "clap": "head snaps, hand gestures, cuts",
           "hat": "finger taps, small props", "heartbeat_lub": "the boy's heartbeat: chest rise, pulse light, "
           "monitor-free 'life' cue", "heartbeat_dub": "second heart sound", "melody": "arms / sway follow the "
           "violin; the riff's lub-dub leap (strength 2) = the key gesture", "piano_melody": "the piano riff "
           "(hook and DISEASE)", "glock": "insulin: drops, glints, the syringe, crystals", "pizz": "3+3+2 "
           "pizzicato: steps, ticking, small cuts", "accent_332": "DECLINE ostinato accents", "woodblock": "clock "
           "ticks (DISEASE 14-17, HOPE climax)", "STAB": "stop-time hits: one cut / freeze per stab",
           "STOP": "freezes: total stillness, then move on the next downbeat", "IMPACT": "section drops",
           "fill": "accelerating cut runs", "build": "camera push / rising tension", "FINAL": "the payoff image"}
    for k, v in J["layers"].items():
        L.append(f"| `{k}` | {len(v)} | {use.get(k, '')} |")
    open(os.path.join(out_dir, f"{name}_CUE_SHEET.md"), "w").write("\n".join(L) + "\n")


def write_midi(E, path):
    import mido
    TPB = 960
    mf = mido.MidiFile(ticks_per_beat=TPB)
    tempo = mido.bpm2tempo(BPM)
    sec2tick = lambda s: int(round(s / BEAT * TPB))
    meta = mido.MidiTrack()
    meta.append(mido.MetaMessage("track_name", name="THE BOY WHO CHANGED MEDICINE - 1922", time=0))
    meta.append(mido.MetaMessage("set_tempo", tempo=tempo, time=0))
    meta.append(mido.MetaMessage("time_signature", numerator=4, denominator=4, time=0))
    meta.append(mido.MetaMessage("key_signature", key="Am", time=0))
    for b, n, d in SECTIONS:
        pass
    mf.tracks.append(meta)
    PROG = {"violin": 40, "violin2": 40, "spicc": 40, "cello": 42, "piano": 0, "piano_intro": 0, "pizz": 45,
            "upbass": 32, "bass": 38, "glock": 9}

    def track(name, notes, ch, prog=None, drum=False):
        tr = mido.MidiTrack()
        tr.append(mido.MetaMessage("track_name", name=name, time=0))
        if prog is not None and not drum:
            tr.append(mido.Message("program_change", program=prog, channel=ch, time=0))
        ev = []
        for n in notes:
            on = sec2tick(max(0.0, n["t"]))
            off = on + max(1, sec2tick(n.get("dur", 0.1)))
            v = int(np.clip(round(n.get("vel", 0.8) * 110), 1, 127))
            ev.append((on, 1, mido.Message("note_on", note=int(round(n["midi"])), velocity=v, channel=ch)))
            ev.append((off, 0, mido.Message("note_off", note=int(round(n["midi"])), velocity=0, channel=ch)))
        ev.sort(key=lambda x: (x[0], x[1]))
        now = 0
        for tick, _, msg in ev:
            msg.time = tick - now
            now = tick
            tr.append(msg)
        mf.tracks.append(tr)

    ch = 0
    for k in ["violin", "violin2", "spicc", "cello", "piano_intro", "piano", "pizz", "upbass", "bass", "glock"]:
        notes = E[k]
        if k == "pizz" or k == "upbass" or k == "glock":
            notes = [dict(n, dur=n.get("dur", 0.25)) for n in notes]
        track(k, notes, ch, PROG[k])
        ch += 1
        if ch == 9:
            ch = 10
    DR = {"kick": 36, "kick_lp": 36, "ghost": 35, "clap": 39, "snare": 38, "roll": 40, "hat": 42, "ohat": 46,
          "shaker": 70, "tamb": 54, "wood": 76, "crash": 49, "frame": 45, "heart": 41, "timp": 47, "sub": 33}
    dn = []
    for k, note in DR.items():
        for e in E[k]:
            dn.append(dict(t=e["t"], dur=0.08, midi=note, vel=e.get("vel", 0.8)))
    track("drums + heartbeat (GM map; heartbeat = low floor tom 41)", dn, 9, drum=True)
    mf.save(path)
