"""Shared kit for the felt-and-clay scenes (Blender 5.2, bpy). Each scene is built by build_scenes.py from these parts.
Naming: collections SET / CHARACTERS / PROPS / LIGHTS / CAMERA; controls you are meant to grab are UPPERCASE empties."""
import bpy, math, os
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
PAL = dict(blue="#1f5fae", sky="#6fb0d8", pink="#d9668a", coral="#c9504f", mustard="#d98f1f", purple="#7b4fa0", violet="#5a479a",
           green="#2f7d6b", teal="#2f8f86", grass="#5fa85a", leaf="#4f9a4a", leafd="#2f7a45", yellow="#e3b93a", sand="#edd2a0", ochre="#e3a233",
           cream="#f1e3c0", white="#f4f1ea", grey="#8f9aa3", brown="#8a5f3c", bark="#7a5236", maroon="#3b0d10", rock="#4a1a1c",
           red="#e4572e", orange="#f08a3c", gold="#e9b44c", jeans="#3d6fb5", navy="#2b3f73", shoe="#e0a030", water="#5fb4d6",
           skin="#f0b59b", skin2="#c98a66", skin3="#8d5a3b", hair="#c8642a", hair2="#3a2a22", hair3="#1f1a18", hair4="#9a9a9a",
           dark="#1b1b1e", cheek="#e9837a", gem="#49c2b4")
CLAY = {"skin", "skin2", "skin3", "shoe", "dark", "cheek", "bark", "gold", "gem", "water"}
C, M = {}, {}

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)

