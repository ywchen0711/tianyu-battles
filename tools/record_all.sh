#!/bin/sh
# Record and mix every film, three at a time: sh tools/record_all.sh [eps...]
cd "$(dirname "$0")/.."
EPS=${*:-"1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18"}
mkdir -p video/raw
run() { node tools/record.mjs "$1" 30 > "video/raw/ep$1.log" 2>&1 && PYTHONIOENCODING=utf-8 python tools/mix_audio.py "$1" >> "video/raw/ep$1.log" 2>&1; echo "ep$1 exit $?"; }
set -- $EPS
while [ $# -gt 0 ]; do
  run "$1" & [ $# -gt 1 ] && { run "$2" & }; [ $# -gt 2 ] && { run "$3" & }
  wait
  shift 3 2>/dev/null || set --
done
echo ALL DONE
