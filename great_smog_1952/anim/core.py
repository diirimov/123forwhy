"""Core rendering toolkit for THE GREAT SMOG (1080x1920, 60 fps).

Everything is a pure function of time `t`, so frames can be rendered in any
order and in parallel. Drawing is done with skia (anti-aliased vector paths,
gradients, SkSL shaders); post-processing (grade, bloom, grain) in numpy.
"""
import math
import os
import functools
import numpy as np
import skia

W, H, FPS = 1080, 1920, 60
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")


# ====================================================================== colour
def hexc(h, a=1.0):
    if not isinstance(h, str):
        h = np.asarray(h, float)
        return np.concatenate([h[:3], [h[3] if len(h) > 3 else a]])
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return np.array([int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)] + [a])


def col(c, a=None):
    """np rgba (0..1) -> skia Color4f"""
    c = np.asarray(c, dtype=float)
    if len(c) == 3:
        c = np.r_[c, 1.0]
    if a is not None:
        c = c.copy(); c[3] = a
    return skia.Color4f(float(np.clip(c[0], 0, 1)), float(np.clip(c[1], 0, 1)), float(np.clip(c[2], 0, 1)), float(np.clip(c[3], 0, 1)))


def ci(c, a=None):
    """np rgba -> skia int color (for gradient stops)"""
    c = np.asarray(c, dtype=float)
    if len(c) == 3:
        c = np.r_[c, 1.0]
    if a is not None:
        c = c.copy(); c[3] = a
    r, g, b, aa = [int(round(float(np.clip(v, 0, 1)) * 255)) for v in c]
    return skia.Color(r, g, b, aa)


def mix(a, b, t):
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def shade(c, k):
    """k<1 darker, k>1 lighter (keeps alpha)"""
    c = np.asarray(c, dtype=float).copy()
    if k < 1:
        c[:3] *= k
    else:
        c[:3] = c[:3] + (1 - c[:3]) * (k - 1)
    return c


# ====================================================================== easing / time
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lin(t, a, b):
    """0..1 ramp of t between a and b"""
    if b == a:
        return 1.0 if t >= b else 0.0
    return clamp((t - a) / (b - a))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def smoother(x):
    x = clamp(x)
    return x * x * x * (x * (x * 6 - 15) + 10)


def ease_out(x, p=3):
    x = clamp(x)
    return 1 - (1 - x) ** p


def ease_in(x, p=3):
    x = clamp(x)
    return x ** p


def ease_io(x):
    return smoother(x)


def back_out(x, s=1.7):
    x = clamp(x) - 1
    return x * x * ((s + 1) * x + s) + 1


def spring(t, freq=3.0, damp=4.0):
    """0 -> 1 with a damped overshoot (secondary motion)"""
    if t <= 0:
        return 0.0
    return 1 - math.exp(-damp * t) * math.cos(2 * math.pi * freq * t)


def pulse(t, t0, attack=0.03, decay=0.25):
    """impulse envelope for beat hits"""
    d = t - t0
    if d < 0:
        return 0.0
    if d < attack:
        return d / attack
    return math.exp(-(d - attack) / decay)


# smooth 1-D value noise for organic jitter (breathing, sway, flicker)
def _h(i, seed):
    x = math.sin(i * 127.1 + seed * 311.7) * 43758.5453
    return x - math.floor(x)


def n1(t, seed=0.0):
    i = math.floor(t)
    f = t - i
    u = f * f * (3 - 2 * f)
    return (_h(i, seed) * (1 - u) + _h(i + 1, seed) * u) * 2 - 1


def fbm1(t, seed=0.0, octaves=3):
    v, a, f = 0.0, 0.5, 1.0
    for k in range(octaves):
        v += a * n1(t * f, seed + k * 13.7)
        a *= 0.5
        f *= 2.03
    return v


def rng(seed):
    return np.random.default_rng(int(seed) & 0xFFFFFFFF)


# ====================================================================== paths
def P(x, y):
    return skia.Point(float(x), float(y))


def poly(pts, close=True):
    p = skia.Path()
    p.moveTo(*map(float, pts[0]))
    for q in pts[1:]:
        p.lineTo(*map(float, q))
    if close:
        p.close()
    return p


