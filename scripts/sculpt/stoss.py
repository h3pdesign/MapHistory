"""The Angelic Salutation of Veit Stoss for src/sculptures/stoss.js: python3 scripts/sculpt/stoss.py [names]

Writes public/art/models/stoss-statues.bin: painted figures in metres, in the order of PARTS. Poses, clothes and colours follow photographs, the
carving is new. The numbers after paint() are the colours of the palette in stoss.js.
"""
import sys
from multiprocessing import Pool
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from figure import *

SKIN,GOLD,RED,BLUE,HAIR,CREAM,DARK,SILVER,GREEN,LEAF,WHITE,LIP,BLACK,OCHRE=range(14);FACE=dict(eye=WHITE,lip=LIP,pupil=BLACK)
def gabriel(step,low=(-1.0,-.05,-.85),high=(.85,2.35,.7)):
    """In a golden cope, the right hand raised, the herald's staff in the left."""
    v=Volume(low,high,step);v.paint(**FACE,skin=SKIN,robe=OCHRE,cloak=GOLD,hair=HAIR,wing=SILVER);s=2.1
    j=person(v,[0,1.12,0],size=s,turn=24,lean=-2,chest=(20,-2,0),look=(30,4,-2),arms=((-46,24),(-172,26),(22,20),(-6,62)),legs=((-7,0),(-3,0),(12,16),(-2,0)),feet=[(-.2,0,1),(.5,0,1)],dress='long',hair='wild',seed=3,hands=(False,True));sleeves(v,j,s,1.15,3)
    for e in(-1,1):wing(v,j['neck']+np.array([e*.2,-.02,-.36]),e*22,-6,2.7,-e,4)
    cloth(v,[0,0,-.02],(1.83,.3,.21),(.02,.5,.36),RED,34,10,.17,.07,.014,7,18,(-.06,-.05))
    # The border of the cope, its clasp and the stole.
    v.use(CREAM)
    for e in(-1,1):v.chain(curve([[e*.1+.03,1.76,.13],[e*.13+.05,1.5,.24],[e*.15+.08,1.1,.27],[e*.2+.1,.6,.31],[e*.23+.1,.1,.36]],14),[.038]*15,.006,skin=curls(.05,.006,2))
    v.use(GOLD);v.egg([.05,1.6,.24],[.07,.07,.03],None,.006,skin=curls(.03,.006,1));v.box([.2,.75,.36],[.07,.3,.012],rot(24),.006,.006,skin=curls(.05,.004,4));h=j['head'];L=rot(30,4,-2)
    ring=[h+L@np.array([np.sin(a)*.115,.075,np.cos(a)*.12-.01]) for a in np.linspace(0,6.283,25)];v.chain(ring,[.012]*25,.004);v.box(h+L@np.array([0,.14,.12]),[.009,.06,.008],L,.002);v.box(h+L@np.array([0,.15,.12]),[.035,.009,.008],L,.002)
    b=j['arms'][1][2]+j['arms'][1][3]*.07;v.use(GOLD);v.cone(b+[-.03,-.75,-.03],b+[.04,.72,.03],.014,.014,.004);v.egg(b+[.045,.76,.03],[.03,.05,.03],None,.005)
    v.use(CREAM);q=curve([b+[.03,.45,.04],b+[.15,.5,.08],b+[.14,.36,.1],b+[-.02,.3,.09],b+[-.05,.18,.07],b+[.12,.12,.06]],24);w=np.array([0,.05,0])
    for p,n in zip(q,q[1:]):v.sheet(p-w,p+w,n-w,.005,.003);v.sheet(p+w,n+w,n-w,.005,.003)
    return v
