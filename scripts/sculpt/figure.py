"""Figures for the reliefs and statues of the models in the Art section, built from simple bodies that melt into each other.

A Volume is a block of space with the distance to the nearest surface at every point, in metres: x to the right, y up, z out of
the wall. person(), horse(), lion() and the others put bodies into it. relief() reads off how far the surface stands out, mesh()
wraps it. Directions of limbs are pairs: the angle in the plane of the wall (0 down, 90 right, 180 up, -90 left) and how far they
point out of it.
"""
import numpy as np

F=np.float32
def rot(yaw=0,lean=0,pitch=0):
    """yaw turns to the right (0 looks out of the wall, 180 into it), lean tips to the left, pitch tips forward."""
    a,b,c=np.radians([yaw,lean,pitch]);A=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    B=np.array([[np.cos(b),-np.sin(b),0],[np.sin(b),np.cos(b),0],[0,0,1]]);C=np.array([[1,0,0],[0,np.cos(c),-np.sin(c)],[0,np.sin(c),np.cos(c)]])
    return B@A@C
def way(angle,out=0):
    a,o=np.radians([angle,out]);return np.array([np.sin(a)*np.cos(o),-np.cos(a)*np.cos(o),np.sin(o)])
def noise(p,scale,seed=0):
    """Smooth noise between -1 and 1 from a few waves in odd directions."""
    r=np.random.default_rng(seed);out=0
    for _ in range(5):
        v=r.normal(size=3);v/=np.linalg.norm(v);out=out+np.sin((p[0]*v[0]+p[1]*v[1]+p[2]*v[2])*(6.283/scale)*r.uniform(.7,1.5)+r.uniform(0,6.283))
    return out/3.2

class Volume:
    def __init__(self,low,high,step):
        self.low=np.array(low,float);self.step=step;self.n=np.maximum(2,np.ceil((np.array(high)-low)/step).astype(int))
        self.cover=0;self.heads=[];self.axes=[(self.low[i]+np.arange(self.n[i])*step).astype(F) for i in range(3)];self.d=np.full(self.n,9,F)
    def paint(self,**inks):
        """Gives each part a colour, a number of the palette: skin, robe, cloak, hair, wing, metal. From then on use() chooses it."""
        self.palette={**getattr(self,'palette',{}),**inks}
        if not hasattr(self,'inks'):self.inks=np.zeros(self.n,np.uint8);self.ink=0
    def use(self,name):
        """A name from paint() or a number."""
        if hasattr(self,'inks'):self.ink=self.palette.get(name,self.ink) if isinstance(name,str) else name
    def part(self,low,high):
        cut=[slice(*np.clip([int((low[i]-self.low[i])/self.step),int((high[i]-self.low[i])/self.step)+2],0,self.n[i])) for i in range(3)]
        x,y,z=(self.axes[i][cut[i]] for i in range(3))
        return tuple(cut),(x[:,None,None],y[None,:,None],z[None,None,:])
    def put(self,low,high,shape,k=.02,carve=False,skin=None):
        """shape(p) gives the distance. k is how far it melts into what is there, skin(p) moves the surface in or out."""
        cut,p=self.part(np.array(low)-k-.03,np.array(high)+k+.03)
        if min(s.stop-s.start for s in cut)<1:return
        new=shape(p)
        if skin is not None:new=new-skin(p)
        new=np.broadcast_to(new,self.d[cut].shape).astype(F);old=self.d[cut]
        if not carve and hasattr(self,'inks'):self.inks[cut]=np.where(new<np.minimum(old+self.cover,k),self.ink,self.inks[cut])
        if carve:new=-new;h=np.maximum(k-np.abs(old-new),0)/k;self.d[cut]=np.maximum(old,new)+h*h*k*.25
        else:h=np.maximum(k-np.abs(old-new),0)/k;self.d[cut]=np.minimum(old,new)-h*h*k*.25
    def cone(self,a,b,ra,rb,k=.02,carve=False,skin=None):
        """A rod with round ends, thicker at one of them."""
        a,b=np.array(a,float),np.array(b,float);v=b-a;l2=max(v@v,1e-9);r=max(ra,rb)
        def shape(p):
            q=[(p[i]-a[i]).astype(F) for i in range(3)];t=np.clip((q[0]*v[0]+q[1]*v[1]+q[2]*v[2])/l2,0,1).astype(F)
            return np.sqrt((q[0]-t*v[0])**2+(q[1]-t*v[1])**2+(q[2]-t*v[2])**2)-(ra+(rb-ra)*t)
        self.put(np.minimum(a,b)-r,np.maximum(a,b)+r,shape,k,carve,skin)
    def egg(self,c,r,R=None,k=.02,carve=False,skin=None):
        """An ellipsoid with half axes r, turned by R."""
        c,r=np.array(c,float),np.array(r,float);R=np.eye(3) if R is None else R;m=np.sqrt(((R*r)**2).sum(1))
        def shape(p):
            q=[(p[i]-c[i]).astype(F) for i in range(3)];u=[(q[0]*R[0,j]+q[1]*R[1,j]+q[2]*R[2,j])/r[j] for j in range(3)]
            s=np.sqrt(u[0]**2+u[1]**2+u[2]**2);g=np.sqrt((u[0]/r[0])**2+(u[1]/r[1])**2+(u[2]/r[2])**2)+1e-6
            return s*(s-1)/g
        self.put(c-m,c+m,shape,k,carve,skin)
    def box(self,c,half,R=None,soft=.005,k=.004,carve=False,skin=None):
        c,half=np.array(c,float),np.array(half,float);R=np.eye(3) if R is None else R;m=np.abs(R*half).sum(1)
        def shape(p):
            q=[(p[i]-c[i]).astype(F) for i in range(3)];u=[np.abs(q[0]*R[0,j]+q[1]*R[1,j]+q[2]*R[2,j])-(half[j]-soft) for j in range(3)]
            return np.sqrt(sum(np.maximum(v,0)**2 for v in u))+np.minimum(np.maximum(np.maximum(u[0],u[1]),u[2]),0)-soft
        self.put(c-m,c+m,shape,k,carve,skin)
    def sheet(self,a,b,c,thick,k=.02,skin=None):
        """A triangle of cloth."""
        a,b,c=(np.array(v,float) for v in (a,b,c));n=np.cross(b-a,c-a);n/=np.linalg.norm(n)+1e-9;e=[(a,b-a),(b,c-b),(c,a-c)]
        def shape(p):
            q=[(p[i]).astype(F) for i in range(3)];inside=True;edge=9.
            for s,v in e:
                w=[q[i]-F(s[i]) for i in range(3)];o=np.cross(n,v);inside=inside&(w[0]*o[0]+w[1]*o[1]+w[2]*o[2]>=0)
                t=np.clip((w[0]*v[0]+w[1]*v[1]+w[2]*v[2])/(v@v+1e-9),0,1).astype(F);edge=np.minimum(edge,sum((w[i]-t*F(v[i]))**2 for i in range(3)))
            flat=sum((q[i]-F(a[i]))*F(n[i]) for i in range(3))
            return np.where(inside,np.abs(flat),np.sqrt(edge))-thick
        self.put(np.minimum(np.minimum(a,b),c)-thick,np.maximum(np.maximum(a,b),c)+thick,shape,k,skin=skin)
    def chain(self,points,radii,k=.02,skin=None):
        for a,b,ra,rb in zip(points,points[1:],radii,radii[1:]):self.cone(a,b,ra,rb,k,skin=skin)
    def join(self,other,k=.004):
        h=np.maximum(k-np.abs(self.d-other.d),0)/k;self.d=np.minimum(self.d,other.d)-h*h*k*.25
    def relief(self):
        """How far the surface stands out at every point of the wall, -1 where there is none."""
        solid=self.d<0;some=solid.any(2);top=self.n[2]-1-np.argmax(solid[:,:,::-1],2);i,j=np.indices(top.shape)
        inner=self.d[i,j,top];outer=self.d[i,j,np.minimum(top+1,self.n[2]-1)];t=np.clip(inner/(inner-outer-1e-6),0,1)
        return np.where(some,self.low[2]+(top+t)*self.step,-1).astype(F)

