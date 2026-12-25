"""The maps beside the artists at work, public/art/atelier/world.webp, europe.webp and holland.webp.

python3 scripts/atelier_maps.py        needs numpy and OpenCV before version 5

Paints the relief tiles of public/earth in the colours of old paper. holland.webp has the coast and lakes of 1665 from
public/netherlands/map.json. src/atelier.js holds the edges of each map.
"""
import json,re,cv2,numpy as np
from pathlib import Path
R=str(Path(__file__).resolve().parents[1]/'public')+'/'
L=json.load(open(R+'earth/index.json'))
if isinstance(L,dict):L=next(v for v in L.values() if isinstance(v,list) and isinstance(v[0],dict))
def st(lv,w,s,e,n):
    l=L[lv];z=l['size'];T=1084
    W=round((e-w)/z*T);H=round((n-s)/z*T);A=np.full((H,W),140,np.uint8);B=np.zeros((H,W),np.uint8)
    for t in l['tiles']:
        a,b=map(int,re.match(r'(-?\d+)-(-?\d+)$',t).groups());x=l['west']+a*z;y=l['north']-b*z
        if x+z<=w or x>=e or y<=s or y-z>=n:continue
        im=cv2.imread(R+f'earth/{lv}-{t}.webp',0);px,py=round((x-w)/z*T),round((n-y)/z*T)
        for src,dst in((im[:1084],A),(im[1084:],B)):
            x0,y0=max(0,px),max(0,py);x1,y1=min(W,px+1084),min(H,py+1084)
            dst[y0:y1,x0:x1]=src[y0-py:y1-py,x0-px:x1-px]
    return A,B
def paint(A,B,size,gain):
    A=cv2.resize(A,size,interpolation=cv2.INTER_AREA).astype(np.float32);B=cv2.resize(B,size,interpolation=cv2.INTER_AREA).astype(np.float32)/255
    land=np.array([205,224,232],np.float32);sea=np.array([203,190,168],np.float32)
    s=(A-140)/140*gain
    m=B[...,None];c=sea*(1-m)*(1+s[...,None]*.25)+land*m*(1+s[...,None])
    edge=np.clip(1-abs(B-.5)*2,0,1)[...,None]*.45
    return np.clip(c*(1-edge)+np.array([120,110,95])*edge,0,255).astype(np.uint8)
A,B=st(0,-130,-50,130,76);
cv2.imwrite(R+'art/atelier/world.webp',paint(A,B,(3200,round(3200*126/260)),1.1),[cv2.IMWRITE_WEBP_QUALITY,74])
A,B=st(2,-12,34,42,61)
cv2.imwrite(R+'art/atelier/europe.webp',paint(A,B,(3000,1500),1.2),[cv2.IMWRITE_WEBP_QUALITY,70])
w,s,e,n=2.6,51.1,6.6,53.5
A,B=st(4,w,s,e,n);A=cv2.resize(A,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC);B=cv2.GaussianBlur(cv2.resize(B,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC),(0,0),2.2);B=np.clip((B.astype(np.float32)-128)*4+128,0,255).astype(np.uint8);H,W=A.shape
d=json.load(open(R+'netherlands/map.json'))
def rings(c):
    out=[]
    for r in c[3]:
        p=np.cumsum(np.array(r).reshape(-1,2),0)/1000;out.append(np.stack([(p[:,0]-w)/(e-w)*W,(n-p[:,1])/(n-s)*H],1).round().astype(np.int32))
    return out
for c in d['coasts']:
    if c[0]<=1665<=c[1]:
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,rings(c),255);B=np.where(m>0,255*c[2],B).astype(np.uint8)
cv2.imwrite(R+'art/atelier/holland.webp',paint(A,B,(2800,round(2800*(n-s)/(e-w))),1.4),[cv2.IMWRITE_WEBP_QUALITY,78])
