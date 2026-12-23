"""python3 notation.py DIR [name filter]: a readable score from the rendered MIDI: one line per instrument and bar, 16 cells per bar (| every beat).
Pitched parts show the note where it starts and - while it is held; drums show the stroke strength 1-9."""
import sys, glob, os, mido
PN = "C C# D Eb E F F# G Ab A Bb B".split(); nm = lambda m: PN[m % 12] + str(m // 12 - 1)
for p in sorted(glob.glob(sys.argv[1] + "/midi/*.mid")):
    if len(sys.argv) > 2 and sys.argv[2] not in p: continue
    f = mido.MidiFile(p); q = f.ticks_per_beat / 4; print("\n=== " + os.path.basename(p)[:-4])
    for t in f.tracks[1:]:
        now = 0; on = {}; ev = []
        for m in t:
            now += m.time
            if m.type == "note_on": on.setdefault(m.note, (now, m.velocity)); dr = m.channel == 9
            elif m.type == "note_off" and m.note in on: a, v = on.pop(m.note); ev.append((a, now, m.note, v))
        if not ev: continue
        print(f"[{t.name}]")
        for b in range(9):
            cell = ["."] * 16
            for a, z, n, v in sorted(ev):
                i = int(a / q + .25); j = max(i + 1, int(round(z / q)))
                if i // 16 != b: continue
                i -= 16 * b; j = min(j - 16 * b, 16)
                if dr: cell[i] = str(min(9, max(1, round(v / 11))))
                else:
                    cell[i] = nm(n) if cell[i] in ".-" else cell[i] + "+" + nm(n)
                    for k in range(i + 1, j):
                        if cell[k] == ".": cell[k] = "-"
            if any(c not in ".-" for c in cell): print(f"  b{b + 1} " + " | ".join(" ".join(cell[k:k + 4]) for k in (0, 4, 8, 12)))