def curve(points,n=24):
    """A smooth line through points."""
    p=np.array(points,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);out=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,max(2,n//(len(p)-3)),endpoint=False):out.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return np.array(out+[p[-2]])

def folds(apex,count,deep,seed=0,spread=1.,start=0.):
    """Folds that run down from a point above, wider and deeper with the distance."""
    r=np.random.default_rng(seed);s=r.uniform(0,6.283,4);ax,ay,az=apex
    def skin(p):
        x,y,z=p[0]-ax,ay-p[1],p[2]-az;a=np.arctan2(x+.35*z,np.maximum(y,.02)*spread);l=np.sqrt(x*x+y*y)
        w=a*count+.7*np.sin(a*count*.37+s[0]+l*3)+.35*np.sin(l*9+s[1]);w2=a*count*2.3+s[2]+np.sin(l*7+s[3])*.5
        return (np.minimum(1,np.maximum(0,l-start)*4)*deep*(1.1*np.abs(np.sin(w))**.7-.75+.45*np.abs(np.sin(w2))-.2)).astype(F)
    return skin
def curls(size,deep,seed=0):
    def skin(p):
        a=noise(p,size,seed);b=noise(p,size*.55,seed+7);return (deep*(1-1.8*np.abs(a))+deep*.5*b).astype(F)
    return skin

def head(v,c,R,s,female=False,beard=False,hair='short',helmet=False,seed=0,cry=False):
    """c is the middle of the skull, s the height of the head."""
    P=lambda x,y,z:c+R@np.array([x,y,z])*s;v.use('skin')
    v.egg(P(0,.08,-.03),np.array([.36,.42,.44])*s,R,.02*s)
    v.cone(P(0,-.18,.08),P(0,-.34,.2),.25*s,.13*s,.12*s)
    v.heads.append((c,s))
    # Cheeks, brow, nose, eyes and mouth.
    for e in (-1,1):
        v.egg(P(e*.17,-.1,.24),np.array([.12,.13,.11])*s,R,.1*s)
        v.cone(P(e*.05,.1,.39),P(e*.24,.1 if female else .13,.29),.045*s,.04*s,.06*s)
        v.egg(P(e*.155,.015,.40),np.array([.1,.065,.075])*s,R,.05*s,carve=True)
        v.use('eye');v.egg(P(e*.155,.012,.325),np.array([.07,.05,.05])*s,R,.012*s)
        if hasattr(v,'inks') and 'pupil' in v.palette:v.use('pupil');v.cover=.006*s;v.egg(P(e*.155,.01,.36),np.array([.026,.03,.03])*s,R,.001);v.cover=.004*s;v.use('hair');v.cone(P(e*.07,.125,.4),P(e*.25,.125,.3),.014*s,.008*s,.004);v.cover=0
        v.use('skin')
        v.egg(P(e*.36,-.02,-.02),np.array([.03,.1,.07])*s,R,.02*s)
    v.cone(P(0,.1,.4),P(0,-.1,.505),.04*s,.062*s,.05*s);v.egg(P(0,-.115,.44),np.array([.085,.04,.06])*s,R,.03*s)
    if cry:v.egg(P(0,-.25,.4),np.array([.085,.06,.09])*s,R,.03*s,carve=True)
    else:v.use('lip');v.egg(P(0,-.222,.385),np.array([.1,.03,.05])*s,R,.02*s);v.egg(P(0,-.275,.375),np.array([.08,.032,.05])*s,R,.02*s);v.cone(P(-.09,-.248,.42),P(.09,-.248,.42),.008*s,.008*s,.015*s,carve=True)
    v.use('skin');v.egg(P(0,-.36,.3),np.array([.1,.07,.08])*s,R,.06*s)
    lock=curls(.17*s,.05*s,seed);v.use('hair')
    if beard:
        v.egg(P(0,-.43,.17),np.array([.24,.24,.2])*s,R,.05*s,skin=lock)
        for e in (-1,1):v.cone(P(e*.06,-.19,.42),P(e*.2,-.3,.3),.045*s,.05*s,.03*s,skin=lock)
    if helmet:
        v.use('metal');v.egg(P(0,.28,-.07),np.array([.43,.36,.48])*s,R,.01*s);v.egg(P(0,-.02,-.24),np.array([.38,.34,.3])*s,R,.04*s);v.cone(P(-.27,.2,.27),P(.27,.2,.27),.035*s,.035*s,.02*s)
        crest=[P(0,.62,.42),P(0,.82,.15),P(0,.86,-.15),P(0,.72,-.5),P(0,.35,-.75),P(0,-.1,-.8)];v.chain(crest,np.array([.07,.1,.12,.12,.1,.05])*s,.03*s,skin=curls(.12*s,.03*s,seed))
    else:
        big=1 if hair!='short' else .8
        v.egg(P(0,.2,-.16),np.array([.42,.4,.44])*s*(.96+.05*big),R,.03*s,skin=lock)
        for a in np.linspace(-100,100,9):
            x,y=np.sin(np.radians(a)),np.cos(np.radians(a));v.egg(P(x*.37,.19+y*.32,.12-.14*abs(x)),np.array([.11,.1,.13])*s*big,R,.03*s,skin=lock)
        if hair=='knot':v.egg(P(0,.08,-.62),np.array([.17,.17,.18])*s,R,.05*s,skin=lock);v.cone(P(-.3,.2,.12),P(.3,.2,.12),.03*s,.03*s,.01*s)
        if hair=='wild':
            for a in np.linspace(-130,130,10):
                x,y=np.sin(np.radians(a)),np.cos(np.radians(a));v.chain([P(x*.38,.1+y*.38,-.05),P(x*.56,.1+y*.56,0),P(x*.62+.1*np.sin(a),.06+y*.72,.06)],np.array([.13,.1,.04])*s,.04*s,skin=lock)
        if hair=='long':
            for e in (-1,1):v.chain([P(e*.36,.1,0),P(e*.42,-.3,.02),P(e*.36,-.68,.12)],np.array([.13,.12,.05])*s,.05*s,skin=lock)

def hand(v,a,d,s,grip=True,up=None):
    """At the wrist a, pointing along d."""
    d=d/np.linalg.norm(d);n=np.cross(d,[0,0,1.]) if up is None else np.array(up,float);n=n/(np.linalg.norm(n)+1e-6);o=np.cross(d,n)
    c=a+d*.045*s;v.egg(c,np.array([.026,.034,.016])*s,np.array([n,d,o]).T,.012*s)
    for i,q in enumerate((-.6,-.2,.2,.6)):
        base=a+d*.075*s+n*q*.034*s
        if grip:v.chain([base,base+(d*.022+o*.02)*s,base+(d*.004+o*.036)*s],np.array([.0076,.0074,.0066])*s,.0018*s)
        else:v.chain([base,base+d*.03*s+o*.004*s,base+(d*.05+o*.012+n*q*.012)*s],np.array([.0076,.0072,.0058])*s,.0018*s)
    t=a+(d*.03-n*.026)*s;v.chain([t,t+(d*.028-n*.012+o*.012)*s,t+(d*.046+n*(.01 if grip else -.012)+o*.022)*s],np.array([.012,.0105,.008])*s,.006*s)

def person(v,at,size=2.05,turn=0,lean=0,pitch=0,chest=None,look=None,arms=((-20,0),(-10,0),(20,0),(10,0)),legs=((-8,0),(-5,0),(8,0),(5,0)),
           female=False,dress=None,hips=False,cloak=None,snakes=None,wings=None,hands=(True,True),feet=None,seed=0,tail=None,**face):
    """at is the middle of the hips. arms and legs give the directions of upper and lower limb, left of the picture first.
    dress is None, 'long', 'short' or 'hips'. chest turns the upper body, look the head: (yaw,lean,pitch). snakes takes the place of the legs."""
    s=size;at=np.array(at,float);slim=.95 if female else 1.17;out={};v.cover=0
    H=rot(turn,lean,pitch);C=rot(*chest) if chest else H;L=rot(*look) if look else C
    mid=at+H@np.array([0,.06,0])*s
    P=lambda x,y,z:at+H@np.array([x,y,z])*s
    Q=lambda x,y,z:mid+C@np.array([x,y-.06,z])*s
    k=.02*s;v.use('skin')
    v.egg(P(0,.0,0),np.array([.1,.07,.072])*s,H,k);v.egg(Q(0,.1,.004),np.array([.082*slim,.1,.058*slim])*s,C,k*1.6)
    v.egg(Q(0,.215,-.004),np.array([.104*slim,.115,.07*slim])*s,C,k*1.4)
    neck=Q(0,.335,-.012);skull=Q(0,.335,-.012)+(C@np.array([0,.035,.004])+L@np.array([0,.055,.012]))*s
    v.cone(Q(0,.29,-.015),skull-L@np.array([0,.03,.005])*s,.036*s*slim,.032*s*slim,k)
    if not female:
        for e in (-1,1):
            v.egg(Q(e*.055,.252,.056),np.array([.064,.044,.03])*s,C,k*.45);v.egg(Q(e*.06,.243,.0855),np.array([.006,.006,.005])*s,C,.004*s)
            v.egg(Q(e*.085,.165,.036),np.array([.034,.06,.034])*s,C,k*.7);v.egg(Q(e*.08,.05,.02),np.array([.036,.036,.045])*s,C,k*.8)
            for y,w in ((.172,.019),(.133,.02),(.095,.021)):v.egg(Q(e*.0245,y,.0585),np.array([w*1.1,.0185,.0165])*s,C,.007*s)
            v.egg(Q(e*.019,.05,.054),np.array([.024,.04,.016])*s,C,.012*s)
            # From behind: shoulder blades and the furrow of the spine.
            v.egg(Q(e*.062,.235,-.062),np.array([.048,.058,.026])*s,C,k*.8);v.egg(Q(e*.03,.12,-.045),np.array([.026,.085,.02])*s,C,k*.6)
        v.cone(Q(0,.27,.1),Q(0,.1,.081),.005*s,.004*s,.012*s,carve=True);v.egg(Q(0,.0775,.075),np.array([.005,.006,.012])*s,C,.008*s,carve=True)
        v.cone(Q(0,.29,-.094),Q(0,.05,-.082),.007*s,.007*s,.02*s,carve=True)
        if snakes is None and dress not in ('hips','long','short'):v.egg(P(0,-.062,.055),np.array([.021,.03,.021])*s,H,.012*s)
    else:
        for e in (-1,1):v.egg(Q(e*.046,.245,.052),np.array([.04,.04,.038])*s,C,k*.6)
    for e in (-1,1):
        v.egg(P(e*.047,-.03,-.044),np.array([.054,.06,.05])*s,H,k*.7);v.cone(Q(e*.03,.31,-.02),Q(e*.115*slim,.28,-.01),.033*s,.034*s*slim,k)
    joints=[]
    for i,e in enumerate((-1,1)):
        # In a figure seen from behind the arm on the left of the picture is still the first one.
        first=arms[2*i];second=arms[2*i+1];side=e if (C@np.array([1,0,0]))[0]>=-.25 else -e
        a=Q(side*(.124 if female else .143),.28,-.004);b=a+way(*first)*.165*s;c=b+way(*second)*.145*s;t=slim*(.92 if female else 1.04)
        v.egg(a,np.array([.045,.045,.045])*s*t,None,k);v.cone(a,b,.036*s*t,.027*s*t,k*.8)
        u=way(*first);f=way(*second);bend=f-u*(f@u);bend=bend/(np.linalg.norm(bend)+1e-6)
        v.egg((a*.45+b*.55)+bend*.011*s,np.array([.027,.055,.027])*s*t,frame(u),k*.6);v.egg((a*.5+b*.5)-bend*.013*s,np.array([.024,.06,.024])*s*t,frame(u),k*.6)
        v.cone(b,c,.0275*s*t,.0175*s*t,k*.7);v.egg(b*.72+c*.28,np.array([.031,.05,.029])*s*t,frame(f),k*.6)
        if hands[i] is not None:hand(v,c-f*.004*s,f,s*(.92 if female else 1.04),hands[i])
        joints.append((a,b,c,f))
    out['arms']=joints;out['neck']=neck;out['chest']=Q(0,.2,0);out['shoulders']=[j[0] for j in joints];out['head']=skull;hip=[]
    if snakes is None:
        for i,e in enumerate((-1,1)):
            first=legs[2*i];second=legs[2*i+1];side=e if (H@np.array([1,0,0]))[0]>=-.25 else -e
            a=P(side*.053,-.02,0);u=way(*first);f=way(*second);b=a+u*.235*s;c=b+f*.235*s;t=slim
            bend=f-u*(f@u);bend=bend/(np.linalg.norm(bend)+1e-6)
            v.cone(a,b,.06*s*t,.037*s*t,k);v.egg(a*.55+b*.45-bend*.015*s,np.array([.046,.095,.046])*s*t,frame(u),k*.7)
            v.egg(a*.2+b*.8-bend*.012*s,np.array([.034,.04,.032])*s*t,frame(u),k*.5);v.egg(b-bend*.016*s,np.array([.024,.028,.024])*s*t,frame(u),.012*s)
            v.cone(b,c,.031*s*t,.0195*s*t,k*.7);v.egg(b*.66+c*.34+bend*.012*s,np.array([.034,.066,.034])*s*t,frame(f),k*.6)
            fw=np.array(feet[i],float) if feet else H@np.array([side*.25,-.12,1.]);fw=fw/np.linalg.norm(fw)
            v.egg(c+f*.008*s-fw*.012*s,np.array([.022,.024,.024])*s,None,.012*s);tip=c+f*.026*s+fw*.085*s;v.cone(c+f*.016*s,tip,.0215*s,.015*s,.016*s)
            n=np.cross(fw,f);n/=np.linalg.norm(n)+1e-6
            for q in (-1,-.4,.2,.75):v.cone(tip+n*q*.014*s-fw*.01*s,tip+n*q*.017*s+fw*.022*s,.0085*s,.0075*s,.005*s)
            hip.append((a,b,c))
        out['legs']=hip
    else:
        for i,(path,thick) in enumerate(snakes):
            side=(-1,1)[i] if (H@np.array([1,0,0]))[0]>=-.25 else (1,-1)[i]
            line=curve([P(side*.05,-.02,0),*[np.array(q,float) for q in path]],44);n=len(line);r=np.interp(np.linspace(0,1,n),[0,.12,.45,.93,.97,1],[.062,.058,.043,.021,.028,.012])*s*thick
            along=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))])
            v.chain(line,r,.012*s,skin=scales(line,along,s));e=line[-1];d=line[-1]-line[-4];d/=np.linalg.norm(d)
            v.egg(e+d*.01*s,np.array([.026,.038,.021])*s,frame(d),.012*s);v.egg(e+d*.03*s+np.array([0,.012,.012])*s,np.array([.008]*3)*s,None,.004*s)
    if dress:garment(v,P,Q,H,C,joints,hip,s,dress,seed,female);v.cover=0
    if cloak:drape(v,cloak,s,seed)
    head(v,skull,L,.128*s*(.95 if female else 1),female=female,seed=seed,**face)
    if wings:
        for e,(spread,out_) in enumerate(wings):
            if spread is None:continue
            wing(v,joints[e][0]*.75+neck*.25-np.array([0,.02*s,.05*s]),spread,out_,s,(-1,1)[e],seed+e)
    return out
