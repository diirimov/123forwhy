#!/usr/bin/env bash
# bash check.sh a b c : every meter on the renders in $CORONA_TMP, side by side (about half a minute)
T=${CORONA_TMP:-/tmp/corona}; A=(); W=(); for x in "$@"; do X=${x^^}; f=$T/CORONAVIRUS_2_0_$X.wav; W+=("$f" "$f@4.2"); read b d s < <(python3 -c "import json;j=json.load(open('$T/cues/CORONAVIRUS_2_0_${X}_BEATS.json'));print(j['bpm'],j['full_groove'],j['swing_16th'])"); A+=("$f" $b $d $s); done
(python3 - "${A[@]}" <<'Q'
import sys, warnings; warnings.filterwarnings("ignore"); import qa
a = sys.argv[1:]
for i in range(0, len(a), 4): qa.go(a[i], float(a[i + 1]), float(a[i + 2]), float(a[i + 3]), 5)
Q
) & (python3 lead_level.py "$@") & (python3 ears.py "${W[@]}" 2>/dev/null | cut -c1-330) & (for x in "$@"; do python3 grit_check.py $T/CORONAVIRUS_2_0_${x^^}.wav 2>/dev/null | tail -1; done) & wait
