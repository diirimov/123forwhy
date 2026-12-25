"""python3 tools/patch.py RENDER_DIR PATCH_DIR OUT.mp4 [bitrate=11000k] : the delivered film from a full render and re-rendered stretches. PATCH_DIR holds A_B.mp4 (frames A..B-1, made with tools/render.js A B).
Frame by frame through a pipe: ffmpeg's overlay filter silently kept only the first frame of every shifted patch."""
import sys, os, glob, subprocess
R, P, O = sys.argv[1:4]; BR = sys.argv[4] if len(sys.argv) > 4 else "11000k"; H = os.path.dirname(os.path.abspath(__file__)) + "/.."; assert not os.path.exists(O), O + " exists"
SZ = 1080 * 1920 * 3 // 2; raw = ["-f", "rawvideo", "-pix_fmt", "yuv420p", "-"]; dec = lambda a: subprocess.Popen(["ffmpeg", "-v", "error"] + a + raw, stdout=subprocess.PIPE, bufsize=SZ)
L = {}
for f in glob.glob(P + "/*.mp4"): a, b = map(int, os.path.basename(f)[:-4].split("_")); L[a] = (b, f)
V = f"-c:v libx264 -preset {os.environ.get('PRESET', 'medium')} -b:v {BR} -maxrate 16M -bufsize 32M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -x264-params keyint=120:ref=4 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -passlogfile {R}/x264".split(); src = "-f rawvideo -pix_fmt yuv420p -s 1080x1920 -framerate 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -i -".split()
def feed(out):
    m = dec(["-f", "concat", "-safe", "0", "-i", R + "/list.txt"]); e = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y"] + src + out, stdin=subprocess.PIPE); n = k = 0; q = None
    while True:
        x = m.stdout.read(SZ)
        if len(x) < SZ: break
        if n in L: q, end = dec(["-i", L[n][1]]), L[n][0]
        if q:
            x = q.stdout.read(SZ); assert len(x) == SZ, f"patch too short at frame {n}"; k += 1
            if n + 1 == end: q.stdout.close(); q.wait(); q = None
        e.stdin.write(x); n += 1
    e.stdin.close(); assert e.wait() == 0; assert k == sum(b - a for a, (b, _) in L.items()), k; return n, k
feed(V + ["-pass", "1", "-an", "-f", "null", "/dev/null"]); n, k = feed(["-i", H + "/audio/film_mix.wav", "-map", "0:v", "-map", "1:a"] + V + ["-pass", "2", "-c:a", "aac", "-aac_tns", "0", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", O]); print(n, "frames,", k, "of them from patches")
print(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,r_frame_rate,nb_frames,duration,sample_rate:format=duration,size,bit_rate", "-of", "default=nw=1", O], capture_output=True, text=True).stdout)