def spline(pts, close=True, tension=0.5):
    """Catmull-Rom spline through points -> cubic bezier path"""
    pts = [np.asarray(q, dtype=float) for q in pts]
    n = len(pts)
    p = skia.Path()
    p.moveTo(*pts[0])
    rngs = range(n) if close else range(n - 1)
    for i in rngs:
        p0 = pts[(i - 1) % n] if (close or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (close or i + 2 < n) else pts[(i + 1) % n]
        c1 = p1 + (p2 - p0) * tension / 3
        c2 = p2 - (p3 - p1) * tension / 3
        p.cubicTo(*c1, *c2, *p2)
    if close:
        p.close()
    return p


def ellipse(cx, cy, rx, ry):
    p = skia.Path()
    p.addOval(skia.Rect(cx - rx, cy - ry, cx + rx, cy + ry))
    return p


def rrect(x, y, w, h, r):
    p = skia.Path()
    p.addRRect(skia.RRect.MakeRectXY(skia.Rect(x, y, x + w, y + h), r, r))
    return p


def rect(x, y, w, h):
    p = skia.Path()
    p.addRect(skia.Rect(x, y, x + w, y + h))
    return p


def capsule(a, b, r0, r1=None):
    """tapered limb from point a to point b"""
    r1 = r0 if r1 is None else r1
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = b - a
    L = np.hypot(*d) + 1e-9
    n = np.array([-d[1], d[0]]) / L
    pts = []
    for k in range(9):  # half circle at a
        ang = math.pi / 2 + math.pi * k / 8
        v = (d / L) * math.cos(ang) + n * math.sin(ang)
        pts.append(a + v * r0)
    for k in range(9):
        ang = -math.pi / 2 + math.pi * k / 8
        v = (d / L) * math.cos(ang) + n * math.sin(ang)
        pts.append(b + v * r1)
    return spline(pts, True, 0.4)


# ====================================================================== paints
def fill(c, a=None, blend=None, blur=0.0, aa=True):
    p = skia.Paint(AntiAlias=aa, Color4f=col(c, a))
    if blend:
        p.setBlendMode(blend)
    if blur > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def stroke(c, w, a=None, cap=skia.Paint.kRound_Cap, join=skia.Paint.kRound_Join, blur=0.0):
    p = skia.Paint(AntiAlias=True, Color4f=col(c, a), Style=skia.Paint.kStroke_Style, StrokeWidth=float(w))
    p.setStrokeCap(cap)
    p.setStrokeJoin(join)
    if blur > 0:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def lgrad(p0, p1, stops, blend=None):
    """stops: list of (pos, rgba)"""
    pos = [float(s[0]) for s in stops]
    cs = [ci(s[1]) for s in stops]
    sh = skia.GradientShader.MakeLinear([P(*p0), P(*p1)], cs, pos)
    p = skia.Paint(AntiAlias=True, Shader=sh)
    if blend:
        p.setBlendMode(blend)
    return p


def rgrad(c, r, stops, blend=None, scale=(1, 1)):
    pos = [float(s[0]) for s in stops]
    cs = [ci(s[1]) for s in stops]
    m = skia.Matrix()
    m.setScale(scale[0], scale[1], c[0], c[1])
    sh = skia.GradientShader.MakeRadial(P(*c), float(max(r, 0.01)), cs, pos, skia.TileMode.kClamp, 0, m)
    p = skia.Paint(AntiAlias=True, Shader=sh)
    if blend:
        p.setBlendMode(blend)
    return p


def glow(canvas, x, y, r, c, a=1.0, blend=skia.BlendMode.kPlus, falloff=2.2, scale=(1, 1)):
    """soft additive light glow"""
    stops = [(0, mix(c, [1, 1, 1, 1], 0.0)[:3].tolist() + [a])]
    for k in range(1, 7):
        s = k / 6
        stops.append((s, list(c[:3]) + [a * (1 - s) ** falloff]))
    canvas.drawCircle(x, y, r * max(scale), rgrad((x, y), r, stops, blend, scale))


def outline_w(scale):
    return max(1.0, 2.6 * scale)


INK = hexc("#1d130f")


def draw(canvas, path, fillc=None, line=None, lw=2.0, shadow=None):
    if fillc is not None:
        canvas.drawPath(path, fillc if isinstance(fillc, skia.Paint) else fill(fillc))
    if line is not None and lw > 0:
        canvas.drawPath(path, stroke(line, lw))


class clip_to:
    """with clip_to(canvas, path): ... draw shading inside a shape"""

    def __init__(self, canvas, path):
        self.c, self.p = canvas, path

    def __enter__(self):
        self.c.save()
        self.c.clipPath(self.p, skia.ClipOp.kIntersect, True)

    def __exit__(self, *a):
        self.c.restore()


class xform:
    """with xform(canvas, tx, ty, rot_deg, sx, sy): local coordinates"""

    def __init__(self, canvas, tx=0, ty=0, rot=0, sx=1, sy=None):
        self.c = canvas
        self.a = (tx, ty, rot, sx, sx if sy is None else sy)

    def __enter__(self):
        tx, ty, rot, sx, sy = self.a
        self.c.save()
        self.c.translate(float(tx), float(ty))
        if rot:
            self.c.rotate(float(rot))
        if sx != 1 or sy != 1:
            self.c.scale(float(sx), float(sy))

    def __exit__(self, *a):
        self.c.restore()


class layer:
    """with layer(canvas, alpha, blur): isolated compositing group"""

    def __init__(self, canvas, alpha=1.0, blur=0.0, blend=None):
        self.c, self.alpha, self.blur, self.blend = canvas, alpha, blur, blend

    def __enter__(self):
        p = skia.Paint(Alphaf=float(self.alpha))
        if self.blur > 0:
            p.setImageFilter(skia.ImageFilters.Blur(self.blur, self.blur))
        if self.blend:
            p.setBlendMode(self.blend)
        self.c.saveLayer(None, p)

    def __exit__(self, *a):
        self.c.restore()


# ====================================================================== SkSL: shared noise library
NOISE_LIB = """
float hash21(float2 p){ p = fract(p*float2(234.34, 435.345)); p += dot(p, p+34.23); return fract(p.x*p.y); }
float vnoise(float2 p){ float2 i=floor(p); float2 f=fract(p); float2 u=f*f*(3.0-2.0*f);
  float a=hash21(i), b=hash21(i+float2(1,0)), c=hash21(i+float2(0,1)), d=hash21(i+float2(1,1));
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y); }
float fbm4(float2 p){ float v=0.0; float a=0.5; for(int k=0;k<4;k++){ v+=a*vnoise(p); p=float2(p.x*1.6-p.y*1.2, p.x*1.2+p.y*1.6)+float2(3.1,7.7); a*=0.5;} return v; }
float fbm3(float2 p){ float v=0.0; float a=0.5; for(int k=0;k<3;k++){ v+=a*vnoise(p); p=float2(p.x*1.6-p.y*1.2, p.x*1.2+p.y*1.6)+float2(3.1,7.7); a*=0.5;} return v; }
"""

# Fog layer: domain-warped, wind-advected fbm, denser toward the ground line,
# with light scattering around up to 8 lamps and 2 headlight cones.
FOG_SKSL = NOISE_LIB + """
uniform float2 res;        // surface size (px)
uniform float  time;
uniform float  scale;      // noise feature scale (bigger = larger billows)
uniform float2 wind;       // drift velocity in noise units / s
uniform float  density;    // overall opacity 0..1+
uniform float  contrast;   // how lumpy the fog is
uniform float  ground;     // y (0..1 of surface) where fog is densest
uniform float  falloff;    // vertical falloff above ground
uniform float  floor_d;    // minimum density everywhere (uniform haze part)
uniform float3 fogcol;     // fog colour (lit)
uniform float3 fogdark;    // fog colour in its thick, shadowed parts
uniform float  seed;
uniform float4 lamps[8];   // x, y (px), radius(px), intensity
uniform float4 lampc[8];   // r, g, b, (unused)
uniform float4 beams[2];   // x, y, angle(rad), length(px)
uniform float4 beamc[2];   // r, g, b, spread(rad)
uniform float2 offs;       // noise-space offset (camera moves)
half4 main(float2 xy){
  float2 uv = xy / res.y;
  float2 p = uv * (3.0/scale) + float2(seed*17.0, seed*5.0) + offs;
  float t = time;
  // domain warp: slow large-scale curl so billows roll and fold rather than slide
  float2 q = float2(fbm3(p*0.7 + wind*t*0.5), fbm3(p*0.7 + float2(5.2,1.3) - wind.yx*t*0.35));
  float n  = fbm4(p + 2.2*(q-0.5) + wind*t);
  float n2 = fbm3(p*2.6 - wind*t*1.6 + float2(9.1, 2.7));
  float raw = n + (n2-0.5)*0.45;
  // contrast curve: turns the narrow fbm distribution into real billows and gaps
  float lump = smoothstep(0.5 - 0.22/contrast, 0.5 + 0.22/contrast, raw);
  float vy = xy.y / res.y;
  float g = exp(-max(0.0, ground - vy) / max(falloff, 0.001));
  float body = floor_d + (1.0-floor_d) * g;
  float d = clamp(density * body * (0.28 + 0.95*lump), 0.0, 1.0);
  // thick parts are darker (self-shadowing), thin parts catch the ambient light
  float3 c = mix(fogcol, fogdark, clamp(lump*0.85 + (1.0-g)*0.1, 0.0, 1.0));
  float3 light = float3(0.0);
  for (int i=0;i<8;i++){
    float4 L = lamps[i];
    if (L.w > 0.0) {
      float r = distance(xy, L.xy) / max(L.z, 1.0);
      float core = exp(-r*r*6.0);
      float halo = exp(-r*2.2) * (0.25 + 1.1*lump) ;
      light += lampc[i].rgb * L.w * (core*0.5 + halo*0.8);
    }
  }
  for (int j=0;j<2;j++){
    float4 B = beams[j];
    if (B.w > 0.0) {
      float2 dv = xy - B.xy; float dist = length(dv);
      float ang = atan(dv.y, dv.x) - B.z;
      ang = atan(sin(ang), cos(ang));
      float cone = exp(-(ang*ang)/(beamc[j].a*beamc[j].a)) * exp(-dist/B.w);
      light += beamc[j].rgb * cone * (0.2 + 1.2*lump) * smoothstep(0.0, 30.0, dist);
    }
  }
  float3 outc = c * d + light * (0.25 + 0.75*d);
  return half4(half3(outc), half(d));
}
"""

_FOG = None


def fog_effect():
    global _FOG
    if _FOG is None:
        _FOG = skia.RuntimeEffect.MakeForShader(FOG_SKSL)
        assert _FOG is not None, "fog shader failed to compile"
    return _FOG


def fog_layer(canvas, t, *, density=0.6, scale=1.0, wind=(0.05, 0.0), contrast=1.0, ground=0.8, falloff=0.35,
              floor_d=0.4, color="#b8a77a", dark="#6d6044", seed=0.0, lamps=(), beams=(), res_div=2,
              alpha=1.0, rect_=None, blend=None, offs=(0.0, 0.0), anchor=None):
    """Render a fog layer at reduced resolution and composite it (bilinear upscale) onto canvas.
    lamps: [(x, y, radius, intensity, (r,g,b))] in canvas pixel coords; beams: [(x,y,ang,len,(r,g,b),spread)]"""
    x0, y0, w, h = rect_ or (0, 0, W, H)
    sw, sh = max(8, int(w / res_div)), max(8, int(h / res_div))
    eff = fog_effect()
    fc, fd = hexc(color) if isinstance(color, str) else np.asarray(color), hexc(dark) if isinstance(dark, str) else np.asarray(dark)
    L = np.zeros((8, 4), np.float32)
    LC = np.zeros((8, 4), np.float32)
    for i, lm in enumerate(list(lamps)[:8]):
        x, y, r, it, c = lm
        L[i] = [(x - x0) / res_div, (y - y0) / res_div, r / res_div, it]
        LC[i, :3] = c[:3]
    B = np.zeros((2, 4), np.float32)
    BC = np.zeros((2, 4), np.float32)
    for i, bm in enumerate(list(beams)[:2]):
        x, y, ang, ln, c, spread = bm
        B[i] = [(x - x0) / res_div, (y - y0) / res_div, ang, ln / res_div]
        BC[i] = [c[0], c[1], c[2], spread]
    u = np.concatenate([
        np.array([sw, sh, t, scale, wind[0], wind[1], density, contrast, ground, falloff, floor_d], np.float32),
        fc[:3].astype(np.float32), fd[:3].astype(np.float32), np.array([seed], np.float32),
        L.ravel(), LC.ravel(), B.ravel(), BC.ravel(), np.array(offs, np.float32)]).astype(np.float32)
    shader = eff.makeShader(skia.Data.MakeWithCopy(u.tobytes()))
    surf = skia.Surface(sw, sh)
    with surf as c2:
        c2.clear(skia.ColorTRANSPARENT)
        c2.drawRect(skia.Rect(0, 0, sw, sh), skia.Paint(Shader=shader))
    img = surf.makeImageSnapshot()
    p = skia.Paint(Alphaf=float(alpha))
    if blend:
        p.setBlendMode(blend)
    canvas.drawImageRect(img, skia.Rect(x0, y0, x0 + w, y0 + h),
                         skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kNone), p)


