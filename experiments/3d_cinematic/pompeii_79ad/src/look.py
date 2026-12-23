"""The cast: shape, colouring and grooming of every character. sRGB colours."""
OLIVE = (.80, .55, .40)
HERO = dict(
    name='marcus', lashLen=.50, lashThick=.72,
    shape=dict(gender=1, age=.47, muscle=.52, weight=.38, height=.5, race={'caucasian': .8, 'african': .12, 'asian': .08}, detail={
        '*eyes/?-eye-scale-incr': 1.0, '*eyes/?-eye-height2-incr': .55, '*eyes/?-eye-height1-incr': .25, '*eyes/?-eye-height3-incr': .25,
        '*eyes/?-eye-trans-out': .15,
        'head/head-oval': .45, 'head/head-scale-vert-incr': .25, 'head/head-fat-decr': .35, 'head/head-angle-in': .2,
        'nose/nose-hump-incr': .35, 'nose/nose-scale-vert-incr': .25, 'nose/nose-width2-decr': .3, 'nose/nose-point-down': .15, 'nose/nose-scale-depth-incr': .3, 'nose/nose-flaring-incr': .3,
        'mouth/mouth-scale-horiz-incr': .45, 'mouth/mouth-upperlip-volume-incr': .4, 'mouth/mouth-lowerlip-volume-incr': .45, 'mouth/mouth-cupidsbow-incr': .5,
        '*cheek/?-cheek-bones-incr': .55, '*cheek/?-cheek-volume-decr': .45, 'chin/chin-prominent-incr': .25, 'chin/chin-width-decr': .2, 'chin/chin-height-incr': .15,
        'neck/neck-scale-horiz-decr': .15}),
    skin=dict(tone=(.835, .585, .435), red=(.74, .36, .26), yellow=(.88, .67, .47), cool=(.62, .50, .45), deep=(.40, .19, .12), lip=(.63, .36, .285), freckles=240, stubble=.70, moles=5, age=.12, res=4096),
    eyes=dict(iris=(.46, .23, .08), ring=(.12, .05, .02), inner=(.85, .47, .14), irisA=.50),
    brows=dict(n=300, color=(.016, .009, .007), thick=1.25, w=1.25),
    hair=dict(kind='curly', color=(.038, .020, .013), tip=(.13, .068, .036), clumps=560, per=62, length=.058, curl=.0095, seed=4, width=.00019, lock=.0048, stray=.16, line=[76, 74, 64, 42, 20, -8, 8, 6, -28, -62], lenmap=[.80, .80, .62, .62, .72], fore=26),
    tunic=dict(color=(.80, .70, .54), stripe=(.50, .10, .09), hem=.50, sleeve=.80),
)
# ---- cast
import numpy as np
TONES = {'fair': dict(tone=(.90, .69, .56), red=(.83, .46, .37), yellow=(.92, .76, .60), cool=(.68, .56, .52), deep=(.46, .23, .16), lip=(.74, .40, .36)),
         'olive': dict(tone=(.835, .585, .435), red=(.74, .36, .26), yellow=(.88, .67, .47), cool=(.62, .50, .45), deep=(.40, .19, .12), lip=(.66, .33, .27)),
         'tan': dict(tone=(.72, .47, .33), red=(.63, .29, .20), yellow=(.77, .54, .36), cool=(.50, .39, .34), deep=(.30, .13, .08), lip=(.54, .26, .21)),
         'brown': dict(tone=(.52, .32, .22), red=(.47, .22, .15), yellow=(.58, .38, .25), cool=(.36, .27, .24), deep=(.19, .08, .05), lip=(.42, .20, .17))}
