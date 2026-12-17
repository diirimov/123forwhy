#!/usr/bin/env python3
# hands_qc.py FILM.mp4 OUT.jpg : one row of 8 frames (from the encoded file) for every hand interaction in the film
import subprocess, sys, io
from PIL import Image, ImageDraw
F, OUT = sys.argv[1], sys.argv[2]
ROWS = [('S03 reach', 4.55, 5.37), ('S04 hesitate', 5.40, 7.10), ('S05 withdraw', 7.20, 8.90), ('S06 examine', 9.00, 10.70),
        ('S07 POV fade', 10.80, 12.50), ('S08 chest', 12.55, 14.30), ('S11 Mom sets plate', 17.95, 19.65), ('S13 push', 21.50, 23.25),
        ('S16 glass', 26.90, 28.62), ('S19 pen', 32.28, 34.00), ('S21 gestures', 36.75, 38.03), ('S22 squeeze', 38.10, 39.38),
        ('S28 Mom hand', 48.40, 50.12), ('S29 pull', 50.20, 51.90), ('S31a warm cup', 53.75, 54.60), ('S32 chest', 55.56, 57.28), ('S33 touch', 57.35, 59.08)]
N, TW, TH, LW = 8, 135, 240, 150
sheet = Image.new('RGB', (LW + N * TW, len(ROWS) * TH), (16, 16, 16)); d = ImageDraw.Draw(sheet)
for r, (name, a, b) in enumerate(ROWS):
    d.text((8, r * TH + 8), name, fill=(240, 240, 240)); d.text((8, r * TH + 24), f'{a:.2f}-{b:.2f} s', fill=(170, 170, 170))
    for i in range(N):
        t = a + (b - a) * i / (N - 1)
        png = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', F, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout
        sheet.paste(Image.open(io.BytesIO(png)).convert('RGB').resize((TW, TH)), (LW + i * TW, r * TH))
sheet.save(OUT, quality=88); print(OUT, sheet.size)
