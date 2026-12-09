#!/bin/bash
# Renders every chunk (resumable), then joins them and adds the recitation.  bash build/render_all.sh
cd "$(dirname "$0")/.." && mkdir -p out
HF="node /root/.claude/skills/hyperframes/scripts/plugin-cli.mjs"
for d in comp/c[0-9][0-9]; do
  n=$(basename $d)
  [ -f out/$n.mp4 ] && { echo "SKIP $n"; continue; }
  echo "START $n $(date +%T)"
  (cd $d && $HF render --output ../../out/$n.part.mp4 --fps 30 --quality high >../../out/$n.log 2>&1) && mv out/$n.part.mp4 out/$n.mp4 && echo "DONE $n $(date +%T)" || { echo "FAILED $n"; tail -3 out/$n.log; exit 1; }
done
ls out/c[0-9][0-9].mp4 | sed "s|out/|file '|;s|$|'|" > out/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/list.txt -i audio/tawba.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart out/tawba_full.mp4 && echo "ALL DONE $(du -h out/tawba_full.mp4 | cut -f1)"
