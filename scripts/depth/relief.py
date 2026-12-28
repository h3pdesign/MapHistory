"""Turns a painting into layers with depth for the lessons in src/depths. See docs/art-and-music.md, "Into the depth".

Depth is given as nearness q: 1 is the plane of the canvas, 1/2 twice as far from the eye of the painter, 0 infinitely far.
A flat surface in space is linear in q over the picture, so three points are enough for a wall, a floor or a table top.
"""
import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import cg

root=Path(__file__).resolve().parents[2]
HALF=2

class Painting:
    def __init__(self,work,eye,far):
        """eye: the vanishing point in pixels. far: how far the eye is from the canvas, in widths of the picture."""
        self.img=np.array(Image.open(root/f'public/art/works/{work}.webp').convert('RGB'))
        self.work,self.eye,self.far=work,eye,far
        self.h,self.w=self.img.shape[:2]
        self.y,self.x=np.mgrid[0:self.h:HALF,0:self.w:HALF].astype(np.float32)
        self.layers=[]
    def poly(self,*rings,soft=1.2):
        """A mask in full size from outlines."""
        big=np.zeros((self.h,self.w),np.uint8)
        cv2.fillPoly(big,[np.round(np.array(r,float)*16).astype(np.int32) for r in rings],255,cv2.LINE_AA,4)
        return cv2.GaussianBlur(big,(0,0),soft).astype(np.float32)/255 if soft else big.astype(np.float32)/255
    def snap(self,mask,band=9,rounds=4):
        """Moves the edge of a mask to the edge in the picture."""
        k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*band+1,)*2);m=(mask>.5).astype(np.uint8)
        inside,outside=cv2.erode(m,k,borderValue=1),1-cv2.dilate(m,k)
        g=np.where(m,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8);g[inside>0]=cv2.GC_FGD;g[outside>0]=cv2.GC_BGD
        ys,xs=np.where(outside==0);a,b,c,d=max(0,ys.min()-40),ys.max()+40,max(0,xs.min()-40),xs.max()+40
        part=g[a:b,c:d].copy();cv2.grabCut(cv2.cvtColor(self.img,cv2.COLOR_RGB2BGR)[a:b,c:d],part,None,np.zeros((1,65)),np.zeros((1,65)),rounds,cv2.GC_INIT_WITH_MASK)
        out=np.zeros_like(m);out[a:b,c:d]=np.isin(part,(1,3))
        out=cv2.medianBlur(out*255,7)
        return cv2.GaussianBlur(out,(0,0),1.1).astype(np.float32)/255
    def small(self,mask):return cv2.resize(mask,(self.x.shape[1],self.x.shape[0]),interpolation=cv2.INTER_AREA)
    def plane(self,*points):
        """Nearness of the flat surface through three points (x,y,q)."""
        p=np.array(points,float);a,b,c=np.linalg.solve(np.c_[p[:,:2],np.ones(3)],p[:,2])
        return (a*self.x+b*self.y+c).astype(np.float32)
    def round(self,mask,full=1.,most=None):
        """How far a rounded body of this outline swells, in pixels: a disc becomes half a ball. most cuts off broad shapes."""
        m=self.small(mask)>.5;h,w=m.shape
        # Beyond the edge of the picture the body goes on.
        ids=-np.ones((h,w),int);ids[m]=np.arange(m.sum());n=int(m.sum());ys,xs=np.where(m);rows,cols,vals=[],[],[]
        diag=np.full(n,4.)
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
            Y,X=ys+dy,xs+dx;out=(Y<0)|(Y>=h)|(X<0)|(X>=w);diag[out]-=1
            near=np.where(out,-1,ids[Y.clip(0,h-1),X.clip(0,w-1)]);ok=near>=0
            rows.append(np.where(ok)[0]);cols.append(near[ok]);vals.append(-np.ones(ok.sum()))
        rows.append(np.arange(n));cols.append(np.arange(n));vals.append(diag)
        A=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),(n,n)).tocsr()
        d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)[m]
        u,_=cg(A,np.full(n,4.),x0=d*d,rtol=1e-3,maxiter=900)
        out=np.zeros((h,w),np.float32);out[m]=np.sqrt(np.maximum(u,0))*HALF
        if most:out=most*np.tanh(out/most)
        return out*full
    def nearer(self,q,pixels):
        """Brings a surface nearer by so many pixels, measured at its own distance."""
        return q/np.maximum(.2,1-pixels/self.w*1/self.far)
    def join(self,parts,smooth=2.):
        """The nearest of several (mask,q), with soft seams."""
        out=np.zeros_like(self.x);any_=np.zeros_like(self.x)
        for mask,q in parts:
            m=self.small(mask)
            out=np.where(m>.5,np.maximum(out,q),out);any_=np.maximum(any_,m)
        inside=(any_>.5).astype(np.float32)
        return cv2.GaussianBlur(out*inside,(0,0),smooth)/np.maximum(cv2.GaussianBlur(inside,(0,0),smooth),1e-3),any_>.5
    def layer(self,name,q,mask=None,fill=None,parts=None,light=False,bump=0.,soft=False):
        """mask: where the layer is solid. fill: pixels that something nearer hides, painted over. parts: outlines of one colour each, for the light."""
        img=self.img.copy()
        if fill is not None:img=fill
        alpha=np.ones((self.h,self.w),np.float32) if mask is None else mask
        # What no part covers takes the depth of the nearest one.
        solid=self.small(alpha)>.5
        if isinstance(q,tuple):q,covered=q;solid=solid&(cv2.erode(covered.astype(np.uint8),np.ones((5,5)),borderValue=1)>0)
        q=spread(q.astype(np.float32),solid)
        self.layers.append(dict(name=name,q=q,alpha=alpha,img=img,parts=parts or [],light=light,bump=bump,soft=soft,whole=mask is None))
    def save(self,id):
        out=root/f'public/art/depth/{id}';out.mkdir(parents=True,exist_ok=True)
        lo=min(l['q'][self.small(l['alpha'])>.5].min() for l in self.layers);hi=max(l['q'][self.small(l['alpha'])>.5].max() for l in self.layers)
        about=dict(size=[self.w,self.h],eye=self.eye,far=self.far,near=[float(lo),float(hi)],layers=[])
        for l in self.layers:
            size=(self.w,self.h);a=l['alpha']
            img=l['img'] if l['whole'] else bleed(l['img'],a)
            rgba=Image.fromarray(img) if l['whole'] else Image.fromarray(np.dstack([img,(a*255).astype(np.uint8)]))
            rgba.save(out/f"{l['name']}.webp",quality=84,method=6,alpha_quality=80,exact=True)
            # 16 bits of nearness in red and green.
            wide=360;tall=round(wide*self.h/self.w);q=cv2.resize(l['q'],(wide,tall),interpolation=cv2.INTER_AREA)
            v=np.clip((q-lo)/(hi-lo)*65535,0,65535).astype(np.uint16);v[cv2.dilate(cv2.resize(a,(wide,tall),interpolation=cv2.INTER_AREA),np.ones((9,9)))<.02]=0
            Image.fromarray(np.dstack([v>>8,v&255,np.zeros_like(v)]).astype(np.uint8)).save(out/f"{l['name']}-q.png",optimize=True)
            if l['light']:
                n=self.normals(l);Image.fromarray(n).save(out/f"{l['name']}-n.webp",quality=88,method=6)
                Image.fromarray(self.unlit(l,img)).save(out/f"{l['name']}-c.webp",quality=80,method=6)
            about['layers'].append(dict(name=l['name'],**({'light':1} if l['light'] else {}),**({'whole':1} if l['whole'] else {}),**({'soft':1} if l['soft'] else {})))
        (out/'about.json').write_text(json.dumps(about,separators=(',',':')))
        print(id,sum(f.stat().st_size for f in out.iterdir())//1024,'KB')
    def space(self,q):
        d=self.far/np.maximum(q,.02);f=self.far*self.w
        return np.dstack([(self.x-self.eye[0])/f*d,-(self.y-self.eye[1])/f*d,-d])
    def normals(self,l):
        q=l['q']
        if l['bump']:
            grey=cv2.cvtColor(l['img'],cv2.COLOR_RGB2GRAY).astype(np.float32)/255;grey=cv2.resize(grey,(q.shape[1],q.shape[0]),interpolation=cv2.INTER_AREA)
            high=cv2.GaussianBlur(grey,(0,0),1.2)-cv2.GaussianBlur(grey,(0,0),7)
            q=self.nearer(q,np.clip(high,-.12,.12)*l['bump'])
        p=self.space(q);dx,dy=np.gradient(p,axis=1),np.gradient(p,axis=0);n=np.cross(dy,dx);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9
        # Every surface looks towards the eye.
        n*=np.where((n*p).sum(2,keepdims=True)>0,-1,1)
        n[cv2.dilate((self.small(l['alpha'])>.02).astype(np.uint8),np.ones((13,13)))==0]=(0,0,1)
        return ((n*.5+.5)*255).round().astype(np.uint8)
    def unlit(self,l,img):
        """The colours without the light of the painter: broad changes of brightness are evened out within each part."""
        small=cv2.resize(img,(self.x.shape[1],self.x.shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255;lin=small**2.2
        lum=lin@np.array([.21,.72,.07],np.float32);out=lin.copy();left=np.ones_like(lum)
        for mask,*how in l['parts']:
            m=self.small(mask);inside=(m>.5).astype(np.float32)
            blur=how[0] if how else 16
            low=cv2.GaussianBlur(np.log(lum+.004)*inside,(0,0),blur)/np.maximum(cv2.GaussianBlur(inside,(0,0),blur),1e-3)
            mid=np.log(how[1]) if len(how)>1 else np.percentile(np.log(lum+.004)[inside>0],68)
            gain=np.exp(np.clip((mid-low)*.92,-1.6,2.4))
            soft=cv2.GaussianBlur(inside,(0,0),1.)[...,None]
            # Dark places keep little colour. What they lack comes from the whole part.
            mean=(lin*inside[...,None]).sum((0,1))/inside.sum();mean=mean/(mean@np.array([.21,.72,.07]));grey=(lum*gain)[...,None]*mean
            keep=np.clip(lum/.03,0,1)[...,None];new=lin*gain[...,None];new=new*keep+grey*(1-keep)
            out=out*(1-soft)+new*soft
        return (np.clip(out,0,1)**(1/2.2)*255).astype(np.uint8)

def spread(q,solid):
    """Carries the depth of a layer beyond its edge, so that the mesh does not bend there."""
    if solid.all():return q
    _,lab=cv2.distanceTransformWithLabels((~solid).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(solid);table=np.zeros(lab.max()+1,np.float32);table[lab[ys,xs]]=q[ys,xs];far=table[lab]
    soft=cv2.GaussianBlur(np.where(solid,q,far),(0,0),3);return np.where(solid,q,soft).astype(np.float32)
def dark(img,low,high):
    """1 where the picture is darker than low, 0 where lighter than high."""
    g=cv2.cvtColor(img,cv2.COLOR_RGB2GRAY).astype(np.float32);return np.clip((high-g)/(high-low),0,1)
def bleed(img,alpha):
    solid=alpha>.6;_,lab=cv2.distanceTransformWithLabels((~solid).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    # From a little inside the edge, so that no background shows in the seam.
    core=cv2.erode(solid.astype(np.uint8),np.ones((3,3)),borderValue=1)>0
    _,lab=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.where(core);table=np.zeros((lab.max()+1,3),np.uint8);table[lab[ys,xs]]=img[ys,xs]
    out=np.where(core[...,None],img,table[lab]);far=cv2.distanceTransform((~core).astype(np.uint8),cv2.DIST_L2,5)>14
    out[far]=out[core].mean(0) if core.any() else 0
    return out.astype(np.uint8)
def paint_over(img,hole,grain=1.,seed=1,grow=5):
    """Fills what stood in front from the colours around it, first broad, then fine, with the grain of the paint."""
    hole=cv2.dilate((hole>.02).astype(np.uint8),np.ones((2*grow+1,)*2))>0
    f=img.astype(np.float32);levels=[(f*(~hole)[...,None],(~hole).astype(np.float32))]
    while max(levels[-1][1].shape)>1:
        a,b=levels[-1];s=(max(1,b.shape[1]//2),max(1,b.shape[0]//2));levels.append((cv2.resize(a,s,interpolation=cv2.INTER_AREA),cv2.resize(b,s,interpolation=cv2.INTER_AREA)))
    a,b=levels[-1];out=a/np.maximum(b,1e-3)[...,None]
    for a,b in levels[-2::-1]:
        up=cv2.resize(out,(b.shape[1],b.shape[0]),interpolation=cv2.INTER_CUBIC);k=np.clip(b*1.,0,1)[...,None];out=a+up*(1-k)
    smooth=cv2.GaussianBlur(out,(0,0),6)
    fine=f-cv2.GaussianBlur(f,(0,0),3);known=fine[~hole];std=np.minimum(known.std(0),7)
    noise=np.random.default_rng(seed).normal(0,1,(img.shape[0],img.shape[1],1)).astype(np.float32);noise=cv2.GaussianBlur(noise,(0,0),.9)[...,None]*2.4
    
    return np.clip(np.where(hole[...,None],smooth+noise*std*grain,f),0,255).astype(np.uint8)
