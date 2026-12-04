"""First guess at a flat stick-man look on the same storyboard scene (not Baha's asset).  python3 stick_style_test.py <frame> <out.png>"""
import bpy, sys
bpy.ops.wm.open_mainfile(filepath="storyboard_grey.blend"); s = bpy.context.scene
def flat(m, rgb):
    nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new("ShaderNodeEmission"); o = nt.nodes.new("ShaderNodeOutputMaterial"); e.inputs[0].default_value = (*rgb, 1); nt.links.new(e.outputs[0], o.inputs[0])
INK = (0.012, 0.012, 0.015); PAPER = (0.9, 0.86, 0.76)
look = dict(floor=PAPER, carpet=(0.80, 0.74, 0.62), wall=(0.84, 0.79, 0.68), figure=INK, child=INK, imam=(0.02, 0.16, 0.12), woman=(0.42, 0.10, 0.12), mark=(0.75, 0.12, 0.08), ring=(1, 1, 1), ball=(0.85, 0.35, 0.05))
for m in bpy.data.materials:
    if m.name in look: flat(m, look[m.name])
bpy.data.objects["Sun"].data.energy = 0; s.world.node_tree.nodes["Background"].inputs[1].default_value = 0
for o in bpy.data.objects:  # thicker ink lines
    if o.type == "MESH" and any(k in o.name for k in ("_leg", "_arm", "_torso")): o.scale = (1.5, 1.5, 1)
s.cycles.samples = 4; s.frame_set(int(sys.argv[1])); s.render.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)
