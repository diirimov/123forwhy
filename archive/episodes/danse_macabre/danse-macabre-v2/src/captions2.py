"""V2 captions: narration word reveal (sped-up narration timings), DEATH title on the drop, short story captions."""
import math, json, os
from core import *

B = bar_t
FONT = 'Cinzel.ttf'
TITLE_F = 'Unifraktur.ttf'
NT = json.load(open(os.path.join(ROOT, 'data/narration_words.json')))
NARR = [[(w['word'], w['t'], w.get('col')) for w in line] for line in NT['lines']]
TITLE = [(w['word'], w['t']) for w in NT['title']]
NARR_CLEAR = NT['title'][0]['t'] - 0.06
TITLE_END = bar_t(4) - 0.05

STORY = [
    ('PARIS, 1424.', B(4) + 0.12, B(5) + 1.0, ['1424.']),
    ('THE CEMETERY OF THE HOLY INNOCENTS', B(6) + 0.05, B(7) + 1.2, ['HOLY', 'INNOCENTS']),
    ('NOT THE KING.', B(12) + 0.05, B(13) - 0.08, ['KING.']),
    ('NOT THE KNIGHT.', B(15), B(16) - 0.08, ['KNIGHT.']),
    ('NOT THE RICH.', B(17) + 0.05, B(18) + 1.0, ['RICH.']),
    ('NOT THE CHURCH.', B(20), B(21) - 0.08, ['CHURCH.']),
    ('NOT THE POOR.', B(22), B(23) - 0.08, ['POOR.']),
    ('EVERYONE DANCES.', bar_t(25, 8), B(27) - 0.08, ['EVERYONE']),
    ('DEATH MAKES EVERYONE EQUAL.', B(29), B(31) - 0.08, ['EQUAL.']),
    ("NOW IT'S YOUR TURN.", bar_t(33, 12) + 0.05, 60.5, ['YOUR', 'TURN.']),
]


def _text(c, s, x, y, f, col, outline=14.0, alpha=1.0, grad=None):
    blob = skia.TextBlob.MakeFromString(s, f)
    c.drawTextBlob(blob, x + 4, y + 6, fill('#000000', 0.6 * alpha, blur=6))
    c.drawTextBlob(blob, x, y, stroke('#0d0908', outline, alpha))
    if grad is not None:
        p = lin_grad((0, y - f.getSize() * 0.8), (0, y + f.getSize() * 0.1), grad)
        p.setAlphaf(alpha)
        c.drawTextBlob(blob, x, y, p)
    else:
        c.drawTextBlob(blob, x, y, fill(col, alpha))


def narration(c, t):
    if t > NARR_CLEAR + 0.2:
        return
    out = clamp((NARR_CLEAR + 0.2 - t) / 0.2)
    f = font(FONT, 76)
    f.setEmbolden(True)
    y0 = 330
    for li, line in enumerate(NARR):
        widths = [f.measureText(w + ' ') for w, _, _ in line]
        x = W / 2 - sum(widths) / 2 + f.measureText(' ') / 2
        y = y0 + li * 100
        for (w, t0, col), wd in zip(line, widths):
            if t >= t0 - 0.02:
                u = ramp(t, t0 - 0.02, t0 + 0.1)
                s = lerp(1.3, 1.0, ease_out_back(u, 2.2))
                with Save(c):
                    cx = x + wd / 2
                    c.translate(cx, y - 26)
                    c.scale(s, s)
                    c.translate(-cx, -(y - 26))
                    _text(c, w, x, y, f, col or '#fbf3df', 15, out * clamp(u * 3))
            x += wd


def title(c, t):
    if t < TITLE[0][1] - 0.05 or t > TITLE_END + 0.4:
        return
    out = clamp((TITLE_END + 0.4 - t) / 0.4)
    y = 360
    small = font(TITLE_F, 110)
    for w, t0 in TITLE:
        if t < t0 - 0.02:
            continue
        u = ramp(t, t0 - 0.02, t0 + 0.15)
        a = clamp(u * 2) * out
        if w == 'The':
            _text(c, w, W / 2 - small.measureText(w) / 2, y, small, '#efe4c8', 12, a)
        elif w in ('Dance', 'of'):
            fT = font(TITLE_F, 190)
            full = fT.measureText('Dance ') + small.measureText('of')
            x0 = W / 2 - full / 2
            if w == 'Dance':
                _text(c, w, x0, y + 180, fT, None, 15, a, ['#fff1c4', '#e8b84a', '#a8741c'])
            else:
                _text(c, w, x0 + fT.measureText('Dance '), y + 180, small, None, 12, a, ['#fff1c4', '#e8b84a', '#a8741c'])
        else:
            fD = font(TITLE_F, 300)
            ww = fD.measureText(w)
            s = lerp(1.8, 1.0, ease_out_back(u, 1.6))
            with Save(c):
                c.translate(W / 2, y + 380)
                c.scale(s, s)
                c.translate(-W / 2, -(y + 380))
                _text(c, w, W / 2 - ww / 2, y + 460, fD, None, 18, a, ['#ffe0d0', '#e0484a', '#7a1020'])


def wrap(words, f, maxw):
    lines, cur = [], []
    for w in words:
        if cur and f.measureText(' '.join(cur + [w])) > maxw:
            lines.append(cur)
            cur = [w]
        else:
            cur.append(w)
    if cur:
        lines.append(cur)
    return lines


def story(c, t):
    for text, t0, t1, keys in STORY:
        if t < t0 or t > t1 + 0.25:
            continue
        a = min(ramp(t, t0, t0 + 0.2), clamp((t1 + 0.25 - t) / 0.25))
        big = text.startswith('NOW') or text.startswith('NOT')
        f = font(FONT, 92 if big else 70)
        f.setEmbolden(True)
        lines = wrap(text.split(' '), f, 920)
        y0 = 320
        wi = 0
        for li, line in enumerate(lines):
            s_line = ' '.join(line)
            x = W / 2 - f.measureText(s_line) / 2
            y = y0 + li * f.getSize() * 1.2
            for w in line:
                tw = t0 + wi * PERIOD / 4
                u = ramp(t, tw, tw + 0.16)
                dy = (1 - ease_out_back(u, 2.0)) * 36
                col = '#e8c063' if w in keys else '#f6eedb'
                if w in keys and (text.startswith('NOT') or text.startswith('NOW')):
                    col = '#e8504a'
                _text(c, w, x, y + dy, f, col, 16, a * clamp(u * 2))
                x += f.measureText(w + ' ')
                wi += 1


def draw(c, t):
    narration(c, t)
    title(c, t)
    story(c, t)
