#!/usr/bin/env bash
# Isolated environments and third-party data for the 3D experiment. Nothing is installed into the system Python or the repository.
set -euo pipefail
V3=${V3:-$HOME/.venv_pompeii}; VA=${VA:-$HOME/.venv_pompeii_audio}; DATA=${DATA:-$HOME/pompeii_data}; K=$HOME/.cache/kokoro; mkdir -p "$DATA" "$K"
command -v uv >/dev/null || pip install uv
[ -d "$V3" ] || uv venv --python 3.13 "$V3"
uv pip install --python "$V3/bin/python" "bpy==5.3.1" numpy scipy pillow opencv-python-headless numba skia-python scikit-image OpenEXR fonttools skia-pathops
[ -d "$VA" ] || uv venv --python 3.12 "$VA"
uv pip install --python "$VA/bin/python" kokoro-onnx soundfile numpy scipy pyloudnorm
g(){ [ -d "$2" ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 "$1" "$2"; }
g https://github.com/makehumancommunity/mpfb2 "$DATA/mpfb2"          # base mesh, targets, rig: CC0
g https://github.com/una-dinosauria/cmu-mocap "$DATA/cmu-mocap"      # CMU motion capture, free for any use
g https://github.com/sgossner/VCSL "$DATA/vcsl"                      # instrument samples: CC0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s "$K/$f" ] || curl -sSL -C - -o "$K/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"; done
echo "export MPFB_DATA=$DATA/mpfb2/src/mpfb/data CMU_MOCAP=$DATA/cmu-mocap VCSL_DIR=$DATA/vcsl PY3D=$V3/bin/python PYAU=$VA/bin/python" | tee "$DATA/env.sh"
