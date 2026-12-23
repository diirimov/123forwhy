"""the MIDI export of render_jf.py: every played event, one track per instrument, drums on channel 10"""
import os

PRG = dict(fiddle=40, fid2=40, solo=40, vls=48, low=42, banjo=105, roll=105, bass=38, stab=48, marimba=12, pizz=45, counter=48, accpz=45, acc=21, chords=21)
DRUM = ("kick", "clap", "axe", "axe2", "boots", "feet", "shaker", "tamb", "log", "cajon", "conga", "ohat", "knock", "snare", "rim", "djembe", "darb", "tumba", "tom", "bongo", "frame", "bell", "clang", "tick")


def midi(s, p, tpb=480):
    """every played event as a type-1 MIDI file: one track per instrument, drums on channel 10, commands and sections as markers"""
    import mido
    f = mido.MidiFile(type=1, ticks_per_beat=tpb); tk = lambda t: int(round(t / s.beat * tpb)); m0 = mido.MidiTrack(); f.tracks.append(m0); m0.append(mido.MetaMessage("track_name", name=s.title)); m0.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(s.bpm))); m0.append(mido.MetaMessage("time_signature", numerator=4, denominator=4)); now = 0
    for t, x in sorted([(z["t"], z["name"]) for z in s.sections] + [(z["t"], z["word"]) for z in s.commands]): m0.append(mido.MetaMessage("marker", text=x, time=tk(t) - now)); now = tk(t)
    free = [c for c in range(16) if c != 9]; names = sorted({e[0] for e in s.ev}, key=lambda n: (n in DRUM, n)); ci = 0
    for n in names:
        tr = mido.MidiTrack(); f.tracks.append(tr); tr.append(mido.MetaMessage("track_name", name=n)); c = 9 if n in DRUM else free[ci % 15]; ci += n not in DRUM; now = 0
        if c != 9: tr.append(mido.Message("program_change", channel=c, program=PRG.get(n, 0)))
        E = []; [E.extend([(tk(t), 1, m, max(1, min(127, int(100 * v)))), (max(tk(t + d), tk(t) + 10), 0, m, 0)]) for _, t, m, d, v in s.ev if _ == n]
        for t, on, m, v in sorted(E): tr.append(mido.Message("note_on" if on else "note_off", channel=c, note=m, velocity=v, time=t - now)); now = t
    os.makedirs(os.path.dirname(p), exist_ok=True); f.save(p)
