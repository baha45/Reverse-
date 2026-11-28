"""Renders a scene's animation as a quick test sequence.  python3 render_seq.py <file.blend> <step> <percent> <samples> [fuzz 0/1] [max_frames]
Frames go to render/<name>/f####.png. `step` renders every Nth frame (2 = 15 fps, 3 = 10 fps)."""
import bpy, sys, os, time
blend, step, pct, smp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
fz = int(sys.argv[5]) if len(sys.argv) > 5 else 1; mx = int(sys.argv[6]) if len(sys.argv) > 6 else 0
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(blend)); s = bpy.context.scene; name = os.path.splitext(os.path.basename(blend))[0]
r = s.render; r.resolution_percentage = pct; s.cycles.samples = smp; s.cycles.device = "CPU"; r.use_persistent_data = False  # reusing data between frames stalls on fuzz when objects change scale (scene 3: 40+ min per frame)
try: s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.05; s.cycles.max_bounces = 4
except Exception: pass
if not fz:
    for o in bpy.data.objects:
        for m in o.modifiers:
            if m.type == "PARTICLE_SYSTEM": m.show_render = False
out = os.path.join(os.path.dirname(os.path.abspath(blend)), "render", name); os.makedirs(out, exist_ok=True)
frames = list(range(s.frame_start, s.frame_end + 1, step)); frames = frames[:mx] if mx else frames; t0 = time.time()
for i, f in enumerate(frames):
    p = os.path.join(out, f"f{f:04d}.png")
    if os.path.exists(p): continue
    s.frame_set(f); r.filepath = p; bpy.ops.render.render(write_still=True)
    if i % 10 == 0 or mx: print(f"{name} frame {f} ({i + 1}/{len(frames)}) {time.time() - t0:.0f}s", flush=True)
print("DONE", name, len(frames), f"{time.time() - t0:.0f}s", flush=True)