def frame(u):
    """A turned frame whose second axis is u."""
    u=u/np.linalg.norm(u);n=np.cross(u,[0,0,1.] if abs(u[2])<.9 else [1.,0,0]);n/=np.linalg.norm(n);return np.array([n,u,np.cross(n,u)]).T
def scales(line,along,s):
    return lambda p:(.0022*s*np.sin((p[0]+p[1])*150/s)*np.sin((p[0]-p[1])*150/s)).astype(F)
def garment(v,P,Q,H,C,joints,hip,s,kind,seed,female):
    v.use('robe');v.cover=.03*s
    down=folds(P(0,.42,0)+np.array([0,.0,0]),17,.021*s,seed,start=.27*s)
    if hip:
        (a,b,c),(d,e,f)=hip;end=1 if kind=='long' else .42 if kind=='short' else .8
        if kind=='short':c,f=b,e;b,e=a*.55+b*.45,d*.55+e*.45
        low,low2=b+(c-b)*(.93 if kind!='short' else .25),e+(f-e)*(.93 if kind!='short' else .25)
        soft=.03*s
        # The cloth lies on the thighs and hangs between the legs.
        for x,y,z in ((a,b,low),(d,e,low2)):v.cone(x,y,.07*s,.05*s,soft,skin=down);v.cone(y,z,.05*s,.047*s,soft,skin=down)
        back=np.array([0,0,-.02*s])
        for t in ((a,b,e),(a,e,d),(b,low,low2),(b,low2,e)):v.sheet(*[q+back for q in t],.024*s,soft,skin=down)
        # Behind the legs it swings out to the hem.
        for x,z,o in ((b,low,-1),(e,low2,1)):v.sheet(x+back,z+back,z+np.array([o*.05,.015,-.02])*s,.02*s,soft,skin=down)
    if kind in('long','short') :
        v.egg(P(0,.0,.0),np.array([.108,.095,.083])*s,H,.03*s,skin=down)
        # The upper part bulges over the belt.
        up=folds(Q(0,.52,0),16,.013*s,seed+3,start=.2*s)
        v.egg(Q(0,.215,0),np.array([.106,.1,.079])*s,C,.02*s,skin=up);v.egg(Q(0,.118,.004),np.array([.1,.05,.076])*s,C,.02*s,skin=up)
        if female:
            for e_ in (-1,1):v.egg(Q(e_*.046,.243,.056),np.array([.043,.043,.042])*s,C,.014*s,skin=up)
        v.cone(Q(-.085,.088,.045),Q(.085,.088,.045),.012*s,.012*s,.008*s)
        for x in (joints[0],joints[1]):v.cone(x[0],x[0]*.55+x[1]*.45,.047*s,.04*s,.016*s,skin=folds(x[0]+np.array([0,.25,0])*s,15,.011*s,seed))
    else:
        # A cloth round the hips, rolled at the top.
        v.egg(P(0,-.03,0),np.array([.112,.07,.086])*s,H,.03*s,skin=down)
        v.chain([P(-.1,.035,.02),P(-.05,.02,.072),P(.03,.012,.078),P(.1,.03,.03)],np.array([.026,.03,.03,.024])*s,.02*s,skin=curls(.05*s,.006*s,seed))
