"""Melody lab for the PTSD hooks: every candidate that was written out before one was chosen per hook, with the
same statistics the Black Death V3 lab used (the reference hooks sit at 3.1-4.8 notes/s, mostly steps, more than
half of the onsets off the beat, one held note per bar).   usage: python3 melody_lab.py"""
from hooks import toks, A_X, HA_MEL, HB_MEL, C_A, C_B

CAND = {
    # ---- A, 132 BPM (2-bar call) --------------------------------------------------------------------------
    "A1 mobile (broken chord)": (132, 2, "F5:0:2 C6:2:1 Ab5:3:3 F5:6:2 C6:8:1 F6:9:3 Eb6:12:2 C6:14:2 "
                                 "E5:16:2 C6:18:1 G5:19:3 E5:22:2 C6:24:1 E6:25:3",
                                 "rejected: an arpeggio, i.e. the generic music-box loop the brief warns about"),
    "A2 neighbour turns": (132, 2, "Ab5:0:2 G5:2:1 Ab5:3:3 C6:6:2 Bb5:8:1 C6:9:3 F6:12:4 "
                           "Eb6:16:2 Db6:18:1 Eb6:19:3 C6:22:2 Bb5:24:1 Ab5:25:3",
                           "rejected: the lower-neighbour twitch is the fingerprint of earlier hooks (Cotard C, "
                           "Black Death V2)"),
    "A3 skipping rhyme  << chosen": (132, 2, A_X + " " + " ".join(
        f"{t.split(':')[0]}:{float(t.split(':')[1]) + 16:g}:{t.split(':')[2]}" for t in HA_MEL[1].split()),
        "pentatonic and singable, two syncopated held notes per bar, a gap the piano answers, and an ending "
        "that can be 'remembered wrong'"),
    # ---- B, 138 BPM (2 bars) ------------------------------------------------------------------------------
    "B1 alarm (5-b6-5 twitch)": (138, 2, "G#4:0:1 A4:1:1 G#4:2:2 E4:4:2 G#4:6:1 A4:7:1 G#4:8:2 C#5:10:3 B4:13:1 "
                                 "G#4:14:2 F#4:16:1 G#4:17:1 F#4:18:2 D#4:20:2 E4:22:2 C#4:24:4",
                                 "rejected: the 5-b6-5 turn is the Black Death V3 hook's own gesture; busy"),
    "B2 pedal gallop": (138, 2, "E4:2:1 E4:3:1 G#4:4:2 E4:6:1 E4:7:1 A4:8:2 E4:10:1 E4:11:1 B4:12:4 "
                        "E4:18:1 E4:19:1 C#5:20:2 E4:22:1 E4:23:1 B4:24:2 A4:26:2 G#4:28:4",
                        "rejected: a pedal-note exercise (the Black Death lab already found this type unsingable)"),
    "B3 spiral (6+6+4)": (138, 2, "C#4:0:2 C#5:2:1 B4:3:2 G#4:5:1 C#4:6:2 C#5:8:1 B4:9:2 G#4:11:1 E4:12:2 F#4:14:2 "
                          "C#4:16:2 D#5:18:1 C#5:19:2 G#4:21:1 C#4:22:2 D#5:24:1 C#5:25:2 G#4:27:1 E4:28:4",
                          "rejected: its 6+6+4 grouping is hook A's rhythm; the three hooks must not share one"),
    "B4 surge  << chosen": (138, 2, HB_MEL[0] + " " + " ".join(
        f"{t.split(':')[0]}:{float(t.split(':')[1]) + 16:g}:{t.split(':')[2]}" for t in HB_MEL[1].split()),
        "the identical launch is the hypnosis, the climbing top note is the tune; leaves the last beat of every "
        "bar to the strings and the heartbeat"),
    # ---- C, 136 BPM (2 bars) ------------------------------------------------------------------------------
    "C1 bugle": (136, 2, "D6:0:2 B5:2:2 G5:4:2 B5:6:2 D6:8:3 E6:11:3 D6:14:2 B5:16:4 A5:20:2 G5:22:2 A5:24:4",
                 "rejected: a triad fanfare; no leap, no wave, sounds like a toy trumpet in both realities"),
    "C2 sixth + wave, peak on the beat": (136, 2, C_A.replace("D6:14:1 E6:15:7", "D6:14:2 E6:16:6"),
                                          "rejected: with the peak on the downbeat it marches instead of dancing"),
    "C3 sixth + wave, pushed peak  << chosen": (136, 2, C_A,
                                                "a leap of a sixth (warm in G major, aching over E minor), a "
                                                "stepwise wave, the high E pushed a 16th early; every pitch works "
                                                "in both harmonisations"),
}


def stats(bpm, bars, s):
    ev = sorted(toks(0, s), key=lambda e: e[1])
    on = [e[1] for e in ev]; mi = [e[2] for e in ev]
    iv = [abs(b - a) for a, b in zip(mi, mi[1:])]
    dur = bars * 4 * 60.0 / bpm
    return dict(nps=len(ev) / dur, steps=100 * sum(1 for i in iv if i <= 2) / len(iv),
                sync=100 * sum(1 for o in on if o % 4 != 0) / len(on), rng=max(mi) - min(mi),
                held=sum(1 for e in ev if e[3] >= 3) / bars)


if __name__ == "__main__":
    print(f"{'candidate':42s} notes/s  steps%  offbeat%  range  held/bar")
    for k, (bpm, bars, s, why) in CAND.items():
        q = stats(bpm, bars, s)
        print(f"{k:42s} {q['nps']:6.1f}  {q['steps']:5.0f}  {q['sync']:7.0f}  {q['rng']:5d}  {q['held']:7.1f}   {why}")
