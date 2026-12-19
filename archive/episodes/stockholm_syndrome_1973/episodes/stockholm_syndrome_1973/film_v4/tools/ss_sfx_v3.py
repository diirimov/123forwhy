#!/usr/bin/env python3
"""STOCKHOLM SYNDROME — 1973, the full film V3 (0-60 s): the synthesised SFX stem, driven by the picture's own event lists.
(V3 = ss_sfx_v2.py + the 15-60 s vocabulary, rooms per event, beds per shot range and the "focus" events.)

Each section writes `sfx/events_{A..J}.json`: [{"t": s, "kind": "...", "desc": "...", "x": pan -1..1 (opt),
"g": dB trim (opt)}]. This tool turns every event into a sound with a synth chosen by keywords in its kind/desc, adds
the room (a short marble-hall reverb for the bank, a damp concrete room for the vault, open air for the square) and
beds (square air and traffic, hall room tone), and limits the stem against the music.

House rules (CLAUDE.md §7.8, §9; PRODUCTION_MEMORY): synthesised, subtle, NEVER voices (no screams, gasps, murmur or
breaths: the brief's "brief human reactions" are physical — bodies dropping, knees, shoes, cloth, a bag, a chair
knock), no grinding or scraping, nothing harsh (LP 8.5 kHz), HP 70 Hz. Deterministic (seeded noise).

Level rule: the music stays dominant. A down-only local limiter keeps every 0.4 s window of the stem at least
--margin LU under the (narration-mixed) music in the same window, plus --voice-extra LU under the narration line.
Inside the stop at 10.454 (the band drops out by design and the Syndrum fill plays) the doors may come up to
--stop-margin LU under.

V3 focus events (the brief: "Make the gunshot, breaking coffee cup and bank alarm slightly more audible while
preserving the approved music and narration balance"): those synths get --focus-db more gain, and the windows they
sound in may come up to --focus-margin LU under the music (instead of --margin). Nothing else changes level.

    python3 tools/ss_sfx_v3.py --music FILM_MIX_NOSFX.wav --out sfx_v3.wav [--report sfx/SFX_EVENTS.md]
"""
import argparse, glob, json, os, re
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--music', required=True, help='the music (+narration) mix the stem sits under')
ap.add_argument('--events', default=os.path.join(HERE, '..', 'sfx'), help='folder with events_*.json')
ap.add_argument('--margin', type=float, default=12.0, help='minimum LU under the music in any 0.4 s window')
ap.add_argument('--voice-extra', type=float, default=3.0, help='extra LU under the music while the narrator speaks')
ap.add_argument('--voice-end', type=float, default=3.15)
ap.add_argument('--stop-margin', type=float, default=6.0, help='margin inside the stop window (doors bang)')
ap.add_argument('--stop', type=float, nargs=2, default=[10.40, 10.66])
ap.add_argument('--master', type=float, default=8.0, help='overall dB trim before the limiter')
ap.add_argument('--report', default=None)
ap.add_argument('--focus-db', type=float, default=3.0, help='extra gain on the gunshots, the cup shatter and the alarm bell')
ap.add_argument('--focus-margin', type=float, default=9.0, help='LU under the music allowed while a focus event sounds')
ap.add_argument('--beds', default=os.path.join(HERE, '..', 'sfx', 'beds_v3.json'), help='[[a, b, room], ...] room tone per shot range')
A = ap.parse_args()
DUR = sf.info(A.music).duration
FOCUS_WIN = []   # (t0, t1) spans of the focus events

N = int(DUR * SR)
DRY = np.zeros((2, N))
ROOM = {k: np.zeros((2, N)) for k in ('hall', 'vault', 'street')}
rng = np.random.default_rng(1973)


# ---------------------------------------------------------------- primitives
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], btype='bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='highpass', fs=SR, output='sos'), x)


def noise(sec):
    return rng.standard_normal(max(1, int(sec * SR)))


def tt(sec):
    return np.arange(max(1, int(sec * SR))) / SR


def fade(x, a=0.002, r=0.01):
    n = len(x); e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na) ** 2
    if nr: e[-nr:] = np.minimum(e[-nr:], np.linspace(1, 0, nr) ** 2)
    return x * e


def db(v):
    return 10 ** (v / 20)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-12)


def decay(sec, tau):
    return np.exp(-tt(sec) / tau)


def mx(*xs):
    """sum sounds of different lengths (zero-padded)"""
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[:len(x)] += x
    return out


def hann(sec):
    return np.sin(np.linspace(0, np.pi, max(2, int(sec * SR)))) ** 2


def place(x, t, g_db, pan=0.0, room=None, send=0.0):
    """add mono x at time t (s), gain g_db, pan -1..1 (equal power); optional send (dB below dry) to a room."""
    i = int(round(t * SR)); x = x * db(g_db)
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if j <= i: return
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    seg = x[:j - i]
    DRY[0, i:j] += seg * np.cos(a); DRY[1, i:j] += seg * np.sin(a)
    if room:
        s = db(send)
        ROOM[room][0, i:j] += seg * np.cos(a) * s; ROOM[room][1, i:j] += seg * np.sin(a) * s


def thud(sec=0.18, f=90, tau=0.04, lpf=240):
    return norm(lp(noise(sec), lpf) * decay(sec, tau) + 0.7 * np.sin(2 * np.pi * f * tt(sec)) * decay(sec, tau * 1.3))


def tick(lo=1500, hi=4500, sec=0.02, tau=0.004):
    return norm(bp(noise(sec), lo, hi) * decay(sec, tau))


def ping(freqs, sec=0.35, tau=0.08):
    x = sum(np.sin(2 * np.pi * f * tt(sec) + k) * np.exp(-tt(sec) / (tau / (1 + 0.4 * k))) for k, f in enumerate(freqs))
    return norm(x)


def rustle(sec, lo=1400, hi=6000, rate=14, depth=0.8):
    """paper/cloth: band noise with an irregular flutter envelope"""
    n = int(sec * SR); u = tt(sec)
    fl = np.abs(np.convolve(rng.standard_normal(n), np.ones(int(SR / rate)) / int(SR / rate), 'same'))
    fl = fl / (fl.max() + 1e-9)
    return norm(bp(noise(sec), lo, hi) * ((1 - depth) + depth * fl) * hann(sec)[:n])


