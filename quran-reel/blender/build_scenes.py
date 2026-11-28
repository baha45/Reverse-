"""Builds one editable .blend per scene of the Al-Hadid 57:20-21 reel, felt-and-clay look.
Usage:  python3 build_scenes.py s02 [--render]     (one scene per run; --render also writes check/<file>.png)
Each scene is grounded in Tafsir al-Tabari's wording for its phrase (see ../WORKFLOW.md).
Figures are ordinary people; none stands for a prophet, companion or angel."""
import sys, math, random
import bpy
from mathutils import Vector
from felt_kit import *

# scene start times in the recitation (s); each scene runs until the next one starts
T = dict(s01=0.0, s02=13.2, s03=22.4, s04=31.5, s07=49.3, s08=56.3, s09=65.2, s10=79.2, s11=89.6, s12=102.0, s13=109.8, end=117.9)
ORDER = ["s01", "s02", "s03", "s04", "s07", "s08", "s09", "s10", "s11", "s12", "s13"]
FILES = dict(s01="scene01_play", s02="scene02_adornment", s03="scene03_wealth_children", s04="scene04-06_plant_parable", s07="scene07_punishment",
             s08="scene08_forgiveness", s09="scene09_delusion", s10="scene10_race", s11="scene11_garden_width", s12="scene12_prepared", s13="scene13_bounty")
def secs(k): return T[ORDER[ORDER.index(k) + 1] if k != "s13" else "end"] - T[k]

def s01():
    """play and amusement: «لعب ولهو تتفكَّهون به»"""
    s = new_scene("S01_play", secs("s01")); F = s.frame_end
    backdrop("blue"); disc("pink", 2.3)
    for n, (cx, cz, sc) in enumerate([(-2.6, 2.7, 1.0), (2.9, 3.2, 0.8), (0.6, 3.9, 0.6)]): cloud(n, cx, cz, sc, frames=F, drift=0.5 if n % 2 else -0.5)
    a = person("kid_a", -0.87, 0.1, 0.85, "mustard", "skin", "hair", pose="up_r"); b = person("kid_b", 1.0, 0.3, 0.85, "purple", "skin2", "hair2", pose="down")
    sway(a["root"], F, 4, 72, 0, 2); sway(b["root"], F, 4, 72, 18, 2)
    kite = poly("Kite", [(0, 0, 0.62), (0.42, 0, 0), (0, 0, -0.74), (-0.42, 0, 0), (0, 0.03, 0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], "red"); kite.data.materials.append(mat("gold", PAL["gold"], "felt", "kite_gold"))
    for i, p in enumerate(kite.data.polygons): p.material_index = i % 2
    fuzz(kite, 0.007, 9000, 0.005)
    bows = [sphere(f"Kite_tail{i}", (0.05 * (-1) ** i, 0, -0.9 - i * 0.17), (0.07, 0.02, 0.035), "cream" if i % 2 else "mustard") for i in range(4)]
    ctl = group("KITE_CTL", [kite, limb("Kite_tail_ribbon", (0, 0, -0.74), (0, 0, -1.5), 0.008, "cream")] + bows); ctl.scale = (0.75,) * 3
    base = Vector((0.25, 0.6, 2.5))
    for f in range(1, F + 1, 15):
        t = f / 15; key(ctl, "location", f, base + Vector((0.28 * math.sin(t * 0.9), 0.1 * math.sin(t * 0.6), 0.22 * math.sin(t * 1.3))))
        key(ctl, "rotation_euler", f, (math.radians(-12), math.radians(8 * math.sin(t * 1.1)), math.radians(10 * math.sin(t * 0.8))))
    tip = empty("KITE_STRING_END", (0, 0, -0.56), "PROPS", 0.05); tip.parent = ctl
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.006, depth=1); st = bpy.context.object; st.name = "Kite_string"
    for v in st.data.vertices: v.co = Vector((v.co.x, v.co.z + 0.5, v.co.y))
    st.location = (-0.87 + 0.38, 0.05, 1.07); st.data.materials.append(mat("cream")); put(st, "PROPS"); c = st.constraints.new("STRETCH_TO"); c.target = tip; c.rest_length = 1.0; c.volume = "NO_VOLUME"
    ball = sphere("Ball", (0.15, -0.55, 0.2), 0.2, "red"); ball.data.materials.append(mat("cream"))
    for p in ball.data.polygons: p.material_index = 1 if abs(p.center.z) < 0.33 else 0
    fuzz(ball, 0.006, 9000, 0.005)
    for i, f in enumerate(range(1, F + 2, 12)): key(ball, "location", f, (0.15, -0.55, 1.0 if i % 2 else 0.2))
    limb("Pinwheel_stick", (-0.05, 1.1, 0.05), (-0.05, 1.1, 1.15), 0.022, "bark")
    wheel = empty("PINWHEEL_CTL", (-0.05, 1.04, 1.15))
    for i, m in enumerate(("red", "gold", "teal", "cream")):
        bl = poly(f"Pinwheel_blade{i}", [(0, 0, 0), (0, 0, 0.36), (0.22, -0.04, 0.2)], [(0, 1, 2)], m if m != "gold" else M["kite_gold"], "PROPS", 0.02); bl.rotation_euler = (0, math.radians(i * 90), 0); bl.parent = wheel
    key(wheel, "rotation_euler", 1, (0, 0, 0)); key(wheel, "rotation_euler", F, (0, math.radians(F * 9), 0))
    lights(); camera((0.45, -6.7, 1.9), (-0.1, -6.0, 1.75)); return 120