IRIS = {'brown': dict(iris=(.36, .20, .09), ring=(.12, .06, .03), inner=(.62, .37, .15)), 'hazel': dict(iris=(.40, .34, .14), ring=(.14, .11, .05), inner=(.66, .46, .16)), 'grey': dict(iris=(.38, .46, .50), ring=(.10, .14, .18), inner=(.60, .58, .42)), 'dark': dict(iris=(.20, .11, .06), ring=(.07, .035, .02), inner=(.34, .19, .09))}
HAIRC = {'black': ((.030, .020, .017), (.11, .075, .055)), 'brown': ((.055, .029, .017), (.20, .105, .055)), 'chestnut': ((.095, .040, .018), (.30, .14, .06)), 'grey': ((.22, .20, .18), (.55, .52, .48)), 'dkblond': ((.16, .095, .04), (.42, .28, .13))}
FACE = ['head/head-oval', 'head/head-round', 'head/head-square', 'head/head-triangular', 'head/head-rectangular', 'head/head-invertedtriangular', 'head/head-diamond', 'nose/nose-hump-incr', 'nose/nose-curve-concave', 'nose/nose-scale-horiz-incr', 'nose/nose-scale-vert-incr', 'nose/nose-point-up', 'nose/nose-point-down', 'nose/nose-width3-incr', 'chin/chin-width-incr', 'chin/chin-width-decr', 'chin/chin-prominent-incr', 'chin/chin-height-incr', 'chin/chin-cleft-incr', 'mouth/mouth-scale-horiz-incr', 'mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-scale-horiz-decr', '*cheek/?-cheek-bones-incr', '*cheek/?-cheek-volume-incr', '*cheek/?-cheek-volume-decr', '*eyes/?-eye-corner2-down', '*eyes/?-eye-corner2-up', '*eyes/?-eye-trans-in', '*eyes/?-eye-trans-out', 'eyebrows/eyebrows-angle-up', 'eyebrows/eyebrows-angle-down', 'forehead/forehead-scale-vert-incr', '*eyes/?-eye-bag-incr']
def make(name, seed, g=1, age=.5, tone='olive', iris='brown', hair=('curly', 'brown'), beard=None, stubble=.3, tunic=None, muscle=.5, weight=.5, height=.5, lines=.15, freck=30, eye=.75, res=1536, scale=1., brow=1., extra=None, face=None, hk=None, lod=1):
    r = np.random.default_rng(seed); d = {'*eyes/?-eye-scale-incr': eye, '*eyes/?-eye-height2-incr': eye * .5}
    for k in r.choice(FACE, 9, replace=False): d[k] = float(r.uniform(.25, .75))
    d.update(face or {}); kind, hc = hair; c, tp = HAIRC[hc]; per = 26 if lod else 64; nC = 230 if lod else 520; w = .00034 if lod else .00019
    H = {'curly': dict(kind='curly', length=r.uniform(.045, .065), curl=.0095, clumps=nC, per=per, stray=.13), 'crop': dict(kind='crop', length=r.uniform(.026, .036), curl=.0030, clumps=int(nC * 1.5), per=int(per * .8), lift=.5, sweep=.2, lock=.0055), 'waves': dict(kind='waves', length=.085, curl=.0080, clumps=nC, per=per, grav=.24, lenmap=[.8, .9, .95, 1.1, 1.2], turns=1.1),
         'ring': dict(kind='ring', length=.032, curl=.005, clumps=int(nC * .7), per=per, top=26, lift=.45), 'bun': dict(kind='bun', length=.2, curl=.006, clumps=int(nC * 1.9), per=per, pts=14, stray=.05, line=[62, 62, 56, 38, 18, 2, 12, 8, -20, -50], lock=.0060)}[kind]
    H.update(color=c, tip=tp, seed=seed, width=w); H.update(hk or {})
    L = dict(name=name, shape=dict(gender=g, age=age, muscle=muscle, weight=weight, height=height, race={'caucasian': .8, 'african': .12 if tone != 'brown' else .75, 'asian': .08}, detail=d, scale=scale), skin=dict(TONES[tone], freckles=freck, stubble=stubble if g > .5 and age > .3 else 0., moles=4, age=lines, res=res, strokes=3200), eyes=dict(IRIS[iris]),
             brows=dict(n=170 if g > .5 else 120, color=c if hc != 'grey' else (.25, .23, .21), thick=(1.1 if g > .5 else .62) * brow, w=1.35), hair=H, tunic=tunic or dict(color=(.8, .72, .58)))
    if beard: L['beard'] = dict(color=c, tip=tp, length=beard, curl=.0028, clumps=560, per=11, width=.00036, seed=seed + 1, lift=.30, lock=.0034, stray=.22, turns=.9, lenmap=[1, 1, 1, 1, 1])
    if extra: L['extras'] = extra
    return L
