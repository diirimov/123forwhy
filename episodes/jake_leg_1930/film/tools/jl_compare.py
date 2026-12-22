"""Side by side: actual frames of KURU V2, TETANUS and the JAKE LEG preview, matched by kind of shot.
usage: jl_compare.py KURU.mp4 TETANUS.mp4 JAKE.mp4 OUT.jpg"""
import subprocess, sys, io
from PIL import Image, ImageDraw, ImageFont
ku, te, ja, out = sys.argv[1:5]
ROWS = [('KURU V2', ku, [3.0, 16.0, 9.0, 24.0]), ('TETANUS', te, [3.0, 40.0, 9.0, 24.0]), ('JAKE LEG', ja, [4.1, 1.1, 6.9, 13.2])]
COLS = ['Face and emotion', 'Body and illness', 'Characters in the world', 'Interior acting']
f = lambda z: ImageFont.truetype(__file__.rsplit('/', 2)[0] + '/assets/fonts/' + FONT, z)
import os, glob
FONT = os.path.basename(sorted(glob.glob(__file__.rsplit('/', 2)[0] + '/assets/fonts/*nter*'))[0])
w, h, g, l, top = 540, 960, 14, 250, 80
im = Image.new('RGB', (l + 4 * (w + g), top + 3 * (h + g)), '#17120f'); d = ImageDraw.Draw(im)
for j, c in enumerate(COLS): d.text((l + j * (w + g) + w / 2, top / 2), c, font=f(34), fill='#e8d9c0', anchor='mm')
for i, (n, v, T) in enumerate(ROWS):
    d.text((l / 2, top + i * (h + g) + h / 2), n, font=f(36), fill='#f2c063' if i == 2 else '#e8d9c0', anchor='mm')
    for j, t in enumerate(T):
        b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(t), '-i', v, '-frames:v', '1', '-vf', f'scale={w}:{h}', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
        im.paste(Image.open(io.BytesIO(b)), (l + j * (w + g), top + i * (h + g)))
im.save(out, quality=92)
