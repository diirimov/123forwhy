# bash earsall.sh v2 [v3 ...]: the listener model on five places of a song
H=$(dirname "$(readlink -f "$0")"); cd "$LEP_TMP"; A=""; for v in "$@"; do f=$(ls LEPROSY_V${v#v}_*.wav | grep -v _DB); for t in 0 5.4 18 32 45; do A="$A $f@$t"; done; done; python3 $H/ears.py $A 2>&1 | grep SCORE
