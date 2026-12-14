"""V2 renderer. python render2.py START END OUT.mp4 | --still t1,t2 out_#.jpg (times in seconds)"""
import sys, os, subprocess, time
import numpy as np, cv2
from core import *
import shots_a as A, shots_b as Bs, captions2, post

B = bar_t
INFO = skia.ImageInfo.Make(W, H, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType)
SHOTS = [
    (0.0, bar_t(3, 8), A.s01a_mirror), (bar_t(3, 8), B(4), A.s01b_reaction),
    (B(4), B(5), A.s02a_paris), (B(5), B(6), A.s02b_track),
    (B(6), B(7), A.s03a_painter), (B(7), B(8), A.s03b_brush), (B(8), B(9), A.s04_awaken),
    (B(9), B(10), A.s05a_enter), (B(10), B(11), A.s05b_guards), (B(11), B(12), A.s06a_retreat),
    (B(12), B(13), A.s06b_crown), (B(13), B(15), A.s07_duel), (B(15), B(16), A.s08_knight_dance),
    (B(16), B(17), A.s09a_bargain), (B(17), B(18), A.s09b_dust), (B(18), B(19), A.s09c_led_away),
    (B(19), B(21), Bs.s10_priest), (B(21), B(23), Bs.s11_peasant),
    (B(23), bar_t(23, 8), Bs.s12a_street_king), (bar_t(23, 8), B(24), Bs.s12b_street_others),
    (B(24), bar_t(24, 12), Bs.s12c_square_in), (bar_t(24, 12), B(25), Bs.s12d_breath),
    (B(25), B(26), Bs.s13a_drop), (B(26), B(27), Bs.s13b_lineup), (B(27), bar_t(27, 8), Bs.s13c_feet),
    (bar_t(27, 8), B(28), Bs.s13d_ring), (B(28), B(29), Bs.s14a_strip), (B(29), B(30), Bs.s14b_xform),
    (B(30), B(31), Bs.s14c_wave), (B(31), B(33), Bs.s15_moon), (B(33), 60.01, Bs.s16_reveal),
]
WHIPS = [B(4), B(6), B(9), B(13), B(16), B(19), B(21), B(25)]
WIPES = [(B(11), 1), (B(15), -1), (bar_t(23, 8), 1), (B(24), -1), (B(29), 1)]


def shot_at(t):
    for a, b, fn in SHOTS:
        if a <= t < b:
            return fn
    return SHOTS[-1][2]


def scene(t, frame):
    s = skia.Surface.MakeRaster(INFO)
    c = s.getCanvas()
    c.clear(hexc('#0b0d1c'))
    fx = shot_at(t)(c, t, frame) or {}
    return s.makeImageSnapshot().toarray(), fx


def frame_img(frame):
    t = frame / FPS
    img, fx = scene(t, frame)
    rgb = post.grade(img, frame, flash=fx.get('flash', 0.0))
    if fx.get('dim'):
        rgb = (rgb.astype(np.float32) * (1 - fx['dim'])).astype(np.uint8)
    for tw in WHIPS:
        d = abs(t - tw)
        if d < 0.09:
            k = int(1 + 80 * (1 - d / 0.09) ** 2)
            rgb = cv2.blur(rgb, (k, 1))
    if t > 59.62:
        a = smooth(ramp(t, 59.62, 60.0))
        i0, _ = scene(0.0, 0)
        r0 = post.grade(i0, 0)
        rgb = (rgb.astype(np.float32) * (1 - a) + r0.astype(np.float32) * a).astype(np.uint8)
    ov = skia.Surface.MakeRaster(INFO)
    oc = ov.getCanvas()
    oc.clear(skia.ColorTRANSPARENT)
    for tw, dirn in WIPES:
        d = (t - tw) / 0.2
        if -1 < d < 1:
            x = W / 2 + dirn * d * (W * 0.95)
            pth = smooth_poly([(x - 260, -50), (x + 200, -50), (x + 300, H + 50), (x - 160, H + 50)], True, 0.2)
            oc.drawPath(pth, fill('#07060c'))
            oc.drawPath(pth, stroke('#2a2238', 10))
    if fx.get('knock'):
        oc.drawRect(skia.Rect.MakeXYWH(0, 0, W, H), fill('#000000', 0.25 * clamp(fx['knock'])))
    captions2.draw(oc, t)
    return post.over(rgb, ov.makeImageSnapshot().toarray())


def main():
    if sys.argv[1] == '--still':
        for ts in sys.argv[2].split(','):
            fr = int(round(float(ts) * 60))
            cv2.imwrite(sys.argv[3].replace('#', '%05.2f' % float(ts)), cv2.cvtColor(frame_img(fr), cv2.COLOR_RGB2BGR))
        return
    a, b, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r',
           str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', os.environ.get('PRESET', 'medium'), '-crf',
           os.environ.get('CRF', '15'), '-pix_fmt', 'yuv420p', '-x264-params', 'keyint=60:min-keyint=60', out]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    for fr in range(a, b):
        pr.stdin.write(frame_img(fr).tobytes())
        if (fr - a) % 60 == 0:
            print('frame', fr, '%.2fs/f' % ((time.time() - t0) / (fr - a + 1)), flush=True)
    pr.stdin.close()
    pr.wait()


if __name__ == '__main__':
    main()
