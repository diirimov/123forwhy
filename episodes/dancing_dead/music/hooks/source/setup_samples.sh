#!/usr/bin/env bash
# Fetches the public sample libraries used by the three previews, at the exact commits they were rendered with.
# All CC0 / public domain (see ../../samples/README.md). About 20 GB on disk. NOT needed to re-render: the clips in use are in ../../samples/pack. Rubber Band (apt install rubberband-cli) is needed only to rebuild the pack.
#   bash setup_samples.sh            -> ~/.cache/hms (override with HMS_CACHE)
#   pip install numpy scipy soundfile librosa pyloudnorm numba mido onnxruntime matplotlib
set -euo pipefail
C="${HMS_CACHE:-$HOME/.cache/hms}"; mkdir -p "$C/ext" "$C/models"
get(){ # url commit dir
  [ -f "$3/.ok_$2" ] && { echo "ok $3"; return; }; mkdir -p "$3"; git -C "$3" init -q 2>/dev/null || true; git -C "$3" remote add origin "$1" 2>/dev/null || true
  for i in 1 2 3 4; do git -C "$3" fetch -q --depth 1 origin "$2" && break; sleep $((2**i)); done; git -C "$3" checkout -q -f "$2"; touch "$3/.ok_$2"; echo "got $3"; }
G=https://github.com
get $G/sgossner/VCSL c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e "$C/VCSL" &
get $G/sgossner/VSCO-2-CE 440300901dfe9275fd84e0b7763af1f8443ae62e "$C/VSCO-2-CE" &
get $G/sfzinstruments/karoryfer.swirly-drums c40dafe0011cb2e54c0c220ff0fa308a11fc60f5 "$C/ext/karoryfer.swirly-drums" &
get $G/sfzinstruments/karoryfer.gogodze-phu-vol-i 7452f62060cd3a468c78bc361d96a4dfb30879c9 "$C/ext/karoryfer.gogodze-phu-vol-i" &
get $G/sfzinstruments/karoryfer.emilyguitar b4920dc662fd9cad6dcaccdeecffdd91c8725d8c "$C/ext/karoryfer.emilyguitar" &
get $G/sfzinstruments/dsmolken.double-bass c2985eb647109d2a8f30a70071e3e163339d7396 "$C/ext/dsmolken.double-bass" &
get $G/sfzinstruments/legato_vocal_tutorial fac6461ee4c7f498b23246eced644616fa58d2ec "$C/ext/legato_vocal_tutorial" &
get $G/sfzinstruments/body_percussion 4ac9d8966679c648b62fa10a188179e186b97f24 "$C/ext/body_percussion" &
get $G/sfzinstruments/jlearman.SteelDrum dc15a36ad69a43b0d240fcbd0cc78fbc61b2b47e "$C/ext/jlearman.SteelDrum" &
get $G/freepats/world-percussion e54eb2912a0d6d4444ab205d52f778e27da0fc96 "$C/ext/world-percussion" &
wait
# only for the QA ("the stranger's ear"): Spotify basic-pitch 0.4.0 (Apache-2.0), the ONNX network inside the wheel
[ -f "$C/models/basic_pitch_nmp.onnx" ] || { T=$(mktemp -d); python3 -m pip download -q --no-deps basic-pitch==0.4.0 -d "$T"; python3 -I -c "import zipfile,sys,glob; z=zipfile.ZipFile(glob.glob(sys.argv[1]+'/*.whl')[0]); open(sys.argv[2],'wb').write(z.read('basic_pitch/saved_models/icassp_2022/nmp.onnx'))" "$T" "$C/models/basic_pitch_nmp.onnx"; }
echo done
