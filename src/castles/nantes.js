import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {area,arc,ASHLAR,BRICK,DARK,EARTH,frame,grow,IRON,LEAVES,PAVING,PLAIN,rect,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is 9.5 m above the sea, just under the court.
// LODGE: the Great Lodge, u from the crowned tower to the south, v to the moat. GOV: the Great Government, u to the north, v to the court.
// HARN: the Harness building, u to the south, v to the court. RIVER: the lodge of Francis I on the southern wall, u to the east, v to the river. SHOE: the house on the Horseshoe Tower.
const LODGE=turned(-31.8,22,165),GOV=turned(-41.3,12,18.7),HARN=turned(60.5,-34.2,195.3),RIVER=turned(22,40.8,62.9),SHOE=turned(73.4,-40.6,90)
const STONE='#aca595',DIM='#99917f',PALE='#beb7a5',WHITE='#e2dac8',TUFA='#f1ecdf',TRIM='#e6dfce',SLATES='#535c66',LEAD='#7f8a94',BRICKS='#a57f6c',REDS='#8a3a34',SAND='#dccfb2',LAWN='#7f9566',MUD='#68786a'
const BARE=[[[-60,-84],[-30,-98],[36,-98],[50,-99],[52,-62],[70,-63],[104,-62],[110,-40],[104,-26],[80,-22],[77,0],[80,20],[70,36],[-20,88],[-44,90],[-60,64],[-82,50],[-95,22],[-92,-16],[-82,-32],[-72,-56]]]
// Water in the moat after the aerial picture; the rest of it is lawn.
const MOAT=[[-65,-17],[-70,-6],[-76,10],[-77,24],[-70,35],[-58,40],[-50,40],[-46,58],[-45,72],[-38,82],[-28,84],[-8,75],[30,55],[64,37],[72,28],[74,16],[72,2],[76,-10],[84,-22],[76,-26],[72,-28],[60,12],[60,24],[52,30],[-20,63],[-30,72],[-36,56],[-46,30],[-60,24],[-55,8],[-55,-14]]
const NORTH=[[-7,-60],[-8,-70],[-22,-73],[-38,-66],[-50,-54],[-58,-40],[-63,-27],[-52,-25],[-42,-34],[-36,-48],[-26,-56]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r

function more(k,ground,p){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616a'}),o=valois(k,m,{stone:TUFA,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#a9a391'}),t=tools(k,m,o,ground),b=build(k,m,o,t)
  walls(k,m,o,t,b);gate(k,m,o,t,b);lodge(k,m,o,t,b);crowned(k,m,o,t,b);government(k,m,o,t,b);river(k,m,o,t,b);horseshoe(k,m,o,t,b);keep(k,m,o,t,b);harness(k,m,o,t,b);court(k,m,o,t,b,p,ground)
})}

function tools(k,m,o,ground){
  const {loose,block}=m
  /** The parts of a stone before a wall that can be seen: front, both sides and, if wanted, its underside. */
  const stone=(f,u0,u1,y0,y1,o1,low=o1,under=false)=>{const p=(u,y,e)=>{const [x,z]=f.at(u,e);return [x,y,z]};k.quad(p(u0,y0,low),p(u1,y0,low),p(u1,y1,o1),p(u0,y1,o1));if(o1<.08)return;k.quad(p(u0,y0,-.05),p(u0,y0,low),p(u0,y1,o1),p(u0,y1,-.05));k.quad(p(u1,y0,low),p(u1,y0,-.05),p(u1,y1,-.05),p(u1,y1,o1));if(under)k.quad(p(u0,y0,-.05),p(u1,y0,-.05),p(u1,y0,low),p(u0,y0,low))}
  /** Corbels in two steps along a line with the enemy on its left. */
  const knobs=(path,y,{closed=false,out=.5,high=.85,wide=.32,every=.92}={})=>{const n=path.length,e=closed?n:n-1,l=k.lengthOf(path,closed),c=Math.max(1,Math.round(l/every));let far=0,j=0;for(let i=0;i<e;i++){const a=path[i],b=path[(i+1)%n],f=face(b,a),L=f.long;for(;j<c&&(j+.5)*l/c<=far+L+1e-6;j++){const u=L-((j+.5)*l/c-far);stone(f,u-wide/2,u+wide/2,y+high*.5,y+high,out,out*.85,true);stone(f,u-wide/2,u+wide/2,y,y+high*.5,out*.55,out*.2)}far+=L}}
  /** A slot for bows with a short bar across, in light stones. */
  const slit=(f,u,y,h=1.7,{cross=false,w=.13}={})=>{loose(PALE,PLAIN,()=>{const n=Math.round(h/.42);for(let i=0;i<n;i++)for(const s of [-1,1]){const l=i%2?.3:.5,a=u+s*.04,b=u+s*(.04+l);stone(f,Math.min(a,b),Math.max(a,b),y+i*h/n+.015,y+(i+1)*h/n-.015,.05)}})
    loose('#25211c',DARK,()=>{stone(f,u-w/2,u+w/2,y+.08,y+h-.08,.065);if(cross)stone(f,u-.32,u+.32,y+h*.6,y+h*.6+.13,.065)})}
  /** A small window, its shutter red, in a frame of granite. */
  const hatch=(f,u,y,w,h,{ink='#2b2723',rim=.22}={})=>{loose(PALE,PLAIN,()=>{stone(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim*1.2,.06);stone(f,u-w/2-rim,u+w/2+rim,y-rim*.8,y,.07);for(const s of [-1,1])stone(f,Math.min(u+s*w/2,u+s*(w/2+rim)),Math.max(u+s*w/2,u+s*(w/2+rim)),y,y+h,.05)});loose(ink,ink===REDS?WOOD:DARK,()=>stone(f,u-w/2,u+w/2,y,y+h,.03))}
  const mitre=path=>path.map((q,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],n=(p,s)=>{const l=Math.hypot(s[0]-p[0],s[1]-p[1])||1;return [(s[1]-p[1])/l,-(s[0]-p[0])/l]};const c=n(i?a:q,i?q:b),d=n(i<path.length-1?q:a,i<path.length-1?b:q),w=1/Math.max(.5,1+c[0]*d[0]+c[1]*d[1]);return [(c[0]+d[0])*w,(c[1]+d[1])*w]})
  /**
   * A wall along its outer line [[x, z, top]...], the enemy on the left hand side. crown: its breastwork stands out on corbels;
   * teeth: gaps in the breastwork. The top is that of the breastwork, 1.7 m over the walk.
   */
  const wall=(path,{thick=3,foot=-5,crown=true,teeth=false,ink=STONE,rise=1.7,out=.45,batter=0,edge=.5,every=.92}={})=>{
    const n=mitre(path),P=(i,d,y)=>[path[i][0]+n[i][0]*d,y,path[i][1]+n[i][1]*d],low=typeof foot==='function'?foot:()=>foot,W=i=>path[i][2]-rise
    k.using({ink},()=>{k.sweep(path.map((q,i)=>[P(i,batter,low(q[0],q[1])),P(i,0,W(i)),P(i,-thick,W(i)),P(i,-thick,low(q[0],q[1]))]))
      const e=crown?out:0,b=teeth?.95:rise;if(rise)k.sweep(path.map((q,i)=>[P(i,e,W(i)-(crown?.25:.02)),P(i,e,W(i)+b),P(i,e-edge,W(i)+b),P(i,e-edge,W(i)-(crown?.25:.02))]))})
    k.using({ink:'#a69c87',kind:PAVING,loose:true},()=>{for(let i=0;i<path.length-1;i++)k.quad(P(i,0,W(i)+.03),P(i,-thick,W(i)+.03),P(i+1,-thick,W(i+1)+.03),P(i+1,0,W(i+1)+.03))})
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],f=face([b[0],b[1]],[a[0],a[1]]),L=f.long,y=u=>b[2]-rise+(a[2]-b[2])*u/L
      if(crown)loose(PALE,PLAIN,()=>{const c=Math.max(1,Math.round(L/every));for(let j=0;j<c;j++){const u=(j+.5)*L/c,h=y(u);stone(f,u-.16,u+.16,h-.62,h-.24,out,out*.85,true);stone(f,u-.16,u+.16,h-1,h-.62,out*.55,out*.2)}})
      if(teeth){const c=Math.max(1,Math.round(L/2.5)),e=crown?out:0;k.using({ink},()=>{for(let j=0;j<c;j++){const u=(j+.5)*L/c,h=y(u);k.solid([f.at(u-.86,e),f.at(u+.86,e),f.at(u+.86,e-edge),f.at(u-.86,e-edge)],h+.9,h+rise);slit(f.part(0,L,e),u,h+.55,.9)}})}
    }
    return i=>face([path[i+1][0],path[i+1][1]],[path[i][0],path[i][1]])
  }
  /** Bands of light stone on an open line with the enemy on its left: [[y, h]...], bent outwards by d(y). */
  const bands=(path,list,{ink=WHITE,d=()=>0,closed=false}={})=>loose(ink,ASHLAR,()=>{const l=k.lengthOf(path,closed);for(const [y,h=.42] of list)k.band(path,0,l,d(y)-.05,d(y)+.045,y,y+h,{closed})})
  /** A crown that stands out on corbels over a line. */
  const crown=(path,walk,{closed=false,out=.5,high=1.45,ink=STONE,corbel=PALE,teeth=false,every=.92,edge=.5}={})=>{
    const l=k.lengthOf(path,closed);loose(corbel,PLAIN,()=>knobs(path,walk-1.05,{closed,out,high:.85,wide:.32,every}))
    k.using({ink},()=>{k.band(path,0,l,-.12,out,walk-.22,walk+.02,{closed});if(teeth)k.parapet(path,walk,{closed,thick:edge,out,breast:.8,high:high-.8,merlon:1.3,gap:.6,loops:false});else k.band(path,0,l,out-edge,out,walk,walk+high,{closed})})
  }
  /** A round tower: r at the top, foot wider by `out` up to the height yb. windows: [bearing, y, w, h, red]; slits: [bearing, y, h, cross]. */
  const tower=(x,z,r,foot,yb,top,{out=.8,n=28,lines=[],windows=[],slits=[],lean=0,ink=STONE,lowInk=DIM,lowKind=RUBBLE}={})=>{
    const R=y=>r+lean*Math.max(0,(top-y)/(top-yb));k.using({ink},()=>k.solid(round(x,z,r,n),yb,top,{out:lean}));k.using({ink:lowInk,kind:lowKind},()=>k.solid(round(x,z,R(yb)+.05,n),foot,yb+.02,{out}))
    for(const [y,h=.42] of lines)bands(round(x,z,R(y),n).reverse(),[[y,h]],{closed:true,d:()=>.02})
    for(const [b,y,w,h,ink_] of windows){const f=side(x,z,R(y+h/2)+.03,b,w+1);hatch(f,(w+1)/2,y,w,h,{ink:ink_})}
    for(const [b,y,h,cross] of slits){const f=side(x,z,R(y+h/2)+.02,b,1.4);slit(f,.7,y,h,{cross})}
    return R
  }
  const cone=(x,z,r,y0,y1,{n=32,flare=.35}={})=>{o.bell(x,z,[[r+.45,y0-.12],[r*.82,y0+(y1-y0)*.17+flare*.2],[.04,y1]],{n});loose(LEAD,PLAIN,()=>{k.cone(x,z,.16,.06,y1-.5,y1+.3,7);k.cone(x,z,.05,.03,y1+.2,y1+1.2,5)})}
  const stack=(x,z,turn,y0,y1,l=1.2,w=.8)=>{k.using({ink:PALE,kind:ASHLAR},()=>{k.solid(rect(frame(x,z,turn),l,w),y0,y1);k.solid(rect(frame(x,z,turn),l+.24,w+.24),y1-.3,y1)});loose('#35332f',PLAIN,()=>k.solid(rect(frame(x,z,turn),l-.3,w-.3),y1-.1,y1+.03))}
  /** A house with one straight end and one round end, on a turned plan: u runs to its round end. */
  const horse=(g,w,s,{from=0,r=w,n=11}={})=>[[from,-w],...Array.from({length:n+1},(_,i)=>{const a=-Math.PI/2+Math.PI*i/n;return [s+Math.cos(a)*r,Math.sin(a)*w]}),[from,w]].map(([u,v])=>g.P(u,v))
  const horseRoof=(g,w,s,y,top,{over=.35,hip=0,end=s}={})=>{const q=horse(g,w+over,s,{from:hip?-over:0}),e=y-over*.75,R=at(g.P(hip,0),top),S=at(g.P(end,0),top);k.using({ink:SLATES,kind:SLATE},()=>{const c=q.map(a=>at(a,e)),N=c.length;o.up(c[0],c[1],S,R);o.up(c[N-2],c[N-1],R,S);for(let i=1;i<N-2;i++)o.up(c[i],c[i+1],S);if(hip)o.up(c[N-1],c[0],R);k.polygon([...c]);k.polygon([...c].reverse())});loose(LEAD,PLAIN,()=>{k.beam(R,S,.26,.2);k.cone(S[0],S[2],.12,.04,top,top+.9,6)})}
  /** Sand or water-worn ground laid over the land. */
  const patch=(ring,ink,kind=EARTH,lift=.1,e=2.5)=>loose(ink,kind,()=>{const n=ring.length,smooth=ring.flatMap((b,i)=>{const a=ring[(i+n-1)%n],c=ring[(i+1)%n],d=ring[(i+2)%n];return [0,.25,.5,.75].map(t=>[0,1].map(v=>.5*(2*b[v]+(c[v]-a[v])*t+(2*a[v]-5*b[v]+4*c[v]-d[v])*t*t+(3*b[v]-a[v]-3*c[v]+d[v])*t*t*t)))}),X=smooth.map(q=>q[0]),Z=smooth.map(q=>q[1])
    const clip=(r,g,v,s)=>r.flatMap((a,i)=>{const b=r[(i+1)%r.length],p=(a[v]-g)*s,q=(b[v]-g)*s;return [...p>=0?[a]:[],...p*q<0?[a.map((c,j)=>j===v?g:c+(b[j]-c)*p/(p-q))]:[]]})
    for(let x=Math.min(...X);x<Math.max(...X);x+=e){const s=clip(clip(smooth,x,0,1),x+e,0,-1);if(s.length>2)for(let z=Math.min(...Z);z<Math.max(...Z);z+=e){const c=clip(clip(s,z,1,1),z+e,1,-1);if(c.length>2&&Math.abs(area(c))>.02)k.lid(c,(a,b)=>ground(a,b)+lift)}}})
  /** The dark courses of schist between the granite, on a line with the enemy on its left, d(y) before it. */
  const strips=(path,y0,y1,d=()=>.01,closed=false,every=.72)=>{const n=closed?path.map((q,i)=>{const N=path.length;return mitre([path[(i+N-1)%N],q,path[(i+1)%N]])[1]}):mitre(path),e=closed?path.length:path.length-1;loose('#7d7261',PLAIN,()=>{for(let y=y0,j=0;y<y1;y+=every,j++){const h=j%3===1?.15:.1,P=(i,Y)=>{const v=i%path.length,o=d(Y)+.03;return [path[v][0]+n[v][0]*o,Y,path[v][1]+n[v][1]*o]};for(let i=0;i<e;i++)k.quad(P(i+1,y),P(i,y),P(i,y+h),P(i+1,y+h))}})}
  return {strips,knobs,slit,hatch,wall,bands,crown,tower,cone,stack,horse,horseRoof,patch}
}

