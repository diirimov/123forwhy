"""which recording dances when. (clip, from s, to s, first beat, stretch, options). stretch 1: as quick as it was danced; 1.1: a tenth slower. Slower than life looks weightless, so nobody is slowed by much"""
A = (6, 19.5); PS = 6.05
def c(cl, s0, v=1.0, **k): return dict(b=A, mid=1, p=[(cl, s0, s0 + 13.5 * 60 / 134 / v + .4, 6, v)], **k)
SPECS = {
    # LIESBETH
    "hook": dict(b=(-1, 4), p=[("94_04", 19.25, 22.6, -1, 1.04)]),
    "hold": dict(b=(2, 8), p=[("94_12", 28.35, 29.9, 2, 1.16), ("104_13", .95, 2.6, 4.62, 1.0, dict(fade=.32, snap=0))]),
    "lies2": dict(b=(6, 19.5), mid=1, p=[("94_05", 26.9, 33.4, 6, 1.0)]),
    "pull": dict(b=(24, 34.5), p=[("94_04", 19.6, 22.2, 24, 1.02), ("18_03", 1.55, 2.75, 29.75, 1.0, dict(fade=.35, snap=0)), ("94_04", 22.1, 24.9, 31.9, 1.02, dict(fade=.35))]),
    # the one who steps too high, the one who reaches
    "high": dict(b=A, mid=1, p=[("94_12", 28.2, 31.6, 6, 1.02), ("94_05", 5.75, 9.2, 12.7, 1.0, dict(fade=.4))]),
    "reach": dict(b=A, mid=1, p=[("94_02", 15.3, 21.8, 6, 1.0)]),
    "spinA": dict(b=(6, 14), mid=1, p=[("61_12", 2.5, 6.2, 6, 1.0)]), "spinB": dict(b=(6, 14), mid=1, p=[("05_06", 1.66, 5.4, 6, 1.0)]),
    # a couple: two people recorded together
    "pairA": dict(b=(17.5, 26), face=0, ref=("60_15", 13.2), p=[("60_15", 12.1, 16.6, 17.5, .92, dict(scale=PS))]), "pairB": dict(b=(17.5, 26), face=0, ref=("60_15", 13.2), p=[("61_15", 12.1, 16.6, 17.5, .92, dict(scale=PS, wf="60_15"))]),
    # BRUNO
    "tired": dict(b=(20, 27), p=[("94_03", 15.6, 19.2, 20, 1.0)]),
    "fall": dict(b=(24, 34.5), p=[("94_03", 15.4, 17.5, 24, 1.05), ("104_13", 2.95, 4.1, 28.0, 1.05, dict(fade=.35, snap=0)), ("140_01", 0, 0, 29.6, 1, dict(r=1, fade=.35, warp=[(2.4, 29.6), (3.55, 30.9), (4.2, 31.4), (4.9, 32.0), (5.6, 33.2), (6.5, 35)]))]),
    # the crowd: thirteen beats each, used again at other beats, mirrored, at other places
    "c1": c("94_04", 19.0), "c2": c("94_11", 22.4), "c3": c("94_01", 4.9), "c4": c("94_12", 19.4), "c5": c("94_10", 5.6, .95), "c6": c("94_13", 3.4), "c7": c("94_03", 15.2, 1.05), "c8": c("94_02", 5.6), "c9": c("61_12", 1.2), "c10": c("111_05", .4), "c11": c("94_14", 16.4), "c12": c("94_05", 36.6), "c13": c("55_01", 6.8), "c14": c("94_14", 8.0), "c15": c("60_12", .6), "c16": c("91_09", 9.0, 1.1),
}
