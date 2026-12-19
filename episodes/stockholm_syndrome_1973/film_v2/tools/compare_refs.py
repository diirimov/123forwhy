"""compare_refs.py MP4 OUT.jpg [REF_DIR] : the new film's frames (pulled from the ENCODED preview) beside frames of
the delivered reference films, labelled, 2 rows x 3 pairs. REF_DIR holds stills of the reference films
(kuru_NN.jpg, tetanus_v4_NN.jpg, black_death_NN.jpg), extracted with ffmpeg from the finals that
`bash tools/fetch_asset.sh finals` restores (12 evenly spaced frames per film)."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
mp4, out = sys.argv[1], sys.argv[2]
R = (sys.argv[3] if len(sys.argv) > 3 else 'ref_frames').rstrip('/') + '/'
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fonts', 'Inter-VF.ttf')
PAIRS = [  # (t in the new film, label, reference frame, reference label)
    (0.62, 'COVID-19 · S01 masked close-up (0.6 s)', 'kuru_01.jpg', 'KURU · close-up'),
    (8.95, 'COVID-19 · S08a kitchen, the hug (8.9 s)', 'tetanus_v4_04.jpg', 'TETANUS V4 · father and daughter'),
    (7.45, 'COVID-19 · S07 café, the clink (7.4 s)', 'tetanus_v4_09.jpg', 'TETANUS V4 · two at a table'),
    (9.75, 'COVID-19 · S08b Lily close (9.7 s)', 'tetanus_v4_10.jpg', 'TETANUS V4 · Lena close'),
    (6.55, 'COVID-19 · S06 the normal street (6.5 s)', 'black_death_08.jpg', 'BLACK DEATH · street crowd'),
    (11.45, 'COVID-19 · S09 the news (11.4 s)', 'kuru_11.jpg', 'KURU · two faces'),
]
w, h, lab, gap = 405, 720, 46, 14
import tempfile; tmp = tempfile.mkdtemp(prefix='cmp_'); os.makedirs(tmp, exist_ok=True)
font = ImageFont.truetype(FONT, 20); font.set_variation_by_axes([700]) if hasattr(font, 'set_variation_by_axes') else None
cols, rows = 3, 2
pw = 2 * w + 6
sheet = Image.new('RGB', (cols * pw + (cols + 1) * gap, rows * (h + lab) + (rows + 1) * gap), (14, 14, 18))
d = ImageDraw.Draw(sheet)
for i, (t, l1, rf, l2) in enumerate(PAIRS):
    fp = f'{tmp}/new_{i}.png'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(t), '-i', mp4, '-frames:v', '1', fp], check=True)
    a = Image.open(fp).convert('RGB').resize((w, h), Image.LANCZOS)
    b = Image.open(R + rf).convert('RGB').resize((w, h), Image.LANCZOS)
    cx, cy = gap + (i % cols) * (pw + gap), gap + (i // cols) * (h + lab + gap)
    sheet.paste(a, (cx, cy + lab)); sheet.paste(b, (cx + w + 6, cy + lab))
    d.text((cx + 4, cy + 12), l1, font=font, fill=(255, 214, 120))
    d.text((cx + w + 10, cy + 12), l2, font=font, fill=(190, 200, 215))
sheet.save(out, quality=90)
print(out, sheet.size)
