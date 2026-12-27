"""python3 build.py [name ...] : writes ../../src/data/at_<name>.js. Plates: front obl seat heart hsec chest calf"""
import sys, os, time
from concurrent.futures import ProcessPoolExecutor
from vector import *; from body import *
OUT = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + "/../../src/data"); os.makedirs(OUT, exist_ok=True)
BONES = [i for i in sysm("skeletal") if kind(i) in "bc" and not re.search("tooth|Gingiva|alar cartilage", PARTS[i]["name"])]; TEETH = find("tooth|gingiva"); MUSC = [i for i in range(len(PARTS)) if kind(i) == "m"]; SINEW = [i for i in range(len(PARTS)) if kind(i) == "t" and not re.search("rectus|oblique|levator palp|stylohyoid|pterygo|pharyng|vocal|conus|thyr|crico|epiglott", PARTS[i]["name"], re.I)]
HEART = [i for i in concept("heart") if kind(i) == "h"]; WALL = find("^Wall of (ventricle|left atrium|right atrium)"); CORA = find("coronary artery|interventricular branch|^Marginal branch of right|posterior interventricular artery", "arterial"); CORV = find("cardiac vein|anterior interventricular vein|coronary sinus|left marginal vein|posterior vein of left ventricle|oblique vein", "venous"); CORV = [i for i in CORV if 1.2 < verts(i)[:, 1].mean() < 1.42]
GREAT = find("^(Ascending aorta|Arch of aorta|Descending thoracic aorta|Descending aorta|Abdominal aorta|Brachiocephalic artery|Superior vena cava|Inferior vena cava|Pulmonary trunk|Trunk of (left|right) pulmonary artery|(Left|Right) pulmonary artery|(Left|Right) brachiocephalic vein|(Left|Right) (superior|inferior) pulmonary vein|(Left|Right) common carotid artery|(Left|Right) subclavian (artery|vein)|(Left|Right) internal jugular vein|(Left|Right) common iliac (artery|vein)|(Left|Right) external iliac (artery|vein)|(Left|Right) renal (artery|vein))"); AIR = [i for i in range(len(PARTS)) if kind(i) == "r" and re.search("trachea|bronch", PARTS[i]["name"], re.I)]
LIMBV = [i for i in range(len(PARTS)) if PARTS[i]["system"] in ("arterial", "venous") and re.search("left|right", PARTS[i]["name"], re.I) and not re.search("hepat|portal|bronch|pulmon|lob|segment|colic|gastr|cerebr|cerebell|coron|callos|frontal|pariet|tempor|occip|renal|testic|penis|pudend|rectal|vesic|suprarenal|ophthal|choroid|central|communicat|insul|sulcus|gyrus|thalam|angular|hypophys|meninge|ciliary|retin|lacrim|cardiac|marginal|ventric|atrial|conus|septal|umbil|uter|deferen|gonad|sacral vein|capsul|ureter|adren", PARTS[i]["name"], re.I)]
BRAIN = [i for i in sysm("nervous") if re.search("gyrus|lobe|lobule|cerebell|pons|medulla|midbrain|white matter|corpus callosum|insula|thalamus", PARTS[i]["name"], re.I)]; ORG = find("^Diaphragm$|lobe of liver|^Stomach$|kidney$|^Spleen$|urinary bladder"); LEG = lambda ix, S="right": [i for i in ix if verts(i)[:, 1].min() < 1.0 and (np.median(verts(i)[:, 0]) < .004 if S == "right" else np.median(verts(i)[:, 0]) > -.004)]
SHALLOW = re.compile("sartorius|rectus femoris|vastus lateralis|vastus medialis|gastrocnemius|tibialis anterior|extensor digitorum longus|gluteus maximus|gluteus medius|tensor|iliotibial|gracilis|fibularis longus|semitendinosus|long head of (left|right) biceps femoris|soleus|calcaneal tendon|external oblique|internal oblique|transversus abd|rectus abdominis|linea alba|pectoralis|deltoid|latissimus|serratus|trapezius|platysma|sternocleido|biceps brachii|brachioradialis|flexor carpi radialis|palmaris|flexor digitorum superf|pronator teres|flexor carpi ulnaris|extensor carpi radialis|plantaris|cremaster|perineal|sphincter", re.I); DEEP = [i for i in MUSC + SINEW if not SHALLOW.search(PARTS[i]["name"])]


def nv(view, hide, move=lambda P: P, keep=lambda o: True, geo=None):
    """the nerves on the paper: points, width, and for every point 1 if nothing of `hide` lies in front of it"""
    _, zb, _ = buffers(hide, view, geo) if hide else (0, np.full((view.h, view.w), -1e9), 0); O = []
    for o in nerves():
        if not keep(o): continue
        q = view(move(o["p"])); x, y = np.clip(q[:, 0].astype(int), 0, view.w - 1), np.clip(q[:, 1].astype(int), 0, view.h - 1); v = (q[:, 2] > zb[y, x] - .004 * view.s).astype(int); O.append(dict(n=o["n"], w=round(o["w"] * view.s, 1), lv=o["lv"], sd=o["side"], z=round(float(q[:, 2].mean())), p=enc([q])[0], v="".join(map(str, v))))
    return sorted(O, key=lambda o: o["z"])
