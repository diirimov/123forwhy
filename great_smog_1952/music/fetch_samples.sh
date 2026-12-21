#!/usr/bin/env bash
# Fetch the open-source instrument libraries used by the engine, pinned to exact commits.
#   tonejs-instruments (CC-BY 3.0, nbrosowsky): trumpet, trombone, french horn, clarinet, tuba, harp, piano, electric bass
#   Tonejs/audio drum-samples (MIT): acoustic-kit, Kit3, Kit8 one-shots
set -euo pipefail
cd "$(dirname "$0")"
rm -f samples 2>/dev/null || true
mkdir -p samples && cd samples
if [ ! -d tonejs-instruments ]; then
  git clone --filter=blob:none --sparse https://github.com/nbrosowsky/tonejs-instruments.git
  (cd tonejs-instruments && git sparse-checkout set samples && git checkout 622c2f1c32c8cfce4158ddc3eb26e518ddef37e5)
fi
if [ ! -d audio ]; then
  git clone --filter=blob:none --sparse https://github.com/Tonejs/audio.git
  (cd audio && git sparse-checkout set drum-samples && git checkout efd8296360f9526e379bfbe5c1698ff54d6a1d34)
fi
echo "samples ready"