def mary(step,low=(-.85,-.05,-.7),high=(.95,2.4,.7)):
    """Surprised, one hand at the breast; the book slips from the other."""
    v=Volume(low,high,step);v.paint(**FACE,skin=SKIN,robe=RED,cloak=GOLD,hair=HAIR,wing=SILVER);s=2.12
    j=person(v,[0,1.13,0],size=s,turn=-14,lean=3,chest=(-10,3,0),look=(-16,8,4),arms=((-34,16),(128,44),(24,14),(-46,44)),legs=((-8,6),(-3,0),(9,12),(-3,0)),feet=[(-.4,0,1),(.3,0,1)],female=True,dress='long',hair='long',seed=5,hands=(False,False));sleeves(v,j,s,1.1,5)
    v.use('hair');h=j['head']
    for e in(-1,1):
        for n in range(5):v.chain(curve([h+[e*.1,.08-.02*n,-.03-.015*n],h+[e*(.17+.01*n),-.12,-.02-.03*n],h+[e*.13,-.34,.05-.04*n],h+[e*(.2-.02*n),-.58,.1-.06*n]],12),np.linspace(.04,.014,13),.014,skin=curls(.05,.013,n+3))
    cloth(v,[0,0,-.03],(1.82,.29,.2),(.02,.5,.36),BLUE,40,9,.18,.08,.014,12,-8,(.08,-.05))
    v.use(RED);v.cover=.02;k=folds([0,1.75,0],19,.05,8,start=.45);v.cone([-.02,.95,.02],[-.06,.12,.06],.17,.24,.06,skin=k);v.cover=0
    # One end of the cloak is gathered over the arm, its lining turned out.
    v.use(GOLD);c=j['arms'][1][1];[v.sheet(*t,.026,.03,skin=folds(c+np.array([0,.3,0]),14,.03,6)) for t in((c+[-.08,.03,.1],c+[.1,.02,.02],c+[-.2,-.75,.2]),(c+[-.2,-.75,.2],c+[.1,.02,.02],c+[.18,-.62,.1]))]
    v.use(GOLD);b=j['arms'][1][2]+j['arms'][1][3]*.09;v.box(b+[-.02,-.07,.05],[.075,.1,.028],rot(-20,18,10),.006,.004);v.use(CREAM);v.box(b+[-.01,-.075,.05],[.076,.088,.02],rot(-20,18,10),.003,.002)
    v.use(GOLD);ring=[h+rot(-16,8,4)@np.array([np.sin(a)*.12,.08,np.cos(a)*.125-.01]) for a in np.linspace(0,6.283,25)];v.chain(ring,[.009]*25,.004)
    return v
def base():
    """The angel who carries the ground on which both stand, in clouds of cloth."""
    v=Volume([-1.05,-.62,-.5],[1.05,.1,.55],.0085);v.paint(**FACE,skin=SKIN,robe=GOLD,cloak=GOLD,hair=HAIR,wing=DARK);v.use(DARK);f=folds([0,.9,0],26,.05,2)
    for x,w in((-.48,.52),(.5,.5)):v.egg([x,-.09,0],[w,.13,.36],None,.05,skin=curls(.22,.03,int(x>0)));v.sheet([x-w,-.08,.12],[x+w,-.06,.16],[x,-.48,.18],.05,.06,skin=f);v.sheet([x-w,-.08,-.12],[x+w,-.06,-.1],[x,-.42,-.1],.05,.06,skin=f)
    v.use(GOLD);v.sheet([-.55,-.1,.28],[.5,-.08,.3],[.05,-.42,.3],.035,.05,skin=folds([0,.6,0],22,.045,5));v.use(BLUE);v.sheet([.35,-.1,.27],[.95,-.05,.2],[.6,-.4,.26],.03,.04,skin=f)
    j=person(v,[0,-.32,.33],size=.72,look=(0,0,6),arms=((-78,6),(-96,10),(78,6),(96,10)),dress='short',hair='wild',legs=((-6,0),(-3,0),(8,10),(0,0)),wings=((-108,-8),(108,-8)),seed=2);sleeves(v,j,.72)
    v.use(GOLD);[v.egg(a[2]+a[3]*.03+[0,-.07,.02],[.035,.045,.035],None,.012) for a in j['arms']]
    return v,24000
