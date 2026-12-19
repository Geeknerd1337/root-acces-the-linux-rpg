# Workstation art pipeline

Blender 4.4.3 and its bundled Python run on native Windows. The checked-in GLB is all Vite needs. The models, lettering and materials are original. No linked libraries, external fonts or texture services are required.

From the repository root, regenerate **both** the source and runtime file with PowerShell. This overwrites manual edits to the blend, so keep those in version control.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 4.4\blender.exe'
& $blender -b --factory-startup --python-exit-code 1 -P scripts/models/build.py
```

To replace a model, edit `assets/source/blender/workstation.blend` directly. Each top-level collection contains a pivot empty and editable meshes, curves or text. Keep the pivot, collection name and footprint, parent replacement parts to that pivot, hide old parts from renders or remove them, then save. Run the export-only command below to preserve manual work.

```powershell
& $blender -b --factory-startup --python-exit-code 1 -P scripts/models/build.py -- export
```

- One unit equals one metre. The desk surface is at height zero. In the scripts and runtime, X points right, Y up and Z toward the seat. Blender receives (x, −z, y). Pivots sit at the base of props or the architectural assembly origin.
- Keep each assembly in a flat collection. Export evaluates modifiers and curves in memory and batches by material in one named `Asset_<collection>` node. GLB uses Y up, normals and UVs, no cameras, animations or lights. Output goes to `public/models/workstation.glb`.
- Reuse named Principled materials. The Metres UV set uses dominant face projections with one UV repeat per metre. The room adds generated surface maps at runtime. Preserve material names for finish overrides. Keep graphics up to 2048 px and use original work.
- Preserve Packing and Spares as alternate contents of Parcel. Use `src/features/environment/presentation.ts` to adjust the world-space box volumes and camera poses if the proportions change. Check CRT and indicator alignment after editing the fascia. No Linux or contract changes are required.
- Restart a running page after replacing the GLB. Verify with the room Playwright project, including lamp-off shadows and inspection poses.