def new_scene(name, seconds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.name = name; s.render.fps = FPS; s.frame_start = 1; s.frame_end = max(2, int(round(seconds * FPS)))
    try: bpy.context.preferences.edit.keyframe_new_interpolation_type = "BEZIER"
    except Exception: pass
    C.clear(); M.clear()
    for n in ("SET", "CHARACTERS", "PROPS", "LIGHTS", "CAMERA"):
        c = bpy.data.collections.new(n); s.collection.children.link(c); C[n] = c
    return s

def put(o, c):
    for old in list(o.users_collection): old.objects.unlink(o)
    C[c].objects.link(o); return o

def setin(node, name, value):
    if name in node.inputs: node.inputs[name].default_value = value

def mat(key, hexcol=None, kind=None, name=None):
    """Felt (matte, sheen, fibre bump) or clay (smoother, soft). Cached by key; pass name= for a private copy you can animate."""
    k = name or key
    if k in M: return M[k]
    hexcol = hexcol or PAL[key]; kind = kind or ("clay" if key in CLAY else "felt")
    m = bpy.data.materials.new(("CLAY_" if kind == "clay" else "FELT_") + k); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; col = lin(hexcol)
    tex = nt.nodes.new("ShaderNodeTexCoord")
    n1 = nt.nodes.new("ShaderNodeTexNoise"); n1.inputs["Scale"].default_value = 9 if kind == "felt" else 3; n1.inputs["Detail"].default_value = 6
    nt.links.new(tex.outputs["Object"], n1.inputs["Vector"])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Max"].default_value = 0.35; nt.links.new(n1.outputs["Fac"], mr.inputs["Value"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.name = "ColorMix"; mix.data_type = "RGBA"
    mix.inputs[6].default_value = col; mix.inputs[7].default_value = tuple(min(1, c * 1.5) for c in col[:3]) + (1,)
    nt.links.new(mr.outputs["Result"], mix.inputs[0]); nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    n2 = nt.nodes.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value = 260 if kind == "felt" else 14; n2.inputs["Detail"].default_value = 8
    nt.links.new(tex.outputs["Object"], n2.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55 if kind == "felt" else 0.18; bump.inputs["Distance"].default_value = 0.02
    nt.links.new(n2.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    setin(b, "Roughness", 0.95 if kind == "felt" else 0.6); setin(b, "Sheen Weight", 1.0 if kind == "felt" else 0.15); setin(b, "Sheen Roughness", 0.6)
    if kind == "clay": setin(b, "Subsurface Weight", 0.2); setin(b, "Subsurface Scale", 0.05)
    if key in ("gold", "gem"): setin(b, "Metallic", 0.55 if key == "gold" else 0.2); setin(b, "Roughness", 0.35)
    M[k] = m; return m

def color_key(material, hexcol, frame):
    """Keyframe a material's colour (used for the plants turning yellow then brown)."""
    mix = material.node_tree.nodes["ColorMix"]; col = lin(hexcol)
    mix.inputs[6].default_value = col; mix.inputs[7].default_value = tuple(min(1, c * 1.5) for c in col[:3]) + (1,)
    mix.inputs[6].keyframe_insert("default_value", frame=frame); mix.inputs[7].keyframe_insert("default_value", frame=frame)

def glow(name, hexcol, strength):
    if name in M: return M[name]
    m = bpy.data.materials.new("GLOW_" + name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    setin(b, "Base Color", lin(hexcol)); setin(b, "Emission Color", lin(hexcol)); setin(b, "Emission Strength", strength); M[name] = m; return m

def smooth(o, sub=1):
    for p in o.data.polygons: p.use_smooth = True
    if sub: md = o.modifiers.new("Subdivision", "SUBSURF"); md.levels = 1; md.render_levels = sub
    return o

def sphere(name, loc, scale, m, c="PROPS", sub=1, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc); o = bpy.context.object; o.name = name
    o.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3; o.data.materials.append(m if not isinstance(m, str) else mat(m)); smooth(o, sub); return put(o, c)

def limb(name, a, b, r, m, c="PROPS"):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.data.materials.append(m if not isinstance(m, str) else mat(m))
    bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = r * 0.6; bv.segments = 3; smooth(o, 0); return put(o, c)

def box(name, loc, size, m, c="PROPS", bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size
    o.data.materials.append(m if not isinstance(m, str) else mat(m))
    if bevel: bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = bevel; bv.segments = 3
    smooth(o, 0); return put(o, c)

def cone(name, loc, r, h, m, c="PROPS", verts=24):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, depth=h, location=loc); o = bpy.context.object; o.name = name
    o.data.materials.append(m if not isinstance(m, str) else mat(m)); smooth(o, 0); return put(o, c)

def poly(name, verts, faces, m, c="PROPS", thick=0.04):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update(); o = bpy.data.objects.new(name, me); C[c].objects.link(o)
    o.data.materials.append(m if not isinstance(m, str) else mat(m))
    if thick: sd = o.modifiers.new("Solidify", "SOLIDIFY"); sd.thickness = thick
    return o

def fuzz(o, length=0.012, count=9000, frizz=0.01):
    try:
        o.modifiers.new("Fuzz", "PARTICLE_SYSTEM"); ps = o.particle_systems[-1].settings
        ps.type = "HAIR"; ps.count = count; ps.hair_length = length; ps.child_type = "INTERPOLATED"; ps.rendered_child_count = 4; ps.child_percent = 2
        ps.brownian_factor = frizz; ps.root_radius = 0.6; ps.tip_radius = 0.2; ps.radius_scale = 0.004; ps.hair_step = 3; ps.render_step = 3
    except Exception as e: print("fuzz skipped on", o.name, e)
    return o

def empty(name, loc=(0, 0, 0), c="PROPS", size=0.25):
    e = bpy.data.objects.new(name, None); e.empty_display_size = size; e.location = loc; C[c].objects.link(e); return e

def group(name, children, loc=(0, 0, 0), c="PROPS"):
    """Parent parts (built in world space) under a control empty placed at loc, keeping them where they are."""
    e = empty(name, loc, c); inv = Matrix.Translation(-Vector(loc))
    for ch in children: ch.parent = e; ch.matrix_parent_inverse = inv
    return e

def key(o, prop, frame, value=None):
    if value is not None: setattr(o, prop, value)
    o.keyframe_insert(prop, frame=frame)

def pop(o, frame, dur=12, to=None):
    """Appear with a small overshoot, ending at the object's own scale (or `to` times 1)."""
    tgt = Vector(o.scale) if to is None else Vector((to, to, to))
    if frame > 1: key(o, "scale", 1, (0.001,) * 3)
    for f, v in ((frame, 0.001), (frame + dur * 0.7, 1.15), (frame + dur, 1.0)): key(o, "scale", int(f), tuple(tgt * v) if v > 0.01 else (0.001,) * 3)

def sway(o, frames, amp=3.0, period=40, phase=0, axis=1):
    for f in range(1, frames + 1, period // 4):
        r = list(o.rotation_euler); r[axis] = math.radians(amp * math.sin((f + phase) / period * 2 * math.pi)); o.rotation_euler = r; o.keyframe_insert("rotation_euler", frame=f)

def person(name, x, y, scale=1.0, top="mustard", skin="skin", hair="hair", bottom="jeans", pose="down", facing=0, face=True, long_top=False):
    """A felt figure with a deliberately simple face (two dots and cheeks, no mouth). Built 1.5 units tall at scale 1.
    pose: down | up_r | up_both | reach | hips.  facing: degrees about Z, 0 looks at the camera, 180 shows the back."""
    P = []; n = name
    P += [sphere(n + "_shoeL", (-0.11, -0.05, 0.06), (0.1, 0.16, 0.07), "shoe", "CHARACTERS"), sphere(n + "_shoeR", (0.11, -0.05, 0.06), (0.1, 0.16, 0.07), "shoe", "CHARACTERS")]
    legL = limb(n + "_legL", (-0.1, 0, 0.08), (-0.1, 0, 0.5), 0.085, bottom, "CHARACTERS"); legR = limb(n + "_legR", (0.1, 0, 0.08), (0.1, 0, 0.5), 0.085, bottom, "CHARACTERS"); P += [legL, legR]
    body = sphere(n + "_top", (0, 0, 0.6 if long_top else 0.66), (0.27, 0.22, 0.4 if long_top else 0.3), top, "CHARACTERS"); fuzz(body, 0.012, 16000); P.append(body)
    sh = Vector((0, 0, 0.82)); arms = []
    ends = {"down": ((0.36, -0.1, -0.24), (-0.36, -0.1, -0.24)), "up_r": ((0.2, -0.05, 0.36), (-0.36, -0.1, -0.24)), "up_both": ((0.24, -0.06, 0.34), (-0.24, -0.06, 0.34)),
            "reach": ((0.16, -0.36, 0.06), (-0.16, -0.36, 0.06)), "hips": ((0.3, -0.04, -0.2), (-0.3, -0.04, -0.2))}[pose]
    for side, e in zip((1, -1), ends):
        a = sh + Vector((0.22 * side, 0, 0)); b = sh + Vector(e) + Vector((0.02 * side, 0, 0))
        arm = limb(f"{n}_arm{'R' if side > 0 else 'L'}", a, b, 0.07, top, "CHARACTERS"); hand = sphere(f"{n}_hand{'R' if side > 0 else 'L'}", b + (b - a).normalized() * 0.05, 0.075, skin, "CHARACTERS"); P += [arm, hand]; arms.append(hand)
    P.append(limb(n + "_neck", (0, 0, 0.9), (0, 0, 1.0), 0.07, skin, "CHARACTERS"))
    hz = 1.2; P.append(sphere(n + "_head", (0, 0, hz), (0.3, 0.28, 0.3), skin, "CHARACTERS", 2, 32))
    P += [sphere(n + "_earL", (-0.3, 0.01, hz - 0.02), (0.05, 0.035, 0.07), skin, "CHARACTERS"), sphere(n + "_earR", (0.3, 0.01, hz - 0.02), (0.05, 0.035, 0.07), skin, "CHARACTERS")]
    k = 0
    for i in range(7):
        for j in range(9):
            th = math.radians(18 + i * 13); ph = math.radians(j * 40 + i * 17); v = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))
            if v.y < -0.45 and v.z < 0.72: continue
            curl = sphere(f"{n}_curl{k:02d}", Vector((0, 0, hz)) + Vector((v.x * 0.3, v.y * 0.28, v.z * 0.3)) * 1.04, 0.085 + 0.02 * ((i + j) % 3), hair, "CHARACTERS", 1, 12); fuzz(curl, 0.012, 700, 0.02); P.append(curl); k += 1
    if face:
        for sx in (-1, 1):
            P.append(sphere(f"{n}_eye{sx}", (sx * 0.11, -0.265, hz + 0.02), (0.028, 0.012, 0.036), "dark", "CHARACTERS", 0, 12))
            P.append(sphere(f"{n}_cheek{sx}", (sx * 0.17, -0.235, hz - 0.07), (0.05, 0.012, 0.035), "cheek", "CHARACTERS", 0, 12))
    root = group(name.upper(), P, (0, 0, 0), "CHARACTERS"); root.location = (x, y, 0); root.rotation_euler = (0, 0, math.radians(facing)); root.scale = (scale,) * 3
    return {"root": root, "legs": (legL, legR), "hands": arms, "scale": scale}

def backdrop(color, floor=None):
    """Felt cyclorama: floor sweeping up into a back wall."""
    prof = [(-12, 0), (3.6, 0)] + [(3.6 + 1.6 * math.sin(math.radians(a)), 1.6 - 1.6 * math.cos(math.radians(a))) for a in range(10, 91, 10)] + [(5.2, 12)]
    v, f = [], []
    for py, pz in prof: v += [(-14, py, pz), (14, py, pz)]
    for i in range(len(prof) - 1): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    o = poly("Backdrop", v, f, mat(color) if color in PAL else mat("bd", color, "felt", "backdrop"), "SET", 0); smooth(o, 2); return o

def disc(color, radius=2.2, loc=(0, 0.2, 0.03), name="Ground_disc", fz=True):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=0.06, location=loc); o = bpy.context.object; o.name = name
    o.data.materials.append(mat(color)); bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = 0.03; bv.segments = 3; smooth(o, 0)
    if fz: fuzz(o, 0.014, int(4200 * radius * radius), 0.01)
    return put(o, "SET")

def cloud(n, cx, cz, s=1.0, y=5.0, color="white", frames=0, drift=0.5):
    parts = [sphere(f"Cloud{n}_{i}", (cx + dx * s, y, cz + dz * s), (r * s, 0.12, r * s * 0.8), color, "SET") for i, (dx, dz, r) in enumerate([(-0.5, 0, 0.36), (0, 0.16, 0.5), (0.5, 0.02, 0.38), (0.95, -0.06, 0.26), (-0.95, -0.08, 0.24)])]
    e = group(f"CLOUD_{n}", parts, (cx, y, cz), "SET")
    if frames: key(e, "location", 1); key(e, "location", frames, (cx + drift, y, cz))
    return e

def area(name, loc, target, size, energy, hexcol):
    L = bpy.data.lights.new(name, "AREA"); L.size = size; L.energy = energy; L.color = lin(hexcol)[:3]
    o = bpy.data.objects.new(name, L); o.location = loc; C["LIGHTS"].objects.link(o); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

def lights(key_e=520, fill_e=120, rim_e=170, world="#8fa9c9", world_e=0.22, key_col="#fff1dc"):
    k = area("Key_soft", (-3.5, -4.5, 5.5), (0, 0, 1), 5, key_e, key_col); area("Fill_cool", (4.5, -4, 2.5), (0, 0, 1), 6, fill_e, "#cfe0ff"); area("Rim", (3.2, 1.6, 4.2), (0.3, 0, 1.0), 2.5, rim_e, "#ffe2b8")
    w = bpy.data.worlds.new("World"); bpy.context.scene.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = lin(world); w.node_tree.nodes["Background"].inputs[1].default_value = world_e; return k

def camera(start, end, aim=(0.1, 0, 1.45), lens=55, focus=6.4, fstop=4.0):
    s = bpy.context.scene; d = bpy.data.cameras.new("Camera"); d.lens = lens; d.dof.use_dof = True; d.dof.aperture_fstop = fstop; d.dof.focus_distance = focus
    cam = bpy.data.objects.new("Camera", d); C["CAMERA"].objects.link(cam); s.camera = cam
    a = empty("CAMERA_AIM", aim, "CAMERA"); tr = cam.constraints.new("TRACK_TO"); tr.target = a; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"
    key(cam, "location", 1, start); key(cam, "location", s.frame_end, end); return cam, a

def finish(fname, render_frame=None):
    s = bpy.context.scene; r = s.render; r.resolution_x = 1440; r.resolution_y = 1094; r.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = 128
    try: s.cycles.use_denoising = True
    except Exception: pass
    try: s.view_settings.view_transform = "Standard"
    except Exception: pass
    r.image_settings.file_format = "PNG"; r.filepath = f"//render/{fname}/{fname}_"
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, fname + ".blend")); print("saved", fname + ".blend", "frames", s.frame_end)
    if render_frame:
        s.frame_set(render_frame); r.resolution_percentage = 60; s.cycles.samples = 64
        r.filepath = os.path.join(HERE, "check", fname + ".png"); bpy.ops.render.render(write_still=True); print("rendered", r.filepath)

