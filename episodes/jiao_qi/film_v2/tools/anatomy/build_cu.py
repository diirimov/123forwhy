"""python3 build_cu.py : the right lower leg from inside, a little from the front (the view of src/ji_leg.js): what lies under the skin in shot C1 -> ../../src/data/at_cu_calf.js"""
from build import *
def cu():
    v = View(278, 0, 3000, (-.075, .26, -.02), 1100, 1700); B, M, S, X = LEG(BONES), LEG(MUSC), LEG(SINEW), LEG(LIMBV); sk = find("^Skin$")
    write(OUT + "/at_cu_calf.js", "cu_calf", D(v, parts=T(B + M + S, v, fib=8), sil=enc(outline(B + M + S, v)), skin=enc(outline(sk, v, None, .8, lambda C, i: C[:, 0] < 0)))); print([PARTS[i]["name"] for i in M])
if __name__ == "__main__": cu()
