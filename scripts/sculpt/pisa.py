"""The pulpit of Nicola Pisano in the baptistery of Pisa for src/sculptures/pisa.js: python3 scripts/sculpt/pisa.py [--fast] [--statues] [--look FOLDER]

Writes public/art/models/pisa-normals.webp and pisa-height.webp with the five reliefs, two rows of three (Nativity, Magi, Temple; Crucifixion,
Judgement), and pisa-statues.bin. Who stands where follows the photographs, the figures are carved anew. A line below is: place in the
relief (4.6 wide, 3.46 high), scale, how far in front of the others in centimetres, pose, < where it looks to the left, options.
"""
import sys
from multiprocessing import Pool
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from panels import compose,finish
import numpy as np
from PIL import Image
from figure import *

F=np.float32;M=1.3;LONG,HIGH,DEEP=4.6,3.46,.8
FAST='--fast' in sys.argv
STEP=LONG/1360*(2 if FAST else 1)
ARMS={'rest':((-18,12),(62,30),(20,14),(-58,34)),'give':((-16,10),(40,26),(58,20),(88,22)),'pray':((-10,30),(128,40),(24,30),(-128,40)),'point':((-18,10),(30,28),(84,10),(120,12)),
    'wonder':((-22,14),(-150,30),(24,14),(-30,30)),'hold':((-14,24),(74,34),(34,24),(70,30)),'grieve':((-16,20),(160,40),(16,14),(-40,34)),'down':((-14,8),(-4,14),(16,8),(8,14)),'up':((-20,8),(-8,14),(130,6),(165,10)),'both':((-60,20),(-150,20),(60,20),(150,20))}
def mantle(v,j,s,side=1,seed=0,down=.5):
    """A heavy cloth from one shoulder across the body and over the other arm."""
    a,b=j['shoulders'][0 if side<0 else 1],j['shoulders'][1 if side<0 else 0];c=j['chest'];e=j['arms'][1 if side<0 else 0]
    skin=folds(a+np.array([0,.12,0])*s,15,.017*s,seed+9,start=.05*s);z=np.array([0,0,.066])*s
    v.egg(c+np.array([0,.01,.012])*s,np.array([.118,.135,.088])*s,None,.03*s,skin=skin)
    hipl=c+np.array([side*.1,-.3,.045])*s;hipr=c+np.array([-side*.13,-.27,.05])*s;knee=c+np.array([-side*.1,-down-.1,.06])*s;knee2=c+np.array([side*.1,-down,.05])*s
    v.sheet(a+z*.6,hipl,hipr+z*.4,.016*s,.022*s,skin=skin);v.sheet(a+z*.6,c+z,hipr+z*.4,.016*s,.022*s,skin=skin);v.sheet(hipl,hipr,knee,.02*s,.03*s,skin=skin);v.sheet(hipl,knee,knee2,.02*s,.03*s,skin=skin)
    v.chain([a+np.array([0,.02,.02])*s,c+np.array([side*.03,.03,.09])*s,hipr+z*.5],np.array([.03,.024,.03])*s,.02*s,skin=curls(.05*s,.005*s,seed))
    w=e[2]*.4+e[1]*.6;v.sheet(w+np.array([-.03,0,.01])*s,w+np.array([.04,0,.015])*s,w+np.array([0,-.33,.02])*s,.02*s,.02*s,skin=folds(w+np.array([0,.2,0])*s,18,.014*s,seed+4))
def veil(v,j,s,look,seed=0):
    """A cloth over the hair that falls to the shoulders."""
    L=rot(*look);h=j['head'];S=.128*s;P=lambda x,y,z:h+L@np.array([x,y,z])*S;k=folds(P(0,1,0),13,.02*s,seed)
    v.egg(P(0,.2,-.17),np.array([.47,.45,.48])*S,L,.02*s,skin=lambda p:k(p)*.4)
    for e in(-1,1):v.cone(P(e*.37,.05,-.05),j['neck']+np.array([e*.075,-.06,.0])*s,.03*s,.045*s,.03*s,skin=k)
