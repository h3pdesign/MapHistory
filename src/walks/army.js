// The soldiers, horses and chariots of the First Emperor for the walks, after the excavated ones: clay figures put together from parts, with coats of plates, rivets
// and cords, scarves, plaits and knots of hair, and faces from eight moulds. They look along x, their right hand is at +z, their feet stand at y 0.
import {hex} from './kit.js'

const {sin,cos,PI,abs,exp,hypot,round,max,min,sqrt,floor}=Math,TAU=2*PI
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),bell=(a,b,w,h)=>exp(-((a/w)**2)-((b/h)**2))
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]}
/** A soft line through the rows [x,value,value...], read at x. */
const line=list=>x=>{
  const n=list.length;let i=0;while(i<n-2&&list[i+1][0]<x)i++
  const a=list[max(0,i-1)],b=list[i],c=list[i+1],d=list[min(n-1,i+2)],h=c[0]-b[0],t=clamp((x-b[0])/h),out=[]
  for(let j=1;j<b.length;j++){const s=(c[j]-b[j])/h,p=i?(s*(b[j]-a[j])/(b[0]-a[0]||1)>0?(c[j]-a[j])/(c[0]-a[0]):0):s,q=i<n-2?(s*(d[j]-c[j])/(d[0]-c[0]||1)>0?(d[j]-b[j])/(d[0]-b[0]):0):s,t2=t*t,t3=t2*t;out.push((2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*h*p+(3*t2-2*t3)*c[j]+(t3-t2)*h*q)}
  return out
}
const grain=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483629);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
/** Soft noise in space, 0 to 1. */
function cloud(x,y,z){const a=floor(x),b=floor(y),c=floor(z),u=ease(x-a),v=ease(y-b),w=ease(z-c),g=(i,j)=>mix(grain(a,b+i,c+j),grain(a+1,b+i,c+j),u);return mix(mix(g(0,0),g(1,0),v),mix(g(0,1),g(1,1),v),w)}

const fired=['#928a80','#888178','#9c9182','#7f7972','#998b7a'].map(hex),dust=hex('#b8a58c'),soot=hex('#3f3932')
const paints={skin:'#d8ab92',hair:'#1f1c1c',plate:'#3b2b24',cord:'#b8372a',stud:'#d9cfb8',shoe:'#2b2320',sole:'#8d7a60',lips:'#b5564a',white:'#ece4d2'}
/** The colours of one figure. painted 0 to 1: how much of its paint is left; 0 is bare clay with a few traces. */
export function palette({painted,seed,robe,under,trousers,more}){
  const ink={...paints,robe,under,trousers,...more};for(const n in ink)ink[n]=hex(ink[n])
  const clay=fired[floor(abs(seed)*7.3)%fired.length],o=seed*13.7
  // part: what the place belongs to. deep 0 to 1: how far it lies in a fold.
  return (part,[x,y,z],deep=0)=>{
    const big=cloud(x*5+o,y*5,z*5-o),small=cloud(x*23-o,y*23+o,z*23),c=ink[part]||ink.robe,shade=1-.55*clamp(deep),out=[0,0,0]
    const left=painted>=1?1:clamp((big*.6+small*.5-.77+painted*.6-(y>1.2?.02:0))*9)*.62,t=clamp((big-.42)*1.9)*.55,s=clamp((small*.5+cloud(x*3.1-o,y*3.1,z*3.1)*.7-.68)*3.2)*.62
    for(let i=0;i<3;i++){const bare=mix(mix(clay[i],dust[i],t),soot[i],s);out[i]=mix(bare,c[i]*(.86+.26*small),left)*shade}
    return out
  }
}
const SURFACE='fired'
/** A body along a soft line. rows: [x,y,z,ra,rb], ra across the line in the upright plane, rb to the side. more(a,t): what stands out there. */
export function loft(k,nu,nv,rows,tint,more=()=>0,{from=0,to=1,side=[0,0,1]}={}){
  const at=line(rows.map((r,i)=>[i/(rows.length-1),...r]))
  const f=(u,v)=>{const t=mix(from,to,v),a=u*TAU,[x,y,z,ra,rb]=at(t),p=at(min(1,t+.01)),q=at(max(0,t-.01)),T=unit(sub(p,q)),N=unit(cross(side,T)),M=cross(T,N),m=more(a,t),c=(ra+m)*cos(a),s=(rb+m)*sin(a);return [x+N[0]*c+M[0]*s,y+N[1]*c+M[1]*s,z+N[2]*c+M[2]*s]}
  k.sheet(nu,nv,f,{tint:(u,v,p)=>tint(p,u*TAU,mix(from,to,v))})
}
/** A piece of a coat of plates: P(a,b,out) is the place; each side may stand out by its own measure. */
function plate(k,P,a0,a1,b0,b1,[la,lb,ba,bb],tint,cut=1){
  const out=(s,t)=>mix(mix(la,lb,s),mix(ba,bb,s),t),f=(s,t)=>P(mix(a0,a1,s),mix(b0,b1,t),out(s,t))
  k.sheet(cut,1,f,{tint:(u,v,p)=>tint('plate',p,.04+.34*(u<.01||u>.99)+.2*(v<.01||v>.99))})
  // The edges that one sees
  const edge=(p,q,i,j)=>k.sheet(1,1,(u,v)=>{const s=mix(p[0],q[0],u),t=mix(p[1],q[1],u),a=mix(a0,a1,s),b=mix(b0,b1,t);return P(a,b,mix(out(s,t),-.006,v))},{both:true,tint:(u,v,p)=>tint('plate',p,v>.5?1.35:.5)})
  if(ba+bb>la+lb)edge([1,1],[0,1]);else edge([0,0],[1,0]);if(la>lb)edge([0,1],[0,0]);else edge([1,0],[1,1])
}
/** A rivet or a knot of cord on a surface: p its middle, n outwards. */
function stud(k,p,n,r,part,tint,sides=5){const s=unit(cross(abs(n[1])>.9?[1,0,0]:[0,1,0],n)),t=cross(n,s),c=tint(part,p,0),d=c.map(v=>v*.5);k.sheet(sides,1,(u,v)=>{const a=u*TAU,q=r*cos(v*PI/2),h=r*.75*sin(v*PI/2);return [0,1,2].map(i=>p[i]+(s[i]*cos(a)+t[i]*sin(a))*q+n[i]*h)},{tint:(u,v)=>v<.5?d:c})}
const facing=(P,a,b,e=.01)=>unit(cross(sub(P(a+e,b,0),P(a-e,b,0)),sub(P(a,b+e,0),P(a,b-e,0))))

