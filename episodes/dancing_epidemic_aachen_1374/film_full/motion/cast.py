"""python3 cast.py [names] : the same dance solved for each of the five bodies. Same counts, same landings; how far, how deep and how upright differs from person to person"""
import sys, os, json, numpy as np, dance as D
CAST = dict(
    lies=dict(sh=.86, k=.945),                                                                       # LIESBETH: the full dance
    bruno=dict(sh=1.04, k=1.0, amp=.92, arms=.90, dip=1.12, lift=.92, stoop=4.0, out_=20.5),           # BRUNO: worn out; heavier on every beat, a little bent
    till=dict(sh=.98, k=.98, amp=1.06, arms=1.04, lift=1.05, stoop=-1.0),                             # TILL: young, thrown about by it
    agnes=dict(sh=.86, k=.935, amp=.97, arms=.95, dip=1.03, stoop=1.0),                              # AGNES: does not understand
    ilse=dict(sh=.86, k=.93, amp=.95, arms=.97, dip=.97, stoop=-2.0))                                # ILSE: far away, clean
if __name__ == "__main__":
    for n in sys.argv[1:] or CAST:
        p = dict(D.BASE, **CAST[n]); f = os.path.join(os.environ.get("OUT", "/tmp"), "d_%s.npz" % n); f0 = f if os.path.exists(f) else f.replace("d_%s" % n, "d_lies"); c0 = np.load(f0)["c"] if os.path.exists(f0) and not os.environ.get("COLD") else None; c, p, st = D.solve(p, it=int(os.environ.get("IT", 1700)), c0=c0); np.savez(os.path.join(os.environ.get("OUT", "/tmp"), "d_%s.npz" % n), c=c, x=np.array(D.B0 @ c), p=json.dumps(p)); print(n, flush=True)