def drape(v,parts,s,seed):
    """Cloaks in the wind: each part is a list of pairs of points, the two edges of the cloth from where it is held to its end."""
    v.use('cloak')
    for n,edges in enumerate(parts):
        a=np.array([e[0] for e in edges],float);b=np.array([e[1] for e in edges],float);u=curve(a,14);w=curve(b,14)
        m=min(len(u),len(w));u,w=u[:m],w[:m];r=np.random.default_rng(seed+n);ph=r.uniform(0,6)
        for i in range(m-1):
            ax=(u[i]+u[i+1])/2;bx=(w[i]+w[i+1])/2;v1=bx-ax;L=np.linalg.norm(v1)+1e-6;d1=v1/L
            wave=lambda p,ax=ax,d1=d1,L=L:(.011*s*(1-1.6*np.abs(np.sin(((p[0]-ax[0])*d1[0]+(p[1]-ax[1])*d1[1])/L*9+ph)))).astype(F)
            v.sheet(u[i],u[i+1],w[i],.017*s,.01*s,skin=wave);v.sheet(u[i+1],w[i+1],w[i],.017*s,.01*s,skin=wave)
def wing(v,a,spread,out,s,e,seed):
    """spread is the direction of the long feathers' middle, in degrees."""
    v.use('wing');a=np.array(a,float);arm=[a,a+way(spread+e*28,out)*.16*s,a+way(spread+e*8,out)*.36*s];v.chain(arm,np.array([.04,.036,.02])*s,.03*s,skin=curls(.05*s,.004*s,seed))
    for row,(n,long_,wide,z) in enumerate(((11,.34,.021,-.022),(10,.2,.02,-.006),(9,.11,.018,.008))):
        for i in range(n):
            t=i/(n-1);o=arm[0]*(1-t)**2+2*t*(1-t)*arm[1]+t*t*arm[2];d=way(spread-e*(62-58*t)+0,out);l=long_*(.62+.5*t)*s
            c=o+d*l*.5+np.array([0,0,z+.004*(i%2)])*s;v.egg(c,np.array([wide*s*1.15,l*.55,.011*s]),frame(d),.004*s,skin=lambda p,o=o,d=d:(-.003*s*(np.abs((p[0]-o[0])*d[1]-(p[1]-o[1])*d[0])<.004)).astype(F))