def man(v,pose='rest',seed=0,turn=20,lean=0,look=(40,0,0),female=False,beard=True,hood=None,wings=None,hair=None,legs=None,step=0,cloak=True):
    """Standing in a long robe and a mantle."""
    s=2.0;j=person(v,[M,1.08,.16],size=s,turn=turn,lean=lean,chest=(turn*.7,lean,0),look=look,arms=ARMS[pose],legs=legs or ((-7-step,0),(-3-step,-2),(12+step,10),(-3,0)),feet=[(-.3,0,1),(.5,0,1)],female=female,dress='long',beard=beard and not female,hair=hair or ('knot' if female else 'long' if seed%2 else 'short'),wings=wings,seed=seed)
    if cloak:mantle(v,j,s,1 if seed%2 else -1,seed,.42+.1*(seed%3))
    if hood if hood is not None else female and not wings:veil(v,j,s,look,seed)
    return j
def angel(v,pose='pray',seed=0,look=(50,0,0),turn=25):man(v,pose,seed,turn,0,look,True,wings=((-150,-6),(150,-6)),hair='wild',hood=False)
def child(v,seed=0,wrapped=False):
    if wrapped:v.egg([M,.32,.2],[.13,.3,.12],None,.02,skin=curls(.09,.008,seed));head(v,np.array([M,.68,.22]),rot(20),.24,seed=seed);return
    person(v,[M,.5,.2],size=1.05,turn=20,look=(30,0,0),arms=((-40,10),(-120,20),(60,10),(130,16)),legs=((-12,0),(-4,0),(24,20),(0,0)),seed=seed)
def enthroned(v,seed=0,female=True,baby=True,pose='hold',front=False,beard=False):
    """Mary with the child, or the judge."""
    s=2.1;t=5 if front else -38;v.box([M+.05,.42,.02],[.4,.42,.12],rot(t/2),.02,.02);v.box([M+.05,.06,.12],[.44,.06,.2],None,.01)
    j=person(v,[M,.86,.18],size=s,turn=t,chest=(t*.7,0,0),look=(t*1.1,0,8),arms=ARMS[pose],legs=((-30,58),(-6,2),(22,62),(4,2)),feet=[(-.3,0,1),(.3,0,1)],female=female,dress='long',beard=beard,hair='long' if beard else 'knot',seed=seed)
    k=folds([M,1.5,.2],15,.03,seed);[v.cone(a,b,.12,.1,.05,skin=k) for a,b,_ in j['legs']];a,b=(x[1] for x in j['legs']);v.sheet(a,b,(a+b)/2+[0,-.55,-.02],.05,.05,skin=k)
    mantle(v,j,s,1,seed,.3)
    if not beard:veil(v,j,s,(t*1.1,0,8),seed)
    if baby:person(v,[M-.2,1.06,.5],size=1.05,turn=-50,look=(-60,0,0),arms=((-70,10),(-88,10),(20,10),(60,20)),legs=((-60,20),(-10,0),(-40,40),(0,0)),dress='short',seed=seed)
def kneeling(v,seed=0,crown=True,female=False,pose='give',beard=True):
    s=2.0;j=person(v,[M-.1,.62,.2],size=s,turn=60,lean=-8,chest=(55,-12,4),look=(74,-6,-6),arms=ARMS[pose],legs=((70,14),(-4,0),(4,0),(-86,0)),feet=[(1,0,.3),(-1,-.2,0)],female=female,dress='long',beard=beard and not female,hair='long',seed=seed)
    mantle(v,j,s,-1,seed,.3)
    if crown:crowned(v,j,s,(74,-6,-6))
    if pose=='give':v.egg(j['arms'][1][2]+[.08,.05,.04],[.09,.07,.08],None,.01)
