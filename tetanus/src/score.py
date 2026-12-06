"""TETANUS — THE DEADLY SMILE : full score (136 BPM, E harmonic minor, 37 bars).

Every event is placed on the 16th grid and humanised afterwards.
Positions: (bar, pos16). Pitches: MIDI.

SECTIONS (bar: seconds)
  INTRO   bars 0-1   0.00 - 3.53   hook on dulcimer + heartbeat, space for narration
  GROOVE  bars 2-7   3.53 - 14.12  four-on-floor + oom-pah offbeat bass, fiddle hook
  VARY    bars 8-15  14.12 - 28.24 B-theme, blacksmith tinks, tambourine, pings
  CLENCH  bars 16-21 28.24 - 38.82 rolling bass, spiccato ostinato, SIGNATURE combos
  DROP    bars 22-29 38.82 - 52.94 full hook x2, harmony fiddle, signature every 2 bars
  RIGOR   bars 30-36 52.94 - 65.29 motif development, final cadence -> loops to intro
"""
import numpy as np
from dsp import SIX, BAR, t16

# --------------------------------------------------------------------------
# themes  (pos16, dur16, midi)
# --------------------------------------------------------------------------
CALL_A = [(0, 3, 76), (3, 3, 76), (6, 2, 76), (8, 4, 83), (12, 2, 81), (14, 2, 79)]
CALL_B = [(0, 2, 78), (2, 2, 79), (4, 2, 78), (6, 2, 75), (8, 4, 76)]
ANS_A = [(0, 3, 76), (3, 3, 76), (6, 2, 76), (8, 4, 88), (12, 2, 87), (14, 2, 84)]
ANS_B = [(0, 2, 83), (2, 2, 81), (4, 2, 79), (6, 2, 78), (8, 4, 76)]

B1 = [(0, 2, 84), (2, 2, 83), (4, 2, 81), (6, 2, 76), (8, 2, 81), (10, 2, 83), (12, 4, 84)]
B2 = [(0, 2, 83), (2, 2, 81), (4, 2, 79), (6, 2, 83), (8, 4, 76)]
B3 = [(0, 2, 81), (2, 2, 78), (4, 2, 74), (6, 2, 78), (8, 2, 81), (10, 2, 83), (12, 2, 84),
      (14, 2, 86)]
B4 = [(0, 4, 87), (4, 2, 84), (6, 2, 81), (8, 4, 83)]

DEV1 = [(0, 3, 71), (3, 3, 71), (6, 2, 71), (8, 4, 79), (12, 2, 78), (14, 2, 76)]
DEV2 = [(0, 3, 72), (3, 3, 72), (6, 2, 72), (8, 4, 81), (12, 2, 79), (14, 2, 78)]
DEV3 = [(0, 3, 75), (3, 3, 75), (6, 2, 75), (8, 4, 83), (12, 2, 81), (14, 2, 78)]
DEV4 = [(0, 3, 76), (3, 3, 76), (6, 2, 76), (8, 4, 83)]

OST = {
    "Em": [76, 76, 71, 76, 77, 76, 71, 76, 79, 77, 76, 75, 76, 71, 72, 71],
    "C": [76, 76, 72, 76, 77, 76, 72, 76, 79, 77, 76, 74, 72, 71, 72, 76],
    "B7": [75, 75, 71, 75, 76, 75, 71, 75, 78, 76, 75, 72, 75, 71, 69, 71],
}

ROOT = {"Em": 40, "B7": 35, "C": 36, "Am": 33, "D": 38}
TRIAD = {"Em": [64, 67, 71], "B7": [63, 66, 69], "C": [64, 67, 72], "Am": [64, 69, 72],
         "D": [66, 69, 74]}
SCALE = [64, 66, 67, 69, 71, 72, 75]  # E harmonic minor pitch classes from E4

# chord per half bar (bar -> (first half, second half))
CHORDS = {}
HOOK_CH = {"CALL_A": ("Em", "Em"), "CALL_B": ("B7", "Em"), "ANS_A": ("C", "C"),
           "ANS_B": ("B7", "Em")}
