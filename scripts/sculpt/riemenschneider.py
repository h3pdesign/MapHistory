"""The Altar of the Holy Blood by Tilman Riemenschneider for src/sculptures/riemenschneider.js: python3 scripts/sculpt/riemenschneider.py [--fast] [--statues] [--look FOLDER]

Writes public/art/models/riemenschneider-normals.webp and -height.webp with the reliefs of the two wings side by side (Entry into Jerusalem, Mount
of Olives), and riemenschneider-statues.bin in the order of PARTS. Who sits where follows photographs, the figures are carved anew.
"""
import sys
from multiprocessing import Pool
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import pisa
from pisa import *

from figure import F
import cv2
LONG,HIGH,DEEP=2.7,4.8,.6;WIDE=768
STEP=LONG/WIDE*(2 if FAST else 1)
def rider(v,seed=0):
    """Christ on the donkey, blessing."""
    horse(v,[M,.74,.06],1.02,1,legs=((14,0),(-6,0),(40,8),(-24,0),(-20,0),(16,0),(-2,4),(-4,0)),neck=(62,18),nose=44,seed=seed);h=[M+.62,1.2,.14]
    for e in(0,.07):v.egg([h[0]+e,h[1]+.14,h[2]+e],[.035,.15,.03],rot(0,10),.02)
    j=person(v,[M-.05,1.12,.2],size=1.8,turn=40,chest=(28,0,0),look=(52,0,4),arms=((-30,18),(40,34),(60,24),(150,30)),legs=((58,40),(4,0),(46,40),(0,0)),feet=[(.8,-.3,.4),(.8,-.3,.4)],dress='long',beard=True,hair='long',seed=seed);mantle(v,j,1.8,-1,seed,.3)
def gate(v,seed=0):
    v.box([M,1.1,.04],[.62,1.1,.09],None,.01);v.box([M,.55,.16],[.3,.56,.2],None,.002,.002,carve=True);v.egg([M,1.1,.16],[.3,.32,.2],None,.002,carve=True)
    for y in np.arange(.1,2.2,.16):v.box([M,y,.135],[.64,.006,.012],None,.001,.004,carve=True)
    for x in np.arange(-.55,.6,.22):v.box([M+x,2.28,.06],[.07,.1,.1],None,.004)
    v.cone([M+.4,1.5,.08],[M+.4,2.3,.08],.2,.2,.01);v.cone([M+.4,2.3,.08],[M+.4,2.44,.08],.24,.02,.01)
def oak(v,seed=0):
    v.chain(curve([[M,0,.05],[M+.08,.7,.07],[M-.05,1.4,.06]],10),np.linspace(.1,.07,11),.03,skin=curls(.12,.014,3))
    for i in range(12):a=i*2.4;r=.16+.034*i;v.egg([M+r*np.cos(a),1.72+r*.7*np.sin(a),.08],[.2,.17,.07],None,.02,skin=curls(.09,.04,i))
def hill(v,seed=0):
    """Layered rock with a flat top to stand on."""
    rng=np.random.default_rng(seed)
    for i in range(9):x,y=rng.uniform(-.85,.85),.1+.1*i;w=rng.uniform(.3,.5)*(1.1-.07*i);v.egg([M+x*(1-.06*i),y+.14,.02],[w,.15,.14+.05*rng.random()],rot(0,rng.uniform(-14,14)),.05,skin=curls(.16,.025,seed+i))
def praying(v,seed=0):
    j=person(v,[M-.1,.62,.2],size=2.0,turn=62,lean=-4,chest=(56,-6,-4),look=(66,0,-18),arms=((40,20),(120,20),(56,14),(124,14)),legs=((70,14),(-4,0),(4,0),(-86,0)),feet=[(1,0,.3),(-1,-.2,0)],dress='long',beard=True,hair='long',seed=seed);mantle(v,j,2.0,-1,seed,.36)
