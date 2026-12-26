"""The parts of the paintings that grow on the easels: parts.png in public/art/atelier/ID, src/ateliers/outlines/ID.json.

python3 scripts/ateliers/parts.py [ID ...]        needs numpy and OpenCV before version 5

data/art/ateliers/regions.json gives rough polygons of each part in hundredths of width and height, later ones over
earlier ones. A watershed takes them to the edges in the picture. What no polygon covers is 'ground'. The grey of a part is
20 times its place in the list, ground is 0. The outline for the drawing under the paint comes from the strongest edges.
"""
import json,sys,cv2,numpy as np
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];D=ROOT/'data/art/ateliers'
regions=json.load(open(D/'regions.json'));studios=json.load(open(D/'studios.json'));lines=ROOT/'src/ateliers/outlines';lines.mkdir(exist_ok=True)
E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
for name in sys.argv[1:] or regions:
    picture=cv2.imread(str(ROOT/'public/art/works'/(studios[name]['work']+'.webp')));W=600;H=round(picture.shape[0]*W/picture.shape[1])
    p=cv2.resize(picture,(W,H),interpolation=cv2.INTER_AREA);top=np.zeros((H,W),np.uint8)
    for i,polygons in enumerate(regions[name].values(),1):
        for q in polygons:cv2.fillPoly(top,[(np.float32(q).reshape(-1,2)*[W/100,H/100]).round().astype(np.int32)],i)
    marks=np.zeros((H,W),np.int32)
    for i in range(len(regions[name])+1):
        z=(top==i).astype(np.uint8);inner=cv2.erode(cv2.copyMakeBorder(z,9,9,9,9,cv2.BORDER_REPLICATE),E(13))[9:-9,9:-9]
        # Thin parts would vanish.
        n,l=cv2.connectedComponents(z)
        for k in range(1,n):
            if not inner[l==k].any():inner|=cv2.erode((l==k).astype(np.uint8),E(3))
        marks[inner>0]=i+1
    done=cv2.watershed(cv2.bilateralFilter(p,9,40,7),marks);u=np.where(done<1,0,done).astype(np.uint8)
    u=np.where(u==0,cv2.dilate(u,E(3)),u);u[u==0]=1;u=cv2.medianBlur(u,5)
    out=ROOT/'public/art/atelier'/name;out.mkdir(parents=True,exist_ok=True);cv2.imwrite(str(out/'parts.png'),(u-1)*20,[cv2.IMWRITE_PNG_COMPRESSION,9])
    g=cv2.GaussianBlur(cv2.createCLAHE(2,(6,6)).apply(cv2.cvtColor(p,cv2.COLOR_BGR2GRAY)),(0,0),2.6);t=np.median(g)
    edges=cv2.Canny(g,14,38);edges[:4]=edges[-4:]=0;edges[:,:4]=edges[:,-4:]=0
    # Follow each edge from end to end.
    left={(int(y),int(x)) for y,x in zip(*np.nonzero(edges))};paths=[]
    near=[(0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]
    ends=[q for q in left if sum((q[0]+a,q[1]+b) in left for a,b in near)==1]
    for start in ends+sorted(left):
        if start not in left:continue
        path=[start];left.discard(start)
        while True:
            y,x=path[-1];step=next(((y+a,x+b) for a,b in near if (y+a,x+b) in left),None)
            if step is None:break
            path.append(step);left.discard(step)
        if len(path)>34:paths.append(path)
    paths=sorted(paths,key=len,reverse=True)[:70];rows=[]
    for path in paths:
        q=cv2.approxPolyDP(np.int32([[x,y] for y,x in path]).reshape(-1,1,2),1.5,False).reshape(-1,2);rows.append([round(float(v)/(H if k%2 else W),3) for k,v in enumerate(q.ravel())])
    rows.sort(key=lambda r:(int(r[1]*4),r[0]))
    (lines/(name+'.json')).write_text(json.dumps(rows,separators=(',',':')).replace('],[','],\n[')+'\n')
    print(name,len(rows),(out/'parts.png').stat().st_size//1024,(lines/(name+'.json')).stat().st_size//1024)
