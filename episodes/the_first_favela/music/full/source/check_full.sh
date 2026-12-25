#!/usr/bin/env bash
# bash check_full.sh : every meter on the long song (run render_full.py --stems $CENSUS_TMP/stems/THE_FIRST_FAVELA_FULL first)
cd "$(dirname "$0")"; T=$CENSUS_TMP; N=THE_FIRST_FAVELA_FULL; mkdir -p $T/continuous $T/cues; cp ../${N}_MUSIC_ONLY.wav $T/continuous/${N}_CONTINUOUS.wav
python3 - <<P
import json; c = json.load(open("../${N}_BEATS.json")); c["notes"] = c["events"]; json.dump(c, open("$T/cues/${N}_BEATS.json", "w"))
P
W=../${N}_MUSIC_ONLY.wav
(python3 look.py full > $T/look.txt 2>&1)& (python3 clash.py full > $T/clash.txt 2>&1)& (python3 tune_heard.py full > $T/heard.txt 2>&1)& (python3 ears.py $W@4.6 $W@19.4 $W@26.8 $W@41.5 $W@51.4 2>/dev/null > $T/ears.txt; python3 grit_check.py $W > $T/grit.txt 2>&1)& wait
cut -c1-420 $T/look.txt; grep -v Warn $T/heard.txt | tail -2; grep SCORE $T/ears.txt; tail -3 $T/grit.txt; head -${CL:-30} $T/clash.txt
