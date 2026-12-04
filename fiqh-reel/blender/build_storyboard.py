"""Low-poly grey 3D storyboard for the prayer-rows reel (Blender 5.2, bpy).  python3 build_storyboard.py  -> storyboard_grey.blend
One continuous scene, 49.6 s at 30 fps. Qibla is +Y; the imam's right is +X (screen right, seen from behind).
Collections: SET / FIGURES / MARKS. Every figure has a root empty named in UPPERCASE: move that."""
import bpy, math, os
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30; DUR = 49.6
F = lambda t: int(round(t * FPS)) + 1

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.name = "STORYBOARD"; S.render.fps = FPS; S.frame_start = 1; S.frame_end = F(DUR) - 1
COL = {}
for n in ("SET", "FIGURES", "MARKS"):
    COL[n] = bpy.data.collections.new(n); S.collection.children.link(COL[n])

def mat(name, v, rough=0.9):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (v, v, v, 1); b.inputs["Roughness"].default_value = rough; return m
M = dict(floor=mat("floor", 0.62), carpet=mat("carpet", 0.42), wall=mat("wall", 0.5), fig=mat("figure", 0.6), imam=mat("imam", 0.09),
         woman=mat("woman", 0.3), child=mat("child", 0.6), mark=mat("mark", 0.03), ring=mat("ring", 0.9), ball=mat("ball", 0.2))

def put(o, c, parent=None, m=None, smooth=False):  # low poly: flat faces by default
    for old in list(o.users_collection): old.objects.unlink(o)
    COL[c].objects.link(o)
    if parent: o.parent = parent
    if m: o.data.materials.append(M[m])
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o
def empty(name, loc, c, parent=None):
    e = bpy.data.objects.new(name, None); e.empty_display_size = 0.2; e.location = loc; COL[c].objects.link(e); e.parent = parent; return e
def cyl(name, loc, r, h, c, parent=None, m="fig", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=r, depth=h, location=loc, rotation=rot); o = bpy.context.object; o.name = name; return put(o, c, parent, m)
def sph(name, loc, r, c, parent=None, m="fig", sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=loc); o = bpy.context.object; o.name = name; o.scale = sc; return put(o, c, parent, m)
def box(name, loc, size, c, parent=None, m="mark", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size; return put(o, c, parent, m, False)
def key(o, prop, t, value=None):
    if value is not None: setattr(o, prop, value)
    o.keyframe_insert(prop, frame=F(t))

# ---------- set
box("Floor", (0, 0, -0.05), (40, 40, 0.1), "SET", m="floor"); box("Carpet", (0, 0.1, 0.005), (5.2, 6.2, 0.02), "SET", m="carpet")
box("Qibla_wall", (0, 3.6, 1.2), (5.2, 0.2, 2.4), "SET", m="wall"); box("Mihrab", (0, 3.48, 0.8), (1.1, 0.1, 1.6), "SET", m="carpet")
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.55, depth=0.13, location=(0, 3.47, 1.6), rotation=(math.radians(90), 0, 0)); put(bpy.context.object, "SET", None, "carpet").name = "Mihrab_arch"

# ---------- figures
FIG = {}
def figure(name, x, y, kind="man", scale=1.0):
    m = dict(man="fig", imam="imam", woman="woman", child="child")[kind]
    root = empty(name.upper(), (x, y, 0), "FIGURES"); root.scale = (scale,) * 3
    if kind == "woman":
        bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=0.3, radius2=0.1, depth=0.6, location=(0, 0, 0.3)); put(bpy.context.object, "FIGURES", root, m).name = name + "_dress"
    else:
        for sx in (-1, 1): cyl(f"{name}_leg{sx}", (sx * 0.09, 0, 0.275), 0.04, 0.55, "FIGURES", root, m)
    up = empty(name + "_upper", (0, 0, 0.55), "FIGURES", root)
    cyl(name + "_torso", (0, 0, 0.25), 0.055 if kind != "woman" else 0.08, 0.5, "FIGURES", up, m)
    sph(name + "_head", (0, 0, 0.7), 0.17, "FIGURES", up, m)
    if kind == "woman": sph(name + "_scarf", (0, -0.03, 0.66), 0.2, "FIGURES", up, m, (1, 1, 1.15))
    if kind == "imam": cyl(name + "_cap", (0, 0, 0.87), 0.14, 0.09, "FIGURES", up, m)
    arms = []
    for sx in (-1, 1):
        p = empty(f"{name}_shoulder{sx}", (sx * 0.15, 0, 0.44), "FIGURES", up); p.rotation_euler = (0, sx * -0.25, 0)
        cyl(f"{name}_arm{sx}", (0, 0, -0.2), 0.035, 0.4, "FIGURES", p, m); arms.append(p)
    FIG[name] = dict(root=root, up=up, arms=arms, pos=(x, y), s=scale); key(root, "scale", 0, (0.001,) * 3); return FIG[name]