# ---------------------------------------------------------------- the sound library (one function per kind)
def s_step(ev, surf):
    """a footstep: heel click + body; surf = 'stone' (terrazzo, hall), 'street' (pavement), 'vault' (concrete)"""
    heavy = bool(re.search(r'heav|boot|man|gunman|stomp|run', ev['_s']))
    if surf == 'street':
        x = mx(0.55 * tick(700, 2600, 0.035, 0.008), thud(0.06, 120, 0.012, 300))
        return norm(x), -40 if not heavy else -37
    if surf == 'vault':
        return norm(mx(tick(500, 1800, 0.04, 0.01), 0.8 * thud(0.07, 100, 0.015))), -41
    hi = 3200 if heavy else 4200
    x = mx(tick(1200, hi, 0.03, 0.005), (0.8 if heavy else 0.4) * thud(0.05, 120 if heavy else 150, 0.01))
    return norm(x), -35 if heavy else -37


def s_door(ev):
    """bronze-and-glass doors flung open: the leaves hit the stops, the glass shivers, the street pours in"""
    out = []
    bang = mx(thud(0.34, 72, 0.06, 260), 0.5 * norm(bp(noise(0.12), 300, 1800) * decay(0.12, 0.02)))
    out.append((norm(bang), 0.0, -22))
    sh = norm(bp(noise(0.45), 1600, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * tt(0.45)))) * decay(0.45, 0.1))
    out.append((sh, 0.008, -35))
    out.append((ping([410, 1130, 2210], 0.5, 0.12), 0.004, -34))          # the bronze frame ringing
    u = np.linspace(0, 1, int(0.6 * SR))
    out.append((fade(norm(bp(noise(0.6), 200, 2200)) * (1 - np.exp(-u * 6)) * (1 - u) ** 1.5, 0.01, 0.1), 0.0, -37))
    return out


def s_door_rebound(ev):
    return [(norm(mx(thud(0.2, 80, 0.035, 240), 0.3 * tick(500, 1800, 0.05, 0.012))), 0.0, -30),
            (ping([430, 1180], 0.3, 0.07), 0.003, -40)]


def s_gun(ev):
    """one muffled round in a marble hall: crack, the room's boom, a short tail (the room bus adds the reverb)"""
    k = ev.get('_k', 0)
    crack = norm(bp(noise(0.05), 450, 5200) * decay(0.05, 0.006))
    boom = norm(lp(noise(0.28), 170) * decay(0.28, 0.05) + 0.8 * np.sin(2 * np.pi * 56 * tt(0.28)) * decay(0.28, 0.07))
    tail = norm(lp(noise(0.5), 1600) * decay(0.5, 0.12))
    g = -19 - 1.2 * k
    return [(crack, 0.0, g), (boom, 0.0, g), (tail, 0.006, g - 11)]


def s_casing(ev):
    """a brass casing: lands with a bright ping, then 2-3 shrinking bounces"""
    out = []; dt = 0.0; amp = 0.0
    f0 = 4100 + 300 * rng.random()
    for b in range(4):
        out.append((ping([f0 + 60 * b, f0 * 1.47 + 50 * b], 0.16 - 0.03 * b, 0.04 - 0.007 * b), dt, -38 + amp))
        dt += 0.11 * (0.62 ** b); amp -= 4
    return out


def s_plaster(ev):
    """plaster and dust pattering down from the ceiling for ~0.8 s"""
    out = [(fade(norm(bp(noise(0.9), 1500, 5000)) * np.linspace(1, 0, int(0.9 * SR)) ** 2, 0.01, 0.05), 0.0, -42)]
    for q in range(22):
        out.append((tick(600, 3000, 0.02, 0.003 + 0.004 * rng.random()), rng.random() * 0.8, -41 - 6 * rng.random()))
    return out


def s_paper(ev):
    s = ev['_s']
    if re.search(r'newspaper', s):
        if re.search(r'land|hit|floor|slap', s):
            return [(norm(bp(noise(0.08), 600, 3500) * decay(0.08, 0.015)), 0.0, -36),
                    (rustle(0.25, 1200, 5000, 20), 0.0, -40)]
        return [(rustle(0.45, 1000, 5500, 18), 0.0, -35)]
    if re.search(r'riffl|count|peel|flick', s):
        return [(rustle(0.08, 2000, 7000, 40, 0.5), 0.0, -39)]
    if re.search(r'stack|pile|lay|slid|brass|tray|tap|square', s):
        return [(norm(bp(noise(0.05), 700, 3200) * decay(0.05, 0.01)), 0.0, -38),
                (rustle(0.07, 1800, 6000, 30, 0.4), 0.0, -42)]
    if re.search(r'flutter|fall|float|scatter|cascade|sheets|papers|fly', s):
        return [(rustle(0.9, 1500, 6000, 10), 0.0, -39)]
    return [(rustle(0.18, 1500, 6000, 25), 0.0, -40)]


def s_cup(ev):
    s = ev['_s']
    if re.search(r'tip|slide|rattl|wobbl|saucer|clink', s) and not re.search(r'shatter|break|smash', s):
        return [(ping([2900, 4300], 0.12, 0.025), 0.0, -39), (tick(1800, 4500, 0.04, 0.01), 0.0, -42)]
    if re.search(r'splash|coffee|puddle|liquid', s):
        return [(norm(lp(noise(0.25), 900) * decay(0.25, 0.06)), 0.0, -37)]
    out = [(norm(bp(noise(0.08), 900, 6500) * decay(0.08, 0.012)), 0.0, -24),
           (ping([2630, 3890, 5170, 6720], 0.45, 0.09), 0.0, -27),
           (ping([3310, 4470, 6100], 0.3, 0.06), 0.014, -30),
           (norm(lp(noise(0.25), 900) * decay(0.25, 0.06)), 0.01, -36)]
    for k in range(9):
        out.append((ping([3000 + rng.random() * 3000, 5200 + rng.random() * 2000], 0.12, 0.025),
                    0.04 + k * 0.035 + rng.random() * 0.03, -36 - k * 0.8))
    return out


def s_shard(ev):
    return [(ping([3200 + 2500 * rng.random(), 5600 + 1500 * rng.random()], 0.1, 0.02), 0.0, -40)]


def s_body(ev):
    """a person dropping, knees on stone, a stumble, sitting down hard: low thud + a cloth swish before it"""
    s = ev['_s']
    big = bool(re.search(r'sit|fall|hard|body|stumbl|floor|drop', s))
    g = -31 if big else -35
    return [(rustle(0.14, 400, 2500, 30, 0.5), -0.05, g - 6),
            (thud(0.16 if big else 0.1, 95 if big else 125, 0.03 if big else 0.02), 0.0, g)]


