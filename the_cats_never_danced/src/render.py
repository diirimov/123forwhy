"""Render, mix and master THE CATS NEVER DANCED; export WAV + beat map."""
import json, csv, os, sys, time
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from dsp import (SR, hp, lp, peq, lshelf, hshelf, pan, add_at, make_ir, convolve_st, pingpong,
                 compressor, limiter, tp_limiter, true_peak_db, tape_sat, softsat, haas_widen, fade, rms_db)
import instruments as I
from score import compose, SECTIONS, BAR, S16, BEAT, BPM, N_BARS, T

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "export")
TAIL = 1.0
LEN = N_BARS * BAR + int(TAIL * SR)
TARGET_LUFS = -9.5
CEIL_TP = -1.0

# --------------------------------------------------------------------------- #
# Mix settings: gain dB, pan, sends (room, hall, delay), sidechain depth
# --------------------------------------------------------------------------- #
MIX = {   # lvl = target RMS (dBFS) over the region where the stem is actually playing
    "sham":     dict(lvl=-17.0, pan=0.06, room=0.10, hall=0.10, dly=0.08, sc=0.15, comp=(6, 4.0), clip=11),
    "sham2":    dict(lvl=-24.0, pan=-0.62, room=0.08, hall=0.10, dly=0.0, sc=0.2, comp=(6, 3.0), clip=11),
    "koto":     dict(lvl=-21.5, pan=-0.5, room=0.05, hall=0.20, dly=0.10, sc=0.2, comp=(8, 3.0), clip=12),
    "shaku":    dict(lvl=-20.5, pan=0.38, room=0.0, hall=0.36, dly=0.16, sc=0.1, comp=(6, 2.0), clip=10),
    "mew":      dict(lvl=-23.0, pan=0.0, room=0.0, hall=0.55, dly=0.25, sc=0.0),
    "bass":     dict(lvl=-16.0, pan=0.0, room=0.0, hall=0.0, dly=0.0, sc=0.78, clip=8),
    "kick":     dict(lvl=-13.5, pan=0.0, room=0.0, hall=0.0, dly=0.0, sc=0.0, clip=11),
    "clap":     dict(lvl=-25.0, pan=0.0, room=0.18, hall=0.05, dly=0.0, sc=0.0, clip=13),
    "hyoshigi": dict(lvl=-23.0, pan=0.16, room=0.20, hall=0.06, dly=0.0, sc=0.0, clip=13),
    "hat":      dict(lvl=-31.0, pan=-0.5, room=0.05, hall=0.0, dly=0.0, sc=0.1, clip=14),
    "suzu":     dict(lvl=-30.0, pan=0.6, room=0.05, hall=0.08, dly=0.0, sc=0.1, clip=14),
    "odaiko":   dict(lvl=-19.5, pan=0.0, room=0.10, hall=0.22, dly=0.0, sc=0.0, clip=13),
    "chu":      dict(lvl=-20.5, pan=-0.22, room=0.20, hall=0.08, dly=0.0, sc=0.15, clip=13),
    "chu_hi":   dict(lvl=-24.5, pan=0.34, room=0.20, hall=0.06, dly=0.0, sc=0.15, clip=13),
    "shime":    dict(lvl=-27.0, pan=0.48, room=0.14, hall=0.0, dly=0.0, sc=0.1, clip=13),
    "kachi":    dict(lvl=-28.0, pan=-0.58, room=0.15, hall=0.0, dly=0.0, sc=0.0, clip=13),
}
MONO_LEAD = {"sham", "sham2"}


def render_event(e):
    x = _render_event(e)
    n = min(len(x), int(0.006 * SR))
    x = x.copy()
    x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return x