# ---------- props ----------
def coin(name, loc, r=0.16): 
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=0.06, location=loc); o = bpy.context.object; o.name = name; o.data.materials.append(mat("gold"))
    bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = 0.015; bv.segments = 2; smooth(o, 0); return put(o, "PROPS")

def gem(name, loc, s=0.25):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, location=loc); o = bpy.context.object; o.name = name; o.scale = (s, s, s * 1.25); o.data.materials.append(mat("gem")); return put(o, "PROPS")

def tree(name, x, y, s=1.0, canopy="leafd", fruit=True, fz=True):
    P = [limb(name + "_trunk", (x, y, 0), (x, y, 0.9 * s), 0.09 * s, "bark")]
    for i, (dx, dz, r) in enumerate([(-0.3, 1.1, 0.38), (0.3, 1.1, 0.38), (0, 1.45, 0.5)]):
        cp = sphere(f"{name}_canopy{i}", (x + dx * s, y, dz * s), r * s, canopy); P.append(cp)
        if fz: fuzz(cp, 0.014, 5000, 0.02)
    fr = []
    if fruit:
        for i, (dx, dz) in enumerate([(-0.36, 1.05), (0.3, 0.98), (0.02, 1.5), (-0.12, 1.12), (0.26, 1.42)]):
            q = sphere(f"{name}_fruit{i}", (x + dx * s, y - 0.34 * s, dz * s), 0.07 * s, "red", "PROPS", 0, 12); fr.append(q); P.append(q)
    return {"root": group(name.upper(), P, (x, y, 0)), "fruit": fr}

