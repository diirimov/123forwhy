"""python3 jf_clash.py MIDI_DIR: semitone / minor-ninth rubs of two pitched parts sounding together for >= 90 ms, and bass notes that start on or run into a kick."""
import sys, glob, os, mido
DR = {"kick"}; PN = "C C# D Eb E F F# G G# A Bb B".split(); nm = lambda m: PN[m % 12] + str(m // 12 - 1)
for p in sorted(glob.glob(sys.argv[1] + "/*.mid")):
    f = mido.MidiFile(p); tp = next(m.tempo for m in f.tracks[0] if m.type == "set_tempo"); k = tp / 1e6 / f.ticks_per_beat; ev = []; kicks = []
    for t in f.tracks[1:]:
        now = 0; on = {}
        for m in t:
            now += m.time
            if m.type == "note_on":
                if m.channel == 9:
                    if t.name == "kick": kicks.append(now * k)
                else: on[m.note] = now
            elif m.type == "note_off" and m.channel != 9 and m.note in on: ev.append((on.pop(m.note) * k, now * k, m.note, t.name))
    bar = tp / 1e6 * 4; out = {}
    for i, a in enumerate(ev):
        for b in ev[i + 1:]:
            o = min(a[1], b[1]) - max(a[0], b[0]); d = abs(a[2] - b[2])
            if o >= .09 and d in (1, 13, 25): t = max(a[0], b[0]); out.setdefault((int(t // bar) + 1, round(t % bar / bar * 16, 1), nm(min(a[2], b[2])), nm(max(a[2], b[2]))), []).append((a[3] + "/" + b[3], int(o * 1000)))
    print("==", os.path.basename(p)); [print("  bar %d step %.1f  %s-%s " % q, v) for q, v in sorted(out.items())]
    bs = [e for e in ev if e[3] == "bass"]; print("  bass on kick:", [(int(e[0] // bar) + 1, round(e[0] % bar / bar * 16, 1), nm(e[2])) for e in bs if min(abs(e[0] - q) for q in kicks) < .03], " runs into a kick:", [(int(e[0] // bar) + 1, round(e[0] % bar / bar * 16, 1), int(1000 * (e[1] - q))) for e in bs for q in kicks if e[0] + .03 < q < e[1] - .004])
