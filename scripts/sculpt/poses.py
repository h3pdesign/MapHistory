"""The figures of the great frieze of Pergamon: how gods fight and giants fall. Every one looks or moves to the right; the scene turns
it over where it has to. Each function puts its figure into a volume that begins at x=0, y=0 (the ground of the frieze) and is 2.6 m wide.
The poses follow the types that survive on the frieze, not the single slabs."""
import numpy as np
import figure
from figure import *

OTHER={}
def person(v,at,**options):
    """What a scene asks for in OTHER goes before the pose."""
    return figure.person(v,at,**{**options,**OTHER})
M=1.3
def billow(x,y,side=-1,size=1.,rise=.25):
    """A cloak that blows back from the shoulder."""
    s=side*size;return [[((x,y,.12),(x+.02*s,y-.3*size,.1)),((x+.3*s,y+rise*.8,.14),(x+.32*s,y-.32*size,.16)),((x+.58*s,y+rise*.5,.06),(x+.6*s,y-.42*size,.12)),((x+.82*s,y+rise,.03),(x+.78*s,y-.3*size,.04))]]
def tails(x,y,side,a=1.,b=1.,z=.1):
    """Two snakes as legs: one coils to the front, one rises behind."""
    s=side
    return [([(x+s*.33*a,y-.32,z+.06),(x+s*.62*a,y-.58,z+.05),(x+s*.95*a,y-.5,z),(x+s*1.0*a,y-.2,z-.02),(x+s*.82*a,y+.0,z+.04)],1.1),
            ([(x-s*.18*b,y-.4,z+.04),(x+s*.1*b,y-.64,z+.12),(x+s*.42*b,y-.7,z+.13),(x+s*.6*b,y-.55,z+.16),(x+s*.45*b,y-.4,z+.2)],1.)]

def striker(v,seed=0,weapon='spear',arm='shield',dress='hips',beard=False,cloak=True):
    """Lunges with the weapon drawn back."""
    j=person(v,[M,1.13,.16],size=2.12,turn=25,lean=-13,pitch=4,chest=(5,-9,0),look=(62,-4,6),arms=((-118,5),(-172,16),(92,6),(84,12)),legs=((-44,-3),(-30,-4),(56,14),(4,2)),feet=[(-.45,0,1),(1,0,.35)],dress=dress,beard=beard,hair='wild' if beard else 'short',cloak=billow(M-.1,1.72) if cloak else None,seed=seed)
    a,b=j['arms'][0][2],j['arms'][1][2]
    if weapon=='spear':rod(v,a+[-.42,.16,.03],a+[.72,-.2,.09],tip='spear')
    if weapon=='bolt':rod(v,a+[-.05,.03,.04],a+[.24,.03,.06],tip='bolt')
    if weapon=='sword':rod(v,a+[-.02,.02,.03],a+[-.42,.3,.02],tip='sword')
    if weapon=='club':v.chain([a+[.04,-.02,.03],a+[-.28,.14,.02],a+[-.52,.2,0]],[.024,.05,.062],.02,skin=curls(.09,.012,seed))
    if arm=='shield':shield(v,b+[.03,.03,.09],.4,(48,0,0),seed)
    if arm=='skin':v.chain([b+[-.16,-.02,.05],b+[-.1,-.35,.05],b+[-.16,-.62,.02]],[.08,.1,.04],.03,skin=curls(.07,.02,seed))
def thunderer(v,seed=0):
    """Zeus: the chest bare and to the front, one arm drawn back wide with the bolt, the aegis over the other."""
    j=person(v,[M,1.15,.17],size=2.22,turn=18,lean=8,chest=(8,10,0),look=(66,4,4),arms=((-104,4),(-150,18),(97,4),(74,14)),legs=((-24,0),(-6,-4),(52,12),(4,0)),feet=[(-.3,0,1),(1,0,.35)],dress='hips',beard=True,hair='long',cloak=[[((M-.36,1.78,.1),(M-.2,1.35,.08)),((M-.75,1.6,.12),(M-.55,1.1,.12)),((M-.95,1.15,.06),(M-.7,.75,.08)),((M-.85,.7,.05),(M-.55,.45,.06))]],seed=seed)
    a,b=j['arms'][0][2],j['arms'][1][2];rod(v,a+[-.02,.02,.05],a+[.2,.1,.07],tip='bolt')
    v.chain([b+[-.3,0,.04],b+[-.05,.02,.08],b+[.02,-.3,.08],b+[-.08,-.55,.04]],[.07,.11,.13,.05],.04,skin=curls(.07,.022,seed))
