Felt-and-clay scenes for the Al-Hadid 57:20-21 reel (Blender 5.2)

FILES
  scene01 ... scene13 .blend   one editable file per scene (scenes 4, 5 and 6, the plant parable, share one file)
  felt_kit.py                  shared parts: felt and clay materials, the figure, props, lights, camera
  build_scenes.py              builds each scene from the kit:  python3 build_scenes.py s02 [--render]
  check/                       one test frame per scene, rendered at 60% size on CPU

IN EACH FILE
  Collections: SET, CHARACTERS, PROPS, LIGHTS, CAMERA.
  Controls to grab are empties with UPPERCASE names (a whole figure, KITE_CTL, DOOR_HINGE_L, TREASURE_CTL, SUN_CTL, CAMERA_AIM ...).
  Materials are named FELT_... and CLAY_...; change one colour and everything using it follows. GLOW_... materials are the lights you see.
  The frame range matches the recitation: each scene runs from its phrase to the start of the next one, at 30 fps.

RENDERING ON YOUR PC
  Engine is set to Cycles, 1440 x 1094, PNG frames into render/<scene>/ next to the .blend. Switch Cycles to your GPU in Preferences.
  Render Animation (Ctrl+F12). These files were only test-rendered as single frames, on CPU.

IF YOU EDIT A FILE BY HAND
  Save it under a new name (for example scene02_adornment_baha.blend). Rebuilding from the script overwrites the original file.

Figures are ordinary people with a deliberately simple face (two dots and cheeks). None stands for a prophet, companion or angel.
