"""python3 qc.py FINAL.mp4 : format, frame count, frozen frames, jumps, flashes, brightness of each shot, loudness, the last instant"""
import sys, json, subprocess as sp, numpy as np, cv2
F = sys.argv[1]; j = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', F])); v = [s for s in j['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in j['streams'] if s['codec_type'] == 'audio'][0]
print('video', v['codec_name'], v['profile'], f"{v['width']}x{v['height']}", v['r_frame_rate'], v['pix_fmt'], v['nb_read_packets'], 'frames', v['duration'], 's | audio', a['codec_name'], a['sample_rate'], a['channels'], 'ch', a['duration'], 's |', round(int(j['format']['size']) / 1e6, 1), 'MB', round(int(j['format']['bit_rate']) / 1e6, 1), 'Mb/s')
raw = sp.Popen(['ffmpeg', '-v', 'error', '-i', F, '-vf', 'scale=270:480:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=sp.PIPE).stdout; G = []
while True:
    b = raw.read(270 * 480)
    if len(b) < 270 * 480: break
    G.append(cv2.GaussianBlur(np.frombuffer(b, np.uint8).reshape(480, 270).astype(np.float32), (0, 0), 2.2))
G = np.array(G); D = np.abs(np.diff(G, axis=0)); m = D.mean((1, 2)); p = np.percentile(D.reshape(len(D), -1), 99.5, axis=1); cuts = [round(i / 60, 3) for i in range(1, len(G)) if m[i - 1] > 9]
print('cuts at', cuts); C = [0] + [int(round(c * 60)) for c in cuts] + [len(G)]
still = [i for i in range(len(m)) if p[i] < .16]; runs = []; [runs.append([i, i]) if not runs or i > runs[-1][1] + 1 else runs[-1].__setitem__(1, i) for i in still]; print('longest nearly still run (frames):', max([r[1] - r[0] + 1 for r in runs] or [0]), [(round(r[0] / 60, 2), r[1] - r[0] + 1) for r in runs if r[1] - r[0] > 5])
for s, e in zip(C[:-1], C[1:]):
    q = m[s:e - 1]; md = np.median(q); J = [(round((s + i + 1) / 60, 3), round(float(x), 2)) for i, x in enumerate(q) if x > max(6 * md, .9)]; L = G[s:e].mean((1, 2)); print(f'shot {s/60:6.3f}-{e/60:6.3f}  mean {L.mean():5.1f}  dark 5% {np.percentile(G[s:e],5):4.0f}  bright 95% {np.percentile(G[s:e],95):4.0f}  motion {md:.2f}  biggest step in brightness {np.abs(np.diff(L)).max():.2f}  jumps {J}')
x = np.frombuffer(sp.check_output(['ffmpeg', '-v', 'error', '-i', F, '-ac', '1', '-f', 'f32le', '-']), np.float32); r = lambda t: 20 * np.log10(np.sqrt((x[int((t) * 48000):int((t + .1) * 48000)] ** 2).mean()) + 1e-9); print('level at 14.5 .. 14.9 s:', [round(float(r(t)), 1) for t in (14.5, 14.6, 14.7, 14.8, 14.89)], '(running, no fade)')
print(sp.run(['ffmpeg', '-hide_banner', '-nostats', '-i', F, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1].replace('\n', ' '))