def torch(v,seed=0,weapon='torch',shieldarm=False,wings=None,dress='long',hair='knot'):
    """A goddess who presses forward with a torch in both hands or a sword."""
    j=person(v,[M,1.1,.16],size=2.04,turn=38,lean=-10,pitch=5,chest=(28,-12,3),look=(70,-6,10),arms=((-72,18),(62,26),(88,4),(98,16)),legs=((-36,-2),(-24,-4),(44,14),(6,2)),feet=[(-.2,0,1),(1,0,.4)],female=True,dress=dress,hair=hair,cloak=billow(M-.12,1.6,size=.8,rise=.3) if seed%2 else None,wings=wings,seed=seed)
    a,b=j['arms'][0][2],j['arms'][1][2]
    if weapon=='torch':rod(v,a+[-.3,-.12,.03],b+[.3,.08,.05],.02,tip='torch')
    if weapon=='sword':rod(v,b,b+[.4,.18,.02],tip='sword')
    if weapon=='spear':rod(v,a+[-.45,-.16,.03],b+[.5,.16,.04],tip='spear')
    if shieldarm:shield(v,b+[-.05,.0,.1],.36,(40,0,0),seed)
def archer(v,seed=0,female=True):
    j=person(v,[M,1.13,.16],size=2.1,turn=42,lean=2,chest=(30,2,0),look=(80,0,0),arms=((-92,14),(86,30),(93,4),(92,6)),legs=((-30,-3),(-22,-4),(40,14),(4,0)),feet=[(-.2,0,1),(1,0,.4)],female=female,dress='short' if female else None,hair='knot',cloak=billow(M-.1,1.62,size=.75) if not female else None,seed=seed)
    b=j['arms'][1][2];q=[b+np.array(d) for d in((-.08,.52,0),(.02,.42,.02),(.07,.2,.03),(.03,0,.04),(.07,-.2,.03),(.02,-.42,.02),(-.08,-.52,0))];v.chain(curve(q,18),np.interp(np.arange(19),[0,9,18],[.008,.019,.008]),.004)
    rod(v,j['neck']+[-.16,-.24,-.05],j['neck']+[-.26,.12,0],.045)
def grabber(v,seed=0,female=True,dress='long',shield_=True,helmet=False):
    """Reaches down and forward to seize a head by the hair."""
    j=person(v,[M,1.15,.17],size=2.1,turn=-12,lean=-14,pitch=6,chest=(-22,-10,4),look=(55,-14,18),arms=((-86,8),(-108,20),(70,14),(52,20)),legs=((-20,0),(-12,-3),(46,14),(14,0)),feet=[(-.4,0,1),(.9,0,.5)],female=female,dress=dress,helmet=helmet,hair='long',seed=seed,cloak=billow(M+.16,1.62,1,.6,.35) if seed%3==0 else None)
    if shield_:shield(v,j['arms'][0][2]+[-.02,-.02,.08],.42,(-28,0,0),seed)
def fromback(v,seed=0,dress='hips',female=False,weapon='sword',arm='shield'):
    """Seen from behind, a wide step."""
    j=person(v,[M,1.12,.18],size=2.1,turn=158,lean=-10,chest=(188,-12,0),look=(118,-4,4),arms=((-112,4),(-160,14),(84,2),(112,10)),legs=((-40,0),(-28,0),(42,4),(12,0)),feet=[(-.9,0,-.2),(1,0,.0)],female=female,dress=dress,hair='knot' if female else 'short',cloak=billow(M-.2,1.6,size=.7) if seed%2 else None,seed=seed)
    a,b=j['arms'][0][2],j['arms'][1][2]
    if weapon:rod(v,a,a+[.36,.24,.02],tip=weapon) if weapon!='torch' else rod(v,a+[-.1,-.3,.02],a+[.12,.32,.03],.02,tip='torch')
    if arm=='shield':shield(v,b+[.05,.02,-.04],.36,(120,0,0),seed)
def calm(v,seed=0,wings=((-140,0),(135,0))):
    """Upright and winged, a wreath or a jug in the raised hand."""
    j=person(v,[M,1.13,.16],size=2.05,turn=18,lean=-4,chest=(10,-3,0),look=(55,-4,8),arms=((-60,8),(20,30),(104,8),(150,14)),legs=((-14,0),(-10,-4),(22,10),(2,0)),feet=[(-.3,0,1),(.7,0,.7)],female=True,dress='long',hair='knot',wings=wings,seed=seed)
    b=j['arms'][1][2];v.egg(b+[.03,.1,.02],[.07,.09,.07],None,.02)

