import sys, sketches as K, eng as E, check
for w in sys.argv[1:]:
    song = getattr(K, w)()
    rep = {}
    E.mix(song, report=rep)
    print(w, check.stem_share(rep))