LEAD_PLAN = {  # bar -> phrase name (fiddle lead), dulcimer intro separately
    0: "CALL_A", 1: "CALL_B",
    2: "CALL_A", 3: "CALL_B", 4: "ANS_A", 5: "ANS_B", 6: "CALL_A", 7: "CALL_B",
    8: "B1", 9: "B2", 10: "B3", 11: "B4", 12: "B1", 13: "B2", 14: "B3", 15: "B4",
    16: "OST_Em", 17: "OST_C", 18: "OST_Em", 19: "OST_B7", 20: "OST_C", 21: "BUILD",
    22: "CALL_A", 23: "CALL_B", 24: "ANS_A", 25: "ANS_B",
    26: "CALL_A", 27: "CALL_B", 28: "ANS_A", 29: "ANS_B",
    30: "DEV1", 31: "DEV2", 32: "DEV3", 33: "DEV4", 34: "ANS_A", 35: "ANS_B", 36: "END",
}
PHRASES = {"CALL_A": CALL_A, "CALL_B": CALL_B, "ANS_A": ANS_A, "ANS_B": ANS_B, "B1": B1,
           "B2": B2, "B3": B3, "B4": B4, "DEV1": DEV1, "DEV2": DEV2, "DEV3": DEV3, "DEV4": DEV4}
B_CH = {"B1": ("Am", "Am"), "B2": ("Em", "Em"), "B3": ("D", "D"), "B4": ("B7", "B7")}
DEV_CH = {"DEV1": ("Em", "Em"), "DEV2": ("Am", "Am"), "DEV3": ("B7", "B7"), "DEV4": ("Em", "B7")}
for b, ph in LEAD_PLAN.items():
    if ph in HOOK_CH:
        CHORDS[b] = HOOK_CH[ph]
    elif ph in B_CH:
        CHORDS[b] = B_CH[ph]
    elif ph in DEV_CH:
        CHORDS[b] = DEV_CH[ph]
    elif ph.startswith("OST_"):
        c = ph[4:]
        CHORDS[b] = (c, c)
    elif ph == "BUILD":
        CHORDS[b] = ("B7", "B7")
    elif ph == "END":
        CHORDS[b] = ("Em", "Em")

SIG_BARS = [17, 19, 23, 25, 27, 29, 33]      # full signature at pos 12 of these bars
SECTIONS = [(0, "INTRO - motif + space for narration"), (2, "GROOVE - infectious dance groove"),
            (8, "VARY - B-theme, new percussion"), (16, "CLENCH - rhythm intensifies, signature hits"),
            (22, "DROP - strongest section, full hook"), (30, "RIGOR - motif development + ending")]


def T(bar, pos):
    return t16(bar * 16 + pos)


def diatonic_below(m, steps=2):
    pcs = [p % 12 for p in SCALE]
    cand = [x for x in range(m - 12, m) if x % 12 in pcs]
    cand.sort(reverse=True)
    return cand[steps - 1]