# brick / texture shader for walls (procedural, stable in world coords)
BRICK_SKSL = NOISE_LIB + """
uniform float2 org; uniform float2 bsize; uniform float3 c1; uniform float3 c2; uniform float3 mortar;
uniform float soot; uniform float3 sootc; uniform float sc;
half4 main(float2 xy){
  float2 p = (xy - org) / sc;
  float row = floor(p.y / bsize.y);
  float off = mod(row, 2.0) * 0.5 * bsize.x;
  float2 b = float2((p.x + off) / bsize.x, p.y / bsize.y);
  float2 id = floor(b); float2 f = fract(b);
  float mw = 0.07; float mh = 0.13;
  float m = step(f.x, mw) + step(f.y, mh);
  float hv = hash21(id + 3.0);
  float3 c = mix(c1, c2, hv);
  c *= 0.88 + 0.24*vnoise(p*0.35);
  float grime = fbm3(p*0.02 + float2(2.0, 7.0));
  c = mix(c, sootc, clamp(soot*(0.3 + grime*1.1) + soot*0.4*smoothstep(0.0, 1.0, (p.y)/600.0), 0.0, 0.9));
  c = mix(c, mortar*mix(1.0, 0.45, soot), clamp(m, 0.0, 1.0));
  return half4(half3(c), 1.0);
}
"""
_BRICK = None


