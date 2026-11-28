"""Scene 01 "play and amusement" (57:20, 0.9-13.1 s) as an editable Blender file, felt-and-clay look.
Run:  python3 build_scene01_play.py [--render FRAME]     (needs the bpy module, Blender 5.2)
Everything is built from this script, so a scene can be regenerated; edit the .blend by hand after that.
Collections: SET, CHARACTERS, PROPS, LIGHTS, CAMERA. Two children are built, one with a simple face and one without,
so the face treatment can be chosen."""
import bpy, math, sys, os
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS, T0, T1 = 30, 0.9, 13.1
FRAMES = int(round((T1 - T0) * FPS))

def lin(h):  # sRGB hex -> linear RGBA
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)

PAL = dict(backdrop="#1f5fae", disc="#d9668a", sweater="#d98f1f", sweater2="#7b4fa0", skin="#f0b59b", skin2="#c98a66",
           hair="#c8642a", hair2="#3a2a22", jeans="#3d6fb5", shoe="#e0a030", cloud="#f4f1ea", kite="#e4572e", kite2="#f4c158",
           stick="#8a6b3f", ball="#e4572e", cream="#f6e9c8", teal="#1f8f8a", dark="#1b1b1e", cheek="#e9837a")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "S01_play"; scene.render.fps = FPS; scene.frame_start = 1; scene.frame_end = FRAMES

def coll(name):
    c = bpy.data.collections.new(name); scene.collection.children.link(c); return c
C = {n: coll(n) for n in ("SET", "CHARACTERS", "PROPS", "LIGHTS", "CAMERA")}

def put(obj, c):
    for old in list(obj.users_collection): old.objects.unlink(obj)
    C[c].objects.link(obj); return obj

def setin(node, name, value):
    if name in node.inputs: node.inputs[name].default_value = value

