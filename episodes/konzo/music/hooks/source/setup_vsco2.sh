#!/usr/bin/env bash
# KONZO hooks: fetch the VSCO-2 Community Edition orchestral samples (Versilian Studios, CC0 1.0) that
# kz_inst.py reads (trumpet, old trombone, tuba, clarinet, string pizzicato). About 5.2 GB.
# The hooks were rendered from commit 440300901dfe9275fd84e0b7763af1f8443ae62e (2020-08-04); pin it so a re-render
# is bit-identical. Override the location with VSCO2_DIR.
set -euo pipefail
DIR="${VSCO2_DIR:-$HOME/.cache/hms/VSCO2}"
REV=440300901dfe9275fd84e0b7763af1f8443ae62e
if [ ! -d "$DIR/Brass" ]; then
  git clone --depth 1 https://github.com/sgossner/VSCO-2-CE "$DIR"
fi
have=$(git -C "$DIR" rev-parse HEAD)
if [ "$have" != "$REV" ]; then
  echo "VSCO-2 is at $have, the hooks were rendered from $REV (renders may differ slightly)" >&2
fi
echo "VSCO2_DIR=$DIR"