def sleeper(v,seed=0,turn=36):
    j=person(v,[M,.34,.2],size=2.0,turn=turn,lean=12,chest=(turn,20,18),look=(turn+14,34,26),arms=((-10,30),(110,46),(40,30),(-70,46)),legs=((106,26),(-6,4),(88,40),(8,2)),feet=[(1,0,.4),(1,0,.6)],dress='long',beard=seed%3>0,hair='wild' if seed%2 else 'long',seed=seed);mantle(v,j,2.0,-1 if seed%2 else 1,seed,.2)
def spread(v,seed=0):
    """A man lays his coat on the road."""
    crouched(v,seed,pose='give');v.sheet([M-.1,.12,.3],[M+.9,.05,.34],[M+.5,.32,.12],.03,.03,skin=folds([M+1,.8,.2],14,.03,seed))
PANELS={'entry':"""
1.1 .95 .98 26 rider seed=2|2.12 1.7 1.0 -2 gate|1.3 2.55 1.0 -4 oak|1.32 3.35 .4 8 man seed=5,cloak=False|.3 .95 .86 24 man seed=1,look=(50,0,6)|.72 1.85 .8 10 man seed=2,look=(40,0,8)|.28 1.95 .8 6 man seed=3|.98 2.3 .72 0 man seed=4,look=(30,0,4)|.5 2.55 .72 -2 man seed=6|.12 2.7 .7 -3 man seed=7,look=(60,0,0)
2.2 1.0 .8 14 man < seed=9,pose='give',look=(40,0,10)|2.5 1.35 .78 6 man < seed=10,look=(50,0,6)|1.95 1.62 .72 2 man < seed=12,pose='pray'|2.0 .12 .82 30 spread < seed=8|.6 -.15 1.0 2 hill seed=1|2.0 -.3 .9 0 hill < seed=4|1.3 -.3 1.0 0 hill seed=6|2.35 2.5 .5 6 man < seed=14""",
'olives':"""
1.35 2.05 1.05 22 praying seed=2|.5 1.5 1.0 -2 hill seed=2|1.4 1.15 1.0 2 hill < seed=3|2.3 1.45 1.0 -2 hill seed=5|2.2 2.1 .7 -4 hill < seed=6|.4 2.2 .6 -4 hill seed=7|1.3 -.15 1.0 -2 hill seed=8|2.3 -.1 .9 -2 hill < seed=9|.3 -.1 .8 -2 hill seed=10|.62 .1 .92 28 sleeper seed=4|1.42 .02 .92 30 sleeper < seed=5,turn=20|2.15 .22 .92 26 sleeper < seed=7|.42 2.9 .8 -4 oak|2.2 2.75 .8 -4 gate|1.95 2.72 .55 6 man < seed=9|2.2 2.75 .55 8 warrior < seed=3|2.48 2.7 .55 7 man < seed=11|1.5 3.55 .5 2 angel < seed=5|.4 2.62 .6 2 man seed=13""",}
def warrior(v,seed=0):
    j=person(v,[M,1.08,.17],size=2.0,turn=30,look=(50,0,4),arms=ARMS['point'],legs=((-10,0),(-4,-2),(16,10),(-3,0)),helmet=True,dress='short',seed=seed);rod(v,j['arms'][0][2]+[0,-.8,.03],j['arms'][0][2]+[.04,1.0,.05],.02,tip='spear')
def one(job):
    v=Volume([0,0,-.12],[2.6,2.5,1.0],STEP);globals()[job[6]](v,**eval(f'dict({job[7]})'));return job,v.relief()

# The figures in the round, in metres, of bare limewood: only pupils and lips have a tint, the numbers of PALETTE in riemenschneider.js.
GRAIN=.0068 if FAST else .0052;BOX=None
def wood(low,high):
    """The block to carve from, or the part of it that fine() asks for."""
    v=Volume(*BOX,GRAIN/3) if BOX else Volume(low,high,GRAIN);v.paint(skin=0,robe=3,cloak=3,hair=0,wing=0,metal=0,eye=0,lip=1,pupil=2);return v