def crowned(v,j,s,look):
    L=rot(*look);h=j['head'];S=.128*s
    for a in np.linspace(0,6.283,9)[:-1]:
        q=h+L@np.array([np.sin(a)*.36,.4,np.cos(a)*.38-.04])*S;v.cone(q,q+L@np.array([0,.2,0])*S,.017*s,.009*s,.006*s)
def king(v,seed=0,look=(60,0,0)):
    j=man(v,'give',seed,30,0,look);crowned(v,j,2.0,look);v.egg(j['arms'][1][2]+[.08,.06,.04],[.08,.08,.08],None,.01)
def lying(v,seed=0):
    """Mary on her bed in the middle of the Nativity, propped up like a Roman matron."""
    v.egg([M+.05,.2,.1],[1.12,.2,.16],None,.05,skin=folds([M,1.4,0],22,.02,seed))
    j=person(v,[M+.05,.44,.26],size=2.35,turn=30,lean=66,chest=(20,38,0),look=(30,6,2),arms=((-42,8),(40,30),(76,16),(108,14)),legs=((88,18),(86,0),(92,26),(84,2)),feet=[(1,.2,.4),(1,.2,.4)],female=True,dress='long',hair='knot',seed=seed)
    mantle(v,j,2.2,-1,seed,.2);veil(v,j,2.35,(30,6,2),seed)
def crouched(v,seed=0,female=False,pose='grieve',beard=True):
    """Sitting on the ground, like Joseph in the corner."""
    s=2.0;j=person(v,[M,.34,.2],size=s,turn=42,lean=-6,chest=(40,-8,8),look=(56,-10,12),arms=ARMS[pose],legs=((112,24),(-2,4),(96,34),(14,2)),feet=[(1,0,.4),(1,0,.6)],female=female,dress='long',beard=beard and not female,hair='long',seed=seed);mantle(v,j,s,-1,seed,.16)
    if female:veil(v,j,s,(56,-10,12),seed)
def crucified(v,seed=0):
    v.box([M,1.2,.06],[.055,1.2,.05],None,.01);v.box([M,1.98,.06],[1.02,.06,.05],None,.01)
    person(v,[M,1.02,.18],size=1.95,turn=6,lean=-4,pitch=-4,chest=(0,3,-4),look=(-28,16,22),arms=((-106,4),(-104,0),(106,4),(104,0)),legs=((-7,20),(6,-12),(5,22),(-6,-12)),feet=[(0,-1,.5),(0,-1,.5)],hands=(False,False),dress='hips',beard=True,hair='long',seed=seed)
def fainting(v,seed=0):man(v,'down',seed,20,-22,(30,-34,14),True)
def nude(v,seed=0,pose=0,female=False):
    """The risen and the damned of the Judgement."""
    a=((ARMS['both'],((-20,0),(-10,0),(30,16),(-20,0)),0),(ARMS['grieve'],((-8,0),(-12,0),(40,20),(-30,0)),14),(ARMS['wonder'],((60,20),(-30,0),(20,0),(-60,0)),-24),(ARMS['pray'],((-10,0),(-4,0),(14,8),(-4,0)),4))[pose]
    person(v,[M,1.0,.18],size=1.95,turn=(20,-30,60,160)[(seed+pose)%4],lean=a[2],look=((50,8,6),(-40,10,-10),(70,-10,14),(110,0,0))[(seed+pose)%4],arms=a[0],legs=a[1],female=female,beard=seed%3==0,hair='wild' if seed%2 else 'short',cry=pose==0,seed=seed)
def devil(v,seed=0,size=2.2):
    j=person(v,[M,.7,.2],size=size,turn=16,look=(24,0,0),arms=((-70,10),(-20,30),(70,10),(30,30)),legs=((-62,40),(-8,0),(64,40),(8,0)),beard=True,hair='wild',cry=True,seed=seed)
    h=j['head']
    for e in(-1,1):v.chain([h+np.array([e*.07,.1,0]),h+np.array([e*.17,.22,.02]),h+np.array([e*.13,.34,.03])],[.04,.03,.01],.02);v.egg(h+np.array([e*.16,.02,-.02]),[.09,.05,.03],rot(0,e*30),.01)