def horse(v,at,size=1.5,e=1,pitch=0,legs=((40,0),(10,0),(20,10),(-30,0),(-30,0),(20,0),(-45,8),(10,0)),neck=(40,10),nose=None,seed=0):
    """A horse that runs to the right (e=1) or left. at is the middle of the trunk, size the height of the back. The legs are the two in front, then the two behind, upper and lower."""
    s=size;at=np.array(at,float);R=rot(0,pitch*e);P=lambda x,y,z:at+R@np.array([x*e,y,z])*s;D=lambda a,o=0:way(a*e,o)
    v.egg(P(0,0,0),np.array([.34,.17,.14])*s,R,.05*s);v.egg(P(.27,.02,0),np.array([.16,.2,.145])*s,R,.06*s);v.egg(P(-.3,.03,0),np.array([.18,.19,.15])*s,R,.06*s)
    n0=P(.33,.1,0);n1=n0+D(180-neck[0],neck[1])*.42*s;v.cone(n0,n1,.15*s,.075*s,.06*s);v.cone(P(.36,-.02,.02),n0*.4+n1*.6,.1*s,.07*s,.05*s)
    f=D(nose if nose is not None else 62,neck[1]);h=n1+f*.27*s;v.cone(n1,h,.082*s,.045*s,.04*s);v.egg(n1+f*.09*s-np.array([0,.03,0])*s,np.array([.075,.08,.06])*s,frame(f),.03*s);v.egg(h,np.array([.05,.052,.045])*s,frame(f),.02*s)
    side=np.cross(f,[0,0,1.]);up=side if side[1]>0 else -side
    v.egg(h+up*.018*s+np.array([0,0,.036])*s+f*.02*s,np.array([.012,.016,.012])*s,frame(f),.01*s,carve=True);v.cone(h-up*.03*s+np.array([0,0,.03])*s+f*.03*s,h-up*.018*s-f*.05*s+np.array([0,0,.04])*s,.006*s,.006*s,.008*s,carve=True)
    v.egg(n1+f*.075*s+up*.035*s+np.array([0,0,.058])*s,np.array([.018,.013,.012])*s,frame(f),.008*s);v.cone(n1+f*.06*s+up*.06*s+np.array([0,0,.05])*s,n1+f*.13*s+up*.035*s+np.array([0,0,.055])*s,.012*s,.01*s,.012*s)
    for z in(-.03,.035):v.cone(n1+up*.06*s+np.array([0,0,z])*s,n1+up*.16*s-f*.02*s+np.array([0,0,z*1.4])*s,.022*s,.006*s,.012*s)
    back=n0-n1;back/=np.linalg.norm(back);o=np.cross(back,[0,0,1.]);o=o if o[0]*e<0 else -o
    for i in range(9):
        q=n1+back*i*.05*s+o*.07*s;v.cone(q,q+o*.05*s+np.array([0,-.035,.05])*s,.032*s,.018*s,.012*s,skin=curls(.06*s,.008*s,seed+i))
    lock=curls(.08*s,.01*s,seed);v.chain(curve([P(-.45,.12,0),P(-.6,.16,.02),P(-.72,-.02,.03),P(-.78,-.25,.02)],14),np.interp(np.arange(15),[0,4,9,14],[.03,.05,.06,.015])*s,.02*s,skin=lock)
    for i,(x,z) in enumerate(((.3,.07),(.32,-.07),(-.34,.075),(-.32,-.07))):
        u,w=D(*legs[2*i]),D(*legs[2*i+1]);a=P(x,-.08,z);l=.27 if i<2 else .28;b=a+u*l*s;c=b+w*.24*s;t=1 if i<2 else 1.18
        v.cone(a,b,.095*s*t,.044*s,.04*s);v.egg(b,np.array([.043,.05,.043])*s,frame(u),.015*s);v.cone(b,c,.036*s,.026*s,.015*s);v.egg(c,np.array([.034]*3)*s,None,.012*s)
        d=w*.75+D(legs[2*i+1][0]+45)*.4;d/=np.linalg.norm(d);g=c+d*.09*s;v.cone(c,g,.027*s,.03*s,.01*s);v.cone(g,g+d*.045*s,.036*s,.045*s,.006*s)

