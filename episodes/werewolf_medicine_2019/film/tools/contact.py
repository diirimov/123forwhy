"""python3 tools/contact.py DIR OUT.jpg COLS WIDTH [FROM TO]: numbered sheet of s_<t>.png"""
import sys, glob, os
from PIL import Image, ImageDraw
d, o, c, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); a, b = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (0, 1e9)
L = sorted((float(os.path.basename(f)[2:-4]), f) for f in glob.glob(d + "/s_*.png")); L = [q for q in L if a <= q[0] < b]; h = w * 16 // 9; r = -(-len(L) // c); S = Image.new("RGB", (c * (w + 4), r * (h + 4)), "white"); D = ImageDraw.Draw(S)
for i, (t, f) in enumerate(L): x, y = i % c * (w + 4), i // c * (h + 4); S.paste(Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS), (x, y)); D.rectangle([x, y, x + 46, y + 13], fill="black"); D.text((x + 3, y + 1), "%.2f" % t, fill="yellow")
S.save(o, quality=88)