def T(ix, view, **k): return pack(plate(ix, view, **k))
def D(view, **k): return dict(w=view.w, h=view.h, s=view.s, **k)


def front():
    v = View(0, 0, 2400, (0, .862, 0), 1720, 4260); write(OUT + "/at_front_mus.js", "front_mus", D(v, parts=T(MUSC + SINEW + BONES + TEETH, v, fib=8), sil=enc(outline(find("^Skin$"), v)))); write(OUT + "/at_front_skel.js", "front_skel", D(v, parts=T(BONES + TEETH, v), sil=enc(outline(BONES, v)))); write(OUT + "/at_front_ves.js", "front_ves", D(v, parts=T(LIMBV + GREAT, v))); L = lungs(); on = lambda P: enc([v(np.c_[P, np.zeros(len(P))])])
    write(OUT + "/at_front_org.js", "front_org", D(v, parts=T(ORG + GREAT + WALL + CORA + AIR, v), lungR=on(L["R"]), lungL=on(L["L"]), fisR=[on(q)[0] for q in L["fR"]], fisL=[on(q)[0] for q in L["fL"]])); write(OUT + "/at_front_brain.js", "front_brain", D(v, parts=T(BRAIN, v))); write(OUT + "/at_front_nerv.js", "front_nerv", D(v, parts=[], nerves=nv(v, BONES)))
def obl():
    v = View(28, 0, 2400, (0, .72, 0), 1720, 3560); write(OUT + "/at_obl_mus.js", "obl_mus", D(v, parts=T(MUSC + SINEW + BONES, v, fib=8), sil=enc(outline(find("^Skin$"), v)))); write(OUT + "/at_obl_deep.js", "obl_deep", D(v, parts=T(DEEP + BONES + LIMBV + GREAT, v, fib=8))); write(OUT + "/at_obl_skel.js", "obl_skel", D(v, parts=T(BONES, v), sil=enc(outline(BONES, v)))); write(OUT + "/at_obl_org.js", "obl_org", D(v, parts=T(ORG + GREAT + WALL + CORA + CORV + AIR, v))); write(OUT + "/at_obl_nerv.js", "obl_nerv", D(v, parts=[], nerves=nv(v, BONES + DEEP)))
def seat():
    P = seated(); V = np.concatenate([P(i)[0] for i in BONES]); c = (V.min(0) + V.max(0)) / 2; v = View(74, 0, 2000, c, 2100, 2300); K = dict(geo=P); write(OUT + "/at_seat_skel.js", "seat_skel", D(v, parts=T(BONES + TEETH, v, **K), sil=enc(outline(find("^Skin$"), v, P)))); write(OUT + "/at_seat_mus.js", "seat_mus", D(v, parts=T(DEEP + BONES, v, fib=8, **K))); write(OUT + "/at_seat_ves.js", "seat_ves", D(v, parts=T(LIMBV + GREAT + WALL, v, **K))); write(OUT + "/at_seat_org.js", "seat_org", D(v, parts=T(ORG + GREAT + WALL + CORA + AIR, v, **K))); write(OUT + "/at_seat_brain.js", "seat_brain", D(v, parts=T(BRAIN, v, **K))); write(OUT + "/at_seat_nerv.js", "seat_nerv", D(v, parts=[], nerves=nv(v, BONES, P.move, geo=P)))
def heart():
    ix = WALL + CORA + CORV + [i for i in GREAT if not re.search("iliac|renal|carotid|subclav|jugular|abdominal", PARTS[i]["name"], re.I)]; V = verts(WALL); c = (V.min(0) + V.max(0)) / 2 + [0, .022, 0]; v = View(8, 4, 9000, c, 1700, 1900); write(OUT + "/at_heart.js", "heart", D(v, parts=T(ix, v, fib=0, ao=(22., 40.)), sil=enc(outline(WALL, v)))); write(OUT + "/at_heart_wall.js", "heart_wall", D(v, parts=T(WALL, v, fib=0, ao=(22., 40.))))
def chest():
    v = View(0, 0, 4600, (0, 1.285, 0), 1500, 1700); L = lungs(); on = lambda P: enc([v(np.c_[P, np.zeros(len(P))])]); R = [i for i in BONES if re.search("rib|sternum|manubrium|xiphoid|costal|clavicle|scapula|thoracic vertebra|humerus|cervical vertebra|lumbar", PARTS[i]["name"], re.I)]
    write(OUT + "/at_chest_ribs.js", "chest_ribs", D(v, parts=T(R, v))); write(OUT + "/at_chest_air.js", "chest_air", D(v, parts=T(AIR, v))); PV = [i for i in range(len(PARTS)) if PARTS[i]["system"] in ("arterial", "venous") and re.search("pulmon|segmental (artery|vein)|lingular|basal|lobar", PARTS[i]["name"], re.I) and not re.search("hepat|renal|portal", PARTS[i]["name"], re.I)]; write(OUT + "/at_chest_pv.js", "chest_pv", D(v, parts=T(PV, v))); write(OUT + "/at_chest_org.js", "chest_org", D(v, parts=T(ORG + GREAT + WALL + CORA + CORV, v), lungR=on(L["R"]), lungL=on(L["L"]), fisR=[on(q)[0] for q in L["fR"]], fisL=[on(q)[0] for q in L["fL"]])); write(OUT + "/at_chest_nerv.js", "chest_nerv", D(v, parts=[], nerves=nv(v, [], keep=lambda o: re.search("vagus|phrenic|inter|cord|plexus|sympath", o["n"]))))
