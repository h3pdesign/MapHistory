"""The friezes of the Pergamon Altar as pictures for src/sculptures/pergamon.js: python3 scripts/sculpt/pergamon.py [--look FOLDER]

Writes public/art/models/pergamon-normals.webp (direction of the surface in red and green, light in the depths in blue) and
pergamon-height.webp (how far it stands out, up to DEEP metres), one row for each side, seen from outside: east, north, south, and
west with the two fronts beside the stairs and their inner sides. The frieze of the court goes into telephos-normals.webp and
telephos-height.webp: its north and south wall in the first row, the east wall in the second. Who fights where and what happens follows
Winnefeld's Guide to the Pergamon Museum (Berlin 1904) in the order that the museum uses today, the
figures themselves are free after the types on the frieze. A line below is: place of the figure in metres from the left, its pose
in poses.py, < where it looks to the left, how far it stands before the others in centimetres, and its options, scale and lift
(in metres above the ground of the frieze) among them. src/sculptures/pergamonFigures.js explains the same places.
"""
import os,sys
from inspect import signature
os.environ.setdefault('OMP_NUM_THREADS','1')
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).parent))
import poses
from figure import Volume
from panels import finish

# --fast is for a look only. SMALL is the size of the figures in the court beside those of the great frieze.
HIGH,DEEP,LONG,WIDE=2.3,.6,31.2,6144
LOW,SMALL,COURT,NARROW=1.58,1.58/2.3,29.4,4096
FAST='--fast' in sys.argv
STEP=LONG/8192*(2 if FAST else 1)
STEP2=COURT/NARROW/2*(2 if FAST else 1)
SIDES={
# Hecate, Artemis, Leto, Apollo, Demeter, Hera, Heracles, Zeus, Athena, Ares.
'east':"""
.75 torch -6 weapon='spear'|1.0 torch 4 shieldarm=True|1.85 hound 11 scale=.8|2.4 snake < 0 arm='rock'|3.0 dead 8|4.0 archer 3|4.95 hound 9|5.35 sitting < 2 snakes=True|6.3 warrior < 0|7.4 torch 3 seed=11
8.6 sitting < 5 wings=[(None,0),(128,0)]|10.1 archer 3 female=False,dress='hips'|11.1 dead 9|11.55 snake < -2 seed=6|12.5 torch 3 weapon='sword'|13.5 kneel < 2 snakes=True
14.75 driver 2|16.1 dead 12|16.3 team -4 wings=True,n=2|16.3 team 1 wings=True,n=1|16.3 team 6 wings=True,n=0|18.7 striker 4 weapon='club',arm='skin',dress=None,beard=True,cloak=False|19.75 sitting < 8
20.95 thunderer 8|22.0 kneel < 6|22.7 bird 0|23.35 snakeback < 5|25.0 pulled 4|26.25 grabber < 8 helmet=True|27.25 rising < 12|27.5 flying < 0
28.75 team < -2 n=1|28.75 team < 4|28.6 dead 12|30.3 driver < 3 female=False,beard=True""",
# Aphrodite, Eros, Dione, the Dioscuri, a god with a tree, a winged goddess, a god in a short dress, Nyx, the Fates, Ceto and her lion, Poseidon.
'north':"""
.95 grabber 4 shield_=False|1.75 dead 10|2.15 sitting < 2|2.75 flying < -3 scale=.62,lift=1.0|3.3 torch 3 seed=5,weapon='sword'|4.35 snake < 1 arm='skin',wings=[(None,0),(135,0)]|5.4 striker 5 dress=None,cloak=True|6.4 kneel < 5 helmet=True|7.55 fromback 5 seed=3,arm='none'
7.95 snake < -5 arm='none',seed=9|9.05 striker 3 beard=True,arm='skin',weapon='club',cloak=False|9.95 dead 10|10.35 snakeback < 1|11.35 torch 4 weapon='spear',seed=8,wings=[(-138,0),(None,0)]|12.3 kneel < 5 snakes=True,seed=9|13.35 striker 3 dress='short',cloak=False,weapon='sword',seed=4|14.25 sitting < 8|14.95 warrior < 0 seed=5
16.2 night 6|17.35 kneel < 5 helmet=True,beard=True,seed=4|18.35 torch 0 seed=7,weapon='sword'|19.25 torch 4 weapon='sword',seed=21|20.15 snake < 1 arm='none',seed=12|21.05 grabber 5 seed=2,shield_=False|21.9 sitting < 6 seed=7
22.75 snake -1 wings=[(-128,0),(None,0)],arm='skin',seed=14|23.75 torch < 5 weapon='spear',seed=15|24.0 dead 13|24.6 lion < 9|25.75 seahorse < -2|25.95 seahorse < 5|27.3 striker < 6 weapon='spear',beard=True,arm='skin'""",
# Rhea, a goddess, Hephaestus, the bull giant and the kneeling god, Eos, Helios, Theia, Selene, Aither and Leon, Uranos, Themis, Phoebe, Asteria.
'south':"""
1.35 rider 4 mount='lion'|1.0 bird -2 scale=.8,lift=.35|2.7 torch 2 seed=5|3.75 striker 4 weapon='club',arm='none',beard=True,cloak=False|4.95 snake < 5 arm='none',head='bull',seed=6|5.85 fromback < 3 weapon='sword',arm='none'|7.3 rider < 3|8.75 warrior 2 arm='skin',seed=2
9.95 team < -4 n=2|9.95 team < 2 n=1|9.95 team < 7|9.75 dead 13|11.6 driver < 3 female=False|13.0 torch 3 weapon='torch',seed=3|14.1 striker < 1 weapon='spear',arm='none',cloak=False|15.6 rider < 4 seed=5|15.5 dead 12|17.3 fromback 4 seed=2,arm='none',weapon=None
18.2 snake < 3 head='lion',arm='none',seed=8|19.5 striker 4 weapon='sword',arm='none',beard=True,dress='short',wings=[(-128,0),(None,0)],cloak=False|20.55 kneel < 6 wings=[(None,0),(125,0)]|21.6 torch 4 seed=13,weapon='sword'|22.6 sitting < 6 seed=5
23.7 torch 4 weapon='torch',seed=17|24.75 snake < 0 wings=[(None,0),(135,0)],arm='club',seed=3|25.0 dead 12 seed=3|26.2 kneel < 4 snakes=True,seed=13|25.5 hound 10 scale=.85|27.2 grabber < 6 seed=5,shield_=False""",
# The front beside the stairs in the north with Triton and Amphitrite, its inner side with Nereus, Doris, Oceanus and Tethys, where the steps
# rise before the frieze, the inner side in the south with the eagle and the nymphs, its front with Dionysus and Semele.
'west':"""
1.3 merman 4|2.25 sitting < 8|2.75 striker < 0 arm='skin',weapon='sword',cloak=False,beard=True|3.85 snake < 2 seed=4|4.85 torch < 5 weapon='sword',seed=4
6.25 torch -3 weapon='spear',female=False,beard=True,dress='long',seed=2|7.05 grabber 5 seed=4,shield_=False|7.95 kneel < 6 snakes=True,lift=.12|8.55 torch -4 seed=6,lift=.35|9.15 striker 5 beard=True,weapon='club',arm='none',cloak=False,dress='short',lift=.15|10.1 kneel < 3 lift=.65,scale=.8|10.95 bird < 4 lift=.25,scale=.85
11.85 bird 4 lift=.25,scale=.85|12.75 snake 1 lift=.45,scale=.8,wings=[(-128,0),(126,0)],arm='skin',seed=10|13.95 torch < 4 seed=8,lift=.3,scale=.92|15.1 archer < 4 seed=3|16.2 torch < 2 weapon='sword',seed=14
17.95 striker 5 weapon='spear',arm='none',dress='short',hair='long'|18.55 standing 9 scale=.68,seed=2|18.9 standing 5 scale=.68,seed=6|19.75 dead 11|20.0 sitting 0|20.75 lion < 9|21.75 torch < 3 weapon='spear',seed=12""",
}
# In metres of the court itself. North: Heracles at the court of Aleos and Auge under the oak, the child is set out, the boat, Teuthras at the shore,
# the cult of Athena. South: the oracle, the landing in Argos, the welcome, the meal, Orestes, the healing, the altar, the bed.
TELEPHOS={
'first':"""
.7 throne 0 seed=6,female=True|1.5 standing 0 seed=5,beard=True,staff=True|2.35 hero < 3|3.25 tree -2 seed=2|3.75 standing < 0 seed=3,female=True
4.95 standing 0 seed=4,female=True|5.4 tree -2 seed=3|5.95 standing < 0 seed=10,female=True|6.95 carpenter 2 tool='saw'|7.75 boat 0|8.55 carpenter < 2 seed=1|9.55 mourning 0
10.7 standing 0 seed=2,beard=True,staff=True|11.45 warrior 0 seed=1,arm='none'|12.45 standing 0 seed=5,female=True|13.15 idol 0|13.9 standing < 0 seed=9,female=True
15.4 standing 0 seed=6,beard=True|16.15 idol 0 seed=2|17.7 ship 0|18.95 standing 0 seed=1,beard=True|19.55 standing < 0 seed=2,beard=True,staff=True|20.15 standing < 0 seed=4|21.15 table 0
22.15 standing 0 seed=13,beard=True,staff=True|22.95 hostage 0|23.7 kneel < 0 dress='long',female=True,hair='long',cry=False,seed=2|24.65 throne 0 seed=4|25.35 carpenter < 3 seed=3,tool=None
26.15 carpenter 0 seed=2|26.6 altar 1|27.4 shrine -2|28.65 couch 0 seed=3""",
# East: Heracles finds his son, the nymphs, the voyage, the arms, the war against Idas, the wedding, the snake, Hiera falls, her funeral, the
# Scythians, the battle on the Caicus, Achilles, the vine and Dionysus.
'second':"""
.75 hero 0 seed=2|1.55 tree -3 seed=5|1.95 suckle < 3|3.6 bath 0|5.6 ship < 0 seed=4|7.0 standing 0 seed=0|7.65 warrior 0 seed=1|8.45 standing < 0 seed=9,female=True|9.05 standing < 0 seed=11,female=True
10.0 striker 0 dress='short',weapon='spear'|10.9 warrior < 0 seed=3|12.0 standing 0 seed=5,beard=True|12.7 standing 0 seed=10,female=True|13.85 couch 0 seed=2,female=True|14.75 serpent 3|15.25 striker < 0 weapon='sword',arm='none',cloak=False
16.55 rider 0 seed=3,weapon='club'|17.45 striker < 0 helmet=True,weapon='spear'|18.75 couch < 0 seed=5,female=True,dead=True|19.45 standing < -2 seed=7,female=True|20.45 fallenhorse 2|21.1 warrior < 0 seed=5,arm='none'
21.6 dead 4|21.85 striker 0 weapon='sword',cloak=False,seed=3|22.45 sitting < 0 seed=2,cry=False|23.2 fromback 0 weapon='spear',arm='none'|23.95 kneel < 2 dress='short',beard=True|24.5 vine 0|25.1 standing < 1 seed=4,staff=True,hair='long'""",
}
def one(job):
    side,x,pose,turned,front,options,seed,high,step=job;kw=eval(f'dict({options})');kw.setdefault('seed',seed);scale=kw.pop('scale',1);lift=kw.pop('lift',0)
    # step is that of the picture; a smaller figure is carved in its own size and drawn smaller.
    v=Volume([-.0,0,-.12],[2.6,HIGH,DEEP],step/high*HIGH)
    make=getattr(poses,pose);own=signature(make).parameters;poses.OTHER={k:a for k,a in kw.items() if k not in own};make(v,**{k:a for k,a in kw.items() if k in own});h=v.relief().T
    if turned:h=h[:,::-1]
    if scale!=1:
        solid=(h>-.5).astype(np.float32);to=tuple(round(n*scale) for n in h.shape[::-1]);h=cv2.resize(np.where(h>-.5,h,0)*scale,to,interpolation=cv2.INTER_AREA);h=np.where(cv2.resize(solid,to,interpolation=cv2.INTER_AREA)>.6,h,-1)
    return side,x,1.3*scale*high/HIGH,lift,np.where(h>-.5,np.clip(h+front/100,0,DEEP),-1).astype(np.float32)