def s_scuff(ev):
    """a shoe's short scuff on stone (short and soft; never a scrape)"""
    return [(norm(lp(bp(noise(0.07), 500, 2400) * hann(0.07), 1800)), 0.0, -41)]


def s_cloth(ev):
    s = ev['_s']
    dur = 0.35 if re.search(r'blanket|coat|rustl', s) else 0.2
    if re.search(r'breath|gasp|inhal|jump|start|shoulder', s):   # a body start (never a vocal breath)
        return [(rustle(0.16, 500, 3000, 35, 0.4), 0.0, -40), (thud(0.06, 160, 0.012), 0.03, -44)]
    return [(rustle(dur, 400, 3200, 12, 0.6), 0.0, -42)]


def s_stanchion(ev):
    """the brass queue post rocking on its base: a clank and a short ring"""
    return [(norm(mx(thud(0.08, 150, 0.015), 0.6 * tick(800, 3000, 0.03, 0.006))), 0.0, -33),
            (ping([620, 1710, 3150], 0.6, 0.14), 0.002, -35),
            (ping([640, 1750], 0.3, 0.07), 0.19, -42)]


def s_bag(ev):
    """a handbag hitting the floor; keys and coins spilling"""
    out = [(thud(0.12, 130, 0.025), 0.0, -34), (rustle(0.1, 500, 2500, 30, 0.4), -0.02, -42)]
    for k in range(5 if re.search(r'spill|coin|key|content', ev['_s']) else 0):
            out.append((ping([3600 + 1800 * rng.random(), 6100], 0.09, 0.02), 0.05 + 0.05 * k + 0.03 * rng.random(), -43))
    return out


def s_desk(ev):
    """the desk jolted / a chair knocked / a drawer or counter hit (knocks, never scrapes)"""
    return [(thud(0.12, 150, 0.022), 0.0, -32), (norm(bp(noise(0.05), 1500, 4500) * hann(0.05)), 0.004, -43)]


def s_typing(ev):
    """a burst of typewriter keys: n clacks on the 16ths (kind/desc may give n and dur)"""
    out = []
    m = re.search(r'(\d+)\s*(?:keys|clacks|strokes)', ev['_s'])
    n = int(m.group(1)) if m else int(ev.get('n', 5))
    gap = float(ev.get('gap', 0.1136))
    for k in range(n):
        out.append((norm(mx(tick(900, 3200, 0.025, 0.004), 0.35 * thud(0.025, 220, 0.005))), k * gap + 0.012 * (k % 2), -42))
    return out


def s_stamp(ev):
    return [(norm(mx(thud(0.08, 180, 0.012), 0.4 * tick(600, 2200, 0.03, 0.006))), 0.0, -35)]


def s_phone(ev):
    s = ev['_s']
    if re.search(r'ring', s):     # the score already rings the phones: add only the bell's hammer rattle, very low
        return [(norm(bp(noise(0.25), 2000, 4000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * tt(0.25)))) * hann(0.25)), 0.0, -46)]
    if re.search(r'dial', s):
        return [(norm(bp(noise(0.35), 600, 2400) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * tt(0.35))) * hann(0.35)), 0.0, -45)]
    return [(norm(mx(tick(700, 2600, 0.03, 0.006), 0.5 * thud(0.04, 200, 0.008))), 0.0, -40)]   # handset lifted/cradled


def s_car(ev):
    """a 1970s car passing: tyre hiss + engine, a pan sweep and a filter/pitch drop (Doppler-ish)"""
    dur = float(ev.get('dur', 1.2)); u = np.linspace(0, 1, int(dur * SR))
    prox = np.exp(-((u - 0.5) / 0.22) ** 2)
    f = 95 * (1.06 - 0.12 * u)
    eng = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    x = norm(bp(noise(dur), 250, 2400))[:len(u)] * 0.7 + norm(lp(eng * (1 + 0.03 * noise(dur)[:len(u)]), 500)) * 0.6
    x = norm(x * (0.15 + 0.85 * prox))
    p0 = float(ev.get('x0', ev.get('x', -0.8))); p1 = float(ev.get('x1', -p0 if p0 else 0.8))
    return 'sweep', x, p0, p1, -33 if re.search(r'bus|truck|tram', ev['_s']) else -35


def s_bus(ev):
    ev = dict(ev); ev.setdefault('dur', 1.6)
    k, x, p0, p1, g = s_car(ev)
    return k, norm(lp(x, 900) + 0.4 * x), p0, p1, -34


def s_pigeons(ev):
    """a few pigeons taking off: wingbeat bursts at ~9 Hz, band-passed"""
    out = []
    for b in range(int(ev.get('n', 3))):
        d = 0.55
        x = norm(bp(noise(d), 700, 3500) * np.clip(np.sin(2 * np.pi * (8.5 + b) * tt(d) + b), 0, 1) ** 3 * hann(d))
        out.append((x, 0.06 * b, -40 - 2 * b))
    return out


def s_bell(ev):
    """the bank's electric alarm bell: a hammer trilling on a gong at 32nd notes (17.6 Hz at 132 BPM), pitched on A
    minor chord tones (A5 E6 C7 E7) so it sits in the track's key; runs from the event's t to its 'end' (or the film
    end), band-limited to 7 kHz"""
    end = float(ev.get('end', min(DUR, ev['t'] + 1.45))); dur = max(0.05, end - ev['t'])   # V3: no 'end' = 1.45 s (V2 ran to the preview's end)
    n = int(dur * SR); u = np.arange(n) / SR
    rate = 132 / 60 * 8
    tone = (np.sin(2 * np.pi * 880 * u) + 0.7 * np.sin(2 * np.pi * 1318.5 * u + 1) + 0.45 * np.sin(2 * np.pi * 2093 * u + 2)
            + 0.3 * np.sin(2 * np.pi * 2637 * u + 3))
    ph = (u * rate) % 1.0
    strike = np.exp(-ph / 0.018) * 0.7 + 0.3
    x = norm(lp(tone * strike, 7000)) * np.minimum(1, u / 0.006)
    return [(fade(x, 0.002, 0.02), 0.0, -30)]