def calf():
    v = View(212, 0, 4200, (-.075, .27, -.02), 1300, 2300); B, M, S, X = LEG(BONES), LEG(MUSC), LEG(SINEW), LEG(LIMBV); own = lambda o: o["side"] == -1; write(OUT + "/at_calf_mus.js", "calf_mus", D(v, parts=T(B + M + S, v, fib=9), sil=enc(outline(find("^Skin$"), v)))); dp = [i for i in M + S if not SHALLOW.search(PARTS[i]["name"])]; write(OUT + "/at_calf_deep.js", "calf_deep", D(v, parts=T(B + dp + X, v, fib=9))); so = [i for i in M + S if not SHALLOW.search(PARTS[i]["name"]) or re.search("soleus|calcaneal|plantaris", PARTS[i]["name"], re.I)]; write(OUT + "/at_calf_soleus.js", "calf_soleus", D(v, parts=T(B + so + X, v, fib=9))); write(OUT + "/at_calf_nerv.js", "calf_nerv", D(v, parts=[], nerves=nv(v, B + dp, keep=own)))
def hsec():
    """the heart cut open through its four chambers (the plane that fits the middles of the four cavities best): what lies behind the cut is seen, the cut faces are flat; turned as in a textbook, the tip down to the right"""
    Q = [verts(find(f"^Cavity of {q}")).mean(0) for q in ("left ventricle", "right ventricle", "left atrium", "right atrium")]; g = np.mean(Q, 0); n = np.linalg.svd(np.array(Q) - g)[2][2]; n = n if n[2] > 0 else -n; a, b = Q[0], Q[2]; yaw = np.degrees(np.arctan2(-n[0], n[2])); pit = np.degrees(np.arcsin(np.clip(n[1], -1, 1))); c = g; v0 = View(yaw, pit, 1); ap = v0.R @ (.5 * (Q[0] + Q[1]) - .5 * (Q[2] + Q[3])); roll = np.degrees(np.arctan2(-.82, .57) - np.arctan2(ap[1], ap[0])); v = View(yaw, pit, 9500, c, 1700, 1900, roll); ix = HEART + WALL + find("papillary|^Ascending aorta|^Arch of aorta|^Pulmonary trunk|pulmonary vein$|coronary sinus")
    ix = [i for i in dict.fromkeys(ix) if not re.search("^Cavity", PARTS[i]["name"]) and 1.15 < verts(i)[:, 1].mean() < 1.45]; W = T(ix, v, fib=0, ao=(22., 40.), clip=lambda C, i: (C - c) @ n < 0); cut = []
    def slab(i):
        """the inside of structure i in the plane of the cut, as a mask"""
        V, F = mesh(i); h = (V - c) @ n; im = np.zeros((v.h, v.w), np.uint8); any_ = False
        for t in F[(h[F].min(1) < 0) & (h[F].max(1) >= 0)]:
            q = [V[t[j]] + (V[t[(j + 1) % 3]] - V[t[j]]) * h[t[j]] / (h[t[j]] - h[t[(j + 1) % 3]]) for j in range(3) if (h[t[j]] < 0) != (h[t[(j + 1) % 3]] < 0)]
            if len(q) == 2: any_ = True; cv2.line(im, *[tuple(int(e) for e in np.round(v(x)[:2])) for x in q], 255, 2)
        if not any_: return None
        o = im.copy(); cv2.floodFill(o, None, (0, 0), 255); return (o == 0) | (im > 0)
    cv = {i: slab(i) for i in find("^Cavity of (left|right)")}; hollow = np.any([m for m in cv.values() if m is not None], 0)
    for i in ix + list(cv):
        f = cv[i] if i in cv else slab(i)
        if f is None: continue
        if i in WALL: f = f & ~cv2.erode(hollow.astype(np.uint8), np.ones((5, 5))).astype(bool)
        P_ = polys(f, np.zeros(2, np.float32), .7, 30)
        if P_: cut.append(dict(n=PARTS[i]["name"], k="cav" if "Cavity" in PARTS[i]["name"] else kind(i), p=enc(P_)))
    write(OUT + "/at_hsec.js", "hsec", D(v, parts=W, cut=cut)); print("cut plane yaw %.0f pitch %.0f" % (yaw, pit), [c_["n"] for c_ in cut])
ALL = dict(front=front, obl=obl, seat=seat, heart=heart, chest=chest, calf=calf, hsec=hsec)
def go(n): t = time.time(); ALL[n](); return f"{n} {time.time() - t:.0f} s"
if __name__ == "__main__":
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(go, sys.argv[1:] or list(ALL)): print(r, flush=True)
