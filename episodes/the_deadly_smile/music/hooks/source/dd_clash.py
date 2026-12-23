"""python3 dd_clash.py MIDI_DIR: pitched parts a semitone / minor ninth apart sounding together for >= 90 ms, bass notes that
start on or run into a kick, and (melodic originality) interval cells shared between the versions and with KURU / TETANUS."""
import sys, glob, os, json, mido
PN = "C C# D Eb E F F# G G# A Bb B".split(); nm = lambda m: PN[m % 12] + str(m // 12 - 1)
for p in sorted(glob.glob(sys.argv[1] + "/*.mid")):
    f = mido.MidiFile(p); tp = next(m.tempo for m in f.tracks[0] if m.type == "set_tempo"); k = tp / 1e6 / f.ticks_per_beat; ev = []; kicks = []
    for t in f.tracks[1:]:
        now = 0; on = {}
        for m in t:
            now += m.time
            if m.type == "note_on":
                if m.channel == 9: kicks += [now * k] if t.name == "kick" else []
                else: on.setdefault(m.note, now)
            elif m.type == "note_off" and m.channel != 9 and m.note in on: ev.append((on.pop(m.note) * k, now * k, m.note, t.name))
    bar = tp / 1e6 * 4; out = {}
    for i, a in enumerate(ev):
        for b in ev[i + 1:]:
            o = min(a[1], b[1]) - max(a[0], b[0]); d = abs(a[2] - b[2])
            if o >= .09 and d in (1, 13, 25): t = max(a[0], b[0]); out.setdefault((int((t + .02) // bar), round((t + .02) % bar / bar * 16 - .15, 0), nm(min(a[2], b[2])), nm(max(a[2], b[2]))), []).append((a[3] + "/" + b[3], int(o * 1000)))
    print("==", os.path.basename(p)); [print("  b%d step %d  %s-%s " % q, v) for q, v in sorted(out.items())]
    bs = [e for e in ev if e[3] == "bass"]; ks = sorted(kicks); print("  bass on kick:", [(int((e[0] + .02) // bar), round(e[0] % bar / bar * 16, 1), nm(e[2])) for e in bs if min(abs(e[0] - q) for q in ks) < .025], "runs into kick:", [(int(e[0] // bar), round(e[0] % bar / bar * 16, 1), nm(e[2])) for e in bs if any(e[0] + .03 < q < e[1] - .012 for q in ks)])
