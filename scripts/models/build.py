import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from kit import *

if "--" in sys.argv and "export" in sys.argv:
    bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
else:
    init()
    import hardware
    import furnishings
    SOURCE.parent.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE),compress=True)

export()
