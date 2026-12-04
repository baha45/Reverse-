"""python3 render_seq.py <file.blend> <step> [frames...]  -> render/f####.png (resumable; explicit frame list overrides step)"""
import bpy, sys, os, time
blend, step = sys.argv[1], int(sys.argv[2]); only = [int(x) for x in sys.argv[3:]]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend)); s = bpy.context.scene
out = os.path.join(os.path.dirname(os.path.abspath(blend)), "render"); os.makedirs(out, exist_ok=True); t0 = time.time()
for i, f in enumerate(only or range(s.frame_start, s.frame_end + 1, step)):
    p = os.path.join(out, f"f{f:04d}.png")
    if os.path.exists(p): continue
    s.frame_set(f); s.render.filepath = p; bpy.ops.render.render(write_still=True)
    if i % 25 == 0: print("frame", f, f"{time.time() - t0:.0f}s", flush=True)
print("DONE", f"{time.time() - t0:.0f}s", flush=True)