def beasthead(v,h,kind):
    """Two giants have the head of an animal: Leon the mane and muzzle of a lion, another the horns and neck of a bull."""
    if kind=='lion':
        for i in range(15):a=i*.42;v.egg(h+[.17*np.cos(a)-.03,.17*np.sin(a),-.02],[.085,.085,.07],None,.03,skin=curls(.05,.018,i))
        v.egg(h+[.13,-.04,.09],[.1,.07,.08],None,.04);v.egg(h+[.2,-.02,.11],[.03,.025,.03],None,.02);v.cone(h+[.11,-.09,.15],h+[.2,-.085,.12],.018,.012,.012,carve=True)
    if kind=='bull':
        v.egg(h+[-.03,-.15,-.01],[.2,.17,.15],None,.06)
        for e in (-1,1):v.chain(curve([h+[.02+e*.05,.12,.04],h+[.04+e*.19,.2,.06],h+[.05+e*.19,.36,.06]],10),np.linspace(.036,.009,11),.012);v.egg(h+[e*.17,.05,.02],[.075,.03,.03],None,.015)

def snake(v,seed=0,wings=None,arm='rock',head=None):
    """A giant with snakes for legs who rears up and hurls a rock."""
    j=person(v,[M,.92,.18],size=2.1,turn=22,lean=12,chest=(30,15,0),look=(70,14,-14),arms=((-132,6),(-196,20),(78,10),(118,20)),snakes=tails(M,.92,-1),beard=True,hair='wild',cry=True,wings=wings,seed=seed)
    if head:beasthead(v,j['head'],head)
    if arm=='rock':v.egg(j['arms'][0][2]+[.05,.1,.02],[.13,.1,.1],None,.03,skin=curls(.12,.02,seed))
    if arm=='club':a=j['arms'][0][2];v.chain([a,a+[-.2,.18,0],a+[-.34,.24,0]],[.026,.045,.06],.02,skin=curls(.08,.01,seed))
    if arm=='skin':b=j['arms'][1][2];v.chain([b+[-.2,-.1,.03],b+[-.02,0,.06],b+[.03,-.3,.05],b+[.0,-.5,.02]],[.08,.09,.1,.04],.03,skin=curls(.07,.02,seed))
def snakeback(v,seed=0,wings=((-120,0),(None,0))):
    """Porphyrion: a mighty back, one arm wrapped in a skin."""
    j=person(v,[M,.9,.19],size=2.2,turn=172,lean=10,chest=(196,12,0),look=(238,10,-8),arms=((-98,6),(-120,10),(116,2),(186,6)),snakes=tails(M,.9,1,.9),beard=True,hair='wild',wings=wings,seed=seed)
    a=j['arms'][0][2];v.chain([a+[.2,.05,.05],a+[0,0,.08],a+[-.04,-.3,.06],a+[.02,-.56,.02]],[.08,.1,.1,.04],.03,skin=curls(.07,.02,seed))
    rod(v,j['arms'][1][2],j['arms'][1][2]+[-.18,.16,0],tip='sword')
def kneel(v,seed=0,helmet=False,dress=None,snakes=False,wings=None,beard=False,head=None):
    """Sinks to one knee, throws the head back and tries to fend off."""
    j=person(v,[M,.66,.2],size=2.08,turn=14,lean=17,chest=(2,20,-6),look=(38,24,-24),arms=((-76,12),(-6,18),(138,8),(196,18)),legs=((-62,10),(28,-4),(82,18),(-4,0)),feet=[(-1,-.25,.1),(1,0,.35)],snakes=tails(M,.68,1,1.1,.9) if snakes else None,beard=beard,hair='wild',cry=True,helmet=helmet,dress=dress,wings=wings,seed=seed)
    if head:beasthead(v,j['head'],head)
    if helmet:shield(v,j['arms'][0][2]+[-.03,-.06,.07],.38,(-34,0,0),seed)
def pulled(v,seed=0,wings=((-128,0),(118,0))):
    """Alkyoneus: torn up by the hair, the body one long diagonal, the snake at the breast."""
    j=person(v,[M,.86,.19],size=2.15,turn=-6,lean=24,chest=(-10,28,-4),look=(40,34,-30),arms=((-118,8),(-172,12),(62,14),(96,20)),legs=((36,16),(-28,0),(70,10),(44,0)),feet=[(-.9,-.3,.3),(.9,-.3,.2)],hair='wild',cry=True,wings=wings,seed=seed)
    q=curve([(M+.55,.3,.2),(M+.2,.45,.34),(M-.12,.75,.38),(M+.1,1.0,.36),(M-.16,1.2,.36),(M-.12,1.38,.38)],30);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.3,.9,.96,1],[.018,.036,.03,.036,.016]),.008,skin=scales(q,np.arange(len(q)),2.))
def sitting(v,seed=0,snakes=False,helmet=False):
    """Down on the ground, propped on one arm."""
    j=person(v,[M+.1,.3,.2],size=2.02,turn=24,lean=34,chest=(12,38,0),look=(56,20,-20),arms=((-52,-2),(-8,4),(112,14),(168,20)),legs=((112,20),(14,4),(84,10),(98,0)),feet=[(1,0,.4),(.3,1,.4)],snakes=[([(M+.5,.42,.24),(M+.85,.3,.2),(M+1.05,.55,.14),(M+.85,.75,.12)],1),([(M+.45,.16,.26),(M+.9,.1,.22),(M+1.15,.2,.16)],1)] if snakes else None,beard=seed%2==0,hair='wild',cry=True,helmet=helmet,seed=seed)