def mount(v,seed=0,k=0):horse(v,[M-.35,1.0,.05],1.5,1,legs=((4,0),(0,0),(30,8),(-30,0),(-10,0),(14,0),(-16,4),(6,0)),neck=(34+8*k,18),nose=48-6*k,seed=seed)
def sheep(v,seed=0,head_=1):
    v.egg([M,.34,.14],[.34,.2,.16],None,.04,skin=curls(.09,.025,seed));v.cone([M+.26,.42,.16],[M+.44,.52,.2],.1,.08,.04,skin=curls(.07,.012,seed));v.cone([M+.46,.52,.22],[M+.6,.42,.26],.07,.045,.02);v.cone([M+.42,.56,.24],[M+.36,.48,.3],.03,.02,.01)
    for x in(-.2,-.1,.14,.24):v.cone([M+x,.22,.18],[M+x+.01,.02,.18],.04,.03,.02)
def ox(v,seed=0):horse(v,[M,.7,.02],1.1,1,legs=((0,0),)*8,neck=(84,16),nose=40,seed=seed)
def crib(v,seed=0):v.box([M,.2,.12],[.42,.16,.14],None,.02,skin=curls(.12,.006,seed));v.egg([M,.44,.2],[.36,.11,.12],None,.02,skin=curls(.06,.006,1));head(v,np.array([M-.36,.5,.26]),rot(20,60),.2,seed=1)
def basin(v,seed=0):v.egg([M,.38,.22],[.34,.2,.24],None,.01);v.cone([M,.03,.2],[M,.25,.2],.14,.08,.03);v.box([M,.56,.3],[.4,.14,.3],None,.01,carve=True);person(v,[M,.56,.24],size=.95,look=(20,0,0),arms=((-50,10),(-110,10),(50,10),(110,20)),seed=2)
def house(v,seed=0):
    """Roofs and arches of the Temple behind the crowd."""
    for x in(-.9,-.3,.3,.9):v.cone([M+x,.0,.05],[M+x,.62,.05],.05,.045,.01);v.box([M+x,.66,.05],[.08,.04,.07],None,.01)
    v.box([M,.98,.04],[1.05,.3,.05],None,.01)
    for x in(-.6,0,.6):v.egg([M+x,.7,.1],[.23,.36,.2],None,.004,carve=True)
    v.box([M,1.3,.06],[1.1,.04,.08],None,.01);v.box([M,1.4,.05],[1.0,.05,.06],None,.01,skin=curls(.1,.01,2))
