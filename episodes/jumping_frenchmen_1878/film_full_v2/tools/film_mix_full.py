"""python3 tools/film_mix_full.py: the sound of the whole film. 0.00-14.80 s is the approved mix of the opening, copied sample by sample. From there the same soundtrack at the
same level (its shouts a little forward), nothing cut or replaced, with sound effects on the frames where things happen, held under the music by the same ceiling, and one
new voice, THROW IT! (35.956), which the story needs. -> assets/voice/FULL_MIX.wav, sfx/sfx_stem_full.flac, sfx/SFX_EVENTS_FULL.md"""
import sys, os, json, numpy as np, soundfile as sf
HF = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); OLD = os.path.normpath(f"{HF}/../film")
src = open(f"{OLD}/tools/film_mix.py").read(); a, b = src.index("import sys, os"), src.index("# ---------------------------------------------------------------- mix")
sys.argv = ["film_mix.py", "60"]; code = src[a:b].replace('os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")', f'"{OLD}"'); exec(compile(code, "film_mix", "exec"))      # the opening's own effects, with their tails
LOG_OPEN = len(LOG); rng = np.random.default_rng(78)
def n_(d): return int(d * SR)
def hoof(k, v=1.): x = F._w("cajon", k, -5 + k % 3, .10); y = np.zeros(n_(.16)); m = x if x.ndim == 1 else x.mean(1); m = m[:len(y)]; y[:len(m)] += m / lvl(m); s = squelch()[:len(y)]; y[:len(s)] += .5 * s / lvl(s); return y
def snow(k=0): n = n_(.20); r = np.random.default_rng(900 + k); g = np.zeros(n); [g.__setitem__(slice(i, min(i + 260, n)), g[i:min(i + 260, n)] + r.normal(0, 1, min(260, n - i)) * np.exp(-np.arange(min(260, n - i)) / 60) * r.random()) for i in np.sort(r.integers(0, n - 300, 34))]; return bp(g * env(n, .03, .07), 900, 7500) + .5 * lp(r.normal(0, 1, n) * env(n, .008, .03), 300)
def jingle(k=0, d=.5): n = n_(d); t = np.arange(n) / SR; r = np.random.default_rng(300 + k); y = np.zeros(n); [y.__setitem__(slice(None), y + np.where(t > t0, np.sin(2 * np.pi * f * (t - t0)) * np.exp(-np.maximum(t - t0, 0) / .07), 0) * a) for f, t0, a in zip(r.uniform(2600, 5200, 9), np.sort(r.uniform(0, d * .5, 9)), r.uniform(.3, 1, 9))]; return y
def snort(): n = n_(.42); r = np.random.default_rng(44); w = r.normal(0, 1, n) * env(n, .03, .12) * (.55 + .45 * np.sin(np.arange(n) / SR * 2 * np.pi * 27)); return bp(w, 220, 3000)
def filing(d=.17): n = n_(d); t = np.arange(n) / SR; w = rng.normal(0, 1, n) * np.sin(np.linspace(0, np.pi, n)) ** .6 * (1 + .9 * np.sign(np.sin(2 * np.pi * 210 * t))); return bp(w, 2300, 8200) + .4 * bp(w, 3300, 3700)
def pan_(k=0): x = F.clang(1., -7, k, .34); y = F.clang(1., 2, k + 2, .20); m = min(len(x), len(y)); x = x.copy(); x[:m] += .4 * y[:m]; return x
def fire(d, seed): n = n_(d); r = np.random.default_rng(seed); c = np.zeros(n); [c.__setitem__(slice(i, i + k), c[i:i + k] + r.normal(0, 1, k) * np.exp(-np.arange(k) / (k / 5)) * r.random() ** 2) for i, k in zip(r.integers(0, n - 800, int(20 * d)), r.integers(120, 700, int(20 * d)))]; f = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / n_(.25)); return (bp(c, 900, 7000) + .35 * lp(r.normal(0, 1, n), 260)) * f
def creak(d=.25, f0=190, k=0): n = n_(d); t = np.arange(n) / SR; r = np.random.default_rng(70 + k); f = f0 * (1 + .25 * np.sin(2 * np.pi * 1.7 * t + k)); ph = np.cumsum(f) / SR; p = (ph % 1 < .08).astype(float) * (1 + .5 * r.normal(0, 1, n)); return bp(p, 300, 3800) * np.sin(np.linspace(0, np.pi, n)) ** .5
def slice_(): n = n_(.13); return bp(rng.normal(0, 1, n) * env(n, .03, .03), 1500, 6500)
def whirl(d): n = n_(d); t = np.arange(n) / SR; w = rng.normal(0, 1, n) * (.25 + .75 * np.maximum(0, np.sin(2 * np.pi * (2.0 / d) * 2 * t)) ** 1.5) * np.interp(t, [0, d * .75, d], [.35, 1, .8]); return bp(w, 600, 5200)
def twang(d=.55): n = n_(d); t = np.arange(n) / SR; am = 1 + .8 * np.sin(2 * np.pi * 14.6 * t); return sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t / q) for f, a, p, q in ((412, 1, 0, .11), (1130, .5, 1, .08), (2270, .3, 2, .05))) * am
def pen(d, k=0): n = n_(d); t = np.arange(n) / SR; r = np.random.default_rng(500 + k); g = np.interp(t, np.arange(0, d + .04, .04), r.random(len(np.arange(0, d + .04, .04))) ** 1.4); return bp(r.normal(0, 1, n) * g, 2600, 8800) + .35 * bp(r.normal(0, 1, n) * g, 700, 1500)
def page(k=0): n = n_(.24); t = np.arange(n) / SR; r = np.random.default_rng(600 + k); g = np.interp(t, [0, .03, .09, .13, .17, .24], [0, .5, 1, .5, .95, 0]) * (1 + .5 * np.sin(2 * np.pi * (38 + 6 * k) * t)); return bp(r.normal(0, 1, n) * g, 900, 9000) + .5 * bp(r.normal(0, 1, n) * g, 250, 800)
def wind(d, seed): n = n_(d); r = np.random.default_rng(seed); f = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / n_(.5)); return lp(r.normal(0, 1, n), 460) * (1 + .35 * np.sin(np.arange(n) / SR * 1.9)) * f
JK = (41.691, 42.246, 42.574, 42.908, 43.235, 43.569)
# ---- 6 the camp after snow (15.000-19.412)
put(14.95, whoosh(.5, 500, 5000), -33, .3, "a snowy bough goes by"); put(15.0, wind(4.4, 31), -40, 0, "wind in the pines")
for i, t in enumerate((B(36), B(40))): put(t, F.axe(1., 3 + i), -24, .35, "the man at the block")
for i in range(6): put(B(34 + i), bp(rng.normal(0, 1, n_(.30)) * np.sin(np.linspace(0, np.pi, n_(.30))) ** .7 * (1 + .8 * np.sign(np.sin(np.arange(n_(.30)) / SR * 2 * np.pi * 62))), 1100, 5200), -36, -.5, "crosscut saw"); put(B(34 + i), F.boots(1., 40 + i, n=2), -31, .3, "two men in step")
for k in range(9): put(15.05 + k * .28, hoof(k), -33, .1, "the team, far off")
for k in range(13): put(17.66 + k * 168 / 4 / 124, hoof(k + 3), -25.5 - (k % 2), -.2 + .04 * k, "hooves")
for k in range(4): put(17.75 + k * .44, jingle(k), -37, .1, "harness"); put(17.9 + k * .42, creak(.24, 150, k), -36, -.3, "the runners")
put(17.50, snort(), -31, .1, "a horse breathes out"); put(18.971, F.clang(1., -2, 5, .5), -21, .45, "iron falls"); put(19.02, snort(), -25, .1, "the horse throws up its head"); put(19.03, jingle(9, .6), -30, .1, "harness"); put(19.02, breath("gasp_m", .18, 3), -31, .3, "a man far behind starts")
# ---- 7 HELLO! (19.412-28.235)
for i in range(5): put(B(44 + i) + .02, filing(.19), -26 - (i % 2), 0, "the file"); put(B(44 + i) + JB / 2 + .02, filing(.10), -33, 0, "the file comes back")
for i in range(4): put(19.62 + i * .37, snow(i), -33, .35 - .08 * i, "somebody comes up behind him")
put(21.655, breath("gasp_m", .24, 1), -22, 0, "gasp"); put(21.64, cloth(.14), -29, 0, "his shoulders close"); put(21.66, F._w("cajon", 3, -3, .1), -26, 0, "his boots on the block"); put(22.335, F.clang(1., 11, 2, .22), -20, .1, "the file on the ground"); put(22.42, F.clang(1., 13, 4, .12), -28, .15, "it rolls")
for t, k in ((22.72, "puff2"), (22.98, "min1"), (23.24, "puff4")): put(t, breath(k, .2), -28, 0, "his breath")
put(22.66, laugh("uncontrollable_laugh", 7.52, 9.35), -20, .4, "Pike laughs"); put(24.05, cloth(.18), -33, 0, "he bends for the file"); put(25.165, breath("gasp_m", .22, 1), -23, 0, "gasp"); put(25.15, cloth(.12), -29, 0, "again"); put(25.17, F.clang(1., 6, 3, .2), -28, -.1, "the saw goes over"); put(25.40, breath("min2", .3), -28, 0, "through his nose"); put(25.64, breath("min1", .2), -28, 0, "through his nose")
put(26.12, laugh("group_laugh", .10, 1.95), -18.5, .1, "they laugh"); put(26.62, breath("puff6", .3), -27, 0, "his breath"); put(27.42, breath("min2", .25), -29, 0, "his breath")
# ---- 8 the game (28.235-33.529)
for t in (28.235, 32.647, 32.981, 33.309): put(t, pan_(int(t * 3)), -18.5 if t < 30 else -20, -.35 if t < 30 else .25, "a pan")
put(28.26, breath("gasp_m", .22, 3), -24, -.1, "gasp")
for t in (29.118, 29.452, 29.779, 30.882, 31.216, 31.544): put(t - .07, whoosh(.13, 500, 4200), -27, -.1, "his arms"); put(t, cloth(.08), -28, -.1, "his sleeves")
put(28.55, laugh("group_laugh", 5.35, 7.35), -20.5, .2, "they laugh"); put(30.02, laugh("uncontrollable_laugh", 7.52, 8.75), -21, -.2, "the big one"); put(30.45, laugh("contagious_giggle", .45, 1.35), -24, .2, "the boy, not for long"); put(31.95, laugh("group_laugh", .10, 1.55, 1), -26, .1, "they laugh, behind him")
for i in range(5): put(B(72) + i * JB, snow(20 + i), -25, .02 * i, "he walks away")
for t, k in ((32.05, "puff3"), (32.70, "gasp_m"), (33.03, "puff2"), (33.36, "gasp_m")): put(t, breath(k, .18, 3), -26, 0, "his breath")
# ---- 9 the knife (33.529-40.147)
put(33.45, fire(13.0, 71), -33, .4, "the stove"); put(33.98, creak(.3, 120, 2), -35, .5, "a floorboard"); put(34.62, creak(.26, 140, 3), -34, .5, "a floorboard"); put(35.30, creak(.3, 128, 5), -33, .45, "a floorboard")
for t in (34.746, 35.074, 35.187): put(t - .06, slice_(), -25, 0, "the knife through the tobacco"); put(t, F._w("light", int(t * 7), -3, .06), -26, 0, "a slice")
put(35.84, F._w("cajon", 2, -4, .1), -21, .2, "a hand on his shoulder"); T_, sr = sf.read(f"{HF}/assets/voice/throw_it.wav"); TI = json.load(open(f"{HF}/assets/voice/throw_it.json"))
put(35.99, breath("gasp_m", .2, 1), -25, 0, "gasp"); put(36.02, cloth(.16), -27, 0, "his arm goes"); put(36.24, whoosh(.26, 400, 4200), -22, -.05, "it comes over"); put(36.42, F._w("light", 3, -4, .08), -27, .1, "the tobacco on the boards"); put(36.47, whirl(.60), -19, -.2, "the knife turns in the air"); put(36.60, breath("gasp_m", .2, 2), -26, -.1, "Joseph")
put(37.059, F.axe(1., 5), -11.5, -.15, "the blade in the beam"); put(37.059, F._w("plank", 1, -2, .25), -14, -.15, "the beam"); put(37.07, twang(), -18, -.1, "the handle shakes"); [put(37.17 + .075 * i, F._w("light", i + 4, 6 + i % 4, .04), -31 - i, .1 * i, "splinters") for i in range(6)]
put(37.52, breath("puff2", .25), -27, 0, "nobody speaks"); put(38.62, breath("gasp_m", .2, 1), -24, 0, "gasp"); put(38.61, cloth(.12), -28, 0, "again"); [put(t, breath(k, .22, 1), -26, 0, "his breath shakes") for t, k in ((39.02, "puff4"), (39.30, "min1"), (39.90, "puff2"))]; put(39.70, clap1(3) * .6, -27, -.1, "his fist closes by itself")
# ---- 10 the doctor (40.147-46.324)
put(40.15, pen(.29, 1), -27, -.4, "the pen"); put(40.50, pen(.07, 2) * 2, -24, -.4, "it slips"); put(40.49, breath("gasp_m", .2, .5), -24, .3, "gasp"); put(40.50, F.boots(1., 51, n=1), -23, .3, "a boot"); put(40.88, pen(.2, 3), -28, -.4, "the pen"); put(41.15, F.boots(1., 52, n=2), -20, .25, "his boots"); put(41.15, breath("gasp_m", .2, .5), -25, .25, "gasp"); put(41.28, pen(.33, 4), -22, 0, "a sudden shout")
for i, t in enumerate(JK): put(t - .05, page(i), -16.5, -.1, "a page turns"); put(t + .04, F._w("light", i, -8, .06), -27, -.1, "it lies down")
put(43.68, whoosh(.36), -23, 0, "the drawing leaves the page"); put(44.118, land(2, 3), -14, .05, "he lands"); put(44.15, breath("puff5", .3), -26, .1, "his breath"); put(44.52, F._w("plank", 2, -6, .2), -23, .15, "the bench takes him"); [put(t, breath(k, .2, .5), -28, .2, "his breath") for t, k in ((44.86, "puff2"), (45.12, "min1"))]
for t in (45.441, 45.662): put(t, F.knock(1., int(t * 10), -1), -17, -.1, "knuckles on the table"); put(t + .06, F.boots(1., int(t * 9), n=1), -27, .25, "his heel")
put(45.98, breath("puff6", .3, -1), -28, -.1, "the doctor breathes out")
# ---- 11 the plate (46.324-52.059)
for i in range(5): put(46.40 + i * .27, pen(.24, 10 + i), -28, -.2 + .1 * i, "the pen")
for t in (48.971, 49.191): put(t, F._w("cajon", 1, -7, .2), -18, 0, "the whole man at once"); put(t, creak(.16, 90, int(t)), -23, 0, "sinew")
for i, t in enumerate((49.50, 49.80, 50.03, 50.33, 50.63)): put(t, creak(.26, 100 + 14 * i, 20 + i), -26, -.1 + .1 * i, "one after another"); put(t, whoosh(.2, 200, 1500), -31, 0, "one after another")
put(51.30, cloth(.2), -33, .3, "a sleeve on paper"); put(51.36, pen(.28, 31), -22, .1, "the pen"); put(51.72, F._w("light", 2, 4, .04), -25, .1, "a dot")
# ---- 12 after work (52.059-60.000)
put(52.0, wind(8.0, 91), -37, 0, "wind"); put(52.15, lp(laugh("group_laugh", 3.2, 5.3, 1), 900), -27, .3, "they are having a good evening, inside"); put(53.10, breath("puff6", .6, -1), -25, 0, "he lets go")
put(54.265, F._w("plank", 0, -9, .3), -14.5, .5, "a door"); put(54.268, F._w("cajon", 5, -10, .25), -17, .5, "a door"); put(54.31, creak(.3, 210, 41), -27, .5, "its hinge"); put(54.50, breath("gasp_m", .26), -20, 0, "gasp"); put(54.50, cloth(.18), -26, 0, "his whole body"); put(54.72, snow(61), -25, -.1, "his heel in the snow")
for t, k in ((54.98, "puff2"), (55.30, "min1"), (55.62, "puff4"), (56.14, "min2"), (56.62, "puff6")): put(t, breath(k, .24), -26, 0, "his breath")
put(57.353, F._w("mid", 1, -6, .08), -23, 0, "his hands on the haft"); put(57.62, F._w("light", 6, -6, .1), -28, .1, "the bit leaves the block"); put(58.05, whoosh(.6, 200, 1500), -29, 0, "the axe goes up")
for i, t in enumerate((58.62, 58.87, 59.10)): put(t, snow(70 + i), -26, -.55 + .05 * i, "somebody steps up behind him")
put(58.90, breath("min2", .3), -28, 0, "he holds his breath"); put(59.60, whoosh(.36, 450, 6000), -15.5, .15, "the axe comes down")
# ---- V2: only what the new pictures need. Music, voices and laughter are the approved ones, at their places and levels
put(15.60, cloth(.10), -30, -.1, "an elbow in the ribs"); [put(t, breath(k, .16, -1), -31, .3, "a big man laughs without a sound") for t, k in ((16.02, "puff2"), (16.22, "puff4"), (16.41, "puff2"))]
for i, t in enumerate((16.66, 17.07, 17.36, 17.60)): put(t, snow(80 + i), -31, -.25 + .08 * i, "Pike goes, on the balls of his feet")
put(16.80, snow(88), -30, .5, "snow slides off a bough"); put(19.425, F.clang(1., -9, 6, .16), -27, .35, "his kettle")
put(27.44, F.clang(1., 12, 7, .07), -33, -.1, "a fingertip on the file"); put(27.93, F.clang(1., 10, 8, .09), -31, -.1, "he has it")
for t in (49.36, 51.02): put(t, F.clang(1., 11, 2, .20), -28, .2, "the file, out of the drawn hand")
# ---------------------------------------------------------------- mix: the opening's own chain
SRm = f"{HF}/../music/full"; NAME = "JUMPING_FRENCHMEN_V2_FULL_SOUNDTRACK"; m, _ = sf.read(f"{SRm}/{NAME}.wav"); v, _ = sf.read(f"{SRm}/{NAME.replace('SOUNDTRACK', 'VOICES')}.wav"); m, v = m[:N], v[:N]; nar, _ = sf.read(f"{OLD}/assets/voice/narration.wav"); I = json.load(open(f"{OLD}/assets/voice/narration.json"))
g = np.zeros(N); s0, s1 = int((I["start"] - .02) * SR), int(I["end"] * SR); at, rl = int(.10 * SR), int(.13 * SR); g[s0:s1] = 1; g[s0 - at:s0] = .5 - .5 * np.cos(np.linspace(0, np.pi, at)); g[s1:s1 + rl] = .5 + .5 * np.cos(np.linspace(0, np.pi, rl)); DUCK = 6.0
bed = (m + .38 * v) * (10 ** (-DUCK * g / 20))[:, None]; VO = np.zeros((N, 2)); i = int(I["start"] * SR); q = min(len(nar), N - i); VO[i:i + q] += nar[:q, None]
# THROW IT!: as loud as the shouts of the soundtrack, in the same air
vv = 1.38 * v; ref = np.mean([lvl(vv[int((t - .05) * SR):int((t + .35) * SR)]) for t in (36.731, 38.382, 39.485, 40.261)]); y = T_ / lvl(T_) * ref * 1.12; r = np.random.default_rng(3); ir = r.normal(0, 1, (n_(.16), 2)) * np.exp(-np.arange(n_(.16)) / n_(.030))[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([signal.fftconvolve(y, ir[:, c]) for c in (0, 1)], 1); d2 = np.stack([y, y], 1) * [.94, 1.06]; wet[:len(d2)] = wet[:len(d2)] * .20 + d2; o = int((35.956 - TI["a1"]) * SR); VO[o:o + len(wet)] += wet; LOG.append((35.956, "THROW IT! (new voice)", 0, .1))
fx = S[:N] * (10 ** (-3.0 * g / 20))[:, None]; Mt = pyln.Meter(SR); kw = lambda x: np.stack([Mt._filters["high_shelf"].apply_filter(Mt._filters["high_pass"].apply_filter(x[:, c])) for c in (0, 1)], 1); w = int(.4 * SR); pw = lambda x: 10 * np.log10(uniform_filter1d((kw(x) ** 2).sum(1), w) + 1e-12)
MARGIN = np.full(N, 8.0); MARGIN[int(36.9 * SR):int(37.5 * SR)] = 5.5                                    # the one impact the scene is built for stands a little further out
over = np.maximum(0, pw(fx) - (pw(bed) - uniform_filter1d(MARGIN, int(.05 * SR)))); fx = fx * (10 ** (-uniform_filter1d(over, int(.05 * SR)) / 20))[:, None]
mix = (bed + VO + fx) * 10 ** (-.8 / 20); up = np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max(1)[:N * 4].reshape(-1, 4).max(1); need = np.minimum(1, 10 ** (-1.5 / 20) / np.maximum(up, 1e-9)); k = int(.004 * SR); lim = uniform_filter1d(minimum_filter1d(need, 2 * k + 1), k); mix *= lim[:, None]
ok, _ = sf.read(f"{OLD}/assets/voice/PREVIEW_MIX.wav"); c0, c1 = int(14.80 * SR), int(14.86 * SR); d = mix[:c0] - ok[:c0]; print("new chain against the approved opening, before the join: rms %.1f dB, peak %.1f dB" % (20 * np.log10(np.sqrt(np.mean(d ** 2)) + 1e-12), 20 * np.log10(np.abs(d).max() + 1e-12)))
x = np.linspace(0, 1, c1 - c0)[:, None]; out = mix.copy(); out[:c0] = ok[:c0]; out[c0:c1] = ok[c0:c1] * (1 - x) + mix[c0:c1] * x
sf.write(f"{HF}/assets/voice/FULL_MIX.wav", out, SR, subtype="PCM_24"); back, _ = sf.read(f"{HF}/assets/voice/FULL_MIX.wav"); assert np.array_equal(back[:c0], ok[:c0]); sf.write(f"{HF}/sfx/sfx_stem_full.flac", fx * .8, SR, subtype="PCM_24")
open(f"{HF}/sfx/SFX_EVENTS_FULL.md", "w").write("# Sound effects, 0-60 s\n\n| Time (s) | What | Level (dB, before the ceiling) | Pan |\n|---|---|---|---|\n" + "\n".join(f"| {t:.3f} | {a} | {b:.1f} | {p:+.2f} |" for t, a, b, p in sorted(LOG)) + "\n")
L = Mt.integrated_loudness; print("LUFS %.2f, true peak %.2f dBTP, limiter %.2f dB, events %d, ceiling took at most %.1f dB" % (L(out), 20 * np.log10(np.abs(signal.resample_poly(out, 4, 1, axis=0)).max()), 20 * np.log10(lim.min()), len(LOG), over.max())); print("LUFS per 5 s:", [round(L(out[int(t * SR):int((t + 5) * SR)]), 1) for t in range(0, 60, 5)]); D = pw(bed) - pw(fx); print("music over effects, per s:", [round(float(D[int(t * SR)]), 1) for t in np.arange(15.5, 60, 1)]); print("join at the loop: %.4f -> %.4f" % (np.abs(out[-1]).max(), np.abs(out[0]).max()))