function build(k,m,o,{hatch}){
  const {loose,block}=m
  /** A chimney of brick with a head of brick. */
  const brick=(x,z,turn,y0,y1,l=1.7,w=.9)=>{const r=e=>rect(frame(x,z,turn),l+e,w+e);k.using({ink:BRICKS,kind:BRICK},()=>{k.solid(r(0),y0,y1);k.solid(r(.18),y1-.75,y1-.55);k.solid(r(.28),y1-.25,y1)});loose('#35332f',PLAIN,()=>k.solid(r(-.35),y1-.1,y1+.02))}
  /** A window with a cross of stone under a keel arch with leaves. */
  const fine=(f,u,y,w,h,{n=2,cross=[.58],keel=true}={})=>{const open=o.cross(f,u,y,w,h,{n,cross,panes:3,rim:.16,post:.13,ink:TRIM});if(keel)loose(TRIM,PLAIN,()=>{const q=(a,b,e=.12)=>{const [x,z]=f.at(u+a,e);return [x,y+h+b,z]},r=w*.62;for(const s of [-1,1]){k.beam(q(s*r,-.05),q(s*r*.72,.42),.13);k.beam(q(s*r*.72,.42),q(s*r*.2,.55),.13);k.beam(q(s*r*.2,.55),q(0,.95),.12);const c=q(s*r,0);k.cone(c[0],c[2],.05,.2,c[1]-.3,c[1]+.1,5)}const c=q(0,0);k.cone(c[0],c[2],.06,.2,y+h+.9,y+h+1.2,5);k.cone(c[0],c[2],.2,.02,y+h+1.2,y+h+1.5,5)});return open}
  /** Crow steps up both sides of a gable, with a cross on top. */
  const crow=(f,y,top,{n=11,ink=TRIM,cross=true}={})=>loose(ink,PLAIN,()=>{const c=f.long/2;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=c*(1-i/n),b=c*(1-(i+1)/n)-.12,h=y+(top-y)*(i+1)/n;block(f,Math.min(c+s*a,c+s*b),Math.max(c+s*a,c+s*b),h-(top-y)/n-.35,h+.12,.1,-.6)}if(cross){const [x,z]=f.at(c,-.25);k.cone(x,z,.16,.1,top,top+1.1,6);k.beam([x-f.d[0]*.4,top+.8,z-f.d[1]*.4],[x+f.d[0]*.4,top+.8,z+f.d[1]*.4],.16)}})
  /** One slope of slate given by its corners. */
  const slope=(...c)=>k.using({ink:SLATES,kind:SLATE},()=>o.up(...c))
  /** An open parapet of small pointed arches in front of a roof. */
  const tracery=(f,u0,u1,y,{h=.85,e=.62}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/e)),w=(u1-u0)/n,q=(u,b)=>{const [x,z]=f.at(u,.12);return [x,b,z]};block(f,u0,u1,y,y+.14,.2,.02);block(f,u0,u1,y+h-.14,y+h,.2,.02);for(let i=0;i<=n;i++)k.beam(q(u0+i*w,y),q(u0+i*w,y+h),.09);for(let i=0;i<n;i++){const a=u0+i*w;k.beam(q(a,y+h*.3),q(a+w/2,y+h*.82),.07);k.beam(q(a+w,y+h*.3),q(a+w/2,y+h*.82),.07)}})
  /** A house over four corners of a turned plan: straight gables at the ends asked for. */
  const house=({P,F},u0,v0,u1,v1,foot,eaves,top,{along='u',ink=TUFA,gables=[1,1],over=.3,open=[]}={})=>{
    k.using({ink},()=>k.solid([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],foot,eaves,{openings:open}));const e=(u,v,y)=>at(P(u,v),y),d=over*(top-eaves)/((along==='u'?v1-v0:u1-u0)/2)
    if(along==='u'){const c=(v0+v1)/2;slope(e(u0,v0-over,eaves-d),e(u1,v0-over,eaves-d),e(u1,c,top),e(u0,c,top));slope(e(u0,v1+over,eaves-d),e(u1,v1+over,eaves-d),e(u1,c,top),e(u0,c,top));loose(LEAD,PLAIN,()=>k.beam(e(u0,c,top+.04),e(u1,c,top+.04),.24,.2))
      return [gables[0]&&F(u0,v0,u0,v1),gables[1]&&F(u1,v1,u1,v0)].map(f=>{if(f)k.using({ink},()=>m.gable(f,eaves-.02,top+.1,{thick:.6,cope:null}));return f})}
    const c=(u0+u1)/2;slope(e(u0-over,v0,eaves-d),e(u0-over,v1,eaves-d),e(c,v1,top),e(c,v0,top));slope(e(u1+over,v0,eaves-d),e(u1+over,v1,eaves-d),e(c,v1,top),e(c,v0,top));loose(LEAD,PLAIN,()=>k.beam(e(c,v0,top+.04),e(c,v1,top+.04),.24,.2))
    return [gables[0]&&F(u1,v0,u0,v0),gables[1]&&F(u0,v1,u1,v1)].map(f=>{if(f)k.using({ink},()=>m.gable(f,eaves-.02,top+.1,{thick:.6,cope:null}));return f})
  }
  /** Red casements in a plain flat frame, as in the 18th century. */
  const casement=(f,u,y,w,h,{kind='segment',ink=TRIM}={})=>{loose(REDS,WOOD,()=>{for(const a of [-w/2+.07,0,w/2-.07])block(f,u+a-.05,u+a+.05,y,y+h-.06,-.12,-.2);for(let i=1;i<4;i++)block(f,u-w/2,u+w/2,y+h*i/4-.03,y+h*i/4+.03,-.13,-.2)});loose(ink,PLAIN,()=>{for(const s of [-1,1])block(f,Math.min(u+s*w/2,u+s*(w/2+.2)),Math.max(u+s*w/2,u+s*(w/2+.2)),y,y+h,.05);block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.22,.06);block(f,u-w/2-.25,u+w/2+.25,y-.18,y,.1)});return [[f.at(u),y,kind==='segment'?'rect':kind,w,h,.26,'pane']]}
  void hatch
  return {brick,fine,crow,slope,tracery,house,casement}
}