def _render_event(e):
    k = e["inst"]
    if k in ("sham", "sham2"):
        return I.render_shamisen(e["midi"], e["dur"], e["vel"], ring=e.get("ring", 0.06),
                                 sawari=0.42 if k == "sham2" else 0.35)
    if k == "koto":
        return I.render_koto(e["midi"], e["dur"], e["vel"], ring=e.get("ring", 1.0), bend=e.get("bend"))
    if k == "shaku":
        kw = {x: e[x] for x in ("scoop", "vib_depth", "vib_delay", "breath", "muraiki", "end_fall", "glide_to",
                                 "glide_at", "release", "swell") if x in e}
        return I.render_shakuhachi(e["midi"], e["dur"], e["vel"], **kw)
    if k == "bass":
        return I.render_bass(e["midi"], e["dur"], e["vel"], cutoff=e.get("cutoff", 850),
                             env_amt=e.get("env_amt", 2200), slide_from=e.get("slide_from"))
    if k == "kick":
        return KICK * e["vel"]
    if k == "clap":
        return I.render_clap(e["vel"])
    if k == "hyoshigi":
        return I.render_hyoshigi(e["vel"])
    if k == "hat":
        return I.render_hat(e["vel"], e.get("open_", False))
    if k == "suzu":
        return I.render_suzu(e["vel"])
    if k in ("odaiko", "chu", "chu_hi", "shime"):
        return I.render_taiko(k, e["vel"], e.get("detune", 0.0))
    if k == "kachi":
        return I.render_kachi(e["vel"])
    if k == "mew":
        return I.render_mew(e["m0"], e["m1"], e["m2"], e["dur"], e["vel"])
    raise ValueError(k)


def monophonic(events):
    """Strings of one player: each note is damped when the next one starts."""
    events = sorted(events, key=lambda e: e["t"])
    for a, b in zip(events, events[1:]):
        gap = (b["t"] - a["t"]) / SR
        a["dur"] = min(a["dur"], gap)
        a["ring"] = max(0.012, min(0.06, gap - a["dur"] + 0.012))
    if events:
        events[-1]["ring"] = 0.6
    return events


# gain rides: (first bar, pos16, last bar, pos16, dB)
AUTOMATION = {
    "sham":  [(20, 0, 27, 14, 1.5), (28, 0, 34, 0, 2.5)],
    "sham2": [(28, 0, 34, 0, 2.0)],
    "koto":  [(28, 0, 34, 0, -2.0)],
}
GAP = (27, 14, 28, 0)    # pre-climax breath: everything but the shamisen pickup ducks


def automation_curve(points, ramp=0.02):
    from score import T
    g = np.zeros(LEN)
    for b0, p0, b1, p1, dbv in points:
        g[T(b0, p0):T(b1, p1)] += dbv
    k = int(ramp * SR)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return 10 ** (g / 20)


def gap_curve(depth_db=-22.0, ramp=0.006):
    from score import T
    g = np.zeros(LEN)
    g[T(GAP[0], GAP[1]):T(GAP[2], GAP[3])] = depth_db
    k = int(ramp * SR)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    # make sure the climax downbeat is untouched
    g[T(GAP[2], GAP[3]):] = 0
    return 10 ** (g / 20)


def active_rms_db(x, block=0.05, floor_db=30.0):
    n = int(block * SR)
    nb = len(x) // n
    b = 10 * np.log10(np.mean(x[:nb * n].reshape(nb, n) ** 2, axis=1) + 1e-20)
    act = b > b.max() - floor_db
    return float(10 * np.log10(np.mean(10 ** (b[act] / 10))))


def sidechain_env(kick_times, depth, rel=0.115, att=0.004):
    t = np.arange(LEN)
    env = np.zeros(LEN)
    shape_len = int(0.6 * SR)
    ts = np.arange(shape_len) / SR
    shape = np.where(ts < att, ts / att, np.exp(-(ts - att) / rel))
    for tk in kick_times:
        seg = env[tk:tk + shape_len]
        np.maximum(seg, shape[:len(seg)], out=seg)
    return 1 - depth * env


