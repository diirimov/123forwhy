#!/usr/bin/env bash
# =============================================================================================
# setup/setup_env.sh — one-shot, idempotent environment setup for the production system.
#
# Installs everything the pipeline needs that a fresh Claude Code cloud container (or a Linux /
# macOS workstation) does not already have:
#   * Python audio/analysis stack  (numpy scipy soundfile librosa pyloudnorm pedalboard numba
#                                   matplotlib mido kokoro-onnx onnxruntime; skia-python and
#                                   opencv for the Python/Skia episodes)
#   * Node packages for the canvas pipelines (@napi-rs/canvas, used by Sweat / Piper; optional)
#   * Kokoro TTS model (the channel narrator voice bm_george) from GitHub releases
#   * VCSL sample library (CC0), shallow clone, used by every VCSL-based music engine
#   * checks for Playwright + Chromium + ffmpeg (pre-installed in Claude cloud containers)
# and writes setup/env.sh, which every tool sources (VCSL_DIR, KOKORO_DIR, NODE_PATH ...).
#
# Usage:   bash setup/setup_env.sh            # everything
#          SKIP_VCSL=1 bash setup/setup_env.sh  # animation-only session (no music generation)
#          SKIP_PY_EXTRA=1 ...                  # skip skia-python / opencv
#          CACHE=/somewhere bash setup/setup_env.sh   # where models + samples go (default ~/.cache/hms)
# Then:    source setup/env.sh && bash setup/verify_env.sh
# =============================================================================================
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; ROOT="$(cd "$HERE/.." && pwd)"
CACHE="${CACHE:-$HOME/.cache/hms}"; mkdir -p "$CACHE"
KOKORO_DIR="${KOKORO_DIR:-$HOME/.cache/kokoro}"   # same default as narration.py --models
VCSL_DIR="${VCSL_DIR:-$CACHE/VCSL}"
NODE_DIR="${NODE_DIR:-$CACHE/node}"
FAIL=0; say(){ printf '\n\033[1m== %s\033[0m\n' "$*"; }; warn(){ printf '  !! %s\n' "$*"; FAIL=1; }
retry(){ local n=0; until "$@"; do n=$((n+1)); [ $n -ge 4 ] && return 1; echo "  retry $n: $*"; sleep $((2**n)); done; }

say "1/6 system tools"
for t in python3 node ffmpeg ffprobe git curl; do command -v $t >/dev/null && echo "  ok  $t $(command -v $t)" || warn "missing $t"; done
if ! command -v node >/dev/null && [ -x /opt/node22/bin/node ]; then export PATH=/opt/node22/bin:$PATH; echo "  using /opt/node22"; fi
FF_FILTERS="$(ffmpeg -hide_banner -filters 2>/dev/null)"; FF_ENC="$(ffmpeg -hide_banner -encoders 2>/dev/null)"
case "$FF_FILTERS" in *ebur128*) echo "  ok  ffmpeg ebur128";; *) warn "ffmpeg lacks ebur128 (needed by qc.sh)";; esac
case "$FF_ENC" in *libx264*) echo "  ok  ffmpeg libx264";; *) warn "ffmpeg lacks libx264";; esac
if command -v apt-get >/dev/null && [ "$(id -u)" = 0 ] && [ -z "${SKIP_APT:-}" ]; then
  # rubberband (time-stretch / formant-preserving tune of user-supplied recordings), sox (inspection)
  NEED=""; command -v rubberband >/dev/null || NEED="$NEED rubberband-cli"; command -v sox >/dev/null || NEED="$NEED sox"
  dpkg -s libsndfile1 >/dev/null 2>&1 || NEED="$NEED libsndfile1"
  [ -n "$NEED" ] && { echo "  apt-get install$NEED"; (apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq $NEED) >/dev/null 2>&1 || echo "  (apt install failed; optional tools only)"; }
fi

say "2/6 Python packages"
PIP="python3 -m pip install -q --disable-pip-version-check"
$PIP -r "$HERE/requirements.txt" 2>&1 | grep -v "running pip as the 'root'" | tail -3 || true
[ -z "${SKIP_PY_EXTRA:-}" ] && { $PIP -r "$HERE/requirements-extra.txt" 2>&1 | grep -v "root" | tail -3 || true; }
python3 - <<'PY' || FAIL=1
import importlib, sys
bad = []
for m in ["numpy","scipy","soundfile","librosa","pyloudnorm","pedalboard","numba","matplotlib","mido","kokoro_onnx","onnxruntime"]:
    try: importlib.import_module(m)
    except Exception as e: bad.append(f"{m}: {e}")