/** The ring of walls, with its round towers and the bastion. */
function walls(k,m,o,{strips,knobs,slit,hatch,wall,tower,crown,bands,cone}){
  const {loose,block}=m,lay=(f,b,W,low)=>(u,y,...a)=>hatch(f.part(0,f.long,b*(W-y)/(W-low)+.03),u,y,...a),frieze=(path,y,h=.75)=>loose(WHITE,PLAIN,()=>{const l=k.lengthOf(path,false);k.band(path,0,l,.1,.62,y-.15,y+.1,{closed:false});k.band(path,0,l,.1,.62,y+h,y+h+.2,{closed:false})})
  const grille=(f,u,y,w,h)=>{hatch(f,u,y,w,h,{rim:.26});loose('#5a4138',IRON,()=>{for(let i=0;i<=5;i++)block(f,u-w/2+w*i/5-.035,u-w/2+w*i/5+.035,y,y+h,.16,.1);for(let i=0;i<=6;i++)block(f,u-w/2,u+w/2,y+h*i/6-.03,y+h*i/6+.03,.17,.11)})}
  // The wall north of the court carries a low roof of slate, and a small white house beside the postern.
  const roofN=N=>{k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<2;i++){const f=face(N[i+1].slice(0,2),N[i].slice(0,2)),L=f.long,q=(u,s,y)=>at(f.at(u,s),y);o.up(q(-.05,.35,9.7),q(L+.05,.35,9.7),q(L+.05,-3.9,11.7),q(-.05,-3.9,11.7));k.polygon([q(0,-3.85,9),q(L,-3.85,9),q(L,-3.85,11.65),q(0,-3.85,11.65)].reverse())}})
    const g=turned(38,-51,92),e=(u,v,y)=>at(g.P(u,v),y);k.using({ink:TUFA},()=>k.solid(g.box(-2.8,-2.8,2.4,2.8),6,14.2));k.using({ink:SLATES,kind:SLATE},()=>k.solid(g.box(-3,-3.1,2.6,3.1),14.2,14.45));k.using({ink:SLATES,kind:SLATE},()=>o.up(e(-3,-3.1,14.4),e(2.6,-3.1,14.4),e(2.6,3.1,16.4),e(-3,3.1,16.4)));k.using({ink:TUFA},()=>k.solid(g.box(-2.8,2.4,2.4,2.8),14,16.2));hatch(g.F(2.4,-2.8,-2.8,-2.8),2.6,11.6,.7,1,{rim:.12})}
  /** A tower whose upper part stands out on corbels at half its height. */
  const big=(x,z,r,foot,mid,top,{breast=1.1,floor=top-1.6}={})=>{
    tower(x,z,r-.45,foot-2.4,foot+1.2,mid,{lean:.45,out:.25,n:36,lowInk:DIM,lowKind:ASHLAR});strips(round(x,z,r-.45,36).reverse(),foot+1.4,mid-1.2,y=>.45*(mid-y)/(mid-foot-1.2)+.01,true);strips(round(x,z,r,40).reverse(),mid+.3,floor-1.3,()=>.01,true);loose(PALE,PLAIN,()=>knobs(round(x,z,r-.45,36).reverse(),mid-1.05,{closed:true,out:.5,high:1,every:.9,wide:.36}))
    k.solid(round(x,z,r,40),mid-.02,floor,{top:['#b3a994',PAVING]});k.band(round(x,z,r,40).reverse(),0,999,-.75,0,floor-.02,top);loose(PALE,PLAIN,()=>{k.band(round(x,z,r,40).reverse(),0,999,-.05,.16,floor-1.15,floor-.85);k.band(round(x,z,r,40).reverse(),0,999,-.8,.1,top,top+.18)});void breast
  }
  k.using(story(['Jacobins Tower','Jakobinerturm'],['The largest of the round towers on the town side, from the time of Duke Francis II, with a walk on corbels.','Der größte der Rundtürme zur Stadt hin, aus der Zeit von Herzog Franz II., mit einem Wehrgang auf Konsolen.']),()=>{
    const c=[-59,22],R=8.7;tower(...c,R,-7.4,-3.6,14.2,{n:44,lean:.5,out:.3,lowInk:DIM,lowKind:ASHLAR,windows:[[262,8.8,1.1,1.7],[215,8.6,1,1.5],[215,4.4,1,1.5],[300,3.6,.9,1.3],[180,6,.9,1.3],[330,9,.6,.6]],slits:[[240,-.4,1.4],[285,-.4,1.4],[200,-1,1.4]]});strips(round(...c,R,44).reverse(),-3.4,12.8,y=>.5*(14.2-y)/17.8+.01,true);crown(round(...c,R,44).reverse(),14.2,{closed:true,high:1.9,teeth:true,every:.85});k.lid(round(...c,R,40),14.24)
    const f=side(...c,R+.12,292,3);loose(WHITE,PLAIN,()=>{block(f,.2,2.8,8.2,11.9,.14);block(f,0,3,11.9,12.2,.22)});loose(PALE,PLAIN,()=>block(f,.5,2.5,8.5,11.6,.17))
  })
  k.using(story(['Port Tower','Hafenturm'],['The low tower at the south-west corner, whose upper part stands out on corbels. The Loire once flowed close by.','Der niedrige Turm an der Südwestecke, dessen oberer Teil auf Konsolen vorkragt. Einst floss die Loire dicht vorbei.']),()=>{
    big(-29.8,69,7.6,-5,2.6,9);grille(side(-29.8,69,7.2,232,4),2,-2.6,1.6,2.4);for(const b of [150,178,206,234,262,290])hatch(side(-29.8,69,7.62,b,1.6),.8,6,.6,.6,{rim:.16});for(const b of [165,195,225,255])slit(side(-29.8,69,7.62,b,1.4),.7,3.4,1)
  })
  k.using(story(['River Tower','Flussturm'],['The tower at the south-east corner above the moat. A window with a cross of stone opens between its corbels and its rim.','Der Turm an der Südostecke über dem Graben. Zwischen Konsolen und Rand öffnet sich ein Fenster mit Steinkreuz.']),()=>{
    const c=[56.4,22.6],r=7.5;big(...c,r,-5,3.2,10.8,{floor:9.2});const f=side(...c,r+.05,140,4);hatch(f,2,4.6,1.7,2.4,{rim:.26});loose(PALE,PLAIN,()=>{block(f,1.93,2.07,4.6,7,.05);block(f,1.1,2.9,6,6.14,.05)});for(const [b,y,w,h] of [[108,4.4,.7,1],[172,4.6,.8,1.2],[80,4.6,.8,1.2],[60,4.6,.7,1],[195,4.4,.7,1],[125,8.6,1.2,.3],[95,8.6,1.2,.3],[165,8.6,1.2,.3]])hatch(side(...c,r+.03,b,2),1,y,w,h,{rim:.18});hatch(side(...c,7.1,205,2),1,-1.6,1,1.8,{ink:REDS})
    const g=[63.6,19.6];k.cone(...g,.3,1,8.4,9.8,12);k.solid(round(...g,1,12),9.7,11.6)
  })
  k.using(story(['Walls and moat','Mauern und Graben'],['About 500 metres of wall run around the castle, of granite with courses of schist. Between moat and court lies a walk that is open to everyone.','Rund 500 Meter Mauer umgeben das Schloss, aus Granit mit Lagen von Schiefer. Zwischen Graben und Hof verläuft ein Wehrgang, der allen offen steht.']),()=>{
    // West: between the gate and the Jacobins Tower, then below the Great Lodge, with a white breastwork.
    const w=wall([[-60.6,13.4,16.4],[-58,8,16.4],[-57.6,-3,16.4]],{thick:2.4,foot:-7.4,batter:.4,every:.8}),w1=lay(w(1),.4,14.7,-7.4),w0=lay(w(0),.4,14.7,-7.4);w1(5,8,.7,1.1);w1(8,8,.7,1.1);w0(2.6,9.6,1,1.4);w0(2.6,5.6,1,1.4);strips([[-60.6,13.4],[-58,8],[-57.6,-3]],-6.6,13.4,y=>.4*(14.7-y)/22);for(const i of [0,1]){const q=w(i),L=q.long;loose(TUFA,PLAIN,()=>block(q,-.05,L+.05,14.6,16.45,.5,.1));loose(TRIM,PLAIN,()=>block(q,0,L,14.5,14.72,.6));for(let u=1.2;u<L;u+=2.3)loose('#2b2723',DARK,()=>block(q,u-.25,u+.25,15.2,15.75,.52))}
    const L=[[-39,53,15.4],[-46.2,29.4,15.4]],f=wall(L,{thick:3.6,foot:-7.6,ink:STONE,batter:.5,rise:1.6,every:.8})(0);frieze(L.map(q=>q.slice(0,2)),13.9,.6);loose(WHITE,ASHLAR,()=>block(f,0,f.long,14.7,15.42,.52,.1))
    for(const [u,y,W,h] of [[4,8,1.1,1.6],[10.4,9,1,1.5],[16,8,1.1,1.6],[21,9,1,1.5],[8,2.4,.9,1.3],[14,3,.9,1.3],[19.6,1.6,.9,1.3]])lay(f,.5,13.8,-7.6)(u,y,W,h);for(const u of [5,12,18.6])slit(f.part(0,f.long,.42),u,-2,1.4);strips(L.map(q=>q.slice(0,2)),-6.8,12.6,y=>.5*(13.8-y)/21.4)
    wall([[-33.6,63.6,9],[-39,53,9.4]],{thick:2,foot:-7.6,batter:.4,rise:2.6,crown:false});strips([[-33.6,63.6],[-39,53]],-6.8,8.4,y=>Math.max(0,.4*(6.6-y)/14.2))
    k.solid(pos([[-38,52.6],[-33,63],[-24,66],[-19.4,61.6],[-25.4,49]]),-3,6.2,{top:['#b3a994',PAVING]});k.using({ink:'#d9d2c2',kind:RUBBLE},()=>{k.solid(pos([[-25.6,49.4],[-24.2,49],[-17.8,60.6],[-19.4,61.4]]),-1,8.6);k.solid(pos([[-24,51],[-21.6,50.4],[-16,57.6],[-18,60.4]]),-1,5)})
    // South: a white breastwork on carved corbels.
    const S=[[27.6,38.7,10.6],[-22.4,64.4,10.6]],g=wall(S,{thick:3.8,foot:-7.4,batter:.4,rise:1.7,every:1.05,out:.62,ink:STONE})(0);loose(WHITE,ASHLAR,()=>block(g,0,g.long,8.9,10.64,.665,.1));loose(PALE,PLAIN,()=>{block(g,0,g.long,9.4,9.55,.74);block(g,0,g.long,10.6,10.75,.74,.05)});frieze(S.map(q=>q.slice(0,2)),8.75,.4)
    for(const u of [12,40.6]){const c=g.at(u,.6);k.using({ink:WHITE},()=>{k.cone(...c,.3,1.15,7.2,9.2,14);k.solid(round(...c,1.2,16),9.1,10.9)})}
    // The way out to the river, with a small footbridge.
    loose('#25211c',DARK,()=>block(g,22.4,23.8,-2.4,.4,.35));loose(WHITE,PLAIN,()=>{m.arch(g.part(0,g.long,.34),23.1,-2.4,.2,.7,.22,.1,8);const q=(a,b)=>{const [x,z]=g.at(23.1+a,.45);return [x,b,z]};for(const s of [-1,1]){k.beam(q(s*1.1,.6),q(s*.6,1.7),.18);k.beam(q(s*.6,1.7),q(0,2.6),.18)}});for(const [u,y] of [[8,.6],[15,-.6],[29,-.4],[34,.8],[44,-.4],[47,.8]])lay(g,.4,8.9,-7.4)(u,y,1,.45,{rim:.2});strips(S.map(q=>q.slice(0,2)),-6.8,7.6,y=>.4*(8.9-y)/16.3)
    loose('#8f9496',IRON,()=>{const a=g.at(23.1,.2),b=g.at(23.1,15);k.beam(at(a,-2.5),at(b,-2.5),1.3,.14);for(const s of [-.6,.6]){const c=face(a,b),q=(u,y)=>at(c.at(u,s),y);k.beam(q(0,-1.5),q(14.8,-1.5),.06);for(let i=0;i<=7;i++)k.beam(q(i*2.1,-2.5),q(i*2.1,-1.5),.05)}})
    // East, with a line of corbels low on the wall.
    const E=[[71.6,-31,10.6],[67.8,-14,10.4],[64.8,0,10.4],[62.6,15.4,10.6]],e=wall(E,{thick:6,foot:-7,crown:false,rise:1.2,batter:.2});loose(PALE,PLAIN,()=>knobs(E.map(q=>q.slice(0,2)),1.6,{out:.5,high:1,every:.95,wide:.34}));k.using({ink:STONE},()=>{const q=E.map(q=>q.slice(0,2));k.band(q,0,k.lengthOf(q,false),-.2,.48,2.55,9.2,{closed:false})});for(let i=0;i<3;i++)for(const u of [3,8,12.4])slit(e(i).part(0,20,.5),u,6,1.2,{cross:true});loose(PALE,PLAIN,()=>{const q=E.map(q=>q.slice(0,2));k.band(q,0,k.lengthOf(q,false),.4,.62,7.9,8.15,{closed:false})})
    // North, on both sides of the bastion.
    const N=[[14.8,-57.4,9.6],[39,-56,9.4],[57,-53.6,10],[68.6,-51.4,11.6]],n=wall(N,{thick:3.2,foot:-7,crown:false,rise:2.6,batter:.6});for(const [i,u] of [[0,5],[0,12],[0,19],[1,3],[1,14]])lay(n(i),.6,7.2,-7)(u,3.4,1,.6);strips(N.map(q=>q.slice(0,2)),-6.4,8.6,y=>Math.max(0,.6*(7.2-y)/14.2));roofN(N);loose(PALE,PLAIN,()=>knobs(N.slice(1).map(q=>q.slice(0,2)),.4,{out:.7,high:1,every:1,wide:.36}))
    k.solid(pos([[14.8,-54.6],[39,-53.2],[57,-51],[68.6,-49],[69,-42.6],[46,-46.4],[16,-47.8]]),-1,6.3,{top:['#b3a994',PAVING]});k.using({ink:DIM,kind:RUBBLE},()=>{const f=face([16,-47.75],[46,-46.35]);loose('#25211c',DARK,()=>{for(const u of [8,15,22])block(f,u-.9,u+.9,1.8,3.2,.04)});loose(PALE,PLAIN,()=>{for(const u of [8,15,22])m.arch(f,u,1.8,3.2,.9,.3,.07,8);block(f,0,f.long,5.9,6.4,.15)})})
    strips(E.map(q=>q.slice(0,2)),-6.4,1,y=>.2*(9.2-y)/16.2);strips(E.map(q=>q.slice(0,2)),2.8,7.8,()=>.49);const W=[[-42.4,-34.4,10],[-39.8,-39.6,9.8],[-37.6,-45.6,9.6],[-33.8,-51.4,9.6],[-28.6,-55.4,9.6],[-22,-57.6,9.6],[-12,-57.4,9.6],[-1.6,-60,9.6]];wall(W,{thick:4,foot:-7,rise:3.4,crown:true,edge:1,batter:.4,every:1});strips(W.map(q=>q.slice(0,2)),-6.4,5,y=>.4*(6.3-y)/13.3);for(const i of [2,4,5])slit(face(W[i+1],W[i]),2.4,2,1.4)
  })
  k.using(story(['Saint-Pierre Bastion','Bastion Saint-Pierre'],['A platform for guns, one of the works that the Duke of Mercœur added after 1582.','Eine Plattform für Geschütze, eines der Werke, die der Herzog von Mercœur nach 1582 anfügte.']),()=>{
    const B=pos([[-2.6,-66],[16.4,-74.6],[17.4,-53],[1,-52]]);k.solid(B,-7,6.2,{out:1.1,top:['#a9a58c',EARTH]});const f=face([16.4,-74.6],[-2.6,-66]),g=face([17.4,-53],[16.4,-74.6]);for(const q of [f,g]){k.solid([q.at(0),q.at(q.long),q.at(q.long,-.8),q.at(0,-.8)],6.1,7.4);loose(PALE,PLAIN,()=>block(q,0,q.long,5.2,5.5,.2));m.quoins(q,q===f?0:q.long,-4.6,5.2,{ink:PALE,w:1.1,h:.6,out:.12})}
  })
  // The gate to the footbridge in the north
  k.using(story(['Relief Postern','Hilfspforte'],['A small gate in the north wall, reached by a footbridge over the moat.','Eine kleine Pforte in der Nordmauer, erreichbar über einen Steg durch den Graben.']),()=>{
    const c=[42.4,-55],g=turned(...c,4);k.solid(g.box(-2.2,-2,2.2,2),-7,12.2,{openings:[[g.P(2.2,0),-.6,'pointed',1.9,3.6,1.6,'dark']]});k.parapet(g.box(-2.2,-2,2.2,2),12.2,{thick:.4,breast:.4,high:.8,merlon:.8,gap:.5,out:.2,loops:false});const f=g.F(2.2,2,2.2,-2);loose(WHITE,PLAIN,()=>{m.arch(f,2,-.6,1.4,.95,.35,.1,8);block(f,1,3,4.6,8.4,.12);block(f,.8,3.2,8.4,8.7,.2)});loose(PALE,PLAIN,()=>{block(f,1.3,2.7,4.9,7.6,.16);m.figure(...at(f.at(2,.2),5.1),2.2,{ink:PALE,turn:4})})
    loose('#8b857a',PAVING,()=>k.beam(at(g.P(2,0),-.72),at([46.6,-97],-.72),2.6,.24));loose('#6d7274',IRON,()=>{const a=g.P(2.4,0),f=face(a,[46.6,-97]),L=f.long;for(const s of [-1.2,1.2]){for(const y of [.1,.5])k.beam(at(f.at(0,s),y),at(f.at(L,s),y),.05);for(let i=0;i<=16;i++)k.beam(at(f.at(L*i/16,s),-.7),at(f.at(L*i/16,s),.52),.05)}});for(const t of [10,20,30])k.solid(rect(frame(43.4+t*.1,-57-t,4),1,2.8),-6,-.8)
  })
  void bands;void cone
}