def dead(v,seed=0):
    """Stretched out along the ground."""
    person(v,[M+.05,.19,.2],size=1.98,turn=20,lean=82,chest=(28,88,0),look=(30,112,-10),arms=((-150,8),(-120,4),(-78,20),(-30,16)),legs=((82,8),(94,0),(104,20),(58,6)),feet=[(.4,.9,.3),(.8,-.4,.4)],hair='wild',beard=seed%2==1,seed=seed)
def warrior(v,seed=0,arm='shield'):
    """A giant in armour on human legs who still holds his ground."""
    j=person(v,[M,1.08,.17],size=2.08,turn=30,lean=6,chest=(22,8,0),look=(64,4,-6),arms=((-108,6),(-158,14),(86,10),(72,16)),legs=((-34,-2),(-20,-4),(38,12),(-8,2)),feet=[(-.4,0,1),(1,0,.35)],helmet=True,dress='short' if seed%2 else None,seed=seed)
    a,b=j['arms'][0][2],j['arms'][1][2];rod(v,a+[-.3,.12,.03],a+[.5,-.08,.08],tip='spear')
    if arm=='shield':shield(v,b+[.03,.02,.09],.4,(38,0,0),seed)
def rising(v,seed=0):
    """Gaia: she rises from the ground only to the breast and begs."""
    person(v,[M,-.28,.18],size=2.1,turn=0,lean=10,chest=(-10,12,0),look=(-40,18,-22),arms=((-128,14),(-176,14),(118,14),(166,18)),legs=((-6,0),(-2,0),(6,0),(2,0)),female=True,dress='long',hair='long',seed=seed)
def flying(v,seed=0):
    """Nike comes flying with the wreath."""
    j=person(v,[M-.1,1.42,.14],size=1.7,turn=52,lean=-34,chest=(44,-26,6),look=(76,-10,10),arms=((-20,14),(56,24),(88,8),(92,14)),legs=((-36,0),(-56,-4),(-6,10),(-34,0)),feet=[(-.7,-.7,.2),(-.6,-.8,.3)],female=True,dress='long',hair='knot',wings=((-132,0),(-158,0)),seed=seed)
    b=j['arms'][1][2]+np.array([.1,.02,.03]);v.chain([b+[np.cos(a)*.1,np.sin(a)*.1,0] for a in np.linspace(0,6.283,17)],[.022]*17,.006,skin=curls(.04,.008,seed))
def rider(v,seed=0,mount='horse',weapon='torch'):
    if mount=='horse':
        horse(v,[M,1.0,.12],1.32,1,pitch=10,seed=seed);y=1.36;x=M-.06
        person(v,[x,y,.22],size=1.78,turn=28,lean=4,chest=(150,2,0),look=(110,0,0),arms=((-70,8),(-120,14),(74,4),(60,8)),legs=((62,24),(6,2),(48,26),(-4,2)),feet=[(.6,-.6,.5),(.6,-.6,.5)],female=True,dress='long',hair='knot',cloak=billow(x-.1,1.86,size=.6),seed=seed)
    else:
        beast(v,[M,.66,.14],1.02,1,mount,pitch=10,seed=seed)
        j=person(v,[M-.05,1.14,.22],size=1.86,turn=40,lean=0,chest=(30,0,0),look=(72,0,0),arms=((-88,12),(84,28),(92,4),(90,8)),legs=((58,22),(4,2),(44,26),(-4,2)),feet=[(.7,-.5,.5),(.7,-.5,.5)],female=True,dress='long',hair='long',cloak=billow(M-.16,1.7,size=.7),seed=seed)
        b=j['arms'][1][2];q=[b+np.array(d) for d in((-.08,.42,0),(.03,.28,.02),(.04,0,.04),(.03,-.28,.02),(-.08,-.42,0))];v.chain(curve(q,14),[.014]*15,.004)
def team(v,seed=0,wings=False,n=0):
    """One horse of a chariot, rearing; n sets how far it is behind and ahead of the others."""
    horse(v,[M+.1*n,1.0+.05*n,.2-.06*n],1.4,1,pitch=24+3*n,legs=((68,0),(-20+14*n,0),(84,8),(6-16*n,0),(-22,0),(26,0),(-34,8),(14,0)),neck=(34+7*n,12-4*n),nose=62-9*n,seed=seed)
    if wings:wing(v,[M+.24+.1*n,1.18+.05*n,.3-.06*n],205-16*n,4,1.75,-1,seed)
