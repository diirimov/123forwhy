#!/bin/bash
# list_shots.sh OPENING_LIST SHOTDIR > list.txt     concat list of the whole film: the approved opening's master segments, then one segment per shot
cat "$1"; while read -r n a b; do echo "file '$(realpath "$2")/$n.mp4'"; done < "$2/table.txt"