def s02():
    """adornment and boasting: «زينة تتزيَّنون بها، وتفاخر بينكم، يفخر بعضكم على بعض بما أولى فيها من رياشها»"""
    s = new_scene("S02_adornment", secs("s02")); F = s.frame_end
    backdrop("coral"); disc("gold" if False else "mustard", 2.5)
    a = person("adorned", -1.45, -0.1, 1.0, "purple", "skin", "hair2", "navy", pose="up_r", long_top=True); sway(a["root"], F, 3, 80, 0, 2)
    for i in range(11):  # necklace of gold beads
        u = i / 10; q = sphere(f"necklace_bead{i:02d}", (-0.2 + 0.4 * u, -0.2 - 0.04 * math.sin(u * math.pi), 0.92 - 0.09 * math.sin(u * math.pi)), 0.026, "gold", "CHARACTERS", 0, 10); q.parent = a["root"]
    g = gem("Gem", (-1.2, -0.2, 1.72), 0.2); key(g, "rotation_euler", 1, (0, 0, 0)); key(g, "rotation_euler", F, (0, 0, math.radians(F * 2)))
    for f in range(1, F + 1, 20): key(g, "location", f, (-1.2, -0.2, 1.72 + 0.05 * math.sin(f / 20 * 1.6)))
    for i, (dx, dz) in enumerate([(-0.4, 0.3), (0.35, 0.2), (0.1, 0.5), (-0.25, -0.2)]):
        sp = sphere(f"Sparkle{i}", (-1.2 + dx, -0.3, 1.72 + dz), 0.03, glow("sparkle", "#fff3c0", 6.0), "PROPS", 0, 8)
        for f in range(1, F + 1, 14): v = 1.0 if ((f // 14) + i) % 2 else 0.2; key(sp, "scale", f, (0.03 * v,) * 3)
    h1 = house("house_left", 0.35, 0.9, 0.75, 2.2, "cream", "red"); h2 = house("house_right", 1.6, 0.9, 0.75, 2.4, "teal", "gold")
    o1 = person("owner_left", 0.0, -0.45, 0.7, "mustard", "skin2", "hair3", pose="hips", facing=-25); o2 = person("owner_right", 2.0, -0.45, 0.7, "green", "skin3", "hair3", pose="hips", facing=25)
    key(h1, "scale", 1, (1, 1, 0.3)); key(h2, "scale", 1, (1, 1, 0.3))
    # they take turns building higher, each time the owner puffs up
    for n, (hh, oo, f, z) in enumerate([(h1, o1, 70, 0.5), (h2, o2, 100, 0.55), (h1, o1, 130, 0.72), (h2, o2, 160, 0.78), (h1, o1, 190, 0.92), (h2, o2, 220, 1.0)]):
        key(hh, "scale", f, None); key(hh, "scale", f + 16, (1, 1, z))
        for ff, zz in ((f, 0), (f + 8, 0.16), (f + 16, 0)): key(oo["root"], "location", ff, (oo["root"].location.x, oo["root"].location.y, zz))
    lights(key_col="#ffe9d0"); camera((0.5, -7.4, 2.0), (0.2, -6.7, 1.85), (0.25, 0, 1.45)); return 200

def s03():
    """rivalry in wealth and children: «ويباهي بعضكم بعضا بكثرة الأموال والأولاد»"""
    s = new_scene("S03_wealth_children", secs("s03")); F = s.frame_end
    backdrop("green"); disc("cream", 2.6)
    f0 = 8
    for c, n in enumerate([3, 5, 8, 11, 14]):
        for i in range(n):
            co = coin(f"coin_{c}_{i:02d}", (-2.15 + c * 0.4, 0.5, 0.06 + i * 0.065)); z = co.location.z
            key(co, "location", f0, (co.location.x, 0.5, z + 5)); key(co, "location", f0 + 9, (co.location.x, 0.5, z)); key(co, "location", f0 + 11, (co.location.x, 0.5, z + 0.03)); key(co, "location", f0 + 13, (co.location.x, 0.5, z)); f0 += 3
    sack = sphere("Money_sack", (-2.2, -0.45, 0.3), (0.3, 0.28, 0.32), "brown"); fuzz(sack, 0.01, 8000); sphere("Money_sack_knot", (-2.2, -0.45, 0.66), (0.12, 0.12, 0.1), "brown"); coin("Money_sack_coin", (-2.2, -0.72, 0.3), 0.1).rotation_euler = (math.radians(90), 0, 0)
    p = person("parent", 0.75, 0.35, 1.0, "mustard", "skin", "hair2", "navy", pose="hips", long_top=True); sway(p["root"], F, 3, 90, 0, 2)
    kids = [("purple", "skin2", "hair"), ("red", "skin", "hair3"), ("teal", "skin3", "hair2"), ("pink", "skin", "hair"), ("blue", "skin2", "hair3")]
    for i, (top, sk, hr) in enumerate(kids):
        k = person(f"child_{i}", 1.35 + (i % 3) * 0.48 - (0.2 if i > 2 else 0), -0.2 - (i // 3) * 0.55, 0.5, top, sk, hr, pose="up_both" if i % 2 else "down")
        pop(k["root"], 110 + i * 26, 12, 0.5)
        for f in range(110 + i * 26 + 20, F, 16): key(k["root"], "location", f, (k["root"].location.x, k["root"].location.y, 0.12 if ((f // 16) + i) % 2 else 0))
    lights(); camera((0.3, -7.6, 2.1), (-0.1, -6.9, 1.9), (0, 0, 1.3)); return 250

def s04():
    """the parable: rain and growth, then «ييبس ذلك النبات ... بعد أن كان أخضرَ نضرا», then «نبتا يابسا متهشما»"""
    s = new_scene("S04-06_plant_parable", secs("s04")); F = s.frame_end; TY, TH = int(4.5 * FPS), int(11.1 * FPS); r = random.Random(7)
    backdrop("sky"); disc("brown", 2.9)
    clouds = [cloud(n, cx, 3.25, sc, 2.2, "grey") for n, (cx, sc) in enumerate([(-1.7, 1.1), (0.2, 1.3), (2.0, 1.0)])]
    for i, c in enumerate(clouds): key(c, "location", TY - 6); key(c, "location", TY + 60, (c.location.x + (-7 if i == 0 else 7), 2.2, 3.25))
    for i in range(46):  # rain
        x, y = -2.4 + r.random() * 4.8, -0.6 + r.random() * 2.2; d = sphere(f"raindrop{i:02d}", (x, y, 3.0), (0.022, 0.022, 0.07), "water", "PROPS", 0, 8); f = 1 + (i % 9) * 2
        while f < TY - 22: key(d, "location", f, (x, y, 3.0)); key(d, "location", f + 17, (x - 0.15, y, 0.1)); f += 18
        key(d, "scale", TY - 8, None); key(d, "scale", TY - 2, (0, 0, 0))
    leafm = mat("leaf", name="plant_leaf"); stemm = mat("leafd", name="plant_stem")
    for m, cols in ((leafm, ("#4f9a4a", "#e3b93a", "#8a5f3c")), (stemm, ("#2f7a45", "#c9992e", "#6b4a2c"))):
        color_key(m, cols[0], 1); color_key(m, cols[0], TY + 15); color_key(m, cols[1], TY + 110); color_key(m, cols[1], TH - 5); color_key(m, cols[2], TH + 35)
    plants = []
    for i in range(9):
        x = -2.1 + i * 0.52 + (r.random() - 0.5) * 0.12; y = 0.75 if i % 2 else 0.15; pl = plant(f"plant_{i}", x, y, 1.25 + r.random() * 0.45, leafm, stemm); d = 1 if r.random() > 0.5 else -1
        g0 = 10 + i * 7; key(pl, "scale", g0, (0.001,) * 3); key(pl, "scale", g0 + 34, (1.08,) * 3); key(pl, "scale", g0 + 44, (1, 1, 1))
        key(pl, "rotation_euler", TY + 40, (0, 0, 0)); key(pl, "rotation_euler", TY + 150, (0, math.radians(d * (12 + r.random() * 10)), 0))
        c0 = TH + 30 + i * 6; key(pl, "rotation_euler", c0, None); key(pl, "rotation_euler", c0 + 12, (0, math.radians(d * 86), 0)); key(pl, "rotation_euler", c0 + 16, (0, math.radians(d * 80), 0)); key(pl, "rotation_euler", c0 + 20, (0, math.radians(d * 86), 0))
        plants.append(pl)
    f1 = person("farmer", -2.35, -0.55, 0.85, "mustard", "skin2", "hair3", "navy", pose="up_both", facing=-20, long_top=True)
    for f in range(60, TY, 14): key(f1["root"], "location", f, (-2.35, -0.55, 0.14 if (f // 14) % 2 else 0))  # delighted by the growth
    key(f1["root"], "location", TY, (-2.35, -0.55, 0)); sway(f1["root"], F, 2.5, 90, 0, 2)
    sun = sphere("Sun", (0, 4.6, 0), (0.7, 0.1, 0.7), "yellow", "SET"); rays = [cone(f"Sun_ray{i}", (1.0 * math.cos(i * 0.5236), 4.6, 1.0 * math.sin(i * 0.5236)), 0.09, 0.3, "gold", "SET", 12) for i in range(12)]
    for i, ry in enumerate(rays): ry.rotation_euler = (0, math.radians(90 - i * 30), 0)
    sc = group("SUN_CTL", [sun] + rays, (0, 4.6, 0), "SET"); key(sc, "location", TY, (5.5, 4.6, 5.2)); key(sc, "location", TY + 60, (2.5, 4.6, 3.4)); key(sc, "rotation_euler", TY, (0, 0, 0)); key(sc, "rotation_euler", F, (0, math.radians(120), 0))
    for i in range(18):  # stubble blowing away
        x, y = -2.0 + r.random() * 4, 0.1 + r.random() * 0.8; fl = sphere(f"chaff{i:02d}", (x, y, 0.15), (0.09, 0.02, 0.035), stemm, "PROPS", 0, 8); f0 = TH + 70 + i * 5
        key(fl, "scale", f0 - 1, (0, 0, 0)); key(fl, "scale", f0, (0.09, 0.02, 0.035)); key(fl, "location", f0, (x, y, 0.15)); key(fl, "location", f0 + 50, (x + 3.5, y, 1.2 + r.random())); key(fl, "rotation_euler", f0, (0, 0, 0)); key(fl, "rotation_euler", f0 + 50, (3, 5, 2))
    k = lights()  # the light turns harsh and warm as the plant dries, then dims
    for f, e, col in ((1, 420, "#e6f0ff"), (TY, 420, "#e6f0ff"), (TY + 90, 760, "#ffd9a0"), (TH, 760, "#ffd9a0"), (TH + 60, 430, "#e9c9a8")):
        k.data.energy = e; k.data.color = lin(col)[:3]; k.data.keyframe_insert("energy", frame=f); k.data.keyframe_insert("color", frame=f)
    camera((0.3, -7.8, 2.1), (-0.1, -6.9, 1.9), (0, 0, 1.4)); return 110

def s07():
    """severe punishment in the Hereafter: «وفي الآخرة عذاب شديد للكفار» — symbolic: a glowing chasm, no figures"""
    s = new_scene("S07_punishment", secs("s07")); F = s.frame_end; r = random.Random(77)
    backdrop("maroon"); disc("rock", 3.2, fz=False)
    pit = sphere("Chasm_glow", (0, 0.4, -0.05), (1.5, 1.0, 0.12), glow("chasm", "#ff5a1f", 7.0), "SET", 1)
    for i in range(14):
        side = -1 if i % 2 else 1; x = side * (1.5 + r.random() * 1.5); y = -0.6 + r.random() * 2.2; h = 0.9 + r.random() * 1.9
        rk = cone(f"Rock{i:02d}", (x, y, h / 2), 0.35 + r.random() * 0.35, h, "rock", "SET", 6); rk.rotation_euler = (math.radians((r.random() - 0.5) * 16), math.radians(side * -8), r.random() * 3); fuzz(rk, 0.01, 2500)
    for i in range(46):  # embers rising
        x, y = -1.2 + r.random() * 2.4, -0.2 + r.random() * 1.2; e = sphere(f"ember{i:02d}", (x, y, 0.1), 0.025 + r.random() * 0.025, glow("ember", "#ffb347", 12.0), "PROPS", 0, 8); f = 1 + (i % 12) * 4; cyc = 46 + (i % 5) * 6
        while f < F: key(e, "location", f, (x, y, 0.1)); key(e, "location", f + cyc - 1, (x + (r.random() - 0.5) * 0.8, y, 3.6)); f += cyc
    L = bpy.data.lights.new("Chasm_light", "POINT"); L.color = lin("#ff5a1f")[:3]; L.shadow_soft_size = 0.8; lo = bpy.data.objects.new("Chasm_light", L); lo.location = (0, 0.3, 0.5); C["LIGHTS"].objects.link(lo)
    for f in range(1, F + 1, 10): L.energy = 900 + 500 * math.sin(f / 10 * 1.9); L.keyframe_insert("energy", frame=f)
    lights(key_e=60, fill_e=25, rim_e=120, world="#2a0a0c", world_e=0.12, key_col="#ff9a70"); camera((0.3, -7.2, 2.3), (0, -6.2, 1.9), (0, 0.2, 1.1)); return 100

def glow_arch(name, x, y, z, w, h, frames, e0=3.0, e1=9.0):
    m = glow(name + "_light", "#ffe6a8", e0); em = m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    em.default_value = e0; em.keyframe_insert("default_value", frame=1); em.default_value = e1; em.keyframe_insert("default_value", frame=int(frames * 0.75))
    arch(name + "_frame", x, y + 0.06, z, w + 0.36, h + 0.18, "cream", 0.14); return arch(name + "_light", x, y, z, w, h, m, 0.02)

def s08():
    """forgiveness and good pleasure: «ومغفرة من الله ورضوان لأهل الإيمان بالله ورسوله» — an open doorway of warm light"""
    s = new_scene("S08_forgiveness", secs("s08")); F = s.frame_end; r = random.Random(8)
    backdrop("teal"); disc("cream", 2.6)
    glow_arch("Doorway", 0, 1.9, 0, 1.5, 2.9, F)
    Ld = area("Doorway_spill", (0, 1.4, 1.6), (0, -2, 0.6), 2.0, 60, "#ffdf9a")
    for f, e in ((1, 60), (int(F * 0.75), 520)): Ld.data.energy = e; Ld.data.keyframe_insert("energy", frame=f)
    a = person("believer_a", -0.85, -0.2, 1.0, "mustard", "skin", "hair2", "navy", pose="up_both", facing=180, long_top=True); b = person("believer_b", 0.8, -0.05, 0.92, "purple", "skin2", "hair3", "navy", pose="up_both", facing=180, long_top=True)
    sway(a["root"], F, 2, 90, 0, 0); sway(b["root"], F, 2, 90, 20, 0)
    for i in range(16):
        x = -2.2 + r.random() * 4.4; y = -1.0 + r.random() * 2.2
        if abs(x) < 0.6 and y > -0.2: x += 1.2
        pop(flower(f"flower_{i:02d}", x, y, "white" if i % 2 else "pink", 1.3), 40 + i * 9, 10)
    for i in range(30):  # motes of light drifting up
        x, y = -1.6 + r.random() * 3.2, -0.6 + r.random() * 2.2; m = sphere(f"mote{i:02d}", (x, y, 0.3), 0.018, glow("mote", "#fff0c0", 9.0), "PROPS", 0, 8); f = 1 + (i % 10) * 6
        while f < F: key(m, "location", f, (x, y, 0.2 + r.random() * 0.5)); key(m, "location", f + 89, (x + (r.random() - 0.5) * 0.4, y, 3.4)); f += 90
    lights(key_e=300, fill_e=90); camera((0.4, -7.6, 2.1), (0, -6.6, 1.85), (0, 0.4, 1.45)); return 190

def s09():
    """the enjoyment of delusion: «وما زينة الحياة الدنيا المعجلة لكم أيها الناس، إلا متاع الغرور» — the treasure he reaches for is not there"""
    s = new_scene("S09_delusion", secs("s09")); F = s.frame_end; r = random.Random(9); V = int(7.3 * FPS)
    backdrop("ochre"); disc("sand", 2.8)
    parts = []
    for i, (dx, dy, dz) in enumerate([(-0.3, 0, 0), (0, 0, 0), (0.3, 0, 0), (-0.15, 0.05, 0.065), (0.15, 0.05, 0.065), (0, 0.08, 0.13), (-0.42, -0.2, 0), (0.42, -0.18, 0), (0.1, -0.28, 0)]): parts.append(coin(f"treasure_coin{i}", (0.95 + dx, 0.3 + dy, 0.06 + dz)))
    parts.append(gem("treasure_gem", (0.95, 0.38, 0.5), 0.2)); cup = cone("treasure_cup", (1.45, 0.25, 0.32), 0.16, 0.3, "gold", "PROPS", 20); cup.rotation_euler = (math.radians(180), 0, 0); parts += [cup, limb("treasure_cup_stem", (1.45, 0.25, 0.04), (1.45, 0.25, 0.2), 0.03, "gold")]
    tr = group("TREASURE_CTL", parts, (0.95, 0.3, 0))
    sparks = []
    for i, (dx, dz) in enumerate([(-0.4, 0.5), (0.3, 0.7), (0.6, 0.35), (-0.1, 0.9), (0.1, 0.25)]):
        sp = sphere(f"Sparkle{i}", (0.95 + dx, 0.1, dz), 0.035, glow("sparkle", "#fff3c0", 7.0), "PROPS", 0, 8); sparks.append(sp)
        for f in range(1, V, 12): v = 1.0 if ((f // 12) + i) % 2 else 0.2; key(sp, "scale", f, (0.035 * v,) * 3)
        key(sp, "scale", V + 20, (0, 0, 0))
    # it wavers like a mirage, then it is gone
    for f in range(V - 40, V, 6): key(tr, "rotation_euler", f, (0, math.radians(4 if (f // 6) % 2 else -4), 0))
    key(tr, "scale", V, (1, 1, 1)); key(tr, "scale", V + 45, (0.001,) * 3)
    for i in range(26):
        x, y, z = 0.6 + r.random() * 0.8, 0.1 + r.random() * 0.4, 0.1 + r.random() * 0.5; d = sphere(f"dust{i:02d}", (x, y, z), 0.03 + r.random() * 0.03, "sand", "PROPS", 0, 8); f0 = V + 4 + i
        key(d, "scale", f0 - 1, (0, 0, 0)); key(d, "scale", f0 + 4, (d.scale.x * 30,) * 3 if False else (0.04,) * 3); key(d, "location", f0, (x, y, z)); key(d, "location", f0 + 70, (x + 2.5 + r.random(), y, z + 0.8)); key(d, "scale", f0 + 70, (0, 0, 0))
    p = person("seeker", -1.6, 0.0, 1.0, "teal", "skin2", "hair3", "navy", pose="reach", facing=75, long_top=True); root = p["root"]
    for f in range(30, V - 30, 10): u = (f - 30) / (V - 60); key(root, "location", f, (-1.6 + 1.75 * u, 0.0 + 0.15 * u, 0.07 if (f // 10) % 2 else 0))
    key(root, "location", V - 30, (0.15, 0.15, 0)); key(root, "rotation_euler", V + 30, (0, 0, math.radians(75))); key(root, "rotation_euler", V + 70, (math.radians(-10), 0, math.radians(75)))  # he slumps
    lights(key_col="#ffe6c0"); camera((0.3, -7.6, 2.1), (0.0, -6.8, 1.9), (0.1, 0, 1.3)); return 150

def s10():
    """race toward forgiveness: «سابقوا أيها الناس إلى عمل يوجب لكم مغفرة من ربكم» — hastening up the steps to an open door"""
    s = new_scene("S10_race", secs("s10")); F = s.frame_end; r = random.Random(10)
    backdrop("violet"); disc("navy", 3.0, fz=False)
    N = 7; steps = [(-2.6 + i * 0.62, 0.3, 0.26 * (i + 1)) for i in range(N)]
    for i, (x, y, z) in enumerate(steps): st = box(f"Step{i}", (x, y, z / 2), (0.62, 1.5, z), "cream" if i % 2 else "sand", "SET", 0.04); fuzz(st, 0.008, 3000)
    top = steps[-1]; box("Landing", (top[0] + 0.8, 0.3, top[2] / 2), (1.0, 1.5, top[2]), "cream", "SET", 0.04)
    glow_arch("Gate", top[0] + 0.9, 0.9, top[2], 0.9, 1.7, F, 4.0, 10.0); area("Gate_spill", (top[0] + 0.6, 0.2, top[2] + 1.0), (-1.5, 0, 0.8), 1.5, 260, "#ffdf9a")
    for i in range(40): sphere(f"star{i:02d}", (-5 + r.random() * 10, 4.9, 1.5 + r.random() * 4), 0.02 + r.random() * 0.02, glow("star", "#fff3c0", 5.0), "SET", 0, 8)
    looks = [("mustard", "skin", "hair2"), ("red", "skin2", "hair3"), ("teal", "skin3", "hair3"), ("pink", "skin", "hair")]
    for n, (tp, sk, hr) in enumerate(looks):
        p = person(f"runner_{n}", -3.4, 0.0, 0.62, tp, sk, hr, "navy", pose="reach" if n % 2 else "up_r", facing=90); root = p["root"]; yy = -0.25 + n * 0.3
        start = 6 + n * 16; per = 26 + n * 5; pts = [(-3.6 - n * 0.3, yy, 0)] + [(x, yy, z) for x, y, z in steps]; reach = min(N, 3 + (3 - n) + (F - start) // per)
        for i, pt in enumerate(pts[: reach + 1]):
            f = start + i * per; key(root, "location", f, pt)
            if i: mid = Vector(pts[i - 1]).lerp(Vector(pt), 0.5); key(root, "location", f - per // 2, (mid.x, mid.y, max(pts[i - 1][2], pt[2]) + 0.22))
        for f in range(1, F + 1, 8):
            for leg, sgn in zip(p["legs"], (1, -1)): key(leg, "rotation_euler", f, (0, math.radians(sgn * (28 if (f // 8) % 2 else -28)), 0))
    lights(key_e=300, fill_e=80, world="#3a2f6a", world_e=0.18); camera((-0.6, -8.4, 2.6), (0.2, -7.4, 2.5), (-0.2, 0, 1.7), 50, 7.6); return 200

def garden(r, trees, flowers, river=True, extent=7.0, fz_near=2.5):
    T2 = []
    if river:
        v = []; n = 14
        for i in range(n + 1): y = -3 + i * 0.9; cx = 0.5 * math.sin(i * 0.8); w = 0.75 - i * 0.03; v += [(cx - w, y, 0.07), (cx + w, y, 0.07)]
        poly("River", v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], "water", "SET", 0.01)
    for i in range(trees):
        x = (r.random() * 2 - 1) * extent; y = -1.2 + r.random() * 8.5
        if abs(x) < 1.3: x += 1.6 if x >= 0 else -1.6
        T2.append(tree(f"tree_{i:02d}", x, y, 0.8 + r.random() * 0.6, "leafd" if i % 3 else "leaf", True, abs(x) < fz_near and y < 2))
    for i in range(flowers):
        x = (r.random() * 2 - 1) * extent; y = -2 + r.random() * 7
        if abs(x) < 1.0: x += 1.3 if x >= 0 else -1.3
        flower(f"flower_{i:02d}", x, y, ("white", "pink", "yellow")[i % 3], 1.2)
    return T2

def s11():
    """a Garden as wide as the heaven and the earth: the view keeps widening and the garden keeps going"""
    s = new_scene("S11_garden_width", secs("s11")); F = s.frame_end; r = random.Random(11)
    backdrop("sky"); disc("grass", 12.5, (0, 3.0, 0.03), "Garden_floor", False)
    garden(r, 46, 60, True, 10.5)
    for n, (cx, cz, sc) in enumerate([(-5, 5.5, 1.6), (4, 6.2, 1.8), (0, 7.4, 1.3), (-9, 7.0, 1.5), (9, 5.2, 1.4)]): cloud(n, cx, cz, sc, 6.6, frames=F, drift=0.8 if n % 2 else -0.8)
    lights(key_e=900, fill_e=260, rim_e=300, world="#b9d8ee", world_e=0.45)
    bpy.data.objects["Key_soft"].data.size = 12; bpy.data.objects["Fill_cool"].data.size = 12
    cam, aim = camera((0.2, -3.6, 1.2), (0.0, -15.5, 5.2), (0, 1.5, 1.2), 40, 9, 8.0); return 250

def s12():
    """prepared for those who believe in Allah and His messengers: «الذين وحدَّوا الله، وصدّقوا رسله» — the gate opens for them"""
    s = new_scene("S12_prepared", secs("s12")); F = s.frame_end; r = random.Random(12)
    backdrop("sky"); disc("grass", 3.2, fz=False); W, Hh = 1.8, 2.9
    wall = box("Garden_wall", (0, 1.6, 1.9), (9.0, 0.4, 3.8), "cream", "SET", 0.05)
    cut = arch("Gate_cutter", 0, 1.3, -0.02, W, Hh, "cream", 1.2, "SET"); cut.hide_render = True; cut.display_type = "WIRE"
    bo = wall.modifiers.new("Gate_opening", "BOOLEAN"); bo.operation = "DIFFERENCE"; bo.object = cut
    for i in range(10): box(f"Battlement{i}", (-4.05 + i * 0.9, 1.6, 4.0), (0.5, 0.4, 0.4), "cream", "SET", 0.04)
    m = glow("garden_light", "#fff0c4", 5.0); pl = poly("Garden_light", [(-1.2, 2.1, 0), (1.2, 2.1, 0), (1.2, 2.1, 3.2), (-1.2, 2.1, 3.2)], [(0, 1, 2, 3)], m, "SET", 0)
    tree("tree_inside", 0.35, 2.0, 1.1, "leafd", True, False); area("Gate_spill", (0, 1.7, 1.4), (0, -2, 0.5), 1.6, 40, "#ffe6a8")
    sp = bpy.data.objects["Gate_spill"]
    for f, e in ((1, 40), (40, 40), (150, 520)): sp.data.energy = e; sp.data.keyframe_insert("energy", frame=f)
    pts = arch_pts(W, Hh)
    for side in (-1, 1):  # the two leaves, each on a hinge control at the edge of the opening
        half = [(px, pz) for px, pz in pts if px * side >= -1e-6] + [(0, Hh), (0, 0)]
        half = sorted(set(half), key=lambda p: math.atan2(p[1] - Hh / 2, p[0] - side * W / 4))
        v = [(px - side * W / 2, 0, pz) for px, pz in half]; leaf = poly(f"Door_leaf_{'R' if side > 0 else 'L'}", v, [tuple(range(len(v)))], mat("gold", PAL["mustard"], "felt", "door_felt"), "PROPS", 0.08)
        hinge = empty(f"DOOR_HINGE_{'R' if side > 0 else 'L'}", (side * W / 2, 1.38, 0)); leaf.parent = hinge
        key(hinge, "rotation_euler", 30, (0, 0, 0)); key(hinge, "rotation_euler", 150, (0, 0, math.radians(side * 105)))
    for i, (x, sc) in enumerate([(-3.4, 1.0), (-2.4, 0.75), (2.4, 0.8), (3.4, 1.05)]): bsh = sphere(f"Bush{i}", (x, 1.15, 0.3 * sc), (0.55 * sc, 0.4 * sc, 0.42 * sc), "leafd", "SET"); fuzz(bsh, 0.014, 5000, 0.02)
    for n, (x, y, tp, sk, hr, sc) in enumerate([(-0.95, -0.5, "mustard", "skin", "hair2", 1.0), (0.1, -0.9, "teal", "skin3", "hair3", 0.95), (1.05, -0.45, "purple", "skin2", "hair", 0.7)]):
        p = person(f"believer_{n}", x, y, sc, tp, sk, hr, "navy", pose="down", facing=180, long_top=True); sway(p["root"], F, 2, 90, n * 14, 0)
    lights(); camera((0.4, -8.0, 2.2), (0.0, -7.0, 1.95), (0, 0.6, 1.6), 50, 7.4); return 170

def s13():
    """that is the bounty of Allah: «فضل الله تفضل به على المؤمنين ... بما بسط لهم من الرزق في الدنيا، ووهب لهم من النِّعم»"""
    s = new_scene("S13_bounty", secs("s13")); F = s.frame_end; r = random.Random(13)
    backdrop("sky"); disc("grass", 3.0, fz=False)
    for n, (cx, cz, sc) in enumerate([(-2.8, 3.4, 1.0), (2.9, 3.8, 0.9)]): cloud(n, cx, cz, sc, frames=F, drift=0.4 if n else -0.4)
    for i, (x, y, sc) in enumerate([(-2.3, 1.1, 1.25), (2.3, 1.2, 1.2), (-1.2, 1.9, 0.95), (1.25, 2.0, 1.0)]):
        t = tree(f"tree_{i}", x, y, sc, "leafd" if i % 2 else "leaf", True, i < 2)
        for j, fr in enumerate(t["fruit"]): pop(fr, 30 + i * 12 + j * 9, 10)
    for i in range(14):
        x = -2.4 + r.random() * 4.8; y = -1.2 + r.random() * 1.6; flower(f"flower_{i:02d}", x, y, ("white", "pink", "yellow")[i % 3], 1.3)
    fam = [(-0.75, -0.2, 1.0, "mustard", "skin", "hair2", True), (0.15, -0.5, 0.55, "red", "skin2", "hair", False), (0.85, -0.15, 0.95, "purple", "skin3", "hair3", True)]
    for n, (x, y, sc, tp, sk, hr, lt) in enumerate(fam): p = person(f"grateful_{n}", x, y, sc, tp, sk, hr, "navy", pose="up_both", long_top=lt); sway(p["root"], F, 2.5, 80, n * 15, 2)
    for i in range(34):  # gifts descending: fruit and small lights
        x, y = -2.6 + r.random() * 5.2, -0.8 + r.random() * 2.4; lightm = i % 3 == 0
        g = sphere(f"gift{i:02d}", (x, y, 4.2), 0.03 if lightm else 0.07, glow("gift", "#fff0b0", 8.0) if lightm else ("red" if i % 2 else "yellow"), "PROPS", 0, 10); f = 1 + (i % 12) * 9
        while f < F: key(g, "location", f, (x, y, 4.3)); key(g, "location", f + 109, (x + (r.random() - 0.5) * 0.4, y, 0.12)); f += 110
    lights(key_e=600, key_col="#fff0d0"); camera((0.4, -7.6, 2.1), (0.0, -6.8, 1.9), (0.05, 0, 1.5)); return 150

if __name__ == "__main__":
    k = sys.argv[1]; fr = globals()[k](); finish(FILES[k], fr if "--render" in sys.argv else None)