def build(sides,high,long,step):
    jobs=[]
    for k,(side,text) in enumerate(sides.items()):
        for i,line in enumerate(text.replace('\n','|').strip('|').split('|')):
            x,pose,*rest=line.split(' ',2);rest=rest[0] if rest else '0';turned=rest[0]=='<'
            front,_,options=rest.lstrip('< ').partition(' ');jobs.append((side,float(x),pose,turned,float(front),options,k*40+i,high,step))
    walls={s:np.zeros((round(high/step),round(long/step)),np.float32) for s in sides}
    with Pool() as pool:
        for side,x,half,lift,h in pool.imap_unordered(one,jobs):
            w=walls[side];a=round((x-half)/step);b=round(lift/step);l,r=max(0,a),min(w.shape[1],a+h.shape[1]);n=min(len(w),b+len(h));w[b:n,l:r]=np.maximum(w[b:n,l:r],h[:n-b,l-a:r-a])
    # No figure of the court reaches around the corner.
    return walls,len(jobs)
def write(out,name,walls,step,deep,size):
    rows=[finish(h,step,deep,size) for h in walls.values()]
    for i,(kind,quality) in enumerate((('normals',80),('height',90))):Image.fromarray((np.vstack([r[i] for r in rows])*255).round().astype(np.uint8)).save(out/f'{name}-{kind}.webp',quality=quality,method=6)