def main():
    global KICK
    t0 = time.time()
    events, cues = compose()
    KICK = I.render_kick(1.0)
    by = {}
    for e in events:
        by.setdefault(e["inst"], []).append(dict(e))
    for k in MONO_LEAD:
        by[k] = monophonic(by.get(k, []))

    tracks = {}
    for k, evs in by.items():
        tr = np.zeros(LEN)
        for e in evs:
            if k == "mew":
                continue
            add_at(tr, render_event(e), e["t"])
        tracks[k] = tr
        print(f"  rendered {k:9s} {len(evs):4d} events  {time.time() - t0:5.1f}s", flush=True)

    # ---- per-track tone shaping ----
    tracks["sham"] = tape_sat(peq(hp(tracks["sham"], 140), 2800, 1.5, 1.0), 1.3, 0.5)
    tracks["sham2"] = lp(hp(tracks["sham2"], 110), 6500)
    tracks["koto"] = hshelf(hp(tracks["koto"], 120), 6000, 1.5)
    tracks["shaku"] = peq(hp(tracks["shaku"], 200), 3500, 1.5, 1.2)
    tracks["bass"] = lp(hp(tracks["bass"], 28), 5000)
    tracks["kick"] = hp(tracks["kick"], 30)
    for k in ("chu", "chu_hi"):
        tracks[k] = peq(hp(tracks[k], 55), 350, -2.5, 1.0)
    tracks["odaiko"] = lshelf(hp(tracks["odaiko"], 38), 60, -2.0)
    tracks["shime"] = hp(tracks["shime"], 200)
    tracks["hat"] = hp(tracks["hat"], 6500)

    # ---- track compression + level calibration ----
    for k, tr in tracks.items():
        m = MIX[k]
        if "comp" in m:
            a = active_rms_db(tr)
            c, _ = compressor(tr[None, :], thresh_db=a + m["comp"][0], ratio=m["comp"][1], attack=0.002,
                              release=0.06, knee_db=4)
            tr = c[0]
        if "clip" in m and np.any(tr):
            a = active_rms_db(tr)
            lim, _ = limiter(tr[None, :], ceiling_db=a + m["clip"], lookahead_ms=1.0, release_ms=25)
            tr = lim[0]
        tracks[k] = tr * 10 ** ((m["lvl"] - active_rms_db(tr)) / 20) if np.any(tr) else tr
    GAP_G = gap_curve()
    kick_times = [e["t"] for e in by["kick"]]
    room_ir = make_ir(0.8, 0.7, 0.35, 1.2, 0.008, seed=3)
    hall_ir = make_ir(2.6, 2.2, 1.0, 3.6, 0.028, seed=7)
    dly_s = 3 * S16 / SR       # dotted 8th

    music = np.zeros((2, LEN)); drums = np.zeros((2, LEN)); bassbus = np.zeros((2, LEN))
    room_send = np.zeros((2, LEN)); hall_send = np.zeros((2, LEN)); dly_send = np.zeros((2, LEN))
    stems = {}
    for k, tr in tracks.items():
        if k == "mew":
            continue
        m = MIX[k]
        x = tr
        if k in AUTOMATION:
            x = x * automation_curve(AUTOMATION[k])
        if k != "sham":
            x = x * GAP_G
        if m["sc"] > 0:
            x = x * sidechain_env(kick_times, m["sc"])
        st = pan(x, m["pan"])
        if k == "sham":
            st = haas_widen(st, 11, 0.24)
        stems[k] = st
        room_send += st * m["room"]; hall_send += st * m["hall"]; dly_send += st * m["dly"]
        if k in ("sham", "sham2", "koto", "shaku"):
            music += st
        elif k == "bass":
            bassbus += st
        else:
            drums += st

    # mews: rendered per event with their own pan and distance
    for e in by.get("mew", []):
        x = I.render_mew(e["m0"], e["m1"], e["m2"], e["dur"], e["vel"])
        x = x * 10 ** ((MIX["mew"]["lvl"] - active_rms_db(x)) / 20) * e["vel"] / 0.5
        st = pan(x, e["pan"])
        if e.get("far"):
            st = lp(st, 3500) * 0.7
            wet = 1.0
        else:
            wet = 0.55
        tmp = np.zeros((2, LEN)); add_at(tmp, st, e["t"])
        music += tmp * (0.35 if e.get("far") else 1.0)
        hall_send += tmp * wet; dly_send += tmp * 0.3
        stems.setdefault("mew", np.zeros((2, LEN)))
        stems["mew"] += tmp

    SCR = os.environ.get("STEM_DUMP")
    if SCR:
        np.savez_compressed(SCR, **{k: v.astype(np.float32) for k, v in stems.items()})
    # ---- returns ----
    sc_ret = sidechain_env(kick_times, 0.35, rel=0.2)
    room = convolve_st(room_send, room_ir)
    room = lp(hp(room, 250), 9000) * 0.55 * sc_ret
    hall = convolve_st(hall_send, hall_ir)
    hall = lp(hp(hall, 220), 8000) * 0.42 * sc_ret
    dly = pingpong(dly_send, dly_s, fb=0.38, hp_f=450, lp_f=4500) * 0.45 * sc_ret
    hall += convolve_st(dly, hall_ir) * 0.15
    # returns also take the breath before the climax (but not the dry shamisen pickup)
    hall = haas_widen(hall, 17, 0.45); room = haas_widen(room, 7, 0.3)
    room *= GAP_G; hall *= gap_curve(-14.0); dly *= GAP_G

    # ---- bus processing ----
    # drums: parallel (NY) compression for punch
    drums_c, _ = compressor(drums, thresh_db=-24, ratio=5, attack=0.004, release=0.09, makeup_db=6)
    drums = drums + 0.35 * drums_c
    drums = tape_sat(drums, 1.2, 0.4)
    music, _ = compressor(music, thresh_db=-18, ratio=2.2, attack=0.012, release=0.14, makeup_db=1.0)
    bassbus = tape_sat(bassbus, 1.6, 0.6)
    bassbus = lp(bassbus, 4500)

    mix = drums + music + bassbus + room + hall + dly
    # keep the low end mono below 120 Hz
    lo = lp(lp(mix, 120), 120)
    lo_m = lo.mean(axis=0, keepdims=True)
    mix = mix - lo + lo_m

    # ---- master ----
    m = hp(mix, 25)
    m = peq(m, 320, -1.5, 0.9)
    m = hshelf(m, 11000, 1.5)
    m = lshelf(m, 70, 0.8)
    m, gr = compressor(m, thresh_db=-16, ratio=2.0, attack=0.02, release=0.16, makeup_db=0.0, knee_db=8)
    m = tape_sat(m, 1.1, 0.25)
    # end fade (tail)
    end_music = N_BARS * BAR
    m[:, end_music + int(0.35 * SR):] *= np.linspace(1, 0, LEN - end_music - int(0.35 * SR)) ** 2

    meter = pyln.Meter(SR)
    gain_db = 0.0
    pre = m / (np.max(np.abs(m)) + 1e-9)
    for it in range(8):
        x = pre * 10 ** (gain_db / 20)
        y, g = tp_limiter(x, ceiling_db=CEIL_TP - 0.15, lookahead_ms=1.5, release_ms=70)
        tp = true_peak_db(y)
        if tp > CEIL_TP:
            y *= 10 ** ((CEIL_TP - 0.05 - tp) / 20)
            tp = true_peak_db(y)
        L = meter.integrated_loudness(y.T)
        print(f"  master pass {it}: gain {gain_db:+.2f} dB -> {L:.2f} LUFS, TP {tp:.2f} dBTP, "
              f"max GR {-20 * np.log10(g.min()):.1f} dB", flush=True)
        if abs(L - TARGET_LUFS) < 0.15:
            break
        gain_db += (TARGET_LUFS - L) * 0.95
    y = fade(y, 0.0, 0.02)

    os.makedirs(OUT_DIR, exist_ok=True)
    wav = os.path.join(OUT_DIR, "THE_CATS_NEVER_DANCED_FINAL.wav")
    sf.write(wav, y.T, SR, subtype="PCM_24")
    if os.environ.get("MASTER_DUMP"):
        np.save(os.environ["MASTER_DUMP"], y.astype(np.float32)); np.save(os.environ["MASTER_DUMP"] + ".gr.npy", g.astype(np.float32))
    stats = dict(lufs_integrated=round(float(L), 2), true_peak_dbtp=round(float(tp), 2),
                 sample_peak_dbfs=round(float(20 * np.log10(np.max(np.abs(y)))), 2),
                 lra=round(float(meter.loudness_range(y.T)) if hasattr(meter, "loudness_range") else -1, 2),
                 duration_s=round(LEN / SR, 3))
    print("  wrote", wav, stats)
    export_beatmap(cues, stats)
    print(f"done in {time.time() - t0:.1f}s")