def beast(v,at,size=.9,e=1,kind='lion',pitch=0,legs=((55,0),(30,0),(30,10),(0,0),(-40,0),(20,0),(-20,8),(-50,0)),look=20,seed=0):
    """A lion or a dog that leaps to the right (e=1) or left. size is the height of the back."""
    s=size;at=np.array(at,float);R=rot(0,pitch*e);P=lambda x,y,z:at+R@np.array([x*e,y,z])*s;D=lambda a,o=0:way(a*e,o);cat=kind=='lion';m=1 if cat else .8
    v.cone(P(-.42,0,0),P(.35,.02,0),.19*s*m,.23*s*m,.06*s);v.egg(P(.38,0,0),np.array([.2,.25,.19])*s*m,R,.06*s);v.egg(P(-.45,.02,0),np.array([.19,.21,.17])*s*m,R,.05*s)
    f=D(90-look,14);c=P(.68,.24,.04);v.cone(P(.42,.08,0),c,.18*s*m,.14*s*m,.06*s)
    if cat:
        for i,(q,w) in enumerate(((c-f*.06*s,.23),(P(.5,.14,.03),.25),(P(.5,-.06,.03),.2))):v.egg(q,np.array([w]*3)*s,None,.05*s,skin=curls(.11*s,.03*s,seed+i))
    h=c+f*(.12 if cat else .1)*s;v.egg(h,np.array([.125,.14,.12])*s*m,frame(f),.03*s);n=h+f*(.13 if cat else .2)*s;v.cone(h,n,.09*s*m,(.068 if cat else .04)*s,.03*s)
    side=np.cross(f,[0,0,1.]);up=side if side[1]>0 else -side;z=np.array([0,0,1.])
    v.cone(n+f*.06*s-up*.03*s+z*.02*s,h-up*.05*s+z*.09*s,.014*s,.012*s,.012*s,carve=True);v.egg(n+f*.05*s+up*.02*s,np.array([.03,.025,.03])*s,frame(f),.012*s);v.egg(h+f*.04*s+up*.05*s+z*.085*s,np.array([.022,.018,.015])*s,frame(f),.01*s)
    v.cone(h-f*.03*s+up*.1*s+z*.06*s,h-f*.07*s+up*(.17 if cat else .2)*s+z*.07*s,.04*s,.02*s,.015*s)
    v.chain(curve([P(-.6,.08,0),P(-.8,.2,.02),P(-.95,.08,.02),P(-1.1,.22,.02)],12),np.interp(np.arange(13),[0,10,12],[.04,.028,.06 if cat else .012])*s,.015*s)
    for i,(x,zz) in enumerate(((.38,.1),(.36,-.09),(-.46,.1),(-.44,-.09))):
        u,w=D(*legs[2*i]),D(*legs[2*i+1]);a=P(x,-.08,zz);b=a+u*.32*s;g=b+w*.28*s
        v.cone(a,b,.13*s*m,.062*s*m,.04*s);v.cone(b,g,.06*s*m,.045*s*m,.02*s);d=w*.4+D(legs[2*i+1][0]+70)*.8;d/=np.linalg.norm(d);v.egg(g+d*.03*s,np.array([.055,.09,.055])*s*m,frame(d),.015*s)
        for q in(-.03,0,.03):v.egg(g+d*.1*s+z*q*s,np.array([.02,.03,.02])*s*m,frame(d),.008*s)

