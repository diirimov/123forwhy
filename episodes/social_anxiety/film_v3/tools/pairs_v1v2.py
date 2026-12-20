"""pairs_v1v2.py V1_DIR V2_DIR OUT_DIR t:name:title ... : full-resolution V1 -> V2 pairs at the same film times.
V1_DIR / V2_DIR hold contact.js stills (f_0012.60.png). Each pair: 2 x 1080 x 1920 side by side under a labelled
header, OUT_DIR/<nn>_<name>.jpg (JPEG q92)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
a_dir, b_dir, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts', 'Inter-VF.ttf')
def font(sz, wt):
    f = ImageFont.truetype(FONT, sz)
    try: f.set_variation_by_axes([wt])
    except Exception: pass
    return f
W, H, HEAD, GAP = 1080, 1920, 140, 24
for i, spec in enumerate(sys.argv[4:]):
    t, name, title = spec.split(':', 2)
    fn = 'f_%s.png' % ('%.2f' % float(t)).rjust(7, '0')
    im = Image.new('RGB', (W * 2 + GAP, H + HEAD), (14, 14, 18))
    d = ImageDraw.Draw(im)
    d.text((24, 22), title, fill=(240, 236, 228), font=font(46, 700))
    for k, (dd, lab) in enumerate(((a_dir, 'V1'), (b_dir, 'V2'))):
        x = k * (W + GAP)
        im.paste(Image.open(os.path.join(dd, fn)).convert('RGB'), (x, HEAD))
        d.rectangle([x + 18, HEAD + 18, x + 128, HEAD + 88], fill=(0, 0, 0))
        d.text((x + 34, HEAD + 24), lab, fill=(255, 210, 120) if k else (200, 200, 200), font=font(48, 800))
    im.save(os.path.join(out, '%02d_%s.jpg' % (i + 1, name)), quality=92)
    print('wrote', name)