/** The way in from the town: two round towers with houses under stepped gables on them. */
function gate(k,m,o,{strips,tower,crown,knobs,hatch,slit,bands,cone},{brick,crow,house,slope,fine}){
  const {loose,block}=m,g=turned(0,0,90)
  k.using(story(['Gate and its two towers','Tor und seine zwei Türme'],['The Pied-de-Biche Tower and the Bakery Tower stand on both sides of the gate. A bridge leads to it over the moat.','Der Turm Pied-de-Biche und der Bäckereiturm stehen beiderseits des Tors. Eine Brücke führt über den Graben dorthin.']),()=>{
    for(const [c,R,walk,hx0,hx1,hw,eaves,top,b0] of [[[-47.6,-27.4],7,15.4,-50.6,-42.6,4.3,19.4,30,300],[[-53.6,-8.2],6.4,16,-56.4,-47,4.9,20.6,32,265]]){
      tower(...c,R,-7.4,-3.6,walk,{n:38,lean:.45,out:.3,lowInk:DIM,lowKind:ASHLAR,windows:[[b0-70,6,.7,1.1]],slits:[[b0-24,-1.6,1],[b0+34,-1.2,1]]})
      // Walk with a white breastwork under a skirt of slate
      const ring=round(...c,R,38).reverse();strips(ring,-3.4,walk-1.4,y=>.45*(walk-y)/(walk+3.6)+.01,true);loose(PALE,PLAIN,()=>knobs(ring,walk-1.15,{closed:true,out:.5,high:.95,every:.72}));k.using({ink:TUFA},()=>k.band(ring,0,999,-.5,.5,walk-.2,walk+1.9));loose(TRIM,PLAIN,()=>{k.band(ring,0,999,.4,.66,walk+.1,walk+.35);k.band(ring,0,999,.4,.62,walk+1.75,walk+1.95)});for(let i=0;i<5;i++){const f=side(...c,R+.46,b0-94+i*40,1.4);loose('#2b2723',DARK,()=>block(f,.38,1.02,walk+.65,walk+1.35,.06))}
      k.using({ink:SLATES,kind:SLATE},()=>k.cone(...c,R+.6,R*.56,walk+1.9,eaves+1.6,38,{under:false}))
      const y=c[1],f=house(g,hx0,y-hw,hx1,y+hw,walk-3,eaves,top)[0];crow(f,eaves,top,{n:12,cross:true});
      const p=side(...c,R-.02,b0-6,3);loose(WHITE,PLAIN,()=>{block(p,.3,2.7,walk-6.6,walk-2.2,.2);block(p,.1,2.9,walk-2.2,walk-1.9,.3)});loose(TRIM,PLAIN,()=>{for(const u of [.5,2.5])block(p,u-.13,u+.13,walk-6.4,walk-2.3,.34);block(p,.4,2.6,walk-4.55,walk-4.3,.36);k.cone(...p.at(1.5,.22),.5,.62,walk-6.1,walk-5.4,8);k.cone(...p.at(1.5,.22),.62,.1,walk-5.4,walk-4.6,8);for(const [u,h] of [[.95,1.2],[1.5,1.8],[2.05,1.2]]){const q=p.at(u,.24);k.cone(...q,.16,.04,walk-4.3,walk-4.2+h,5)}})
      brick(hx0+4.6,y-hw*.6,90,eaves+2,top+1.4,1.3,.8);brick(hx1-3,y+hw*.3,90,eaves+4,top+1,1.5,.8)
    }
    // The gate between them, set back, and the bell turret above it.
    const f=g.F(-50.6,-22.4,-50.6,-13.2),L=f.long,c=5,ring=(a,b)=>[f.at(0,a),f.at(L,a),f.at(L,b),f.at(0,b)];k.solid(ring(0,-5),-7,13.6,{openings:[[f.at(c),1,'segment',3.1,3.9,4.6,'dark'],[f.at(8),1,'rect',1.1,2.2,1,'dark']]});loose(PALE,PLAIN,()=>{for(const u of [c-1.9,c+1.9])block(f,u-.18,u+.18,1,9.4,.06)});loose('#25211c',DARK,()=>{for(const u of [c-1.1,c+1.1])block(f,u-.12,u+.12,5.4,10,.03)});hatch(f,c,7.6,1,1.5);hatch(f,c,11.2,.8,1.1)
    k.using({ink:TUFA},()=>k.solid(ring(-.4,-6),13.5,18.6));slope(...[[0,-.2,18.4],[L,-.2,18.4],[L,-7,22],[0,-7,22]].map(([u,s,y])=>at(f.at(u,s),y)))
    // A white front on corbels with a curved gable, crosses at its corners and a dark bell lantern
    const [p,q]=[c-2.7,c+2.7],W=f.part(0,L,.5),bow=t=>20.9+1.5*(1-t*t);loose(PALE,PLAIN,()=>{for(let i=0;i<6;i++){const u=p+.35+i*.94;block(f,u-.17,u+.17,12.9,13.45,.5);block(f,u-.17,u+.17,12.4,12.95,.28)}})
    k.using({ink:TUFA},()=>{k.solid([f.at(p,.5),f.at(q,.5),f.at(q,-4.6),f.at(p,-4.6)],13.4,20.9,{openings:o.cross(W,c,15,1.4,2.1,{n:2,cross:[.55],panes:3,rim:.16,ink:TRIM})});const g=(t,e,y)=>at(f.at(c+t*2.7,e),y),n=10,S=i=>-1+2*i/n;k.polygon([g(-1,.5,20.88),g(1,.5,20.88),...Array.from({length:n-1},(_,i)=>g(S(n-1-i),.5,bow(S(n-1-i))))]);for(let i=0;i<n;i++){const [A,B]=[S(i),S(i+1)];k.using({ink:LEAD,kind:PLAIN},()=>k.quad(g(A,.5,bow(A)),g(B,.5,bow(B)),g(B,-4.6,bow(B)),g(A,-4.6,bow(A))));loose(TRIM,PLAIN,()=>k.beam(g(A,.6,bow(A)),g(B,.6,bow(B)),.3,.28))}})
    loose(TRIM,PLAIN,()=>{block(W,p-.1,q+.1,20.75,21,.2);for(const u of [p+.2,q-.2]){const [x,z]=f.at(u,.3);k.box(frame(x,z,0),.5,.5,20.9,22.3);k.cone(x,z,.1,.07,22.3,23.6,5);k.beam(at(f.at(u-.45,.3),23.1),at(f.at(u+.45,.3),23.1),.16)}});hatch(W,c,18.9,.6,.6,{rim:.16});loose('#2b2723',DARK,()=>block(W,c-.2,c+.2,21.4,21.8,.04))
    const t=f.at(c,-2);loose('#474c52',PLAIN,()=>{o.bell(...t,[[2,21.4],[1.7,22.5],[1.15,23.1]],{n:12});for(let i=0;i<6;i++){const x=t[0]+Math.sin(i*1.047)*1,z=t[1]-Math.cos(i*1.047)*1;k.cone(x,z,.13,.13,23,25.6,5)}k.cone(...t,1.3,1.3,22.95,23.2,12);k.cone(...t,1.35,1.3,25.5,25.8,12);o.bell(...t,[[1.3,25.8],[1.15,26.6],[.6,27.2],[.06,27.5]],{n:12})});m.finial(t[0],27.4,t[1],2.4)
  })
  k.using({...story(['Bridge','Brücke'],['A stone bridge leads from the town over the moat to the gate.','Eine Steinbrücke führt von der Stadt über den Graben zum Tor.']),ink:'#c0b7a2'},()=>{
    const a=[-92,-25.4],b=[-50.8,-19],n=face(b,a),s=face(a,b),L=s.long,h=2.9,arch_=f=>[7,15.4,23.8,32].map(u=>{const v=f===s?u+1.6:L-u-1.6;return [f.at(v,h),-5.6,'segment',5.8,4.4,h-.05,'dark']})
    k.solid([s.at(0,h),s.at(L,h),s.at(L,-h),s.at(0,-h)],-7.4,.92,{openings:[...arch_(s),...arch_(n)],top:['#c9c0ac',PAVING]});for(const f of [s,n]){k.solid([f.at(0,h),f.at(f===s?L-4:L,h),f.at(f===s?L-4:L,h-.35),f.at(0,h-.35)].map(q=>q),.9,1.35);loose('#4e5355',IRON,()=>{for(let i=0;i<16;i++){const [x,z]=f.at(3+i*2.2,h-.18);k.cone(x,z,.07,.05,1.3,2.2,5)}k.beam(at(f.at(3,h-.18),2.1),at(f.at(36,h-.18),2.1),.05)});loose(PALE,PLAIN,()=>{for(const q of arch_(f)){const u=(q[0][0]-f.at(0,h)[0])*f.d[0]+(q[0][1]-f.at(0,h)[1])*f.d[1];m.arch(f.part(0,L,h),u,-4.2,-4.2,2.9,.35,.05,10,14,166)}})}
  })
  void crown;void slit;void bands;void cone;void fine;void frame
}

