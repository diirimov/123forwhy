"""Helper: sets each track's gain so its loudness sits a chosen distance from the kick (LU). python3 jl_balance.py a b c"""
import sys, re, importlib, numpy as np, pyloudnorm as pyln
from gw_mix import mix
import mix as MX
T = dict(
 a=dict(bass=-3.5, harp=-5.5, tpt=-13, brass=-8.5, piano=-14, clap=-13, snare=-16, ghost=-24, ohat=-20, hat=-24, tamb=-23, steps=-8, crash=-24),
 b=dict(bass=0, harp=-4.5, tpt=-4.5, pluck=-8.5, brass=-10, clap=-11.5, snare=-15, ohat=-17, shaker=-18, tamb=-21, darbuka=-14, bottle=-14, steps=-7.5, crash=-24),
 c=dict(bass=-1.5, radio=-15, static=-31, gtr=-4.5, banjo=-7.5, clap=-12, shaker=-22, conga=-12, djembe=-14, bongo=-18, ohat=-24, wood=-21, steps=-7.5, crash=-26))
for k in sys.argv[1:]:
    mod = importlib.import_module("hook_" + k)
    if MX._IR is None: MX._IR = MX._irs()
    s = mod.build(); m, st = mix(s, mod.MIX, mod.DELAY); L = lambda y: pyln.Meter(48000).integrated_loudness(y[:s.N]); k0 = L(st["kick"]); src = open(f"hook_{k}.py").read(); h, t = src.split("\nMIX = {")
    for a, tg in T[k].items():
        d = tg - (L(st[a]) - k0); g = mod.MIX[a]["g"] + d
        t = re.sub(rf'("{a}": dict\(g=)[-\d.]+', rf"\g<1>{g:.1f}", t); print(k, a, "%.1f" % d, end=" | ")
    open(f"hook_{k}.py", "w").write(h + "\nMIX = {" + t); print()
