"""Centimetre-scale details, dimensions in metres. Author in +Y up, +Z toward chair."""
import bpy
import math
from mathutils import Vector
from math import pi, sin, cos
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "assets/source/blender/workstation.blend"
GLB = ROOT / "public/models/workstation.glb"
TAU = 2*pi


def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.preferences.filepaths.save_version = 0


def paint(name, color, rough=.62, metal=0):
    mat = bpy.data.materials.new(name)
    rgb = [((int(color[i:i+2], 16)/255+.055)/1.055)**2.4 for i in [0,2,4]] + [1]
    mat.diffuse_color = rgb
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgb
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    return mat


def xyz(x, y, z):
    return Vector((x, -z, y))


def asset(name, origin=(0,0,0), yaw=0):
    global group, root
    group = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)
    root = bpy.data.objects.new(name + "_pivot", None)
    group.objects.link(root)
    root.location = xyz(*origin)
    root.rotation_euler.z = yaw
    root.empty_display_size = .045


def add(label, data, mat, pos):
    obj = bpy.data.objects.new(label, data)
    group.objects.link(obj)
    obj.parent = root
    obj.location = xyz(*pos)
    obj.data.materials.append(mat)
    return obj


def mesh(label, mat, pos, verts, faces, bevel=0, segments=2):
    data = bpy.data.meshes.new(label)
    data.from_pydata(verts, [], faces)
    data.update()
    uv = data.uv_layers.new(name="Metres")
    for poly in data.polygons:
        axis = max(range(3),key=lambda i: abs(poly.normal[i]))
        for i in poly.loop_indices:
            v = data.vertices[data.loops[i].vertex_index].co
            uv.data[i].uv = (v[1 if axis==0 else 0],v[1 if axis==2 else 2])
    obj = add(label, data, mat, pos)
    if bevel:
        mod = obj.modifiers.new("Edge radius", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.harden_normals = True
        mod = obj.modifiers.new("Panel normals", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return obj


def box(label, mat, pos, size, r=.001, n=2, taper=1):
    x,y,z = [v/2 for v in size]
    verts = [xyz(i*x*s,h,j*z*s) for h,s in [(-y,1),(y,taper)] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    faces = [(0,1,2,3),(7,6,5,4)] + [(i,i+4,(i+1)%4+4,(i+1)%4) for i in range(4)]
    return mesh(label,mat,pos,verts,faces,r,n)


def lathe(label,mat,pos,profile,n=32):
    verts = [xyz(r*cos(i*TAU/n),h,r*sin(i*TAU/n)) for r,h in profile for i in range(n)]
    faces = [(j+i,j+i+n,j+n+(i+1)%n,j+(i+1)%n) for j in range(0,len(verts)-n,n) for i in range(n)]
    obj = mesh(label,mat,pos,verts,faces)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def disc(label,mat,pos,r,h,front=False,n=24):
    obj = lathe(label,mat,pos,[(0,-h/2),(.98*r,-h/2),(r,-.41*h),(r,.41*h),(.98*r,h/2),(0,h/2)],n)
    if front:
        obj.rotation_euler.x = pi/2
    return obj


def wire(label,mat,points,r=.003,smooth=True):
    curve = bpy.data.curves.new(label,'CURVE')
    curve.dimensions = '3D'
    curve.resolution_u = 6
    curve.bevel_depth = r
    curve.bevel_resolution = 2 if r>.006 else 1
    curve.use_fill_caps = True
    s = curve.splines.new("BEZIER" if smooth else "POLY")
    pts = s.bezier_points if smooth else s.points
    pts.add(len(points)-1)
    for p,v in zip(pts,points):
        if smooth:
            p.co = xyz(*v)
            p.handle_left_type = p.handle_right_type = 'AUTO'
        else:
            p.co = (*xyz(*v),1)
    return add(label,curve,mat,(0,0,0))


def text(msg,mat,pos,size,flat=False):
    data = bpy.data.curves.new("Legend","FONT")
    data.body = msg
    data.align_x = 'CENTER'
    data.align_y = 'CENTER'
    data.resolution_u = 2
    data.size = size
    o = add(msg, data, mat, pos)
    if not flat:
        o.rotation_euler.x = pi/2
    return o


def export():
    """Export evaluated copies grouped by material. The .blend stays fully editable."""
    GLB.parent.mkdir(exist_ok=True,parents=True)
    ctx = bpy.context
    ctx.view_layer.update()
    deps = ctx.evaluated_depsgraph_get()
    batches = []
    for collection in list(ctx.scene.collection.children):
        parts = []
        for obj in collection.objects:
            if obj.type not in {'MESH','CURVE','FONT'} or obj.hide_render:
                continue
            data = bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
            copy = bpy.data.objects.new("export",data)
            ctx.scene.collection.objects.link(copy)
            copy.matrix_world = obj.matrix_world
            parts.append(copy)
        if not parts:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for piece in parts:
            piece.select_set(True)
        ctx.view_layer.objects.active = first = parts[0]
        bpy.ops.object.join()
        ctx.scene.cursor.location = collection.objects[0].location
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
        first.name = "Asset_" + collection.name
        batches.append(first)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in batches:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(GLB), export_format='GLB', use_selection=True,
        export_texcoords=True, export_normals=True, export_yup=True, export_cameras=False,
        export_lights=False, export_animations=False)
    print(len(batches),"assets",sum(len(o.data.loop_triangles) for o in batches),"triangles",GLB.stat().st_size,"bytes")