def carved(v,*a,**k):
    """A figure whose hands are carved as finely as its head."""
    j=person(v,*a,**k);s=k['size'];v.heads+=[(c+f*.06*s,.112*s,1500) for _,_,c,f in j['arms']];return j
def crumple(v,seed):
    """Breaks the cloth into the sharp folds of late Gothic wood: they run down in zigzags, end and begin again, and small ones cross them."""
    i=np.nonzero((v.inks==3)&(np.abs(v.d)<.07));x,y,z=((v.low[k]+i[k]*v.step).astype(F) for k in range(3));p=(x,y,z);saw=lambda t:np.abs((t%1)*2-1)
    slow,mid=noise(p,.55,seed),noise(p,.24,seed+1);u=np.arctan2(x,z+.22)*.2+.035*saw(y*4+slow)+.03*slow;down=1-np.abs(np.sin(u*np.pi/.095))**.7
    cross=1-np.abs(np.sin((y+.45*np.abs(x)+.05*mid+.03*saw(x*7+slow))*np.pi/.11))**.7
    v.d[i]-=.036*down*np.clip(.65+.7*mid,.1,1)+.02*cross*np.clip(-.9*mid+.2*slow,0,1)
    # Dark in the depths: seven shades by how much wood is around a point.
    shade=(v.d<0).astype(np.float32);k=int(.036/v.step)|1
    for axis in range(3):a=np.moveaxis(shade,axis,0);shade=np.moveaxis(cv2.GaussianBlur(np.ascontiguousarray(a).reshape(len(a),-1),(1,k),0,borderType=cv2.BORDER_REPLICATE).reshape(a.shape),0,axis)
    v.inks=np.where((v.inks==1)|(v.inks==2),v.inks,3+np.clip((shade-.3)/.45*7,0,6).astype(np.uint8)).astype(np.uint8)
def apostle(seed,turn,look,arms,beard=True,hair='long',bow=0,size=1.0,cape=True):
    """One who sits at the table. The seat is at .4 above the ground of the shrine."""
    def make():
        s=1.42*size;v=wood([-.48,-.04,-.42],[.48,1.2,.55]);h=rot(turn)
        j=carved(v,[0,.46,0],size=s,turn=turn,pitch=bow*.4,chest=(turn*.9,0,bow),look=(look,0,bow+4),arms=arms,legs=((turn*.6-34,56),(-4,-4),(turn*.6+28,58),(4,-4)),feet=[tuple(h@np.array([-.3,0,1])),tuple(h@np.array([.3,0,1]))],dress='long',beard=beard,hair=hair,seed=seed)
        sleeves(v,j,s,1.35,seed);k=folds([0,1.0,.1],13,.032,seed+3,start=.2);a,b=(x[1] for x in j['legs']);o=(a+b)/2
        for x in(a,b):v.cone(x,x*[1,0,1]+[0,.05,0],.075,.1,.05,skin=k)
        v.sheet(a,b,o*[1,0,1]+[0,.06,0],.035,.05,skin=k);v.sheet(j['chest']+[0,-.2,.05],a,b,.05,.06,skin=k)
        if cape:mantle(v,j,s,1 if seed%2 else -1,seed,.2);cloth(v,[0,0,-.03],(.5+.42*size,.21,.14),(.02,.32,.26),None,62,8,.2,.045,.01,seed,turn)
        v.box([0,.2,-.04],[.24,.2,.13],rot(turn),.01,.02);return v
    return make
def judas():
    """He stands in the middle, the purse in his hand, and looks at Christ."""
    v=wood([-.42,-.04,-.36],[.42,1.36,.4]);s=1.24;j=carved(v,[0,.665,0],size=s,turn=-52,lean=2,chest=(-56,3,2),look=(-68,4,6),arms=((-30,20),(-86,20),(-16,24),(40,40)),legs=((-14,0),(-6,0),(14,0),(-8,0)),feet=[(-1,0,.4),(-.8,0,.7)],dress='long',beard=True,hair='long',seed=3)
    sleeves(v,j,s,1.3,3);cloth(v,[.02,0,-.02],(1.06,.19,.14),(.02,.31,.27),None,66,9,.2,.045,.01,4,-60,(.06,0));mantle(v,j,s,1,4,.44);b=j['arms'][1][2];v.egg(b+[.01,-.08,.03],[.035,.05,.035],None,.01);return v
