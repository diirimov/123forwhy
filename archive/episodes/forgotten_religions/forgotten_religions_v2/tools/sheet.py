import sys, glob
from PIL import Image, ImageDraw
d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 5
fs = sorted(sorted(glob.glob(d + '/f_*.png') + glob.glob(d + '/f_*.jpg'))); w, h = 270, 480
rows = (len(fs) + cols - 1) // cols; S = Image.new('RGB', (cols * w, rows * (h + 24)), 'black'); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 24); S.paste(im, (x, y + 24)); D.text((x + 6, y + 4), f.split('f_')[1][:-4] + 's', fill='white')
S.save(out)
