# python3 tools/strip.py outdir out.jpg x y w h [cols] : crop the same box from every still and tile it (labelled)
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; x, y, w, h = map(int, sys.argv[3:7]); cols = int(sys.argv[7]) if len(sys.argv) > 7 else 8
fs = sorted(glob.glob(os.path.join(d, 't*.png')), key=lambda f: float(os.path.basename(f)[1:-4]))
sc = min(1, 260 / w); tw, th = int(w * sc), int(h * sc); rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * th)); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').crop((x, y, x + w, y + h)).resize((tw, th)); px, py = (i % cols) * tw, (i // cols) * th; S.paste(im, (px, py)); D.text((px + 4, py + 4), os.path.basename(f)[1:-4], fill='yellow')
S.save(out, quality=88)