def flower(name, x, y, color="white", s=1.0):
    P = [limb(name + "_stem", (x, y, 0), (x, y, 0.22 * s), 0.012 * s, "leafd")]
    for p in range(5): P.append(sphere(f"{name}_petal{p}", (x + 0.06 * s * math.cos(p * 1.2566), y, 0.24 * s + 0.06 * s * math.sin(p * 1.2566)), (0.045 * s, 0.02 * s, 0.045 * s), color, "PROPS", 0, 10))
    P.append(sphere(name + "_eye", (x, y - 0.015, 0.24 * s), 0.03 * s, "yellow", "PROPS", 0, 10)); return group(name.upper(), P, (x, y, 0))

def arch_pts(w, h, seg=12):
    """Outline of an arched opening, base centred on x=0: straight sides then a round top."""
    r = w / 2; pts = [(-r, 0), (r, 0), (r, h - r)]
    for i in range(1, seg): a = math.pi * i / seg; pts.append((r * math.cos(a), h - r + r * math.sin(a)))
    pts.append((-r, h - r)); return pts

def arch(name, x, y, z, w, h, m, thick=0.08, c="PROPS"):
    pts = arch_pts(w, h); v = [(px, 0, pz) for px, pz in pts]; o = poly(name, v, [tuple(range(len(v)))], m, c, thick); o.location = (x, y, z); return o

