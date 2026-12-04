"""Low-poly variant test of the storyboard: faceted shapes, fewer samples.  python3 lowpoly_test.py <out.png> <frames...>"""
import bpy, sys, time
bpy.ops.wm.open_mainfile(filepath="storyboard_grey.blend"); s = bpy.context.scene
for o in bpy.data.objects:
    if o.type != "MESH": continue
    for p in o.data.polygons: p.use_smooth = False
    if any(k in o.name for k in ("_head", "_scarf", "heart_", "Ball", "_leg", "_arm", "_torso", "_dress", "_cap", "spot_")):
        d = o.modifiers.new("Decimate", "DECIMATE"); d.ratio = 0.12 if ("_head" in o.name or "Ball" in o.name or "_scarf" in o.name or "heart_" in o.name) else 0.3
s.cycles.samples = 4; s.cycles.max_bounces = 2
for f in sys.argv[2:]:
    t = time.time(); s.frame_set(int(f)); s.render.filepath = sys.argv[1].replace(".png", f"_{f}.png"); bpy.ops.render.render(write_still=True); print("TIME", f, round(time.time() - t, 2))
