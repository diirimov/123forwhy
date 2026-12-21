"""Title card and TikTok-style captions, composited after the grade so they stay crisp.

Safe zone (1080x1920 TikTok): keep text within x 80..940 (right-hand icons live at x > 950 from
y ~ 900 to 1600) and above y ~ 1560 (description/UI). Captions sit at y ~ 1230..1520."""
import math
import functools
import numpy as np
import skia
from core import *

YEL = hexc("#ffd23f")
ICE = hexc("#9fdcff")
AMB = hexc("#ffb347")
WHITE = hexc("#ffffff")

CAP_FONT = "Montserrat-ExtraBold.ttf"
CAP_SIZE = 68

# narration line, word timings (film seconds) filled from the TTS alignment (narration.json)
NARR = []
CAPTIONS = []


def load_timings(path):
    import json, os
    global NARR
    if os.path.exists(path):
        NARR = json.load(open(path))["words"]


def _caption_layout(lines, size):
    f = font(CAP_FONT, size)
    sp = f.measureText(" ")
    out = []
    for li, words in enumerate(lines):
        ws = [f.measureText(w) for w, _ in words]
        total = sum(ws) + sp * (len(ws) - 1)
        x = 540 - total / 2
        row = []
        for (w, colr), wd in zip(words, ws):
            row.append((w, colr, x, wd))
            x += wd + sp
        out.append(row)
    return f, out


def draw_caption(c, t, t_in, t_out, lines, y, size=CAP_SIZE, stagger=0.06, word_times=None):
    if t < t_in - 0.01 or t > t_out + 0.2:
        return
    f, rows = _caption_layout(lines, size)
    lh = size * 1.22
    y0 = y - (len(rows) - 1) * lh / 2
    k = 0
    out_a = 1.0 - clamp((t - t_out) / 0.16)
    for ri, row in enumerate(rows):
        for (w, colr, x, wd) in row:
            ts = word_times[k] if word_times else t_in + k * stagger
            k += 1
            a = clamp((t - ts) / 0.08) * out_a
            if a <= 0:
                continue
            sc = 0.72 + 0.28 * back_out(clamp((t - ts) / 0.16), 2.2)
            cx, cy = x + wd / 2, y0 + ri * lh
            with xform(c, cx, cy, 0, sc, sc):
                bx, by = -wd / 2, size * 0.36
                c.drawString(w, bx + 3, by + 6, f, fill(hexc("#000000"), 0.55 * a, blur=7))
                sp = skia.Paint(AntiAlias=True, Color4f=col(hexc("#0c0805"), a), Style=skia.Paint.kStroke_Style, StrokeWidth=size * 0.17)
                sp.setStrokeJoin(skia.Paint.kRound_Join)
                c.drawString(w, bx, by, f, sp)
                c.drawString(w, bx, by, f, fill(colr, a))


def draw_title(c, t, t_in=2.78, t_out=5.12, t_end=5.373):
    if t < t_in or t > t_end:
        return
    out = smooth(clamp((t - t_out) / (t_end - t_out)))
    lines = [("THE GREAT SMOG", "PlayfairDisplay-Black.ttf", None, hexc("#f4e8c8"), 0.0, 455),
             ("OF LONDON", "PlayfairDisplay-Black.ttf", 0.6, hexc("#f4e8c8"), 0.14, 575),
             ("1952", "Montserrat-Black.ttf", 0.62, YEL, 0.3, 690)]
    f1 = font("PlayfairDisplay-Black.ttf", 100)
    base = 100 * 930 / f1.measureText("THE GREAT SMOG")
    for txt, fn, rel, colr, dly, y in lines:
        size = base if rel is None else base * rel
        if txt == "1952":
            size = base * 0.78
        f = font(fn, size)
        track = size * (0.04 if txt != "THE GREAT SMOG" else 0.0) + size * 0.25 * (1 - smoother(clamp((t - t_in - dly) / 0.6)))
        widths = [f.measureText(ch) for ch in txt]
        total = sum(widths) + track * (len(txt) - 1)
        a_in = smooth(clamp((t - t_in - dly) / 0.32))
        blur = 16 * (1 - smooth(clamp((t - t_in - dly) / 0.4))) + 22 * out
        a = a_in * (1 - out)
        if a <= 0:
            continue
        rise = 26 * (1 - ease_out(clamp((t - t_in - dly) / 0.5))) - 18 * out
        x = 540 - total / 2
        yy = y + rise
        # shadow plate for legibility over bright smog
        p = skia.Paint(AntiAlias=True)
        if blur > 0.3:
            p.setImageFilter(skia.ImageFilters.Blur(blur, blur))
        p.setAlphaf(a)
        c.saveLayer(None, p)
        xx = x
        for ch, wd in zip(txt, widths):
            c.drawString(ch, xx + 4, yy + 8, f, fill(hexc("#120a03"), 0.75, blur=size * 0.08))
            xx += wd + track
        xx = x
        for ch, wd in zip(txt, widths):
            sp = skia.Paint(AntiAlias=True, Color4f=col(hexc("#1a0f05"), 0.9), Style=skia.Paint.kStroke_Style, StrokeWidth=size * 0.07)
            sp.setStrokeJoin(skia.Paint.kRound_Join)
            c.drawString(ch, xx, yy, f, sp)
            c.drawString(ch, xx, yy, f, fill(colr))
            xx += wd + track
        if txt == "1952":  # rules either side of the year
            ry = yy - size * 0.36
            ln = 150 * smoother(clamp((t - t_in - dly - 0.1) / 0.5))
            for sgn in (-1, 1):
                x0 = 540 + sgn * (total / 2 + 26)
                c.drawLine(x0, ry, x0 + sgn * ln, ry, stroke(hexc("#1a0f05"), 11, a=0.9))
                c.drawLine(x0, ry, x0 + sgn * ln, ry, stroke(YEL, 5))
        c.restore()


def overlay(img, t):
    surf = skia.Surface(W, H)
    with surf as c:
        c.clear(skia.ColorTRANSPARENT)
        draw_title(c, t)
        if NARR:
            words = [(w["w"], hexc(w.get("c", "#ffffff"))) for w in NARR]
            split = [i for i, w in enumerate(NARR) if w.get("br")]
            k = split[0] if split else len(words)
            draw_caption(c, t, NARR[0]["t"], NARR[-1]["t"] + 0.55, [words[:k], words[k:]], 1480, size=60,
                         word_times=[w["t"] for w in NARR])
        for cap in CAPTIONS:
            draw_caption(c, t, *cap)
    ov = surf.makeImageSnapshot().toarray(colorType=skia.ColorType.kRGBA_8888_ColorType).astype(np.float32) / 255.0
    a = ov[:, :, 3:4]
    if a.max() <= 0:
        return img
    # premultiplied over
    out = ov[:, :, :3] + img.astype(np.float32) / 255.0 * (1 - a)
    return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


def C(words):
    """'London was *freezing.*' -> [(word, colour)]; *x* = ice, _x_ = yellow, ~x~ = amber"""
    out = []
    for w in words.split():
        colr = WHITE
        if w.startswith("*"):
            colr, w = ICE, w.strip("*")
        elif w.startswith("_"):
            colr, w = YEL, w.strip("_")
        elif w.startswith("~"):
            colr, w = AMB, w.strip("~")
        out.append((w, colr))
    return out


CAPTIONS = [
    (5.47, 9.72, [C("_December_ _5,_ _1952._"), C("London was *freezing.*")], 1330),
    (10.0, 14.92, [C("Londoners burned ~more~ ~coal~"), C("to stay warm.")], 1330),
]