def driver(v,seed=0,female=True,beard=False):
    """In the chariot, reins in one hand."""
    wheel(v,[M-.1,.46,.24],.42,(18,0,0));v.box([M-.05,.92,.14],[.4,.05,.1],rot(0,4),.02,.03);v.box([M+.3,1.1,.14],[.05,.24,.12],rot(0,-6),.03,.03)
    person(v,[M-.1,1.38,.14],size=1.72,turn=40,lean=-10,chest=(34,-13,0),look=(74,-6,4),arms=((-112,8),(-160,14),(76,10),(88,16)),legs=((-22,0),(-16,0),(26,10),(-2,0)),feet=[(.8,0,.5),(.8,0,.5)],female=female,dress='long' if female else 'short',beard=beard,hair='knot' if female else 'long',cloak=billow(M-.2,1.86,size=.75),seed=seed)
def merman(v,seed=0):
    """Triton: a man in front, the forelegs of a horse, a fish's tail behind, a wing of fins."""
    q=curve([(M-.1,.95,.14),(M-.42,.78,.16),(M-.78,.5,.14),(M-1.05,.32,.1),(M-1.18,.62,.08),(M-.98,.86,.08)],36);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.3,.7,1],[.2,.18,.1,.04]),.03,skin=scales(q,np.arange(len(q)),2.6))
    e=q[-1];[v.egg(e+way(a,0)*.13,[.045,.15,.016],frame(way(a,0)),.01) for a in(110,150,60)]
    for a,z in((58,.24),(74,.06)):v.chain([np.array([M,.86,z]),np.array([M,.86,z])+way(a)*.36,np.array([M,.86,z])+way(a)*.36+way(a-78)*.32,np.array([M,.86,z])+way(a)*.36+way(a-60)*.46],[.11,.052,.034,.05],.03)
    person(v,[M,1.12,.17],size=2.0,turn=24,lean=-8,chest=(16,-10,0),look=(60,-4,0),arms=((-116,4),(-164,14),(88,8),(70,14)),legs=((-4,-30),(-4,-30),(10,-30),(6,-30)),wings=((-126,0),(None,0)),beard=True,hair='wild',seed=seed)
def lion(v,seed=0):beast(v,[M,.62,.17],.98,1,'lion',pitch=8,seed=seed)
def hound(v,seed=0):beast(v,[M,.42,.24],.72,1,'dog',pitch=16,seed=seed)
def bird(v,seed=0):eagle(v,[M,1.72,.12],1.12,1,seed)
def seahorse(v,seed=0):
    horse(v,[M+.2,1.1,.14],1.3,1,pitch=26,legs=((72,0),(-10,0),(90,8),(10,0),(-80,-60),(0,0),(-80,-60),(0,0)),seed=seed)
    q=curve([(M-.2,.92,.14),(M-.5,.6,.15),(M-.9,.4,.12),(M-1.15,.7,.08),(M-.95,.95,.06)],30);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.4,.8,1],[.24,.17,.08,.04]),.05,skin=scales(q,np.arange(len(q)),2.6));e=q[-1];[v.egg(e+way(a,0)*.12,[.045,.14,.016],frame(way(a,0)),.01) for a in(110,150,60)]

def night(v,seed=0):
    """Nyx, or a Fate: strides forward, a jar with a snake around it raised for the throw, the other hand at the rim of a shield."""
    j=person(v,[M,1.13,.17],size=2.12,turn=28,lean=-9,chest=(10,-7,0),look=(66,-5,6),arms=((-96,6),(-124,24),(78,12),(86,16)),legs=((-34,-2),(-24,-4),(46,14),(4,0)),feet=[(-.4,0,1),(1,0,.4)],female=True,dress='long',hair='knot',cloak=billow(M-.12,1.72,size=.85,rise=.3),seed=seed)
    a=j['arms'][0][2]+np.array([-.02,.09,.06]);v.egg(a,[.135,.15,.13],None,.01);v.cone(a+[.02,.13,0],a+[.03,.2,0],.05,.06,.015)
    q=curve([a+[-.13,-.1,.08],a+[.02,-.05,.15],a+[.14,.0,.09],a+[.0,.06,.15],a+[-.13,.08,.08],a+[-.2,.0,.06]],26);v.chain(q,np.linspace(.026,.014,len(q)),.006,skin=scales(q,np.arange(len(q)),2.))