// --- Head ---
// Eight moulds: width, length, cheekbones, jaw, nose (width, height), lips, brow, slant of the eyes
const moulds=[[1,1,1,1,1,1,1,1,1],[1.06,.97,1.3,1.25,1.12,.95,1.15,1.1,.8],[.95,1.04,.9,.75,.92,1.1,.9,.9,1.3],[1.02,1.02,1.5,.9,1,1.05,1.05,1.3,1],[1.07,1,.7,1.35,1.18,.9,1.25,.8,.6],[.97,1.03,1.2,.6,.95,1,.85,1.2,1.4],[1.03,.98,.8,1.1,1.05,1.15,1.1,1,1.1],[.99,1.05,1.1,1.05,.9,1.08,.95,.85,.9]]
const front=line([[-.124,0],[-.121,.036],[-.112,.066],[-.1,.078],[-.085,.08],[-.06,.083],[-.03,.084],[0,.084],[.03,.088],[.06,.085],[.085,.071],[.105,.049],[.117,.026],[.124,0]])
const back=line([[-.124,0],[-.12,.012],[-.1,.034],[-.07,.056],[-.035,.08],[0,.094],[.035,.099],[.065,.092],[.09,.074],[.108,.05],[.118,.028],[.124,0]])
const wide=line([[-.124,0],[-.121,.022],[-.112,.04],[-.098,.052],[-.08,.061],[-.055,.07],[-.025,.0765],[.01,.079],[.045,.0785],[.072,.07],[.093,.054],[.109,.035],[.119,.018],[.124,0]])
const nose=line([[-.053,0,.012],[-.049,.006,.0125],[-.043,.021,.0118],[-.036,.0235,.0108],[-.02,.0165,.0088],[0,.0095,.0078],[.014,.0052,.008],[.028,.002,.012],[.04,0,.014]])
const lipOr=(q,y,nw,z,dark)=>abs(y+.0695-4*q*q)<.0016&&q<.024?['lips',1.1]:abs(y+.0695)<.0085&&q<.0235*sqrt(max(0,1-((y+.0695)/.0095)**2))?['lips',.05]
  :['skin',dark+1.2*bell(q-.0068*nw,y+.0505,.0045,.0026)+.5*bell(q-.019*nw,y+.04,.0032,.011)+.25*bell(q-.02,y-.007,.01,.006)+.35*bell(z,y+.0845,.016,.0035)+.3*bell(q-.033,y+.056,.0035,.013)]