def house(name, x, y, w, h, wall, roof):
    P = [box(name + "_wall", (x, y, h / 2), (w, w * 0.8, h), wall, "PROPS", 0.05), cone(name + "_roof", (x, y, h + w * 0.3), w * 0.8, w * 0.6, roof, "PROPS", 4)]
    P[1].rotation_euler = (0, 0, math.radians(45))
    for i in range(max(1, int(h / 0.5))): P.append(box(f"{name}_win{i}", (x, y - w * 0.41, 0.35 + i * 0.5), (w * 0.28, 0.03, 0.22), glow("window", "#ffd98a", 2.0), "PROPS", 0.01))
    return group(name.upper(), P, (x, y, 0))

def plant(name, x, y, h, leafm, stemm):
    """A felt plant under one control at its base: scale it to grow, rotate it to droop or fall."""
    P = [limb(name + "_stem", (x, y, 0), (x, y, h), 0.035, stemm)]
    for j in range(3):
        for sd in (-1, 1):
            lf = sphere(f"{name}_leaf{j}{'R' if sd > 0 else 'L'}", (x + sd * 0.2, y, h * (0.3 + j * 0.22)), (0.2, 0.04, 0.085), leafm, "PROPS", 1, 14); lf.rotation_euler = (0, math.radians(-sd * 25), 0); P.append(lf)
    P.append(sphere(name + "_bud", (x, y, h + 0.12), (0.1, 0.08, 0.17), leafm, "PROPS", 1, 14)); return group(name.upper(), P, (x, y, 0))
