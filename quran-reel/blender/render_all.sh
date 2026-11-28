#!/bin/bash
# Renders every scene at every Nth frame (resumable: frames already on disk are skipped).  bash render_all.sh <step> [percent] [samples]
cd "$(dirname "$0")"; STEP=${1:-3}; PCT=${2:-50}; SMP=${3:-12}
for f in scene01_play scene02_adornment scene03_wealth_children scene04-06_plant_parable scene07_punishment scene08_forgiveness scene09_delusion scene10_race scene11_garden_width scene12_prepared scene13_bounty; do
  python3 render_seq.py $f.blend $STEP $PCT $SMP 1 2>&1 | grep -E "DONE|Error|Traceback"
done
