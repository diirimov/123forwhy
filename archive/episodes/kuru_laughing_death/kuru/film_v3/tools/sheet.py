# python3 tools/sheet.py outdir sheet.jpg [cols] : contact sheet of the pngs in outdir (sorted by time), labelled
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
fs = sorted(glob.glob(os.path.join(d, 't*.png')), key=lambda f: float(os.path.basename(f)[1:-4]))
w, h = 270, 480; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h), 'black'); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * h; S.paste(im, (x, y)); D.text((x + 6, y + 6), os.path.basename(f)[1:-4], fill='yellow')
S.save(out, quality=88)
