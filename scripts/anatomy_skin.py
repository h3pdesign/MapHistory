"""The skin for the atlas of the human body: python scripts/anatomy_skin.py BODYPARTS3D/stl/FMA7163.stl skin.stl

The measured skin is a double wall with many holes. This fills it, wraps it anew at 3 mm and smooths it. The pelvis is
closed to a plain surface as on a shop window figure: the atlas shows the systems of the body, not a nude.
"""
import sys
import numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import trimesh

STEP=3
mesh=trimesh.load(sys.argv[1]);v=mesh.triangles
low=v.min((0,1))-5*STEP;n=np.ceil((v.max((0,1))+5*STEP-low)/STEP).astype(int)
wall=np.zeros(n,bool)
# Points close enough together on every triangle, however large it is.
long=np.linalg.norm(v-np.roll(v,1,1),axis=2).max(1)
for many in range(1,40):
    own=v[(long>STEP*.7*(many-1))&((long<=STEP*.7*many)|(many==39))]
    for i in range(many+1):
        for j in range(many+1-i):
            a,b=i/many,j/many;p=own[:,0]*a+own[:,1]*b+own[:,2]*(1-a-b);wall[tuple(((p-low)/STEP).astype(int).T)]=True
wall=nd.binary_closing(wall,iterations=3)
body=nd.binary_fill_holes(wall)
for axis in range(3):
    for i in range(n[axis]):
        cut=[slice(None)]*3;cut[axis]=i;cut=tuple(cut);body[cut]=nd.binary_fill_holes(body[cut])
body=nd.binary_opening(body,iterations=1)
x,y,z=(low[i]+np.arange(n[i])*STEP for i in range(3))
X,Y,Z=np.meshgrid(x,y,z,indexing='ij')
# The front between the thighs is drawn anew from the skin around it, like a soap film.
face=np.where(body.any(1),y[body.argmax(1)],np.nan);U,V=np.meshgrid(x,z,indexing='ij')
hole=(U/66)**4+((V-728)/72)**4<1
film=np.where(np.isnan(face)|hole,-110,face).astype(float);fixed=~hole
for _ in range(6000):
    film=np.where(fixed,film,(np.roll(film,1,0)+np.roll(film,-1,0)+np.roll(film,1,1)+np.roll(film,-1,1))/4)
F=film[:,None,:];H=hole[:,None,:]
body&=~(H&(Y<F));body|=H&(Y>=F)&(Y<F+45)&(Z>705)
parts,count=nd.label(body);body=parts==1+np.argmax(nd.sum(body,parts,range(1,count+1)))
soft=nd.gaussian_filter(body.astype(np.float32),1.0)
near=np.exp(-((X/75)**2+((Z-720)/75)**2)**2)*(Y<-60)
soft=soft*(1-near)+nd.gaussian_filter(body.astype(np.float32),4)*near
# The scan was made lying down, with the thighs pressed together. A gap opens below the crotch, wider at the front and back.
middle=(Y+66+(Z-600)*.1)/78;crotch=718+24*np.minimum(middle**2,1.5);under=crotch-Z
gap=np.where(under>0,(1-np.exp(-np.abs(under)/24))*(9+9*middle**2),-1.5*np.abs(under))
soft=np.where(Z>430,np.minimum(soft,np.clip(.5+(np.abs(X)-gap)/(2.5*STEP),0,1)),soft)
near=np.exp(-((X/60)**2+((Z-712)/45)**2)**2)*(Y<-30)
soft=soft*(1-near)+nd.gaussian_filter(soft,2)*near
p,f,_,_=marching_cubes(soft,.5)
out=trimesh.Trimesh(p*STEP+low,f[:,::-1],process=True)
if out.volume<0:out.invert()
out.export(sys.argv[2]);print(len(out.faces),out.volume/1e6,'litres')
