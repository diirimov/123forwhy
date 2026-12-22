#!/bin/bash
# verify_segments.sh SEGDIR WORKDIR [SEGMENTS=120] [PER=30]   (page: FILM=film_v2.html)
# Renders one frame of every segment again in separate browsers and compares it with the segment on disk: catches a segment that drew the wrong shot.
HERE=$(cd "$(dirname "$0")" && pwd); SEG=$1; W=$2; N=${3:-120}; PER=${4:-30}; mkdir -p "$W/ref"; export FILM=${FILM:-film_v2.html}
for w in 0 1 2 3; do ts=""; for ((i=w;i<N;i+=4)); do ts="$ts $(python3 -c "print(($i*$PER+$PER//2)/60)")"; done; bash "$HERE/fr.sh" "$W/ref" $ts | grep -E "ERR|CONSOLE" & done; wait
python3 - "$SEG" "$W/ref" $N $PER <<'P'
import subprocess, sys, numpy as np
seg, ref, n, per = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); bad = 0; worst = 0
def grab(a): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *a, '-vf', 'scale=270:480:flags=area,format=rgb24', '-frames:v', '1', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).astype(float)
for i in range(n):
    k = per // 2; f = f'{seg}/seg_{i}.mp4'; t = (i * per + k) / 60
    c = int(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout or 0)
    a = grab(['-ss', f'{(k - 0.5) / 60:.5f}', '-i', f]); b = grab(['-i', f'{ref}/t_{t:07.3f}.png']); d = abs(a - b).mean() if a.size == b.size and a.size else 999; worst = max(worst, d)
    if d > 3 or c != per: bad += 1; print('BAD segment', i, 'frames', c, 'difference', round(d, 2))
print(n, 'segments checked,', bad, 'bad, worst difference', round(worst, 2), 'of 255')
P