# --------------------------------------------------------------------------- #
# Beat map
# --------------------------------------------------------------------------- #
FPS = 60


def tf(t_s):
    return dict(time_s=round(t_s, 6), frame_exact=round(t_s * FPS, 4), frame=int(np.floor(t_s * FPS + 0.5 + 1e-9)))  # half-frames round up


def export_beatmap(cues, stats):
    sec_of_bar = {}
    for name, b0, b1, _ in SECTIONS:
        for b in range(b0, b1 + 1):
            sec_of_bar[b] = name
    beats = []
    for b in range(N_BARS):
        for k in range(4):
            t = T(b, 4 * k) / SR
            beats.append(dict(index=len(beats), bar=b + 1, beat=k + 1, downbeat=k == 0,
                              section=sec_of_bar[b], **tf(t)))
    sections = []
    for name, b0, b1, desc in SECTIONS:
        s, e = T(b0) / SR, T(b1 + 1) / SR
        sections.append(dict(name=name, bars=f"{b0 + 1}-{b1 + 1}", start=tf(s), end=tf(e),
                             length_s=round(e - s, 4), description=desc))
    sections[-1]["end_of_audio"] = tf(LEN / SR)
    cue_list = sorted([dict(bar=c["bar"] + 1, beat=round(c["pos16"] / 4 + 1, 3), kind=c["kind"],
                            label=c["label"], **tf(c["t"])) for c in cues],
                      key=lambda c: (c["time_s"], c["kind"]))
    meta = dict(title="THE CATS NEVER DANCED", file="THE_CATS_NEVER_DANCED_FINAL.wav",
                bpm=round(BPM, 6), bpm_exact="7200/53", time_signature="4/4", sample_rate=SR,
                fps=FPS, frames_per_beat=26.5, frames_per_bar=106, frames_per_16th=6.625,
                samples_per_16th=S16, seconds_per_beat=round(BEAT / SR, 6), seconds_per_bar=round(BAR / SR, 6),
                first_downbeat_s=0.0, bars=N_BARS, music_end_s=N_BARS * BAR / SR,
                audio_duration_s=round(LEN / SR, 4), total_frames=int(np.ceil(LEN / SR * FPS)),
                key="D miyako-bushi (D Eb G A Bb); dark section in G miyako-bushi", master=stats,
                notes="Bar downbeats fall on exact integer frames (every 106 frames). Beats alternate between "
                      "integer and half frames (26.5 frames each). 'frame' = nearest frame; 'frame_exact' "
                      "for sub-frame accuracy.")
    with open(os.path.join(OUT_DIR, "THE_CATS_NEVER_DANCED_beatmap.json"), "w") as f:
        json.dump(dict(meta=meta, sections=sections, beats=beats, cues=cue_list), f, indent=1)
    with open(os.path.join(OUT_DIR, "THE_CATS_NEVER_DANCED_beats.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["index", "bar", "beat", "downbeat", "section", "time_s", "frame_exact_60fps", "frame_60fps"])
        for b in beats:
            w.writerow([b["index"], b["bar"], b["beat"], int(b["downbeat"]), b["section"], b["time_s"],
                        b["frame_exact"], b["frame"]])
    with open(os.path.join(OUT_DIR, "THE_CATS_NEVER_DANCED_cues.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["time_s", "frame_60fps", "frame_exact_60fps", "bar", "beat", "kind", "label"])
        for c in cue_list:
            w.writerow([c["time_s"], c["frame"], c["frame_exact"], c["bar"], c["beat"], c["kind"], c["label"]])
    with open(os.path.join(OUT_DIR, "THE_CATS_NEVER_DANCED_sections.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["section", "bars", "start_s", "end_s", "start_frame_60fps", "end_frame_60fps", "description"])
        for s in sections:
            w.writerow([s["name"], s["bars"], s["start"]["time_s"], s["end"]["time_s"], s["start"]["frame"],
                        s["end"]["frame"], s["description"]])


if __name__ == "__main__":
    main()
