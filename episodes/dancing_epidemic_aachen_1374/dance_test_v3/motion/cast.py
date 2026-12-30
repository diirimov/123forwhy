"""python3 cast.py [names] : the same dance solved for each of the five bodies. Same counts, same landings; how far, how deep and how upright differs from person to person"""
import sys, os, json, numpy as np, dance as D
CAST = dict(
    lies=dict(sh=.86, k=.945),                                                        # LIESBETH: the full dance
    bruno=dict(sh=1.04, k=1.0, amp=.84, arms=.84, dip=1.18, stoop=5.0, step=29.0),      # BRUNO: worn out, heavy, bent
    till=dict(sh=.98, k=.98, amp=1.05, arms=1.03, dip=.94, stoop=-1.0),                # TILL: young, thrown about by it
    agnes=dict(sh=.86, k=.935, amp=.95, arms=.90, dip=1.04, stoop=1.5),               # AGNES: does not understand
    ilse=dict(sh=.86, k=.93, amp=.92, arms=.93, dip=.96, stoop=-2.0))                 # ILSE: far away, smooth
if __name__ == "__main__":
    for n in sys.argv[1:] or CAST:
        p = dict(D.BASE, **CAST[n]); f = os.path.join(os.environ.get("OUT", "/tmp"), "d_%s.npz" % n); c0 = np.load(f)["c"] if os.path.exists(f) and not os.environ.get("COLD") else None; c, p, st = D.solve(p, it=int(os.environ.get("IT", 1700)), c0=c0); np.savez(os.path.join(os.environ.get("OUT", "/tmp"), "d_%s.npz" % n), c=c, x=np.array(D.B0 @ c), p=json.dumps(p)); print(n, flush=True)