/** The Great Lodge of Francis II and Anne of Brittany. */
function lodge(k,m,o,{hatch},{brick,fine,crow,slope,tracery}){
  const {P,F,box,bear}=LODGE,{loose,block}=m,U=27.5,V=10.9,E=20.7,T=31.2
  k.using({...story(['Great Lodge','Großes Logis'],['The house of the dukes, of white tufa, begun under Francis II by the architect Mathurin Rodier. His daughter Anne had the tall dormers added. The rough stones at its corner were left for a wing that never followed.','Das Wohnhaus der Herzöge aus weißem Tuffstein, unter Franz II. vom Baumeister Mathurin Rodier begonnen. Seine Tochter Anne ließ die hohen Lukarnen hinzufügen. Die rauen Steine an der Ecke warteten auf einen Flügel, der nie kam.']),ink:TUFA},()=>{
    const f=F(U,0,0,0),cols=[[4.4,2,1.7],[8.6,1,.95],[12.7,2,1.7],[16.6,1,.95],[21.6,2,1.7]],O=[]
    for(const [u,n,w] of cols){const mid=u===12.7,[N,b]=mid?[1,.95]:[n,w];O.push(...fine(f,u,8.7,b,2.7,{n:N}),...fine(f,u,13.9,b,2.5,{n:N}),...o.cross(f,u,18.5,w,1.5,{n,cross:[],panes:2,rim:.14,ink:TRIM}))}
    for(const [u,y,w,h] of [[3.6,3.6,.7,1.1],[6.4,4.4,.6,1],[11.6,4,1.1,1.7],[15.6,4.4,.6,1],[18.6,4,.6,1],[4.6,2.6,.5,.5],[20.6,1.6,.9,.6]])O.push([f.at(u),y,'rect',w,h,.4,'pane'])
    for(const [u,k_] of [[3.4,'dark'],[11.6,'door'],[16.8,'dark']])O.push([f.at(u),.2,'segment',1.3,2.2,.5,k_])
    k.solid(box(0,0,U,V),-1,E,{openings:O});loose('#b9a98c',RUBBLE,()=>{for(const [a,b] of [[0,2.6],[4.2,10.8],[12.4,16],[17.6,U]])block(f,a,b,-.6,1.9,.05)})
    // Stones left in the corner for a further wing
    loose('#8d8069',RUBBLE,()=>{for(let i=0;i<34;i++)block(f,1.25-(i%3)*.12,2.1+(i*7%5)*.13,3+i*.47,3.36+i*.47,.16+(i*5%4)*.07)})
    o.lines(f,[[E-.5,.5,.34]],{ink:TRIM});tracery(f,0,U-1,E+.05,{h:.95});loose('#6d7682',PLAIN,()=>{for(const u of [.4,20]){const q=y=>at(f.at(u,.18),y);k.beam(q(0),q(E),.16)}})
    // Tall dormers, the broad ones with two lights
    for(const [u,n,w] of cols){const [x,z]=f.at(u,-.35),b=bear(0),W=n>1?3:2;o.lucarne(x,z,b,E-.2,{w:W,wide:w,h:4.1,rows:[[.9,2.6]],deep:3.4,crest:n>1?4:3.4,n});for(const s of [-1,1]){const q=f.at(u+s*(W/2+.3),-.2);o.pinnacle(q[0],E,q[1],n>1?6.6:5.8,.26,TRIM)}
      loose(TRIM,PLAIN,()=>{const q=(a,y)=>at(f.at(u+a,-.3),y),h=E+4.2,t=h+(n>1?4:3.4)*.9;for(const s of [-1,1]){k.beam(q(s*W*.56,h-1.2),q(s*W*.3,h+1.1),.16);k.beam(q(s*W*.42,h+.2),q(0,t),.2)}for(let i=1;i<4;i++)for(const s of [-1,1]){const c=q(s*W*.42*(1-i/4),h+.2+(t-h-.2)*i/4);k.cone(c[0],c[2],.16,.03,c[1],c[1]+.42,5)}})}
    // Roof between the stepped gable in the south and the crowned tower
    const c=V/2,e=(u,v,y)=>at(P(u,v),y);slope(e(U-.4,-.1,E+.2),e(-6,-.1,E+.2),e(-6,c,T),e(U-.4,c,T));slope(e(U-.4,V+.3,E-.4),e(-6,V+.3,E-.4),e(-6,c,T),e(U-.4,c,T));loose(LEAD,PLAIN,()=>k.beam(e(U-.4,c,T+.05),e(-6,c,T+.05),.28,.22));k.lid(box(-6,.2,U-.4,V),E-.05,[],true)
    const s=F(U,V,U,0);m.gable(s,E-.02,T+.3,{thick:.7,cope:null});crow(s,E,T+.3,{n:16});for(const [u,y,w,h] of [[5.4,17.4,.8,1.1],[3,22.4,.7,.9],[7.4,22.4,.7,.9],[5.2,26.4,.6,.8]])hatch(s,u,y,w,h,{rim:.16});loose(DIM,RUBBLE,()=>{for(let i=0;i<22;i++)block(s,-.05,.9+(i*7%5)*.24,6.6+i*.52,7+i*.52,.07)})
    // Side to the moat: a white storey on the wall, with dormers
    const w=F(0,V,U,V),Q=[];for(const u of [3.4,8.4,13.4,18.4,23.4])Q.push(u);loose('#363e45',PLAIN,()=>{for(const u of Q)block(w,u-.6,u+.6,16.6,18.6,.03)});loose(TRIM,PLAIN,()=>{for(const u of Q){for(const a of [-.75,0,.75])block(w,u+a-.09,u+a+.09,16.6,18.6,.07);block(w,u-.84,u+.84,18.6,18.85,.1);block(w,u-.84,u+.84,16.4,16.6,.1);block(w,u-.75,u+.75,17.7,17.83,.06)}});o.lines(w,[[E-.6,.45,.24]],{ink:TRIM})
    for(const u of Q){const [x,z]=w.at(u,-.3);o.lucarne(x,z,bear(180),E-1,{w:2.1,wide:1.2,h:3.2,rows:[[.7,1.9]],deep:2.8,crest:3,n:2})}
    brick(...P(U-1.6,c),75,T-2,T+3.4,2,1.1);for(const u of [16.4,12.6])brick(...P(u,c-.3),75,T-1.6,T+3,1.9,1);brick(...P(3.6,c+1),75,T-2,T+2.4,1.8,1)
  })
  k.using(story(['Well','Brunnen'],['The well of the castle. Its wrought iron rises like a crown over the stone rim.','Der Brunnen des Schlosses. Sein Schmiedeeisen erhebt sich wie eine Krone über dem Steinrand.']),()=>{
    const c=[-31,16.8+1];k.using({ink:'#b9ae98',kind:ASHLAR},()=>{k.solid(round(...c,3.1,7),-.6,.75);k.solid(round(...c,1.75,7),.7,1.75,{holes:[round(...c,1.25,14)]})});loose('#23211f',DARK,()=>k.lid(round(...c,1.3,14),.95))
    loose('#33363a',IRON,()=>{const q=(i,r,y)=>[c[0]+Math.sin(i/7*6.2832)*r,y,c[1]-Math.cos(i/7*6.2832)*r];for(let i=0;i<7;i++){k.beam(q(i,1.5,1.7),q(i,1.5,3.5),.09);k.beam(q(i,1.5,3.5),q(i+1,1.5,3.5),.09,.16);k.beam(q(i,1.5,3.5),q(i,1.35,4.3),.09);k.beam(q(i,1.35,4.3),q(i,.6,5),.09);k.beam(q(i,.6,5),q(i,.16,6),.09);k.beam(q(i,1.5,3.6),q(i,1.95,4.1),.06);k.beam(q(i+.5,1.42,3.5),q(i+.5,1.42,3.95),.07);k.beam(q(i,.62,5),q(i+1,.62,5),.06)}k.cone(...c,.24,.12,5.9,6.5,8);k.cone(...c,.05,.3,6.4,6.9,8);k.cone(...c,.05,.02,6.8,7.6,5)})
  })
}

/** The Tower of the Golden Crown between both wings: stairs, and open loggias in the Italian manner. */
function crowned(k,m,o,{hatch},{fine,tracery}){
  const {loose,block}=m,A=[-34.5,19.4],B=[-41.4,12.6],top=30.4
  k.using({...story(['Tower of the Golden Crown','Turm der Goldenen Krone'],['The stairs of both wings lie in this tower. High up, two storeys of loggias in the Italian manner look over the court.','In diesem Turm liegen die Treppen beider Flügel. Hoch oben blicken zwei Geschosse mit Loggien nach italienischer Art über den Hof.']),ink:TUFA},()=>{
    const f=face([A[0]+2.2-1.2,A[1]-2.2-1.2],[B[0]+1.7+1,B[1]-1.7+1]),L=f.long,O=[],R=f.part(0,L,0)
    // Loggias
    for(const y of [21.6,25.6])for(const s of [-1,1])O.push([R.at(L/2+s*1.05),y,'round',1.6,2.5,1.5,'dark'])
    for(const [u,y] of [[L/2-1.1,3.6],[L/2-1.1,8],[L/2-1.1,12.6],[L/2-1.1,17],[L/2+1.3,5.6],[L/2+1.3,10.4],[L/2+1.3,14.8]])O.push([R.at(u),y,'rect',.7,1.3,.4,'pane'])
    const back=[[-46,17],[-43,24.5],[-38,25]];k.solid(pos([R.at(-1),R.at(L+1),[-45,12],...back]),-1,top,{openings:O})
    loose(TRIM,PLAIN,()=>{for(const y of [21.6,25.6]){for(const s of [-1,1])m.arch(R,L/2+s*1.05,y+1.6,y+1.7,.82,.2,.12,8);for(const a of [-2.05,0,2.05]){const q=R.at(L/2+a,.1);k.column(...q,.15,y-.2,y+1.75,{n:8})}block(R,L/2-2.3,L/2+2.3,y-.5,y-.2,.22);block(R,L/2-2.2,L/2+2.2,y+.75,y+.9,.1);for(let i=0;i<9;i++)block(R,L/2-2+i*.5-.05,L/2-2+i*.5+.05,y-.2,y+.75,.06);block(R,L/2-2.3,L/2+2.3,y+3.05,y+3.3,.18)}for(const [u,y] of [[L/2-1.1,3.6],[L/2-1.1,8],[L/2-1.1,12.6],[L/2-1.1,17],[L/2+1.3,5.6],[L/2+1.3,10.4],[L/2+1.3,14.8]]){block(R,u-.5,u+.5,y+1.3,y+1.5,.1);block(R,u-.5,u+.5,y-.18,y,.12);for(const s of [-1,1])k.beam(at(R.at(u+s*.5,.1),y+1.5),at(R.at(u,.1),y+2.1),.1)}})
    for(const [c,r,n] of [[A,3.5,8],[B,2.5,8]]){
      const ring=arc(...c,r,22.5,382.5,n).reverse(),open=[];k.solid(ring,-1,top);const faces=ring.map((p,i)=>face(p,ring[(i+1)%n])).filter(q=>q.n[0]>-.2&&q.n[0]-q.n[1]>.1)
      faces.forEach(q=>{const c=q.long/2,b=(Math.atan2(q.n[0],-q.n[1])*57.2958+360)%360
        // The side towards the wing is plain, the next one has a row of small windows and a wide one on top.
        if(r>3&&b>70)void 0;else if(r>3&&b>25){for(const y of [4.6,9.6,14.6,19.8]){hatch(q,c,y,.75,1.4,{ink:'#3a4147',rim:.16});loose(TRIM,PLAIN,()=>{for(const s of [-1,1])k.beam(at(q.at(c+s*.62,.1),y+1.6),at(q.at(c,.1),y+2.3),.12);const p=q.at(c,.1);k.cone(...p,.14,.02,y+2.2,y+2.9,5)})}hatch(q,c,25.4,1.5,2.1,{ink:'#3a4147',rim:.2});loose(TRIM,PLAIN,()=>{block(q,c-.07,c+.07,25.4,27.5,.08);block(q,c-.75,c+.75,26.5,26.64,.08);for(const s of [-1,1]){const p=q.at(c+s*.5,.12);k.cone(...p,.2,.03,27.7,28.8,5)}})}
        else for(let j=0;j<5;j++)hatch(q,c,4+j*4.8,.5,1,{ink:'#3a4147',rim:.12});loose(TRIM,PLAIN,()=>{for(const y of [6.8,12.4,18.6,24.6])block(q,0,q.long,y,y+.18,.12);for(const u of [.08,q.long-.08])block(q,u-.1,u+.1,18.8,top,.12)})});void open
      const big=grow(ring,.3);loose(TRIM,PLAIN,()=>{k.solid(big,top-.5,top+.1)});for(const q of big.map((p,i)=>face(p,big[(i+1)%n]))){tracery(q,0,q.long,top+.1,{h:1.1});const [x,z]=q.at(0,-.1);o.pinnacle(x,top+.1,z,2.4,.17,TRIM)}
    }
    const e=face(R.at(0,.3),R.at(L,.3));loose(TRIM,PLAIN,()=>block(R,0,L,top-.5,top+.1,.3));tracery(e,0,L,top+.1,{h:1.1})
    // Spires, with the gilded crown that gave the tower its name.
    k.using({ink:SLATES,kind:SLATE},()=>{k.cone(...A,2.5,2.2,top,top+1.4,8);k.cone(...A,2.3,.1,top+1.4,top+13.4,8,{under:false});k.cone(...B,2,1.9,top,top+.8,8);k.cone(...B,1.95,.08,top+.8,top+8.4,8,{under:false})})
    loose('#c9a03c',PLAIN,()=>{const [x,z]=A;for(let i=0;i<4;i++){const y=top+8.4+i*1.3,r=1-.22*i;for(let j=0;j<6;j++){const a=j/6*6.2832;k.cone(x+Math.sin(a)*r,z-Math.cos(a)*r,.12,.02,y,y+.6,4)}}k.cone(x,z,.35,.6,top+13,top+13.8,8);k.cone(x,z,.1,.04,top+13.7,top+16,6)});m.finial(B[0],top+8.3,B[1],2);loose(TRIM,PLAIN,()=>{const [x,z]=[A[0]+1.5,A[1]-1.5];k.box(frame(x,z,45),1.7,1.5,top,top+4);k.box(frame(x,z,45),2,1.8,top+3.8,top+4.2);for(const s of [-.55,0,.55])k.box(frame(x+s*.7,z+s*.7,45),1.8,.16,top+.5,top+3.6)})
  })
}