function face(seed,style){
  const m=moulds[floor(abs(seed)*3.7)%8],[w,l,cheek,jaw,nw,nh,lips,brow,slant]=m
  const beard=style.beard??floor(abs(seed)*5.1)%5
  const skull=(a,y)=>{const c=cos(a),s=sin(a),F=c>0?front(y)[0]:back(y)[0],W=wide(y)[0];if(F<1e-5||W<1e-5)return 0;const n=c>0?2.35:2.1;return 1/((abs(c)/F)**n+(abs(s)/W)**n)**(1/n)}
  const hairy=(z,y)=>{const q=abs(z)
    // Moustache with tips turned up, tuft below the lip, chin
    let r=0;if(beard!==4){const t=(q-.0035)/(.034+.006*(beard===1)),my=-.0575-.0125*sin(clamp(t)*PI*.62)*(beard===1?1.5:1)+(beard===1?0:.009*clamp(t-.55)**1.2*2.2);if(t>0&&t<1)r=max(r,exp(-(((y-my)/(.0046*(1.12-t*.72)*(beard===2?1.35:1)))**2)))}
    if(beard<4)r=max(r,.95*exp(-((z/(.0055*(beard===3?1.9:1)))**4)-(((y+.0925)/.0085)**4)))
    return r}
  const almond=(q,y)=>{const x=(q-.0315)/.0178,e=(y-.0035-slant*.13*(q-.0315))/.0066;return [sqrt(x*x+e*e*(1+.9*x*x)),e]}
  const f=(a,y,out=0)=>{
    let r=skull(a,y)+out;const c=cos(a),z=-sin(a)*r,q=abs(z)
    if(c>0){
      const g=clamp(c*3)
      r+=g*(.0055*brow*exp(-(((y-.0235-.0045*sin(clamp((q-.01)/.045)*PI))/.0058)**2))*clamp((q-.008)/.007)*clamp((.053-q)/.01)
        -.0085*bell(q-.028,y-.006,.0165,.0115)+.0045*cheek*bell(q-.047,y+.014,.018,.017)-.003*bell(q-.03,y+.042,.012,.02)
        +.0065*bell(z,y+.1,.02,.014)-.004*bell(z,y+.0845,.018,.0048)+.0055*(jaw-.4)*bell(q-.056,y+.078,.016,.024)+.002*bell(z,y-.055,.05,.03))
      const [h,b]=nose(y);if(y>-.053&&y<.04)r+=g*h*nh*exp(-((q/(b*nw))**2.7));r+=g*.0115*bell(q-.0135*nw,y+.0405,.0056,.0068)-g*.006*bell(q-.0068*nw,y+.0505,.0042,.0026)
      const lip=max(0,1-(q/.0235)**2);r+=g*lips*(.007*lip*exp(-(((y+.0648+.0022*exp(-((z/.004)**2)))/.0036)**2))+.0078*lip*exp(-(((y+.0755)/.0042)**2))-.0062*sqrt(lip)*exp(-(((y+.0695-4*q*q)/.0017)**2)))-g*.0028*bell(q-.0265,y+.0695,.0035,.0035)
    }
    return [r*c,y*l*.97,-r*sin(a)*w*1.06]
  }
  /** What is there: [part, depth]. */
  const look=(a,y)=>{const r=skull(a,y),c=cos(a),z=-sin(a)*r,q=abs(z);if(c<=0)return ['skin',0]
    const dark=.7*bell(q-.0315,y-.011,.02,.005);if(style.fine)return lipOr(q,y,nw,z,dark)
    const h=hairy(z,y);if(h>.45)return ['hair',.12]
    const [e,up]=almond(q,y);if(e<1.22)return e<.92?[style.eyes&&hypot(q-.0315,y-.0045)<.0056?'hair':'white',.05]:[style.eyes?'hair':'skin',up>0?1:.45]
    const arch=exp(-(((y-.0262-.0045*sin(clamp((q-.01)/.045)*PI))/.0038)**2))*clamp((q-.009)/.004)*clamp((.051-q)/.006);if(arch>.5)return ['hair',.05]
    return lipOr(q,y,nw,z,dark)}
  // The same place, asked for by how far it lies to the side
  const spot=(z,y,out=0)=>{let a=0;for(let i=0;i<4;i++)a=-Math.asin(clamp(z/(skull(a,y)||1),-1,1));return f(a,y,out)}
  return {f,look,l,spot,slant,beard,brow}
}
export function headOf(k,level,tint,{seed,hair='knot',rank=0,eyes=true,beard}){
  const hero=level>2,{f,look,l,spot,slant,beard:style,brow:heavy}=face(seed,{beard,eyes,fine:level>1}),nu=[10,14,34,76][level],nv=[8,11,30,72][level],spread=[0,0,.5,.66][level]
  const from=u=>{const q=u*2-1;return PI*((1-spread)*q+spread*q**3)},height=v=>{const e=(v*2-1)*PI/2,y=.124*mix(sin(e),v*2-1,.35);return level>1?y-(y+.124)*(.124-y)*(level>2?1.9:1.2):y}
  const Y=1.62
  k.at({y:Y},()=>{
    k.sheet(nu,nv,(u,v)=>f(from(u),height(v)),{tint:(u,v,p)=>{const [part,d]=look(from(u),height(v));return tint(part,p,d)}})
    if(level>1)for(const s of [-1,1]){
      // Eyes like almonds with their lids, brows, a moustache and a tuft on the chin, each after its own mould
      const ring=[0,.44,.46,.7,.93,1.03,1.14,1.3,1.6],high=b=>{const up=sin(b)>0;return [.0036,.0034,.0034,.0026,.0008,-.0012,up?.0042:.0022,up?.0036:.0016,-.0006]},n=hero?28:12,pick_=hero?ring.map((_,i)=>i):[0,2,4,5,6,8]
      k.sheet(n,pick_.length-1,(u,v)=>{const b=-s*u*TAU,i=min(pick_.length-1.001,(1-v)*(pick_.length-1)),j=floor(i),w=i-j,g=high(b),q=mix(ring[pick_[j]],ring[pick_[j+1]],w),o=mix(g[pick_[j]],g[pick_[j+1]],w),c=cos(b),x=.0315+.0168*q*c,y=.004+slant*.0025*q*c+.0056*q*sin(b)*(1-.3*c*c)*(sin(b)>0?1.1:.9);return spot(s*x,y,o)},{tint:(u,v,p)=>{const q=ring[pick_[round((1-v)*(pick_.length-1))]],up=sin(-s*u*TAU)>-.1;return q<.45?tint(eyes?'hair':'skin',p,eyes?0:.12):q<.95?tint('white',p,.05):q<1.1?tint(eyes&&up?'hair':'skin',p,1.15):tint('skin',p,q>1.5?.12:.02)}})
      k.sheet(hero?14:6,hero?4:2,(u,v)=>{const t=s>0?1-u:u,x=mix(.0085,.0525,t),y=.0268+.0065*sin(t*PI*.8)*heavy-.004*t+(v-.5)*.0088*(1-.75*t**2.2);return spot(s*x,y,.0026*sin(v*PI)-.0008)},{tint:(u,v,p)=>tint('hair',p,v<.1?.6:.12)})
      if(style<4){
        const up=style!==1,fat=style===2?.0052:.0042,m=Array.from({length:hero?12:6},(_,i)=>{const t=i/(hero?11:5);return spot(s*mix(.002,.037,t),-.0572-.0115*sin(t*PI*.62)*(up?1:1.7)+(up?.011*clamp(t-.5)**1.3*2.1:0),.0012)})
        k.use(SURFACE,tint('hair',m[3],.1),()=>k.pipe(m,t=>fat*(1-.85*t),hero?7:4))
      }
    }
    if(level>1&&style<4)k.sheet(hero?6:3,hero?6:3,(u,v)=>{const y=mix(-.113,-.084,v),w=(.5-u)*(style===3?.03:.013)*(.25+.75*v);return spot(w,y,.0042*sin(u*PI)*sin(min(1,v*1.4)*PI*.8+.3))},{tint:(u,v,p)=>tint('hair',p,.1+.3*(round(u*6)%2))})
    // Hair: combed from the brow and the nape towards the knot, which most wear to the right of the crown
    const K=hair==='knot'||hair==='cap'?[-.018,.126,.03]:[-.05,.112,0],cap=hair==='cap'||rank,brow=a=>{const q=abs(a);return q<.95?.073-.006*cos(a*3.3):q<1.42?mix(.073,-.012,ease((q-.95)/.47)):q<1.85?mix(-.012,.022,ease((q-1.42)/.2>1?1:(q-1.42)/.2))*(q<1.72?1:mix(1,-.4,(q-1.72)/.13)):mix(-.01,-.064,ease(clamp((q-1.85)/.7)))}
    const comb=hero?.0016:0,hu=[10,14,36,132][level],hv=[3,4,8,11][level],shell=(a,v,grow=.0075)=>{const y0=brow(a),y=mix(y0,.1235,1-(1-v)**1.5),p=f(a,y),c=cos(a),s=sin(a),t=v**3,g=grow*(v<.01?-.35:1)+(cap?.001*sin(v*9+a*2):comb*sin(a*44+v*5))*(1-t);return [mix(p[0]+c*g,K[0],t),p[1]+mix(0,grow,v)+t*.004,mix(p[2]-s*g,K[2],t)]}
    const bald=hair==='none';if(!bald)k.sheet(hu,hv,(u,v)=>shell((u*2-1)*PI,v),{tint:(u,v,p)=>tint(cap?(rank?'plate':'cord'):'hair',p,cap?.08+.5*(v<.05):hero?.3-.3*sin((u*2-1)*PI*44+v*5):.1+.3*(round(u*hu)%2))})
    if(level){
      // Ears
      for(const s of [-1,1]){const E=(x,y)=>[x-.008,y*l-.006,s*(.0825+.01*clamp((.012-x)*30))];if(hero){
          k.sheet(18,9,(u,v)=>{const a=u*TAU,q=1-v,rim=exp(-(((v-.16)/.13)**2)),[x,y,z]=E(-.006+.0185*q*cos(a)*(sin(a)>0?1:.72)+.004*sin(a),.002+.033*q*sin(a));return [x,y,z+s*(.0095*rim-.004*exp(-(((v-.5)/.2)**2))+.006*bell(a-PI*1.5,v-.25,.5,.3)-(v<.02?.014:0))]},{both:true,tint:(u,v,p)=>tint('skin',p,v>.35&&v<.8?.75:.1)})}
        else k.use(SURFACE,tint('skin',[0,0,s*.08],.15),()=>k.at({x:-.01,y:-.002,z:s*.081,turn:s*-18},()=>k.ball(0,0,0,.016,6,.03)))}
    }
    const cord=(p,q,r,n,part,wave=0)=>{const list=Array.from({length:n+1},(_,i)=>{const t=i/n;return p.length>2?line(p.map((v,j)=>[j/(p.length-1),...v]))(t):[0,1,2].map(c=>mix(p[0][c],p[1][c],t))});k.use(SURFACE,tint(part,list[n>>1],.05),()=>k.pipe(list,wave?t=>r*(.8+.35*abs(sin(t*n*PI/2.01))):r,hero?7:4))}
    if(bald);else if(!cap&&hair==='knot'){
      const n=[6,7,12,30][level],at=(a,v)=>{const q=line([[0,.021],[.12,.016],[.2,.017],[.38,.03],[.62,.033],[.85,.022],[1,0]])(v)[0]*(1+(hero?.07:0)*sin(a*9+v*9)+.1*sin(a*2+v*5)),y=.082*v;return [K[0]-.014*v*v+q*cos(a),K[1]-.006+y,K[2]+.01*v*v-q*sin(a)*.86]}
      k.sheet(n,[3,4,8,18][level],(u,v)=>at(u*TAU,v),{tint:(u,v,p)=>tint('hair',p,hero?.28-.28*sin(u*TAU*9+v*9):.1)})
      if(level>1)for(const d of [0,.006,.012])k.use(SURFACE,tint('cord',[K[0],K[1]+d,K[2]],.1+d*20),()=>k.pipe(Array.from({length:hero?13:7},(_,i)=>{const a=i/(hero?12:6)*TAU;return [K[0]+.0205*cos(a),K[1]+.007+d+.002*sin(a),K[2]-.0185*sin(a)]}),.0036,5,{caps:false}))
      if(hero)for(const s of [-1,1])cord([[K[0]+.018,K[1]+.012,K[2]+s*.004],[K[0]+.036,K[1]+.006,K[2]+s*.014],[K[0]+.05,K[1]-.012,K[2]+s*.02]],0,.0042,6,'cord')
      // Plaits from both temples and the nape, joined at the back of the head
      if(hero)for(const way of [[[1.42,.1],[1.9,.42],[2.5,.44],[PI,.4]],[[-1.42,.1],[-1.9,.42],[-2.5,.44],[-PI,.4]],[[PI,.03],[3.05,.22],[3.2,.42],[3.5,.72],[3.9,.95]]])cord(way.map(([a,v])=>shell(a,v,.011)),0,.0068,26,'hair',1)
      if(hero){const p=shell(PI,.41,.016);k.use(SURFACE,tint('cord',p,0),()=>k.at({x:p[0],y:p[1],z:p[2]},()=>k.soft(-.006,.004,-.011,.011,-.013,.013,.004)))}
    }else if(!cap){
      // A broad plait laid flat up the back of the head
      const n=hero?26:level>1?10:3;k.sheet(hero?8:3,n,(u,v)=>{const p=shell(PI,mix(.06,.93,v),.012);return [p[0]-.009*sin(u*PI)*(1+(hero?.3:0)*sin(v*60+abs(u-.5)*9)),p[1],(u-.5)*-.058*(1-.15*v)]},{tint:(u,v,p)=>tint('hair',p,.2+.25*sin(v*60+abs(u-.5)*9))})
      if(level>1)k.use(SURFACE,tint('white',[0,.1,0],.1),()=>k.at({x:-.06,y:.105},()=>k.box(-.01,.008,0,.007,-.034,.034)))
    }else if(rank){
      // The crown of an officer: a long board on the crown of the head, bent down at the back, held by ribbons under the chin
      const two=rank>1,y=.117;k.use(SURFACE,tint('plate',[0,y,0],.05),()=>{for(const s of two?[-1,1]:[0]){const z=s*.027,b=two?.024:.034;k.sheet(4,8,(u,v)=>[mix(.05,-.112,v),y+.018+.012*sin(v*PI)-.05*clamp(v-.72)*3.2+.003*cos((u-.5)*PI),z+(.5-u)*2*b*(1-.1*v)],{both:true});k.box(-.02,.02,y-.02,y+.022,z-b*.7,z+b*.7)}if(two)for(const s of [-1,1])k.pipe([[-.05,y+.03,s*.03],[-.07,y+.075,s*.05],[-.1,y+.06,s*.062]],t=>.016*(1-.7*t),7)})
      if(level>1)for(const s of [-1,1])cord([[.01,.095,s*.062],[.016,.05,s*.0835],[.014,-.04,s*.0785],[.018,-.1,s*.056],[.034,-.128,s*.018]],0,.0032,12,'cord')
    }else{
      // A soft cap of cloth, raised over the knot, with a band
      k.at({x:K[0]-.006,y:K[1]-.012,z:K[2]},()=>k.sheet([6,8,12,20][level],[2,3,6,9][level],(u,v)=>{const a=u*TAU,q=.036*cos(v*PI/2)**.75*(1+.05*sin(a*3));return [q*cos(a),.036*sin(v*PI/2),-q*sin(a)]},{tint:(u,v,p)=>tint('cord',p,.5*(1-v)**3)}))
      if(level>1)k.use(SURFACE,tint('cord',[0,.06,0],.15),()=>k.pipe(Array.from({length:25},(_,i)=>shell((i/24*2-1)*PI,.03,.0095)),.004,5,{caps:false}))
    }
    k.sheet([7,9,16,28][level],2,(u,v)=>{const a=u*TAU,r=mix(.056,.05,v);return [-.012+r*1.02*cos(a),mix(-.19,-.066,v),-r*sin(a)]},{tint:(u,v,p)=>tint('skin',p,.35+.3*v)})
  })
}

