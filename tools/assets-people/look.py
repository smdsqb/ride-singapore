"""CPU preview renders with Cycles. parts: list of dict(v, f, uv (per corner), img or col, n?)."""
import bpy, numpy as np, os, math
def scene(w=1400, h=800, spp=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.render.threads_mode = 'FIXED'; s.render.threads = 4
    s.render.resolution_x, s.render.resolution_y = w, h; s.view_settings.view_transform = 'AgX'
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.55, .65, .8, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .9
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 4; l.angle = .03; l.color = (1, .93, .82); o = bpy.data.objects.new('sun', l); o.rotation_euler = (math.radians(50), 0, math.radians(-35)); s.collection.objects.link(o)
    return s
def mat(name, img=None, col=(.8, .8, .8), rough=.8, alpha=False, normal=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if img is not None:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = img if not isinstance(img, str) else bpy.data.images.load(img); nt.links.new(t.outputs[0], b.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs[1], b.inputs['Alpha'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    return m
def add(s, v, tri, uv=None, m=None, off=(0, 0, 0), name='o', smooth=True):
    """game space (y up, -z front) -> blender (z up, -y front): (x, y, z) -> (x, z... ) keeps handedness"""
    v = np.asarray(v) + np.asarray(off); b = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
    me = bpy.data.meshes.new(name); me.from_pydata(b.tolist(), [], np.asarray(tri).tolist())
    if uv is not None: l = me.uv_layers.new(); l.data.foreach_set('uv', np.asarray(uv, np.float32).reshape(-1))
    if m: me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); me.update(); o = bpy.data.objects.new(name, me); s.collection.objects.link(o); return o
def cam(s, target, dist, yaw=0, pitch=0, lens=60, ortho=None):
    """yaw 0 looks at the front (from -z), 90 from the right side"""
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); s.camera = o
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    y, p = math.radians(yaw), math.radians(pitch); d = np.array([math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)])
    t = np.array([target[0], -target[2], target[1]]); o.location = t + d * dist
    import mathutils; o.rotation_euler = mathutils.Vector(-d).to_track_quat('-Z', 'Y').to_euler(); return o
def shoot(s, path): s.render.filepath = path; bpy.ops.render.render(write_still=True)