def show(n, t, d=0.3):
    f = FIG[n]; s = f["s"]; key(f["root"], "scale", t, (0.001,) * 3); key(f["root"], "scale", t + d * 0.7, (s * 1.12,) * 3); key(f["root"], "scale", t + d, (s,) * 3)
def hide(n, t, d=0.3):
    f = FIG[n]; key(f["root"], "scale", t, (f["s"],) * 3); key(f["root"], "scale", t + d, (0.001,) * 3)
def walk(n, t0, t1, x, y, hop=0.05):
    f = FIG[n]; r = f["root"]; x0, y0 = f["pos"]; key(r, "location", t0, (x0, y0, 0)); steps = max(1, int((t1 - t0) / 0.25))
    for i in range(1, steps + 1):
        u = i / steps; key(r, "location", t0 + (t1 - t0) * (u - 0.5 / steps), (x0 + (x - x0) * (u - 0.5 / steps), y0 + (y - y0) * (u - 0.5 / steps), hop))
        key(r, "location", t0 + (t1 - t0) * u, (x0 + (x - x0) * u, y0 + (y - y0) * u, 0))
    f["pos"] = (x, y)
def hops(n, t0, t1, h=0.25, per=0.4):
    f = FIG[n]; r = f["root"]; x, y = f["pos"]; t = t0
    while t < t1: key(r, "location", t, (x, y, 0)); key(r, "location", t + per / 2, (x, y, h)); t += per
    key(r, "location", t, (x, y, 0))
def bow(n, t0, t1, ang=-1.25, d=0.5):
    u = FIG[n]["up"]; key(u, "rotation_euler", t0, (0, 0, 0)); key(u, "rotation_euler", t0 + d, (ang, 0, 0)); key(u, "rotation_euler", t1 - d, (ang, 0, 0)); key(u, "rotation_euler", t1, (0, 0, 0))
def takbir(n, t0, t1, d=0.35):
    for sx, a in zip((-1, 1), FIG[n]["arms"]):
        rest = (0, sx * -0.25, 0); upv = (2.5, sx * -0.25, 0)
        key(a, "rotation_euler", t0, rest); key(a, "rotation_euler", t0 + d, upv); key(a, "rotation_euler", t1 - d, upv); key(a, "rotation_euler", t1, rest)

def mark_pop(o, t_in, t_out, d=0.25):
    s = tuple(o.scale); key(o, "scale", 0, (0.001,) * 3); key(o, "scale", t_in, (0.001,) * 3); key(o, "scale", t_in + d, s)
    if t_out: key(o, "scale", t_out, s); key(o, "scale", t_out + d, (0.001,) * 3)
def ring(name, x, y, t_in, t_out):
    bpy.ops.mesh.primitive_torus_add(major_segments=10, minor_segments=4, major_radius=0.3, minor_radius=0.035, location=(x, y, 0.04)); o = put(bpy.context.object, "MARKS", None, "ring"); o.name = name; mark_pop(o, t_in, t_out); return o
def row_line(name, y, t_in, t_out, w=2.2):
    o = box(name, (0, y - 0.28, 0.03), (w, 0.07, 0.03), "MARKS", m="ring"); mark_pop(o, t_in, t_out); return o

IMAM_Y, RIGHT, ROW1, ROW2 = 1.3, (0.75, 1.0), 0.0, -1.3
figure("imam", 0, IMAM_Y, "imam"); show("imam", 0.05)

