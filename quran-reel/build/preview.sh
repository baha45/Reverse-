#!/bin/bash
# Composites the preview MP4: background, square reciter, lyric images, projection card.
set -e
cd "$(dirname "$0")/.."
python3 - <<'PY'
from PIL import Image, ImageDraw
def mask(w,h,r,name):
    s=4; m=Image.new("L",(w*s,h*s),0); ImageDraw.Draw(m).rounded_rectangle([0,0,w*s-1,h*s-1],r*s,fill=255); m.resize((w,h),Image.LANCZOS).save(name)
def border(w,h,r,name,t=4):
    s=4; m=Image.new("RGBA",(w*s,h*s),(0,0,0,0)); ImageDraw.Draw(m).rounded_rectangle([t*s//2,t*s//2,w*s-1-t*s//2,h*s-1-t*s//2],r*s,outline=(255,255,255,255),width=t*s); m.resize((w,h),Image.LANCZOS).save(name)
mask(380,380,40,"build/m_ch.png"); mask(1000,760,44,"build/m_pj.png"); border(384,384,42,"build/b_ch.png"); border(1004,764,46,"build/b_pj.png")
PY
python3 - <<'PY' > build/filter.txt
import json
d=json.load(open("ae_package/lyrics.json"))
f=["color=c=0x0b1f24:s=1080x1920:r=30:d=117.9[bg]",
   "[0:v]crop=480:480:0:290,scale=380:380,format=rgba[ch0]","[2:v]format=gray[mch]","[ch0][mch]alphamerge[ch]",
   "[1:v]scale=1000:760,format=rgba[pj0]","[3:v]format=gray[mpj]","[pj0][mpj]alphamerge[pj]",
   "[bg][pj]overlay=40:880[a]","[a][5:v]overlay=38:878[b]","[b][ch]overlay=350:280[c]","[c][4:v]overlay=348:278[v0]",
   "[6:v]format=rgba,fade=in:st=0.3:d=1:alpha=1[lab]","[v0][lab]overlay=0:708:enable='between(t,0.3,117.9)'[v1]"]
for i,p in enumerate(d["phrases"]):
    n=7+i; a,b=p["in"],p["out"]
    f.append(f"[{n}:v]format=rgba,fade=in:st={a}:d=0.45:alpha=1,fade=out:st={b-0.35}:d=0.35:alpha=1[t{i}]")
    f.append(f"[v{i+1}][t{i}]overlay=0:615:enable='between(t,{a},{b})'[v{i+2}]")
print(";".join(f)); 
PY
N=$(python3 -c "import json;print(len(json.load(open('ae_package/lyrics.json'))['phrases']))")
IN=""; for i in $(seq 1 $N); do IN="$IN -loop 1 -t 117.9 -r 30 -i build/lyric_png/L$(printf %02d $i).png"; done
ffmpeg -v error -y -i ae_package/footage/cheikh_source.mp4 -i ae_package/footage/tafsir_projection.mp4 \
  -loop 1 -t 117.9 -r 30 -i build/m_ch.png -loop 1 -t 117.9 -r 30 -i build/m_pj.png -loop 1 -t 117.9 -r 30 -i build/b_ch.png -loop 1 -t 117.9 -r 30 -i build/b_pj.png \
  -loop 1 -t 117.9 -r 30 -i build/lyric_png/label.png $IN \
  -filter_complex_script build/filter.txt -map "[v$((N+1))]" -map 0:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -t 117.9 -movflags +faststart preview_reel.mp4
echo done
