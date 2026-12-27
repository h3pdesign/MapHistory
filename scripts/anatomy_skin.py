"""The skin for the atlas of the human body: python scripts/anatomy_skin.py BODYPARTS3D/stl/FMA7163.stl skin.stl

The measured skin is a double wall with many holes. This fills it, wraps it anew at 3 mm and smooths it. The pelvis is
closed to a plain surface as on a shop window figure: the atlas shows the systems of the body, not a nude. Head, hands
and feet are wrapped at half the step, so that eyes, nose, lips and fingers stay as they were measured.
"""
import sys
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import trimesh

STEP=3
mesh=trimesh.load(sys.argv[1]);v=mesh.triangles
low=v.min((0,1))-5*STEP;n=np.ceil((v.max((0,1))+5*STEP-low)/STEP).astype(int)
long=np.linalg.norm(v-np.roll(v,1,1),axis=2).max(1)
def filled(v,long,low,n,step,close):
    """The space inside the walls, as a grid."""
    wall=np.zeros(n,bool)
    # Points close enough together on every triangle, however large it is.
    for many in range(1,60):
        own=v[(long>step*.7*(many-1))&((long<=step*.7*many)|(many==59))]
        for i in range(many+1):
            for j in range(many+1-i):
                a,b=i/many,j/many;p=((own[:,0]*a+own[:,1]*b+own[:,2]*(1-a-b)-low)/step).round().astype(int);p=p[((p>=0)&(p<n)).all(1)];wall[tuple(p.T)]=True
    body=nd.binary_fill_holes(nd.binary_closing(wall,iterations=close))
    for axis in range(3):
        for i in range(n[axis]):
            cut=[slice(None)]*3;cut[axis]=i;cut=tuple(cut);body[cut]=nd.binary_fill_holes(body[cut])
    return body
body=filled(v,long,low,n,STEP,3)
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
soft=nd.gaussian_filter(body.astype(np.float32),2.2)
near=np.exp(-((X/75)**2+((Z-720)/75)**2)**2)*(Y<-60)
soft=soft*(1-near)+nd.gaussian_filter(body.astype(np.float32),4)*near
# The scan was made lying down, with the thighs pressed together. A gap opens below the crotch, wider at the front and back.
middle=(Y+66+(Z-600)*.1)/78;crotch=718+24*np.minimum(middle**2,1.5);under=crotch-Z
gap=np.where(under>0,(1-np.exp(-np.abs(under)/24))*(9+9*middle**2),-1.5*np.abs(under))
soft=np.where(Z>430,np.minimum(soft,np.clip(.5+(np.abs(X)-gap)/(2.5*STEP),0,1)),soft)
near=np.exp(-((X/60)**2+((Z-712)/45)**2)**2)*(Y<-30)
soft=soft*(1-near)+nd.gaussian_filter(soft,2)*near
# Head, hands and feet are wrapped finer and pass into the rest of the body at neck, wrists and ankles.
FINE=STEP/2;m=n*2-1;soft=nd.zoom(soft,m/n,order=1,grid_mode=False)
def finer(box,close,blur,weight):
    """Wraps one box of the body at half the step. weight says how far it counts at a place."""
    a=np.maximum(((np.array(box[0])-low)/FINE).astype(int),0);b=np.minimum(((np.array(box[1])-low)/FINE).astype(int),m)
    own=((v.max(1)>box[0])&(v.min(1)<box[1])).all(1);part=filled(v[own],long[own],low+a*FINE,b-a,FINE,close)
    parts,count=nd.label(part);part=nd.gaussian_filter((parts==1+np.argmax(nd.sum(part,parts,range(1,count+1)))).astype(np.float32),blur)
    much=np.clip(weight(*np.meshgrid(*(low[i]+np.arange(a[i],b[i])*FINE for i in range(3)),indexing='ij')),0,1);much=much*much*(3-2*much)
    at=tuple(slice(*c) for c in zip(a,b));soft[at]=soft[at]*(1-much)+part*much
wide=[low,low+(n-1)*STEP]
HEAD=lambda x,y,z:(z-1440)/35
HAND=lambda x,y,z:np.minimum((850-z)/40,(np.abs(x)-205)/12)
FOOT=lambda x,y,z:(130-z)/40
finer([[wide[0][0],wide[0][1],1400],wide[1]],3,.8,HEAD)
finer([[wide[0][0],wide[0][1],600],[-200,wide[1][1],880]],1,.7,HAND);finer([[200,wide[0][1],600],[wide[1][0],wide[1][1],880]],1,.7,HAND)
finer([wide[0],[0,wide[1][1],150]],1,.7,FOOT);finer([[0,wide[0][1],wide[0][2]],[wide[1][0],wide[1][1],150]],1,.7,FOOT)
p,f,_,_=marching_cubes(soft,.5)
out=trimesh.Trimesh(p*FINE+low,f[:,::-1],process=True)
# Their points move onto the measured surface itself.
p=np.array(out.vertices);much=np.clip(np.maximum(np.maximum((p[:,2]-1455)/30,HAND(*p.T)),FOOT(*p.T)),0,1);k=np.where(much>0)[0]
c=v.mean(1);own=v[(c[:,2]>1390)|(c[:,2]<160)|((c[:,2]<880)&(np.abs(c[:,0])>195))];many=9
near=np.concatenate([own[:,0]*a+own[:,1]*b+own[:,2]*(1-a-b) for a,b in [(i/many,j/many) for i in range(many+1) for j in range(many+1-i)]])
far,at=cKDTree(near).query(p[k],k=5,workers=-1);much=much[k]*np.clip((3-far[:,4])/1.5,0,1);p[k]+=(near[at].mean(1)-p[k])*much[:,None];out.vertices=p
if out.volume<0:out.invert()
out.export(sys.argv[2]);print(len(out.faces),out.volume/1e6,'litres')