# The quieter tale of Telephos on the walls of the court.
def standing(v,seed=0,female=False,staff=False,beard=False):
    k=seed%4;a=(((-18,10),(30,20),(24,10),(60,26)),((-40,8),(-10,14),(62,14),(120,18)),((-14,6),(-6,8),(88,10),(70,14)),((-30,14),(60,34),(20,8),(8,10)))[k]
    j=person(v,[M,1.1,.12],size=2.0,turn=(20,-25,35,150)[k],lean=(-3,3,0,2)[k],look=((60,0,0),(-60,0,0),(75,0,4),(110,0,0))[k],arms=a,legs=((-6,0),(-3,0),(12,8),(-3,0)),female=female,dress='long' if female or k%2 else 'short',beard=beard,hair='knot' if female else 'short',seed=seed)
    if staff:rod(v,[M+.42,.05,.14],[M+.36,2.05,.16],.018)
def tree(v,seed=0):
    q=curve([(M,.02,.04),(M+.08,.6,.05),(M-.04,1.2,.05),(M+.1,1.8,.04)],16);v.chain(q,np.linspace(.09,.03,17),.02,skin=curls(.12,.012,seed))
    for i in range(11):
        a=i*2.4;v.chain([q[-6],[M+.05+.3*np.cos(a),1.72+.24*np.sin(a),.05]],[.022,.012],.02);v.egg([M+.05+.42*np.cos(a),1.74+.32*np.sin(a),.05],[.17,.15,.05],None,.02,skin=curls(.09,.03,seed+i))
def throne(v,seed=0,female=False):
    v.box([M-.18,.45,.1],[.26,.05,.14],None,.01);[v.box([M-.18+x,.22,.12],[.03,.22,.05],None,.01) for x in(-.2,.2)];v.box([M-.42,.85,.08],[.035,.45,.1],None,.01)
    person(v,[M-.16,.72,.14],size=1.95,turn=58,chest=(40,0,0),look=(72,0,0),arms=((-30,14),(60,26),(56,14),(96,12)),legs=((78,20),(6,4),(70,14),(-4,0)),feet=[(1,0,.4),(1,0,.3)],female=female,dress='long',beard=not female,hair='knot' if female else 'long',seed=seed)
def altar(v,seed=0):
    v.box([M,.42,.09],[.32,.36,.1],None,.01);v.box([M,.8,.1],[.38,.04,.13],None,.01);v.box([M,.05,.1],[.38,.05,.13],None,.01)

def hero(v,seed=0):
    """Herakles leans on his club, the lion's skin below his arm."""
    j=person(v,[M,1.1,.12],size=2.05,turn=24,lean=7,look=(62,8,6),arms=((-34,8),(14,24),(26,4),(4,10)),legs=((-4,0),(-2,0),(20,10),(-14,4)),beard=True,hair='wild',seed=seed)
    b=j['arms'][1][2];v.chain([[M+.34,.05,.12],[M+.36,.6,.12],b+[.02,.0,.02]],[.03,.05,.075],.02,skin=curls(.09,.012,seed));v.chain([b+[.04,.05,.05],b+[.06,-.3,.06],b+[.0,-.62,.04]],[.09,.11,.05],.03,skin=curls(.07,.02,seed))
def carpenter(v,seed=0,tool='adze'):
    """Bends over his work."""
    low=seed%2;j=person(v,[M,.98-.3*low,.14],size=1.95,turn=48,lean=-34+8*low,chest=(44,-44+10*low,0),look=(70,-30,0),arms=((30,16),(74,20),(44,4),(84,6)),legs=((-24,0),(-10,0),(34,10),(-6,0)) if not low else ((-50,0),(24,0),(74,14),(0,0)),feet=[(.6,0,.6),(.8,0,.4)],dress='short',beard=low==0,seed=seed)
    b=j['arms'][1][2];rod(v,b+[-.12,-.1,.02],b+[.18,.14,.03],.013)
    if tool=='adze':v.box(b+[.2,.1,.03],[.02,.1,.02],rot(0,20),.004)
    if tool=='saw':v.box(b+[.14,-.12,.03],[.3,.035,.008],rot(0,-24),.003)
def boat(v,seed=0):
    """The chest-like boat for Auge and its curved lid."""
    v.box([M,.42,.12],[.62,.16,.12],rot(0,5),.05,.01);v.box([M,.43,.2],[.5,.09,.06],rot(0,5),.03,.004,carve=True)
    for x in (-.42,-.14,.14,.42):v.box([M+x,.42,.235],[.015,.15,.012],rot(0,5),.003,.006)
    for x in (-.4,.4):v.box([M+x,.13,.12],[.045,.14,.1],None,.01)
    v.egg([M+.05,.98,.05],[.62,.16,.08],rot(0,-12),.01,skin=curls(.2,.004,seed))
def mourning(v,seed=0):
    """Auge sits on a rock, wrapped in her cloak."""
    v.egg([M-.05,.36,.05],[.5,.38,.12],None,.04,skin=curls(.2,.03,seed))
    person(v,[M-.05,.78,.16],size=1.9,turn=42,lean=-6,chest=(38,-16,0),look=(48,-26,0),arms=((-10,20),(70,26),(24,24),(140,20)),legs=((70,24),(8,6),(62,18),(-6,4)),female=True,dress='long',hair='long',cloak=[[((M-.2,1.5,.12),(M+.2,1.46,.16)),((M-.34,1.05,.12),(M+.2,1.0,.24)),((M-.42,.5,.1),(M+.1,.55,.24))]],seed=seed)