def christ():
    v=wood([-.5,-.04,-.42],[.55,1.3,.5]);s=1.5;j=carved(v,[0,.5,-.04],size=s,turn=24,chest=(22,-3,2),look=(48,-4,6),arms=((-24,20),(40,50),(56,24),(84,24)),legs=((-30,56),(-4,0),(30,58),(4,0)),dress='long',beard=True,hair='long',seed=8);sleeves(v,j,s,1.3,8);cloth(v,[0,0,-.06],(1.0,.24,.15),(.02,.36,.26),None,58,9,.18,.045,.01,6,10);mantle(v,j,s,-1,8,.2);v.box([0,.22,-.1],[.26,.22,.14],None,.01,.02)
    b=j['arms'][1][2]+j['arms'][1][3]*.05;v.egg(b+[.02,.01,.02],[.04,.02,.03],None,.004);return v
def john():
    """Asleep on the table before Christ, the head on his arms."""
    v=wood([-.4,-.04,-.3],[.42,.82,.42]);s=1.36;j=carved(v,[0,.36,-.06],size=s,turn=-20,pitch=26,chest=(-20,-10,52),look=(-30,-50,40),arms=((-40,56),(70,30),(40,56),(-70,30)),legs=((-30,56),(-4,0),(24,58),(4,0)),dress='long',hair='wild',seed=9);sleeves(v,j,s,1.3,9);cloth(v,[0,0,-.06],(.62,.24,.2),(.02,.32,.26),None,60,8,.18,.045,.01,8);return v
def standing(seed,female,arms,turn,look,wings=False,size=1.3):
    def make():
        s=size*.94;v=wood([-.62 if wings else -.44,-.12,-.4],[.72 if wings else .44,size+.12,.42]);j=carved(v,[0,.505*size,0],size=s,turn=turn,lean=-3,chest=(turn,-2,0),look=look,arms=arms,legs=((-7,0),(-3,0),(12,12),(-3,0)),feet=[(-.3,0,1),(.4,0,1)],female=female,dress='long',beard=False,hair='wild' if wings else 'long',seed=seed)
        sleeves(v,j,s,1.3,seed);cloth(v,[0,0,-.02],(.8*size,.19,.13),(.03,.3,.24),None,52,9,.2,.05,.012,seed,8,(.05,0));mantle(v,j,s,-1,seed,.5)
        if female:pisa.veil(v,j,s,look,seed)
        if wings:wing(v,j['neck']+[.1,-.04,-.1],118,-10,1.5,1,2);wing(v,j['neck']+[-.1,-.04,-.1],-14,-6,1.3,-1,3)
        v.cone([0,-.1,0],[0,.02,0],.1,.2,.02,skin=curls(.1,.012,1));return v
    return make
def kneeler(seed,size=.72,wings=True):
    """An angel on one knee who holds the cross."""
    def make():
        s=size*1.25;v=wood([-.66,-.03,-.34],[.6,1.2,.4]);j=carved(v,[-.04,.31*s,0],size=s,turn=46,chest=(42,-4,0),look=(56,0,-6),arms=((-20,20),(86,34),(60,16),(104,20)),legs=((72,20),(-4,0),(6,10),(-84,0)),feet=[(1,0,.3),(-1,-.2,0)],dress='long',hair='wild',wings=((-142,-14),(-168,-16)) if wings else None,seed=seed);sleeves(v,j,s,1.4,seed);mantle(v,j,s,-1,seed,.3);return v
    return make