def s_thump(ev):
    """a muffled thump overhead (police on the roof), dust after it"""
    return [(thud(0.3, 62, 0.07), 0.0, -26),
            (fade(norm(bp(noise(0.35), 1800, 5000)) * np.linspace(1, 0, int(0.35 * SR)) ** 2, 0.01, 0.05), 0.05, -42)]


def s_clock(ev):
    return [(norm(tick(1800, 5000, 0.015, 0.003)), 0.0, -46)]


def s_lamp(ev):
    """a hanging lamp swinging / chain rattle after the shots"""
    return [(norm(bp(noise(0.3), 2500, 6000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 14 * tt(0.3)))) * hann(0.3)), 0.0, -45)]


def s_generic(ev):
    return [(norm(mx(tick(800, 3000, 0.03, 0.006), 0.4 * thud(0.05, 140, 0.01))), 0.0, -42)]


# ---------------------------------------------------------------- more synths for the agents' event vocabulary
def s_door_shove(ev):     # the push bars hit, the leaves start to swing, air
    u = np.linspace(0, 1, int(0.3 * SR))
    return [(norm(mx(tick(700, 2600, 0.04, 0.008), 0.6 * thud(0.06, 160, 0.012))), 0.0, -31),
            (fade(norm(bp(noise(0.3), 300, 2000)) * u * (1 - u) * 4, 0.01, 0.05), 0.0, -40)]


def s_glass(ev):          # the glass shivering in its frame
    return [(norm(bp(noise(0.4), 1600, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * tt(0.4)))) * decay(0.4, 0.09)), 0.0, -37)]


def s_door_tap(ev):
    return [(norm(mx(thud(0.1, 90, 0.02, 240), 0.3 * tick(500, 1800, 0.03, 0.008))), 0.0, -37)]


def s_casing_air(ev):     # the casing flicked out (a tiny ring in the air)
    f0 = 4300 + 250 * rng.random()
    return [(ping([f0, f0 * 1.47], 0.08, 0.02), 0.0, -45)]


def s_plaster_burst(ev):  # a round hitting the plaster ceiling: a dull crunch and a puff
    return [(norm(mx(thud(0.08, 140, 0.015, 600), 0.7 * norm(bp(noise(0.12), 700, 3500) * decay(0.12, 0.025)))), 0.0, -33),
            (fade(norm(bp(noise(0.4), 1500, 5000)) * np.linspace(1, 0, int(0.4 * SR)) ** 2, 0.01, 0.05), 0.02, -43)]


def s_metal(ev):          # gun handling: a metal clack, a sling rattle, leather
    return [(norm(mx(tick(1500, 5000, 0.02, 0.004), 0.5 * thud(0.03, 260, 0.006))), 0.0, -40),
            (norm(bp(noise(0.12), 2500, 6000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 22 * tt(0.12)))) * hann(0.12)), 0.02, -46),
            (rustle(0.15, 400, 2500, 30, 0.5), 0.0, -45)]


def s_coins(ev):
    out = []
    for k in range(7):
        out.append((ping([3800 + 2200 * rng.random(), 6200 + 900 * rng.random()], 0.1, 0.025), 0.03 * k + 0.04 * rng.random(), -42 - 0.6 * k))
    return out


def s_bag_slip(ev):
    return [(rustle(0.12, 500, 2500, 30, 0.4), 0.0, -43), (norm(tick(1800, 4500, 0.02, 0.004)), 0.03, -45)]


def s_rope(ev):           # brass hooks rattling on the posts
    return [(ping([1650, 2950], 0.12, 0.03), 0.0, -41), (ping([1720, 3100], 0.1, 0.025), 0.05, -43)]


def s_post_tip(ev):       # the post's heavy base rocking (a low knock, never a scrape)
    return [(norm(thud(0.1, 120, 0.02)), 0.0, -38), (ping([620, 1710], 0.2, 0.05), 0.0, -44)]


def s_stanchion_small(ev):
    return [(ping([640, 1750, 3200], 0.3, 0.07), 0.0, -40), (thud(0.05, 150, 0.01), 0.0, -40)]


def s_handset(ev):        # bakelite handset hitting the desk
    big = not re.search(r'bounce|second|settle', ev['_s'])
    return [(norm(mx(tick(800, 3200, 0.03, 0.006), 0.7 * thud(0.05, 210, 0.01))), 0.0, -34 if big else -40),
            (ping([2400, 3600], 0.25, 0.05), 0.004, -50)]


def s_cord(ev):
    return [(norm(bp(noise(0.15), 1500, 4000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 26 * tt(0.15)))) * hann(0.15)), 0.0, -46)]


def s_pen(ev):
    return [(norm(tick(1500, 4500, 0.02, 0.004)), 0.0, -44), (norm(tick(1200, 4000, 0.015, 0.003)), 0.07, -48)]


def s_crank(ev):          # adding machine: a ratchet (8 quick ticks) or the spring-back clack
    if re.search(r'return|back', ev['_s']):
        return [(norm(mx(tick(900, 3500, 0.025, 0.005), 0.4 * thud(0.03, 240, 0.006))), 0.0, -45)]
    return [(norm(tick(1200, 4200, 0.012, 0.0025)), 0.018 * k, -48) for k in range(8)]


def s_nail(ev):
    return [(norm(tick(1500, 4500, 0.012, 0.0025)), 0.0, -50)]


def s_writing(ev):        # pen or pencil on paper, soft, continuous to 'end'
    end = ev.get('end')
    m = re.search(r'(?:to|until|-)\s*(\d+\.\d+)', ev['desc'])
    if end is None and m: end = float(m.group(1))
    dur = min(1.6, max(0.3, (end or ev['t'] + 0.8) - ev['t']))
    x = bp(noise(dur), 2500, 7000) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 5.5 * tt(dur)))) * hann(dur)
    return [(norm(x), 0.0, -50)]


def s_typing_run(ev):     # continuous typing until 'end': soft keys on an irregular 16th grid
    m = re.search(r'until\s*(\d+\.\d+)', ev['desc']); end = float(ev.get('end', m.group(1) if m else ev['t'] + 1.0))
    out = []; t = 0.0; k = 0
    while ev['t'] + t < end - 0.05:
        out.append((norm(mx(tick(900, 3200, 0.025, 0.004), 0.35 * thud(0.025, 220, 0.005))), t, -48 - 2 * (k % 3 == 2)))
        t += 0.1136 * (0.5 if (k % 5) in (1, 3) else 1.0); k += 1
    return out


