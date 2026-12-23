#!/bin/bash
# list_shots.sh SHOTDIR > list.txt     concat list of the whole film, one segment per shot
while read -r n a b; do echo "file '$(realpath "$1")/$n.mp4'"; done < "$1/table.txt"