def brick_paint(org=(0, 0), bsize=(22, 8), c1="#7a3b2a", c2="#5c2a1f", mortar="#8c8172", soot=0.4,
                sootc="#1c1714", sc=1.0):
    global _BRICK
    if _BRICK is None:
        _BRICK = skia.RuntimeEffect.MakeForShader(BRICK_SKSL)
        assert _BRICK is not None
    u = np.concatenate([np.array(org, np.float32), np.array(bsize, np.float32), hexc(c1)[:3], hexc(c2)[:3],
                        hexc(mortar)[:3], [soot], hexc(sootc)[:3], [sc]]).astype(np.float32)
    return skia.Paint(AntiAlias=True, Shader=_BRICK.makeShader(skia.Data.MakeWithCopy(u.tobytes())))


# ====================================================================== particles (stateless)
def soot_particles(canvas, t, n=220, seed=1, area=(0, 0, W, H), wind=(18, -6), size=(1.0, 3.2),
                   color="#2a2118", alpha=0.55, depth_blur=True, fall=12.0):
    """drifting airborne soot flecks; position is a closed-form function of t"""
    r = rng(seed)
    x0, y0, w, h = area
    px = r.uniform(0, 1, n)
    py = r.uniform(0, 1, n)
    z = r.uniform(0.3, 1.0, n)  # depth: near flecks are bigger/faster/blurrier
    ph = r.uniform(0, 100, n)
    c = hexc(color)
    for i in range(n):
        sx = (px[i] * w + wind[0] * t * z[i] + 14 * z[i] * math.sin(t * 0.9 + ph[i])) % w
        sy = (py[i] * h + (fall + wind[1]) * t * z[i] + 10 * z[i] * math.sin(t * 1.3 + ph[i] * 1.7)) % h
        s = size[0] + (size[1] - size[0]) * z[i] ** 2
        b = (1.8 * z[i] ** 3) if depth_blur else 0
        canvas.drawCircle(x0 + sx, y0 + sy, s, fill(c, alpha * (0.35 + 0.65 * z[i]), blur=b))


