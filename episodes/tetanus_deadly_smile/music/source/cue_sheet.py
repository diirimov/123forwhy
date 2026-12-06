"""Generate TETANUS_CUE_SHEET.md from the marker file + the arrangement map."""
import json
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "exports")
meta = json.load(open(os.path.join(OUT, "TETANUS_SYNC_MARKERS.json")))
BAR = meta["bar_s"]

ARR = {
    1: "INTRO - dulcimer states the hook (call) alone; heartbeat at 68 BPM; quiet bowed drone. Narration space.",
    2: "Dulcimer finishes the call (F#-G-F#-D#-E); frame-drum pickup; first breath (gasp) at 3.27 s.",
    3: "GROOVE - kick + offbeat 'oom-pah' bass + clap/frame drum + hats + cymbal + sub accent. Fiddle takes the hook.",
    4: "Fiddle call, 2nd half; dulcimer answers in the gap (beat 4).",
    5: "Fiddle ANSWER (octave 'grin' leap to E6). Pizzicato offbeat stabs + shaker 16ths enter.",
    6: "Answer resolves to E; dulcimer fill on beat 4.",
    7: "Call returns with folk grace-note ornament; dulcimer doubles an octave below.",
    8: "Call ends; snare fill (beat 4).",
    9: "VARY - B-theme (Am) on fiddle; tambourine enters; blacksmith rebound 'tink-tink' starts.",
    10: "B-theme bar 2 (Em); clean metal ping on beat 4.",
    11: "B-theme climbing run over D major.",
    12: "B-theme peak D#6 over B7; metal ping.",
    13: "B-theme repeat + dulcimer 16th-note arpeggio counter-line.",
    14: "Teeth chatter (beat 4, 5 clicks); metal ping.",
    15: "Climbing run again, arpeggios continue.",
    16: "B7 peak + ping + snare fill into CLENCH.",
    17: "CLENCH - fiddle spiccato ostinato with 3+3+2 accents, rolling 16th bass, open hats; dulcimer rings E-E-E-B above.",
    18: "Ostinato on C. FIRST FULL SIGNATURE on beat 4: gasp -> anvil CLANG + sub drop.",
    19: "Dulcimer hook fragment again; teeth chatter on beat 4.",
    20: "Ostinato on B7. SIGNATURE on beat 4.",
    21: "Ostinato on C; teeth chatter on beat 2; snare 8ths build from beat 3.",
    22: "Bowed tremolo riser B-D#-F#-A + 16th snare crescendo. Kick drops on beat 4: long gasp.",
    23: "DROP - SIGNATURE on the downbeat + cymbal. Full hook: fiddle + dulcimer unison, cello pizz, 16th tambourine, metal ping on every 'grin' leap.",
    24: "Call 2nd half. SIGNATURE beat 4.",
    25: "Answer (E6 leap) + ping; teeth chatter.",
    26: "Answer resolves. SIGNATURE beat 4.",
    27: "Call again - now with a harmony fiddle a third below and dulcimer an octave below.",
    28: "SIGNATURE beat 4.",
    29: "Harmonised answer; teeth chatter.",
    30: "Answer resolves. SIGNATURE beat 4.",
    31: "RIGOR - motif development: B-B-B-G stutter, dulcimer canon one beat behind, cymbal, back to offbeat bass.",
    32: "Sequence up: C-C-C-A over Am; teeth chatter.",
    33: "D#-D#-D#-B over B7 (tension).",
    34: "E-E-E-B -> SIGNATURE beat 4.",
    35: "Final answer, harmonised, rolling bass.",
    36: "Answer resolves to E; rolling bass drives straight into the final hit.",
    37: "FINAL HIT: gasp -> anvil + sub + cymbal + E chord (fiddle, dulcimer, cello pizz); last heartbeat; decays to silence at 65.29 s and loops into bar 1.",
}


def tc(t):
    m, s = divmod(t, 60)
    return f"{int(m):02d}:{s:06.3f}"


L = []
L.append("# TETANUS - THE DEADLY SMILE · Cue sheet & sync map\n")
L.append(f"**136 BPM · 4/4 · E harmonic minor · 37 bars · {meta['duration_s']} s · 48 kHz / 24-bit**  ")
L.append(f"1 beat = {meta['beat_s']*1000:.2f} ms · 1 bar = {BAR:.4f} s · "
         f"1 bar = {BAR*30:.2f} frames @30 fps / {BAR*60:.2f} frames @60 fps\n")
