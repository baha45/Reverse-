#!/bin/bash
# Composites a 17.5 s style test (plant parable, starts at 31.5 s of the recitation) into the reel layout.
set -e; cd "$(dirname "$0")/.."; NAME=$1; T0=31.5; D=17.5
python3 - "$T0" "$D" > build/filter_clip.txt <<'PY'
import json,sys
T0,D=float(sys.argv[1]),float(sys.argv[2]); d=json.load(open("ae_package/lyrics.json"))
ph=[p for p in d["phrases"] if p["in"]>=T0-0.01 and p["in"]<T0+D]
f=[f"color=c=0x0b1f24:s=1080x1920:r=30:d={D}[bg]","[0:v]crop=480:480:0:290,scale=380:380,format=rgba[ch0]","[2:v]format=gray[mch]","[ch0][mch]alphamerge[ch]",
   "[1:v]scale=1000:760,format=rgba[pj0]","[3:v]format=gray[mpj]","[pj0][mpj]alphamerge[pj]",
   "[bg][pj]overlay=40:880[a]","[a][5:v]overlay=38:878[b]","[b][ch]overlay=350:280[c]","[c][4:v]overlay=348:278[v0]","[v0][6:v]overlay=0:708[v1]"]
for i,p in enumerate(ph):
    a,b=p["in"]-T0,min(p["out"]-T0,D)
    f.append(f"[{7+i}:v]format=rgba,fade=in:st={a}:d=0.45:alpha=1,fade=out:st={b-0.35}:d=0.35:alpha=1[t{i}]")
    f.append(f"[v{i+1}][t{i}]overlay=0:615:enable='between(t,{a},{b})'[v{i+2}]")
print(";".join(f)); open("build/clip_ids.txt","w").write(" ".join("L%02d"%p["id"] for p in ph))
PY
IN=""; for id in $(cat build/clip_ids.txt); do IN="$IN -loop 1 -t $D -r 30 -i build/lyric_png/$id.png"; done; N=$(wc -w < build/clip_ids.txt)
L="-loop 1 -t $D -r 30"
ffmpeg -v error -y -ss $T0 -t $D -i ae_package/footage/cheikh_source.mp4 -i style_tests/$NAME.mp4 $L -i build/m_ch.png $L -i build/m_pj.png $L -i build/b_ch.png $L -i build/b_pj.png $L -i build/lyric_png/label.png $IN \
  -ss $T0 -t $D -i ae_package/footage/recitation_enhanced_reverb.wav -filter_complex_script build/filter_clip.txt -map "[v$((N+1))]" -map $((7+N)):a \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -t $D -movflags +faststart style_tests/reel_$NAME.mp4
