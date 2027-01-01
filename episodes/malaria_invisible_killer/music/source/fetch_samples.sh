#!/usr/bin/env bash
# The CC0 sample folders the three previews use, at the exact commits they were rendered from.
# usage: bash fetch_samples.sh [DIR]   (default ~/smp; then: MAL_SAMPLES=DIR python3 render.py)
set -e
D="${1:-$HOME/smp}"; mkdir -p "$D"; cd "$D"
get() { name=$1; url=$2; sha=$3; shift 3
  [ -d $name ] || git clone -q --filter=blob:none --no-checkout $url $name
  git -C $name sparse-checkout set "$@"; git -C $name checkout -q $sha; }
I='Idiophones/Struck Idiophones'; M='Membranophones/Struck Membranophones'; E='Aerophones/Edge-blown Aerophones'
get VCSL https://github.com/sgossner/VCSL 7f9e4b50cf48d03092cbcb8091c77bc67cd81409 "$E/Baroque Alto Recorder" "Idiophones/Plucked Idiophones/Kalimba, Kenya" \
  "$I/Balafon" "$I/Marimba" "$I/Claps" "$I/Claves" "$I/Cabasa" "$I/Shaker, Large" "$I/Shaker, Small" "$I/Slit Drum" \
  "$M/Bongos" "$M/Conga" "$M/Darbuka" "$M/Frame Drum" "$M/Bass Drum 1" "Chordophones/Zithers/Dan Tranh/Normal"
get VSCO-2-CE https://github.com/sgossner/VSCO-2-CE 52ceb8232052f43e60090dbdccc6eff7d0252ac2 "Woodwinds/Flute" "Woodwinds/Oboe" "Woodwinds/Bassoon" "Strings/Cello Section"
