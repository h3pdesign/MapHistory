"""Vermeer at work on the Girl with a Pearl Earring: public/art/atelier/vermeer-girl.

python3 scripts/ateliers/vermeer_girl.py FOLDER        needs numpy and OpenCV before version 5

FOLDER holds two pictures from Wikimedia Commons, both in the public domain, 1920 pixels wide:
  art.jpg    Jan Vermeer - The Art of Painting - Google Art Project.jpg
  girl.jpg   1665 Girl with a Pearl Earring.jpg
Writes the studio without the painter (room), the painter without his right arm, the hand, the painting (work), the
painting without cracks, pearl, eyes and mouth (fresh) and its parts, outlined in data/art/ateliers/vermeer-girl.json.
"""
import json,sys,cv2,numpy as np
from pathlib import Path
IN,ROOT=Path(sys.argv[1]),Path(__file__).resolve().parents[2]
O=str(ROOT/'public/art/atelier/vermeer-girl')+'/'
K=1920/1683
a=cv2.imread(str(IN/'art.jpg'))
X0,Y0,X1,Y1=880,700,1840,1640
edge=1672
def S(v):return int(round(v*K))
# widen to the right by a mirrored, darker strip
base=a[:, :S(edge)]
need=S(X1)-S(edge)+2
ext=np.concatenate([base,base[:,::-1][:,:need]],1)
P=lambda pts:np.array([[x*K,y*K] for x,y in pts],np.float32).round().astype(np.int32)
C2=lambda pts:[(1240+x/4,1000+y/4) for x,y in pts]
def mask(pts,grow=0,soft=0,shape=ext.shape[:2]):
    m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[P(p) for p in pts],255)
    if grow>0:m=cv2.dilate(m,np.ones((grow,grow),np.uint8))
    if soft:m=cv2.GaussianBlur(m,(0,0),soft)
    return m
def over(dst,src,m):
    f=(m.astype(np.float32)/255)[...,None];return (dst*(1-f)+src*f).round().astype(np.uint8)
def moved(img,dx,dy):
    M=np.float32([[1,0,dx*K],[0,1,dy*K]]);return cv2.warpAffine(img,M,(img.shape[1],img.shape[0]),borderMode=cv2.BORDER_REPLICATE)
