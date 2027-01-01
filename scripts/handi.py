"""Run blender -b -t 4 -P scripts/handi.py from repository root."""
import bpy, math, os, tempfile
from math import sin,cos,tau
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def spin(name,profile,flute=0):
    # Section revolved around local Z. The returned inner wall gives the lip thickness.
    verts=[];faces=[];n=144 if flute else 88
    for j,(r,z) in enumerate(profile):
        for k in range(n):
            a=tau*k/n
            rad=r+flute*math.sin(24*a+z*1.5)*sin(math.pi*j/(len(profile)-1))**2
            verts.append((rad*cos(a),rad*sin(a),z))
            if j:
                l=(j-1)*n+k
                q=(j-1)*n+(k+1)%n
                faces.append((l,q,q+n,l+n))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,mesh);scene.collection.objects.link(obj)
    uv=mesh.uv_layers.new()
    for face in mesh.polygons:
        face.use_smooth=True
        for index in face.loop_indices:
            x,y,z=verts[mesh.loops[index].vertex_index]
            uv.data[index].uv=((face.index%n+(index%4 in (1,2)))/n,z*1.28)
    return obj
spin('Body',[(.001,.02),(.57,.02),(.64,.052),(.74,.096),(.85,.16),(.93,.243),(.984,.345),(1.01,.45),(1.007,.534),(.986,.606),(.947,.669),(.926,.708),(.925,.775),(.95,.81),(.965,.84),(.935,.856),(.91,.84),(.89,.8),(.89,.73),(.929,.61),(.97,.5),(.938,.34),(.777,.17),(.5,.085),(.001,.085)],.009)
spin('Cover',[(.001,.948),(.32,.935),(.63,.893),(.908,.85),(.969,.855),(.96,.896),(.924,.914),(.897,.947),(.83,1.011),(.72,1.082),(.59,1.145),(.43,1.194),(.27,1.225),(.09,1.246),(.001,1.246)],.012)
spin('Finial',[(.001,1.23),(.235,1.23),(.228,1.257),(.143,1.274),(.084,1.31),(.073,1.357),(.112,1.407),(.122,1.444),(.099,1.478),(.054,1.51),(.002,1.54)],.007)
for part,r,z,w in [('Lip',.956,.835,.028),('Foot',.605,.032,.032),('Collar',.929,.737,.017),('Band',1.004,.46,.013),('Band',1,.531,.012),('CoverEdge',.967,.876,.025),('CoverEdge',.886,.961,.012),('CoverEdge',.603,1.14,.012)]:
    spin(part,[(r+w*cos(a*tau/10),z+w*sin(a*tau/10)) for a in range(11)])
for side in (-1,1):
    curve=bpy.data.curves.new('Cast brass bail','CURVE');curve.dimensions='3D';curve.bevel_depth=.042;curve.bevel_resolution=3
    path=curve.splines.new('BEZIER');path.bezier_points.add(6);curve.resolution_u=7
    for point,(x,y,z,r) in zip(path.bezier_points,[(.88,-.35,.66,1.65),(1.05,-.37,.737,.95),(1.24,-.27,.873,1.18),(1.29,0,.899,1.29),(1.24,.27,.873,1.18),(1.05,.37,.737,.95),(.88,.35,.66,1.65)]):
        point.co=(side*x,y,z);point.radius=r;point.handle_left_type=point.handle_right_type='AUTO'
    obj=bpy.data.objects.new('Handle',curve);scene.collection.objects.link(obj)
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=obj
bpy.ops.object.convert(target='MESH')
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/art/handi.glb'),export_materials='NONE',export_format='GLB')
# Two studio checks for the silhouette, handles and lid seat.
for o in scene.objects:
    mat=bpy.data.materials.new(o.name);mat.use_nodes=True
    node=mat.node_tree.nodes['Principled BSDF']
    node.inputs['Base Color'].default_value=(.68,.22,.07,1) if o.name in ('Body','Cover') else (.94,.61,.19,1)
    node.inputs['Metallic'].default_value=.85;node.inputs['Roughness'].default_value=.29
    o.data.materials.append(mat)
def aim(o):o.rotation_euler=(Vector((0,0,.72))-o.location).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Studio');scene.world.color=(.19,.17,.16)
for x,y,z in [(-2,-2,4),(3,1,3),(-1,2,1)]:
    bpy.ops.object.light_add(type='AREA',location=(x,y,z));lamp=bpy.context.object;lamp.data.energy=130;lamp.data.shape='RECTANGLE';lamp.data.size=2;lamp.data.size_y=.7;aim(lamp)
bpy.ops.object.camera_add();scene.camera=bpy.context.object
scene.render.engine='CYCLES';scene.cycles.use_denoising=False;scene.cycles.samples=16;scene.render.resolution_x=480;scene.render.resolution_y=320
preview_dir=tempfile.mkdtemp(prefix="handi-")
for i,pos in enumerate([(1,-4,2),(-2.8,-2,3.3)]):
    scene.camera.location=pos;aim(scene.camera);scene.render.filepath=os.path.join(preview_dir,'pot%d.png'%i);bpy.ops.render.render(write_still=True)