# --------------------------------------------------------------------------
def build(seed=2026):
    rng = np.random.default_rng(seed)
    hj = lambda ms: rng.normal(0, ms / 1000.0)          # timing humanise
    E = {k: [] for k in ["fiddle", "fiddle2", "drone", "dulcimer", "pizz", "cello_pizz", "bass",
                         "kick", "clap", "frame", "snare", "hat", "ohat", "shaker", "tamb",
                         "cymbal", "anvil", "tink", "ping", "inhale", "chatter", "heart", "boom"]}
    M = []   # sync markers: (time, category, label)

    def mark(t, cat, label):
        M.append((round(t, 4), cat, label))

    # ======================= LEAD (fiddle) + phrases =========================
    def play_phrase(bar, notes, inst="fiddle", vel=0.85, octave=0, ornament=False, art_map=None,
                    harmony=False, mark_notes=True):
        prev = None
        for i, (p, d, m) in enumerate(notes):
            m = m + 12 * octave
            if harmony:
                m = diatonic_below(m, 3)    # a diatonic third below
            t = T(bar, p) + hj(6)
            stutter = d == 3 or (p in (0, 3, 6) and i < 3 and notes[0][1] == 3)
            leap = d == 4 and p == 8
            if art_map:
                art = art_map(p, d)
            elif stutter:
                art = "marcato"
            elif leap:
                art = "accent"
            elif d >= 4:
                art = "detache"
            else:
                art = "legato" if (prev is not None and abs(prev - m) <= 3 and p % 4 == 2) else "detache"
            dur = d * SIX * {"marcato": 0.62, "accent": 0.95, "detache": 0.9, "legato": 1.0,
                             "spiccato": 0.5}[art]
            v = vel * (1.08 if art in ("accent", "marcato") and p in (0, 8) else 1.0) * rng.uniform(0.94, 1.03)
            if inst in ("fiddle", "fiddle2"):
                if ornament and leap:     # folk grace note from above into the "grin" leap
                    g = m + (1 if (m % 12) in (11, 4) else 2)
                    E[inst].append(dict(t=t - 0.045, dur=0.04, midi=g, vel=v * 0.8, art="detache"))
                    E[inst].append(dict(t=t, dur=dur, midi=m, vel=v, art="legato", glide=g))
                else:
                    E[inst].append(dict(t=t, dur=dur, midi=m, vel=v, art=art,
                                        glide=prev if art == "legato" else None))
            else:
                E[inst].append(dict(t=t, midi=m, vel=v * 0.95))
            if mark_notes and inst == "fiddle" and not harmony:
                mark(T(bar, p), "melody", f"lead note {m} ({art})")
            prev = m

    # INTRO: dulcimer states the hook alone
    play_phrase(0, CALL_A, "dulcimer", 0.75, mark_notes=False)
    play_phrase(1, CALL_B, "dulcimer", 0.72, mark_notes=False)
    for b, ph in ((0, "CALL_A"), (1, "CALL_B")):
        for p, d, m in PHRASES[ph]:
            mark(T(b, p), "melody", f"intro dulcimer hook {m}")
    # quiet low drone under narration (bowed double-stop E4+B4)
    E["drone"].append(dict(t=T(0, 0), dur=BAR * 2 - 0.1, midi=52, vel=0.35, art="legato", vib=0.4))
    E["drone"].append(dict(t=T(0, 0), dur=BAR * 2 - 0.1, midi=59, vel=0.28, art="legato", vib=0.4))

    for bar in range(2, 37):
        ph = LEAD_PLAN[bar]
        orn = bar >= 22 and ph in ("CALL_A", "ANS_A")
        if ph in PHRASES:
            vel = 0.82 if bar < 8 else (0.86 if bar < 22 else 0.92)
            play_phrase(bar, PHRASES[ph], "fiddle", vel, ornament=orn or bar in (6, 30, 31))
            if bar in SIG_BARS:
                pass
        elif ph.startswith("OST_"):
            c = ph[4:]
            pat = OST[c]
            for p in range(16):
                if bar in SIG_BARS and p >= 12:
                    continue                      # gap for the signature hit
                acc = p in (0, 3, 6, 8, 11)        # 3+3+2 accents
                t = T(bar, p) + hj(3)
                E["fiddle"].append(dict(t=t, dur=SIX * 0.55, midi=pat[p],
                                        vel=(0.9 if acc else 0.62) * rng.uniform(0.95, 1.03),
                                        art="marcato" if acc else "spiccato"))
            mark(T(bar, 0), "melody", f"spiccato ostinato on {c}")
        elif ph == "BUILD":
            # bowed tremolo rising through the B7 chord, last beat left for the big inhale
            for k, m in enumerate([71, 75, 78, 81]):
                E["fiddle"].append(dict(t=T(bar, k * 3), dur=SIX * 3, midi=m, vel=0.75 + 0.07 * k,
                                        art="tremolo"))
            mark(T(bar, 0), "melody", "tremolo riser B-D#-F#-A")
        elif ph == "END":
            for m, v in ((64, 0.8), (71, 0.75), (76, 0.95)):
                E["fiddle"].append(dict(t=T(bar, 0), dur=0.9, midi=m, vel=v, art="accent"))
            mark(T(bar, 0), "melody", "final chord E-B-E (accent)")

    # dulcimer: doubling, echoes, arpeggios
    for bar in range(2, 37):
        ph = LEAD_PLAN[bar]
        c1, c2 = CHORDS[bar]
        if bar in (6, 7):                                # octave-below doubling
            play_phrase(bar, PHRASES[ph], "dulcimer", 0.6, octave=-1, mark_notes=False)
        if bar in (3, 5) :                               # little answering fill in the gap
            for k, m in enumerate([71, 75, 76] if bar == 3 else [76, 79, 83]):
                E["dulcimer"].append(dict(t=T(bar, 12 + k) + hj(3), midi=m, vel=0.55))
        if 12 <= bar <= 15:                              # 16th arpeggio counter-line
            for p in range(16):
                c = c1 if p < 8 else c2
                tri = [x + 12 for x in TRIAD[c]]
                seq = [tri[0], tri[1], tri[2], tri[1] + 12 if False else tri[0] + 12]
                m = seq[[0, 1, 2, 3, 2, 1, 0, 1][p % 8]]
                E["dulcimer"].append(dict(t=T(bar, p) + hj(3), midi=m,
                                          vel=(0.5 if p % 4 == 0 else 0.36) * rng.uniform(0.9, 1.1),
                                          ring=0.7))
        if bar in (16, 18, 20):                          # hook fragment "E E E B" ringing above
            for p, d, m in CALL_A[:4]:
                E["dulcimer"].append(dict(t=T(bar, p) + hj(3), midi=m + 12, vel=0.62))
        if 22 <= bar <= 29 or bar in (34, 35):           # doubling the lead
            play_phrase(bar, PHRASES[ph], "dulcimer", 0.58 if bar < 26 else 0.66,
                        octave=0 if bar < 26 else -1, mark_notes=False)
        if 30 <= bar <= 33:                              # canon: stutter echoed one beat later
            for p, d, m in PHRASES[ph][:4]:
                if p + 4 < 16:
                    E["dulcimer"].append(dict(t=T(bar, p + 4) + hj(3), midi=m + 12, vel=0.5))
        if bar == 36:
            for k, m in enumerate([64, 71, 76, 79, 83, 88]):
                E["dulcimer"].append(dict(t=T(36, 0) + k * 0.018, midi=m, vel=0.7, ring=1.1))

    # second fiddle harmony in the drop and the final answer
    for bar in list(range(26, 30)) + [34, 35]:
        play_phrase(bar, PHRASES[LEAD_PLAN[bar]], "fiddle2", 0.7, harmony=True, mark_notes=False)

    # ======================= PIZZ stabs ("pah") ==============================
    for bar in range(4, 36):
        if 16 <= bar <= 21:
            continue                                     # ostinato section: pizz off
        for p in (2, 6, 10, 14):
            c = CHORDS[bar][0 if p < 8 else 1]
            for k, m in enumerate(TRIAD[c]):
                E["pizz"].append(dict(t=T(bar, p) + k * 0.006 + hj(3), midi=m,
                                      vel=0.5 * rng.uniform(0.85, 1.1)))
        if bar >= 22:                                    # cello pizz on the beat in the drop
            for p in (0, 8):
                c = CHORDS[bar][0 if p < 8 else 1]
                E["cello_pizz"].append(dict(t=T(bar, p) + hj(2), midi=ROOT[c] + 12, vel=0.6,
                                            decay=0.6))
    for m in (40, 52, 59, 64):
        E["cello_pizz"].append(dict(t=T(36, 0), midi=m, vel=0.75, decay=0.9))

    # ======================= BASS ===========================================
    for bar in range(2, 36):
        rolling = 16 <= bar <= 21 or 22 <= bar <= 29 or bar in (34, 35)
        for p in range(16):
            c = CHORDS[bar][0 if p < 8 else 1]
            r = ROOT[c]
            if bar in SIG_BARS and p in (12, 13, 14, 15):
                continue                                 # sub accent owns this space
            if bar == 21 and p >= 12:
                continue                                 # pre-drop gasp
            if rolling:
                if p % 4 == 0:
                    continue
                v = 1.0 if p % 4 == 2 else 0.72
                E["bass"].append(dict(t=T(bar, p), dur=SIX * 0.78, midi=r, vel=v, style="roll"))
            else:
                if p % 4 == 2:
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * 1.45, midi=r, vel=1.0))
                elif bar >= 8 and p == 15 and bar % 2 == 1:
                    E["bass"].append(dict(t=T(bar, p), dur=SIX * 0.7, midi=r + 12, vel=0.7))
    E["bass"].append(dict(t=T(36, 0), dur=BAR * 0.55, midi=28, vel=1.0))

    # ======================= DRUMS ==========================================
    for bar in range(2, 37):
        for beat in range(4):
            p = beat * 4
            if bar == 21 and beat == 3:
                continue                                 # one-beat kick drop before the DROP
            if bar == 36 and beat > 0:
                continue
            v = 1.0 if beat in (0, 2) else 0.95
            E["kick"].append(dict(t=T(bar, p), vel=v))
            mark(T(bar, p), "kick", f"kick bar {bar + 1} beat {beat + 1}")
        if bar == 36:
            continue
        for p in (4, 12):                                # backbeat
            if bar == 21 and p == 12:
                continue
            E["clap"].append(dict(t=T(bar, p) + hj(2), vel=0.85 if bar < 22 else 1.0))
            E["frame"].append(dict(t=T(bar, p) + hj(2), vel=0.7))
            mark(T(bar, p), "backbeat", f"clap bar {bar + 1}")
        for p in range(16):
            if p % 4 == 2:
                if bar < 16:
                    E["hat"].append(dict(t=T(bar, p) + hj(2), vel=0.8))
                else:
                    E["ohat"].append(dict(t=T(bar, p) + hj(2), vel=0.6 if bar < 22 else 0.7))
            elif bar >= 4 and bar != 21:
                E["shaker"].append(dict(t=T(bar, p) + hj(3),
                                        vel=(0.75 if p % 2 == 0 else 0.5) * rng.uniform(0.85, 1.1)))
        if bar >= 8:                                     # tambourine
            for p in ((2, 6, 10, 14) if bar < 22 else range(16)):
                if bar >= 22 and p % 2 == 1 and rng.random() < 0.35:
                    continue
                E["tamb"].append(dict(t=T(bar, p) + hj(3),
                                      vel=(0.7 if p % 4 == 2 else 0.35) * rng.uniform(0.85, 1.1)))
    # intro pickup (frame drum 16ths) and fills
    for k, p in enumerate((12, 13, 14, 15)):
        E["frame"].append(dict(t=T(1, p), vel=0.3 + 0.15 * k))
    for bar in (7, 15):
        for k, p in enumerate((12, 13, 14, 15)):
            E["snare"].append(dict(t=T(bar, p) + hj(2), vel=0.45 + 0.12 * k))
        mark(T(bar, 12), "fill", f"snare fill bar {bar + 1}")
    for p in (8, 10, 12, 14):                            # snare build into the drop
        E["snare"].append(dict(t=T(20, p), vel=0.25))
    for p in range(12):
        E["snare"].append(dict(t=T(21, p), vel=0.3 + 0.05 * p))
    mark(T(20, 8), "fill", "snare build starts")
    for bar in (2, 22, 30, 36):
        E["cymbal"].append(dict(t=T(bar, 0), vel=0.7 if bar != 22 else 0.9))
        mark(T(bar, 0), "cymbal", f"cymbal bar {bar + 1}")

    # ======================= SIGNATURE SOUND DESIGN ==========================
    # Heartbeat: 68 BPM (= half tempo), lub on beats 1 & 3, integrated in percussion
    for bar in range(0, 37):
        for p in (0, 8):
            if bar == 36 and p == 8:
                v = 0.55
            elif bar < 2:
                v = 1.0
            else:
                v = 0.45
            E["heart"].append(dict(t=T(bar, p), vel=v))
            mark(T(bar, p), "heartbeat", "heartbeat lub")
    for p in (0, 8):                                     # last ghostly beats into the loop point
        pass

    def signature(bar, pos, inhale_len=0.24, big=False):
        t_hit = T(bar, pos)
        E["inhale"].append(dict(t=t_hit - inhale_len, dur=inhale_len, vel=1.0 if big else 0.85))
        E["anvil"].append(dict(t=t_hit, vel=1.0 if big else 0.9))
        E["boom"].append(dict(t=t_hit, vel=1.0 if big else 0.85))
        mark(t_hit - inhale_len, "signature_inhale", f"inhale start (bar {bar + 1})")
        mark(t_hit, "SIGNATURE", f"SIGNATURE HIT: anvil + sub (bar {bar + 1} beat {pos // 4 + 1})")

    # intro: breath only -> groove downbeat lands with the sub accent (no metal yet)
    E["inhale"].append(dict(t=T(2, 0) - 0.26, dur=0.26, vel=0.8))
    E["boom"].append(dict(t=T(2, 0), vel=0.7))
    mark(T(2, 0) - 0.26, "signature_inhale", "first inhale (groove entry)")
    mark(T(2, 0), "ACCENT", "GROOVE ENTRY: kick + sub accent")
    for b in SIG_BARS:
        signature(b, 12)
    signature(22, 0, inhale_len=0.42, big=True)          # the DROP
    signature(36, 0, inhale_len=0.32, big=True)          # final hit

    # blacksmith rebound "tink-tink" (light hammer bounce on the anvil horn)
    for bar in range(8, 36):
        pts = (6, 7, 14, 15) if bar >= 16 else ((14, 15) if bar % 2 == 0 else (6, 7))
        for p in pts:
            if bar in SIG_BARS and p >= 12:
                continue
            if bar == 21 and p >= 12:
                continue
            v = 0.55 if p % 2 == 0 else 0.33
            E["tink"].append(dict(t=T(bar, p) + hj(2), vel=v * rng.uniform(0.9, 1.1)))
            if p % 2 == 0:
                mark(T(bar, p), "hammer", f"blacksmith tink-tink bar {bar + 1}")
    # clean metallic pings: B-theme slots, then on every "grin" leap of the hook
    for bar in (9, 11, 13, 15):
        E["ping"].append(dict(t=T(bar, 12), vel=0.7, midi=83 if bar in (9, 13) else 87))
        mark(T(bar, 12), "metal_ping", f"metal ping bar {bar + 1}")
    for bar in range(22, 36):
        if LEAD_PLAN[bar] in ("CALL_A", "ANS_A", "DEV1", "DEV2", "DEV3", "DEV4"):
            m = PHRASES[LEAD_PLAN[bar]][3][2]
            E["ping"].append(dict(t=T(bar, 8), vel=0.6, midi=m))
            mark(T(bar, 8), "metal_ping", f"metal ping on hook leap bar {bar + 1}")
    # teeth chatter - sparingly, as 32nd-note rhythmic accents (6 uses)
    for bar, pos, nclk in ((13, 13, 5), (18, 12, 6), (24, 13, 5), (28, 13, 5), (31, 13, 5),
                           (20, 4, 4)):
        E["chatter"].append(dict(t=T(bar, pos), n=nclk))
        mark(T(bar, pos), "teeth_chatter", f"teeth chatter bar {bar + 1} ({nclk} clicks)")

    for b, name in SECTIONS:
        mark(T(b, 0), "SECTION", name)
    for b in range(37):
        mark(T(b, 0), "bar", f"bar {b + 1}")
    M.sort()
    return E, M