// --- Body ---
const figure=line([[.44,.2,.25],[.55,.19,.238],[.7,.172,.222],[.85,.16,.206],[.97,.15,.194],[1.1,.147,.194],[1.24,.145,.204],[1.34,.128,.196],[1.4,.106,.158],[1.44,.086,.112],[1.48,.07,.082],[1.52,.06,.066]])
/** A hand that closes around a shaft along y; the wrist lies at x -.095. s: side of its back. */
export function hand(k,level,tint,s){
  if(level<2){k.use(SURFACE,tint('skin',[0,1,0],.05),()=>k.ball(-.022,0,s*.012,.034,level?6:5,.045));return}
  const n=level>2?8:5;loft(k,level>2?12:7,level>2?8:4,[[-.1,-.002,0,.026,.02],[-.07,0,s*.008,.031,.0185],[-.03,.001,s*.022,.041,.0165],[.004,.001,s*.029,.043,.014],[.016,.001,s*.027,.036,.008]],(p,a)=>tint('skin',p,.05),(a,t)=>level>2&&t>.5?.0012*sin(a*8):0)
  for(let i=0;i<4;i++){const y=.03-i*.0205,g=[1,1.1,1.04,.88][i];k.use(SURFACE,tint('skin',[.02,1+y,i*.03],.05+.06*(i%2)),()=>k.pipe([[.002,y,s*.027],[.02*g,y,s*.024],[.032*g,y-.001,s*.008],[.03*g,y-.002,s*-.01],[.016,y-.003,s*-.021],[-.002,y-.003,s*-.02],[-.014,y-.002,s*-.012]],t=>.0118-.0024*t,n))}
  k.use(SURFACE,tint('skin',[0,1,0],.1),()=>k.pipe([[-.052,.022,s*.008],[-.03,.04,s*-.012],[-.006,.043,s*-.026],[.018,.037,s*-.032]],t=>.0145-.004*t,n))
}
/** Turns the local x of a hand towards a direction. */
const along=(k,p,d,draw)=>{const [x,y,z]=unit(d);k.at({x:p[0],y:p[1],z:p[2],turn:-Math.atan2(z,x)*180/PI,tip:Math.asin(y)*180/PI},draw)}
export function limb(k,level,tint,s,points,{part='robe',close=true,turned=0}={}){
  const [a,b,c]=points,nu=[6,8,12,24][level],nv=[4,7,14,38][level],q=(t,p,r)=>p.map((v,i)=>mix(v,r[i],t))
  const rows=[[a[0],a[1]+.055,a[2]*.55,.03,.05],[a[0],a[1]+.012,a[2]*.94,.058,.068],[...q(.28,a,b),.07,.066],[...q(.62,a,b),.069,.063],[...b,.066,.061],[...q(.45,b,c),.061,.057],[...q(.86,b,c),.055,.051],[...c,.058,.053],[...q(1.04,b,c),.02,.018]]
  const fold=(u,t)=>{if(level<2)return 0;const w=clamp(t*7-.6)*(.35+.65*exp(-(((t-.5)/.2)**2))+.5*exp(-(((t-.74)/.09)**2))),m=sin(t*52+2.1*sin(u+s)+1.1*sin(u*2+t*9)+a[1]*40);return .0062*w*(1-abs(m)*1.7)}
  loft(k,nu,nv,rows,(p,u,t)=>tint(t>.83&&t<.87?'under':part,p,t>.875?1.4:.32-fold(u,t)*62),(u,t)=>t>.87?0:fold(u,t))
  const d=sub(c,b),e=unit(d);along(k,c.map((v,i)=>v+e[i]*.07),d,()=>k.at({roll:turned},()=>hand(k,level,tint,s)))
}
/**
 * One figure. kind: 'robe' without armour, 'plates' the coat of most soldiers, 'driver' with plates down to the wrist, 'officer' and 'general' with small plates.
 * arms: spear, bow, hang, rein, sword. level 0 to 3: how fine. painted 0 to 1: how much of the paint is left.
 */