def cross(v,seed=0):v.box([M,.7,.1],[.05,.7,.05],None,.01);v.box([M,1.05,.1],[.36,.05,.05],None,.01)
def rock(v,seed=0):v.egg([M,.2,0],[.8,.3,.14],None,.05,skin=curls(.3,.04,seed))
PANELS={'nativity':"""
2.45 .62 1.0 22 lying|.55 1.98 .72 0 angel seed=1,pose='point'|1.35 1.96 .72 2 man < seed=2,female=True,pose='wonder'|3.55 2.2 .62 0 house|3.05 1.55 .55 20 crib|2.75 1.95 .5 8 ox|3.6 1.98 .45 9 ox <|2.2 2.1 .6 4 angel seed=5|.25 .95 .7 10 man seed=15,pose='wonder'
3.6 1.62 .62 22 man < seed=3,pose='wonder'|4.15 1.5 .66 24 man < seed=6,pose='point'|4.3 .98 .5 30 sheep|3.75 1.05 .48 32 sheep <|4.3 2.45 .5 2 angel < seed=7
.52 .02 .92 34 crouched seed=4|1.35 .02 .74 38 crouched seed=8,female=True,pose='give'|2.1 .02 .66 42 basin|2.85 .02 .74 38 crouched < seed=10,female=True,pose='give'|3.55 .03 .56 40 sheep|4.2 .03 .56 40 sheep <|3.95 .4 .45 32 sheep""",
'magi':"""
3.85 .1 1.12 26 enthroned seed=2|4.28 1.35 .82 0 man < seed=1,pose='rest'|3.3 1.5 .82 4 angel seed=3,pose='point'|2.55 .04 .98 34 kneeling seed=4|1.85 .5 .98 20 kneeling seed=7|1.95 1.42 .92 6 king seed=5
.75 1.1 1.05 0 mount seed=1,k=0|.6 .62 1.05 12 mount seed=2,k=1|.5 .08 1.08 26 mount seed=3,k=2|2.75 1.7 .85 0 man seed=9|1.2 1.75 .9 0 man seed=17|1.3 2.2 .6 0 man seed=12""",
'temple':"""
1.2 2.0 1.0 0 house|3.5 2.05 .92 0 house|.5 .03 1.2 26 man seed=1,female=True,pose='rest',look=(60,0,0)|1.3 .03 1.22 30 man seed=2,female=True,pose='give',look=(62,0,8)|2.2 .03 1.28 34 man < seed=5,pose='hold',look=(50,0,12)|2.05 1.0 .62 56 child seed=2,wrapped=True
3.05 .03 1.24 32 man < seed=8,female=True,pose='point',look=(60,0,0)|3.85 .03 1.26 34 man < seed=3,pose='rest',look=(40,0,0)|4.4 .3 1.1 14 man < seed=6,pose='grieve'|.9 .62 1.08 8 man seed=9,pose='wonder'|1.75 .66 1.08 6 man seed=11,look=(20,0,0)|2.65 .7 1.06 6 man < seed=14,female=True|3.45 .72 1.06 8 man < seed=13,look=(-10,0,0)|.25 .7 1.0 0 man seed=16""",
'crucifixion':"""
2.3 .55 1.24 22 crucified|1.28 .03 1.06 34 fainting < seed=2|.75 .1 1.05 24 man seed=3,female=True,pose='hold',look=(60,0,8)|1.75 .03 1.04 30 man seed=5,female=True,pose='give',look=(20,10,0)|.35 .25 1.0 10 man seed=1,female=True,pose='grieve'|1.0 .75 .95 2 man seed=7,female=True,pose='pray',look=(70,0,-10)|1.55 .8 .9 0 man seed=8,pose='grieve',look=(70,0,-10)
3.0 .03 1.06 34 man < seed=9,pose='wonder',look=(60,0,-14)|3.6 .03 1.04 32 man < seed=12,pose='grieve',look=(50,0,-10)|4.2 .05 1.04 28 man < seed=13,pose='rest',look=(60,0,-10)|3.35 .7 .95 8 man < seed=15,pose='point',look=(60,0,-14)|3.95 .75 .92 4 man < seed=17,pose='wonder'|4.4 .8 .9 0 man < seed=18|2.75 .85 .85 0 man < seed=19,pose='up'
.55 2.3 .55 6 angel seed=4|4.05 2.3 .55 6 angel < seed=6|1.2 2.45 .5 2 angel seed=9|3.4 2.45 .5 2 angel < seed=11|2.0 .02 .3 40 devil""",
'judgement':"""
2.3 1.72 .88 30 enthroned seed=3,female=False,baby=False,front=True,beard=True,pose='both'|1.55 2.25 .55 12 angel seed=1|3.05 2.25 .55 12 angel < seed=2|1.25 1.9 .6 16 cross|.55 2.1 .66 14 enthroned < seed=5,front=True,baby=False,pose='pray'|3.7 2.1 .66 14 man < seed=6,pose='pray'|4.25 2.1 .66 10 man < seed=7
.3 1.15 .55 20 man seed=8,pose='pray'|.72 1.12 .55 22 man seed=9,female=True,pose='pray'|1.14 1.14 .55 20 man seed=10,pose='give'|1.56 1.1 .55 22 man seed=11,pose='pray'|3.0 1.2 .52 20 angel seed=12,pose='point'|3.45 1.1 .55 22 nude seed=1|3.85 1.05 .55 24 nude seed=2,pose=1|4.25 1.1 .55 20 nude < seed=3,pose=0
.35 .05 .6 32 nude seed=4,pose=3|.8 .0 .6 34 nude seed=5,pose=3,female=True|1.25 .05 .6 32 nude seed=6,pose=0|1.7 .02 .6 34 nude seed=7,pose=3|2.12 .1 .62 30 angel seed=13,pose='point'|2.6 .05 .6 32 nude < seed=8,pose=1|3.05 .02 .62 34 nude seed=9,pose=2|3.45 .08 .6 30 nude < seed=10,pose=0|3.98 .02 .72 42 devil seed=1|4.4 .55 .5 34 nude seed=11,pose=2,female=True|2.3 .75 .5 16 nude seed=12,pose=3""",}
def one(job):
    v=Volume([0,0,-.12],[2.6,2.45,1.15],STEP);globals()[job[6]](v,**eval(f'dict({job[7]})'));return job,v.relief()