def idol(v,seed=0):
    """A statue of Athena on its base."""
    v.box([M,.36,.08],[.2,.34,.08],None,.01);v.box([M,.72,.08],[.25,.03,.1],None,.006);person(v,[M,1.32,.08],size=1.12,turn=0,female=True,dress='long',helmet=True,hair='long',arms=((-40,8),(-150,10),(16,8),(6,12)),legs=((-3,0),(-2,0),(3,0),(2,0)),seed=seed);shield(v,[M+.2,.98,.12],.19,(12,0,0),seed);rod(v,[M-.24,.78,.1],[M-.24,1.98,.1],.012,tip='spear')
def child(v,x,y,s=.72,lean=0,seed=0):
    person(v,[x,y,.2],size=s,turn=20,lean=lean,look=(30,10,10),arms=((-70,10),(-120,14),(70,10),(120,14)),legs=((-24,4),(10,4),(40,10),(-6,0)),seed=seed)
def suckle(v,seed=0):
    """The lioness lets the child drink."""
    beast(v,[M,.72,.14],.98,1,'lion',legs=((8,0),(2,0),(-6,8),(0,0),(6,0),(-6,0),(-14,6),(2,0)),look=-50,seed=seed);child(v,M-.16,.24,.74,-18,seed)
def bath(v,seed=0):
    """Two nymphs wash the child in a basin."""
    v.egg([M,.5,.16],[.36,.16,.14],None,.01);v.box([M,.66,.16],[.32,.07,.1],None,.01,.004,carve=True);v.cone([M,.36,.14],[M,.05,.14],.05,.11,.03);child(v,M,.82,.7,6,seed)
    person(v,[M-.62,.92,.12],size=1.9,turn=52,lean=-20,chest=(54,-26,0),look=(76,-20,0),arms=((26,18),(80,18),(50,8),(96,8)),legs=((-22,0),(-12,0),(34,8),(-4,0)),feet=[(.8,0,.4),(.8,0,.4)],female=True,dress='long',hair='knot',seed=seed)
    person(v,[M+.62,.92,.12],size=1.9,turn=-52,lean=20,chest=(-54,26,0),look=(-76,20,0),arms=((-50,8),(-96,8),(-26,18),(-80,18)),legs=((-34,8),(4,0),(22,0),(12,0)),feet=[(-.8,0,.4),(-.8,0,.4)],female=True,dress='long',hair='knot',seed=seed+1)
def ship(v,seed=0):
    """A ship at the shore, two men aboard."""
    for x,s in ((-.35,2),(.4,5)):person(v,[M+x,1.22,.08],size=1.6,turn=30,look=(60,0,0),arms=((-30,8),(20,24),(50,10),(120,16)),dress='short',beard=s==5,seed=seed+s)
    q=curve([(M-1.2,1.3,.04),(M-1.12,.86,.1),(M-.7,.56,.16),(M,.5,.18),(M+.7,.56,.16),(M+1.1,.78,.1),(M+1.24,1.12,.04)],40);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.2,.5,.8,1],[.05,.17,.24,.17,.05]),.02)
    for o in (.1,.2):v.chain(q+np.array([0,o,.06]),[.022]*len(q),.008)
    rod(v,[M+.02,.8,.04],[M+.02,2.22,.04],.028);rod(v,[M-.6,2.02,.05],[M+.6,2.06,.05],.02)
def couch(v,seed=0,female=False,dead=False):
    """Someone lies on a bed with turned legs."""
    v.box([M,.56,.14],[.86,.05,.13],None,.01);v.box([M,.68,.13],[.84,.08,.12],None,.05,.02,skin=curls(.2,.01,seed))
    for x in(-.76,.76):v.chain([[M+x,.5,.16],[M+x,.38,.16],[M+x,.3,.16],[M+x,.04,.16]],[.06,.035,.06,.035],.02)
    v.egg([M-.68,.86,.13],[.2,.11,.1],None,.02)
    if dead:person(v,[M+.02,.86,.16],size=1.8,turn=20,lean=84,chest=(20,86,0),look=(24,82,0),arms=((-60,14),(-84,10),(70,20),(100,20)),legs=((86,4),(90,0),(92,8),(90,0)),feet=[(.2,.9,.3),(.2,.9,.3)],female=female,dress='long',hair='long',seed=seed)
    else:person(v,[M-.12,.88,.17],size=1.85,turn=30,lean=38,chest=(26,30,0),look=(56,10,0),arms=((-50,4),(30,16),(70,14),(110,20)),legs=((82,10),(96,0),(96,14),(70,0)),feet=[(.5,.7,.4),(.5,.7,.4)],female=female,dress='long' if female else 'hips',beard=not female,hair='long',seed=seed)
