"""Build original meshes from the site's food art. Run with numpy, scipy, Pillow and trimesh."""
from pathlib import Path

import numpy as np
import trimesh
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from scipy.spatial import Delaunay

ART = Path(__file__).resolve().parents[1] / "public/art"
rng = np.random.default_rng(735)
scene = trimesh.Scene()


def register(name, points, faces):
    mesh = trimesh.Trimesh(points, faces, process=False)
    mesh.remove_unreferenced_vertices()
    scene.add_geometry(mesh, node_name=name, geom_name=name)


# XY is the UV projection plane, Z points out of the dish. Close each spice
# along the actual outline, giving the pods a round back and inset seed cavity.
for i, size in enumerate([124, 116]):
    rgba = np.asarray(Image.open(ART / f"layer{i}.webp").resize((size, size)))
    inside = rgba[:, :, 3] > 112
    dist = distance_transform_edt(inside) / size
    v, u = np.nonzero(inside)
    x, y = (u + .5)/size - .5, .5 - (v + .5)/size
    d = dist[v, u]
    light = rgba[v, u, 0] / 255
    if i == 0:
        curve = .032*np.cos(9*np.hypot(x, y))
        front = curve + .7*d + .026*light + .029*np.exp(-((d-.019)/.011)**2)
        back = curve - .93*d
    else:
        curve = .038*np.sin(11*y+6*x) + .017*np.cos(23*x)
        front = curve + .004 + .17*d + .004*light
        back = curve - .004
    grid = np.full(inside.shape, -1)
    grid[v, u] = np.arange(len(x))
    cells = np.stack([grid[1:,:-1],grid[1:,1:],grid[:-1,1:],grid[:-1,:-1]], -1).reshape(-1,4)
    full = cells[(cells >= 0).all(axis=1)]
    partial = cells[(cells >= 0).sum(axis=1)==3]
    faces = np.vstack([full[:,[0,1,2]],full[:,[0,2,3]],partial[partial>=0].reshape(-1,3)])
    edges = np.vstack([faces[:,[0,1]], faces[:,[1,2]], faces[:,[2,0]]])
    _, idx, counts = np.unique(np.sort(edges,axis=1),axis=0,return_index=True,return_counts=True)
    a,b = edges[idx[counts==1]].T
    n = len(x)
    register(['Anise','Coriander'][i], np.vstack([np.c_[x,y,front],np.c_[x,y,back]]),
             np.vstack([faces,faces[:,::-1]+n,np.c_[b,a,a+n],np.c_[b,a+n,b+n]]))


# Control points in the image plane for individual paneer pieces, dumplings,
# scoops and chickpeas. Vary the cross-section and height by dish.
pieces = {
    0: [(73,31,22),(142,15,24),(165,79,22),(54,86,22),(101,132,23),(58,169,23),(139,172,23),(13,130,21)],
    3: [(18,20,34),(75,53,34),(126,12,31),(151,78,35),(97,120,34),(34,125,34),(65,185,32),(163,149,33)],
    5: [(54,49,48),(125,35,46),(144,109,45),(61,152,56),(168,180,44)],
    6: [(49,48,18),(81,28,16),(126,29,17),(152,43,15),(103,61,16),(45,88,16),(77,78,14),(149,88,17),(24,118,16),(51,128,17),(92,109,16),(134,125,15),(108,147,16),(77,160,17),(164,155,17),(42,166,17),(146,185,16)]
}
for i in range(8):
    image = np.asarray(Image.open(ART / f"food{i}.webp").convert("RGB").resize((206,206)))/255
    light = image.mean(axis=2)
    y,x = np.mgrid[-103:103,-103:103]
    radius = np.hypot(x,y)/103
    mound = np.maximum(0,1-radius**2)
    height = [.055,.26,.035,.03,.17,.12,.08,.06][i]*mound
    solids = np.zeros_like(height)
    for cx, cy, r in pieces.get(i, []):
        power = 6 if i == 0 else 2
        dx,dy = (x+103-cx)/r,(103-y-cy)/r
        theta = np.sin(cx)*.54
        a,b = np.cos(theta),np.sin(theta)
        section = np.abs(a*dx-b*dy)**power + np.abs(b*dx+a*dy)**power
        solids = np.maximum(solids, np.maximum(0,1-section)**(1/power)*r*.006)
    if i == 7:
        solids = gaussian_filter(np.maximum(0,image[:,:,1]-.32),2)*.32
    height += solids + (gaussian_filter(light[::-1],1.6)-.43)*[.046,.105,.023,.014,.098,.063,.056,.035][i]
    height *= np.clip((1-radius)*9,0,1)
    # A jittered tessellation avoids concentric polygon bands under specular light.
    xy = np.arange(-100,101,3.25)
    pts = np.stack(np.meshgrid(xy,xy),-1).reshape(-1,2)
    pts += rng.uniform(-1,1,pts.shape)
    angle = np.arange(112)*np.pi/56
    pts = np.vstack([pts[np.linalg.norm(pts,axis=1)<100],102*np.c_[np.cos(angle),np.sin(angle)]])
    z = height[(103+pts[:,1]).astype(int),(103+pts[:,0]).astype(int)]
    vertices = np.c_[pts*.00888,z]
    triangles = Delaunay(pts).simplices
    if i == 1:
        # Curved, tapered basmati grains following the tangent of the rice.
        # Fold them into one mesh to keep the dish at a single draw call.
        shells, indices = [vertices], [triangles]
        offset = len(vertices)
        t,phi = np.meshgrid(np.linspace(-1,1,5),np.arange(5)*2*np.pi/5)
        t,phi = t.ravel(),phi.ravel()
        width = .008*np.sqrt(1.02-t*t)
        a = np.arange(25).reshape(5,5)[:,:4].ravel()
        b = (a+5)%25
        faces = np.vstack((np.c_[a,b,a+1],np.c_[b,b+1,a+1]))
        for _ in range(390):
            u,v = rng.integers(-94,95,2)
            if not 24 < np.hypot(u,v) < 92 or light[102-v,103+u] < .54:
                continue
            angle = rng.uniform(0,2*np.pi)
            along = t*rng.uniform(.031,.051)
            across = width*np.cos(phi)+.006*t*t
            xx = u*.00888+along*np.cos(angle)-across*np.sin(angle)
            yy = v*.00888+along*np.sin(angle)+across*np.cos(angle)
            zz = height[103+v,103+u]+.006+width*np.sin(phi)-.007*t*t
            shells.append(np.c_[xx,yy,zz])
            indices.append(faces+offset)
            offset += len(t)
        vertices,triangles = np.vstack(shells),np.vstack(indices)
    register(f"Dish{i}",vertices,triangles)

# Meshopt keeps the geometry inexpensive to deliver without baking in textures.
import subprocess
import tempfile
with tempfile.TemporaryDirectory() as work:
    source = str(Path(work) / 'cuisine.glb')
    scene.export(source,include_normals=False)
    subprocess.run(['npm','exec','--yes','--package=gltfpack@1.3.0','--','gltfpack',
                    '-i',source,'-o',str(ART / 'cuisine.glb'),'-kn','-cc','-noq','-ce','ext'],check=True)