def eagle(v,at,size=1.,e=1,seed=0):
    s=size;at=np.array(at,float);f=skins=curls(.05*s,.006*s,seed);v.cone(at,at+np.array([e*.2,.1,.03])*s,.09*s,.07*s,.03*s,skin=f);h=at+np.array([e*.3,.17,.05])*s
    v.cone(at+np.array([e*.2,.1,.03])*s,h,.06*s,.045*s,.03*s,skin=f);v.cone(h+np.array([e*.03,0,0])*s,h+np.array([e*.1,-.035,.01])*s,.022*s,.006*s,.01*s)
    for q in(-30,-10,10):v.egg(at+way(-90*e+q,0)*.2*s,np.array([.035,.12,.012])*s,frame(way(-90*e+q,0)),.006*s)
    wing(v,at+np.array([0,.05,.02])*s,180-e*35,5,s*1.05,-e,seed);wing(v,at+np.array([e*.12,.08,-.02])*s,180+e*20,0,s*.95,e,seed+1)
    for z in(-.02,.04):v.cone(at+np.array([e*.05,-.05,z])*s,at+np.array([e*.12,-.2,z+.02])*s,.028*s,.012*s,.015*s)

def shield(v,c,r,look=(0,0,0),seed=0):
    """A round shield, seen from outside when it looks at the viewer."""
    c=np.array(c,float);R=rot(*look);v.egg(c,np.array([r,r,r*.2]),R,.004)
    # The flat inner half goes.
    n=R[:,2]
    ring=[c+R@np.array([np.cos(a)*r*.96,np.sin(a)*r*.96,.0])for a in np.linspace(0,6.283,29)];v.chain(ring,[.017*r/.4]*29,.006)
    ring=[c+R@np.array([np.cos(a)*r*.72,np.sin(a)*r*.72,r*.14])for a in np.linspace(0,6.283,25)];v.chain(ring,[.006]*25,.004)
    for i in range(8):a=i*.785;v.cone(c+n*r*.2,c+R@np.array([np.cos(a)*r*.6,np.sin(a)*r*.6,r*.165]),.022*r/.4,.008*r/.4,.006)
def rod(v,a,b,r=.014,tip=None):
    a,b=np.array(a,float),np.array(b,float);v.cone(a,b,r,r,.004);d=(b-a)/np.linalg.norm(b-a)
    if tip=='spear':v.egg(b+d*.07,np.array([.03,.09,.012]),frame(d),.006)
    if tip=='torch':v.cone(b-d*.05,b+d*.06,.022,.042,.01);v.chain(curve([b+d*.06,b+d*.16+np.array([.02,.02,0]),b+d*.28+np.array([-.02,.06,0])],8),np.linspace(.055,.012,9),.02,skin=curls(.06,.014,3))
    if tip=='sword':v.egg((a+b)/2,np.array([.03,np.linalg.norm(b-a)*.56,.01]),frame(d),.004);v.cone(a+np.array([-d[1],d[0],0])*.06,a-np.array([-d[1],d[0],0])*.06,.014,.014,.006)
    if tip=='bolt':
        for q in(-.05,0,.05):
            n=np.array([-d[1],d[0],0]);v.chain([a+n*q*.2,(a+b)/2+n*q*1.3,b+n*q*.3],[.016,.024,.008],.008);v.chain([a+n*q*.2,2*a-(a+b)/2+n*q*1.3,2*a-b+n*q*.3],[.016,.024,.008],.008)
def wheel(v,c,r,look=(0,0,0)):
    c=np.array(c,float);R=rot(*look);v.chain([c+R@np.array([np.cos(a)*r,np.sin(a)*r,0])for a in np.linspace(0,6.283,33)],[.032]*33,.006);v.egg(c,np.array([.06,.06,.07]),R,.01)
    for i in range(8):a=i*.785+.2;v.cone(c,c+R@np.array([np.cos(a)*r,np.sin(a)*r,0]),.022,.018,.01)

def mesh(v,size=None):
    """The surface as points, normals and triangles (surface nets)."""
    d=v.d;s=d<0;n=d.shape;cell=np.zeros([k-1 for k in n],bool);count=np.zeros(cell.shape,F);place=np.zeros((*cell.shape,3),F)
    c=lambda i,j,k:d[i:n[0]-1+i,j:n[1]-1+j,k:n[2]-1+k];corner=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    for a in corner:
        for ax in range(3):
            if a[ax]:continue
            b=list(a);b[ax]=1;p,q=c(*a),c(*b);cross=(p<0)!=(q<0);t=np.where(cross,p/(p-q+1e-12),0)
            for m in range(3):place[...,m]+=np.where(cross,a[m]+(t if m==ax else 0),0)
            count+=cross
    cell=count>0;index=np.full(cell.shape,-1,np.int64);index[cell]=np.arange(cell.sum());at=np.argwhere(cell);p=(at+place[cell]/count[cell][:,None])*v.step+v.low
    faces=[]
    for ax in range(3):
        u,w=(ax+1)%3,(ax+2)%3;one=np.moveaxis(s,(ax,u,w),(0,1,2));ch=np.argwhere(one[:-1,1:-1,1:-1]!=one[1:,1:-1,1:-1]);inside=one[:-1,1:-1,1:-1][tuple(ch.T)]
        def look(du,dw):
            q=np.zeros((len(ch),3),int);q[:,ax]=ch[:,0];q[:,u]=ch[:,1]+du;q[:,w]=ch[:,2]+dw;return index[tuple(q.T)]
        a,b,c_,e=look(0,0),look(1,0),look(1,1),look(0,1);quad=np.stack([a,b,c_,e],1);quad[~inside]=quad[~inside][:,::-1];faces+=[quad[:,[0,1,2]],quad[:,[0,2,3]]]
    f=np.vstack(faces);nor=np.zeros_like(p);t=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for k in range(3):np.add.at(nor,f[:,k],t)
    return p,nor/(np.linalg.norm(nor,axis=1)[:,None]+1e-12),f
def simpler(p,f,count):
    """The same surface with fewer triangles, more of them where it bends."""
    import fast_simplification
    p,f=fast_simplification.simplify(p.astype('f4'),f.astype('i4'),target_count=count,agg=4);nor=np.zeros_like(p);t=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for k in range(3):np.add.at(nor,f[:,k],t)
    return p,nor/(np.linalg.norm(nor,axis=1)[:,None]+1e-12),f
