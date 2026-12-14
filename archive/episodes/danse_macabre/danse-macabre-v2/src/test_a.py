import sys
from core import *
import shots_a as A, post, cv2, numpy as np
INFO = skia.ImageInfo.Make(W, H, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType)
SH=[(0,A.bar_t(3,8),A.s01a_mirror),(A.bar_t(3,8),A.bar_t(4),A.s01b_reaction),(A.bar_t(4),A.bar_t(5),A.s02a_paris),(A.bar_t(5),A.bar_t(6),A.s02b_track),
(A.bar_t(6),A.bar_t(7),A.s03a_painter),(A.bar_t(7),A.bar_t(8),A.s03b_brush),(A.bar_t(8),A.bar_t(9),A.s04_awaken),(A.bar_t(9),A.bar_t(10),A.s05a_enter),
(A.bar_t(10),A.bar_t(11),A.s05b_guards),(A.bar_t(11),A.bar_t(12),A.s06a_retreat),(A.bar_t(12),A.bar_t(13),A.s06b_crown),(A.bar_t(13),A.bar_t(15),A.s07_duel),
(A.bar_t(15),A.bar_t(16),A.s08_knight_dance),(A.bar_t(16),A.bar_t(17),A.s09a_bargain),(A.bar_t(17),A.bar_t(18),A.s09b_dust),(A.bar_t(18),A.bar_t(19),A.s09c_led_away)]
out=sys.argv[1]
for tt in [float(x) for x in sys.argv[2].split(',')]:
    for a,b,fn in SH:
        if a<=tt<b: break
    s=skia.Surface.MakeRaster(INFO); c=s.getCanvas(); c.clear(hexc('#0b0d1c'))
    fx=fn(c,tt,int(tt*60)) or {}
    rgb=post.grade(s.makeImageSnapshot().toarray(),int(tt*60),flash=fx.get('flash',0))
    cv2.imwrite(out.replace('#','%05.2f'%tt),cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR))