/** The Great Government, rebuilt after a fire under Louis XIV, with stairs in two flights. */
function government(k,m,o,{hatch},{brick,fine,crow,slope,house,casement}){
  const {P,F,box,bear}=GOV,{loose,block}=m,U=36,V=-9,E=16.8,T=25.2
  k.using({...story(['Great Government','Großes Gouvernement'],['The older wing, rebuilt in part after a fire in the time of Louis XIV and then the seat of the governor. Its stairs in two flights lead to the porch.','Der ältere Flügel, nach einem Brand in der Zeit Ludwigs XIV. teilweise neu gebaut, dann Sitz des Gouverneurs. Eine Treppe in zwei Läufen führt zum Vorbau.']),ink:TUFA},()=>{
    const f=F(0,0,U,0),O=[],med=[[2,1,.9],[7,2,1.6],[12.6,2,1.6]],new_=[16.8,29.6,34]
    for(const [u,n,w] of med)O.push(...fine(f,u,6.2,w,2.7,{n}),...fine(f,u,11.6,w,2.4,{n}))
    for(const u of new_)O.push(...casement(f,u,6.2,1.5,2.9),...casement(f,u,11.8,1.4,2.3));O.push(...casement(f,23,6.3,1.8,3.1,{kind:'round'}),...casement(f,23,11.8,1.5,2.5))
    for(const [u,y,w,h] of [[4,2.6,.6,.8],[8.4,2.6,.6,.8],[10.6,2.8,.6,.8],[31.6,2.6,.6,.8]])O.push([f.at(u),y,'rect',w,h,.4,'pane']);for(const [u,b] of [[5.6,'dark'],[33,'door'],[35,'door']])O.push([f.at(u),.2,'segment',1.1,2.1,.4,b])
    k.solid(box(0,-15,U,0),-1,E,{openings:O});loose('#b9a98c',RUBBLE,()=>{block(f,0,5,-.6,1.4,.05);block(f,6.2,15,-.6,1.4,.05)});o.lines(f,[[E-.45,.45,.34]],{ink:TRIM});loose('#8d8069',RUBBLE,()=>{for(let i=0;i<26;i++)block(f,U-.7-(i*7%5)*.12,U+.02,4+i*.48,4.36+i*.48,.12)})
    // Middle part with a curved gable and the arms of France
    k.using({ink:'#ece6d6'},()=>{const q=(u,s,y)=>at(f.at(u,s),y);k.solid([f.at(20.4,.35),f.at(25.6,.35),f.at(25.6,-.6),f.at(20.4,-.6)],10.4,17,{openings:casement(f.part(0,U,.35),23,11.8,1.5,2.5)});const n=10;for(let i=0;i<n;i++){const a=-1+2*i/n,b=-1+2*(i+1)/n,h=t=>17+2.1*Math.sqrt(Math.max(0,1-t*t*.94));k.quad(q(23+a*2.6,.35,16.95),q(23+b*2.6,.35,16.95),q(23+b*2.6,.35,h(b)),q(23+a*2.6,.35,h(a)));k.quad(q(23+a*2.6,.35,h(a)),q(23+b*2.6,.35,h(b)),q(23+b*2.6,-2.6,h(b)),q(23+a*2.6,-2.6,h(a)));loose(TRIM,PLAIN,()=>k.beam(q(23+a*2.7,.42,h(a)),q(23+b*2.7,.42,h(b)),.3,.34))}});loose('#d5ccb8',PLAIN,()=>{const c=f.at(23,.45);k.cone(...c,.3,1,14.9,15.7,12);k.cone(...c,1,.85,15.7,17.2,12);k.cone(...c,.85,.2,17.2,18,12);for(const s of [-1,1])k.beam(at(f.at(23+s*1.9,.45),16.8),at(f.at(23+s*.9,.5),15.4),.35)})
    for(const u of [20.7,25.3])loose(TRIM,PLAIN,()=>block(f,u-.25,u+.25,5.6,17,.45))
    // The stairs: an arch in the middle, a flight to each side
    const y=5.9;k.using({ink:'#e8e1d0'},()=>{k.solid([f.at(20.4,3.4),f.at(25.6,3.4),f.at(25.6,-.1),f.at(20.4,-.1)],-.8,y,{openings:[[f.at(23,3.4),.2,'round',1.9,3.3,1.6,'dark']],top:['#cfc7b3',PAVING]});for(const s of [-1,1]){const a=s<0?20.4:25.6,n=20;for(let i=0;i<n;i++){const t=i/n,u0=a+s*8.2*t,u1=a+s*8.2*(i+1)/n,c=3.4*0+2.6+1.2*t*t,h=y-(y-.3)*(i+1)/n;k.solid([f.at(Math.min(u0,u1),c+.9),f.at(Math.max(u0,u1),c+.9),f.at(Math.max(u0,u1),c-.95),f.at(Math.min(u0,u1),c-.95)],-.8,Math.max(.15,h));}const at_=t=>[a+s*8.2*t,2.6+1.2*t*t,y-(y-.3)*t+1.05],R=(t,e,h)=>{const [u,c,H]=at_(t);return at(f.at(u,c+e),h??H)},add=(...c)=>{k.polygon(s>0?[...c]:[...c].reverse());k.polygon(s>0?[...c].reverse():[...c])};for(let i=0;i<10;i++){const p=i/10,t=(i+1)/10;add(R(p,1.15,-.8),R(t,1.15,-.8),R(t,1.15),R(p,1.15));add(R(p,1.15),R(t,1.15),R(t,.85),R(p,.85));add(R(p,.85,-.8),R(t,.85,-.8),R(t,.85),R(p,.85))}const q=f.at(a+s*8.4,4.7);k.box(f.frame(a+s*8.4,4.7),.5,.5,-.6,1.7);void q}})
    m.balustrade(f,20.5,25.5,y,{h:.95,out:3.3,ink:TRIM});for(const u of [21,25]){const q=f.at(u,2.6);loose(TRIM,PLAIN,()=>k.column(...q,.17,y,9.6,{n:10}))}loose(TRIM,PLAIN,()=>{block(f,20.6,25.4,9.6,10,3.1)});k.using({ink:SLATES,kind:SLATE},()=>{const q=(u,s,h)=>at(f.at(u,s),h),e=[[20.2,3.5,9.95],[25.8,3.5,9.95],[24.6,2.1,10.7],[21.4,2.1,10.7]];o.up(...e.map(c=>q(...c)));o.up(q(21.4,2.1,10.7),q(24.6,2.1,10.7),q(23.7,.1,12),q(22.3,.1,12));for(const s of [-1,1]){o.up(q(23+s*2.8,3.5,9.95),q(23+s*2.8,.1,9.95),q(23+s*1.6,.1,10.9),q(23+s*1.6,2.1,10.7));o.up(q(23+s*1.6,2.1,10.7),q(23+s*1.6,.1,10.9),q(23+s*.7,.1,12))}})
    // Roof with dormers
    const e=(u,v,h)=>at(P(u,v),h);slope(e(-2,.35,E-.2),e(U-.3,.35,E-.2),e(U-.3,V,T),e(-2,V,T));slope(e(-2,-15.2,E+2),e(U-.3,-15.2,E+2),e(U-.3,V,T),e(-2,V,T));loose(LEAD,PLAIN,()=>k.beam(e(-2,V,T+.05),e(U-.3,V,T+.05),.28,.22))
    k.using({ink:'#a69c88',kind:RUBBLE},()=>{const q=(v,h)=>e(U-.02,v,h);k.polygon([q(0,E-.1),q(-15,E-.1),q(-15,E+1.9),q(V,T),q(0,E+.02)].reverse());k.polygon([q(0,E-.1),q(-15,E-.1),q(-15,E+1.9),q(V,T),q(0,E+.02)].map(c=>c))})
    for(const [u,n,w] of med){const [x,z]=f.at(u,-.4),W=n>1?2.7:1.8;o.lucarne(x,z,bear(180),E-.2,{w:W,wide:w,h:3.2,rows:[[.6,2]],deep:4,crest:3.2,n});for(const s of [-1,1]){const q=f.at(u+s*(W/2+.2),-.3);o.pinnacle(q[0],E,q[1],4.6,.2,TRIM)}}
    for(const u of new_){const c=f.part(u-1.15,u+1.15,-.3);k.solid([c.at(0),c.at(2.3),c.at(2.3,-3.2),c.at(0,-3.2)],E-.3,E+2.3,{openings:casement(c,1.15,E+.2,1.1,1.8)});const q=(a,s,h)=>at(c.at(a,s),h);slope(q(-.15,.2,E+2.25),q(1.15,.2,E+2.95),q(1.15,-3.4,E+2.95),q(-.15,-3.4,E+2.25));slope(q(2.45,.2,E+2.25),q(1.15,.2,E+2.95),q(1.15,-3.4,E+2.95),q(2.45,-3.4,E+2.25));loose(TRIM,PLAIN,()=>{k.polygon([q(-.1,.05,E+2.2),q(2.4,.05,E+2.2),q(1.15,.05,E+2.95)]);block(c,-.1,2.4,E+2.15,E+2.35,.14)})}
    for(const [u,h] of [[6,3],[13,3],[20,2.6],[33.4,3.4]])brick(...P(u,V+.2),108,T-2,T+h,1.8,.9);const l=P(24,V);o.bell(...l,[[.9,T-.4],[.95,T+.8],[.55,T+1.7],[.05,T+2.3]],{n:12});m.finial(l[0],T+2.2,l[1],2.2)
  })
  // The older rooms behind it, above the wall between the gate and the Jacobins Tower
  k.using(story(['Older lodgings on the wall','Ältere Wohnbauten auf der Mauer'],['Between the wings and the wall to the town lie older rooms under their own roofs.','Zwischen den Flügeln und der Mauer zur Stadt liegen ältere Räume unter eigenen Dächern.']),()=>{
    const g=turned(0,0,90),e=(x,z,y)=>[x,y,z];k.using({ink:TUFA},()=>k.solid(pos([[-55.6,-2],[-55.6,8],[-52,15],[-40,15],[-40,-2]]),8,17.4));slope(e(-56,-3,17.3),e(-56,15,17.3),e(-48,15,24.8),e(-48,-3,24.8));slope(e(-41,-3,18.6),e(-41,15,18.6),e(-48,15,24.8),e(-48,-3,24.8));loose(LEAD,PLAIN,()=>k.beam(e(-48,-3,24.9),e(-48,15,24.9),.26,.2))
    const f=house(g,-52.8,14.6,-40,25.4,6,19.2,26.8,{gables:[1,0]})[0];crow(f,19.2,26.8,{n:9});hatch(f,5.4,16,1.3,1.9);hatch(f,5.4,21.2,.8,1.1);hatch(f,2.4,15.6,.8,1.2);const q=g.F(-52.8,25.4,-40,25.4);hatch(q,3,15.6,1,1.6);brick(-48.5,6,20,22,27.6,1.8,.8);brick(-49.6,17,20,22,29,1.6,.8);brick(-46,25,90,18,29,1.7,.9)
  })
}

