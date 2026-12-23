#!/usr/bin/env bash
# Renders every shot, one at a time (each needs about 5 GB). Safe to stop and start again: finished frames are kept.
cd "$(dirname "$0")/../src"; P=${PY3D:-$HOME/.venv_pompeii/bin/python}; [ -x "$P" ] || { echo "no python at $P: set PY3D"; exit 1; }; O=${1:-$HOME/pompeii_frames}; shift || true; mkdir -p "$O"
S=("$@"); [ ${#S[@]} -gt 0 ] || S=(title cup dog turn fruit walk erupt)
declare -A R=([erupt]="0 269" [title]="270 359" [walk]="360 497" [fruit]="498 629" [cup]="630 713" [dog]="714 785" [turn]="786 899")
for s in "${S[@]}"; do for try in 1 2 3; do $P -W ignore render.py $s ${R[$s]} --out "$O" >> "$O/$s.log" 2>&1 && break; echo "$s stopped, retry $try"; done; done; echo "all done"
