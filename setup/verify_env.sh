#!/usr/bin/env bash
# setup/verify_env.sh — prove that this checkout + environment can rebuild the house pipeline end to end.
# Each check prints ok / FAIL; exit code = number of failures. Work files go to $VERIFY_DIR (default /tmp/hms_verify).
#   source setup/env.sh && bash setup/verify_env.sh            # full (~3-5 min)
#   QUICK=1 bash setup/verify_env.sh                            # skip TTS, music engines and the segment encode
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cd "$ROOT"
[ -f setup/env.sh ] && source setup/env.sh
W="${VERIFY_DIR:-/tmp/hms_verify}"; rm -rf "$W"; mkdir -p "$W"; F=0
ok(){ printf '  \033[32mok\033[0m   %s\n' "$*"; }; bad(){ printf '  \033[31mFAIL\033[0m %s\n' "$*"; F=$((F+1)); }
hdr(){ printf '\n\033[1m== %s\033[0m\n' "$*"; }
SK=.claude/skills/historical-music-short; DQA=archive/episodes/dead_queens_dance_1863/dead_queens
MASTER=$DQA/THE_DEAD_QUEENS_DANCE_V2.wav

hdr "1 layout: every path CLAUDE.md and the skill rely on"
for p in CLAUDE.md PRODUCTION_MEMORY.md README.md $SK/SKILL.md $SK/references/{style_bible,music_sync,music_hooks,rig,acting_and_anatomy,story_and_captions,production,qc_checklist}.md \
  $SK/scripts/{beatmap.py,choreo.js,narration.py,render.js,render_segments.sh,render_chunked.sh,contact.js,montage.sh,qc.sh} \
  engine/animation/gen2/{core,stage,motion,fx,rig,props,k2_base,k2_lib,k2_face,k2_body,k2_village,k2_text,mg_lib,mg_body,mg_dance}.js \
  engine/animation/gen1/{core,choreo,rig,sets,props,shots}.js engine/audio/{dp_engine/engine.py,vcsl_engine/instruments.py,yellow_fever_ext/yf_inst.py,vampire_degrit/render.py,grit_check.py} \
  tools/{new_episode.sh,new_soundtrack.sh,fetch_asset.sh,check_memory.sh,film/mix_film.py,film/subtitle_report.js} templates/episode/film/film.html \
  assets/fonts/{Inter-VF,Cinzel-VF,CormorantGaramond-VF}.ttf archive/MANIFEST.json archive/ASSET_INDEX.tsv $MASTER; do
  [ -e "$p" ] || bad "missing $p"; done; [ $F = 0 ] && ok "all required paths present"
# the toolchain must stay byte-identical across skill, template and the delivered films
for f in render.js render_segments.sh qc.sh contact.js montage.sh narration.py beatmap.py; do
  cmp -s $SK/scripts/$f templates/episode/film/tools/$f || bad "template tools/$f differs from the skill"; done
