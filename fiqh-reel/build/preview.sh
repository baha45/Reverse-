#!/bin/bash
# Reel preview: speaker square on top, captions, projection card.  bash build/preview.sh [out.mp4] [projection.mp4]
# Without a projection video it uses the Blender storyboard frames in blender/render/.
set -e; cd "$(dirname "$0")/.."; OUT=${1:-preview_storyboard.mp4}; PJ=$2; D=49.6
python3 - <<'PY'
import glob, os, json
from PIL import Image, ImageDraw
def mask(w,h,r,n):
    s=4; m=Image.new("L",(w*s,h*s),0); ImageDraw.Draw(m).rounded_rectangle([0,0,w*s-1,h*s-1],r*s,fill=255); m.resize((w,h),Image.LANCZOS).save(n)
def border(w,h,r,n,t=4):
    s=4; m=Image.new("RGBA",(w*s,h*s),(0,0,0,0)); ImageDraw.Draw(m).rounded_rectangle([t*s//2,t*s//2,w*s-1-t*s//2,h*s-1-t*s//2],r*s,outline=(255,255,255,255),width=t*s); m.resize((w,h),Image.LANCZOS).save(n)
mask(380,380,40,"build/m_ch.png"); mask(1000,760,44,"build/m_pj.png"); border(384,384,42,"build/b_ch.png"); border(1004,764,46,"build/b_pj.png")
fr=sorted(glob.glob("blender/render/f*.png")) or ["none"]; n=[int(os.path.basename(f)[1:5]) if f!="none" else 1 for f in fr]
with open("build/frames.txt","w") as o:
    for i,f in enumerate(fr):
        nxt=n[i+1] if i+1<len(n) else 1489
        o.write(f"file '{os.path.abspath(f)}'\nduration {(nxt-n[i])/30:.5f}\n")
    o.write(f"file '{os.path.abspath(fr[-1])}'\n")
d=json.load(open("captions.json"))["phrases"]
f=["color=c=0x14181c:s=1080x1920:r=30:d=49.6[bg]","[0:v]crop=560:560:80:40,scale=380:380,format=rgba[ch0]","[2:v]format=gray[mch]","[ch0][mch]alphamerge[ch]",
   "[1:v]fps=30,scale=1000:760,format=rgba[pj0]","[3:v]format=gray[mpj]","[pj0][mpj]alphamerge[pj]",
   "[bg][pj]overlay=40:880[a]","[a][5:v]overlay=38:878[b]","[b][ch]overlay=350:280[c]","[c][4:v]overlay=348:278[v0]"]
for i,(a,b,_) in enumerate(d):
    f.append(f"[v{i}][{6+i}:v]overlay=0:670:enable='between(t,{a},{b})'[v{i+1}]")
open("build/filter.txt","w").write(";".join(f)); open("build/n.txt","w").write(str(len(d)))
PY
N=$(cat build/n.txt); IN=""; for i in $(seq 1 $N); do IN="$IN -loop 1 -t $D -r 30 -i build/cap_png/C$(printf %02d $i).png"; done
if [ -n "$PJ" ]; then SRC="-i $PJ"; else SRC="-f concat -safe 0 -i build/frames.txt"; fi
ffmpeg -v error -y -i footage/source.mp4 $SRC -loop 1 -t $D -r 30 -i build/m_ch.png -loop 1 -t $D -r 30 -i build/m_pj.png \
  -loop 1 -t $D -r 30 -i build/b_ch.png -loop 1 -t $D -r 30 -i build/b_pj.png $IN -filter_complex_script build/filter.txt -map "[v$N]" -map 0:a \
  -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -t $D -movflags +faststart "$OUT"; echo done
