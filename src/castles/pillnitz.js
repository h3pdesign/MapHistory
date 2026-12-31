import {PAVED,SIDE,surveyed} from './survey.js'
import {carpenter,F,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {axes} from './axes.js'
import {arc,ASHLAR,DARK,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand: plan and roofs after the survey of Saxony, windows measured in aerial photographs whose cameras were solved with it.
// Every palace has axes of its own. The two of Pöppelmann are built alike: s runs along the garden front from its middle, t from the back
// wall towards the garden. Heights are metres over 112, the garden lies at 3.8, the Elbe at -4.4.
const OCHRE='#ecca92',WHITE='#f1ece0',CREAM='#ece2c9',SAND='#cdbb94',PANEL='#d08357',BLUE='#8ca2b6',SLATES='#484e58',DEEP='#363b44',COPPER='#93bba9',GREEN='#7fa695',STONE='#c6b795',RIVER=-4.4
const WP=axes(-95,25,40.81),BP=axes(7,-98,43.9),NP=axes(27,27,42.4)
const WATER=axes(...WP.L(1.6,3.2),220.81),HILL=axes(...BP.L(4.7,-7.5),43.9)
const WHARF=[[-29,3.4],[-29,10],[-26,13.2],[-22,17.4],[-17,21],[-12,23.4],[-8.6,24.6],[11.8,24.6],[15,23.4],[20,20.6],[25,16.8],[29.4,12.6],[32,10],[32,3.4]].map(q=>WP.L(...q)),STEPS=WP.box(-8.4,11.6,13.6,60),ELBE=WP.box(-500,500,7.8,520)
const FOUNTAIN=[-41,-36],G=axes(...FOUNTAIN,42.4)

// The ways, traced from the aerial picture. On the axes of the garden: true where there is gravel, undefined where the survey decides.
const LAWN=(q=>[...q,...[...q].reverse().map(([a,b])=>[-4.9-a,b])])([[0,-53],[51,-52],[60,-42],[67,-31],[71.5,-16],[68.4,-14],[68.4,13.5],[68,30],[59,46],[55,51],[0,53]])
const SEATS=[[-41.5,-40],[39,-38],[-42.5,40.5],[40,38.5]],ROUNDS=[-59.7,54.8]
const strip=(x,z,[a,b,c,d],w)=>{const l=Math.hypot(c-a,d-b),t=((x-a)*(c-a)+(z-b)*(d-b))/l/l;return t>-.05&&t<1.05&&Math.abs((x-a)*(d-b)-(z-b)*(c-a))/l<w}
function garden(a,b){
  if(!within(LAWN,a,b))return true
  const r=Math.hypot(a-.5,b),far=Math.hypot
  if(r<21.8)return false
  if(r<28.6)return true
  for(const c of ROUNDS){const d=far(a-c,b);if(d<4.8)return false;if(d<6.4||far((a-c)/5.4,b/11.6)<1||Math.abs(a-c)<9&&Math.abs(b)<6)return true;if(Math.abs(b)<3.4&&Math.abs(a)>Math.abs(c))return true}
  if(Math.abs(b+.2)<3.4||Math.abs(a-.8)<3.2&&Math.abs(b)<42)return true
  if((Math.abs(a+42.2)<2.4||Math.abs(a-39.8)<2.3)&&Math.abs(b)<38)return true
  if(Math.abs(a)<39&&(Math.abs(b+40)<2.1||Math.abs(b-38.6)<2.1))return true
  for(const [c,d] of [[0,-58],[2,58]]){const q=far(a-c,b-d);if(q<16.4)return far(a-c,b-Math.sign(d)*55)<5;if(q<19.6)return true}
  return SEATS.some(q=>far(a-q[0],b-q[1])<4.8)||[[-44,-36,-68,-15],[-48,36,-68,17],[43,-34,66,-12],[43,35,65,14]].some(q=>strip(a,b,q,1.7))
}
const court=(a,b)=>!((a>43&&a<72||a<38.6&&a>14.5+Math.max(0,6-Math.min(Math.abs(b+3.4),Math.abs(b-1.4))*.28))&&(b>-23.6&&b<-3.4||b>1.4&&b<21.8))
const quay=(a,b)=>!([[-68,-55.6],[-53,-40.4],[43.4,56.6],[58.8,71.6]].some(([c,d])=>a>c&&a<d&&b>-4.2&&b<5.4&&!(Math.min(a-c,d-a)+Math.min(b+4.2,5.4-b)<1.6)))
function ways(paved){
  for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const x=((j+.5)/PAVED-.5)*SIDE,z=((i+.5)/PAVED-.5)*SIDE,[a,b]=G.own(x,z),[c,d]=NP.own(x,z),[e,f]=WP.own(x,z)
    if(a>-75&&a<88&&b>-68&&b<64)paved[i*PAVED+j]=garden(a,b)?1:0;else if(c>12&&c<78&&d>-30&&d<28)paved[i*PAVED+j]=court(c,d)?1:0;else if(e>-76&&e<80&&f>-7&&f<8.6)paved[i*PAVED+j]=quay(e,f)?1:0}
}

function more(k,ground,p,data){
  const m=carpenter(k,{stone:STONE,trim:WHITE,roof:SLATES,bar:'#e6e2d8'}),{loose,block,arch,pane}=m
  const S=scrollwork(k,m,ground,{wall:WHITE,trim:WHITE,slate:SLATES}),{u,item,wall,up}=S,roof=(list,ink=SLATES)=>S.roof(list,ink)
  const bare={under:false,over:false}
  if(data.around?.paved)ways(data.around.paved)

  // Roofs that swing outwards at the foot, and what stands on them.
  /** From one rectangle to another in steps [share of the way, height], both [s0, s1, t0, t1] on the axes A. */
  const taper=(A,a,b,steps,ink=SLATES,deep=DEEP)=>{
    const R=q=>a.map((v,i)=>v+(b[i]-v)*q),C=([c,d,e,f])=>[[c,e],[d,e],[d,f],[c,f]]
    for(let i=1;i<steps.length;i++){const lo=C(R(steps[i-1][0])),hi=C(R(steps[i][0]));roof([0,1,2,3].flatMap(j=>{const n=(j+1)%4,q=[A.at(...lo[j],steps[i-1][1]),A.at(...lo[n],steps[i-1][1]),A.at(...hi[n],steps[i][1]),A.at(...hi[j],steps[i][1])],same=(v,w)=>Math.hypot(...v.map((c,e)=>c-w[e]))<.05;return [same(q[2],q[3])?q.slice(0,3):q]}),ink)
      loose(deep,PLAIN,()=>{for(let j=0;j<4;j++)k.beam(A.at(...lo[j],steps[i-1][1]+.02),A.at(...hi[j],steps[i][1]+.02),.2,.12)})}
    if(b[1]-b[0]>.5)loose(deep,PLAIN,()=>k.beam(A.at(b[0],(b[2]+b[3])/2,steps.at(-1)[1]+.04),A.at(b[1],(b[2]+b[3])/2,steps.at(-1)[1]+.04),.34,.18))
  }
  /** The height on such a slope: how far behind the eaves it is reached. */
  const back=(steps,run,y)=>{for(let i=1;i<steps.length;i++){const [a,b]=[steps[i-1],steps[i]];if(y<=b[1])return (a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))*run}return run}
  /** A white dormer under a small pointed cap: c along the face f, whose eaves stand out by over. */
  const lucarne=(f,c,y,steps,run,over=1.3,{w=1.05,h=1.15,ink='#e9e5da',cap=DEEP}={})=>{
    const o=over-back(steps,run,y)+.1,e=over-back(steps,run,y+h),q=(a,b,v)=>spot(f,c+a,b,v)
    loose(ink,PLAIN,()=>{block(f,c-w/2,c+w/2,y-.05,y+h,o,e-.3);block(f,c-w/2-.1,c+w/2+.1,y+h-.1,y+h+.04,o+.1,e-.3)});loose('#39424b',DARK,()=>block(f,c-w*.28,c+w*.28,y+.2,y+h-.22,o+.03,o))
    const top=q(0,(o+e)/2-.1,y+h+1.05),r=[q(-w/2-.16,o+.16,y+h),q(w/2+.16,o+.16,y+h),q(w/2+.16,e-.5,y+h+.1),q(-w/2-.16,e-.5,y+h+.1)];loose(cap,SLATE,()=>{for(let i=0;i<4;i++)up([r[i],r[(i+1)%4],top])})
  }
  /** The chimneys of Pillnitz: white shafts with grooves, a wide head and a crown of small pipes. */
  const chimney=(A,s,t,y0,y1,w=.62)=>{const [x,z]=A.L(s,t)
    u({ink:'#e8e3d8',kind:PLASTER,loose:'roof'},()=>k.solid(A.box(s-w,s+w,t-w*.8,t+w*.8),y0,y1-.55))
    loose('#cfc8ba',PLAIN,()=>{for(const [a,b,c,d] of [[s-w,s+w,t+w*.8,'s'],[s-w,s+w,t-w*.8,'n']]){const f=A.W(d,a,b,c);for(const q of [.25,.5,.75])block(f,f.long*q-.05,f.long*q+.05,y0,y1-.7,.05)}
      k.solid(A.box(s-w-.2,s+w+.2,t-w*.8-.2,t+w*.8+.2),y1-.55,y1-.38)});loose('#e8e3d8',PLAIN,()=>k.cone(x,z,w*.75,w*.5,y1-.38,y1+.1,8));loose('#8c8a84',PLAIN,()=>k.cone(x,z,w*.62,w*.62,y1+.1,y1+.22,8))}

  // The hollow cornice with its painted Chinese scenes.
  const COVE=[[.04,11.5],[.12,12],[.42,12.5],[1,12.82],[1.45,12.96]],ROBES=['#b4452f','#3f6c86','#d29a3a','#4d7a55','#8a4d74'],across=v=>{const i=Math.min(3,Math.floor(v*4)),e=v*4-i,[a,b]=[COVE[i],COVE[i+1]];return [a[0]+(b[0]-a[0])*e+.03,a[1]+(b[1]-a[1])*e-.02]}
  function cove(f,{a=0,b=f.long,ends=[1,1],paint=2.6}={}){
    loose('#efd9a4',PLASTER,()=>{for(let i=1;i<COVE.length;i++){const [p,q]=[COVE[i-1],COVE[i]];k.quad(spot(f,a-p[0]*ends[0],p[0],p[1]),spot(f,b+p[0]*ends[1],p[0],p[1]),spot(f,b+q[0]*ends[1],q[0],q[1]),spot(f,a-q[0]*ends[0],q[0],q[1]))}})
    loose(WHITE,PLAIN,()=>{block(f,a,b,11.3,11.5,.14);block(f,a-1.4*ends[0],b+1.4*ends[1],12.94,13.06,1.5,1.2)})
    if(!paint)return
    const face=(...q)=>{const [a,b,c]=q,v=b.map((e,i)=>e-a[i]),w=c.map((e,i)=>e-a[i]),x=v[1]*w[2]-v[2]*w[1],z=v[0]*w[1]-v[1]*w[0];k.polygon(x*f.n[0]+z*f.n[1]<0?q.reverse():q)}
    const n=Math.max(1,Math.round((b-a)/paint)),q=(c,v,lift=0)=>{const [o,y]=across(Math.max(0,Math.min(1,v)));return spot(f,c,o+lift,y-lift*.6)}
    for(let i=0;i<n;i++){const c=a+(b-a)*(i+.5)/n,g=(i*7+Math.round(f.long))%5,s=i%2?1:-1
      // A figure in a robe with a sleeve stretched out, a hat, a parasol, and a shrub beside it.
      loose(ROBES[g],PLAIN,()=>{face(q(c-.3,.12),q(c+.3,.12),q(c+.13,.5),q(c-.13,.5));face(q(c,.5,.01),q(c+s*.12,.36,.01),q(c+s*.55,.5,.01))})
      loose('#c48a5e',PLAIN,()=>face(q(c-.08,.5),q(c+.08,.5),q(c+.08,.6),q(c-.08,.6)));loose('#4a3b32',PLAIN,()=>face(q(c-.2,.6),q(c+.2,.6),q(c,.7)))
      loose(ROBES[(g+2)%5],PLAIN,()=>face(q(c+s*.15,.66,.01),q(c+s*.95,.66,.01),q(c+s*.55,.8,.01)));loose('#6a4a34',PLAIN,()=>face(q(c+s*.53,.42,.005),q(c+s*.57,.42,.005),q(c+s*.57,.7,.005),q(c+s*.53,.7,.005)))
      loose('#6f8a52',PLAIN,()=>{for(const e of [-.28,0,.28])face(q(c-s*.95-.06,.1),q(c-s*.95+.06,.1),q(c-s*.95+e*1.2,.55-Math.abs(e)*.4))})}
  }

  // Openings. Each one: [metres from the left end, sill, width, height, kind].
  const frameOf=(f,c,y,w,h,kind,ink)=>loose(ink,PLAIN,()=>{if(kind==='round'){arch(f,c,y,y+h-w/2,w/2,.18,.07,10)}else{block(f,c-w/2-.16,c-w/2,y,y+h,.07);block(f,c+w/2,c+w/2+.16,y,y+h,.07);block(f,c-w/2-.16,c+w/2+.16,y+h,y+h+.18,.08)}block(f,c-w/2-.22,c+w/2+.22,y-.14,y,.12)})
  const glass=(f,list,ink=WHITE)=>list.flatMap(([c,y,w,h,kind='rect'])=>{frameOf(f,c,y,w,h,kind,ink);return pane(f,c,y,w,h,{kind,frame:0,deep:.28,bars:[2,Math.max(2,Math.round(h/.62))]})})
  /** Closed shutters of slats in pale blue. */
  const shut=(f,list,ink=WHITE)=>{for(const [c,y,w,h,kind='rect'] of list){frameOf(f,c,y,w,h,kind,ink);const top=kind==='round'?y+h-w/2:y+h
    loose(BLUE,WOOD,()=>{block(f,c-w/2,c+w/2,y,top,.03);if(kind==='round')k.polygon(Array.from({length:11},(_,i)=>spot(f,c+Math.cos(i*Math.PI/10)*w/2,.03,top+Math.sin(i*Math.PI/10)*w/2)))})
    loose('#74899c',PLAIN,()=>{block(f,c-.03,c+.03,y,y+h-.05,.05,.02);for(let v=y+.25;v<top;v+=.36)block(f,c-w/2+.08,c+w/2-.08,v,v+.05,.045,.02)})}return []}
  const door=(f,c,y,w,h,kind='rect',back='door')=>{frameOf(f,c,y,w,h,kind,WHITE);return [[f.at(c),y,kind,w,h,.4,back]]}
  const flat=(f,list,ink,o=.04)=>loose(ink,PLAIN,()=>{for(const [c,y,w,h] of list)block(f,c-w/2,c+w/2,y,y+h,o)})
  const pilasters=(f,at,y0,y1,w=.62,ink=WHITE)=>loose(ink,PLAIN,()=>{for(const c of at){block(f,c-w/2,c+w/2,y0,y1,.13);block(f,c-w/2-.08,c+w/2+.08,y0,y0+.35,.2);block(f,c-w/2-.05,c+w/2+.05,y1-.5,y1-.38,.18);block(f,c-w/2-.12,c+w/2+.12,y1-.22,y1,.24)}})
  const band=(f,y,h=.2,o=.12,ink=WHITE,a=0,b=f.long)=>loose(ink,PLAIN,()=>block(f,a,b,y,y+h,o))
  const plinth=(f,y1,ink=STONE,o=.14)=>loose(ink,ASHLAR,()=>block(f,-.05,f.long+.05,S.low(f),y1,o))
  /** Balusters under a rail from [x, z] to [x, z], level at y. */
  const parapet=(a,b,y,{h=.95,ink=SAND,step=.42,ends=true}={})=>{const f=F(a,b);loose(ink,PLAIN,()=>{block(f,0,f.long,y,y+.14,.14,-.14);block(f,-.05,f.long+.05,y+h-.16,y+h,.18,-.18);if(ends)for(const c of [0,f.long])block(f,c-.22,c+.22,y,y+h+.08,.22,-.22);for(let c=step*.8;c<f.long-.25;c+=step){const [x,z]=f.at(c);k.cone(x,z,.06,.12,y+.14,y+.4,6,bare);k.cone(x,z,.12,.05,y+.4,y+h-.16,6,bare)}})}

  /** One of the two palaces of 1720 to 1724. river: the back is a front of its own above the Elbe. */
  function palace(A,river){
    const {W,box,at}=A,E=13,mid=[[0,E],[.18,13.75],[.46,15.5],[.5,16.3],[.78,18.7],[1,20.7]],end=[[0,E],[.25,13.95],[.6,15.75],[1,18]],low=[[0,E],[.3,14],[1,16.7]],porch=[[0,E],[.25,13.9],[.62,16],[1,19]]
    // Garden side: end houses with five windows, a link with one, the middle with two on each side of the portico.
    for(const s of [-1,1]){
      const f=s<0?W('s',-30.3,-17.4,9.6):W('s',17.4,30.3,9.6),cs=[2.2,4.4,6.6,8.8,11]
      wall(f,11.6,glass(f,cs.flatMap(c=>[[c,5.9,1,2],[c,10,.85,1.05]])),{ink:OCHRE});flat(f,cs.map(c=>[c,8.35,1,1.15]),PANEL);plinth(f,4.7);band(f,9.65,.16);band(f,4.7,.2,.18);pilasters(f,[.4,f.long-.4],4.9,11.3,.6);cove(f,{ends:[1,1]})
      const g=s<0?W('s',-17.4,-12.8,9.2):W('s',12.8,17.4,9.2);wall(g,11.6,glass(g,[[2.3,5.3,1.5,3.3,'round'],[2.3,10,.9,1.05]]),{ink:OCHRE});plinth(g,4.7);band(g,9.65,.16);cove(g,{ends:[0,0]})
      const h=s<0?W('s',-12.8,-7.2,12.3):W('s',7.2,12.8,12.3),q=[1.55,4.05];wall(h,11.6,glass(h,q.flatMap(c=>[[c,5.2,1.25,3],[c,9.95,1.2,1.15]])),{ink:OCHRE});flat(h,q.map(c=>[c,8.6,1.25,.75]),PANEL);plinth(h,4.7);band(h,9.55,.16);pilasters(h,[.35,2.8,5.25],4.8,11.3,.55);cove(h)
      const e=s<0?W('w',9.2,12.3,-12.8):W('e',9.2,12.3,12.8);wall(e,11.6,[],{ink:OCHRE});cove(e,{ends:s<0?[0,1]:[1,0],paint:0})
      // The outer ends.
      const o=s<0?W('w',0,9.6,-30.3):W('e',0,9.6,30.3);wall(o,11.6,glass(o,[[4.8,10.1,.85,1]]),{ink:OCHRE});cove(o)
      // The back.
      const b=s<0?W('n',-30.3,-17.4,0):W('n',17.4,30.3,0),l=s<0?W('n',-17.4,-12.8,.25):W('n',12.8,17.4,.25),w=b.long/2,z=[-4.4,-2.2,0,2.2,4.4].map(c=>w+c)
      if(river){
        wall(b,11.6,[...shut(b,z.map(c=>c===w?[c,5,1.25,2.5]:[c,5.6,.95,1.85])),...glass(b,z.map(c=>[c,10.05,.8,1.1])),...glass(b,z.filter(c=>c!==w).map(c=>[c,2.7,.75,.7])),...door(b,w,1,1.1,2.5)],{ink:OCHRE})
        flat(b,z.map(c=>[c,8,1.05,1.45]),PANEL);loose(CREAM,PLASTER,()=>{for(const [a,c] of [[0,w-.7],[w+.7,b.long]])block(b,a,c,S.low(b),1.6,.1)});band(b,9.75,.14);band(b,4.2,.3,.42,'#b9b3a4');pilasters(b,[.35,b.long-.35],4.5,11.3,.5);cove(b)
        wall(l,11.6,[...shut(l,[[2.3,5,1.55,3.4,'round']]),...glass(l,[[2.3,10,.9,1.05]])],{ink:OCHRE});band(l,9.5,.16);cove(l,{ends:[0,0]})
      }else{
        wall(b,11.6,glass(b,z.flatMap(c=>[[c,5.7,1,2],[c,10,.85,1.05]])),{ink:OCHRE});flat(b,z.map(c=>[c,8.2,1,1.2]),PANEL);plinth(b,4.7);band(b,9.65,.16);pilasters(b,[.35,b.long-.35],4.9,11.3,.5);cove(b)
        wall(l,11.6,glass(l,[[2.3,5.3,1.5,3.3,'round'],[2.3,10,.9,1.05]]),{ink:OCHRE});plinth(l,4.7);band(l,9.65,.16);cove(l,{ends:[0,0]})
      }
    }
    const f=W('n',-12.8,12.8,0),c=12.8,big=[-10.8,-8.3,-3.6,0,3.6,8.3,10.8].map(q=>c+q),ups=big.map(q=>q===c?[q,9.95,1.5,1.45,'round']:[q,9.95,1.15,1.25])
    wall(f,11.6,[...river?shut(f,big.map(q=>[q,4.75,1.35,3.2])):glass(f,big.map(q=>[q,5,1.35,3.1])),...glass(f,ups)],{ink:OCHRE})
    flat(f,big.map(q=>[q,9.35,1.3,.42]),PANEL);pilasters(f,[-12.4,-9.55,-6.9,-5.1,-2.1,-1.35,1.35,2.1,5.1,6.9,9.55,12.4].map(q=>c+q),4.7,11.3,.5);band(f,8.55,.3,.5,'#d8d0bd');cove(f);if(!river)plinth(f,4.7)
    if(river)loose('#6c6a66',PLAIN,()=>{block(f,.2,f.long-.2,9.3,9.36,.5,.44);for(let q=.3;q<f.long-.2;q+=.3)block(f,q-.02,q+.02,8.85,9.3,.49,.46)})

    // The portico: four pairs of columns with palm leaves on their heads, a painted wall behind.
    const d=W('s',-7.2,7.2,12.3),e=W('s',-7.2,7.2,16.2),v=7.2,cols=[-6.5,-2.4,2.4,6.5]
    wall(d,11.6,[...door(d,v,4.7,1.9,3.7),...glass(d,[[v-4.4,5.2,1.4,3],[v+4.4,5.2,1.4,3],[v-4.4,9.4,1.3,1],[v+4.4,9.4,1.3,1],[v,9.4,1.3,1]])],{ink:OCHRE});loose('#8e2f2c',PLAIN,()=>block(d,v-.75,v+.75,4.7,8.2,-.1,-.2))
    loose(CREAM,PLAIN,()=>{k.solid(box(-7.3,7.3,15.55,16.35),10.55,11.5);for(const s of [-1,1])k.solid(box(s*6.95-.4,s*6.95+.4,12.3,15.6),10.55,11.5)})
    loose(PANEL,PLAIN,()=>{for(const [a,b] of [[-6.1,-2.8],[-2,2],[2.8,6.1]])block(e,v+a,v+b,10.75,11.3,.18)})
    for(const s of cols){const [x,z]=A.L(s,15.95);loose(WHITE,PLAIN,()=>{k.solid(box(s-.52,s+.52,15.45,16.45),4.55,5.35);k.cone(x,z,.42,.36,5.35,9.7,14);k.cone(x,z,.44,.44,5.35,5.5,14)});loose('#d8b25e',PLAIN,()=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam([x+Math.cos(a)*.3,9.65,z+Math.sin(a)*.3],[x+Math.cos(a)*.62,10.45,z+Math.sin(a)*.62],.2,.09)}k.cone(x,z,.36,.5,9.6,10.4,8);k.solid(box(s-.6,s+.6,15.35,16.55),10.4,10.56)})}
    for(const s of [-1,1]){const g=s<0?W('w',12.3,16.2,-7.2):W('e',12.3,16.2,7.2);cove(g,{ends:s<0?[0,1]:[1,0],paint:2})}cove(e,{paint:2.2})
    loose('#e6cf9c',PLASTER,()=>k.lid(box(-7,7,12.3,16.1),11.45,[],true))
    // Steps and platform on the garden side.
    u({ink:STONE,kind:ASHLAR},()=>{k.solid(box(-7.9,7.9,9,17),3,4.6);k.solid(box(-13.4,13.4,9,13.6),3,4.55);k.solid(box(-31,31,9,10.6),3,4.4)});loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++)k.solid(box(-7.9-i*.36,7.9+i*.36,16.9,17.3+i*.36),3,4.45-i*.18)})

    // Roofs: the high one in the middle, the links, the end houses, and the porch across.
    taper(A,[-14.3,14.3,-1.5,13.8],[-7,7,4.9,4.9],mid);loose('#dcd8cc',PLAIN,()=>{const w=box(-14.3+7.3*.48,14.3-7.3*.48,-1.5+6.4*.48,13.8-8.9*.48);w.forEach((q,i)=>{const n=w[(i+1)%4];k.beam([q[0],15.95,q[1]],[n[0],15.95,n[1]],.34,.2)})})
    taper(A,[-8.7,8.7,10.6,17.7],[-.1,.1,12.7,12.9],porch);roof([[at(0,12.8,19),at(0,5,19),at(-7.6,8,14.6)],[at(0,12.8,19),at(0,5,19),at(7.6,8,14.6)]])
    for(const s of [-1,1]){
      const r=(a,b)=>s<0?[-b,-a]:[a,b]
      roof([[at(s*11,-1.2,E),at(s*18,-1.2,E),at(s*18,4.7,16.7),at(s*11,4.7,16.7)],[at(s*11,10.6,E),at(s*18,10.6,E),at(s*18,4.7,16.7),at(s*11,4.7,16.7)]]);loose(DEEP,PLAIN,()=>k.beam(at(s*10,4.7,16.74),at(s*21,4.7,16.74),.3,.16))
      taper(A,[...r(15.9,31.8),-1.5,11.1],[...r(22,25.8),4.7,4.7],end)
      for(const q of [21.7,23.9,26.1])chimney(A,s*q,4.7,16.6,20.9);chimney(A,s*15,4.7,16,18.6,.5)
      for(const [d,t] of [['n',0],['s',9.6]]){const g=W(d,...r(17.4,30.3),t);for(const q of [22,25.8])lucarne(g,g.of(s*q),14.3,end,6.2,1.5);const j=W(d,...r(12.8,17.4),t);lucarne(j,2.3,14.2,low,5.9,1.2)}
      const o=s<0?W('w',0,9.6,-30.3):W('e',0,9.6,30.3);lucarne(o,4.8,14.3,end,6,1.5)
      const g=W('s',-12.8,12.8,12.3);lucarne(g,g.of(s*9.9),14,mid,8.9,1.5);const n=W('n',-12.8,12.8,0);for(const q of [2.1,4.6,8.8])lucarne(n,n.of(s*q),14,mid,6.4,1.5)
      chimney(A,s*7,4.9,19.8,22.9)
    }
    chimney(A,0,4.9,19.8,23.6,.75);const g=W('s',-7.2,7.2,16.2);lucarne(g,7.2,14.4,porch,4.8,1.5)
  }

  /** A long side wing under a copper roof, from s0 to s1 and t0 to t1 on A; garden: the side of its open arches. */
  function wing(A,s0,s1,t0,t1,garden,river){
    const {W,box}=A,E=13,back=garden==='s'?'n':'s',tg=garden==='s'?t1:t0,tb=garden==='s'?t0:t1,L=s1-s0,mid=L/2,steps=[[0,E-.05],[.22,13.65],[.6,15.1],[1,17]],cr=(t0+t1)/2,run=(t1-t0)/2+.6
    const f=W(garden,s0,s1,tg),g=W(back,s0,s1,tb),pitch=(L-1.6)/11,bays=Array.from({length:11},(_,i)=>.8+pitch*(i+.5)),posts=Array.from({length:12},(_,i)=>.8+pitch*i)
    // Garden side: eleven arches between columns, closed with glazed doors.
    wall(f,12.1,glass(f,bays.map(c=>[c,4.95,1.75,4.2,'round']),CREAM),{ink:CREAM});plinth(f,4.7)
    const order=(h,at)=>{for(const c of at){const [x,z]=h.at(c,.22);loose(SAND,PLAIN,()=>{block(h,c-.4,c+.4,4.3,5.2,.62);k.column(x,z,.27,5.2,10.75,{n:10})})}loose(CREAM,PLAIN,()=>{block(h,0,h.long,10.75,11.1,.5);block(h,0,h.long,11.1,11.75,.4);block(h,-.3,h.long+.3,11.75,12,.7)})}
    order(f,posts)
    // Outer side: tall windows with closed shutters, small ones above.
    const c=mid,tall=[0,3.3,-3.3,6.6,-6.6],side=[10.9,14.2,17.5].flatMap(q=>[q,-q])
    const rows=[...tall.map(q=>[c+q,5.2,1.2,2.6]),...side.map(q=>[c+q,4.75,1.6,3.35,'round'])],ups=[...tall.map(q=>[c+q,9.85,1.25,1.2]),...side.map(q=>[c+q,9.85,1.5,1.2])]
    wall(g,12.1,[...river?shut(g,rows):glass(g,rows),...glass(g,ups)],{ink:WHITE});band(g,4.3,.22,.3,'#b9b3a4');loose('#c9b68e',river?RUBBLE:ASHLAR,()=>block(g,0,g.long,S.low(g),4.3,.22,-.1,river?.6:.24));for(const q of [c-8.7,c+8.7])loose('#7d8a86',PLAIN,()=>block(g,q-.06,q+.06,4.5,12,.12))
    for(const [d,s] of [['w',s0],['e',s1]]){const h=W(d,t0,t1,s),w=h.long/2;wall(h,12.1,glass(h,[-3.3,0,3.3].map(q=>[w+q,4.95,1.75,4.2,'round']),CREAM),{ink:CREAM});plinth(h,4.6);order(h,[.5,w-1.65,w+1.65,h.long-.5])}
    for(const h of [g])loose(WHITE,PLAIN,()=>{block(h,-.1,h.long+.1,11.5,11.7,.16);block(h,-.3,h.long+.3,11.7,12.05,.4)})
    // The hollow under the eaves.
    for(const [d,a,b,t] of [[garden,s0,s1,tg],[back,s0,s1,tb],['w',t0,t1,s0],['e',t0,t1,s1]]){const h=W(d,a,b,t);loose(WHITE,PLAIN,()=>k.quad(spot(h,-.2,.2,12),spot(h,h.long+.2,.2,12),spot(h,h.long+.8,.8,12.95),spot(h,-.8,.8,12.95)))}
    taper(A,[s0-.8,s1+.8,t0-.8,t1+.8],[s0+5.6,s1-5.6,cr,cr],steps,COPPER,GREEN)
    loose(GREEN,PLAIN,()=>{for(let s=s0+6.4;s<s1-6;s+=1.5)for(const [t,e] of [[t0-.8,1],[t1+.8,-1]]){let q=A.at(s,t,E-.03);for(const [a,y] of steps.slice(1)){const n=A.at(s,t+e*a*(cr-t0+.8),y+.02);k.beam(q,n,.07,.05);q=n}}})
    for(const s of [s0+5.2,s0+8,s1-8,s1-5.2])chimney(A,s,cr,15.6,18.9,.5);for(const q of [-6,6])chimney(A,(s0+s1)/2+q,cr,16,18.3,.42)
    for(const [d,t] of [[garden,tg],[back,tb]]){const h=W(d,s0,s1,t);for(const q of [-15,-6.2,6.2,15])lucarne(h,mid+q,14.2,steps,run,.8,{w:.8,h:.75,ink:'#a9c4b7',cap:GREEN})}
  }

  const riverItem=['Riverside Palace','Wasserpalais'],hillItem=['Hillside Palace','Bergpalais']
  item(riverItem,['Built from 1720 by Matthäus Daniel Pöppelmann for the water parties of Augustus the Strong. Guests came from Dresden by gondola. The swinging roofs, the painted Chinese figures under the eaves and the crowned chimneys were meant to look like the Far East.','Von Matthäus Daniel Pöppelmann ab 1720 für die Wasserfeste Augusts des Starken gebaut. Die Gäste kamen mit Gondeln aus Dresden. Die geschweiften Dächer, die gemalten Chinesen unter der Traufe und die bekrönten Schornsteine sollten an den Fernen Osten erinnern.'],()=>palace(WATER,true))
  item(hillItem,['The twin of the Riverside Palace on the other side of the garden, built right after it. It looks towards the vineyards with a plainer front.','Das Gegenstück zum Wasserpalais auf der anderen Seite des Gartens, gleich danach gebaut. Zu den Weinbergen zeigt es eine schlichtere Front.'],()=>palace(HILL,false))
  const wings=['Side wings','Seitenflügel'],told=['Four wings under copper roofs were set beside the two palaces from 1788 to 1791, when the Saxon court spent its summers here.','Vier Flügel mit Kupferdächern kamen von 1788 bis 1791 neben die beiden Palais, als der sächsische Hof hier die Sommer verbrachte.']
  item(wings,told,()=>{wing(WP,-74.3,-34.1,-17.3,-6.3,'n',true);wing(WP,37.4,77.8,-17.3,-6.3,'n',true);wing(BP,-70.7,-30.9,2.3,13.5,'s',false);wing(BP,41.6,81.9,2.1,13,'s',false)})

  // Curved galleries between the Riverside Palace and its wings.
  item(['Curved galleries','Gebogene Galerien'],['They lead from the Riverside Palace into its wings and carry terraces on their roofs.','Sie führen vom Wasserpalais in seine Flügel und tragen Terrassen auf dem Dach.'],()=>{
    for(const s of [-1,1]){const cx=1.6+s*(s<0?33.6:32.9),r=6.6,cz=-5.9,pts=Array.from({length:6},(_,i)=>{const a=i*18/57.2958;return WP.L(cx+s*Math.sin(a)*r,cz+Math.cos(a)*r)}),near=WP.L(1.6+s*30.2,.7),far=WP.L(1.6+s*30.2,-6.3),line=[near,...pts,WP.L(cx+s*r,-7)]
      const ring=[...line,far];u({ink:'#a39a88',kind:PAVING},()=>k.lid(s<0?ring:[...ring].reverse(),9.2))
      for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],f=s<0?F(b,a):F(a,b);if(f.long<.2)continue;const c=f.long/2;wall(f,10,f.long>1.8&&i%2===0?[...shut(f,[[c,5.3,1.05,2.5]]),...glass(f,[[c,2,.75,.85]])]:[],{ink:WHITE});band(f,4.2,.28,.4,'#b9b3a4');band(f,8.9,.3,.24);band(f,9.9,.16,.12)}
      const g=s<0?WP.W('n',1.6-37,1.6-30.2,-6.3):WP.W('n',1.6+30.2,1.6+35.8,-6.3);wall(g,10,glass(g,[[g.long/2,5,1.5,3.2,'round']]),{ink:WHITE});band(g,9.9,.16,.12)}
    for(const [a,b] of [[-31.2,-25.4],[35,41.8]]){for(const [d,t] of [['s',2.2],['n',-7]]){const f=BP.W(d,a,b,t);wall(f,9.5,glass(f,[[f.long/2,5,1.5,3.2,'round']]),{ink:WHITE});band(f,9.4,.2,.18)}u({ink:'#a39a88',kind:PAVING},()=>k.lid(BP.box(a,b,-7,2.2),9.4))}
  })

  // Terrace, curved stairs and landing stage on the river.
  item(['River stairs with sphinxes','Elbtreppe mit Sphinxen'],['The landing stage of 1724 for the gondolas of the court. Two curved flights lead down from the terrace, a wide one goes on into the Elbe. The two sphinxes by François Coudray have lain on its piers since 1725.','Die Anlegestelle von 1724 für die Gondeln des Hofes. Zwei gebogene Läufe führen von der Terrasse herab, ein breiter geht weiter bis in die Elbe. Die beiden Sphinxen von François Coudray liegen seit 1725 auf den Pfeilern.'],()=>{
    const {W,box,L}=WP,A=1.6,f=W('s',A-13.2,A+13.2,7.9),c=13.2
    u({ink:STONE,kind:ASHLAR},()=>k.solid(box(A-13.2,A+13.2,3.1,7.8),-.8,4.4));wall(f,4.6,[...[-3.7,0,3.7].flatMap(q=>door(f,c+q,.7,1.5,2.9,'round','dark')),...glass(f,[[c-8.7,2.1,1,1],[c-6.7,2.1,1,1],[c+6.7,2.1,1,1],[c+8.7,2.1,1,1]])],{ink:WHITE})
    u({ink:'#cabc9c',kind:PAVING},()=>k.lid(box(A-16.4,A+16.4,3.3,8),4.62));band(f,4.35,.3,.3,SAND)
    for(const [a,b] of [[-11.8,-5.6],[-5.6,-1.9],[-1.9,1.9],[1.9,5.6],[5.6,11.8]])parapet(L(A+a,7.9),L(A+b,7.9),4.62)
    for(const s of [-1,1]){
      // The flight bends from the end of the terrace round to the middle.
      const line=q=>{const a=q*1.5;return [A+s*(5.4+9.6*Math.cos(a)),6.4+4.6*Math.sin(a)]},wide=q=>{const [x,y]=line(q),[x2,y2]=line(q+.01),l=Math.hypot(x2-x,y2-y),n=[-(y2-y)/l*s,(x2-x)/l*s];return [[x-n[0]*1.6,y-n[1]*1.6],[x+n[0]*1.6,y+n[1]*1.6]]},N=24
      for(let i=0;i<N;i++){const [a,b]=wide(i/N),[d,e]=wide((i+1)/N),y=4.6-(i+1)*3.95/N,ring=[a,b,e,d].map(q=>L(...q));u({ink:'#cfc2a4',kind:ASHLAR},()=>k.solid(s<0?ring:[...ring].reverse(),-.8,y))
        for(const [q,r,o] of [[a,d,0],[b,e,1]]){const g=F(L(...q),L(...r)),top=y+1;loose(o?WHITE:SAND,o?PLASTER:PLAIN,()=>{if(g.long>.02)k.solid([g.at(-.02,.18),g.at(g.long+.02,.18),g.at(g.long+.02,-.18),g.at(-.02,-.18)],-.8,top)});loose('#7a766c',PLAIN,()=>k.beam([...L(...q)].flatMap((v,j)=>j?[top+.06+3.95/N,v]:[v]),[...L(...r)].flatMap((v,j)=>j?[top+.06,v]:[v]),.46,.14))}}
      const [p1,p2]=wide(1);for(const q of [p1,p2]){const [x,z]=L(...q);loose(SAND,PLAIN,()=>{k.solid(arc(x,z,.42,45,405,4).reverse(),-.8,1.9);k.cone(x,z,.3,.36,1.9,2.3,8);k.cone(x,z,.36,.1,2.3,2.6,8)})}
      loose(WHITE,PLASTER,()=>k.solid(box(...(s<0?[A-16.6,A-13.2]:[A+13.2,A+16.6]),3.1,6.4),-.8,4.6));parapet(L(A+s*16.5,3.6),L(A+s*16.5,6.3),4.6)
    }
    // Curved walls of the landing stage and the wide steps.
    const rim=[[[-29,9.6],[-26,13.2],[-22,17.4],[-17,21],[-12,23.4],[-8.6,24.6]],[[32.2,9.6],[29.4,12.6],[25,16.8],[20,20.6],[15,23.4],[11.8,24.6]]]
    for(const line of rim)for(let i=1;i<line.length;i++){const g=F(L(...line[i-1]),L(...line[i])),q=[g.at(-.15,.4),g.at(g.long+.15,.4),g.at(g.long+.15,-.4),g.at(-.15,-.4)];u({ink:'#a99a7c',kind:ASHLAR},()=>k.solid(q,-6,1.35));loose('#5f5a50',PLAIN,()=>k.beam([g.at(-.2)[0],1.45,g.at(-.2)[1]],[g.at(g.long+.2)[0],1.45,g.at(g.long+.2)[1]],1.05,.24))}
    for(const s of [-8.4,11.6]){u({ink:'#a99a7c',kind:ASHLAR},()=>k.solid(box(s-1,s+1,22.6,26),-6,1.9));loose('#5f5a50',PLAIN,()=>k.solid(box(s-1.15,s+1.15,22.45,26.15),1.9,2.12));sphinx(s,24.3,2.12)}
    for(let i=0;i<30;i++){const y=.45-i*.19,t=13.8+i*.42,w=Math.max(0,Math.min(1,(i-6)/10));u({ink:i%2?'#c4b592':'#bcad8b',kind:ASHLAR},()=>k.solid(box(-7.4-(1-w)*5,10.6+(1-w)*5,t,t+.46),y-.6,y))}
    for(const s of [-7.7,10.9])u({ink:'#b3a483',kind:ASHLAR},()=>k.solid(box(s-.4,s+.4,20,26.4),-6,-1.2))
    u({ink:'#d2c6aa',kind:PAVING},()=>k.lid([[-28.6,8],[-28.6,9.8],[-25.6,13],[-22,16.6],[-19,18.8],[-13,13.8],[16,13.8],[22,18.4],[25,16],[29,12.2],[31.8,9.8],[31.8,8]].map(q=>L(...q)),.56))
  })
  /** A sphinx lying on its pedestal, its head towards the river. */
  function sphinx(s,t,y){const {L}=WP,q=(a,b)=>L(s+a,t+b),ink='#8f856f';loose(ink,PLAIN,()=>{const [bx,bz]=q(0,-.75),[cx,cz]=q(0,.55),[hx,hz]=q(0,.85);k.solid(WP.box(s-.42,s+.42,t-1.4,t+.7),y,y+.55);k.cone(bx,bz,.5,.42,y+.45,y+1,9);k.cone(cx,cz,.44,.3,y+.5,y+1.35,9);k.cone(hx,hz,.24,.27,y+1.35,y+1.62,9);k.cone(hx,hz,.27,.1,y+1.62,y+1.9,9);for(const e of [-.28,.28])k.solid(WP.box(s+e-.13,s+e+.13,t+.6,t+1.5),y,y+.28)})}

  // The New Palace between the two, and its three wings around the lilac court.
  function newPalace(){
    const {W,box,L,at}=NP,PALE='#ece8dd',END=[[0,14.35],[.22,15],[.62,17.2],[1,20.2]],LINK=[[0,11.6],[.28,12.6],[1,16]],MID=[[0,14.2],[.25,15.4],[.6,18],[1,21.2]]
    const eave=(f,y,h=.7,o=.55)=>loose(WHITE,PLAIN,()=>{block(f,-.05,f.long+.05,y-h-.45,y-h-.25,.14);block(f,-.05,f.long+.05,y-h,y-.2,.2);block(f,-o,f.long+o,y-.2,y,o)})
    // The garden front: a hall with eight columns, links with five arches, corner houses.
    const f=W('w',-13.5,11.6,-6),c=f.long/2,bay=3.04,arches=[-3,-2,-1,0,1,2,3].map(q=>c+q*bay)
    wall(f,14.1,glass(f,arches.flatMap(q=>[[q,4.9,1.7,4.4,'round'],[q,10.5,1.3,1.3]])),{ink:PALE});plinth(f,4.7);loose(SAND,PLAIN,()=>{for(let i=0;i<8;i++){const [x,z]=f.at(c+(i-3.5)*bay,.75);block(f,c+(i-3.5)*bay-.6,c+(i-3.5)*bay+.6,3,4.8,1.35);k.column(x,z,.42,4.8,12.1,{n:14})}block(f,.2,f.long-.2,12.1,12.5,1.3);block(f,.2,f.long-.2,12.5,13.4,1.15);block(f,-.2,f.long+.2,13.4,13.75,1.55);block(f,-.4,f.long+.4,13.75,14.1,1.8)})
    u({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<4;i++)k.solid(box(-8-i*.4,-5.8,-12.6-i*.3,10.7+i*.3),3,4.5-i*.22)})
    for(const a of [-13.5,11.6]){const h=a<0?W('n',-6,-2.2,a):W('s',-6,-2.2,a);wall(h,14.1,[],{ink:PALE});eave(h,14.2)}
    for(const [a,b] of [[-30.4,-13.5],[11.7,28.7]]){const g=W('w',a,b,-2.2),w=g.long/2;wall(g,11.4,glass(g,[-6.5,-3.25,0,3.25,6.5].map(q=>[w+q,4.9,1.75,4.2,'round'])),{ink:WHITE});plinth(g,4.7);eave(g,11.6);loose('#cfc6b2',PLAIN,()=>{for(const q of [-8.1,-4.9,-1.6,1.6,4.9,8.1])block(g,w+q-.3,w+q+.3,4.7,10.4,.12)})}
    for(const [a,b] of [[-42.5,-30.4],[28.7,41]]){const g=W('w',a,b,-2.6),w=g.long/2;wall(g,14.2,glass(g,[-3.4,0,3.4].flatMap(q=>[[w+q,4.9,1.7,4.2,'round'],[w+q,10.6,1.2,1.3]])),{ink:PALE});plinth(g,4.7);eave(g,14.4);loose(SAND,PLAIN,()=>{for(const q of [-5.3,-1.7,1.7,5.3]){const [x,z]=g.at(w+q,.3);block(g,w+q-.45,w+q+.45,4,5,.75);k.column(x,z,.3,5,11.6,{n:12})}block(g,0,g.long,11.6,12.3,.65)})
      const o=a<0?W('n',-2.6,10.8,a):W('s',-2.6,10.8,b),i=a<0?W('s',-2.6,-2.2,b):W('n',-2.6,-2.2,a);wall(o,14.2,glass(o,[2.6,6.7,10.8].flatMap(q=>[[q,5.6,1.15,2.4],[q,10.4,1.15,1.7]])),{ink:PALE});eave(o,14.4);wall(i,14.2,[],{ink:PALE})
      const j=W('e',a,b,10.8);wall(j,14.2,[],{ink:PALE,y0:10});eave(j,14.4)
      taper(NP,[-3.2,11.4,a-.6,b+.6],[2.4,5.8,(a+b)/2-1.6,(a+b)/2+1.6],END);for(const [d,p,q,r] of [['w',a,b,-2.6],['e',a,b,10.8],[a<0?'n':'s',-2.6,10.8,a<0?a:b]]){const h=W(d,p,q,r);lucarne(h,h.long/2,15.7,END,5.4,.6)}chimney(NP,4.1,(a+b)/2-1.7,19.4,22.3);chimney(NP,4.1,(a+b)/2+1.7,19.4,22.3)}
    // The attic with the clock turret.
    u({ink:'#efece2',kind:PLASTER},()=>k.solid(box(-7,-3,-9.4,7.5),13.9,17.4));loose(WHITE,PLAIN,()=>k.solid(box(-7.3,-3,-9.7,7.8),17.4,17.75));const a=W('w',-9.4,7.5,-7);loose('#3a434c',DARK,()=>{for(const q of [-6.6,-3.4,3.4,6.6])block(a,8.45+q-.4,8.45+q+.4,15,16.2,.03)})
    u({ink:'#efece2',kind:PLASTER},()=>k.solid(box(-6.9,-4.5,-2.2,.3),17.6,22.4));loose(WHITE,PLAIN,()=>{k.solid(box(-7.2,-4.2,-2.5,.6),22.4,22.75);for(const q of [-2.2,.3])k.solid(box(-7.1,-6.6,q-.25,q+.25),17.7,22.4)});taper(NP,[-7.1,-4.3,-2.4,.5],[-5.75,-5.65,-1,-.9],[[0,22.7],[.5,23.3],[1,24.6]],COPPER,GREEN)
    {const t=W('w',-2.2,.3,-6.9),q=(r,w,o)=>spot(t,1.25+Math.sin(r)*w,o,20.6+Math.cos(r)*w);loose('#f4f2ea',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>q(-i/10*Math.PI,.85,.06))));loose('#3a3a38',PLAIN,()=>{arch(t,1.25,20.6,20.6,.8,.1,.1,20,0,360);k.beam(q(.9,0,.12),q(.9,.5,.12),.1,.04);k.beam(q(3.9,0,.13),q(3.9,.72,.13),.07,.04);for(let i=0;i<12;i++)k.beam(q(i*Math.PI/6,.6,.09),q(i*Math.PI/6,.75,.09),.07,.03)})}
    // The great roof with its glass dome, the roofs of the links.
    taper(NP,[-6.8,14.1,-14.3,12.4],[-2,8.6,-8.8,7.4],MID);loose('#3f464f',SLATE,()=>k.lid(box(-2,8.6,-8.8,7.4),21.2));loose('#c9c5b8',PLAIN,()=>{const q=box(-2.1,8.7,-8.9,7.5);q.forEach((v,i)=>{const n=q[(i+1)%4];k.beam([v[0],21.3,v[1]],[n[0],21.3,n[1]],.3,.24)})})
    {const [x,z]=L(3,-.8);loose('#dcd8cb',PLAIN,()=>k.cone(x,z,2.5,2.5,21.1,21.6,20));loose('#9fb9b6',PLAIN,()=>{k.cone(x,z,2.35,1.6,21.6,22.3,20);k.cone(x,z,1.6,.1,22.3,22.7,20)})}
    for(const [p,q] of [[-31,-12.6],[10.7,29.4]]){roof([[at(-2.9,p,11.6),at(-2.9,q,11.6),at(4.1,q,16),at(4.1,p,16)],[at(11.6,p,11.6),at(11.6,q,11.6),at(4.1,q,16),at(4.1,p,16)]]);loose(COPPER,PLAIN,()=>k.beam(at(4.1,p,16.02),at(4.1,q,16.02),2.6,.14));const w=(p+q)/2,h=W('w',p,q,-2.2),g=W('e',p,q,11)
      for(const e of [-5.4,-1.8,1.8,5.4]){lucarne(h,h.of(w+e),12.7,LINK,7,.7);lucarne(g,g.of(w+e),12.7,LINK,7.5,.6)}for(const e of [-5,0,5])chimney(NP,4.1,w+e,15.4,17.6,.42)}

    // The court side and the two long wings: three storeys on the lower ground.
    const rowsOf=(h,at,o={})=>glass(h,at.flatMap(q=>[[q,2.3,1.05,1.7],[q,5.4,1.1,2.2],...o.high===false?[]:[[q,o.top??8.9,1.1,o.tall??1.55]]])),even=(n,L,m=1.7)=>Array.from({length:n},(_,i)=>m+(L-2*m)*i/(n-1))
    for(const [p,q] of [[-29.2,-13.5],[11.7,27.2]]){const h=W('e',p,q,11);wall(h,11.4,rowsOf(h,even(6,h.long)),{ink:WHITE});eave(h,11.6);band(h,4.7,.2)}
    {const h=W('e',-13.5,11.8,13.4),w=h.long/2;wall(h,14,[...glass(h,[-10,-6.7,-3.35,0,3.35,6.7,10].flatMap(q=>[...Math.abs(q)<1?[]:[[w+q,2.2,1.2,1.9]],[w+q,5.3,1.6,3.9,'round'],[w+q,10.6,1.3,1.4]])),...door(h,w,1.5,1.7,3)],{ink:PALE});eave(h,14.2);band(h,4.8,.24);loose(SAND,PLAIN,()=>{for(const q of [-11.8,-8.35,-5,-1.7,1.7,5,8.35,11.8])block(h,w+q-.32,w+q+.32,4.9,12.6,.14)});for(const [d,v] of [['n',-13.5],['s',11.8]]){const g=W(d,11,13.4,v);wall(g,14,[],{ink:PALE});eave(g,14.2)}
      for(const q of [-8,-4,0,4,8])lucarne(h,w+q,15.9,MID,5.5,.7)}
    for(const [t0,t1,m0,m1,inner] of [[-42.3,-29.2,-42.9,-28.6,'s'],[27.2,40.5,26.8,41.2,'n']]){
      const outer=inner==='s'?'n':'s',ti=inner==='s'?t1:t0,to=inner==='s'?t0:t1,mi=inner==='s'?m1:m0,mo=inner==='s'?m0:m1,cr=(t0+t1)/2
      for(const [s0,s1] of [[10.8,29.7],[52.5,72.2]]){const g=W(inner,s0,s1,ti),h=W(outer,s0,s1,to);wall(g,11.4,rowsOf(g,even(6,g.long)),{ink:WHITE});wall(h,11.4,rowsOf(h,even(6,h.long)),{ink:WHITE});for(const e of [g,h]){eave(e,11.6);band(e,4.7,.2)}}
      const g=W(inner,29.7,52.5,mi),h=W(outer,29.7,52.5,mo),w=g.long/2;for(const e of [g,h]){const own=even(7,e.long,1.9);wall(e,13.9,[...glass(e,own.flatMap((q,i)=>[...e===g&&i===3?[]:[[q,2.3,1.05,1.7]],[q,5.4,1.15,2.5],[q,9.6,1.1,1.9]])),...e===g?door(e,w,1.4,1.4,2.7):[]],{ink:PALE});eave(e,14.1);band(e,4.7,.24)}
      loose(SAND,PLAIN,()=>{for(const q of [-1.5,1.5]){const [x,z]=g.at(w+q,1);k.column(x,z,.22,1.6,4.5,{n:10})}block(g,w-2,w+2,4.5,4.9,1.4);block(g,w-2.1,w+2.1,4.9,5.05,1.55)})
      for(const s of [29.7,52.5])for(const [q,r] of [[mi,ti],[mo,to]]){const [lo,hi]=[Math.min(q,r),Math.max(q,r)],e=W(s<40?'w':'e',lo,hi,s);wall(e,13.9,[],{ink:PALE})}
      const e=W('e',t0,t1,72.2);wall(e,11.4,rowsOf(e,even(4,e.long,2.2)),{ink:WHITE});eave(e,11.6);band(e,4.7,.2)
      // Roofs of the wing: a broad copper ridge, the middle house higher, a row of dormers.
      for(const [s0,s1] of [[9,31],[51,66.6]]){roof([[at(s0,t0-.6,11.6),at(s1,t0-.6,11.6),at(s1,cr,16),at(s0,cr,16)],[at(s0,t1+.6,11.6),at(s1,t1+.6,11.6),at(s1,cr,16),at(s0,cr,16)]]);loose(COPPER,PLAIN,()=>k.beam(at(s0,cr,16),at(s1,cr,16),3,.2))}
      roof([[at(66.6,t0-.6,11.6),at(72.8,t0-.6,11.6),at(66.6,cr,16)],[at(66.6,t1+.6,11.6),at(72.8,t1+.6,11.6),at(66.6,cr,16)],[at(72.8,t0-.6,11.6),at(72.8,t1+.6,11.6),at(66.6,cr,16)]])
      taper(NP,[29.1,53.1,m0-.6,m1+.6],[35.5,46.7,cr,cr],[[0,14.05],[.25,15],[1,19.2]]);loose(COPPER,PLAIN,()=>k.beam(at(35.5,cr,19.2),at(46.7,cr,19.2),2.4,.2))
      for(const d of [inner,outer]){const t=d===inner?ti:to;for(const [s0,s1,n] of [[10.8,29.7,4],[52.5,72.2,4]]){const z=W(d,s0,s1,t);for(const q of even(n,z.long,3.6))lucarne(z,q,12.7,LINK,7.2,.6,{ink:'#a9c4b7',cap:GREEN})}const z=W(d,29.7,52.5,d===inner?mi:mo);for(const q of [-5.4,0,5.4])lucarne(z,w+q,15.2,[[0,14.05],[.25,15],[1,19.2]],7.7,.6)}
      for(const s of [15.5,20.5,25.5,56.5,61.5,66])chimney(NP,s,cr,15.4,17.7,.45);for(const s of [36.5,41.1,45.7])chimney(NP,s,cr,18.5,20.8,.5)
    }
  }
  item(['New Palace','Neues Palais'],['Christian Friedrich Schuricht built it by 1826 where the old Renaissance castle had burned down in 1818. Towards the garden it takes up the roofs and columns of the two older palaces; its court side is plain and classical.','Christian Friedrich Schuricht baute es bis 1826 an der Stelle des alten Renaissanceschlosses, das 1818 abgebrannt war. Zum Garten nimmt es Dächer und Säulen der beiden älteren Palais auf, die Hofseite ist schlicht klassizistisch.'],newPalace)

  // Curved walks that join the New Palace with the wings of the older ones.
  item(['Curved walks','Bogengänge'],['Quarter circles with blind arches and a walk on top lead from the New Palace to the wings. A carriage gate opens in the southern one.','Viertelkreise mit Blendbögen und einem Gang auf dem Dach führen vom Neuen Palais zu den Flügeln. Im südlichen öffnet sich ein Tor für Wagen.'],()=>{
    for(const [cx,cz,r0,r1,a0,a1,tail] of [[-3,52.4,11.6,15.3,0,-90,[52.4,61]],[-4.5,-56.8,14.6,18.2,180,270,[-62.6,-56.8]]]){
      const P=(r,a)=>[cx+Math.sin(a/57.2958)*r,cz-Math.cos(a/57.2958)*r],n=8,a=i=>a0+(a1-a0)*i/n,north=tail[0]<0
      const outer=[...Array.from({length:n+1},(_,i)=>P(r1,a(i)))],inner=[...Array.from({length:n+1},(_,i)=>P(r0,a(i)))],end=north?tail[0]:tail[1];outer.push([cx-r1,end]);inner.push([cx-r0,end])
      const ring=[...outer,...[...inner].reverse()].map(q=>NP.L(...q)),flip=north?ring:[...ring].reverse();u({ink:'#a69c8a',kind:PAVING},()=>k.lid(flip,8.7))
      for(const [line,out] of [[outer,true],[inner,false]])for(let i=1;i<line.length;i++){const p=NP.L(...line[i-1]),q=NP.L(...line[i]),f=north===out?F(q,p):F(p,q),c=f.long/2,gate=!north&&i===line.length-1
        wall(f,9.6,gate?door(f,c,1.6,3.2,5,'round','dark'):f.long>1.9?glass(f,[[c,4.8,1.15,2.5,'round']]):[],{ink:WHITE});band(f,8.4,.35,.26,SAND);band(f,9.5,.16,.1,SAND);loose(SAND,PLAIN,()=>block(f,-.15,.15,3.4,8.4,.12))}
    }
  })

  // The pleasure garden: basin with its jet, hedges low around the lawns, beds like flowers.
  item(['Pleasure garden','Lustgarten'],['The garden between the palaces, with a fountain in a basin of four leaves. Around it stand palms and citrus trees in tubs in summer.','Der Garten zwischen den Palais, mit einer Fontäne im Becken aus vier Blättern. Im Sommer stehen Palmen und Zitrusbäume in Kübeln ringsum.'],()=>{
    const y=ground(...FOUNTAIN),[x,z]=FOUNTAIN,quarter=e=>{const lobe=(c,d,from)=>Array.from({length:9},(_,i)=>{const a=(from+i*11.25)/57.2958;return [c+Math.cos(a)*4.3*e,d+Math.sin(a)*4.3*e]});return [...lobe(7.7*e,0,0),[8*e,7.2*e],[4.3*e,7.2*e],...lobe(0,7.7*e,0)].filter(([a,b],i)=>i<11||b>7.8*e)}
    const shape=e=>[0,1,2,3].flatMap(n=>quarter(e).map(([a,b])=>{for(let i=0;i<n;i++)[a,b]=[-b,a];return G.L(a+.4,b)})),o=shape(1),n=shape(.955),m=o.length
    loose('#d6cdb9',PLAIN,()=>o.forEach((q,i)=>{const j=(i+1)%m,[a,b,c,d]=[q,o[j],n[j],n[i]],P=(v,h)=>[v[0],h,v[1]];if(Math.hypot(a[0]-b[0],a[1]-b[1])<.02)return;k.quad(P(b,y-.3),P(a,y-.3),P(a,y+.35),P(b,y+.35));up([P(a,y+.35),P(b,y+.35),P(c,y+.35)]);up([P(a,y+.35),P(c,y+.35),P(d,y+.35)]);k.quad(P(d,y+.35),P(c,y+.35),P(c,y+.05),P(d,y+.05))}))
    loose('#57707a',PLAIN,()=>{for(let i=0;i<m;i++){const a=n[i],b=n[(i+1)%m];if(Math.hypot(a[0]-b[0],a[1]-b[1])>.02)up([[a[0],y+.2,a[1]],[b[0],y+.2,b[1]],[x,y+.2,z]])}})
    loose('#c3bba8',PLAIN,()=>k.cone(x,z,.6,.4,y,y+.6,10));loose('#e8f0f1',PLAIN,()=>{k.cone(x,z,.16,.3,y+.6,y+5.6,8);k.cone(x,z,.3,.05,y+5.6,y+7.6,8);for(let i=0;i<14;i++){const a=i*.45,r=.35+(i%4)*.16;k.cone(x+Math.cos(a)*r,z+Math.sin(a)*r,.13,.03,y+.2,y+5-(i%5)*.8,5)}})
    // A scalloped ribbon of silver leaves, and box along the round lawn.
    const line=(list,ink,w,h)=>loose(ink,LEAVES,()=>{for(let i=1;i<list.length;i++){const [a,b]=[list[i-1],list[i]].map(q=>G.L(...q)),e=ground(...a);k.beam([a[0],e+h/2,a[1]],[b[0],e+h/2,b[1]],w,h)}}),turn=(c,d,r,from=0,to=360,n=48)=>Array.from({length:n+1},(_,i)=>{const a=(from+(to-from)*i/n)/57.2958;return [c+Math.cos(a)*r,d+Math.sin(a)*r]})
    line(Array.from({length:101},(_,i)=>{const a=i/50*Math.PI,r=15.6+2.6*Math.abs(Math.sin(a*5));return [.4+Math.cos(a)*r,Math.sin(a)*r]}),'#a9b79c',.45,.3)
    // Low box along the edges of the four great lawns.
    for(const s of [-1,1])for(const t of [-1,1]){const a=s<0?-38.9:36.6,b=t<0?-37:35.6,c=s<0?-3.4:5,e=t<0?-4.6:4.2,lo=Math.asin(Math.abs(e)/29.4),hi=Math.acos(Math.abs(c-.5)/29.4),round=Array.from({length:15},(_,i)=>{const w=lo+(hi-lo)*i/14;return [.5+s*Math.cos(w)*29.4,t*Math.sin(w)*29.4]})
      line([[a,e],...round,[c,b],[a-s*2.5,b],[a,b-t*2.5],[a,e]],'#4f6a3a',.4,.36)}
    for(const [a,b] of [[-28.5,-28.5],[28.5,-27.5],[-28.5,28],[28.5,26.5]]){const [cx,cz]=G.L(a,b),h=ground(cx,cz);loose('#a8583f',LEAVES,()=>k.cone(cx,cz,1.1,.7,h-.1,h+.4,10));for(let i=0;i<4;i++){const e=i*Math.PI/2+.74+Math.PI/4,P=(r,s)=>[cx+Math.cos(e+s)*r,cz+Math.sin(e+s)*r],q=[P(1.3,0),P(2.9,.36),P(5,.1),P(5,-.1),P(2.9,-.36)];loose('#b0a0a8',LEAVES,()=>k.solid([...q].reverse(),h-.1,h+.26,{under:false}))}}
    for(const c of ROUNDS){const [cx,cz]=G.L(c,0),h=ground(cx,cz);loose('#d2ab54',LEAVES,()=>k.cone(cx,cz,2.9,2.2,h-.1,h+.4,18));loose('#7b4a5a',LEAVES,()=>{for(let i=0;i<5;i++){const a=i*1.2566;k.beam([cx,h+.42,cz],[cx+Math.cos(a)*2.2,h+.42,cz+Math.sin(a)*2.2],.6,.2)}});line(turn(c,0,4.6),'#4f6a3a',.4,.36)}
    for(const [c,d,a,b] of [[0,-58,25,155],[2,58,205,335]])line(turn(c,d,14.6,a,b,20),'#a9b79c',.45,.3)
    // Long white benches bent around the four seats.
    for(const [i,[c,d]] of SEATS.entries()){const a=[225,315,135,45][i],q=turn(c,d,5,a-55,a+55,9).map(o=>G.L(...o)),h=ground(...G.L(c,d));loose('#f4f2ec',WOOD,()=>{for(let j=1;j<q.length;j++){k.beam([q[j-1][0],h+.45,q[j-1][1]],[q[j][0],h+.45,q[j][1]],.5,.08);k.beam([q[j-1][0],h+.85,q[j-1][1]],[q[j][0],h+.85,q[j][1]],.08,.5)}for(const o of q)k.beam([o[0],h,o[1]],[o[0],h+1.1,o[1]],.1,.1)})}
    // Tubs with palms and citrus trees along the front of the New Palace, and before the porches.
    const tub=(x,z,palm)=>{const h=ground(x,z);loose('#6f8a6d',WOOD,()=>k.solid(arc(x,z,.55,45,405,4).reverse(),h,h+.75));if(palm){loose('#7a6246',WOOD,()=>k.cone(x,z,.16,.12,h+.7,h+2.8,6));loose('#5f7f43',LEAVES,()=>{for(let i=0;i<9;i++){const a=i*.698,d=[Math.cos(a),Math.sin(a)];k.beam([x,h+2.75,z],[x+d[0]*.9,h+3.35,z+d[1]*.9],.28,.05);k.beam([x+d[0]*.9,h+3.35,z+d[1]*.9],[x+d[0]*1.75,h+2.7,z+d[1]*1.75],.2,.05)}})}else p.tree(x,z,{y:h+.6,h:2.4,ink:'#486b3a'})}
    for(const t of [-26,-20,18,24])tub(...NP.L(-7.2,t),true);for(const t of [-11,-8,-5,3,6,9])tub(...NP.L(-13,t),false);for(const [A,t] of [[WATER,20],[HILL,20]])for(const s of [-13,-9.5,9.5,13])tub(...A.L(s,t),s%2)
  })
  // Benches, visitors, and a pillared bowl in each half of the lilac court.
  for(const [A,s,t] of [[WATER,3,19],[WATER,-5,21],[HILL,-2,20.5],[HILL,7,23],[NP,-14,2],[NP,-16,-6],[NP,24,1],[NP,40,-3],[WP,-6,12],[WP,8,11.5],[WP,-40,8],[WP,50,8.4]])p.person?.(...A.L(s,t))
  for(const [a,b] of [[27.5,-13.5],[27.5,11.5],[58,-13.5],[58,11.5]]){const [x,z]=NP.L(a,b),y=ground(x,z);loose('#cfc4ab',PLAIN,()=>{k.cone(x,z,.5,.3,y-.1,y+.5,10);k.cone(x,z,.18,.18,y+.5,y+1.1,8);k.cone(x,z,.2,.7,y+1.1,y+1.5,12)});loose('#a4556a',LEAVES,()=>k.cone(x,z,2,1.8,y-.1,y+.18,14))}
}
const inside=([x,z])=>{const [a,b]=NP.own(x,z),[c,d]=WP.own(x,z),[e,f]=BP.own(x,z);return a>-25&&a<76&&b>-66&&b<64||c>-78&&c<80&&d>-20&&d<12||e>-74&&e<84&&f>-11&&f<17}
const HOUSE=['#ebe4d2',PLASTER]
export const castle=surveyed({
  id:'pillnitz',name:['Pillnitz Palace','Schloss Pillnitz'],place:['Germany','Deutschland'],spot:[13.8707,51.00859],zero:112,survey:330,reach:330,park:200,office:'sn',more,sea:{y:RIVER,ink:'#46606a'},
  level:[[STEPS,(x,z)=>{const v=WP.own(x,z)[1];return v<27?Math.min(-.3,.1-(v-13.6)*.46)-1.4:-8}],[WHARF,.4],[ELBE,(x,z,y)=>y<-3.7?-7.5:y]],
  woods:[250,.06],clear:(x,z)=>{const [u,v]=WP.own(x,z);return u>-31&&u<34&&v>2&&v<40||inside([x,z])},sun:[225,38],
  look:{loose:true,wall:HOUSE,trim:'#d8cdb4',windows:{wide:1,high:1.5,every:3.4,story:3.1},openings:(k,ground,data)=>{for(const b of data){const q=b.foot[0];if(q&&inside([q.reduce((s,o)=>s+o[0]/q.length,0),q.reduce((s,o)=>s+o[1]/q.length,0)]))b.skip=true}return []}},
  home:[[-45,4,-20],222,26,215],mini:{view:[[-34,0,-28],222,33,330],foot:-5},table:[-35,-28,150,14],
  about:['Outlines, roofs and ground come from the official 3D survey of Saxony, the ways and lawns from its aerial picture. The fronts are drawn by hand after 26 aerial photographs: their cameras were solved with the survey, so that walls could be turned upright and measured. The painted Chinese scenes under the eaves, the leaves of the columns and the sphinxes are simplified. Parts of the court fronts of the New Palace and the back of the Hillside Palace are estimates from distant photographs. The houses of the estate around are measured, their windows are added by rule. The camellia with its glass house and the pavilions of the park are not drawn, nor are the rooms.','Umrisse, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von Sachsen, Wege und Rasen aus ihrem Luftbild. Die Fronten sind von Hand nach 26 Luftbildern gezeichnet: Ihre Kameras wurden mit der Vermessung berechnet, sodass sich Wände aufrichten und messen ließen. Die gemalten chinesischen Szenen unter der Traufe, die Blätter der Säulen und die Sphinxen sind vereinfacht. Teile der Hoffronten des Neuen Palais und die Rückseite des Bergpalais sind Schätzungen nach fernen Aufnahmen. Die Häuser des Gutes ringsum sind vermessen, ihre Fenster nach Regeln ergänzt. Die Kamelie mit ihrem Glashaus und die Pavillons des Parks sind nicht gezeichnet, ebenso die Räume.'],
  stages:[[2025,['Today','Heute'],['The two palaces of Augustus the Strong, their wings and the New Palace around the pleasure garden.','Die beiden Palais Augusts des Starken, ihre Flügel und das Neue Palais um den Lustgarten.']]],
  sights:[
    [['The palace on the river','Das Schloss am Fluss'],WP.at(2,0,5),214,14,120],
    [['River stairs with sphinxes','Elbtreppe mit Sphinxen'],WP.at(2,14,2),205,14,52],
    [['Portico of the Riverside Palace','Portikus des Wasserpalais'],WATER.at(0,12,10),62,14,44,undefined,[70,40]],
    [['Hillside Palace','Bergpalais'],HILL.at(0,10,10),214,14,72],
    [['Chinese figures under the eaves','Chinesen unter der Traufe'],HILL.at(9,12,11),205,-6,19],
    [['New Palace','Neues Palais'],NP.at(-4,-1,10),318,16,80,undefined,[290,38]],
    [['Lilac court','Fliederhof'],NP.at(30,-1,6),132,26,90,undefined,[150,42]],
    [['Pleasure garden','Lustgarten'],[-41,4,-36],225,38,130],
    [['Side wing under copper','Seitenflügel mit Kupferdach'],WP.at(-54,-6,9),200,12,52]
  ],
  story:[
    ['A manor stood at Pillnitz in the Middle Ages, and later a Renaissance castle. Augustus the Strong gave the estate to his mistress, Countess Cosel, and took it back after her fall.','In Pillnitz stand im Mittelalter ein Herrensitz, später ein Renaissanceschloss. August der Starke schenkte das Gut seiner Mätresse, der Gräfin Cosel, und nahm es nach ihrem Sturz zurück.'],
    ['From 1720 Matthäus Daniel Pöppelmann, the architect of the Zwinger, built a pleasure palace by the river in what was taken for Chinese style, and by 1724 its twin on the side of the hill. Guests came up the Elbe in gondolas and landed at the stairs with the sphinxes.','Ab 1720 baute Matthäus Daniel Pöppelmann, der Architekt des Zwingers, am Fluss ein Lustschloss in der Art, die man für chinesisch hielt, und bis 1724 dessen Gegenstück auf der Bergseite. Die Gäste kamen mit Gondeln die Elbe herauf und landeten an der Treppe mit den Sphinxen.'],
    ['Later in the 18th century the Saxon court made Pillnitz its summer residence, and wings were added from 1788 to 1791. In August 1791 Emperor Leopold II and King Frederick William II of Prussia met here and declared that the fate of the French king concerned all monarchs.','Später im 18. Jahrhundert machte der sächsische Hof Pillnitz zu seiner Sommerresidenz, von 1788 bis 1791 kamen Flügel hinzu. Im August 1791 trafen sich hier Kaiser Leopold II. und König Friedrich Wilhelm II. von Preußen und erklärten, das Schicksal des französischen Königs gehe alle Monarchen an.'],
    ['The old castle burned in 1818. In its place Christian Friedrich Schuricht set the New Palace, which closes the garden with a hall behind columns and a clock turret. Museums have used the palaces since the Second World War, today for arts and crafts and for the history of the palace.','1818 brannte das alte Schloss. An seine Stelle setzte Christian Friedrich Schuricht das Neue Palais, das den Garten mit einem Saal hinter Säulen und einem Uhrturm schließt. Seit dem Zweiten Weltkrieg nutzen Museen die Palais, heute für Kunsthandwerk und für die Geschichte des Schlosses.']
  ],
  sources:[['Dresden und Sachsen: Schloss Pillnitz','https://www.dresden-und-sachsen.de/dresden/pillnitz_schloss.htm'],['Statistik Dresden: Schloss Pillnitz in Zahlen','https://statistik-dresden.de/archives/4078'],['TU Dresden: Pillnitz, Schloss und Park','https://tu-dresden.de/gsw/phil/ikm/kuge/ressourcen/dateien/rund/kunstgeschichte_dresden/17_pillnitz_schloss_und_park']]
})