L.append("Full machine-readable list: `TETANUS_SYNC_MARKERS.csv` / `.json` "
         "(every kick, backbeat, melody note, hammer, ping, heartbeat, signature hit; "
         "with bar/beat and 30/60 fps frame numbers).\n")
L.append("## Sections\n")
L.append("| Section | Bars | Start | End | Brief |")
L.append("|---|---|---|---|---|")
secs = meta["sections"]
for i, s in enumerate(secs):
    end = secs[i + 1]["time_s"] if i + 1 < len(secs) else meta["duration_s"]
    b_end = (secs[i + 1]["bar"] - 1) if i + 1 < len(secs) else 37
    L.append(f"| **{s['name'].split(' - ')[0]}** | {s['bar']}-{b_end} | {tc(s['time_s'])} | {tc(end)} | "
             f"{s['name'].split(' - ')[1]} |")
L.append("\n## Signature hits (gasp -> anvil CLANG + sub drop)\n")
L.append("The gasp starts ~0.24 s before the hit (0.42 s before the DROP). Cut to the impact frame.\n")
L.append("| # | Gasp starts | IMPACT | Frame @30 | Frame @60 | Bar.beat |")
L.append("|---|---|---|---|---|---|")
inh = [m for m in meta["markers"] if m["category"] == "signature_inhale"]
hits = [m for m in meta["markers"] if m["category"] in ("SIGNATURE", "ACCENT")]
for k, h in enumerate(hits, 1):
    g = max([m for m in inh if m["time_s"] <= h["time_s"]], key=lambda m: m["time_s"])
    kind = " (groove entry: gasp + sub only)" if h["category"] == "ACCENT" else ""
    L.append(f"| {k} | {tc(g['time_s'])} | **{tc(h['time_s'])}**{kind} | {h['frame_30fps']} | "
             f"{h['frame_60fps']} | {h['bar']}.{h['beat']} |")
L.append("\n## Other sound-design accents\n")
for cat, title in (("teeth_chatter", "Teeth chatter (32nd-note ticks)"),
                   ("metal_ping", "Clean metal pings"), ("cymbal", "Cymbals"), ("fill", "Fills")):
    ts = [m for m in meta["markers"] if m["category"] == cat]
    L.append(f"- **{title}:** " + ", ".join(f"{tc(m['time_s'])} (bar {m['bar']}.{m['beat']})" for m in ts))
hm = [m for m in meta["markers"] if m["category"] == "hammer"]
L.append(f"- **Blacksmith tink-tink:** {len(hm)} pairs from {tc(hm[0]['time_s'])} to {tc(hm[-1]['time_s'])} "
         "(16th pairs on the 'a' of beats 2 and/or 4 - see CSV)")
L.append("- **Heartbeat:** lub on beats 1 and 3 of every bar (68 BPM, half tempo); clearly audible in "
         "bars 1-2 and the final bar, felt under the kick elsewhere.")
L.append("\n## Bar-by-bar arrangement (a change every 1-2 bars = every 1.8-3.5 s)\n")
L.append("| Bar | Time | What happens |")
L.append("|---|---|---|")
for b in range(1, 38):
    L.append(f"| {b} | {tc((b - 1) * BAR)} | {ARR[b]} |")
L.append("\n## Edit / loop notes\n")
L.append("- The last bar decays to digital silence at 65.29 s; bar 1 restarts on the dulcimer hook + heartbeat, "
         "so the file loops seamlessly at the bar line.")
L.append("- Any 2-bar block (start at an odd bar number: 1, 3, 5 ...) can be cut or repeated at its bar line "
         "without breaking the phrase. The hook is 4 bars: call (2) + answer (2).")
L.append("- MUSIC_ONLY + SFX_STEM sum exactly to FINAL (same master gain applied to both), so the "
         "signature layer can be rebalanced in the edit with no drift.")
open(os.path.join(OUT, "TETANUS_CUE_SHEET.md"), "w").write("\n".join(L) + "\n")
print("written", len(L), "lines")