def s_bicycle(ev):        # a freewheel ticking past
    dur = 0.9; out = []
    for k in range(int(dur / 0.045)):
        out.append((norm(tick(2500, 6000, 0.01, 0.002)), k * 0.045, -50 + 6 * np.sin(np.pi * k * 0.045 / dur)))
    return out


def s_cup_rattle(ev):
    return [(ping([2900, 4300], 0.1, 0.02), 0.0, -40), (ping([3050, 4500], 0.08, 0.02), 0.045, -42), (ping([2950, 4380], 0.07, 0.02), 0.09, -44)]


def s_slosh(ev):
    return [(norm(lp(noise(0.2), 1100) * hann(0.2)), 0.0, -44)]


def s_spatter(ev):
    out = []
    for k in range(6):
        out.append((norm(lp(bp(noise(0.03), 300, 2500), 1500) * decay(0.03, 0.006)), 0.05 * k + 0.03 * rng.random(), -45))
    return out


def s_handle(ev):
    return [(ping([3400 + 300 * k, 5200], 0.06, 0.015), 0.07 * k, -44 - k) for k in range(4)]


def s_shards(ev):
    out = []
    for k in range(10):
        out.append((ping([3000 + rng.random() * 3000, 5200 + rng.random() * 2000], 0.1, 0.02), k * 0.04 + rng.random() * 0.03, -40 - k * 0.7))
    return out


def s_skip(ev):
    return []



# ---------------------------------------------------------------- V3: the 15-60 s vocabulary (vault, night, police, gas, press)
def s_vault_door(ev):
    """the vault's round steel door: on 'close'/'shut'/'slam' a deep boom with a low steel ring; on 'open'/'swing' the
    bolts' clunk and a slow air push (never a creak or a scrape)"""
    s = ev['_s']
    if re.search(r'open|swing|unlock', s):
        u = np.linspace(0, 1, int(0.9 * SR))
        air = fade(norm(lp(noise(0.9), 500)) * np.sin(np.pi * u) ** 1.5, 0.02, 0.1)
        return [(norm(mx(thud(0.25, 70, 0.05, 220), 0.4 * tick(600, 2200, 0.05, 0.01))), 0.0, -30), (air, 0.05, -36),
                (ping([196, 415, 733], 0.9, 0.3), 0.0, -42)]
    return [(norm(thud(0.6, 46, 0.12, 180)), 0.0, -22), (ping([110, 233, 392, 587], 1.6, 0.45), 0.0, -32),
            (norm(bp(noise(0.06), 400, 2200) * decay(0.06, 0.01)), 0.0, -32)]


def s_lock_wheel(ev):     # the locking wheel turned: a heavy ratchet, then the bolts seat
    out = [(norm(mx(tick(700, 2600, 0.03, 0.006), 0.5 * thud(0.04, 180, 0.008))), 0.07 * k, -38 - (k % 2)) for k in range(6)]
    out.append((norm(thud(0.2, 80, 0.04, 260)), 0.44, -32))
    return out


def s_leather(ev):        # the leather jacket: a heavier, lower rustle (no creak)
    s = ev['_s']; dur = 0.55 if re.search(r'off|remov|swing|drape|settl|place', s) else 0.3
    return [(rustle(dur, 250, 2200, 9, 0.6), 0.0, -40), (thud(0.08, 120, 0.02, 300), dur * 0.7, -46)]


def s_shiver(ev):         # a fine, fast tremble of cloth (very soft)
    d = float(ev.get('end', ev['t'] + 1.0)) - ev['t']; d = max(0.2, min(d, 3.0))
    return [(rustle(d, 600, 3000, 26, 0.7), 0.0, -50)]


def s_cards(ev):
    s = ev['_s']
    if re.search(r'shuffl|riffl', s):
        return [(tick(1500, 5000, 0.012, 0.002), 0.018 * k, -44 - 0.2 * k) for k in range(18)]
    return [(norm(mx(tick(1200, 5200, 0.025, 0.004), 0.5 * thud(0.04, 220, 0.008, 900))), 0.0, -38)]


def s_pour(ev):           # coffee from a thermos into a cup: a bubbling, rising tone
    d = max(0.3, min(float(ev.get('end', ev['t'] + 0.9)) - ev['t'], 3.0)); n = int(d * SR); u = tt(d)
    am = 0.55 + 0.45 * np.abs(np.convolve(rng.standard_normal(n), np.ones(int(SR / 16)) / int(SR / 16), 'same')) * 3
    f = 380 + 260 * u / d
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return [(fade(norm(bp(noise(d), 300, 1800) * am + tone), 0.03, 0.08), 0.0, -42)]


def s_lighter(ev):        # a lighter: the wheel click and a soft flame breath
    return [(tick(2000, 6000, 0.02, 0.004), 0.0, -40), (fade(norm(bp(noise(0.3), 250, 1400)) * hann(0.3), 0.01, 0.05), 0.03, -44)]


def s_car_door(ev):
    return [(norm(mx(thud(0.22, 68, 0.05, 240), 0.4 * tick(900, 3000, 0.03, 0.006))), 0.0, -30)]


def s_rifle(ev):          # a rifle bolt worked / a magazine seated: two metal clacks
    return [(norm(mx(tick(900, 4200, 0.03, 0.005), 0.4 * ping([1240, 2930], 0.05, 0.012))), 0.0, -37),
            (norm(mx(tick(800, 3800, 0.03, 0.005), 0.4 * ping([1180, 2710], 0.05, 0.012))), 0.11, -38)]


def s_drill(ev):          # a concrete drill heard through the slab: a muffled low hammering (nothing above 1.2 kHz)
    d = max(0.3, min(float(ev.get('end', ev['t'] + 1.0)) - ev['t'], 4.0)); u = tt(d)
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 33 * u))
    return [(fade(norm(lp(lp(noise(d), 1200) * am, 900)), 0.04, 0.1), 0.0, -40)]


def s_dial(ev):           # the dial itself is in the music (the rotary dial on the 16th grid): a tiny plastic tick only
    return [(tick(1800, 5000, 0.012, 0.002), 0.0, -50)]


def s_pickup(ev):         # the bakelite handset lifted: a clack, the cord
    return [(norm(mx(tick(600, 2600, 0.04, 0.008), 0.5 * thud(0.05, 200, 0.01))), 0.0, -40), (rustle(0.2, 800, 3000, 20, 0.5), 0.03, -48)]