/** The lodge of Francis I on the southern wall, beside the River Tower. */
function river(k,m,o,{hatch},{brick,slope,crow}){
  const {P,F,box,bear}=RIVER,{loose,block}=m,E=9.6,T=16
  k.using(story(['Small Government','Kleines Gouvernement'],['The King’s Lodge, built under Francis I beside the River Tower, with two dormers of the Renaissance and tall chimneys of brick.','Das Logis des Königs, unter Franz I. neben dem Flussturm erbaut, mit zwei Lukarnen der Renaissance und hohen Kaminen aus Backstein.']),()=>{
    const s=F(0,.05,32.6,.05),n=F(21,-8.4,0,-8.4),c=-4.2,O=[];for(const [u,y,w,h,g] of [[3.4,3.4,1.5,2.7,1],[8.6,3.6,1.5,2.7,1],[15.8,3.6,2,2.8,1],[19.8,4,1.1,1.5,0],[23.4,.8,1.2,1.7,1],[23.4,4.4,1.2,1.7,1],[28,4.6,.9,1.2,0]]){O.push([s.at(u),y,'rect',w,h,.4,'pane']);loose(PALE,PLAIN,()=>{block(s,u-w/2-.25,u+w/2+.25,y+h,y+h+.28,.08);block(s,u-w/2-.25,u+w/2+.25,y-.24,y,.1);for(const a of [-1,1])block(s,Math.min(u+a*w/2,u+a*(w/2+.22)),Math.max(u+a*w/2,u+a*(w/2+.22)),y,y+h,.05);if(!g){block(s,u-.06,u+.06,y,y+h,-.1,-.3)}});if(g)loose('#6d4238',IRON,()=>{for(let i=0;i<=5;i++)block(s,u-w/2+w*i/5-.04,u-w/2+w*i/5+.04,y,y+h,.14,.08);for(let i=0;i<=5;i++)block(s,u-w/2,u+w/2,y+h*i/5-.035,y+h*i/5+.035,.15,.09)})}
    k.solid(box(-.4,-8.4,21,.05),-7.4,E,{openings:O.slice(0,4)});k.solid(box(21,-9.6,32.6,.05),-7.4,E,{openings:O.slice(4)});loose(PALE,PLAIN,()=>{block(s,-.4,32.6,7.6,7.9,.16);block(s,-.4,21,E-.3,E,.24)})
    for(const [u,y] of [[4,-.6],[11,.4],[18,-.6],[27,-.4]])hatch(s,u,y,.9,.5,{rim:.2})
    // Court side, white, with a tall gable wall in the west
    k.using({ink:'#eee9dc',kind:PLAIN},()=>{block(n,0,n.long,-1,E,.06);const g=F(-.4,-8.4,-.4,.05);m.gable(g,E-.02,T+.6,{thick:.7,cope:null});block(g,0,g.long,-1,E,.06);loose(TRIM,PLAIN,()=>{const q=(u,y)=>at(g.at(u,-.3),y);k.beam(q(-.1,E),q(g.long/2,T+.8),.9,.24);k.beam(q(g.long/2,T+.8),q(g.long+.1,E),.9,.24)});hatch(g,3,3.4,.8,1.1);hatch(n,5,3,1,1.6);hatch(n,12,.2,1.2,2.2,{ink:REDS});hatch(n,16,3,1,1.6)})
    const e=(u,v,y)=>at(P(u,v),y);slope(e(-.2,.35,E-.2),e(21,.35,E-.2),e(21,c,T),e(-.2,c,T));slope(e(-.2,-8.8,E-.2),e(21,-8.8,E-.2),e(21,c,T),e(-.2,c,T));loose(LEAD,PLAIN,()=>k.beam(e(0,c,T+.05),e(21,c,T+.05),.26,.2))
    for(const u of [8.6,15.8]){const [x,z]=s.at(u,-.1);o.lucarne(x,z,bear(180),E-.1,{w:2.9,wide:1.7,h:4,rows:[[.7,2.7]],deep:4.4,crest:3,n:2})}
    k.using({ink:TUFA},()=>k.solid(box(.6,-2.6,5.4,.05),E-.1,E+2.6));slope(e(.4,.3,E+2.5),e(5.6,.3,E+2.5),e(5.6,-3.4,E+4.2),e(.4,-3.4,E+4.2));for(const u of [2,4])hatch(F(.6,.06,5.4,.06),u-.6,E+1,.6,.8,{rim:.12})
    for(const v of [-5.4,-2.6])brick(...P(.9,v),153,T-3,T+5.2,1.9,1.7);brick(...P(12.2,-2.2),63,T-3,T+4.4,2.2,1.5)
    // The taller house beside the tower
    const h=[21,-10.6,32.6,-.4],H=box(...h),y=16.2,a=F(21,-.4,32.6,-.4),b=F(32.6,-10.6,21,-10.6),q=[];for(const u of [3,7.6])for(const v of [E+.8,E+3.7])q.push(...o.cross(a,u,v,1,1.7,{n:1,cross:[],panes:3,rim:.16,ink:PALE}));for(const u of [2.6,6,9.4])for(const v of [1.4,6,11])q.push(...o.cross(b,u,v,1,1.9,{n:1,cross:[],panes:3,rim:.16,ink:PALE}))
    k.using({ink:'#d9cdb6',kind:PLAIN},()=>k.solid(H,E-10.6,y,{openings:q}));o.lines(a,[[y-.3,.3,.24]],{ink:TRIM});o.hip([P(21,-10.6),P(32.6,-10.6),P(32.6,-.4),P(21,-.4)],P(25.6,-5.5),P(28,-5.5),y,21.4,{over:.4});for(const u of [3,7.6]){const [x,z]=a.at(u,-1.2);m.dormer(x,z,bear(180),y+.6,{w:1.1,h:1.1,ink:TUFA,kind:PLAIN})}brick(...P(21.6,-3),153,y,22.6,1.7,.9)
  })
  void crow
}

/** The Horseshoe Tower with its house. */
function horseshoe(k,m,o,{strips,knobs,slit,hatch,cone},{brick,crow,slope,fine}){
  const {P,F}=SHOE,{loose,block}=m
  k.using(story(['Horseshoe Tower','Hufeisenturm'],['A broad work for guns at the eastern end. The house on it has a gable of white stone and a slim stair turret.','Ein breites Geschützwerk am östlichen Ende. Das Haus darauf hat einen Giebel aus weißem Stein und ein schlankes Treppentürmchen.']),()=>{
    const R=[[68.4,-51.6],[80,-52.8],[92,-53.8],[96.4,-52.8],[99.6,-50.4],[101.8,-46.6],[102.6,-42],[102.4,-37.6],[100.6,-33.6],[97.4,-31],[93,-29.8],[82,-29.8],[70.6,-30.2]],in_=pos([...R,[69,-36],[69,-46]]);k.solid(grow(in_,-.5),-7.4,2,{out:.8});k.solid(in_,1.98,11.2,{top:['#aba68e',EARTH]});loose(PALE,PLAIN,()=>{void 0});knobs(R,9.7,{out:.45,high:1,every:.85,wide:.32});const l_=k.lengthOf(R,false);k.band(R,0,l_,-.9,.45,10.6,11.3,{closed:false});k.band(R,0,l_,-.4,.45,11.2,12.6,{closed:false});loose(WHITE,ASHLAR,()=>k.band(R,2,l_-8,.4,.5,11.3,12.62,{closed:false}));strips(R,-6,9.2,y=>.05+Math.max(0,.8*(2-y)/9.4))
    for(let i=0;i<R.length-1;i++){const f=face(R[i+1],R[i]);if(f.long<3.4)continue;for(let u=2;u<f.long-1;u+=5)hatch(f,u,4.4+(i%2)*.4,1.1,.7,{rim:.2})}
    // House with a round end
    const w=5.7,s=17,E=14.4,T=27,ring=[P(0,-w),...Array.from({length:10},(_,i)=>{const a=-Math.PI/2+Math.PI*i/9;return P(s+Math.cos(a)*4.4,Math.sin(a)*w)}),P(0,w)];const f=F(0,-w,0,w),N=F(s,-w,0,-w),S=F(0,w,s,w)
    k.using({ink:TUFA},()=>{k.solid(ring,-1,E,{openings:[[f.at(3.6),11.4,'rect',1.3,2.2,.4,'pane'],[f.at(8),11.4,'rect',1.3,2.2,.4,'pane'],[f.at(5.7),0,'round',2,3.4,.8,'dark'],[f.at(3),5,'rect',1.2,1.9,.4,'pane'],[f.at(8.4),5,'rect',1.2,1.9,.4,'pane'],...[3,8,13].flatMap(u=>[[N.at(u),12.2,'rect',.9,1.4,.3,'pane'],[S.at(u),12.2,'rect',.9,1.4,.3,'pane']])]});m.gable(f,E-.02,T+.2,{thick:.7,cope:null})});loose(TRIM,PLAIN,()=>{const c=f.long/2,q=(u,y)=>at(f.at(u,-.1),y);for(const s of [-1,1]){k.beam(q(c+s*(c+.1),E),q(c,T+.4),.75,.26);for(let i=1;i<9;i++){const p=q(c+s*(c+.25)*(1-i/9.3),E+(T-E)*i/9.3+.1);k.cone(p[0],p[2],.12,.26,p[1],p[1]+.45,5)}}k.beam(q(c,T),q(c,T+2),.2);k.beam(q(c-.6,T+1.4),q(c+.6,T+1.4),.2);for(const s of [-1,1])for(const t of [-1,1])k.beam(q(c+s*2.1+t*.55,20.8),q(c+s*2.1,21.8),.13)});fine(f,5.7,16.2,1.4,2.4);loose('#363e45',PLAIN,()=>block(f,5,6.4,16.2,18.6,.02));hatch(f,3.6,19.6,.7,1.1,{rim:.16});hatch(f,7.8,19.6,.7,1.1,{rim:.16});o.lines(f,[[E-.2,.3,.2]],{ink:TRIM})
    const e=ring.map(([x,z],i)=>{const g=grow(ring,.35)[i];return at(g,E-.6)}),A=at(P(.3,0),T),B=at(P(s-.4,0),T);k.using({ink:SLATES,kind:SLATE},()=>{o.up(e[0],e[1],B,A);for(let i=1;i<10;i++)o.up(e[i],e[i+1],B);o.up(e[10],e[11],A,B)});loose(LEAD,PLAIN,()=>k.beam(A,B,.28,.22));m.finial(B[0],T,B[2],1.6)
    const t=P(-.2,w+1);k.using({ink:TUFA},()=>k.solid(round(...t,2.1,8),-1,19.4));for(const y of [4,8.6,13,17])hatch(side(...t,1.95,247.5,1.2),.6,y,.5,1,{rim:.14});loose(TRIM,PLAIN,()=>k.solid(round(...t,2.3,8),19,19.5));cone(...t,2.1,19.5,28.6,{n:8,flare:.1});const q=[98.6,-48.2];k.solid(round(...q,1.6,8),11,14);cone(...q,1.65,14,17.2,{n:8,flare:.1});brick(...P(5,-3.4),90,17,25.6,1.4,.8);brick(...P(13,-3.6),90,17,25,1.4,.8)
  })
  void slit;void slope;void crow
}

/** What is left of the first keep, with the porter's house built against it. */
function keep(k,m,o,{hatch,knobs},{brick}){
  const {loose}=m,c=[9.4,-46.6],r=7.4
  k.using(story(['Old Keep','Alter Donjon'],['The many-sided tower is the oldest part of the castle that still stands. The white house against it was the home of the porter.','Der vieleckige Turm ist der älteste erhaltene Teil des Schlosses. Das weiße Haus davor war die Wohnung des Pförtners.']),()=>{
    const R=arc(...c,r,12,372,8).reverse(),f=R.map((p,i)=>face(p,R[(i+1)%8]));k.using({ink:'#a08d73'},()=>k.solid(R,-1,12.4));loose(DIM,PLAIN,()=>knobs([...R].reverse(),11.5,{closed:true,out:.35,high:.7,every:1,wide:.3}));k.using({ink:'#8f7f69',kind:RUBBLE},()=>k.solid(grow(R,.35),12.1,16.4));for(const q of f){hatch(q,q.long/2,14,.7,1.6,{rim:.1});if(q.n[0]>.3&&q.n[1]>-.6){hatch(q,q.long/2,9.4,1.6,1.9);hatch(q,q.long/2,5.2,1,1.7)}}
    k.using({ink:SLATES,kind:SLATE},()=>k.cone(...c,r+.9,.06,16.1,23,8));m.finial(c[0],22.8,c[1],2);void o
  })
  k.using({...story(['Porter’s house','Pförtnerhaus'],['White stone, casements of the 18th century and a round stair turret under a tall spire.','Weißer Stein, Fenster des 18. Jahrhunderts und ein Treppentürmchen unter hohem Helm.']),ink:TUFA},()=>{
    const g=turned(8.6,-36,172),{P,F,box}=g,A=box(-5,-5.4,4.6,5.6),s=F(4.6,5.6,4.6,-5.4),e=F(4.6,-5.4,-5,-5.4),w=F(-5,5.6,4.6,5.6),O=[]
    for(const y of [1,4.6,8.6,12]){for(const u of [2.8,7.8])O.push(...o.cross(s,u,y,1.3,y<4?2.1:2.3,{n:1,cross:[],panes:4,rim:.14,ink:TRIM}));for(const u of [2.6,6.6])O.push(...o.cross(e,u,y,1.1,1.9,{n:1,cross:[],panes:4,rim:.14,ink:TRIM}));O.push(...o.cross(w,5,y,1.1,1.9,{n:1,cross:[],panes:4,rim:.14,ink:TRIM}))}
    k.solid(A,-1,15.2,{openings:O});o.lines(s,[[14.8,.35,.28],[7.6,.2,.1]],{ink:TRIM});o.hip([P(-5,-5.4),P(-5,5.6),P(4.6,5.6),P(4.6,-5.4)],P(-.4,-.6),P(-.4,1),15.2,20.8,{over:.4});for(const [q,u] of [[s,5.4],[w,5]]){const [x,z]=q.at(u,-.9);m.dormer(x,z,q===s?172:262,15.7,{w:1.3,h:1.4,ink:TUFA,kind:PLAIN})}brick(...P(-1.6,-4.4),172,14,22.4,2,1.1);brick(...P(-3.4,2.6),82,14,22,1.8,.9)
    const t=P(-3.6,6.4);k.solid(round(...t,2,18),-1,17);for(const y of [3,7,11,14.4])hatch(side(...t,2,230,1.3),.65,y,.6,1.1,{rim:.14});loose(TRIM,PLAIN,()=>k.band(round(...t,2,18).reverse(),0,99,-.05,.22,16.7,17.05));k.using({ink:SLATES,kind:SLATE},()=>k.cone(...t,2.3,.05,17,27.6,16));m.finial(t[0],27.4,t[1],1.4)
  })
}

