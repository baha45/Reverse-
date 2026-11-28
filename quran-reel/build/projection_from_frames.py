"""Assembles the Blender test frames into the projection video (each rendered frame is held until the next one).
python3 build/projection_from_frames.py  ->  ae_package/footage/tafsir_projection.mp4"""
import os, glob, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = os.path.join(ROOT, "blender", "render")
ORDER = ["scene01_play", "scene02_adornment", "scene03_wealth_children", "scene04-06_plant_parable", "scene07_punishment", "scene08_forgiveness", "scene09_delusion", "scene10_race", "scene11_garden_width", "scene12_prepared", "scene13_bounty"]
ENDS = [396, 276, 273, 534, 210, 267, 420, 312, 372, 234, 243]  # frames per scene at 30 fps
lines, total, shown = [], 0, 0
for name, end in zip(ORDER, ENDS):
    fr = sorted(glob.glob(os.path.join(R, name, "f*.png"))); nums = [int(os.path.basename(p)[1:5]) for p in fr]; shown += len(fr)
    for i, (p, n) in enumerate(zip(fr, nums)):
        nxt = nums[i + 1] if i + 1 < len(nums) else end + 1; start = 1 if i == 0 else n
        lines += [f"file '{p}'", f"duration {(nxt - start) / 30:.5f}"]; total += nxt - start
lines.append(lines[-2]); lst = os.path.join(ROOT, "build", "frames.txt"); open(lst, "w").write("\n".join(lines) + "\n")
out = os.path.join(ROOT, "ae_package", "footage", "tafsir_projection.mp4")
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf", "scale=1440:1094:flags=lanczos,fps=30", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-t", f"{total / 30:.3f}", out])
print("frames used", shown, "duration", total / 30)