def panels():
    jobs=[]
    for panel,text in PANELS.items():
        for line in text.replace('\n','|').strip('|').split('|'):
            x,y,scale,front,pose,*rest=line.split(' ',5);rest=rest[0] if rest else '';jobs.append((panel,float(x),float(y),float(scale),float(front)/100,rest[:1]=='<',pose,rest.lstrip('< ')))
    with Pool() as pool:return compose(jobs,one,(LONG,HIGH),STEP,DEEP,pool),len(jobs)
# The statues in metres: Virtues and saints over the capitals, prophets of the spandrels, lions, eagle, who crouches below, a capital.
def statues():
    out=[]
    def new(low,high,st,count):v=Volume(low,high,st);out.append((v,count));return v
    def saint(count=8800,**o):
        # .58 m high, against a pier.
        v=new([-.17,-.02,-.12],[.17,.64,.15],.0023,count);v.box([0,.012,0],[.1,.012,.085],None,.003);return v
    S=.56
    def robed(v,arms,seed,female=True,look=(0,0,6),beard=False,wings=None,veiled=False,hair=None):
        j=person(v,[0,.315,0],size=S,turn=8,look=look,arms=arms,legs=((-6,0),(-3,0),(11,10),(-3,0)),feet=[(-.3,0,1),(.4,0,1)],female=female,dress='long',beard=beard,hair=hair or ('long' if beard else 'knot'),wings=wings,seed=seed);mantle(v,j,S,1 if seed%2 else -1,seed,.4)
        if veiled:veil(v,j,S,look,seed)
        return j
    v=saint();j=robed(v,ARMS['hold'],1,look=(14,0,8));person(v,[.05,.4,.075],size=.25,turn=-20,look=(-40,0,0),arms=ARMS['pray'],seed=3)
    # Fortitude as Hercules, a young lion on the shoulder.
    v=saint();j=person(v,[0,.325,0],size=S,turn=-10,lean=3,chest=(-4,-4,0),look=(38,0,4),arms=((-26,4),(-10,24),(34,4),(166,20)),legs=((-7,0),(-2,0),(13,16),(-6,-6)),feet=[(-.3,0,1),(.4,0,1)],beard=True,hair='short',seed=5);beast(v,[.115,.47,.02],.1,-1,'lion',look=-4,seed=2);v.chain([j['arms'][0][2]+[-.01,.02,.02],j['arms'][0][2]+[-.02,-.12,.01],j['arms'][0][2]+[0,-.26,0]],[.016,.026,.018],.01,skin=curls(.03,.004,2))
    v=saint();robed(v,ARMS['wonder'],4,look=(-20,0,4),veiled=True)
    v=saint();robed(v,ARMS['rest'],7,look=(24,0,2),veiled=True)
    v=saint();j=robed(v,ARMS['up'],8,False,(16,0,4),True,hair='short');v.egg(j['arms'][0][2]+[0,.05,.03],[.035,.035,.012],None,.004)
    v=saint();j=robed(v,ARMS['hold'],9,look=(-10,0,4),wings=((-155,-20),(155,-20)),hair='short');v.box(j['arms'][0][2]+[.02,.05,.03],[.035,.045,.012],rot(10),.004)
    # Prophets sit in the corner of a spandrel and hold a scroll across it.
    for k in(0,1):
        v=new([-.22,-.02,-.07],[.32,.44,.14],.0026,6000);j=person(v,[-.02,.13,0],size=.44,turn=24,lean=-6,chest=(16,-4,0),look=((44,0,8),(-24,0,8))[k],arms=((-30,14),(60,34),(80,10),(100,14)),legs=((52,34),(-6,0),(84,28),(20,0)),feet=[(1,0,.6),(1,0,.6)],dress='long',beard=True,hair='long',seed=20+k);mantle(v,j,.44,-1,20+k,.1);b=j['arms'][1][2];q=curve([b,b+[.05,.03,0],b+[.1,-.03,.0],b+[.13,-.12,0]],10);w=np.array([0,0,.03]);[v.sheet(*t,.004,.002) for p,n in zip(q,q[1:]) for t in ((p-w,p+w,n-w),(p+w,n+w,n-w))]
    # A lion with its prey under the paws; the column stands on its back.
    v=new([-.62,-.02,-.3],[.72,1.0,.34],.0115,9000);v.box([0,.03,0],[.58,.03,.2],None,.01);beast(v,[-.05,.56,0],.66,1,'lion',legs=((8,0),(2,0),(20,4),(-4,0),(-22,0),(24,0),(-8,4),(6,0)),look=-14,seed=3);v.box([-.06,.82,0],[.26,.06,.17],None,.02,.03)
    v.egg([.22,.14,.05],[.24,.09,.11],None,.03,skin=curls(.06,.008,4));v.cone([.4,.16,.08],[.52,.1,.12],.06,.035,.03)
    # St John's eagle on a globe spreads its wings under the desk.
    v=new([-.5,-.06,-.32],[.5,.68,.36],.0075,8600);f=curls(.05,.007,3);v.egg([0,.02,.02],[.1,.07,.09],None,.01,skin=curls(.04,.008,1))
    v.egg([0,.27,.03],[.125,.18,.115],rot(0,0,16),.03,skin=f);v.cone([0,.38,.07],[0,.47,.1],.085,.06,.04,skin=f);v.egg([0,.51,.12],[.055,.055,.07],None,.02,skin=curls(.03,.003,2));v.cone([0,.515,.175],[0,.5,.225],.03,.018,.01);v.cone([0,.5,.22],[0,.46,.232],.017,.005,.006)
    for e in(-1,1):
        v.cone([e*.055,.15,.05],[e*.06,.06,.08],.045,.02,.02,skin=f);[v.cone([e*.06,.075,.09],[e*.06+q*.024,.05,.135],.013,.008,.005) for q in(-1,0,1)];v.egg([e*.034,.53,.165],[.01]*3,None,.004);v.cone([e*.05,.55,.15],[e*.02,.535,.19],.012,.01,.008)
        arm=curve([[e*.09,.36,.02],[e*.2,.5,.03],[e*.34,.55,.0]],10);v.chain(arm,np.linspace(.055,.026,11),.03,skin=f)
        for row,(n,l,z) in enumerate(((11,.3,-.02),(10,.18,.005),(9,.1,.02))):
            for q in range(n):
                t=q/(n-1);o=arm[int(t*10)];d=np.array([e*(.05+.75*t),-1+.75*t,-.1]);d/=np.linalg.norm(d);w=l*(.85+.25*t);v.egg(o+d*w*.5+[0,0,z],[.021,w*.58,.011],frame(d),.004)
    for q in(-2,-1,0,1,2):v.egg([q*.032,.07,-.08],[.026,.13,.012],rot(0,q*12,24),.006)
    # Figures that crouch at the foot of the middle column.
    for k in(0,1):
        v=new([-.24,-.02,-.2],[.24,.44,.24],.0065,4200)
        if k:beast(v,[-.04,.2,.02],.25,1,'lion',legs=((40,0),(60,0),(50,4),(70,0),(20,0),(70,0),(30,4),(70,0)),look=10,seed=8);v.cone([-.18,.03,.0],[.18,.03,.0],.03,.03,.02)
        else:j=person(v,[0,.13,-.04],size=.62,turn=0,pitch=14,chest=(4,0,20),look=(10,0,10),arms=((-34,30),(40,60),(34,30),(-40,60)),legs=((-60,66),(-4,0),(60,66),(4,0)),feet=[(-.3,0,1),(.3,0,1)],dress='hips',beard=True,hair='short',seed=4)
    # A capital with two rows of leaves and corner scrolls, 1 high.
    v=new([-.8,-.04,-.8],[.8,1.04,.8],.017,12000);[v.cone([0,y,0],[0,y+.12,0],a,b,.02) for y,a,b in((.0,.36,.36),(.2,.36,.38),(.4,.38,.42),(.6,.42,.5))]
    for n,top,out_,wide,turn in((8,.42,.22,.15,0),(8,.7,.26,.15,22.5)):
        for i in range(n):
            a=np.radians(i*360/n+turn);d=np.array([np.sin(a),0,np.cos(a)]);R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);tip=d*(.4+out_)+np.array([0,top-.03,0])
            line=curve([d*.38+[0,.02,0],d*.44+[0,top*.55,0],d*(.46+out_*.45)+[0,top,0],tip,tip+[0,-.07,0]-d*.03],14)
            for q in(-2,-1,0,1,2):
                side=np.array([np.cos(a),0,-np.sin(a)])*q;w=np.interp(np.linspace(0,1,len(line)),[0,.5,1],[.6,1.1,.3]);v.chain([p+side*wide*.4*b-d*.022*abs(q) for p,b in zip(line,w)],np.interp(np.linspace(0,1,len(line)),[0,.6,1],[.036,.034,.02]),.012,skin=curls(.1,.012,i+q+2))
    for i in range(4):
        a=np.radians(45+90*i);d=np.array([np.sin(a),0,np.cos(a)]);v.chain(curve([d*.44+[0,.55,0],d*.6+[0,.78,0],d*.82+[0,.84,0],d*.86+[0,.74,0],d*.78+[0,.72,0]],14),[.05]*15,.02);v.egg([np.sin(a-.785)*.6,.9,np.cos(a-.785)*.6],[.09,.08,.09],None,.02,skin=curls(.06,.015,i))
    v.box([0,.94,0],[.64,.055,.64],None,.01,skin=lambda p:-.12*np.exp(-(np.minimum(np.abs(p[0]),np.abs(p[2]))/.3)**2).astype('f4'))
    return out
def solid(job):v,count=job;p,_,f=mesh(v);return simpler(p,f,count)
if __name__=='__main__':
    out=Path(__file__).resolve().parents[2]/'public/art/models'
    if '--statues' not in sys.argv:
        walls,count=panels();order=list(PANELS);print(count,'figures')
        if '--look' in sys.argv:
            from look import look
            for side in order:look(walls[side].T,STEP,sys.argv[-1]+f'/{side}.png',.5 if not FAST else 1)
        cells=[finish(walls[n],STEP,DEEP,(1360,1024)) for n in order];cells.append(tuple(np.zeros_like(a) for a in cells[0]))
        for name,k,q in (('normals',0,82),('height',1,90)):Image.fromarray((np.vstack([np.hstack([c[k] for c in cells[r:r+3]]) for r in(0,3)])*255).round().astype(np.uint8)).save(out/f'pisa-{name}.webp',quality=q,method=6)
    parts=[solid(x) for x in statues()];(out/'pisa-statues.bin').write_bytes(pack(parts));print([len(f) for _,_,f in parts])