def smoke_plume(canvas, t, x, y, *, rate=10.0, life=4.0, rise=60.0, spread=14.0, grow=55.0, r0=10.0,
                wind=(22.0, 0.0), color="#4a4038", color2="#8d8270", alpha=0.55, seed=0, turb=18.0, t0=-6.0,
                light=None):
    """chimney smoke: puffs born at a fixed rate; each puff's state is analytic in its age.
    light: optional (lx, ly, rgba) to warm the underside of puffs."""
    c1, c2 = hexc(color), hexc(color2)
    first = math.floor((t - life) * rate)
    last = math.floor(t * rate)
    for k in range(max(first, int(t0 * rate)), last + 1):
        birth = k / rate
        age = t - birth
        if age < 0 or age > life:
            continue
        u = age / life
        h = _h(k, seed)
        h2 = _h(k, seed + 7.3)
        px = x + wind[0] * age + spread * (h - 0.5) * 2 + turb * fbm1(age * 0.8 + k * 0.37, seed) * u * 3
        py = y - rise * age * (1 - 0.35 * u) + wind[1] * age + turb * 0.5 * fbm1(age * 0.6 + k, seed + 3)
        rad = r0 + grow * u ** 0.8 * (0.8 + 0.4 * h2)
        a = alpha * min(1.0, age / 0.25) * (1 - u) ** 1.4
        cc = mix(c1, c2, min(1, u * 1.3))
        canvas.drawCircle(px, py, rad, rgrad((px, py), rad, [(0, list(cc[:3]) + [a]), (0.55, list(cc[:3]) + [a * 0.6]),
                                                           (1, list(cc[:3]) + [0])]))


