"""Studios of artists from pictures that show them at work: public/art/atelier/ID and src/ateliers/rooms.json.

python3 scripts/ateliers/studio.py FOLDER [ID ...]        needs numpy and OpenCV before version 5

FOLDER holds the pictures named in data/art/ateliers/studios.json, docs/art-and-music.md lists where they come from.
Paths with public/ are pictures of the Art section. All points are pixels of the cut picture at the given width; left
and right add space beside it, where points may lie as well, oval fills the corners of an oval portrait with its ground,
arch those above an arch of the given part of the height, stand
puts the canvas on a wooden easel, fade blends the edge of the picture with the wall over so many pixels,
dots blurs those of an engraving by so much. Writes
  room.webp    the studio, with canvas painted over in the colour of its ground (cover, or else canvas)
  front.webp   white where something stands before the canvas: hard as drawn, soft found by GrabCut near the line
and the scene for src/studio.js, with the four corners in which the painting fits on the canvas of the given ratio.
"""
import json,sys,cv2,numpy as np
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
IN=Path(sys.argv[1]);D=ROOT/'data/art/ateliers';ALL=json.load(open(D/'studios.json'));works={w['id']:w for w in json.load(open(ROOT/'public/art/art.json'))['works']}
scenes=ROOT/'src/ateliers/rooms.json';rooms=json.load(open(scenes)) if scenes.exists() else {}
def matrix(q):return cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),np.float32(q))
def at(m,x,y):p=m@np.array([x,y,1.]);return p[:2]/p[2]
def widened(i,left,right,fade):
    # The wall goes on beside the picture: its edge, blurred, and darker with the distance.
    def side(edge,n,flip):
        col=cv2.GaussianBlur(cv2.resize(edge.mean(1,keepdims=True).astype(np.float32),(1,i.shape[0])),(1,61),0).reshape(-1,1,3)
        far=np.linspace(0,1,n)[None,:,None];mean=cv2.GaussianBlur(col.reshape(-1,1,3),(1,401),0).reshape(-1,1,3)
        f=np.clip(far*4.5,0,1);r=(col*(1-f)+mean*f)*(1-.45*far)+np.random.default_rng(1).normal(0,2.2,(i.shape[0],n,1))
        r=np.clip(r,0,255).astype(np.uint8);return r[:,::-1] if flip else r
    parts=[i]
    if fade:
        # The edge of the picture passes softly into the wall.
        f=(1-np.linspace(0,1,fade)[None,:,None])**1.5;wall=lambda e:cv2.GaussianBlur(cv2.resize(e.mean(1,keepdims=True).astype(np.float32),(1,i.shape[0])),(1,61),0).reshape(-1,1,3)
        i=i.astype(np.float32)
        if left:i[:,:fade]=i[:,:fade]*(1-f)+wall(i[:,:24])*f
        if right:f=f[:,::-1];i[:,-fade:]=i[:,-fade:]*(1-f)+wall(i[:,-24:])*f
        i=parts[0]=i.round().astype(np.uint8)
    if left:parts.insert(0,side(i[:,:24],left,True))
    if right:parts.append(side(i[:,-24:],right,False))
    return np.concatenate(parts,1)