print("  python imports:", "ok" if not bad else "FAILED"); [print("   ", b) for b in bad]
sys.exit(1 if bad else 0)
PY

say "3/6 Node packages (Playwright is pre-installed; @napi-rs/canvas is optional)"
node -e "require('playwright')" 2>/dev/null && echo "  ok  playwright (global)" || warn "playwright not resolvable: npm i -g playwright (and do NOT run 'playwright install' in Claude containers)"
if [ -z "${SKIP_NAPI:-}" ]; then
  mkdir -p "$NODE_DIR"; [ -f "$NODE_DIR/package.json" ] || echo '{"name":"hms-node","private":true}' > "$NODE_DIR/package.json"
  [ -d "$NODE_DIR/node_modules/@napi-rs/canvas" ] || (cd "$NODE_DIR" && retry npm i -s --no-audit --no-fund @napi-rs/canvas@0.1 >/dev/null 2>&1) || echo "  (napi canvas install failed; only needed for Sweat/Piper-style Node renderers)"
  [ -d "$NODE_DIR/node_modules/@napi-rs/canvas" ] && echo "  ok  @napi-rs/canvas in $NODE_DIR"
fi

say "4/6 Kokoro TTS model (narrator voice bm_george)  -> $KOKORO_DIR"
mkdir -p "$KOKORO_DIR"
KREL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for spec in "kokoro-v1.0.onnx 325532387" "voices-v1.0.bin 28214398"; do
  set -- $spec; f=$1; want=$2; p="$KOKORO_DIR/$f"
  have=$(stat -c %s "$p" 2>/dev/null || echo 0)
  if [ "$have" != "$want" ]; then
    echo "  downloading $f ($want bytes, resumable)"
    for i in 1 2 3 4 5; do curl -sSL -C - -o "$p" "$KREL/$f" && break; sleep $((i*3)); done
    have=$(stat -c %s "$p" 2>/dev/null || echo 0)
  fi
  [ "$have" = "$want" ] && echo "  ok  $f $have bytes" || warn "$f has $have bytes, expected $want (re-run to resume)"
done

say "5/6 VCSL sample library (CC0)  -> $VCSL_DIR"
if [ -n "${SKIP_VCSL:-}" ]; then echo "  skipped (SKIP_VCSL=1)";
else
  if [ ! -d "$VCSL_DIR/.git" ]; then
    retry git clone -q --depth 1 https://github.com/sgossner/VCSL "$VCSL_DIR" || warn "VCSL clone failed (re-run; it resumes from scratch)"
  else echo "  present ($(git -C "$VCSL_DIR" rev-parse --short HEAD))"; fi
  n=$(find "$VCSL_DIR" -name '*.wav' 2>/dev/null | wc -l); echo "  $n wav files"; [ "$n" -gt 3000 ] || warn "VCSL looks incomplete ($n wavs)"
  # The labelled pitch of VCSL recorder/harpsichord/marimba/harp/ocarina/balafon is an octave off: the engines
  # measure and retune every zone at load (samples.py). Nothing to do here, but never trust the file names.
fi

say "6/6 writing setup/env.sh"
cat > "$HERE/env.sh" <<ENV
# generated by setup/setup_env.sh on $(date -u +%F) — source me:  source setup/env.sh
export HMS_ROOT="$ROOT"
export VCSL_DIR="$VCSL_DIR"
export KOKORO_DIR="$KOKORO_DIR"
export KOKORO_MODEL="$KOKORO_DIR/kokoro-v1.0.onnx"
export KOKORO_VOICES="$KOKORO_DIR/voices-v1.0.bin"
export NODE_PATH="$NODE_DIR/node_modules:\$(npm root -g 2>/dev/null)\${NODE_PATH:+:\$NODE_PATH}"
[ -d /opt/node22/bin ] && case ":\$PATH:" in *:/opt/node22/bin:*) ;; *) export PATH=/opt/node22/bin:\$PATH;; esac
ENV
echo "  wrote $HERE/env.sh"
[ $FAIL = 0 ] && say "setup complete — next: source setup/env.sh && bash setup/verify_env.sh" || say "setup finished WITH WARNINGS (see !! lines); re-run to resume"
exit $FAIL