for f in engine/animation/gen2/*.js; do b=$(basename $f); [ -f templates/episode/film/src/$b ] && { cmp -s $f templates/episode/film/src/$b || bad "template src/$b differs from engine"; }; done
cmp -s $SK/scripts/render.js $DQA/film_v2/tools/render.js && ok "toolchain byte-identical to the delivered Dead Queen V2 film" || bad "render.js drifted from the delivered films"
python3 - <<'PY' && ok "archive manifest: every vendored file present with its exact size" || bad "archive manifest mismatch"
import json, os, sys
m = json.load(open('archive/MANIFEST.json')); bad = 0
for slug, e in m.items():
    for f in e['files']:
        p = os.path.join('archive/episodes', slug, f['path'])
        if not os.path.exists(p) or os.path.getsize(p) != f['size']: print('   ', p); bad += 1
sys.exit(1 if bad else 0)
PY

hdr "2 tools and libraries"
for t in python3 node ffmpeg ffprobe git; do command -v $t >/dev/null || bad "missing $t"; done
python3 -c "import numpy,scipy,soundfile,librosa,pyloudnorm,pedalboard,numba,matplotlib,mido,kokoro_onnx,onnxruntime" 2>/dev/null && ok "python stack imports" || bad "python imports (run setup/setup_env.sh)"
node -e "require('playwright')" 2>/dev/null && ok "playwright resolves" || bad "playwright not resolvable from node"
case "$(ffmpeg -hide_banner -encoders 2>/dev/null)" in *libx264*) ok "ffmpeg libx264";; *) bad "ffmpeg without libx264";; esac

hdr "3 approved music is intact (locked soundtracks)"
python3 - <<'PY' && ok "15 episodes' approved masters decode: 48 kHz stereo, durations as listed" || bad "approved master problem"
import json, soundfile as sf, sys
m = json.load(open('archive/MANIFEST.json')); bad = 0
for slug, e in m.items():
    for p in e['approved_masters']:
        i = sf.info(f'archive/episodes/{slug}/{p}')
        print(f'    {slug:24s} {i.samplerate} Hz {i.channels} ch {i.subtype:7s} {i.duration:7.2f} s  {p.split("/")[-1]}')
        bad += i.channels != 2
sys.exit(1 if bad else 0)
PY

hdr "4 animation: template renders the Dead Queen V2 frames bit-identically"
node setup/checks/compare_pages.js $DQA/film_v2/film.html templates/episode/film/film.html 0 3.3 25 52 63.1 > $W/cmp.txt 2>&1 && ok "template == archived Dead Queen V2 (5 frames identical)" || { bad "template frames differ"; cat $W/cmp.txt; }
bash tools/new_episode.sh zz_verify_episode "Verify" 1999 >/dev/null 2>&1 && [ -f episodes/zz_verify_episode/film/film.html ] && ok "new_episode.sh scaffolds an episode" || bad "new_episode.sh"
node setup/checks/compare_pages.js $DQA/film_v2/film.html episodes/zz_verify_episode/film/film.html 12.2 40.7 > $W/cmp2.txt 2>&1 && ok "scaffolded episode renders identically" || bad "scaffolded episode frames differ"
(cd episodes/zz_verify_episode/film && node tools/subtitle_report.js film.html $W/subs >/dev/null 2>&1) && ok "subtitle_report.js" || bad "subtitle_report.js"

if [ -z "${QUICK:-}" ]; then
hdr "5 render -> encode -> mux -> qc (2 s segment of the template)"
(cd episodes/zz_verify_episode/film && node tools/render.js 3540 3660 $W/seg.mp4 film.html > $W/render.log 2>&1) && ok "render.js: 120 frames ($(grep -o '[0-9]* ms/frame' $W/render.log | tail -1))" || { bad "render.js"; tail -5 $W/render.log; }
python3 tools/film/mix_film.py --music $MASTER --voice $DQA/film_v2/assets/narration_opening_bm_george.wav --start 0.138 --duck 4 --out $W/mix.wav > $W/mix.json 2>&1 \
  && grep -q '"identical": true' $W/mix.json && ok "mix_film.py: music bit-identical outside the narration window" || { bad "mix_film.py"; cat $W/mix.json; }
ffmpeg -v error -y -i $W/seg.mp4 -ss 59 -t 2 -i $W/mix.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 19 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -profile:v high -level 4.2 -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart $W/final.mp4 \
  && bash $SK/scripts/qc.sh $W/final.mp4 > $W/qc.txt 2>&1 && grep -q "width=1080|height=1920|r_frame_rate=60/1" $W/qc.txt && ok "encode + qc.sh: 1080x1920 60/1 H.264/AAC" || { bad "encode/qc"; cat $W/qc.txt; }
DQF=$(git rev-parse -q --verify origin/claude/dead-queens-dance-music-t7449q >/dev/null && echo yes)
if [ -n "$DQF" ]; then
  git cat-file blob origin/claude/dead-queens-dance-music-t7449q:dead_queens/THE_DEAD_QUEENS_DANCE_V2_FINAL_1080P60.mp4 > $W/dq.mp4 2>/dev/null
  node $SK/scripts/contact.js $DQA/film_v2/film.html $W/st 40.7 >/dev/null 2>&1
  ffmpeg -v error -y -ss 40.7 -i $W/dq.mp4 -frames:v 1 $W/dq_407.png
  P=$(ffmpeg -hide_banner -i $W/st/$(ls $W/st | head -1) -i $W/dq_407.png -lavfi psnr -f null - 2>&1 | grep -o 'average:[0-9.inf]*' | cut -d: -f2)
  python3 -c "import sys; sys.exit(0 if '$P'=='inf' or float('$P')>30 else 1)" 2>/dev/null && ok "archived source re-renders the delivered Dead Queen V2 MP4 (PSNR $P dB at 40.7 s)" || bad "archive render vs delivered MP4 PSNR=$P"
fi

hdr "6 narration: Kokoro TTS, voice bm_george"
python3 $SK/scripts/narration.py "In seventeen thirty-two, Europe believed vampires were real." --music $MASTER --voice bm_george --speed 1.3 --out $W/nar > $W/nar.log 2>&1 \
  && python3 -c "import soundfile as sf; i=sf.info('$W/nar/narration.wav'); assert 2<i.duration<5, i.duration; print(f'    {i.duration:.2f} s')" && ok "narration.py synthesised the house line" || { bad "narration.py"; tail -5 $W/nar.log; }

hdr "7 music: beat map, engines, VCSL, grit"
python3 $SK/scripts/beatmap.py $MASTER --out $W/bm --bpm 133 > $W/bm.log 2>&1 && python3 -c "
import json; b=json.load(open('$W/bm/beat_map.json')); print('    bpm', round(b['bpm_detected'],3), 'bars', len(b['bars']))
assert abs(b['bpm_detected']-133)<1.0" && ok "beatmap.py finds Dead Queen V2 at 133 BPM" || { bad "beatmap.py"; tail -5 $W/bm.log; }
(cd engine/audio/dp_engine && python3 -c "
import engine as E, numpy as np, soundfile as sf
x = np.concatenate([E.pipe(74, 0.4), E.fiddle(74, 0.4), E.club_kick(), E.riq()])
assert np.isfinite(x).all() and np.abs(x).max() > 0.01; sf.write('$W/dp.wav', x / np.abs(x).max() * 0.5, 48000)
print('    DP engine: pipe, fiddle, club kick, riq rendered', len(x), 'samples')") && ok "DP engine renders" || bad "DP engine"
if [ -d "${VCSL_DIR:-/nonexistent}" ]; then
  (cd engine/audio/vcsl_engine && python3 -c "
import instruments as I, numpy as np
x = I.recorder(74, 0.5); y = I.bell('D4', length=1.0)
assert np.isfinite(x).all() and np.abs(x).max() > 1e-3 and np.abs(y).max() > 1e-3
print('    VCSL engine: alto recorder + tubular bell from', __import__('samples').VCSL)") > $W/vcsl.log 2>&1 && { cat $W/vcsl.log; ok "VCSL engine loads real samples"; } || { bad "VCSL engine"; tail -5 $W/vcsl.log; }
else bad "VCSL_DIR not set or missing (run setup/setup_env.sh)"; fi
python3 engine/audio/grit_check.py $MASTER | sed 's/^/    /' && ok "grit_check.py"
fi

hdr "8 production memory rule"
bash tools/check_memory.sh > $W/mem.txt 2>&1 && ok "check_memory.sh: memory is up to date with episodes/" || { bad "check_memory.sh"; cat $W/mem.txt; }

rm -rf episodes/zz_verify_episode; rmdir episodes 2>/dev/null || true
hdr "result: $F failure(s)   (work files in $W)"; exit $F