def flying(seed,arms,thing):
    def make():
        s=.62;v=Volume([-.5,-.45,-.24],[.5,.42,.3],.0045);v.paint(skin=SKIN,robe=GOLD,cloak=RED,hair=HAIR,wing=(GREEN,DARK,GREEN)[seed%3],**FACE)
        j=person(v,[-.03,0,0],size=s,turn=34,lean=-32,chest=(30,-24,0),look=(44,-8,4),arms=arms,legs=((-44,0),(-66,-8),(-20,12),(-50,0)),feet=[(-.8,-.5,.2),(-.8,-.5,.3)],dress='long',hair='wild',wings=((-128,-10),(168,-14)),seed=seed);sleeves(v,j,s)
        a,b=j['arms'][0][2],j['arms'][1][2];v.use(GOLD)
        if thing=='bell':v.cone(b+[.02,.02,.02],b+[.05,.12,.03],.012,.045,.006)
        if thing=='wreath':v.use(GREEN);v.chain([b+[.05+np.cos(q)*.075,np.sin(q)*.075,.02] for q in np.linspace(0,6.283,17)],[.018]*17,.006,skin=curls(.03,.007,1))
        if thing=='horn':v.cone(j['head']+[.06,-.02,.06],j['head']+[.34,-.1,.1],.008,.035,.004)
        v.use(RED);v.chain(curve([j['neck']+[0,-.02,.05],j['neck']+[-.14,-.1,.05],j['neck']+[-.3,-.02,.02],j['neck']+[-.4,-.12,.02]],12),np.linspace(.024,.012,13),.008,skin=curls(.04,.008,seed))
        return v,9000
    return make
def musician(seed,fiddle):
    def make():
        s=.78;v=Volume([-.45,-.42,-.3],[.45,.5,.4],.0055);v.paint(skin=SKIN,robe=GOLD,cloak=GOLD,hair=HAIR,wing=DARK);v.use(DARK);v.egg([0,-.26,0],[.34,.12,.2],None,.03,skin=curls(.12,.03,seed))
        j=person(v,[0,-.12,0],size=s,turn=14,look=(24,10,14),arms=((-30,20),(66,44),(34,20),(-52,50)) if not fiddle else ((-40,24),(70,40),(64,20),(-160,30)),legs=((-34,58),(-4,0),(34,60),(6,0)),dress='long',hair='wild',wings=((-140,-14),(140,-14)),seed=seed);sleeves(v,j,s,1.2)
        c=j['chest']+np.array([.0,-.06,.15]) if not fiddle else j['chest']+np.array([.1,.06,.13]);R=rot(10,-60 if not fiddle else -70,-10);v.use(LEAF);v.egg(c,[.07,.11,.035],R,.004);v.cone(c+R@np.array([0,.08,.01]),c+R@np.array([0,.27,.01]),.014,.012,.004);v.use(DARK);v.egg(c+R@np.array([0,-.0,.035]),[.02,.02,.004],R,.001)
        return v,11000
    return make
def father(step,low=(-.62,-.36,-.42),high=(.62,.98,.5)):
    """God the Father in the clouds, crowned, the globe in his left hand, the right one blessing."""
    v=Volume(low,high,step);v.paint(**FACE,skin=SKIN,robe=GOLD,cloak=GOLD,hair=DARK,wing=GREEN);s=1.36;v.use(DARK)
    for i in range(9):a=i*.7;v.egg([.4*np.cos(a),-.2+.04*(i%2),.26*np.sin(a)],[.17,.1,.14],None,.04,skin=curls(.12,.025,i))
    j=person(v,[0,-.06,0],size=s,look=(0,0,4),arms=((-40,28),(-158,36),(34,30),(-40,64)),legs=((-24,60),(-4,0),(24,60),(4,0)),dress='long',beard=True,hair='long',seed=4,hands=(False,True));sleeves(v,j,s,1.2)
    cloth(v,[0,-.22,-.02],(.62,.2,.15),(0,.42,.3),RED,40,9,.14,.06,.012,3)
    v.use(DARK);h=j['head'];[v.chain(curve([h+[x,-.08,.12],h+[x*1.5,-.2,.16],h+[x*1.1,-.33,.17]],8),np.linspace(.035,.01,9),.012,skin=curls(.04,.01,3)) for x in(-.05,0,.05)]
    v.use(GOLD);b=j['arms'][1][2]+j['arms'][1][3]*.09;v.egg(b+[0,.05,.02],[.075]*3,None,.004)
    ring=[h+[np.sin(a)*.1,.09,np.cos(a)*.1-.01] for a in np.linspace(0,6.283,21)];v.chain(ring,[.02]*21,.006)
    for i in range(8):a=i*.785;p=h+[np.sin(a)*.105,.1,np.cos(a)*.105-.01];t=p+np.array([np.sin(a)*.04,.13,np.cos(a)*.04]);v.cone(p,t,.014,.012,.006);v.use((RED,GREEN)[i%2]);v.egg(t,[.024,.03,.024],None,.004);v.use(GOLD)
    return v
