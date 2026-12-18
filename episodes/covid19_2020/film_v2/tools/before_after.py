"""before_after.py V1_DIR V2_DIR OUT_DIR : full-resolution before/after pairs.

V1_DIR / V2_DIR hold lossless stills named tX.XX.png (tools/stills.js output) of the V1 opening (film/) and the V2
opening (film_v2/) at the same film times. Each pair is written at native resolution, side by side (2 x 1080 x 1920)
under a labelled header, as OUT_DIR/<nn>_<name>.jpg (JPEG q95)."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

v1, v2, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'assets', 'fonts', 'Inter-VF.ttf')

PAIRS = [  # (t, file name, title)
    (0.55, 'opening_closeup', 'S01 opening close-up  (0.55 s)'),
    (2.85, 'ambulance', 'S04 ambulance  (2.85 s)'),
    (7.05, 'cafe_a', 'S07 cafe, cups rising  (7.05 s)'),
    (7.45, 'cafe_b', 'S07 cafe, the clink  (7.45 s)'),
    (7.95, 'mother', 'S08a mother at the window  (7.95 s)'),
    (8.55, 'daughter', 'S08a daughter arrives with her rabbit  (8.55 s)'),
    (8.95, 'hug_a', 'S08a the hug begins  (8.95 s)'),
    (9.55, 'hug_b', 'S08b hug close: hand travels to the head  (9.55 s)'),
    (10.25, 'hug_c', 'S08b hug close: the hair stroke  (10.25 s)'),
    (11.30, 'news', 'S09 the news  (11.30 s)'),
    (12.95, 'supermarket', 'S12 supermarket  (12.95 s)'),
    (13.30, 'mask_a', 'S13 mask on: fingers pinch the elastic  (13.30 s)'),
    (13.50, 'mask_b', 'S13 mask on: loops over the ears  (13.50 s)'),
    (13.85, 'airport', 'S14 airport  (13.85 s)'),
]

W, H, HEAD, GAP = 1080, 1920, 150, 24


def font(sz, wt):
    f = ImageFont.truetype(FONT, sz)
    try:
        f.set_variation_by_axes([wt])
    except Exception:
        pass
    return f


fT, fL = font(44, 800), font(38, 700)
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
for i, (t, name, title) in enumerate(PAIRS):
    if only and name not in only:
        continue
    a = Image.open(f'{v1}/t{t:.2f}.png').convert('RGB')
    b = Image.open(f'{v2}/t{t:.2f}.png').convert('RGB')
    im = Image.new('RGB', (2 * W + GAP, H + HEAD), (14, 14, 18))
    im.paste(a, (0, HEAD))
    im.paste(b, (W + GAP, HEAD))
    d = ImageDraw.Draw(im)
    d.text((W + GAP // 2, 22), title, font=fT, fill=(240, 240, 246), anchor='mt')
    d.text((28, 112), 'BEFORE  ·  V1', font=fL, fill=(170, 178, 192), anchor='lm')
    d.text((W + GAP + 28, 112), 'AFTER  ·  V2', font=fL, fill=(255, 206, 110), anchor='lm')
    p = f'{out}/{i + 1:02d}_{name}.jpg'
    im.save(p, quality=95, subsampling=0)
    print(p, im.size)