def serpent(v,seed=0):
    """The great snake that rises between mother and son."""
    q=curve([(M+.5,.12,.12),(M+.1,.2,.2),(M-.4,.16,.16),(M-.3,.42,.12),(M+.2,.4,.2),(M+.26,.75,.16),(M-.08,1.05,.14),(M+.12,1.45,.16),(M+.02,1.74,.18),(M+.22,1.84,.18)],60);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.2,.7,.95,1],[.02,.06,.075,.05,.06]),.012,skin=scales(q,np.arange(len(q)),2.2));v.egg(q[-1]+[.05,0,0],[.09,.055,.055],None,.015)
def fallenhorse(v,seed=0):
    """Two Scythians fallen over a horse."""
    horse(v,[M-.1,.42,.08],1.15,1,pitch=-8,legs=((96,0),(160,0),(80,8),(150,0),(-80,0),(60,0),(-96,8),(40,0)),neck=(96,8),nose=120,seed=seed)
    person(v,[M+.12,.62,.24],size=1.75,turn=30,lean=70,chest=(34,84,0),look=(30,110,-10),arms=((-150,8),(-120,4),(-60,20),(-20,16)),legs=((78,10),(60,0),(100,18),(130,6)),dress='short',hair='long',seed=seed)
def vine(v,seed=0):
    """The vine that Dionysos lets grow."""
    q=curve([(M-.3,.03,.06),(M-.16,.5,.12),(M+.12,.75,.08),(M+.04,1.2,.1),(M+.3,1.6,.06),(M+.2,2.0,.05)],30);v.chain(q,np.linspace(.045,.018,len(q)),.015,skin=curls(.09,.008,seed))
    for i in range(6,30,3):
        for e in (-1,1):p=q[i]+[e*.12,.05,.04];v.cone(q[i],p,.01,.008,.01);v.egg(p+[e*.05,0,.01],[.075,.065,.016],rot(e*18,e*30),.01,skin=curls(.04,.008,i))
    for i in (12,21):[v.egg(q[i]+[.1+.03*((k%3)-1),-.08-.035*(k//3),.07],[.022]*3,None,.004) for k in range(9)]
def hostage(v,seed=0):
    """Telephos has fled to the altar and holds little Orestes under his arm."""
    v.box([M-.1,.36,.1],[.4,.33,.12],None,.01);v.box([M-.1,.72,.1],[.46,.035,.15],None,.008);v.box([M-.1,.03,.1],[.46,.04,.15],None,.008)
    person(v,[M-.1,.95,.2],size=1.95,turn=34,lean=6,chest=(26,8,0),look=(-50,6,0),arms=((-70,6),(-24,20),(52,10),(66,24)),legs=((66,24),(8,4),(96,8),(24,0)),feet=[(.8,0,.5),(.9,.1,.3)],beard=True,hair='long',cloak=[[((M-.4,1.6,.1),(M-.2,1.6,.08)),((M-.56,1.1,.12),(M-.3,1.1,.1)),((M-.5,.8,.1),(M-.32,.8,.1))]],seed=seed);child(v,M+.5,1.24,.8,30,seed)
def table(v,seed=0):
    """Two princes on their chairs at the meal."""
    for x,e in ((-.52,1),(.52,-1)):
        v.box([M+x-e*.02,.46,.1],[.24,.045,.13],None,.01);[v.box([M+x+q,.22,.12],[.03,.22,.05],None,.01) for q in(-.18,.18)]
        person(v,[M+x,.72,.14],size=1.9,turn=52*e,chest=(36*e,0,0),look=(70*e,0,0),arms=(((-24,14),(56,26),(58,14),(104,12)) if e>0 else ((-58,14),(-120,12),(24,14),(-50,26))),legs=(((78,20),(6,4),(70,14),(-4,0)) if e>0 else ((-70,14),(4,0),(-78,20),(-6,4))),feet=[(e,0,.4),(e,0,.3)],dress='hips',beard=e>0,seed=seed+e)
def shrine(v,seed=0):
    """A goddess enthroned in a small temple."""
    for x in(-.62,.62):v.box([M+x,.95,.12],[.07,.9,.09],None,.01);v.box([M+x,1.88,.12],[.1,.05,.12],None,.006)
    v.box([M,.05,.12],[.78,.06,.14],None,.008);v.box([M,1.98,.12],[.8,.06,.13],None,.008);v.sheet([M-.82,2.04,.1],[M+.82,2.04,.1],[M,2.28,.1],.06,.01);throne(v,seed,True)