/** The Harness building of the 18th century, today for exhibitions. */
function harness(k,m,o,{hatch},{casement}){
  const {P,F,box,bear}=HARN,{loose,block}=m,U=46.4,V=18.4,E=16.6
  k.using({...story(['Harness building','Harnachement'],['A long store house of the 18th century, from the time when the castle was a barracks and an arsenal. Today it holds exhibitions.','Ein langes Lagerhaus des 18. Jahrhunderts, aus der Zeit, als das Schloss Kaserne und Zeughaus war. Heute zeigt es Ausstellungen.']),ink:'#c0a988',kind:RUBBLE},()=>{
    const w=F(0,V,U,V),e=F(U,0,0,0),s=F(U,V,U,0),n=F(0,0,0,V),O=[],pane=(f,u,y,h)=>{O.push([f.at(u),y,'segment',1.35,h,.25,'pane']);loose(TRIM,PLAIN,()=>{for(const a of [-1,1])block(f,Math.min(u+a*.68,u+a*1),Math.max(u+a*.68,u+a*1),y,y+h,.05);block(f,u-1,u+1,y+h-.1,y+h+.3,.06);block(f,u-1,u+1,y-.22,y,.09);block(f,u-.04,u+.04,y,y+h-.1,-.12,-.2);for(let i=1;i<4;i++)block(f,u-.67,u+.67,y+h*i/4-.025,y+h*i/4+.025,-.12,-.2)})}
    for(let i=0;i<14;i++){const u=2.1+i*3.25;for(const [y,h] of [[1.2,2.5],[6,2.7],[11.4,2.6]]){if(i===6&&y<2)O.push([w.at(u),0,'segment',2.2,3.6,.6,'door']);else pane(w,u,y,h);pane(e,u,y,h)}}
    for(const u of [3,6.2,12.2,15.4])for(const [y,h] of [[1.2,2.5],[6,2.7],[11.4,2.6]])pane(n,u,y,h)
    k.solid(box(0,0,U,V),-1,E,{openings:O});loose(TRIM,PLAIN,()=>{for(const f of [w,e,s,n]){block(f,0,f.long,E-.4,E,.32);block(f,0,f.long,5.2,5.45,.08);block(f,0,f.long,10.5,10.75,.08)}});for(const f of [w,e,s,n])for(const u of [0,f.long])m.quoins(f,u,0,E-.4,{ink:TRIM,w:.9,h:.5})
    // White shutters one above the other in the southern end
    loose('#eeebe2',PLAIN,()=>{for(const y of [.8,5.8,10.8,15.6])block(s,V/2-1.3,V/2+1.3,y,y+3.1,.09)});k.using({ink:'#eeebe2',kind:PLAIN},()=>k.solid([s.at(V/2-1.5,.05),s.at(V/2+1.5,.05),s.at(V/2+1.5,-3),s.at(V/2-1.5,-3)],E-.2,E+2.7))
    o.hip([P(0,V),P(U,V),P(U,0),P(0,0)],P(8.4,V/2),P(U-8.4,V/2),E,25.3,{over:.55})
    for(let i=0;i<9;i++){const u=4+i*4.8;for(const v of [V-1.7,1.7]){const [x,z]=P(u,v);m.dormer(x,z,v>5?bear(180):bear(0),E+1.4,{w:1.1,h:1,deep:1.9,ink:'#8d949b',kind:PLAIN})}}
  })
  void hatch;void casement;void DARK
}

function court(k,m,o,{patch,hatch},b,p,ground){
  const {loose}=m
  patch([[-30,-32],[-29.4,-24],[-36.6,-3],[-40.6,10],[-33,16],[-30,24],[-24,47],[-15,57],[18,40],[20,32],[38,22],[52,17],[50,12],[28.6,8],[41.4,-38],[30,-43],[17,-46],[16,-31],[2,-30],[0,-39],[-8,-42],[-24,-40]],SAND,EARTH,.3)
  patch([[4,31],[13.6,24],[19.6,35.6],[5,43]],LAWN,EARTH,.32)
  k.using(story(['Court','Hof'],['The wide court is open to everyone. Trees in boxes stand on its sand.','Der weite Hof steht allen offen. Auf seinem Sand stehen Bäume in Kübeln.']),()=>{for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=-11+i*4.8+j*.6,z=-17.4+j*4.9,y=ground(x,z);loose('#8a5f42',WOOD,()=>k.box(frame(x,z,8),1.4,1.4,y,y+.9));p.tree(x,z,{h:4.4,kind:'crown',y:y+.6,ink:'#6b7f48'})}})
  const tree=(x,z,h,ink='#4f6a35')=>p.tree(x,z,{h,kind:'crown',ink});tree(-19,-45.6,21);tree(-13,-49,16,'#5b763b');tree(-7,-49,17);tree(86,-16,22);tree(92,-8,19,'#5b763b');tree(88,-2,20);tree(87,7,9);tree(-62,-67,16);tree(-54,-76,9,'#5b763b');for(const [x,z,h] of [[60,-82,15],[70,-74,14],[66,-86,12]])tree(x,z,h)
  // The banks of the moat, walled towards the town
  k.using({ink:'#a39882',kind:RUBBLE},()=>{for(const L of [[[-46,-89.4],[-58,-81.6],[-66,-66],[-71,-52],[-76,-38],[-80.4,-29.6]],[[-86.4,-20.6],[-91.4,-6],[-94,10],[-93.4,24],[-89,36],[-82,49],[-76,58]]])for(let i=0;i<L.length-1;i++){const f=face(L[i+1],L[i]),c=ground(...f.at(f.long/2,2.4)),d=ground(...f.at(f.long/2,-2.4)),y=Math.max(c,d);k.solid([f.at(-.2,.35),f.at(f.long+.2,.35),f.at(f.long+.2,-.35),f.at(-.2,-.35)],-6,y+.95)}})
  k.using({ink:MUD,kind:WATER,loose:true},()=>{k.lid(MOAT,-4.75);k.lid(NORTH,-4.75)});for(const [x,z] of [[-34,-62],[-28,-61],[-40,-60]])p.tree(x,z,{h:3,kind:'bush',ink:'#64793f'})
  const q=[-26,55];loose('#d8d6d0',PLAIN,()=>k.cone(...q,.08,.05,6.2,20,6));loose('#eeebe2',9,()=>k.box({x:q[0]+1.3,z:q[1]-.4,ux:.95,uz:-.3,turn:72},2.5,.05,17.4,19.6));loose('#33363a',PLAIN,()=>k.box({x:q[0]+1.3,z:q[1]-.4,ux:.95,uz:-.3,turn:72},2.5,.07,18.3,18.6))
  void hatch;void LEAVES;void within
}

export const castle=surveyed({
  id:'nantes',name:['Castle of the Dukes of Brittany','Schloss der Herzöge der Bretagne'],place:['Nantes, France','Nantes, Frankreich'],spot:[-1.54936,47.21615],zero:9.5,survey:250,office:'fr',woods:[150,.12],park:120,reach:230,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:clearOf(BARE),level:[[MOAT,-6.2],[NORTH,-6.2]],
  look:{loose:true,wall:['#e4dccb',6],trim:'#e6dfce',windows:{wide:1.1,high:2.1,every:5.2,story:4.4},parts:[]},
  soil:{uGrass:'#6f8f49',uDry:'#8d9b5c',uSoil:'#b5a88c',uRock:'#9a917f',uTree:'#41582f',uPath:'#cbc4b4',uWater:'#66705a'},
  sun:[118,40],home:[[-2,3,4],128,26,225],mini:{view:[[6,3,-2],128,30,262],foot:-8},
  sights:[[['Great Lodge and crowned tower','Großes Logis und Goldene Krone'],[-33,13,24],62,2,62],[['From the south-west','Von Südwesten'],[-36,9,43],240,14,42,undefined,[205,42]],[['Gate and bridge','Tor und Brücke'],[-51,12.5,-17],266,4,46,undefined,[255,40]],[['Great Government','Großes Gouvernement'],[-36,9,-6],110,8,52],[['Loggias','Loggien'],[-37,23,16],56,4,30],[['River side','Flussseite'],[14,4,42],155,7,95,undefined,[190,38]],[['Horseshoe Tower','Hufeisenturm'],[80,11,-44],300,9,60,undefined,[330,42]],[['Court towards the keep','Hof mit altem Donjon'],[14,7,-30],205,8,66,undefined,[190,42]],[['From above','Von oben'],[2,0,-4],175,58,255]],
  stages:[[2026,['Today','Heute'],['The white lodges of the dukes within the ring of walls, with water and lawns in the moat.','Die weißen Wohnbauten der Herzöge im Mauerring, mit Wasser und Rasen im Graben.']]],
  story:[['A castle stood at the edge of Nantes, beside the Loire, from the 13th century on. Francis II, the last Duke of Brittany, had it rebuilt between 1472 and 1488 as his house and as a fortress. The architect Mathurin Rodier began the Great Lodge and the Great Government.','Am Rand von Nantes, neben der Loire, stand seit dem 13. Jahrhundert eine Burg. Franz II., der letzte Herzog der Bretagne, ließ sie zwischen 1472 und 1488 als Wohnsitz und Festung neu bauen. Der Baumeister Mathurin Rodier begann das Große Logis und das Große Gouvernement.'],
    ['His daughter Anne of Brittany finished the work. She added the dormers and the loggias and completed the Tower of the Golden Crown. In January 1499 she married King Louis XII in the chapel of the castle. In 1500 and 1501 the moat was made wider.','Seine Tochter Anne von der Bretagne vollendete das Werk. Sie fügte die Lukarnen und die Loggien hinzu und ließ den Turm der Goldenen Krone fertigstellen. Im Januar 1499 heiratete sie in der Schlosskapelle König Ludwig XII. In den Jahren 1500 und 1501 wurde der Graben verbreitert.'],
    ['After the union with France governors and soldiers lived here. On 25 May 1800 a store of powder blew up and destroyed the Tower of the Spaniards. The castle has been a listed monument since 1862. The city took it over after the First World War; today the Great Lodge holds the museum of the history of Nantes.','Nach der Vereinigung mit Frankreich lebten hier Gouverneure und Soldaten. Am 25. Mai 1800 flog ein Pulverlager in die Luft und zerstörte den Turm der Spanier. Seit 1862 steht das Schloss unter Denkmalschutz. Nach dem Ersten Weltkrieg übernahm es die Stadt; heute zeigt das Große Logis die Geschichte von Nantes.']],
  about:['The ground and the place, width and height of most walls and roofs come from the laser survey of the French mapping agency. Windows, dormers, loggias, stairs, corbels and chimneys are drawn by hand after photographs, to about half a metre. The survey hardly caught the Tower of the Golden Crown and the walls that face away from the aircraft; their place and height are estimated after photographs. The carving on dormers and breastworks, the number of corbels and the roofs behind the two gate towers are simplified. The houses of the town are plain bodies with roofs. The rooms are not shown.','Gelände sowie Ort, Breite und Höhe der meisten Mauern und Dächer stammen aus der Laservermessung des französischen Kartenamts. Fenster, Lukarnen, Loggien, Treppen, Konsolen und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Den Turm der Goldenen Krone und die vom Flugzeug abgewandten Mauern erfasste die Vermessung kaum; ihr Ort und ihre Höhe sind nach Fotografien geschätzt. Der Schmuck an Lukarnen und Brüstungen, die Zahl der Konsolen und die Dächer hinter den beiden Tortürmen sind vereinfacht. Die Häuser der Stadt sind schlichte Körper mit Dächern. Die Räume sind nicht gezeigt.'],bare:BARE,more,sources:[['Le Voyage à Nantes: Castle of the Dukes of Brittany','https://levoyageanantes.fr/en/places/castle-of-the-dukes-of-brittany'],['Château des ducs de Bretagne, Google Arts & Culture: The Castle of the Dukes of Brittany','https://artsandculture.google.com/exhibit/the-castle-of-the-dukes-of-brittany/6gLS0rCdCTt3LA?hl=en']]
})
