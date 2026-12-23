"""frames (EXR) + mix -> film.   python film.py FRAMES OUT.mp4 [--fps 60] [--step 1]"""
import sys, os, subprocess, numpy as np, cv2, argparse
from multiprocessing import Pool
import post; from post import smooth
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--step', type=int, default=1); ap.add_argument('--a', type=int, default=0); ap.add_argument('--b', type=int, default=899); ap.add_argument('--crf', default='15'); ap.add_argument('--png'); A = ap.parse_args()
def transitions(x, f):
    """4.5 s: the ash takes the light. 6.0 s: the dawn floods the dark and settles into morning."""
    if 258 <= f < 270: x = x * float(1 - .93 * smooth(259, 269, f))
    if 270 <= f < 276: x = x * float(smooth(268, 276, f))
    g = float(smooth(341, 359.5, f)) ** 1.6 if f < 360 else float(smooth(381, 360, f)) ** 1.4 if f < 382 else 0.
    if f >= 270 and g > 0: h, w = x.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx - w * .62) / w, (yy - h * .34) / h); m = np.clip(g * 1.9 - r * .85, 0, 1)[..., None]; gold = np.array([1., .93, .76]); x = 1 - (1 - x) * (1 - gold * m * .97); x = x * (1 - g * .15) + gold * g * .15
    return np.clip(x, 0, 1)
def one(f):
    cv2.setNumThreads(1); x = post.finish(f'{A.src}/{f:04d}.exr', f, post.kind_of(f), f / 60); x = transitions(x, f); rg = np.random.default_rng(f); return ((x + (rg.random(x.shape) - .5) / 255) * 255 + .5).clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    F = [f for f in range(A.a, A.b + 1, A.step)]; miss = [f for f in F if not os.path.exists(f'{A.src}/{f:04d}.exr')]
    if miss: print('missing', len(miss), miss[:20]); F = [f for f in F if f not in miss]
    h, w = one(F[0]).shape[:2]; mix = f'{post.ROOT}/audio/POMPEII_MIX.wav'; cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(60 / A.step), '-i', '-', '-ss', str(A.a / 60), '-i', mix, '-c:v', 'libx264', '-preset', 'slow', '-crf', A.crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-c:a', 'aac', '-b:a', '320k', '-t', str(len(F) * A.step / 60), '-movflags', '+faststart', A.out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with Pool(4) as P:
        for f, x in zip(F, P.imap(one, F, chunksize=2)): p.stdin.write(x.tobytes()); (A.png and f % 1 == 0) and cv2.imwrite(f'{A.png}/{f:04d}.png', x[..., ::-1])
    p.stdin.close(); p.wait(); print('ok', A.out, len(F))
