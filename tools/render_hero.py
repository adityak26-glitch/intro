import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path

out = Path(__file__).resolve().parents[1] / 'assets'
out.mkdir(parents=True, exist_ok=True)
size = (1200, 1040)
W, H = size
def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-8)

def curve(t):
    r = 1.65 + .62 * np.cos(3*t)
    return np.stack([r*np.cos(2*t), r*np.sin(2*t), .72*np.sin(3*t)], axis=-1)

n, m = 340, 64
t = np.arange(n)*2*np.pi/n
c = curve(t)
tangent = unit(curve(t+.001)-curve(t-.001))
normal = unit(np.cross(tangent, np.array([0.,0.,1.])))
binormal = unit(np.cross(tangent, normal))
a = np.arange(m)*2*np.pi/m
rad = .36 + .045*np.cos(3*t[:,None] + 2*a[None,:])
dirs = normal[:,None,:]*np.cos(a)[None,:,None] + binormal[:,None,:]*np.sin(a)[None,:,None]
verts = c[:,None,:] + rad[:,:,None]*dirs
def rot_x(x):
    return np.array([[1,0,0],[0,np.cos(x),-np.sin(x)],[0,np.sin(x),np.cos(x)]])
def rot_y(x):
    return np.array([[np.cos(x),0,np.sin(x)],[0,1,0],[-np.sin(x),0,np.cos(x)]])
def rot_z(x):
    return np.array([[np.cos(x),-np.sin(x),0],[np.sin(x),np.cos(x),0],[0,0,1]])
R = rot_z(-.38) @ rot_y(.45) @ rot_x(.65)
verts = verts @ R.T
dirs = dirs @ R.T
scale = 194
pers = 8 / (8 - verts[:,:,2]*.32)
xy = np.stack([W/2 + verts[:,:,0]*scale*pers, H/2 - verts[:,:,1]*scale*pers], axis=-1)
faces = []
L = unit(np.array([-.45,.75,1.]))
L2 = unit(np.array([.8,-.3,.5]))
for i in range(n):
    j = (i+1)%n
    for k in range(m):
        l = (k+1)%m
        ids = [(i,k),(j,k),(j,l),(i,l)]
        norm = unit(sum(dirs[u,v] for u,v in ids))
        z = np.mean([verts[u,v,2] for u,v in ids])
        if norm[2] < -.12:
            continue
        diffuse = max(0, float(norm @ L))
        rim = (1-max(0,float(norm[2])))**2
        spec = max(0,float(norm @ unit(L+np.array([0.,0.,1.]))))**34
        spec2 = max(0,float(norm @ unit(L2+np.array([0.,0.,1.]))))**24
        stripe = .5 + .5*np.sin(13*norm[0]+8*norm[1]+3*norm[2])
        base = np.array([68,43,151]) + diffuse*np.array([96,87,99])
        col = base*(.72+.28*stripe) + rim*np.array([36,21,79]) + spec*np.array([135,138,139]) + spec2*np.array([85,64,112])
        color = tuple(np.clip(col,0,255).astype(int))
        points = [tuple(xy[u,v]) for u,v in ids]
        faces.append((z, points, color))
im = Image.new('RGBA', size)
d = ImageDraw.Draw(im)
for _, points, col in sorted(faces, key=lambda f:f[0]):
    d.polygon(points, fill=col+(255,), outline=col+(255,))
alpha = im.getchannel('A')
light = Image.blend(im.convert('RGB'), Image.new('RGB', size, (224, 211, 255)), .20)
light.putalpha(alpha)
light.save(out/'knot.png', optimize=True)