left=[(1233,752),(1271,752),(1247,870),(1205,870)];right=[(1363,749),(1404,747),(1466,1000),(1418,1000)];bar=[(1255,826),(1385,824),(1395,868),(1248,874)];post=[(1318,870),(1349,870),(1364,1000),(1329,1000)]
posts=[left,right,bar,post]
# the red end of the painter's stick, which the mirrored strip would repeat
dot=mask([[(1500,985),(1534,985),(1534,1024),(1500,1024)]],0,1)
ext=over(ext,moved(ext,0,-46),mask([[(1509,985),(1534,985),(1534,1024),(1509,1024)]],0,1))
w0=S(edge);ext[:,w0:]=ext[:,:w0][:,::-1][:,:need]
bg=ext.copy()
# the map on the wall goes on where the easel stood
bg=over(bg,moved(ext,300,60),mask([left,bar,post],11,2))
bg=over(bg,moved(ext,440,20),mask([right],11,2))
# the easel under the wider canvas
D=132
# what his cap hides goes on along the wood
wood=ext.copy()
cap=mask([[(1090,960),(1105,860),(1140,838),(1215,842),(1275,872),(1326,920),(1322,1040),(1090,1040)]],3,1)
wood=over(wood,moved(ext,-17,70),cv2.min(cap,mask([left],3)))
wood=over(wood,moved(ext,-50,0),cv2.min(cap,mask([bar],3)))
easel=cv2.max(mask([left,right,bar],0,.8),cv2.min(mask([post],0,.8),255-cap))
bg=over(bg,moved(wood,D,0),moved(easel,D,0))
# painter without his right arm
arm=C2([(500,470),(440,360),(424,320),(430,288),(468,252),(520,248),(590,278),(640,318),(668,378),(666,440),(645,500),(625,532),(650,528),(700,545),(800,560),(870,584),(902,640),(892,740),(868,830),(850,900),(792,962),(780,990),(650,1015),(560,1022),(480,1032),(430,1016),(368,996),(358,950),(338,918),(345,860),(330,840),(420,640),(520,560)])
g=np.full(ext.shape[:2],cv2.GC_BGD,np.uint8)
body=[(1100,870),(1140,843),(1215,850),(1270,880),(1318,925),(1316,955),(1290,965),(1283,1010),(1300,1050),(1330,1078),(1362,1115),(1375,1140),(1345,1175),(1312,1208),(1290,1240),(1275,1328),(1320,1351),(1379,1391),(1408,1437),(1419,1485),(1411,1539),(1420,1590),(1440,1620),(1440,1700),(985,1700),(1010,1560),(965,1540),(935,1440),(950,1350),(1010,1295),(1035,1280),(990,1270),(955,1235),(965,1170),(1000,1090),(1040,1040),(1100,1000),(1110,950)]
bm=mask([body]);g[cv2.dilate(bm,np.ones((25,25),np.uint8))>0]=cv2.GC_PR_BGD;g[bm>0]=cv2.GC_PR_FGD;g[cv2.erode(bm,np.ones((25,25),np.uint8))>0]=cv2.GC_FGD
off=mask([arm+[]]);line=mask([[(1286,1230),(1520,1230),(1520,1440),(1414,1437),(1383,1388),(1322,1346),(1277,1322)],C2([(520,560),(420,640),(290,830),(400,1100),(1000,1100),(1000,200),(500,200),(500,470)])]);g[line>0]=cv2.GC_BGD
y0,y1,x0,x1=S(800),S(1720),S(900),S(1500)
sub=ext[y0:y1,x0:x1].copy();gs=g[y0:y1,x0:x1].copy()
cv2.grabCut(sub,gs,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
m=np.zeros(ext.shape[:2],np.uint8);m[y0:y1,x0:x1]=np.where((gs==1)|(gs==3),255,0)
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m);m=np.where(l==1+st[1:,4].argmax(),255,0).astype(np.uint8)
m[line>0]=0
bodyA=cv2.GaussianBlur(cv2.erode(m,np.ones((2,2),np.uint8)),(0,0),1)
# ledge of the easel, longer than before
r=ext[S(1433):S(1447),S(1425):S(1590)];r=cv2.resize(r,(S(1742)-S(1300),r.shape[0]));bg[S(1433):S(1433)+r.shape[0],S(1300):S(1300)+r.shape[1]]=r
# evening falls to the right
w=bg.shape[1];xs=np.clip((np.arange(w)/K-1560)/300,0,1);bg=(bg*(1-.6*xs[None,:,None])).astype(np.uint8)
# the wall behind him, for when he leans over
sm=cv2.resize(bg,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);hole=cv2.resize(cv2.dilate(m,np.ones((29,29),np.uint8)),(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST)
wall=cv2.resize(cv2.inpaint(sm,hole,5,cv2.INPAINT_TELEA),(bg.shape[1],bg.shape[0]),interpolation=cv2.INTER_CUBIC)
noise=np.random.default_rng(1).normal(0,3,bg.shape[:2])[...,None]
wall=np.clip(wall+noise,0,255).astype(np.uint8)
bg=over(bg,wall,cv2.GaussianBlur(cv2.dilate(m,np.ones((21,21),np.uint8)),(0,0),3))
crop=lambda i:i[S(Y0):S(Y1),S(X0):S(X1)]
cv2.imwrite(O+'room.webp',crop(bg),[cv2.IMWRITE_WEBP_QUALITY,84])
cv2.imwrite(O+'painter.webp',np.dstack([crop(ext),crop(bodyA)]),[cv2.IMWRITE_WEBP_QUALITY,86])
armA=mask([arm],0,1.0)
bx=(S(1320),S(1055),S(1470),S(1262));sl=(slice(bx[1],bx[3]),slice(bx[0],bx[2]))
cv2.imwrite(O+'hand.webp',np.dstack([ext[sl],armA[sl]]),[cv2.IMWRITE_WEBP_QUALITY,88])
# the painting
G=cv2.imread(str(IN/'girl.jpg'));W=1440;H=round(G.shape[0]*W/G.shape[1]);G=cv2.resize(G,(W,H),interpolation=cv2.INTER_AREA)
cv2.imwrite(O+'work.webp',G,[cv2.IMWRITE_WEBP_QUALITY,82])
R=json.load(open(ROOT/'data/art/ateliers/vermeer-girl.json'));q=720/1081;h=round(H/2);s=cv2.resize(G,(720,h),interpolation=cv2.INTER_AREA)
names=list(R);mk=np.zeros((h,720),np.int32);allm=np.zeros((h,720),np.uint8)
order=['skin','jacket','collar','blue','yellow','tail'];polys={}
for i,nm in enumerate(order,2):
    z=np.zeros((h,720),np.uint8);cv2.fillPoly(z,[(np.array(R[nm])*q).round().astype(np.int32)],255);polys[nm]=z;allm|=z
    mk[(cv2.erode(z,np.ones((13,13),np.uint8))>0)]=i
mk[cv2.dilate(allm,np.ones((13,13),np.uint8))==0]=1
ws=cv2.watershed(cv2.bilateralFilter(s,9,40,7),mk.copy())
lab=ws.astype(np.float32);bad=(ws<1).astype(np.uint8)
u=np.where(ws<1,0,ws).astype(np.uint8);u=np.where(bad>0,cv2.dilate(u,np.ones((3,3),np.uint8)),u);u[u==0]=1
u=cv2.medianBlur(u,5)
cv2.imwrite(O+'parts.png',(u-1)*30)
# as it left the studio: without the cracks of age, and still without the pearl, eyes and mouth soft
med=cv2.medianBlur(G,9);d=np.abs(cv2.cvtColor(G,cv2.COLOR_BGR2GRAY).astype(int)-cv2.cvtColor(med,cv2.COLOR_BGR2GRAY)).astype(np.uint8)
part=cv2.resize(u,(W,H),interpolation=cv2.INTER_NEAREST)
lim=np.full((H,W),60,np.uint8);lim[(part==1)|(part==2)|(part==4)]=3;lim[(part==5)|(part==3)]=7
crack=cv2.GaussianBlur(cv2.dilate(((d>lim)*255).astype(np.uint8),np.ones((3,3),np.uint8)),(0,0),.8)
F=over(G,med,crack);k=W/1081
flat=cv2.bilateralFilter(F,9,14,5);F=np.where(((part==1)|(part==2))[...,None],flat,F)
z=np.zeros((H,W),np.uint8);cv2.ellipse(z,(int(679*k),int(700*k)),(int(33*k),int(38*k)),0,0,360,255,-1);F=cv2.inpaint(F,z,9,cv2.INPAINT_TELEA)
soft=cv2.GaussianBlur(F,(0,0),7);e=np.zeros((H,W),np.uint8)
for x,y,rx,ry in((372,480,40,30),(492,503,45,32),(415,680,58,40)):cv2.ellipse(e,(int(x*k),int(y*k)),(int(rx*k),int(ry*k)),0,0,360,255,-1)
F=over(F,soft,cv2.GaussianBlur(e,(0,0),8))
cv2.imwrite(O+'fresh.webp',F,[cv2.IMWRITE_WEBP_QUALITY,80])