def material(name, hexcol, kind="felt"):
    """felt: matte, sheen, fine fibre bump and slight colour mottling. clay: smoother, soft, thumb-print bump."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; col = lin(hexcol)
    tex = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 9 if kind == "felt" else 3; n1.inputs["Detail"].default_value = 6
    nt.links.new(tex.outputs["Object"], n1.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
    mix.inputs[6].default_value = col; mix.inputs[7].default_value = tuple(min(1, c * 1.5) for c in col[:3]) + (1,)
    nt.links.new(n1.outputs["Fac"], mix.inputs[0]); mix.blend_type = "MIX"
    ramp = nt.nodes.new("ShaderNodeMapRange"); ramp.inputs["To Min"].default_value = 0.0; ramp.inputs["To Max"].default_value = 0.35
    nt.links.new(n1.outputs["Fac"], ramp.inputs["Value"]); nt.links.new(ramp.outputs["Result"], mix.inputs[0])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 260 if kind == "felt" else 14; n2.inputs["Detail"].default_value = 8
    nt.links.new(tex.outputs["Object"], n2.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55 if kind == "felt" else 0.18; bump.inputs["Distance"].default_value = 0.02
    nt.links.new(n2.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    setin(b, "Roughness", 0.95 if kind == "felt" else 0.62)
    setin(b, "Sheen Weight", 1.0 if kind == "felt" else 0.15); setin(b, "Sheen Roughness", 0.6)
    if kind == "clay": setin(b, "Subsurface Weight", 0.25); setin(b, "Subsurface Scale", 0.05)
    return m

M = {k: material("FELT_" + k if k not in ("skin", "skin2", "shoe", "dark", "cheek", "stick") else "CLAY_" + k, v,
                 "clay" if k in ("skin", "skin2", "shoe", "dark", "cheek", "stick") else "felt") for k, v in PAL.items()}

def smooth(o, sub=2):
    for p in o.data.polygons: p.use_smooth = True
    if sub: md = o.modifiers.new("Subdivision", "SUBSURF"); md.levels = 1; md.render_levels = sub
    return o

def sphere(name, loc, scale, mat, c, sub=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=loc); o = bpy.context.object
    o.name = name; o.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3; o.data.materials.append(M[mat]); smooth(o, sub); return put(o, c)

def limb(name, a, b, r, mat, c):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=d.length, location=(a + b) / 2); o = bpy.context.object
    o.name = name; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.data.materials.append(M[mat])
    bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = r * 0.6; bv.segments = 4; smooth(o, 1); return put(o, c)

def fuzz(o, length=0.035, count=9000, frizz=0.02):
    """Short fibres standing off the surface: the felted, woolly edge."""
    try:
        md = o.modifiers.new("Fuzz", "PARTICLE_SYSTEM"); ps = o.particle_systems[-1].settings
        ps.type = "HAIR"; ps.count = count; ps.hair_length = length; ps.child_type = "INTERPOLATED"; ps.rendered_child_count = 4
        ps.child_percent = 2; ps.brownian_factor = frizz; ps.root_radius = 0.6; ps.tip_radius = 0.2; ps.radius_scale = 0.004
        ps.hair_step = 3; ps.render_step = 3
    except Exception as e: print("fuzz skipped on", o.name, e)

def parent(children, name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.empty_display_size = 0.3; e.location = loc; C["CHARACTERS"].objects.link(e)
    inv = Matrix.Translation(-Vector(loc))
    for ch in children: ch.parent = e; ch.matrix_parent_inverse = inv
    return e

def child(name, x, y, sweater, skin, hair, face, arm_up):
    """A small felt figure, about 1.25 units tall, standing at (x, y)."""
    P = []; z = 0
    P += [sphere(name + "_shoeL", (x - 0.11, y - 0.05, 0.06), (0.1, 0.16, 0.07), "shoe", "CHARACTERS"), sphere(name + "_shoeR", (x + 0.11, y - 0.05, 0.06), (0.1, 0.16, 0.07), "shoe", "CHARACTERS")]
    P += [limb(name + "_legL", (x - 0.1, y, 0.08), (x - 0.1, y, 0.5), 0.085, "jeans", "CHARACTERS"), limb(name + "_legR", (x + 0.1, y, 0.08), (x + 0.1, y, 0.5), 0.085, "jeans", "CHARACTERS")]
    body = sphere(name + "_sweater", (x, y, 0.66), (0.27, 0.22, 0.3), sweater, "CHARACTERS"); fuzz(body, 0.012, 22000, 0.01); P.append(body)
    sh = Vector((x, y, 0.82))
    if arm_up:
        P += [limb(name + "_armR", sh + Vector((0.22, 0, 0)), sh + Vector((0.42, -0.05, 0.36)), 0.07, sweater, "CHARACTERS"), sphere(name + "_handR", sh + Vector((0.45, -0.06, 0.42)), 0.075, skin, "CHARACTERS")]
    else:
        P += [limb(name + "_armR", sh + Vector((0.22, 0, 0)), sh + Vector((0.36, -0.12, -0.22)), 0.07, sweater, "CHARACTERS"), sphere(name + "_handR", sh + Vector((0.38, -0.14, -0.27)), 0.075, skin, "CHARACTERS")]
    P += [limb(name + "_armL", sh + Vector((-0.22, 0, 0)), sh + Vector((-0.38, -0.14, -0.16)), 0.07, sweater, "CHARACTERS"), sphere(name + "_handL", sh + Vector((-0.4, -0.16, -0.2)), 0.075, skin, "CHARACTERS")]
    P.append(limb(name + "_neck", (x, y, 0.9), (x, y, 1.0), 0.07, skin, "CHARACTERS"))
    hz = 1.2; head = sphere(name + "_head", (x, y, hz), (0.3, 0.28, 0.3), skin, "CHARACTERS", 2); P.append(head)
    P += [sphere(name + "_earL", (x - 0.3, y + 0.01, hz - 0.02), (0.05, 0.035, 0.07), skin, "CHARACTERS"), sphere(name + "_earR", (x + 0.3, y + 0.01, hz - 0.02), (0.05, 0.035, 0.07), skin, "CHARACTERS")]
    # woolly hair: a cap of overlapping curls over the top and back of the head
    k = 0
    for i in range(7):
        for j in range(9):
            th = math.radians(18 + i * 13); ph = math.radians(j * 40 + i * 17)
            v = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))
            if v.y < -0.45 and v.z < 0.72: continue  # keep the face clear
            p = Vector((x, y, hz)) + Vector((v.x * 0.3, v.y * 0.28, v.z * 0.3)) * 1.04
            curl = sphere(f"{name}_curl{k:02d}", p, 0.085 + 0.02 * ((i + j) % 3), hair, "CHARACTERS", 1); fuzz(curl, 0.012, 1400, 0.02); P.append(curl); k += 1
    if face:  # a deliberately simple face: two dots and cheeks, no mouth
        for sx in (-1, 1):
            P.append(sphere(f"{name}_eye{sx}", (x + sx * 0.11, y - 0.265, hz + 0.02), (0.028, 0.012, 0.036), "dark", "CHARACTERS"))
            P.append(sphere(f"{name}_cheek{sx}", (x + sx * 0.17, y - 0.235, hz - 0.07), (0.05, 0.012, 0.035), "cheek", "CHARACTERS"))
    return parent(P, name.upper(), (x, y, 0))

# ---------- SET: felt cyclorama, pink disc, wool clouds ----------
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); bd = bpy.context.object; bd.name = "Backdrop"
me = bd.data; me.clear_geometry()
prof = [(-9, 0), (3.2, 0)] + [(3.2 + 1.4 * math.sin(math.radians(a)), 1.4 - 1.4 * math.cos(math.radians(a))) for a in range(10, 91, 10)] + [(4.6, 9)]
verts, faces = [], []
for i, (py, pz) in enumerate(prof): verts += [(-9, py, pz), (9, py, pz)]
for i in range(len(prof) - 1): faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
me.from_pydata(verts, [], faces); me.update(); bd.data.materials.append(M["backdrop"]); smooth(bd, 2); put(bd, "SET")
bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=2.1, depth=0.06, location=(0, 0.2, 0.03)); disc = bpy.context.object; disc.name = "Ground_disc"
disc.data.materials.append(M["disc"]); bv = disc.modifiers.new("Bevel", "BEVEL"); bv.width = 0.03; bv.segments = 3; smooth(disc, 0); fuzz(disc, 0.014, 60000, 0.01); put(disc, "SET")
for n, (cx, cz, s) in enumerate([(-2.6, 2.7, 1.0), (2.9, 3.2, 0.8), (0.6, 3.9, 0.6)]):
    parts = [sphere(f"Cloud{n}_{i}", (cx + dx * s, 4.45, cz + dz * s), (r * s, 0.12, r * s * 0.8), "cloud", "SET") for i, (dx, dz, r) in enumerate([(-0.5, 0, 0.36), (0, 0.16, 0.5), (0.5, 0.02, 0.38), (0.95, -0.06, 0.26), (-0.95, -0.08, 0.24)])]
    e = bpy.data.objects.new(f"CLOUD_{n}", None); C["SET"].objects.link(e)
    for p in parts: p.parent = e
    e.keyframe_insert("location", frame=1); e.location.x += 0.5 if n % 2 else -0.5; e.keyframe_insert("location", frame=FRAMES)

# ---------- CHARACTERS ----------
kid_a = child("kid_a", -0.87, 0.1, "sweater", "skin", "hair", face=True, arm_up=True)
kid_b = child("kid_b", 1.0, 0.3, "sweater2", "skin2", "hair2", face=False, arm_up=False)
for kid, ph in ((kid_a, 0), (kid_b, 9)):
    for f in range(1, FRAMES + 1, 18):
        kid.rotation_euler = (0, math.radians(2.5 * math.sin((f + ph) / 18 * math.pi)), math.radians(4 * math.sin((f + ph) / 36 * math.pi))); kid.keyframe_insert("rotation_euler", frame=f)

# ---------- PROPS: kite, string, ball, pinwheel ----------
bpy.ops.mesh.primitive_plane_add(size=1); kite = bpy.context.object; kite.name = "Kite"; kite.data.clear_geometry()
kite.data.from_pydata([(0, 0, 0.62), (0.42, 0, 0), (0, 0, -0.74), (-0.42, 0, 0), (0, 0.03, 0)], [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]); kite.data.update()
kite.data.materials.append(M["kite"]); kite.data.materials.append(M["kite2"])
for i, p in enumerate(kite.data.polygons): p.material_index = i % 2
sol = kite.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = 0.04; put(kite, "PROPS"); fuzz(kite, 0.007, 9000, 0.005)
kite_ctl = bpy.data.objects.new("KITE_CTL", None); kite_ctl.scale = (0.75, 0.75, 0.75); C["PROPS"].objects.link(kite_ctl); kite.parent = kite_ctl
for i in range(4):
    bow = sphere(f"Kite_tail{i}", (0.05 * (-1) ** i, 0, -0.9 - i * 0.17), (0.07, 0.02, 0.035), "kite2" if i % 2 else "cream", "PROPS"); bow.parent = kite_ctl
rib = limb("Kite_tail_ribbon", (0, 0, -0.74), (0, 0, -1.5), 0.008, "cream", "PROPS"); rib.parent = kite_ctl
base = Vector((0.25, 0.6, 2.5))
for f in range(1, FRAMES + 1, 15):
    t = f / 15
    kite_ctl.location = base + Vector((0.28 * math.sin(t * 0.9), 0.1 * math.sin(t * 0.6), 0.22 * math.sin(t * 1.3)))
    kite_ctl.rotation_euler = (math.radians(-12), math.radians(8 * math.sin(t * 1.1)), math.radians(10 * math.sin(t * 0.8)))
    kite_ctl.keyframe_insert("location", frame=f); kite_ctl.keyframe_insert("rotation_euler", frame=f)
# string: a thin rod pinned at the hand that stretches to follow the kite (move KITE_CTL and it follows)
hand = Vector((-0.42, 0.04, 1.24))
tip = bpy.data.objects.new("KITE_STRING_END", None); tip.location = (0, 0, -0.74 * 0.75); tip.empty_display_size = 0.05; C["PROPS"].objects.link(tip); tip.parent = kite_ctl
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.006, depth=1, location=(0, 0, 0)); string = bpy.context.object; string.name = "Kite_string"
for v in string.data.vertices: v.co = Vector((v.co.x, v.co.z + 0.5, v.co.y))
string.location = hand; string.data.materials.append(M["cream"]); put(string, "PROPS")
st = string.constraints.new("STRETCH_TO"); st.target = tip; st.rest_length = 1.0; st.volume = "NO_VOLUME"
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.2, location=(0.15, -0.55, 0.2)); ball = bpy.context.object; ball.name = "Ball"
ball.data.materials.append(M["ball"]); ball.data.materials.append(M["cream"])
for p in ball.data.polygons: p.material_index = 1 if abs(p.center.z) < 0.066 else 0
smooth(ball, 1); put(ball, "PROPS"); fuzz(ball, 0.006, 9000, 0.005)
period = 24
for f in range(1, FRAMES + 2, period // 2):
    up = ((f - 1) // (period // 2)) % 2 == 1
    ball.location = (0.15, -0.55, 1.0 if up else 0.2); ball.keyframe_insert("location", frame=f)
    ball.rotation_euler = (0, math.radians((f - 1) * 6), 0); ball.keyframe_insert("rotation_euler", frame=f)
stick = limb("Pinwheel_stick", (-0.05, 1.1, 0.05), (-0.05, 1.1, 1.15), 0.022, "stick", "PROPS")
wheel = bpy.data.objects.new("PINWHEEL_CTL", None); wheel.location = (-0.05, 1.04, 1.15); C["PROPS"].objects.link(wheel)
for i, mname in enumerate(("kite", "kite2", "teal", "cream")):
    bpy.ops.mesh.primitive_plane_add(size=1); bl = bpy.context.object; bl.name = f"Pinwheel_blade{i}"; bl.data.clear_geometry()
    bl.data.from_pydata([(0, 0, 0), (0, 0, 0.36), (0.22, -0.04, 0.2)], [], [(0, 1, 2)]); bl.data.update(); bl.data.materials.append(M[mname])
    s2 = bl.modifiers.new("Solidify", "SOLIDIFY"); s2.thickness = 0.02; bl.rotation_euler = (0, math.radians(i * 90), 0); put(bl, "PROPS"); bl.parent = wheel
hub = sphere("Pinwheel_hub", (0, -0.03, 0), 0.04, "cream", "PROPS"); hub.parent = wheel
for f in (1, FRAMES):
    wheel.rotation_euler = (0, math.radians((f - 1) * 9), 0); wheel.keyframe_insert("rotation_euler", frame=f)

# ---------- LIGHTS: one large soft key, a cool fill, a rim; soft studio feel ----------
def area(name, loc, target, size, energy, hexcol):
    L = bpy.data.lights.new(name, "AREA"); L.size = size; L.energy = energy; L.color = lin(hexcol)[:3]
    o = bpy.data.objects.new(name, L); o.location = loc; C["LIGHTS"].objects.link(o)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
area("Key_soft", (-3.5, -4.5, 5.5), (0, 0, 1), 5, 520, "#fff1dc"); area("Fill_cool", (4.5, -4, 2.5), (0, 0, 1), 6, 120, "#cfe0ff"); area("Rim", (3.2, 1.6, 4.2), (0.3, 0, 1.0), 2.5, 170, "#ffe2b8")
world = bpy.data.worlds.new("World"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = lin("#8fa9c9"); world.node_tree.nodes["Background"].inputs[1].default_value = 0.22

# ---------- CAMERA: slow push in ----------
cam_d = bpy.data.cameras.new("Camera"); cam_d.lens = 55; cam_d.dof.use_dof = True; cam_d.dof.aperture_fstop = 4.0; cam_d.dof.focus_distance = 6.4
cam = bpy.data.objects.new("Camera", cam_d); C["CAMERA"].objects.link(cam); scene.camera = cam
aim = bpy.data.objects.new("CAMERA_AIM", None); aim.location = (0.1, 0, 1.45); C["CAMERA"].objects.link(aim)
tr = cam.constraints.new("TRACK_TO"); tr.target = aim; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
cam.location = (0.45, -6.7, 1.9); cam.keyframe_insert("location", frame=1); cam.location = (-0.1, -6.0, 1.75); cam.keyframe_insert("location", frame=FRAMES)

# ---------- render settings: the projection card is 1000x760 in the reel ----------
r = scene.render; r.resolution_x = 1440; r.resolution_y = 1094; r.engine = "CYCLES"; scene.cycles.device = "CPU"; scene.cycles.samples = 128
try: scene.cycles.use_denoising = True
except Exception: pass
try: scene.view_settings.view_transform = "Standard"
except Exception: pass
r.image_settings.file_format = "PNG"; r.filepath = "//render/scene01_"
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "scene01_play.blend"))
print("saved scene01_play.blend, frames", FRAMES)

if "--render" in sys.argv:
    f = int(sys.argv[sys.argv.index("--render") + 1]); scene.frame_set(f)
    r.resolution_percentage = 60; scene.cycles.samples = 72
    r.filepath = os.path.join(HERE, "check", f"scene01_f{f:03d}.png"); bpy.ops.render.render(write_still=True); print("rendered", r.filepath)
