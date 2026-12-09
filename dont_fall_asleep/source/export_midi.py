"""
MIDI export of the whole arrangement (every note and hit the renderer played), one track per part,
136 BPM, 480 PPQ.  Pitched parts keep their real pitches (the music box, dombra strings, bass, harp,
glockenspiel, vibraphone, ocarina); percussion goes to channel 10 on General-MIDI notes (mapping below)
so the file opens with a usable kit in any DAW.  Velocities follow the score's dynamics; the
micro-timing (humanised strum spread, swing) is kept.
"""
import mido
import song as SG

PPQ = 480
GM = {  # percussion part -> GM note
    "kick": 36, "bd": 35, "clap": 39, "snare": 38, "rope": 40, "snare_g": 37,
    "frameL": 64, "frameS": 63, "frameLm": 62, "frameSm": 62, "dum": 60, "tek": 61, "ka": 61,
    "shaker": 70, "tamb": 54, "sleigh": 83, "tomH": 48, "tomL": 45, "timp": 41, "crash": 49, "swell": 57,
    "wood": 76, "clock_tick": 76, "clock_tock": 77, "clock_pocket": 75, "clock_mantel": 77,
}
PITCHED = {  # part -> (channel, GM program)
    "music_box": (0, 10), "music_box_dream": (1, 10), "dombra_lead": (2, 24), "dombra_rhythm": (3, 24),
    "bass": (4, 38), "harp": (5, 46), "glock": (6, 9), "vibes": (7, 11), "chimes": (8, 14), "ocarina": (10, 79),
}


def _tick(t):
    return max(0, int(round(t / SG.BEAT * PPQ)))


def write(path):
    mf = mido.MidiFile(ticks_per_beat=PPQ, type=1)
    meta = mido.MidiTrack()
    meta.append(mido.MetaMessage("track_name", name="DON'T FALL ASLEEP", time=0))
    meta.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(SG.BPM), time=0))
    meta.append(mido.MetaMessage("time_signature", numerator=4, denominator=4, time=0))
    meta.append(mido.MetaMessage("key_signature", key="Dm", time=0))
    evs = []
    for s in SG.SECTIONS:
        evs.append((_tick(s["bar"] * SG.BAR), mido.MetaMessage("marker", text=s["name"])))
    last = 0
    for tk, msg in sorted(evs, key=lambda q: q[0]):
        msg.time = tk - last; last = tk
        meta.append(msg)
    meta.append(mido.MetaMessage("end_of_track", time=_tick(SG.LENGTH) - last))
    mf.tracks.append(meta)

    def track(name, notes, ch, prog=None):
        tr = mido.MidiTrack()
        tr.append(mido.MetaMessage("track_name", name=name, time=0))
        if prog is not None:
            tr.append(mido.Message("program_change", channel=ch, program=prog, time=0))
        msgs = []
        for t, d, m, v in notes:
            if t >= SG.LENGTH:
                continue
            vel = max(1, min(127, int(round(20 + 107 * v))))
            a = _tick(t); b = max(a + 10, _tick(t + d))
            msgs.append((a, 1, mido.Message("note_on", channel=ch, note=int(m), velocity=vel)))
            msgs.append((b, 0, mido.Message("note_off", channel=ch, note=int(m), velocity=0)))
        msgs.sort(key=lambda q: (q[0], q[1]))
        last = 0
        for tk, _, msg in msgs:
            msg.time = tk - last; last = tk
            tr.append(msg)
        mf.tracks.append(tr)

    for part, (ch, prog) in PITCHED.items():
        if SG.NOTE_LOG.get(part):
            track(part, SG.NOTE_LOG[part], ch, prog)
    perc = {}
    for part, notes in SG.NOTE_LOG.items():
        if part.startswith("perc:"):
            k = part[5:]
            if k in GM:
                perc.setdefault(k, []).extend((t, d, GM[k], v) for t, d, _, v in notes)
    groups = {"drums (kick, clap, snare, toms, cymbals)": ("kick", "bd", "clap", "snare", "rope", "snare_g", "tomH",
                                                           "tomL", "timp", "crash", "swell"),
              "frame drum + darbuka": ("frameL", "frameS", "frameLm", "frameSm", "dum", "tek", "ka"),
              "clocks": ("clock_tick", "clock_tock", "clock_pocket", "clock_mantel", "wood"),
              "shaker + jingles": ("shaker", "tamb", "sleigh")}
    for name, keys in groups.items():
        notes = sum((perc.get(k, []) for k in keys), [])
        if notes:
            track(name, notes, 9)
    mf.save(path)