# Figures on the roof, about 1.2 m high: gods, a horse of the teams, a centaur, a griffin and a Triton.
def roof():
    st=.013;out=[]
    def new(w,h,d=.9):out.append(Volume([-w,0,-d/2],[w,h,d/2],st));return out[-1]
    v=new(.6,1.35);poses.OTHER={}
    from figure import person,horse,beast,wing,rod,curve,curls,shield,mesh,pack,simpler
    v.box([0,.03,0],[.26,.03,.2],None,.01);person(v,[0,.68,0],size=1.2,turn=12,look=(30,0,0),female=True,dress='long',hair='knot',arms=((-24,0),(-8,14),(38,10),(96,22)),legs=((-6,0),(-3,0),(10,10),(-2,0)),seed=2)
    v=new(.6,1.35);v.box([0,.03,0],[.26,.03,.2],None,.01);person(v,[0,.68,0],size=1.2,turn=-10,look=(-30,0,0),beard=True,hair='long',dress='hips',arms=((-60,4),(-150,8),(16,4),(30,24)),legs=((-10,8),(-2,0),(7,0),(-4,0)),seed=5);rod(v,[-.36,.06,.03],[-.36,1.24,.03],.014)
    v=new(.95,1.5);v.box([0,.03,0],[.62,.03,.2],None,.01);horse(v,[-.05,.72,0],.88,1,pitch=12,legs=((52,0),(-18,0),(66,0),(-4,0),(-14,0),(16,0),(-24,4),(8,0)),seed=1)
    v=new(.95,1.6);v.box([0,.03,0],[.62,.03,.2],None,.01);horse(v,[-.12,.62,0],.8,1,neck=(90,0),legs=((50,0),(-20,0),(12,0),(-6,0),(-14,0),(14,0),(-22,4),(6,0)),seed=2);v.d[int((.36+.95)/st):,int(.6/st):]=9;person(v,[.2,.84,0],size=1.08,turn=62,look=(80,0,0),beard=True,hair='wild',arms=((-120,0),(-170,0),(80,10),(110,10)),legs=((4,0),(4,0),(-4,0),(-4,0)),snakes=[([(.2,.7,.02),(.15,.6,.02)],1.3),([(.2,.7,-.02),(.15,.6,-.02)],1.3)],seed=4)
    v=new(.95,1.4);v.box([0,.03,0],[.55,.03,.2],None,.01);beast(v,[-.05,.5,0],.62,1,'lion',legs=((14,0),(4,0),(4,4),(-4,0),(-30,0),(26,0),(-16,4),(8,0)),look=-6,seed=3);wing(v,[.12,.62,.09],205,16,1.0,-1,2);wing(v,[.12,.62,-.09],205,-16,1.0,-1,3)
    v=new(.95,1.5);v.box([0,.03,0],[.5,.03,.2],None,.01);q=curve([(0,.62,0),(-.12,.3,.02),(-.4,.14,.02),(-.66,.3,0),(-.6,.62,0),(-.74,.8,0)],30);v.chain(q,np.interp(np.linspace(0,1,len(q)),[0,.4,.8,1],[.12,.12,.06,.05]),.02);person(v,[0,.72,0],size=1.15,turn=20,look=(50,0,0),beard=True,hair='wild',arms=((-60,0),(-160,8),(120,4),(170,10)),snakes=[([(-.02,.6,.02),(-.05,.5,.02)],1.2),([(.02,.6,0),(0,.5,0)],1.2)],seed=6)
    return pack([simpler(p,f,k) for v,k in zip(out,(4600,4600,4200,5600,5200,4600)) for p,_,f in [mesh(v)]])