def s_gas(ev):            # tear gas jetting in through the drilled holes: a soft, swelling hiss (LP 5 kHz)
    d = max(0.4, min(float(ev.get('end', ev['t'] + 1.6)) - ev['t'], 6.0)); u = np.linspace(0, 1, int(d * SR))
    env = np.minimum(1, u * d / 0.08) * (1 - u) ** 0.6
    return [(fade(norm(lp(bp(noise(d), 700, 5000), 5000)) * env, 0.005, 0.1), 0.0, -36),
            (norm(thud(0.12, 90, 0.02, 300)), 0.0, -38)]


def s_gun_floor(ev):      # the submachine gun laid / pushed on the concrete: a few metal knocks, a short slide
    return [(norm(mx(thud(0.08, 140, 0.015), 0.6 * tick(900, 3600, 0.04, 0.008))), 0.0, -33),
            (norm(mx(thud(0.06, 160, 0.012), 0.5 * tick(1000, 3400, 0.03, 0.006))), 0.09, -38),
            (norm(lp(bp(noise(0.25), 500, 2400) * hann(0.25), 2000)), 0.12, -44)]


def s_shutter(ev):        # a 1970s SLR: the mirror slap and the shutter, then the lever
    return [(tick(1200, 5200, 0.018, 0.003), 0.0, -40), (tick(900, 4200, 0.02, 0.004), 0.028, -41),
            (norm(bp(noise(0.08), 1500, 4500) * np.abs(np.sin(2 * np.pi * 60 * tt(0.08)))), 0.12, -48)]


def s_flash(ev):          # a flash firing: a soft pop (no whine)
    return [(norm(mx(bp(noise(0.03), 800, 4000) * decay(0.03, 0.005), 0.5 * thud(0.04, 180, 0.008))), 0.0, -42)]


def s_cuffs(ev):          # handcuffs closing: a short metal ratchet and a jingle
    return [(tick(1500, 5000, 0.012, 0.002), 0.012 * k, -44) for k in range(5)] + [(ping([2400, 3700], 0.15, 0.04), 0.07, -44)]