# ====================================================================== post-processing
def to_array(surface):
    return surface.makeImageSnapshot().toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)[:, :, :3]


def bloom(img_u8, threshold=0.65, strength=0.5, radius=40):
    """img uint8 HxWx3 -> float result with bloom added (via skia blur on 1/4 res)"""
    f = img_u8.astype(np.float32) / 255.0
    lum = f.max(axis=2, keepdims=True)
    bright = np.clip((lum - threshold) / (1 - threshold), 0, 1) ** 1.5 * f
    small = bright[::4, ::4]
    sh, sw = small.shape[:2]
    rgba = np.concatenate([small, np.ones((sh, sw, 1), np.float32)], axis=2)
    im = skia.Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), colorType=skia.ColorType.kRGBA_8888_ColorType)
    surf = skia.Surface(sw, sh)
    with surf as c:
        c.clear(skia.ColorBLACK)
        p = skia.Paint(ImageFilter=skia.ImageFilters.Blur(radius / 4, radius / 4))
        c.drawImage(im, 0, 0, skia.SamplingOptions(), p)
    b = surf.makeImageSnapshot().toarray(colorType=skia.ColorType.kRGBA_8888_ColorType)[:, :, :3].astype(np.float32) / 255
    b = np.repeat(np.repeat(b, 4, axis=0), 4, axis=1)[: f.shape[0], : f.shape[1]]
    return f + b * strength


_GRAIN = {}


def grain_tile(seed):
    if seed not in _GRAIN:
        r = rng(seed)
        _GRAIN[seed] = r.normal(0, 1, (H, W, 1)).astype(np.float32)
    return _GRAIN[seed]


def grade(f, *, lift=(0, 0, 0), gamma=(1, 1, 1), gain=(1, 1, 1), sat=1.0, contrast=1.0, pivot=0.45,
          vignette=0.35, grain=0.03, frame=0, warm_hi=None, cool_lo=None):
    """f float HxWx3 (0..1+). Filmic grade -> uint8."""
    f = np.maximum(f, 0)
    f = f * np.array(gain, np.float32) + np.array(lift, np.float32) * (1 - f)
    f = np.power(np.maximum(f, 0), 1.0 / np.array(gamma, np.float32))
    lum = (f * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(axis=2, keepdims=True)
    f = lum + (f - lum) * sat
    f = (f - pivot) * contrast + pivot
    if warm_hi is not None:
        f += np.array(warm_hi, np.float32) * np.clip(lum - 0.5, 0, 1)
    if cool_lo is not None:
        f += np.array(cool_lo, np.float32) * np.clip(0.4 - lum, 0, 1)
    if vignette > 0:
        yy, xx = np.ogrid[0:H, 0:W]
        d = ((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.6)) ** 2
        f *= (1 - vignette * np.clip(d, 0, 1.6) ** 1.2)[:, :, None]
    # soft shoulder tone map (keeps highlights from clipping harshly)
    f = np.where(f > 0.8, 0.8 + 0.2 * np.tanh((f - 0.8) / 0.2), f)
    if grain > 0:
        g = grain_tile(frame % 7)
        sh = (frame * 37) % 97
        f += np.roll(g, sh, axis=0) * grain * (0.6 + 0.4 * (1 - lum))
    return (np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8)


# ====================================================================== typography
@functools.lru_cache(maxsize=None)
def typeface(name, wght=None):
    path = os.path.join(FONTS, name)
    tf = skia.Typeface.MakeFromFile(path)
    if wght is not None:
        coord = skia.FontArguments.VariationPosition.Coordinate(int.from_bytes(b'wght', 'big'), float(wght))
        pos = skia.FontArguments.VariationPosition(skia.FontArguments.VariationPosition.Coordinates([coord]))
        args = skia.FontArguments()
        args.setVariationDesignPosition(pos)
        tf = tf.makeClone(args)
    return tf


def font(name, size, wght=None):
    f = skia.Font(typeface(name, wght), float(size))
    f.setEdging(skia.Font.Edging.kAntiAlias)
    f.setSubpixel(True)
    return f


def text_width(s, fnt):
    return fnt.measureText(s)