export function soldier(k,{kind='plates',arms='hang',level=1,painted=0,seed=1,tall=1,robe='#3f8f62',under='#a5392b',trousers='#3a669c',hair,base=true,lost=[],beard,onlyHead=false}={}){
  const tint=palette({painted,seed,robe,under,trousers}),hero=level>2,mid=level>1,rank=kind==='general'?2:kind==='officer'?1:0,armour=kind!=='robe',gone=new Set(lost),belly=rank>1?.018:0
  const shape=(a,y,out=0)=>{const [d,w]=figure(y),c=cos(a),s=sin(a),n=2.25,r=1/((abs(c)/(d+belly*exp(-(((y-1)/.16)**2))*(c>0?1:0)))**n+(abs(s)/w)**n)**(1/n)+out;return [r*c,y,-r*s]}
  k.use(SURFACE,[1,1,1],()=>k.at({size:tall},()=>{
    if(onlyHead)return headOf(k,level,tint,{seed,rank,beard,hair:hair||'knot'})
    if(base)k.use(SURFACE,tint('sole',[0,0,0],.15),()=>k.box(-.2,.25,0,.045,-.25,.25,{skip:'y'}))
    k.at({y:base?.045:0},()=>{
      // --- Shoes, shins and trousers ---
      for(const s of [-1,1]){
        const z=s*.11,toe=s*5,fore=arms==='bow'&&s<0?.06:0
        k.at({x:fore,z,turn:-toe},()=>{
          const len=line([[0,.02,.02],[.1,.039,.05],[.3,.041,.074],[.45,.043,.062],[.7,.05,.046],[.92,.052,.036],[1,.049,.034]]),nu=[6,8,10,18][level],nv=[4,5,8,16][level]
          k.sheet(nu,nv,(u,v)=>{const [w,h]=len(v),a=u*PI,c=cos(a),q=sin(a),x=mix(-.098,.178,v);return [x,(v>.8?((v-.8)*5)**2*.014:0)+h*abs(q)**.62,-w*Math.sign(c)*abs(c)**.6]},{tint:(u,v,p)=>tint('shoe',p,u<.08||u>.92?.6:.05)})
          k.sheet(2,1,(u,v)=>{const y=mix(.014,.047,v);return [.1785+.002*v,y,(.5-u)*.066]},{tint:(u,v,p)=>tint('shoe',p,.3)})
          if(hero)k.use(SURFACE,tint('cord',[0,.07,z],0),()=>{k.pipe([[.03,.064,-.036],[.045,.07,0],[.03,.064,.036]],.0042,5);k.pipe([[.046,.066,0],[.085,.062,-.018],[.09,.055,-.022]],.0036,5);k.pipe([[.046,.066,0],[.086,.062,.018],[.092,.055,.02]],.0036,5)})
        })
        const nu=[6,8,12,20][level],wrap=(a,t)=>mid?.0024*sin(t*50+a):0
        loft(k,nu,[3,4,8,22][level],[[fore*.9,.05,z,.047,.043],[fore*.85,.11,z,.05,.046],[fore*.7-.006,.25,z,.063,.057],[fore*.55,.4,z,.061,.056]],(p,a,t)=>tint('under',p,.2+wrap(a,t)*-70),wrap)
        const pleat=(a,t)=>mid?(.006*sin(a*7+seed+t*3)+.004*sin(a*3-seed))*(1-t*.6):0
        loft(k,nu,[3,4,6,10][level],[[fore*.6,.335,z*1.02,.062,.062],[fore*.6,.33,z*1.02,.102,.1],[fore*.5,.4,z*1.02,.106,.103],[0,.52,z*.98,.1,.1],[0,.66,z*.9,.1,.09]],(p,a,t)=>tint(t>.2&&t<.36?'cord':'trousers',p,t<.15?1.1:.25-pleat(a,t)*32),pleat)
      }
      // --- The robe to the knee, crossed over the chest and closed on the right ---
      const top=1.47,hem=y=>clamp((.96-y)/.45),lap=y=>y>.98?mix(-.05,.95,clamp((1.43-y)/.42)):mix(.95,.62,hem(y))
      const fold=(a,y)=>{const h=hem(y);let r=h*(.013*sin(a*6+seed*3+1.2*sin(y*5+seed))+.008*sin(a*11-seed*2+y*4))+(y<.5?.006*clamp((.5-y)*25):0);if(!armour&&y>.96)r+=.0055*sin(y*34+1.6*sin(a+seed)+2.4*cos(a*2+seed))*exp(-(((y-1.12)/.16)**2))+.004*sin(a*5+y*16+seed);return r}
      const lie=(a,y)=>{const e=mid?clamp((a-lap(y))*26+.5):0;return fold(a,y)+(a<2.6?e*.0085:mix(.0085,0,clamp((a-2.6)/.5)))*(mid?1:0)},start=-.6
      if(armour)k.sheet([8,10,16,20][level],3,(u,v)=>shape(u*TAU,mix(.84,1.43,v),.004),{tint:(u,v,p)=>tint('robe',p,1.2)})
      const end=armour?.86:top;k.sheet([10,14,28,64][level],armour?[2,3,7,15][level]:[6,9,18,44][level],(u,v)=>{const a=start+u*TAU,y=mix(.47,end,v);return shape(a,y,lie(a,y))},{tint:(u,v,p)=>{const a=start+u*TAU,y=mix(.47,end,v),e=a-lap(y);return tint(y<.5?'under':'robe',p,.3-fold(a,y)*(y>.96?40:19)+(mid&&e<.02&&e>-.07?.6:0))}})
      if(mid)k.sheet(3,hero?44:18,(u,v)=>{const y=mix(.47,end>1?1.44:end,v),a=lap(y)+(u-.08)*.17;return shape(a,y,fold(a,y)+.0115-.006*(u>.9))},{tint:(u,v,p)=>tint('under',p,u<.1?.6:.12)})
      k.use(SURFACE,tint('robe',[0,.5,0],1.3),()=>k.sheet(mid?24:8,1,(u,v)=>{const a=u*TAU,p=shape(a,.472,lie(a>start+TAU?a-TAU:a,.47)-.004);return [p[0]*mix(.45,1,v),.474+.03*(1-v),p[2]*mix(.5,1,v)]},{both:false}))
      if(!armour){
        const belt=(a,y,o)=>shape(a,y,o+fold(a,y)*.4);k.sheet([10,12,28,60][level],mid?3:1,(u,v)=>belt(u*TAU,mix(.955,.997,v),.013+.003*sin(v*PI)),{tint:(u,v,p)=>tint('plate',p,v<.1||v>.9?.7:.1)})
        if(mid)k.use(SURFACE,tint('stud',[.1,1,0],0),()=>{k.pipe([[.172,.974,-.05],[.181,.976,0],[.18,.978,.04],[.172,.985,.058]],t=>.008-.003*t,7);k.ball(.18,.976,-.012,.013,8,.014)})
      }else{
        // --- The coat of plates. On the chest the upper row lies over the lower one, on the belly the lower over the upper one. ---
        const fineRow=rank?1:0,C=rank?(mid?26:18):[10,14,16,16][level],R=rank?(mid?16:9):[5,7,8,8][level],hemAt=a=>{const c=cos(a);return rank?(c>0?.86-.3*max(0,1-abs(a)/1.05):.86):.685-.045*max(0,c)**2-.02*max(0,-c)**2},roof=1.415
        const P=(a,t,out)=>{const y=rank?max(hemAt(a),mix(.55,roof,t)):mix(hemAt(a),roof,t);return shape(a,y,.021+out+(y<.9?.02*clamp((.9-y)*4):0))}
        for(let r=0;r<R;r++)for(let c=0;c<C;c++){
          const a0=((c-.5)/C*2-1)*PI,a1=a0+TAU/C,mid_=(a0+a1)/2,chest=r>=R*.42,t0=r/R,t1=(r+1)/R;if(rank&&mix(.55,roof,t1)<hemAt(mid_)+.012)continue;const o=fineRow?.007:.011
          const inner=abs(mid_)<.01||abs(abs(mid_)-PI)<.01?0:(mid_>0)===(abs(mid_)<PI/2)?1:-1,sl=inner>0?.0055:inner<0?0:.0055,sr=inner<0?.0055:inner>0?0:.0055
          const low=chest?o:.001,high=chest?.001:o;plate(k,P,a0,a1,t0,t1+.012*(chest?0:1),[low+sl,low+sr,high+sl,high+sr],tint,hero?2:1)
          if(mid&&(r<R-1||abs(mid_)<2.6)){
            const on=(s,t,part,z)=>{const a=mix(a0,a1,s),b=mix(t0,t1,t),n=facing(P,a,b),p=P(a,b,mix(low,high,t)+mix(sl,sr,s));stud(k,p,n,z,part,tint,hero?6:4)}
            if(rank){if(hero)on(.5,chest?.3:.7,'cord',.0052)}else for(const [s,t] of hero?[[.24,.17],[.76,.17],[.24,.83],[.76,.83],...abs(mid_)<.7||c%2?[[.5,chest?.55:.45]]:[]]:[[.3,.2],[.7,.2]])on(s,t,c%3?'stud':'cord',hero?.0078:.0085)
            // Cords that let the rows of the belly slide
            if(!rank&&hero&&!chest&&r<R*.42&&c%2===0){const a=mix(a0,a1,.5);k.sheet(4,9,(u,v)=>{const t=mix(t0+.02,t1+.045,v);return P(a+(u-.5)*-.075*-1,t,.013+.007*sin(u*PI)*(.75+.25*abs(sin(v*12))))},{tint:(u,v,p)=>tint('cord',p,.1+.5*(round(u*4)%2)+(v>.44&&v<.56?.3:0))})}
          }
        }
        // Border at the neck, straps over the shoulders
        k.sheet([8,10,22,44][level],mid?5:2,(u,v)=>{const a=u*TAU,y=mix(roof-.012,1.462,v);return shape(a,y,.026+.004*sin(v*PI)-.004*v)},{tint:(u,v,p)=>tint('plate',p,.1+.25*(v<.1)+(mid&&round(u*22)%2?.12:0))})
        if(rank&&mid){
          // Knots of ribbon as signs of rank, and a woven border round the coat
          const bow=(a,y,g=1)=>{const p=shape(a,y,.042),n=unit([p[0],0,p[2]]);k.at({x:p[0],y:p[1],z:p[2],turn:Math.atan2(-n[2],n[0])*180/PI},()=>k.use(SURFACE,tint('ribbon',p,0),()=>{for(const s of [-1,1]){k.sheet(8,5,(u,v)=>{const b=u*TAU;return [.006+.008*sin(v*PI)*(1+.3*cos(b)),g*(.011+.014*sin(v*PI)*sin(b)+.012*v),s*g*(.036*v+.004+.004*cos(b))]},{both:true});k.pipe([[.008,0,0],[.012,-g*.025,s*g*.012],[.004,-g*.06,s*g*.017]],t=>.0062*g*(1-.2*t),6)}k.ball(.01,.004,0,.0095*g,8)}))}
          for(const [a,y] of rank>1?[[.42,1.34],[-.42,1.34],[0,1.3],[PI-.4,1.34],[PI+.4,1.34],[PI,1.24]]:[[.4,1.34],[-.4,1.34]])bow(a,y,1.15)
          k.sheet(hero?88:40,2,(u,v)=>{const a=(u*2-1)*PI;return shape(a,hemAt(a)+mix(-.02,.02,v),.041+.02*clamp((.9-hemAt(a))*4))},{tint:(u,v,p)=>tint(round(u*88)%4<2?'cord':'white',p,v<.1?.5:0)})
        }
        // --- Plates over the shoulders and upper arms ---
        if(rank<2)for(const s of [-1,1]){
          const long=kind==='driver',ridge=line(long?[[0,1.462,.105],[.1,1.45,.172],[.24,1.4,.25],[.4,1.29,.315],[.6,1.16,.348],[.8,1.05,.36],[1,.95,.35]]:[[0,1.462,.105],[.2,1.45,.172],[.42,1.408,.245],[.62,1.33,.298],[.82,1.24,.33],[1,1.15,.35]])
          const Q=(b,t,out)=>{const [y,z]=ridge(t),[y1,z1]=ridge(min(1,t+.02)),[y0,z0]=ridge(max(0,t-.02)),l=hypot(y1-y0,z1-z0),ny=(z1-z0)/l,nz=-(y1-y0)/l,h=.1*(.72+.28*clamp(t*3)),d=-.085*(1-cos(b))+out;return [h*sin(b)*(1+out*6),y+ny*d,s*(z+nz*d)]}
          const rows=[3,4,6,6][level]*(long?1.5:1)|0,cols=[3,3,5,5][level],B=1.42,flip=(b,t,o)=>Q(s>0?b:-b,1-t,o)
          for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const b0=mix(-B,B,c/cols),b1=mix(-B,B,(c+1)/cols),t0=r/rows,t1=(r+1)/rows,m=(b0+b1)/2,sl=m>.01?.004:0,sr=m<-.01?.004:0
            plate(k,flip,b0,b1,t0,t1,[.001+sl,.001+sr,.011+sl,.011+sr],tint,hero?2:1)
            if(mid&&r<rows-1)for(const [x,y] of hero?[[.25,.2],[.75,.2],[.5,.72]]:[[.5,.3]]){const b=mix(b0,b1,x),t=mix(t0,t1,y),n=facing(flip,b,t);stud(k,flip(b,t,.008),n,hero?.0068:.0075,c%2?'cord':'stud',tint,hero?6:4)}
            if(hero&&c===2&&r<rows-2&&r%2===0)k.sheet(4,7,(u,v)=>flip((u-.5)*.2,mix(t0+.05,t1+.06,v),.013+.006*sin(u*PI)),{tint:(u,v,p)=>tint('cord',p,.1+.5*(round(u*4)%2)+(v>.42&&v<.58?.35:0))})}
        }
      }
      // --- Scarf, wound about the neck, its ends crossed in front ---
      const sn=[10,13,26,60][level],sm=[3,4,8,15][level],way=u=>mix(-.5,TAU+.5,u),twist=(a,b)=>mid?.0042*sin(b*5+a*1.3+sin(a*2+seed))+.0024*sin(b*9-a*2.1):0
      k.sheet(sn,sm,(u,v)=>{const a=way(u),b=v*TAU,end=exp(-(((u<.5?a+.5:a-TAU-.5)/.55)**2)),over=u>.5?.014*clamp((a-TAU+.8)):0,r=(.029+twist(a,b))*mix(.35,1,ease(clamp(min(u,1-u)*13))),q=.07+over+r*cos(b)*.82+.012*end,y=1.478-.052*end-.012*cos(a)+(r*1.28)*sin(b);return [q*1.1*cos(a)-.004,y,-q*1.18*sin(a)]},{tint:(u,v,p)=>tint('under',p,.35-twist(way(u),v*TAU)*55+(v>.3&&v<.7?.5:0))})
      // --- Arms ---
      const A=s=>[0,1.338,s*.222],pose=(s,e,w,more)=>{if(!gone.has(s))limb(k,level,tint,s,[A(s),[e[0],e[1],s*e[2]],[w[0],w[1],s*w[2]]],more)}
      const hang=s=>pose(s,[-.045,1.085,.305],[.035,.885,.298]),grip=s=>pose(s,[-.05,1.085,.305],[.155,1.045,.28])
      if(arms==='spear'){grip(1);hang(-1)}else if(arms==='bow'){pose(1,[-.06,1.085,.3],[.13,1.0,.17]);pose(-1,[-.02,1.085,.315],[.07,.86,.27])}
      else if(arms==='rein')for(const s of [-1,1])pose(s,[.03,1.11,.3],[.235,1.1,.215])
      else if(arms==='sword'){pose(1,[-.03,1.075,.31],[.15,1.0,.1],{turned:-25});pose(-1,[-.03,1.075,.31],[.142,1.055,.1],{turned:25})}else{hang(1);hang(-1)}
      if(!gone.has('head'))headOf(k,level,tint,{seed,rank,beard,hair:hair||(rank?'cap':['knot','knot','plait','cap','knot'][floor(abs(seed)*9.1)%5])})
      else k.use(SURFACE,tint('skin',[0,1.5,0],1.3),()=>k.sheet(12,1,(u,v)=>{const a=u*TAU,r=.05*(1-v);return [r*cos(a),1.49,-r*sin(a)]}))
    })
  }))
}

