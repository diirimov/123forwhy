"""Render all three previews (+ stems to a scratch folder) and run QC.

usage: python3 render_all.py [stems_dir]
"""
import os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
TRACKS = [("a_london_swing", "01_LONDON_SWING_PREVIEW"), ("b_toxic_london", "02_TOXIC_LONDON_PREVIEW"),
          ("c_last_breath", "03_THE_LAST_BREATH_PREVIEW")]
stems_root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "stems")
env = dict(os.environ, PYTHONPATH=HERE)
outs = []
for mod, name in TRACKS:
    out = os.path.join(HERE, "output", name + ".wav")
    subprocess.run([sys.executable, os.path.join(HERE, "tracks", mod + ".py"), out, os.path.join(stems_root, name)],
                   check=True, env=env, cwd=HERE)
    outs.append(out)
subprocess.run([sys.executable, os.path.join(HERE, "analyze.py")] + outs, check=True, cwd=HERE)