def dove():
    v=Volume([-.24,-.14,-.16],[.24,.22,.2],.0045);v.paint(wing=SILVER,skin=SILVER);v.use(SILVER);f=curls(.03,.003,2);v.cone([0,0,-.05],[0,.03,.07],.04,.034,.02,skin=f);v.egg([0,.06,.12],[.024,.024,.03],None,.02);v.use(GOLD);v.cone([0,.055,.145],[0,.045,.17],.009,.003,.004)
    for e in(-1,1):wing(v,[e*.02,.02,0],e*128,0,.52,e,1)
    v.use(SILVER);[v.egg([q*.02,-.02,-.12],[.018,.01,.06],rot(q*12),.004) for q in(-1,0,1)];return v,3600
def serpent():
    """It coils below the wreath with the apple in its mouth."""
    v=Volume([-.42,-.32,-.2],[.42,.32,.24],.0055);v.paint();v.use(LEAF);a=np.linspace(0,9.8,46);q=np.array([[np.cos(t)*(.24-.014*t),.05+np.sin(t)*(.2-.01*t),-.08+.022*t] for t in a]);v.chain(q,np.interp(a,[0,2,8,9.8],[.012,.045,.05,.035]),.006,skin=scales(q,np.arange(len(q)),.9))
    h=q[-1]+np.array([-.04,.04,.03]);v.egg(h,[.055,.045,.06],None,.02);v.cone(h,h+[-.05,-.0,.06],.035,.022,.012);[v.egg(h+[e*.035,.05,-.01],[.014,.03,.01],rot(0,-e*20),.006) for e in(-1,1)];v.use(RED);v.egg(h+[-.08,-.01,.1],[.042]*3,None,.004)
    return v,6500
def rose():
    v=Volume([-.115,-.115,-.04],[.115,.115,.065],.003);v.paint();v.use(GREEN);[v.egg([np.sin(a)*.08,np.cos(a)*.08,-.012],[.028,.034,.006],rot(0,-np.degrees(a)),.003) for a in np.arange(5)*1.2566+.6283];v.use(GOLD)
    for n,r,z,w,tilt in((7,.074,.0,.036,-14),(6,.05,.014,.031,-30),(5,.029,.026,.025,-48),(3,.012,.036,.018,-66)):
        for i in range(n):a=i*6.283/n+z*40;v.egg([np.sin(a)*r,np.cos(a)*r,z],[w,w*.9,.0075],rot(0,-np.degrees(a))@rot(0,0,tilt),.001)
    v.egg([0,0,.04],[.011]*3,None,.002);return v,2400
