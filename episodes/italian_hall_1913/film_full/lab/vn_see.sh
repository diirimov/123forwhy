#!/bin/bash
# vn_see.sh OUT "times" [cell] [cols]: the test page of the violinist (same slots as tools/see.sh)
H=$(cd "$(dirname "$0")/.." && pwd); export NODE_PATH=${NODE_PATH:-$(npm root -g)}; mkdir -p /tmp/ih_slots
while :; do for s in 1 2 3 4; do exec 9>/tmp/ih_slots/$s; if flock -n 9; then timeout 170 node $H/tools/see.js "$H/lab/vn_fid.html" "$1" "$2" "${3:-1080}" "${4:-0}"; exit $?; fi; exec 9>&-; done; sleep 1; done
