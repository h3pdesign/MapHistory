"""Reliefs with many figures: compose() puts them into one height map, finish() turns it into the two pictures that src/sculptures/kit.js loads."""
import os
os.environ.setdefault('OMP_NUM_THREADS','1')
import cv2
import numpy as np

def finish(h,step,deep,size):
    """Height with the top row first: directions, light in the depths, and the height at half the size."""
    h=h[::-1];r=np.random.default_rng(1)
    # The marble is worn: tiny unevenness everywhere, a few pits.
    grain=sum(cv2.resize(r.normal(size=(h.shape[0]//d+2,h.shape[1]//d+2)).astype(np.float32),(h.shape[1],h.shape[0]),interpolation=cv2.INTER_CUBIC)*a for d,a in ((3,.00035),(9,.0007),(40,.0012)))
    g=cv2.GaussianBlur(h,(0,0),1.1)+grain;gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3)/8/step;gy=-cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)/8/step
    # Steep edges would only make flicker.
    l=np.sqrt(gx*gx+gy*gy);c=np.minimum(1,2.2/np.maximum(l,1e-6));n=np.dstack([-gx*c,-gy*c,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2)[...,None]
    air=np.ones_like(h)
    for s,k in ((.02,2.6),(.06,2.),(.16,1.1)):air-=np.clip(cv2.GaussianBlur(h,(0,0),s/step)-h,0,.2)*k
    small=lambda a:cv2.resize(a,size,interpolation=cv2.INTER_AREA);n=small(n);n/=np.linalg.norm(n,axis=2)[...,None]
    return np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.clip(small(air),.12,1)]),cv2.resize(cv2.GaussianBlur(h,(0,0),1.5),(size[0]//2,size[1]//2),interpolation=cv2.INTER_AREA)/deep
def compose(jobs,sculpt,size,step,deep,pool):
    """jobs are (panel,x,y,scale,front,turned,…): the middle of the figure on the ground of its volume goes to x,y in metres. sculpt(job) gives its height map, x to the right and y up, 2.6 wide."""
    panels={}
    for job,h in pool.imap_unordered(sculpt,jobs):
        panel,x,y,scale,front,turned=job[:6];w=panels.setdefault(panel,np.zeros((round(size[1]/step),round(size[0]/step)),np.float32));h=h.T
        if turned:h=h[:,::-1]
        solid=h>-.5;to=(max(1,round(h.shape[1]*scale)),max(1,round(h.shape[0]*scale)))
        if scale!=1:h=cv2.resize(np.where(solid,h,0),to,interpolation=cv2.INTER_AREA);solid=cv2.resize(solid.astype(np.float32),to,interpolation=cv2.INTER_AREA)>.6
        # Farther back the figures are flatter.
        h=np.where(solid,np.maximum(h*scale+front,.004),0);a=round((x-1.3*scale)/step);b=round(y/step)
        l,r,u,o=max(0,a),min(w.shape[1],a+h.shape[1]),max(0,b),min(w.shape[0],b+h.shape[0])
        if l<r and u<o:w[u:o,l:r]=np.maximum(w[u:o,l:r],h[u-b:o-b,l-a:r-a])
    # What stands out farthest is pressed flat, but keeps its shape.
    return {k:deep*np.tanh(w/deep) for k,w in panels.items()}
