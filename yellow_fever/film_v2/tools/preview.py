# python3 tools/preview.py OUT.png layer1.png layer2.png ... [--crop]  -> stacked, centre-cropped to 1080x1920
import sys
from PIL import Image
out = sys.argv[1]; ls = [a for a in sys.argv[2:] if not a.startswith('--')]
base = Image.open(ls[0]).convert('RGBA')
for l in ls[1:]: base.alpha_composite(Image.open(l).convert('RGBA'))
w, h = base.size; x0 = (w - 1080) // 2; y0 = (h - 1920) // 2
base.crop((x0, y0, x0 + 1080, y0 + 1920)).convert('RGB').save(out)
