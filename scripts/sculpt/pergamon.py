"""The great frieze of the Pergamon Altar as pictures for src/sculptures/pergamon.js: python3 scripts/sculpt/pergamon.py [--look FOLDER]

Writes public/art/models/pergamon-normals.webp (direction of the surface in red and green, light in the depths in blue) and
pergamon-height.webp (how far it stands out, up to DEEP metres). One row for each side, seen from outside: east, north, south, and
west with the two fronts beside the stairs and their inner sides, then the small frieze of the court. Which gods fight where follows the reading of the museum, the
figures themselves are free after the types on the frieze. A line below is: place of the figure in metres from the left, its pose
in poses.py, < where it looks to the left, how far it stands before the others in centimetres, and its options.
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

# --fast is for a look only.
HIGH,DEEP,LONG,WIDE=2.3,.6,31.2,4096
FAST='--fast' in sys.argv
STEP=LONG/WIDE/(1 if FAST else 2)
SIDES={
'east':"""
.75 torch -6 weapon='spear'|1.0 torch 4 shieldarm=True|2.35 snake < 0 arm='rock'|3.0 dead 8|4.0 archer 3|5.0 hound 8|5.35 sitting < 2 snakes=True|6.2 warrior < 0|7.35 torch 3 seed=11
8.55 sitting < 4|8.9 snake < -8 wings=[(None,0),(130,0)],arm='club'|10.1 archer 3 female=False,dress='hips'|11.15 dead 9|11.6 warrior < -4|12.35 torch 3 weapon='sword'|13.45 kneel < 2 snakes=True
14.75 driver 2|16.1 dead 12|16.3 team -4 wings=True,n=2|16.3 team 1 wings=True,n=1|16.3 team 6 wings=True,n=0|18.7 striker 4 weapon='club',arm='skin',dress=None,beard=True,cloak=False|19.75 sitting < 8
20.95 thunderer 8|22.0 kneel < 6|22.7 bird 0|23.35 snakeback < 5|25.0 pulled 4|26.25 grabber < 8 helmet=True|27.25 rising < 12|27.5 flying < 0
28.75 team < -2 n=1|28.75 team < 4|28.6 dead 12|30.3 driver < 3 female=False,beard=True""",
'north':"""
.95 grabber 4 shield_=False|1.75 dead 10|2.2 sitting < 2|3.2 torch 3 seed=5|4.25 snake < 1 arm='skin'|4.0 flying -4|5.45 striker 5 dress=None,cloak=True|6.55 kneel < 5 helmet=True|7.5 fromback 3 seed=3,arm='none'
8.55 warrior < 1|9.35 dead 11|9.8 striker 3 beard=True,arm='skin',weapon='sword'|10.95 snakeback < 3|12.05 torch 4 weapon='sword',seed=9|13.05 sitting < 6 helmet=True|14.15 calm 5 wings=((None,0),(None,0))|15.25 kneel < 5 helmet=True,seed=4
16.35 torch 3 seed=7,weapon='spear'|17.4 snake < 2|18.3 torch 4 seed=15|19.35 kneel < 4 snakes=True,beard=True|20.3 grabber 5 seed=2|21.3 lion 10|21.9 snake < 2 wings=[(None,0),(135,0)],arm='club'
22.95 torch 3 weapon='sword',seed=21|23.9 dead 12|24.1 warrior < 0|25.55 seahorse < -2|25.8 seahorse < 5|27.1 striker < 6 weapon='spear',beard=True,arm='skin'""",
'south':"""
1.35 rider 4 mount='lion'|1.0 bird -2|2.7 torch 2 seed=5|3.75 striker 4 weapon='club',arm='none',beard=True|4.85 kneel < 6 snakes=True,beard=True,seed=6|5.7 fromback < 3 weapon='spear'|6.7 dead 10|7.3 rider 3|8.75 warrior < 1 arm='none'
9.85 torch 3 weapon='torch',seed=3|11.2 driver 3 female=False|12.7 team -4 n=2|12.7 team 2 n=1|12.7 team 7|13.0 dead 13|14.35 sitting < 7|14.7 warrior < -4 seed=3|15.9 rider < 4 seed=5|17.2 snake 2 arm='rock'
18.3 fromback 4 seed=2,arm='none'|19.3 snakeback < 3 seed=8|20.55 striker 4 weapon='sword',beard=True,wings=[(-128,0),(None,0)],cloak=False|21.6 kneel < 6 wings=[(None,0),(125,0)]|22.6 torch 4 seed=13|23.65 sitting < 6 snakes=True
24.7 torch 4 weapon='torch',seed=17|25.6 hound 9|25.9 snake < 1 arm='skin'|27.15 grabber 5 seed=6,shield_=False|27.0 dead 13""",
# The front beside the stairs in the north, its inner side, the inner side in the south, its front.
'west':"""
1.3 merman 4|2.4 sitting < 6|3.1 snakeback < -2 seed=4|4.75 torch < 4 weapon='sword',seed=4|3.9 dead 11|6.55 fromback 3 female=True,dress='long',weapon='torch'|7.6 snake < 3|8.6 striker 4 beard=True,weapon='club',arm='none'|9.7 kneel < 5
13.4 torch < 3 seed=8|14.4 grabber < 4 seed=5|12.3 kneel 5|15.6 archer < 3|17.7 striker < 5 weapon='spear',arm='skin'|16.75 warrior 1 arm='none'|18.6 lion < 9|19.2 torch < 2 seed=12|20.2 calm < 3 wings=((None,0),(None,0)),seed=4|21.2 dead 12""",
# Telephos: Herakles finds the child with the lioness, the boat, kings on their thrones, sacrifice. In a scale of its own.
'court':"""
1.0 throne 0|2.2 standing < 0 seed=3|3.1 standing 0 seed=1,female=True|4.1 tree 0|5.0 standing 0 seed=2,beard=True,staff=True|6.1 lion < 2|7.2 tree -2 seed=3|7.9 standing < 0 seed=4,female=True|8.8 standing < 0 seed=6,female=True|9.8 standing 0 seed=0,staff=True
10.9 warrior 0 seed=1|12.2 rider 0 seed=3|13.7 warrior < 0 seed=3|14.7 dead 4|15.4 standing 0 seed=5,beard=True|16.4 altar 2|17.2 standing < 0 seed=8,staff=True,beard=True|18.1 standing < 0 seed=11,female=True|19.2 throne < 0 female=True|20.3 standing 0 seed=9|21.2 tree 0 seed=5
22.1 standing 0 seed=12,female=True|23.0 standing < 0 seed=13,beard=True,staff=True|24.2 throne < 0 seed=4|25.3 standing 0 seed=14,female=True|26.2 tree -2 seed=8|27.1 standing 0 seed=16,staff=True|28.1 standing < 0 seed=15|29.2 throne < 0 seed=6,female=True|30.3 standing 0 seed=18""",
}
def one(job):
    side,x,pose,turned,front,options,seed=job;v=Volume([-.0,0,-.12],[2.6,HIGH,DEEP],STEP);kw=eval(f'dict({options})');kw.setdefault('seed',seed)
    make=getattr(poses,pose);own=signature(make).parameters;poses.OTHER={k:a for k,a in kw.items() if k not in own};make(v,**{k:a for k,a in kw.items() if k in own});h=v.relief().T
    if turned:h=h[:,::-1]
    return side,x,np.where(h>-.5,np.clip(h+front/100,0,DEEP),-1).astype(np.float32)
def build():
    jobs=[]
    for k,(side,text) in enumerate(SIDES.items()):
        for i,line in enumerate(text.replace('\n','|').strip('|').split('|')):
            x,pose,*rest=line.split(' ',2);rest=rest[0] if rest else '0';turned=rest[0]=='<'
            front,_,options=rest.lstrip('< ').partition(' ');jobs.append((side,float(x),pose,turned,float(front),options,k*40+i))
    walls={s:np.zeros((round(HIGH/STEP),round(LONG/STEP)),np.float32) for s in SIDES}
    with Pool() as pool:
        for side,x,h in pool.imap_unordered(one,jobs):
            w=walls[side];a=round((x-1.3)/STEP);l,r=max(0,a),min(w.shape[1],a+h.shape[1]);n=min(len(w),len(h));w[:n,l:r]=np.maximum(w[:n,l:r],h[:n,l-a:r-a])
    return walls,len(jobs)
def finish(h):
    """Height with the top row first: directions, light in the depths, and the height at half the size."""
    h=h[::-1];r=np.random.default_rng(1)
    # The marble is worn: tiny unevenness everywhere, a few pits.
    grain=sum(cv2.resize(r.normal(size=(h.shape[0]//d+2,h.shape[1]//d+2)).astype(np.float32),(h.shape[1],h.shape[0]),interpolation=cv2.INTER_CUBIC)*a for d,a in ((3,.00035),(9,.0007),(40,.0012)))
    g=cv2.GaussianBlur(h,(0,0),1.1)+grain;gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=3)/8/STEP;gy=-cv2.Sobel(g,cv2.CV_32F,0,1,ksize=3)/8/STEP
    # Steep edges would only make flicker.
    l=np.sqrt(gx*gx+gy*gy);c=np.minimum(1,2.2/np.maximum(l,1e-6));n=np.dstack([-gx*c,-gy*c,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2)[...,None]
    air=np.ones_like(h)
    for s,k in ((.02,2.6),(.06,2.),(.16,1.1)):air-=np.clip(cv2.GaussianBlur(h,(0,0),s/STEP)-h,0,.2)*k
    size=(WIDE,304);small=lambda a:cv2.resize(a,size,interpolation=cv2.INTER_AREA);n=small(n);n/=np.linalg.norm(n,axis=2)[...,None]
    return np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.clip(small(air),.12,1)]),cv2.resize(cv2.GaussianBlur(h,(0,0),1.5),(size[0]//2,152),interpolation=cv2.INTER_AREA)/DEEP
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
    if '--roof' in sys.argv:sys.exit((Path(__file__).resolve().parents[2]/'public/art/models/pergamon-roof.bin').write_bytes(roof())*0)
    walls,count=build();rows=[finish(h) for h in walls.values()];out=Path(__file__).resolve().parents[2]/'public/art/models';out.mkdir(exist_ok=True)
    (out/'pergamon-roof.bin').write_bytes(roof())
    Image.fromarray((np.vstack([a for a,_ in rows])*255).round().astype(np.uint8)).save(out/'pergamon-normals.webp',quality=82,method=6)
    Image.fromarray((np.vstack([b for _,b in rows])*255).round().astype(np.uint8)).save(out/'pergamon-height.webp',quality=90,method=6)
    print(count,'figures,',sum(f.stat().st_size for f in out.glob('pergamon-*'))//1024,'KB')
    if '--look' in sys.argv:
        from look import look
        for side,h in walls.items():look(h.T[::2,::2],STEP*2,sys.argv[-1]+f'/{side}.png')