C = dict(cream=(.84, .76, .62), ochre=(.74, .52, .22), madder=(.56, .17, .12), woad=(.25, .37, .46), green=(.36, .42, .25), brown=(.42, .28, .18), rust=(.66, .33, .17), rose=(.70, .42, .36), grey=(.52, .48, .44), saffron=(.86, .62, .24), plum=(.36, .18, .28), sky=(.52, .62, .66))
BROTHER = make('lucius', 21, 1, .235, 'olive', 'brown', ('curly', 'brown'), None, 0., dict(color=(.40, .50, .50), stripe=(.80, .70, .50), hem=.50, sleeve=.80), muscle=.45, weight=.45, freck=120, eye=1.0, res=3072, lines=0, face={'head/head-round': .3, 'nose/nose-hump-incr': 0, 'nose/nose-point-up': .4, 'eyebrows/eyebrows-angle-up': .2, '*cheek/?-cheek-volume-incr': .4}, hk=dict(length=.052, clumps=420, per=52, width=.00021), brow=.75)
CAST = dict(
 fruitman=make('fruitman', 31, 1, .80, 'tan', 'hazel', ('ring', 'grey'), .022, .2, dict(color=C['brown'], hem=.48, sleeve=.95), .4, .72, .45, .65, 20, res=2048),
 baker=make('baker', 32, 1, .60, 'olive', 'brown', ('crop', 'black'), None, .6, dict(color=C['cream'], hem=.46, sleeve=.7), .6, .85, .5, .35, 10, res=2048),
 clothwoman=make('clothwoman', 33, 0, .55, 'olive', 'brown', ('bun', 'brown'), None, 0, dict(color=C['madder'], hem=.17, sleeve=.95, hemc=(.85, .66, .30)), .4, .55, .45, .15, 25, res=2048),
 woman1=make('woman1', 34, 0, .47, 'fair', 'grey', ('bun', 'chestnut'), None, 0, dict(color=C['sky'], hem=.17, sleeve=.9, hemc=(.80, .72, .5)), .4, .45, .5, .05, 60, res=2048),
 woman2=make('woman2', 35, 0, .72, 'tan', 'dark', ('bun', 'grey'), None, 0, dict(color=C['plum'], hem=.17, sleeve=1.), .4, .65, .4, .6, 10),
 woman3=make('woman3', 36, 0, .5, 'brown', 'dark', ('bun', 'black'), None, 0, dict(color=C['saffron'], hem=.17, sleeve=.9), .45, .5, .5, .1, 0),
 man1=make('man1', 41, 1, .58, 'brown', 'dark', ('crop', 'black'), .014, .5, dict(color=C['green'], hem=.5, sleeve=.8), .65, .5, .42, .25, 0),
 man2=make('man2', 42, 1, .52, 'olive', 'brown', ('curly', 'black'), .018, .4, dict(color=C['ochre'], hem=.5, sleeve=.8), .6, .5, .55, .2, 20),
 man3=make('man3', 43, 1, .75, 'fair', 'grey', ('crop', 'grey'), None, .5, dict(color=C['cream'], stripe=(.42, .10, .22), hem=.42, sleeve=.95), .45, .6, .5, .6, 15),
 man4=make('man4', 44, 1, .48, 'tan', 'hazel', ('waves', 'chestnut'), None, .4, dict(color=C['woad'], hem=.5, sleeve=.8), .6, .4, .5, .1, 80),
 man5=make('man5', 45, 1, .62, 'olive', 'dark', ('ring', 'black'), .03, .2, dict(color=C['rust'], hem=.5, sleeve=.8), .55, .75, .45, .4, 10),
 man6=make('man6', 46, 1, .50, 'olive', 'brown', ('crop', 'brown'), None, .5, dict(color=C['grey'], stripe=C['madder'], hem=.5, sleeve=.8), .7, .5, .6, .15, 30),
 girl=make('girl', 51, 0, .23, 'olive', 'hazel', ('bun', 'dkblond'), None, 0, dict(color=C['rose'], hem=.30, sleeve=.8), .4, .45, .5, 0, 140, eye=1.),
 boy2=make('boy2', 52, 1, .21, 'tan', 'dark', ('crop', 'black'), None, 0, dict(color=C['ochre'], hem=.5, sleeve=.8), .45, .4, .5, 0, 60, eye=1.))