def sorrows():
    """Christ with his wounds, high in the spire."""
    v=wood([-.36,-.12,-.26],[.36,1.0,.28]);s=.92;j=carved(v,[0,.47,0],size=s,turn=8,lean=-3,look=(-14,8,10),arms=((-36,16),(60,44),(30,16),(-150,40)),legs=((-6,0),(-3,0),(10,12),(-4,0)),dress='hips',beard=True,hair='long',seed=2);cloth(v,[0,0,-.03],(.77,.14,.1),(.06,.2,.15),None,74,7,.18,.08,.01,3);v.cone([0,-.1,0],[0,.02,0],.08,.15,.02);return v
def crucifix():
    v=wood([-.34,-.02,-.12],[.34,.98,.16]);v.box([0,.48,-.03],[.025,.5,.02],None,.003);v.box([0,.8,-.03],[.3,.022,.02],None,.003);carved(v,[0,.5,.03],size=.62,look=(-20,16,20),arms=((-104,0),(-100,0),(104,0),(100,0)),legs=((-6,16),(6,-10),(5,18),(-6,-10)),feet=[(0,-1,.5),(0,-1,.5)],hands=(False,False),dress='hips',beard=True,hair='long',seed=4);return v
R=ARMS
PARTS={'judas':judas,'christ':christ,'john':john,
    'a1':apostle(11,70,64,((-20,30),(70,50),(50,30),(96,30))),'a2':apostle(12,30,50,((-24,24),(80,40),(40,40),(130,50)),False,'wild'),'a3':apostle(13,-10,30,R['wonder']),'a4':apostle(14,50,70,((-16,30),(120,50),(30,30),(60,44)),True,'short',10),
    'a5':apostle(15,-40,-50,((-40,34),(-86,30),(-10,24),(-60,44)),True,'short'),'a6':apostle(16,-60,-66,((-54,30),(-110,34),(10,30),(-70,44)),False,'long'),'a7':apostle(17,-20,-40,R['pray']),'a8':apostle(18,-76,-80,((-60,24),(-96,24),(-10,20),(-80,40)),True,'wild',6),'a9':apostle(19,16,-24,((-20,24),(60,44),(24,24),(-46,50))),
    'mary':standing(21,True,R['pray'],14,(24,0,10)),'gabriel':standing(23,False,((-30,20),(50,40),(30,18),(-160,40)),-16,(-34,0,8),True),'kneeler':kneeler(24),'sorrows':sorrows,'crucifix':crucifix}
COUNTS={'judas':(14000,5000),'christ':(14000,5000),'mary':(14000,4500),'gabriel':(14000,4500),'crucifix':(5000,1500),'sorrows':(8000,3000)}
def carve(name):
    def make(step,*box):
        global BOX;BOX=box or None;v=PARTS[name]();crumple(v,len(name)+ord(name[-1]));return v
    return fine(make,GRAIN,*COUNTS.get(name,(11500,3600)))
if __name__=='__main__':
    out=Path(__file__).resolve().parents[2]/'public/art/models';jobs=[]
    if '--statues' not in sys.argv:
        for panel,text in PANELS.items():
            for line in text.replace('\n','|').strip('|').split('|'):x,y,scale,front,pose,*rest=line.split(' ',5);rest=rest[0] if rest else '';jobs.append((panel,float(x),float(y),float(scale),float(front)/100,rest[:1]=='<',pose,rest.lstrip('< ')))
        with Pool() as pool:walls=compose(jobs,one,(LONG,HIGH),STEP,DEEP,pool)
        if '--look' in sys.argv:
            from look import look
            for n,h in walls.items():look(h.T,STEP,sys.argv[-1]+f'/{n}.png')
        cells=[finish(walls[n],STEP,DEEP,(WIDE,round(WIDE*HIGH/LONG/2)*2)) for n in PANELS]
        for name,k,q in (('normals',0,82),('height',1,90)):Image.fromarray((np.hstack([c[k] for c in cells])*255).round().astype(np.uint8)).save(out/f'riemenschneider-{name}.webp',quality=q,method=6)
        print(len(jobs),'figures in the wings')
    with Pool() as pool:parts=pool.map(carve,list(PARTS),1)
    data=pack(parts);(out/'riemenschneider-statues.bin').write_bytes(data);print(len(data)//1024,'KB',[len(p[2]) for p in parts])
