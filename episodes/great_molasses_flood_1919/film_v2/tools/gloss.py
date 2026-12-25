"""python3 gloss.py V1.mp4 V2_SEGMENT_DIR|V2.mp4 : how much of the flood is highlight. Crops that show nothing but the flood in both versions; share of pixels lighter than 45 % grey, and the mean lightness"""
import sys, subprocess, numpy as np, glob, os, re
C = [(1.15, 330, 260, 620, 560), (2.95, 40, 560, 380, 620), (13.10, 330, 900, 420, 420), (13.40, 200, 760, 640, 560), (14.75, 480, 560, 420, 380)]          # t, x, y, w, h
def frame(src, t):
    if os.path.isdir(src):
        k = round(t * 60); S = sorted((int(re.search(r's_(\d+)', f).group(1)), f) for f in glob.glob(src + '/s_*.mp4')); a, f = [q for q in S if q[0] <= k][-1]; src, t = f, (k - a) / 60
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.4f}', '-i', src, '-frames:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1920, 1080, 3).astype(float)
tot = []
for t, x, y, w, h in C:
    L = [(frame(s, t)[y:y + h, x:x + w] @ [.2126, .7152, .0722]) for s in sys.argv[1:3]]; a, b = [(q > 115).mean() * 100 for q in L]; tot.append((a, b)); print(f'{t:6.2f} s  highlight V1 {a:5.1f} %  V2 {b:5.1f} %   mean lightness V1 {L[0].mean():5.1f}  V2 {L[1].mean():5.1f}')
a, b = np.mean(tot, 0); print(f'all: {a:.1f} % -> {b:.1f} %, {100 * (1 - b / a):.0f} % less')