if __name__=='__main__':
    # Needs numpy, opencv, Pillow and fast-simplification. --roof makes only the figures on the roof.
    out=Path(__file__).resolve().parents[2]/'public/art/models'
    if '--roof' in sys.argv:sys.exit((out/'pergamon-roof.bin').write_bytes(roof())*0)
    only=sys.argv[sys.argv.index('--only')+1] if '--only' in sys.argv else ''
    pick=lambda sides:{k:t for k,t in sides.items() if not only or k==only}
    great,a=build(pick(SIDES),HIGH,LONG,STEP) if pick(SIDES) else ({},0)
    small,b=build(pick(TELEPHOS),LOW,COURT,STEP2) if pick(TELEPHOS) else ({},0)
    if not only:
        # Reliefs of the court are lower.
        (out/'pergamon-roof.bin').write_bytes(roof());write(out,'pergamon',great,STEP,DEEP,(WIDE,456));write(out,'telephos',{k:h*SMALL for k,h in small.items()},STEP2,DEEP*SMALL,(NARROW,220))
        print(a+b,'figures,',sum(f.stat().st_size for n in ('pergamon','telephos') for f in out.glob(n+'-*'))//1024,'KB')
    if '--look' in sys.argv:
        from look import look
        for side,h in great.items():look(h.T[::2,::2],STEP*2,sys.argv[-1]+f'/{side}.png')
        for side,h in small.items():look(h.T[::2,::2],STEP2*2/SMALL,sys.argv[-1]+f'/{side}.png')