def cloth(v,axis,top,bottom,inside=None,open_=60,folds_=9,deep=.16,crisp=.05,thick=.012,seed=0,face=0,swing=(0,0)):
    """A heavy cloak around a figure, from the shoulders to the ground, open in front by an angle to both sides of face (degrees). axis is the
    point on the ground, top and bottom are (height,half width,half depth), swing moves the hem. Outside it takes the colour cloak, inside
    another one. The folds are deep and break where the cloth meets the ground, as in late Gothic carving."""
    ax,ay,az=axis;(y1,w1,d1),(y0,w0,d0)=top,bottom;r=np.random.default_rng(seed);ph=r.uniform(0,6.283,4)
    def shape(p,side=False):
        t=np.clip((y1-(p[1]-ay))/(y1-y0),0,1);e=t**.8;x=p[0]-ax-swing[0]*t*t;z=p[2]-az-swing[1]*t*t;W=w1+(w0-w1)*e;D=d1+(d0-d1)*e
        # Over the shoulders the cloth closes to the neck.
        cap=np.sqrt(np.clip((y1-(p[1]-ay))/(.16*(y1-y0)),0.02,1));W=W*cap;D=D*cap
        a=np.arctan2(x/W,z/D)-np.radians(face);a=np.arctan2(np.sin(a),np.cos(a));b=np.abs(a);q=np.sqrt((x/W)**2+(z/D)**2)
        w=a*folds_/2+ph[0]+.5*np.sin(t*5+ph[1]);wave=1.3*np.abs(np.sin(w))**.8-.8+.35*np.abs(np.sin(w*2.3+ph[2]+t*3))
        n=noise((p[0],p[1]*1.4,p[2]),.42*(y1-y0)/2,seed+5);R=1+deep*np.minimum(1,t*2.2)*wave-crisp*(t>.1)*np.abs(n)*2*t
        size=np.minimum(W,D);g=(q-R)*size*.62;h=np.abs(g)-thick
        gap=(np.radians(open_)*(.45+.55*t)-b)*size*.8;end=np.maximum((p[1]-ay)-y1,y0-(p[1]-ay))
        out=np.maximum(np.maximum(h,gap),end);return (out,g) if side else out
    low=np.array([ax-w0*1.5-abs(swing[0]),ay+y0,az-d0*1.5-abs(swing[1])]);high=np.array([ax+w0*1.5+abs(swing[0]),ay+y1,az+d0*1.5+abs(swing[1])])
    v.use('cloak')
    if hasattr(v,'inks') and inside is not None:
        cut,p=v.part(low-.05,high+.05);d,g=shape(p,True);d=np.broadcast_to(d,v.d[cut].shape);v.inks[cut]=np.where(d<v.d[cut],np.where(np.broadcast_to(g,d.shape)>0,v.ink,inside),v.inks[cut])
        keep=v.inks.copy();v.put(low,high,shape,.008);v.inks=keep
    else:v.put(low,high,shape,.008)
def sleeves(v,j,s,wide=1.,seed=0):
    """Sleeves down to the wrists, and the cloth over the chest."""
    v.use('robe');v.cover=.03*s;c=j['chest'];v.egg(c+np.array([0,-.005,.008])*s,np.array([.118,.125,.09])*s,None,.03*s,skin=folds(c+np.array([0,.3,0])*s,15,.012*s,seed+8))
    for i,(a,b,c,f) in enumerate(j['arms']):
        k=folds(a+np.array([0,.3*s,0]),16,.012*s,seed+i);v.cone(a,b,.043*s*wide,.036*s*wide,.012*s,skin=k);v.cone(b,c-f*.01*s,.036*s*wide,.03*s*wide,.012*s,skin=k)
    v.cover=0
def solid(v,count):
    """Points, normals and triangles, and the colour of every point where the volume has colours."""
    p,n,f=mesh(v);p,n,f=simpler(p,f,count) if len(f)>count else (p,n,f)
    if not hasattr(v,'inks'):return p,n,f
    # The colour counts just inside the surface.
    i=np.clip(np.round((p-n*v.step*.6-v.low)/v.step).astype(int),0,np.array(v.n)-1);return p,n,f,v.inks[tuple(i.T)]
def fine(make,step,count,head_count):
    """make(step,low,high) carves a figure: its heads (and what else stands in v.heads, with a count of its own) once more in a third of the step, for eyes and lips. Gives one mesh."""
    v=make(step);whole=solid(v,count);parts=[]
    for c,s,*n in v.heads:
        low,high=c-np.array([.8,.62,.8])*s,c+np.array([.8,.85,.85])*s;parts.append(solid(make(step/3,low,high),n[0] if n else head_count))
        # What lies in the box of the head goes from the rest.
        p,n,f,*ink=whole;gone=((p>low+step*.8)&(p<high-step*.8)).all(1);f=f[~gone[f].all(1)];used=np.unique(f);new=np.zeros(len(p),int);new[used]=np.arange(len(used));whole=p[used],n[used],new[f],*[i[used] for i in ink]
    p,n,f,*ink=whole
    for q,m,g,*i in parts:f=np.vstack([f,g+len(p)]);p=np.vstack([p,q]);n=np.vstack([n,m]);ink=[np.concatenate(k) for k in zip(ink,i)]
    return p,n,f,*ink
def pack(parts):
    """Meshes in one file for unpack() of src/sculptures/kit.js: numbers of points and triangles and the box of each, then their points (16 bits), triangles, normals (8 bits) and colours. A number of parts below zero says that there are colours."""
    painted=len(parts[0])>3;head,body=[-len(parts) if painted else len(parts)],b''
    for p,n,f,*ink in parts:
        low,span=p.min(0),(p.max(0)-p.min(0)).max();assert len(p)<65536
        head+=[len(p),len(f),*low,span];b=np.round((p-low)/span*65535).astype('<u2').tobytes()+np.round(f).astype('<u2').tobytes()+np.round(n*127).astype('i1').tobytes()+(ink[0].astype('u1').tobytes() if painted else b'');body+=b+bytes(-len(b)%4)
    return np.array(head,'<f4').tobytes()+body