def s_siren(ev):          # a distant two-tone siren on A4/E5 (in the track's key), low-passed, far away
    d = max(0.5, min(float(ev.get('end', ev['t'] + 2.0)) - ev['t'], 6.0)); u = tt(d)
    f = np.where((u // 0.55) % 2 == 0, 440.0, 659.3)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return [(fade(norm(lp(x, 2200)), 0.2, 0.3), 0.0, -48)]


def s_engine(ev):         # a car or van engine idling / pulling away (low, outdoors)
    d = max(0.4, min(float(ev.get('end', ev['t'] + 1.5)) - ev['t'], 5.0)); u = tt(d)
    x = lp(noise(d), 260) * (0.7 + 0.3 * np.sin(2 * np.pi * 22 * u)) + 0.4 * np.sin(2 * np.pi * 44 * u)
    return [(fade(norm(x), 0.1, 0.2), 0.0, -40)]

# ---------------------------------------------------------------- routing: the KIND decides (tokens of the agents'
# snake_case kinds); the description only refines a few synths and is a word-bounded fallback for unknown kinds
KIND = [  # (all of these tokens in the kind) -> synth, checked in order
    (('ambience',), s_skip), (('reverb',), s_skip), (('silence',), s_skip), (('cough',), s_cloth), (('voice',), s_skip),
    (('vault', 'door'), s_vault_door), (('vault',), s_vault_door), (('lock', 'wheel'), s_lock_wheel), (('wheel',), s_lock_wheel), (('bolts',), s_lock_wheel),
    (('car', 'door'), s_car_door), (('van', 'door'), s_car_door), (('siren',), s_siren), (('engine',), s_engine),
    (('rifle',), s_rifle), (('bolt',), s_rifle), (('drill',), s_drill), (('dial',), s_dial),
    (('phone', 'pickup'), s_pickup), (('pickup',), s_pickup), (('lift', 'handset'), s_pickup),
    (('gas',), s_gas), (('hiss',), s_gas), (('canister',), s_gas), (('gun', 'floor'), s_gun_floor), (('gun', 'down'), s_gun_floor), (('gun', 'slide'), s_gun_floor),
    (('shutter',), s_shutter), (('camera',), s_shutter), (('flashbulb',), s_flash), (('flash',), s_flash), (('cuffs',), s_cuffs), (('handcuff',), s_cuffs),
    (('leather',), s_leather), (('jacket',), s_leather), (('shiver',), s_shiver), (('tremble',), s_shiver),
    (('card',), s_cards), (('cards',), s_cards), (('pour',), s_pour), (('thermos',), s_pour), (('lighter',), s_lighter), (('match',), s_lighter),
    (('alarm',), s_bell),
    (('door', 'rebound'), s_door_rebound), (('door', 'tap'), s_door_tap), (('door', 'slam'), s_door),
    (('door', 'shove'), s_door_shove), (('door',), s_door), (('glass',), s_glass),
    (('gunshot',), s_gun), (('casing', 'eject'), s_casing_air), (('casing',), s_casing),
    (('plaster', 'burst'), s_plaster_burst), (('plaster',), s_plaster), (('gun',), s_metal),
    (('stanchion', 'bounce'), s_stanchion_small), (('stanchion',), s_stanchion), (('post',), s_post_tip), (('rope',), s_rope),
    (('coins',), s_coins), (('bag', 'slip'), s_bag_slip), (('bag',), s_bag),
    (('handset',), s_handset), (('cord',), s_cord), (('pen', 'drop'), s_pen),
    (('pen',), s_writing), (('pencil',), s_writing), (('typewriter',), s_typing_run), (('typing',), s_typing),
    (('crank',), s_crank), (('nail',), s_nail), (('stamp',), s_stamp),
    (('cup', 'shatter'), s_cup), (('cup', 'rattle'), s_cup_rattle), (('cup', 'slide'), s_cup_rattle),
    (('coffee', 'slosh'), s_slosh), (('coffee', 'spatter'), s_spatter), (('coffee', 'splash'), s_slosh),
    (('shards',), s_shards), (('shard',), s_shard), (('handle',), s_handle), (('cup',), s_cup),
    (('newspaper',), s_paper), (('paper',), s_paper), (('note',), s_paper), (('notes',), s_paper),
    (('banknote',), s_paper), (('bundle',), s_paper), (('stack',), s_paper),
    (('pigeon',), s_pigeons), (('bicycle',), s_bicycle), (('bus',), s_bus), (('car',), s_car),
    (('thump',), s_thump), (('clock',), s_clock), (('lamp',), s_lamp),
    (('chair',), s_desk), (('jolt', 'cloth'), s_cloth),
    (('footstep',), 'step'), (('heel', 'step'), 'step'), (('step',), 'step'),
    (('scuff',), s_scuff), (('shuffle',), s_scuff), (('skid',), s_scuff), (('scrape',), s_scuff), (('drag',), s_scuff),
    (('chair',), s_desk), (('desk',), s_desk), (('jolt',), s_body), (('body',), s_body),
    (('blanket',), s_cloth), (('cloth',), s_cloth),
]
DESC = [  # fallback on the description, word-bounded
    (r'\bshots?\b|\bgunfire\b', s_gun), (r'\bdoors?\b', s_door), (r'\bpaper|\bnotes?\b', s_paper), (r'\bcup\b', s_cup),
    (r'\bknee|\bfall|\bdrop', s_body), (r'\brustl|\bsleeve|\bcoat\b|\bjacket\b', s_cloth),
]


def route(ev):
    toks = set(re.split(r'[_\s\-]+', ev.get('kind', '').lower()))
    for need, fn in KIND:
        if all(n in toks for n in need): return fn
    for pat, fn in DESC:
        if re.search(pat, ev['_s']): return fn
    return s_generic


def section_of(src, t, ev=None):
    """which room/surface an event lives in: the event's own 'room' (hall | vault | street) wins; else by section
    (A: vault; B: street then hall; C, D: hall; E: hall; F, G, H, J: vault; I: vault then the square)"""
    r = (ev or {}).get('room')
    if r in ('hall', 'vault', 'street'): return r, {'hall': 'stone', 'vault': 'vault', 'street': 'street'}[r]
    if src == 'A': return 'vault', 'vault'
    if src == 'B': return ('street', 'street') if t < 7.2727 else ('hall', 'stone')
    if src in ('C', 'D', 'E'): return 'hall', 'stone'
    return 'vault', 'vault'


# balance trims (dB), set by measuring each section's stem against the music (tools: the report's margins)
SYN_TRIM = {'s_bell': 3.0, 'step': 2.0, 's_stamp': 2.0, 's_typing_run': 3.0}
SEC_TRIM = {'A': 0.0, 'B': 2.0, 'C': 3.0, 'D': 0.0}
FOCUS = ('s_gun', 's_bell', 's_shards')   # + s_cup when it shatters (V3: "slightly more audible")


def render_event(ev, src):
    ev['_s'] = (ev.get('kind', '') + ' ' + ev.get('desc', '')).lower()
    room, surf = section_of(src, ev['t'], ev)
    pan = float(ev.get('x', ev.get('pan', 0.0)))
    fn0 = route(ev)
    trim = float(ev.get('g', 0.0)) + SEC_TRIM.get(src, 0.0) + (5.0 if src == 'B' and ev['t'] >= 7.2727 else 0.0) + SYN_TRIM.get(fn0 if isinstance(fn0, str) else fn0.__name__, 0.0)
    fn = route(ev)
    if fn == 'step':
        x, g = s_step(ev, surf)
        if re.search(r'distant|far\b|\(far', ev['_s']): g -= 6
        if re.search(r'soft', ev['_s']): g -= 3
        place(x, ev['t'], g + trim, pan, room, -8 if room == 'hall' else -12)
        if re.search(r'brake|skid', ev['_s']):
            for x2, dt, g2 in s_scuff(ev): place(x2, ev['t'] + dt + 0.03, g2 + trim, pan, room, -10)
        return 'step'
    r = fn(ev)
    nm = fn.__name__
    if nm in FOCUS or (nm == 's_cup' and re.search(r'shatter|break|smash', ev['_s'])):
        trim += A.focus_db
        span = 0.5
        if nm == 's_bell': span = max(0.1, float(ev.get('end', ev['t'] + 0.5)) - ev['t'])
        FOCUS_WIN.append((ev['t'] - 0.02, ev['t'] + span))
    send = {'hall': -6, 'vault': -12, 'street': -18}[room]
    if fn is s_gun: send = 0
    if fn is s_bell: send = -10
    if re.search(r'distant|far back|muffled|very soft|quiet', ev['_s']): trim -= 5
    if isinstance(r, tuple) and r[0] == 'sweep':
        _, x, p0, p1, g = r
        steps = 10; n = len(x)
        for q, pn in enumerate(np.linspace(p0, p1, steps)):
            y = np.zeros(n); seg = slice(q * n // steps, (q + 1) * n // steps); y[seg] = x[seg]
            place(y, ev['t'] - 0.5 * len(x) / SR, g + trim, pn, 'street', -20)   # the event time is the pass's centre
        return fn.__name__
    for x, dt, g in r:
        place(x, ev['t'] + dt, g + trim, pan + 0.05 * rng.standard_normal(), room, send)
    return fn.__name__


# ---------------------------------------------------------------- read the events (a list, or {"events": [...]})
events = []
for f in sorted(glob.glob(os.path.join(A.events, 'events_*.json'))):
    src = os.path.basename(f)[7:-5].upper()
    d = json.load(open(f))
    if isinstance(d, dict): d = d.get('events', [])
    for ev in d:
        if not isinstance(ev, dict) or 't' not in ev: continue
        if not (0 <= float(ev['t']) < DUR): continue
        ev = dict(ev); ev['t'] = float(ev['t']); ev.setdefault('desc', '')
        events.append((src, ev))
# number the gunshots so successive rounds step down a little
k = 0
for src, ev in sorted(events, key=lambda e: e[1]['t']):
    if 'gunshot' in ev.get('kind', '').lower():
        ev['_k'] = k; k += 1
log = []
for src, ev in sorted(events, key=lambda e: e[1]['t']):
    synth = render_event(ev, src)
    log.append((ev['t'], src, ev.get('kind', ''), synth, ev.get('desc', '')))

# ---------------------------------------------------------------- beds: the square's air and traffic, hall room tone, vault hush
def bed(a, b, x, g, room=None):
    n = int((b - a) * SR); x = x[:n]
    place(fade(norm(x), 0.03, 0.03), a, g, 0.0, room, -14 if room else 0)


def stereo_bed(a, b, lo, hi, g, lpf=None):
    for pan in (-0.7, 0.7):
        x = bp(noise(b - a), lo, hi)
        if lpf: x = lp(x, lpf)
        place(fade(norm(x), 0.03, 0.03), a, g, pan)


CUT_STREET, CUT_HALL = 5.4545, 7.2727
stereo_bed(0.0, CUT_STREET, 60, 400, -50)                       # the vault: a low ventilation hush
stereo_bed(CUT_STREET, CUT_HALL, 200, 2500, -42)                 # the square's air
place(fade(norm(hp(lp(noise(CUT_HALL - CUT_STREET), 150), 60)), 0.05, 0.05), CUT_STREET, -38, 0.5)   # distant traffic rumble
stereo_bed(CUT_HALL, 10.4545, 150, 1800, -49)                   # the hall's room tone
stereo_bed(10.4545, 15.0, 150, 1800, -50)
BED_KIND = {'vault': (60, 400, -50), 'hall': (150, 1800, -50), 'street': (200, 2500, -43), 'gas': (60, 400, -50)}
if os.path.exists(A.beds):
    for a_, b_, kind in json.load(open(A.beds)):
        a_, b_ = max(15.0, float(a_)), min(DUR, float(b_))
        if b_ - a_ < 0.05: continue
        lo, hi, g_ = BED_KIND.get(kind, BED_KIND['vault'])
        stereo_bed(a_, b_, lo, hi, g_)
        if kind == 'street':
            place(fade(norm(hp(lp(noise(b_ - a_), 150), 60)), 0.05, 0.05), a_, -40, 0.5)
else:
    stereo_bed(15.0, DUR, 60, 400, -50)


# ---------------------------------------------------------------- rooms
def ir(rt60, sec, lpf, pre=0.012, er=()):
    n = int(sec * SR); u = np.arange(n) / SR
    out = np.zeros((2, n))
    for c in range(2):
        x = np.random.default_rng(77 + c).standard_normal(n) * np.exp(-6.91 * u / rt60)
        x = lp(x, lpf, 2)
        x[:int(pre * SR)] = 0
        for d, a in er:
            j = int((d + 0.002 * c) * SR)
            if j < n: x[j] += a
        out[c] = x / np.sqrt(np.sum(x ** 2))
    return out


IRS = {'hall': ir(1.35, 1.8, 3800, 0.014, ((0.019, 0.5), (0.031, 0.35), (0.047, 0.25))),
       'vault': ir(0.55, 0.8, 2500, 0.006, ((0.009, 0.4), (0.014, 0.3))),
       'street': ir(0.9, 1.2, 3000, 0.03, ((0.06, 0.2),))}
WET = {'hall': 0.55, 'vault': 0.35, 'street': 0.25}
st = DRY.copy()
for k, bus in ROOM.items():
    for c in range(2):
        st[c] += WET[k] * fftconvolve(bus[c], IRS[k][c])[:N]
st = st.T
st = hp(st.T, 70, 4).T
st = lp(st.T, 8500, 2).T
st *= db(A.master)

# ---------------------------------------------------------------- the level rule: a down-only local limiter vs the music
m, msr = sf.read(A.music, always_2d=True)
assert msr == SR
m = m[:N]
meter = pyln.Meter(SR, block_size=0.4)
hop = 0.05; win = 0.4
ts = np.arange(0, DUR - win + 1e-9, hop)
need = np.zeros(len(ts))
for q, t0 in enumerate(ts):
    a = int(round(t0 * SR)); b = a + int(win * SR) + 1
    if np.sqrt(np.mean(st[a:b] ** 2)) < 1e-6: continue
    lm, ls = meter.integrated_loudness(m[a:b]), meter.integrated_loudness(st[a:b])
    if not np.isfinite(ls): continue
    margin = A.margin
    if t0 + win > A.stop[0] and t0 < A.stop[1]: margin = A.stop_margin
    elif t0 < A.voice_end: margin = A.margin + A.voice_extra
    elif any(t0 + win > f0 and t0 < f1 for f0, f1 in FOCUS_WIN): margin = A.focus_margin
    need[q] = min(0.0, (lm - ls) - margin)         # dB to remove (<= 0)
# gain curve per sample: each window's reduction applies to its whole span; take the min; smooth with a fast attack
g = np.zeros(N)
for q, t0 in enumerate(ts):
    if need[q] < 0:
        a = int(round(t0 * SR)); b = a + int(win * SR) + 1
        g[a:b] = np.minimum(g[a:b], need[q])
# smooth: 10 ms look-ahead attack, 120 ms release (backward/forward minimum filter then a one-pole)
from scipy.ndimage import minimum_filter1d, uniform_filter1d
g = minimum_filter1d(g, int(0.02 * SR))
g = uniform_filter1d(g, int(0.02 * SR))
st *= db(g)[:, None]
# verify
worst = 99.0; wt = 0
for t0 in np.arange(0, DUR - win, 0.1):
    a = int(round(t0 * SR)); b = a + int(win * SR) + 1
    if np.sqrt(np.mean(st[a:b] ** 2)) < 1e-6: continue
    d = meter.integrated_loudness(m[a:b]) - meter.integrated_loudness(st[a:b])
    lim = A.stop_margin if (t0 + win > A.stop[0] and t0 < A.stop[1]) else (A.focus_margin if any(t0 + win > f0 and t0 < f1 for f0, f1 in FOCUS_WIN) else A.margin)
    if d - lim < worst: worst, wt = d - lim, t0
pk = np.max(np.abs(st))
print(f'SFX V3 stem: {len(log)} events, integrated {pyln.Meter(SR).integrated_loudness(st):.1f} LUFS, '
      f'peak {20*np.log10(pk + 1e-12):.1f} dBFS, max limiter cut {g.min():.1f} dB, '
      f'closest window {worst:+.1f} LU vs its rule at {wt:.2f} s')
unmatched = [l for l in log if l[3] == 'generic']
if unmatched:
    print('generic (unmatched) events:'); [print('  ', l) for l in unmatched]
sf.write(A.out, st.astype(np.float32), SR, subtype='FLOAT')
if A.report:
    with open(A.report, 'w') as f:
        f.write('# Film V3 SFX: the events and the synth that voiced each one\n\n'
                'Generated by `tools/ss_sfx_v3.py` from `sfx/events_*.json`. No voices: human reactions are physical.\n\n'
                '| t (s) | section | kind | synth | picture |\n|---:|---|---|---|---|\n')
        for t, src, kind, synth, desc in log:
            f.write(f'| {t:.3f} | {src} | {kind} | {synth} | {desc} |\n')
    print('report ->', A.report)
