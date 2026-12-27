"""Draws a relief as if lit from the upper left, for a look at figures: import it, look(height,step,file)."""
import numpy as np,cv2
def look(h,step,file,k=1):
    h=np.where(h<0,0,h);g=h.T[::-1];s=cv2.GaussianBlur(g,(0,0),.7)
    gx=np.gradient(s,axis=1)/step;gy=np.gradient(s,axis=0)/step;n=np.dstack([-gx,-gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2)[...,None]
    l=np.array([-.55,-.62,.56]);l/=np.linalg.norm(l);sun=np.clip(n@l,0,1)
    # Shadows, and less light in the depths.
    lit=np.ones_like(g);t=g.copy()
    for i in range(1,int(.5/step)):
        m=np.zeros_like(g);m[i:,i:]=g[:-i,:-i]-i*step*.95;lit[m>g+.004]=.25
    air=np.clip(1-(cv2.GaussianBlur(g,(0,0),.05/step)-g)*5,.35,1.15);c=(sun*lit*.85+.28)*air
    im=np.clip(c[...,None]*np.array([198,214,224]),0,255).astype(np.uint8);cv2.imwrite(file,cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC))
