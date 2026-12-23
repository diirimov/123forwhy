#!/usr/bin/env bash
# grades all frames, lays the titles and transitions, muxes the sound.   assemble.sh FRAMES_EXR OUT.mp4
A=$(realpath "$1"); B=$(realpath -m "$2"); cd "$(dirname "$0")/../src"; P=${PY3D:-$HOME/.venv_pompeii/bin/python}; $P film.py "$A" "$B"