def blend(a,b,m):f=m.astype(np.float32)[...,None]/255;return (a*(1-f)+b*f).round().astype(np.uint8)
for name in sys.argv[2:] or ALL:
    c=ALL[name];f=c['file'];i=cv2.imread(str(ROOT/f if f.startswith('public/') else IN/f));h,w=i.shape[:2];x0,y0,x1,y1=c['crop']
    i=i[int(y0*h):int(y1*h),int(x0*w):int(x1*w)];W=c['width'];i=cv2.resize(i,(W,round(i.shape[0]*W/i.shape[1])),interpolation=cv2.INTER_AREA if i.shape[1]>W else cv2.INTER_CUBIC)
    if 'dots' in c:i=cv2.GaussianBlur(i,(0,0),c['dots'])
    if 'light' in c:i=np.clip(i.astype(np.float32)*c['light'],0,255).astype(np.uint8)
    if c.get('oval') or c.get('arch'):
        z=np.full(i.shape[:2],255,np.uint8);arch=round(c.get('arch',0)*i.shape[0]);b,m=i.shape[1]//2-(26 if arch else 9),i.shape[0]//2
        cv2.ellipse(z,(i.shape[1]//2,arch+26 if arch else m),(b,arch or m-9),0,0,360,0,-1)
        if arch:z[arch+26:]=0
        i=cv2.inpaint(i,cv2.dilate(z,np.ones((3,3))),5,cv2.INPAINT_TELEA)
        i=blend(i,cv2.GaussianBlur(i,(0,0),24),cv2.GaussianBlur(z,(0,0),3))
    left=c.get('left',0);i=widened(i,left,c.get('right',0),c.get('fade',0));H,W=i.shape[:2];move=lambda q:[[x+left,y] for x,y in q]
    fill=lambda q,m:cv2.fillPoly(m,[(np.float32(move(q))*16).round().astype(np.int32)],255,cv2.LINE_AA,4)
    front=np.zeros((H,W),np.uint8)
    for q in c.get('soft',[]):
        z=fill(q,np.zeros((H,W),np.uint8));n=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));g=np.full((H,W),cv2.GC_BGD,np.uint8)
        g[cv2.dilate(z,n(9))>127]=cv2.GC_PR_BGD;g[z>127]=cv2.GC_PR_FGD;g[cv2.erode(z,n(15))>127]=cv2.GC_FGD
        x,y,a,b=cv2.boundingRect(cv2.dilate(z,n(61)));s=(slice(y,y+b),slice(x,x+a));part=g[s].copy()
        cv2.grabCut(i[s].copy(),part,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
        m=np.zeros((H,W),np.uint8);m[s]=np.where((part==1)|(part==3),255,0);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,n(3));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,n(5))
        front=cv2.max(front,m)
    for q in c.get('hard',[]):front=cv2.max(front,fill(q,np.zeros((H,W),np.uint8)))
    front=cv2.GaussianBlur(front,(0,0),.8)
    if c.get('stand'):
        # Two legs, a post above and the ledge under the canvas, lit from the left.
        (ax,ay),(bx,by),(cx,cy),(dx,dy)=move(c['canvas']);wood=np.float32([int(c['stand'][k:k+2],16) for k in (5,3,1)]);w0=bx-ax;low=max(cy,dy)
        at2=lambda t,y:[ax+w0*t,y]
        for q in ([at2(.47,ay-H*.09),at2(.53,ay-H*.09),at2(.53,ay+30),at2(.47,ay+30)],[at2(.16,low-20),at2(.215,low-20),at2(.13,H+9),at2(.07,H+9)],[at2(.785,low-20),at2(.84,low-20),at2(.93,H+9),at2(.87,H+9)],[[dx-w0*.03,dy-2],[cx+w0*.03,cy-2],[cx+w0*.03,cy+17],[dx-w0*.03,dy+17]]):
            m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[(np.float32(q)*16).round().astype(np.int32)],255,cv2.LINE_AA,4)
            i=blend(i,(i*.4).astype(np.uint8),cv2.min(cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,7],[0,1,6]]),(W,H)),(0,0),6),255-front))
            grain=cv2.GaussianBlur(np.random.default_rng(5).normal(0,40,(H,W)).astype(np.float32),(0,0),sigmaX=.8,sigmaY=9)[...,None]
            edge=cv2.GaussianBlur(m,(0,0),3).astype(np.float32)[...,None]/255
            i=blend(i,np.clip(wood*(.45+.6*edge)+grain,0,255).astype(np.uint8),cv2.min(m,255-front))
    # The canvas, with its shadow where it was added beside the picture.
    cover=fill(c.get('cover',c['canvas']),np.zeros((H,W),np.uint8));rng=np.random.default_rng(3)
    if left or c.get('right'):i=blend(i,(i*.35).astype(np.uint8),cv2.min(cv2.GaussianBlur(cv2.warpAffine(cover,np.float32([[1,0,7],[0,1,9]]),(W,H)),(0,0),12),255-front))
    colour=np.float32([int(c['prime'][k:k+2],16) for k in (5,3,1)])*np.float32(c['tone'][::-1])
    cloud=cv2.resize(rng.normal(0,1,(9,9)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*5+rng.normal(0,3,(H,W)).astype(np.float32)
    ground=np.clip(colour[None,None]*(1+cloud[...,None]/110),0,255).astype(np.uint8)
    i=blend(i,ground,cv2.min(cv2.GaussianBlur(cover,(0,0),.7),255-front))
    s=works[c['work']]['s'];own=s[0]/s[1];r=c['ratio'];u=min(1,own/r);v=min(1,r/own);k=.985 if min(u,v)<1 else .97;u*=k;v*=k
    m=matrix(move(c['canvas']));a,b=(1-u)/2,(1-v)*c.get('align',.5);quad=[at(m,x,y) for x,y in ((a,b),(a+u,b),(a+u,b+v),(a,b+v))]
    out=ROOT/'public/art/atelier'/name;out.mkdir(parents=True,exist_ok=True)
    cv2.imwrite(str(out/'room.webp'),i,[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(str(out/'front.webp'),front,[cv2.IMWRITE_WEBP_QUALITY,70])
    scene=dict(size=[W,H],quad=[[round(float(v),1) for v in p] for p in quad],tone=c['tone']);pts=quad[:]
    if 'fall' in c:scene['fall']=c['fall']
    if 'arm' in c:
        arm=move(c['arm']);scene['arm']=dict(points=arm,width=c['armWidth'],reach=c['reach']);pts+=arm
    xs,ys=[p[0] for p in pts],[p[1] for p in pts];wide=max(max(xs)-min(xs),(max(ys)-min(ys))*1.02)*1.22
    scene['room']=c.get('room') or [round(W/2),round(H/2),W]
    scene['easel']=[round(float((min(xs)+max(xs))/2)),round(float((min(ys)+max(ys))/2)),round(float(min(wide,W)))]
    rooms[name]=scene;print(name,W,H,sum(p.stat().st_size for p in out.iterdir())//1024,'KB')
scenes.write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in sorted(rooms.items()))+'\n}\n')