/** A soldier far away: the same outline, a few faces. */
export function distant(k,{kind='plates',painted=0,seed=1,robe='#3f8f62',under='#a5392b',trousers='#3a669c',spear=false}={}){
  const tint=palette({painted,seed,robe,under,trousers}),armour=kind!=='robe',ring=(a,y,o)=>{const [d,w]=figure(y);return [(d+o)*cos(a),y+.045,-(w+o)*sin(a)]},ys=armour?[.47,.68,.69,.84,.98,1.12,1.26,1.4,1.5]:[.47,.7,.96,1.2,1.38,1.5]
  k.use(SURFACE,[1,1,1],()=>{
    k.sheet(8,ys.length-1,(u,v)=>{const i=min(ys.length-1,round(v*(ys.length-1)*1e3)/1e3),j=min(ys.length-2,floor(i)),y=mix(ys[j],ys[j+1],i-j);return ring(u*TAU,y,armour&&y>.685&&y<1.45?.034:0)},{tint:(u,v,p)=>{const j=round(v*(ys.length-1));return tint(p[1]>1.47?'under':armour&&j>1?'plate':'robe',p,.1+.4*(armour&&j>1&&j%2))}})
    k.sheet(7,5,(u,v)=>{const a=u*TAU,e=(v*2-1)*PI/2;return [.088*cos(e)*cos(a),1.665+.122*sin(e),-.08*cos(e)*sin(a)]},{tint:(u,v,p)=>{const face=cos(u*TAU)>.2&&v<.75;return tint(face?'skin':'hair',p,face&&v>.5&&v<.7?.5:.1)}})
    k.use(SURFACE,tint('hair',[0,1.8,0],.1),()=>k.ball(-.03,1.815,.03,.032,5,.04))
    for(const s of [-1,1]){loft(k,5,3,[[0,1.43,s*.15,.06,.06],[-.01,1.36,s*.24,.075,.07],[-.045,1.12,s*.3,.066,.06],[.05,.86,s*.295,.04,.04]],(p,a,t)=>tint(armour&&t<.4?'plate':t>.9?'skin':'robe',p,.15));loft(k,5,2,[[0,.06,s*.11,.05,.045],[0,.3,s*.11,.062,.058],[0,.54,s*.1,.1,.095]],(p,a,t)=>tint(t>.6?'trousers':'under',p,.25))
      k.use(SURFACE,tint('shoe',[0,0,s],.1),()=>k.box(-.09,.17,.045,.1,s*.11-.045,s*.11+.045,{skip:'yx'}))}
    k.use(SURFACE,tint('sole',[0,0,0],.15),()=>k.box(-.2,.25,0,.045,-.25,.25,{skip:'y'}))
  })
}