def medallion(scene):
    """A round relief, 50 cm wide, with small painted figures."""
    def make():
        v=Volume([-.27,-.27,-.045],[.27,.27,.13],.0032);v.paint(skin=SKIN,robe=RED,cloak=GOLD,hair=HAIR,wing=GREEN);v.use(DARK);v.cone([0,0,-.03],[0,0,-.0301],.0,.0,.001)
        v.put([-.25,-.25,-.035],[.25,.25,.0],lambda p:np.maximum(np.sqrt(p[0]**2+p[1]**2)-.225,np.abs(p[2]+.018)-.014),.002);v.use(GOLD);v.chain([[np.cos(a)*.232,np.sin(a)*.232,.0] for a in np.linspace(0,6.283,49)],[.021]*49,.004);v.chain([[np.cos(a)*.205,np.sin(a)*.205,-.002] for a in np.linspace(0,6.283,49)],[.007]*49,.002)
        def who(x,y,size=.3,robe=RED,cape=GOLD,look=0,arms='rest',**o):
            A={'rest':((-18,24),(62,40),(20,24),(-58,40)),'pray':((-14,30),(120,50),(16,30),(-120,50)),'up':((-20,16),(30,30),(130,16),(170,20)),'bless':((-60,20),(-160,24),(30,24),(60,30))}[arms];v.paint(robe=robe,cloak=cape)
            j=person(v,[x,y,.03],size=size,turn=look*.6,look=(look,0,6),arms=A,legs=o.pop('legs',((-7,0),(-3,0),(10,8),(-3,0))),dress='long',**{'hair':'long','seed':int(x*99+y*77+200),**o});sleeves(v,j,size);cloth(v,[x,y-.52*size,.02],(.86*size,.15*size,.1*size),(.02,.24*size,.17*size),None,40,8,.13,.05,.004,int(x*50+90));return j
        kneel=((-20,50),(-20,-60),(20,50),(20,-60))
        if scene=='birth':who(-.08,-.06,.3,RED,GOLD,40,'pray',female=True,legs=kneel);who(.1,-.02,.3,GREEN,RED,-40,'pray',beard=True);v.use(CREAM);v.egg([0,-.14,.05],[.05,.022,.03],None,.004);v.use(SKIN);v.egg([.05,-.13,.06],[.018]*3,None,.004);v.use(HAIR);v.box([0,.15,-.0],[.17,.012,.02],rot(0,0),.002)
        if scene=='magi':who(-.09,.0,.3,RED,BLUE,40,'rest',female=True);who(.05,-.06,.27,GOLD,RED,-50,'pray',beard=True,legs=kneel);who(.13,.03,.3,GREEN,GOLD,-40,'rest',beard=True);who(.03,.06,.27,GOLD,GREEN,-20)
        if scene=='rise':who(0,.02,.36,SKIN,RED,0,'bless',beard=True);v.use(CREAM);v.box([0,-.15,.02],[.15,.035,.035],None,.004);who(-.13,-.1,.24,SILVER,GREEN,30,'rest',beard=True,legs=kneel);who(.13,-.1,.24,SILVER,BLUE,-30,'rest',legs=kneel)
        if scene=='ascend':who(0,.12,.26,GOLD,RED,0,'bless',beard=True);[who(x,-.09+abs(x)*.2,.24,r,c,-x*300,'pray',beard=x<0,legs=kneel) for x,r,c in((-.13,RED,GREEN),(-.05,GREEN,GOLD),(.05,BLUE,GOLD),(.13,GOLD,RED))]
        if scene=='spirit':who(0,.0,.32,RED,BLUE,0,'pray',female=True);[who(x,-.03+abs(x)*.25,.26,r,c,-x*260,'pray',beard=x>0) for x,r,c in((-.14,GOLD,RED),(-.075,GREEN,GOLD),(.075,GOLD,GREEN),(.14,RED,GOLD))];v.use(SILVER);v.egg([0,.185,.03],[.03,.014,.012],None,.004)
        if scene=='sleep':who(-.02,-.05,.3,RED,BLUE,-30,'pray',female=True,legs=kneel);[who(x,.02+.02*(i%2),.26,r,c,-x*250,('pray','rest')[i%2],beard=i%2==0) for i,(x,r,c) in enumerate(((-.14,GREEN,GOLD),(-.07,GOLD,RED),(.05,RED,GOLD),(.13,GOLD,GREEN)))]
        if scene=='crown':who(0,-.05,.29,RED,BLUE,0,'pray',female=True,legs=kneel);who(-.12,.02,.3,GOLD,RED,50,'up',beard=True);who(.12,.02,.3,GOLD,GREEN,-50,'bless',beard=True);v.use(GOLD);v.chain([[np.sin(a)*.03,.12,.05+np.cos(a)*.03] for a in np.linspace(0,6.283,13)],[.008]*13,.002)
        return v,9500
    return make
PARTS={'gabriel':(gabriel,.0085,30000,9000),'mary':(mary,.0085,30000,10000),'base':base,'bell':flying(1,((-30,16),(20,30),(110,10),(160,14)),'bell'),'wreath':flying(2,((-60,16),(-20,24),(84,16),(96,14)),'wreath'),'horn':flying(3,((-20,30),(120,30),(70,20),(110,20)),'horn'),
    'lute':musician(5,False),'fiddle':musician(6,True),'father':(father,.0075,14000,6000),'dove':dove,'serpent':serpent,'rose':rose,**{k:medallion(k) for k in('birth','magi','rise','ascend','spirit','sleep','crown')}}
def one(name):p=PARTS[name];return fine(*p) if isinstance(p,tuple) else solid(*p())
if __name__=='__main__':
    names=[n for n in sys.argv[1:] if n in PARTS] or list(PARTS)
    with Pool() as pool:parts=pool.map(one,names,1)
    data=pack(parts);(Path(__file__).resolve().parents[2]/'public/art/models/stoss-statues.bin').write_bytes(data);print(len(data)//1024,'KB',[len(p[2]) for p in parts])
