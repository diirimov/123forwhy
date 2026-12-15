"""Render the three ADHD hook previews.   usage: python3 render_all.py [OUTDIR=..] [a b c]"""
import sys
import hook_a, hook_b, hook_c

out = sys.argv[1] if len(sys.argv) > 1 else ".."
for w in (sys.argv[2:] or ["a", "b", "c"]):
    {"a": hook_a, "b": hook_b, "c": hook_c}[w].render(out)