# 0-6.5  one person with you: where? -> on your right, a little behind
figure("man_a", -1.6, -1.6); show("man_a", 0.3); walk("man_a", 0.8, 1.9, -0.2, -0.6)
ring("spot_left", -0.75, IMAM_Y, 2.0, 2.6); ring("spot_behind", 0, 0.1, 2.0, 2.6); ring("spot_right", 0.75, IMAM_Y, 2.0, 6.4)
walk("man_a", 2.6, 3.8, 0.75, IMAM_Y); walk("man_a", 4.4, 5.6, *RIGHT); hide("man_a", 6.5)
# 7-11.5  two men behind you make a row; men's row, then women's row
figure("man_b", -1.6, -2.3); figure("man_c", 1.6, -2.3); show("man_b", 7.0); show("man_c", 7.1)
walk("man_b", 7.5, 8.8, -0.45, ROW1); walk("man_c", 7.6, 8.9, 0.45, ROW1); row_line("row_men", ROW1, 8.7, 11.5)
figure("woman_1", -0.45, ROW2, "woman"); figure("woman_2", 0.45, ROW2, "woman"); show("woman_1", 10.2); show("woman_2", 10.4); row_line("row_women", ROW2, 10.7, 11.5)
for n in ("man_b", "man_c", "woman_1", "woman_2"): hide(n, 11.5)
# 11.5-20.5  imam + one man + one woman: man on his right, woman behind (even if she is his wife)
figure("man_d", -1.3, -1.8); figure("wife", 1.3, -1.8, "woman"); show("man_d", 14.4); show("wife", 15.4)
walk("man_d", 16.5, 17.5, *RIGHT); walk("wife", 17.5, 18.5, 0, -0.3)
heart = empty("HEART", (0, 0.5, 2.05), "MARKS")
for sx in (-1, 1): sph(f"heart_{sx}", (sx * 0.085, 0, 0.06), 0.11, "MARKS", heart, "mark")
bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.185, radius2=0, depth=0.26, location=(0, 0, -0.1), rotation=(math.pi, 0, 0)); put(bpy.context.object, "MARKS", heart, "mark").name = "heart_tip"
mark_pop(heart, 18.7, 20.2); hide("man_d", 20.5); hide("wife", 20.5)
# 20.5-30  an adult and a boy behind you: both stand behind you if the boy understands
figure("adult", -1.3, -1.8); figure("boy", 1.3, -1.8, "child", 0.6); show("adult", 22.0); show("boy", 23.0)
walk("adult", 24.0, 25.0, -0.45, ROW1); walk("boy", 24.1, 25.1, 0.45, ROW1); line = row_line("row_adult_boy", ROW1, 24.9, 39.5)
takbir("imam", 26.0, 27.2); takbir("adult", 26.1, 27.3); takbir("boy", 26.3, 27.5); bow("imam", 28.0, 30.0); bow("adult", 28.1, 30.1); bow("boy", 28.3, 30.2)
# 30.5-39  but he may not be discerning yet: plays; at the takbir he climbs over this one and that one -> that one, no
hops("boy", 30.7, 33.5, 0.22, 0.45)
ball = sph("Ball", (1.1, -0.5, 0.12), 0.12, "MARKS", m="ball"); mark_pop(ball, 32.0, None)
key(ball, "location", 32.3, (1.1, -0.5, 0.12)); key(ball, "location", 33.4, (1.7, -1.4, 0.12))
takbir("imam", 34.0, 35.4); takbir("adult", 34.1, 35.5)
r = FIG["boy"]["root"]
for t, p in ((35.6, (0.45, 0, 0)), (36.1, (-0.2, -0.1, 0.55)), (36.5, (-0.75, 0.15, 0)), (37.0, (-0.2, 0.9, 0)), (37.5, (0.25, 1.2, 0.6)), (37.9, (0.6, 0.7, 0)), (38.4, (0.45, 0.1, 0.3)), (38.8, (0.45, 0, 0))): key(r, "location", t, p)
xm = empty("NO_MARK", (0.45, -0.15, 1.15), "MARKS")  # above the boy
for a in (0.785, -0.785): box(f"no_{a:.0f}{'a' if a > 0 else 'b'}", (0, 0, 0), (0.75, 0.07, 0.11), "MARKS", xm, "mark", (0, a, 0))
mark_pop(xm, 39.0, 40.6)
# 40-49.6  don't make a row with him: stand beside the imam; the boy can come as a third and play as he likes
walk("adult", 40.1, 41.5, *RIGHT); walk("boy", 42.6, 44.2, -0.7, 0.7, 0.12)
takbir("imam", 44.6, 45.8); takbir("adult", 44.7, 45.9); bow("imam", 46.6, 49.4); bow("adult", 46.7, 49.5)
walk("boy", 46.4, 47.6, 1.3, -1.1, 0.15); hops("boy", 47.7, 49.5, 0.25, 0.4)
key(ball, "location", 47.6, (1.7, -1.4, 0.12)); key(ball, "location", 48.2, (2.0, -0.6, 0.45)); key(ball, "location", 48.8, (1.5, -0.2, 0.12)); key(ball, "location", 49.5, (0.9, -0.9, 0.12))

# ---------- light, camera, output
sun = bpy.data.lights.new("Sun", "SUN"); sun.energy = 2.2; sun.angle = 0.25; so = bpy.data.objects.new("Sun", sun); so.rotation_euler = (math.radians(50), 0, math.radians(-35)); COL["SET"].objects.link(so)
w = bpy.data.worlds.new("World"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.8, 0.8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.7
cd = bpy.data.cameras.new("Camera"); cd.lens = 42; cam = bpy.data.objects.new("Camera", cd); COL["SET"].objects.link(cam); S.camera = cam
aim = empty("CAMERA_AIM", (0, 0.35, 0.5), "SET"); tr = cam.constraints.new("TRACK_TO"); tr.target = aim; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
cam.location = (0, -4.9, 6.2); cam.keyframe_insert("location", frame=1); cam.location = (0.4, -4.6, 5.9); cam.keyframe_insert("location", frame=S.frame_end)
R = S.render; R.resolution_x, R.resolution_y, R.resolution_percentage = 1440, 1094, 50; R.engine = "CYCLES"; S.cycles.device = "CPU"; S.cycles.samples = 4; S.cycles.max_bounces = 2
try: S.cycles.use_denoising = True; S.view_settings.view_transform = "Standard"
except Exception: pass
R.image_settings.file_format = "PNG"; R.filepath = "//render/f_"
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "storyboard_grey.blend")); print("saved", S.frame_end, "frames")