// --- Horses ---
/** A horse of a team of four: short mane, parted forelock, open mouth, tail tied in a knot. About 2 m long and 1.7 m high. */
export function steed(k,{level=2,painted=0,seed=1,coat='#6b3524',base=true}={}){
  const tint0=palette({painted,seed,robe:coat,under:'#d8a08c',trousers:coat}),hero=level>1,tint=(part,p,d)=>tint0(part,p,d),g=hero?1:.5,n=v=>max(6,round(v*g))
  const body=(p,a,t)=>tint('robe',p,.12)
  k.use(SURFACE,[1,1,1],()=>{
    // Barrel, round hindquarters, strong chest
    const flesh=(a,t)=>{const s=sin(a),c=cos(a),q=abs(s);return .02*bell(t-.2,q-.85,.1,.35)+.01*bell(t-.8,q-.8,.08,.4)-.014*bell(t-.33,q-.75,.05,.4)-.01*bell(t-.72,q-.75,.035,.45)-(c>0?.012*bell(t-.17,s,.16,.13):0)}
    loft(k,n(40),n(44),[[-.862,1.08,0,.001,.001],[-.835,1.07,0,.13,.12],[-.76,1.06,0,.205,.19],[-.62,1.055,0,.245,.235],[-.45,1.045,0,.25,.245],[-.25,1.02,0,.24,.25],[-.05,1.005,0,.235,.25],[.14,1.02,0,.24,.24],[.3,1.05,0,.25,.225],[.43,1.06,0,.235,.2],[.53,1.06,0,.165,.15],[.565,1.055,0,.06,.06],[.57,1.055,0,.001,.001]],(p,a,t)=>tint('robe',p,.14-flesh(a,t)*9),(a,t)=>flesh(a,t)*clamp((1-t)*11))
    // Neck, thick and upright
    loft(k,n(30),n(26),[[.13,.9,0,.27,.235],[.24,1.07,0,.265,.222],[.36,1.24,0,.212,.155],[.455,1.39,0,.155,.104],[.52,1.51,0,.113,.08],[.565,1.6,0,.082,.066],[.59,1.665,0,.05,.05],[.6,1.705,0,.002,.002]],(p,a,t)=>tint('robe',p,.12+.3*bell(cos(a)+.2,t-.45,.25,.4)*(abs(sin(a))>.5?1:0)),(a,t)=>-.008*bell(cos(a)+.2,t-.45,.3,.4))
    // Head: broad cheeks, straight nose, flared nostrils
    const H=line([[0,.072,.066],[.16,.098,.078],[.3,.1,.076],[.45,.078,.058],[.62,.06,.047],[.8,.054,.045],[.93,.046,.044],[1,.012,.016]]),A=[.585,1.64],D=[.965,1.305],dir=unit([D[0]-A[0],D[1]-A[1],0]),up=[-dir[1],dir[0]],L=hypot(D[0]-A[0],D[1]-A[1])
    const S=(t,h,z)=>[A[0]+dir[0]*L*t+up[0]*h,A[1]+dir[1]*L*t+up[1]*h,z]
    const skull=(a,t)=>{const c=cos(a),s=sin(a),[h,w]=H(t),q=abs(s);const side=clamp((q-.2)*3);let r=1+side*(.1*bell(t-.27,c-.55,.07,.2)-.07*bell(t-.45,c-.25,.15,.3)+.16*bell(t-.9,c-.3,.05,.25)-.1*bell(t-.915,c-.3,.018,.09));r*=1-.3*clamp((t-.5)*3.5)*clamp(-c*2.5+.1);const n_=2.15,e=1/((abs(c))**n_+q**n_)**(1/n_);return S(t,(c>0?h*.92:h*1.05)*c*e*r,-w*s*e*r)}
    k.sheet(n(36),n(40),(u,v)=>{const p=skull(u*TAU,v);return p},{tint:(u,v,p)=>{const c=cos(u*TAU);return tint(v>.86?'under':'robe',p,.1+.9*bell(v-.915,c-.32,.022,.1)+.35*bell(v-.27,c-.2,.05,.12))}})
    const at=(t,h,z)=>{const p=S(t,h,z);return {x:p[0],y:p[1],z:p[2]}}
    // Lower jaw, a little open; tongue and six teeth
    loft(k,n(16),n(18),[[...S(.2,-.035,0),.001,.001],[...S(.27,-.05,0),.04,.05],[...S(.45,-.064,0),.036,.047],[...S(.62,-.066,0),.03,.041],[...S(.8,-.064,0),.022,.036],[...S(.92,-.056,0),.017,.029],[...S(.955,-.05,0),.001,.001]],(p)=>tint('robe',p,.25))
    if(hero){k.use(SURFACE,tint('cord',[.9,1.4,0],.25),()=>k.at({...at(.8,-.052,0),turn:0,tip:-40},()=>k.ball(0,0,0,.022,8,.008)));for(let i=0;i<6;i++)k.use(SURFACE,tint('white',[.95,1.4,i],0),()=>k.at({...at(.905,-.03,(i-2.5)*.011),tip:-40},()=>k.soft(-.006,.006,-.014,.004,-.0048,.0048,.002)))}
    for(const s of [-1,1]){
      k.use(SURFACE,tint('hair',[.7,1.5,s],0),()=>k.at({...at(.3,.05,s*.061)},()=>k.ball(0,0,0,.0185,hero?12:6,.0165)))
      if(hero){k.use(SURFACE,tint('robe',[.7,1.5,s],.3),()=>{for(const q of [1,-1])k.pipe(Array.from({length:9},(_,i)=>{const b=i/8*PI;return S(.3-.062*cos(b),.05+q*.021*sin(b),s*(.061+.01*sin(b)))}),t=>.002+.003*sin(t*PI),6)})}
      // Ears, pricked and short
      k.sheet(n(10),n(8),(u,v)=>{const a=u*TAU,r=.021*sin(PI*min(1,.28+v*.72))+.0015,x=.588+r*.6*cos(a)+.02*v,y=1.665+.1*v;return [x,y,s*(.043+.014*v)-r*sin(a)]},{tint:(u,v,p)=>tint(cos(u*TAU)>.5?'under':'robe',p,cos(u*TAU)>.5?.8:.1)})
      // Legs
      const bone=(a,t)=>.004*cos(a*2)
      loft(k,n(18),n(26),[[.3,1.14,s*.1,.07,.05],[.33,1.0,s*.125,.13,.08],[.362,.84,s*.136,.1,.072],[.375,.68,s*.135,.07,.06],[.38,.53,s*.133,.052,.049],[.385,.46,s*.133,.055,.051],[.378,.36,s*.133,.036,.034],[.378,.22,s*.133,.035,.033],[.38,.155,s*.133,.046,.042],[.395,.1,s*.133,.042,.042]],(p,a,t)=>tint('robe',p,.12+.2*bell(t-.53,0,.03,1)),bone)
      loft(k,n(18),n(28),[[-.6,1.16,s*.1,.09,.05],[-.57,1.0,s*.13,.18,.098],[-.55,.84,s*.142,.155,.09],[-.56,.7,s*.14,.1,.068],[-.625,.57,s*.137,.066,.05],[-.665,.48,s*.135,.06,.046],[-.655,.38,s*.135,.041,.036],[-.645,.22,s*.135,.038,.035],[-.64,.155,s*.135,.048,.043],[-.622,.1,s*.135,.043,.042]],(p,a,t)=>tint('robe',p,.12+.2*bell(t-.5,0,.03,1)),bone)
      for(const x of [.405,-.612])k.sheet(n(18),n(6),(u,v)=>{const a=u*TAU,r=mix(.072,.05,v)*(v>.93?.9:1);return [x+.012*(1-v)+r*cos(a),.0+.115*v*(1+.12*-cos(a)*-1*0)+0,s*.1345-r*.92*sin(a)]},{tint:(u,v,p)=>tint('white',p,.15+.3*(v<.1)+.35*(v>.85))})
    }
    // Mane cut short and standing, forelock parted to both sides
    const crest=line([[0,.13,1.335],[.25,.265,1.43],[.5,.35,1.535],[.75,.44,1.635],[1,.57,1.715]]),thick=.017
    k.sheet(hero?60:12,hero?8:4,(u,v)=>{const [x,y]=crest(1-u),[x1,y1]=crest(1-min(1,u+.02)),[x0,y0]=crest(1-max(0,u-.02)),l=hypot(x1-x0,y1-y0),nx=(y1-y0)/l*-1,ny=(x1-x0)/l,a=v*PI,h=.05*sin(min(1,u*6)*PI/2)*min(1,(1-u)*9+.25);return [x-nx*-1*0-(nx>0?nx:-nx)*(h*sin(a))*.9,y-.022+(ny>0?ny:-ny)*(h*sin(a)),thick*cos(a)*-1*-1]},{both:true,tint:(u,v,p)=>tint('hair',p,.15+(hero?.35*(round(u*60)%2):0))})
    for(const s of [-1,1])k.sheet(n(8),n(10),(u,v)=>{const a=u*TAU,r=.021*sin(PI*min(1,.25+v*.75))+.001,x=.61+.075*v,y=1.695-.055*v-.02*v*v;return [x+r*.5*cos(a)*.9,y+r*.5*cos(a),s*(.012+.03*v)-r*sin(a)]},{tint:(u,v,p)=>tint('hair',p,.15+.3*(round(u*8)%2))})
    // Tail: bound, then tied up in a knot
    loft(k,n(14),n(30),[[-.82,1.15,0,.045,.045],[-.9,1.14,0,.044,.044],[-.945,1.06,0,.045,.043],[-.95,.96,0,.047,.043],[-.95,.9,0,.058,.056],[-.95,.84,0,.05,.05],[-.948,.79,0,.03,.03],[-.945,.74,0,.012,.014]],(p,a,t)=>tint('hair',p,.15+.3*(.5+.5*sin(a*6+t*24))),(a,t)=>hero?.0035*sin(a*6+t*24):0)
    if(hero)k.use(SURFACE,tint('hair',[-.95,.9,0],.25),()=>{k.pipe(Array.from({length:15},(_,i)=>{const a=i/14*TAU;return [-.95+.062*cos(a),.9+.02*sin(a+1),.06*sin(a)]}),.017,7,{caps:false})})
    if(hero)k.use('dark',[.02,.018,.016],()=>{const p=[-.18,1.03,.247];k.sheet(12,1,(u,v)=>{const a=u*TAU,r=.045*v;return [p[0]+r*cos(a),p[1]+r*sin(a),p[2]+.005]})})
  })
}
