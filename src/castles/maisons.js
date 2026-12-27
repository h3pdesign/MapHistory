import {pave,surveyed} from './survey.js'
import {face,mason} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {parts} from './palace.js'
import {ASHLAR,CLOTH,EARTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs to the north-east along the fronts, v to the
// Seine, 0 the middle of the house. 0 is 35 m above the sea: the court lies there, the moat at -6, the garden terrace at -2.
// Nearly everything is a mirror image: s is -1 in the south-west, 1 in the north-east, and all is written for s = 1.
const V=turned(1.75,1.68,38.9),P=V.P,SIDES=[-1,1]
const STONE='#e4d0a5',TRIM='#eadab5',WORN='#c9bda0',SLATES='#62666a',LEAD='#8b949b',WHITE='#efece2',GOLD='#d9ad42',BLACK='#33373b',GRAVEL='#d6cbb2',YEW='#3b5531'
const EAVE=17,FLOOR=9.75,MOAT=-6.05
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-84,2],[-17,-80],[77,-4],[11,78]]]
const story=(name,text)=>({item:{name,text}})
const box=(s,a,v0,b,v1)=>s>0?V.box(a,v0,b,v1):V.box(-b,v0,-a,v1)
const ring=(s,list)=>V.ring(s>0?list:list.map(([u,v])=>[-u,v]).reverse())
/** A face from [u0, v0] to [u1, v1] as seen from outside for s = 1, mirrored for s = -1; m(t) gives the place t metres from its start. */
const front=(s,u0,v0,u1,v1)=>{const f=s>0?face(P(u0,v0),P(u1,v1)):face(P(-u1,v1),P(-u0,v0));return Object.assign(f,{m:t=>s>0?t:f.long-t})}

function more(k,ground,p,data){
  const yard=(a,b,c,d)=>pave(data,V.box(a,b,c,d));yard(-21,-66,21,-18);yard(-52,-33.5,52,-27);yard(-52,24,52,52);yard(-52,-66,-46,52);yard(46,-34,51,52)
  k.using({ink:STONE,kind:PLAIN},()=>{
    const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#454b50'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),q=parts(k,m,{stone:TRIM,pale:'#d2c095'}),t=tools(k,m,o,q)
    for(const s of SIDES){pavilion(k,m,o,q,t,s);wing(k,m,o,q,t,s);range(k,m,o,q,t,s)}
    middle(k,m,o,q,t);lantern(k,m,o,q,t);moat(k,m,o,q,t);garden(k,m,o,q,t,ground);k.using({loose:true},()=>grille(k,m,o,q,t,ground))
  })
}

function tools(k,m,o,q){
  const {loose,block}=m,{spot,strips,lines}=o
  const G={cross:[.62],panes:4,rim:0,post:.12,sill:false,ink:WHITE,deep:.35}
  /** Windows of the ground floor and the main floor, with their frames and the hoods on brackets above. */
  const low=(f,us)=>us.flatMap(u=>{loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*.93-.12,u+e*.93+.12,3.05,7.75,.1);block(f,u-1.05,u+1.05,7.5,7.75,.12);block(f,u-1.1,u+1.1,2.95,3.15,.16)});return o.cross(f,u,3.15,1.62,4.3,G)})
  const high=(f,us)=>us.flatMap(u=>{loose(TRIM,PLAIN,()=>{for(const e of [-1,1]){block(f,u+e*.92-.11,u+e*.92+.11,10.25,14.05,.09);block(f,u+e*1.2-.13,u+e*1.2+.13,13.2,14.4,.26,-.1,.08)}block(f,u-1.4,u+1.4,14.4,14.62,.42,-.1,.25);block(f,u-1.05,u+1.05,14,14.4,.1)});return o.cross(f,u,10.3,1.6,3.75,G)})
  const cellar=(f,us,y=.75)=>us.flatMap(u=>m.lights(f,u,y,{n:1,w:1,h:.75,kind:'segment',over:false,sill:false,back:'dark',deep:.5}))
  /** Doric pilasters below, Ionic ones above, each at its place. */
  const orders=(f,us,{from=2.5,top=true,w=.86}={})=>{strips(f,us,from,8.05,{w,out:.18,ink:TRIM});loose(TRIM,PLAIN,()=>{for(const u of us)block(f,u-w*.75,u+w*.75,1.4,from,.26)});if(!top)return;strips(f,us,FLOOR+.75,15.4,{w:w*.92,out:.17,ink:TRIM});loose(TRIM,PLAIN,()=>{for(const u of us){block(f,u-w*.7,u+w*.7,FLOOR+.1,FLOOR+.75,.24);for(const e of [-1,1])block(f,u+e*w*.5-.13,u+e*w*.5+.13,14.85,15.2,.32)}})}
  const pair=(...us)=>us.flatMap(u=>[u-.56,u+.56])
  /** The beam with its frieze of grooved blocks between the storeys, a and b: 1 where the end stands out around a corner. */
  const doric=(f,{a=1,b=1,y=8.05,every=1.18}={})=>loose(TRIM,PLAIN,()=>{
    const e=(v,h,x,l=x)=>block(f,-x*a,f.long+x*b,y+v,y+v+h,x,-.1,l);e(0,.42,.2);e(.42,.1,.28);e(1.12,.14,.4,.28);e(1.26,.2,.72,.7);e(1.46,.2,.86,.72)
    const n=Math.max(1,Math.round(f.long/every));for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;for(const d of [-.17,0,.17])block(f,u+d-.065,u+d+.065,y+.52,y+1.12,.25);block(f,u-.3,u+.3,y+1.14,y+1.3,.66,-.05,.6)}
  })
  const cornice=(f,{a=1,b=1,y=EAVE,z=1}={})=>loose(TRIM,PLAIN,()=>{const e=(v,h,x,l=x)=>block(f,-x*a,f.long+x*b,y+v*z,y+(v+h)*z,x,-.1,l);e(-1.6,.42,.2);e(-1.18,.08,.27);e(-.62,.16,.36,.22);e(-.46,.2,.56,.52);e(-.26,.26,.74,.58);const n=Math.round(f.long/.42);for(let i=0;i<n;i++)block(f,(i+.25)*f.long/n,(i+.7)*f.long/n,y-.62*z,y-.45*z,.46)})
  const base=(f,{a=1,b=1}={})=>lines(f,[[1.15,.25,.24],[2.35,.2,.2]],{from:-.2*a,to:f.long+.2*b})
  /** A blind niche with a round top and a garland. */
  const niche=(f,u,y,w=1.3,h=3)=>{loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h-w/2,w/2,.2,.12,10);block(f,u-w*.8,u+w*.8,y-.25,y,.18);block(f,u-w*.75,u+w*.75,y+h+.55,y+h+.72,.16)});garland(f,u,y+h+1.05,1.5);return [[f.at(u),y,'round',w,h,.6,'stone']]}
  const garland=(f,u,y,w)=>loose('#d2bf93',PLAIN,()=>{const p=(a,b)=>spot(f,u+a*w/2,.16,y+b);for(const e of [-1,1]){k.beam(p(e,.2),p(e*.45,-.1),.16,.2);k.beam(p(e*.45,-.1),p(0,.05),.16,.22);k.beam(p(e,.22),p(e,-.35),.13,.16)}block(f,u-.13,u+.13,y-.1,y+.3,.22)})
  const gable=(f,a,b,y,h,{out=.5,deep=2,eye=true}={})=>{const c=(a+b)/2,p=(u,v,d=out)=>spot(f,u,d,v)
    loose(STONE,PLAIN,()=>{k.polygon([p(a,y,.1),p(b,y,.1),p(c,y+h,.1)])});loose(TRIM,PLAIN,()=>{for(const [u,e] of [[a-.45,-1],[b+.45,1]]){void e;k.beam(p(u,y+.05,out/2),p(c,y+h+.18,out/2),out+.35,.34)}});k.using({ink:LEAD,kind:PLAIN,loose:true},()=>{o.up(p(a-.5,y+.22,out),p(c,y+h+.36,out),p(c,y+h+.36,-deep),p(a-.5,y+.22,-deep));o.up(p(b+.5,y+.22,out),p(c,y+h+.36,out),p(c,y+h+.36,-deep),p(b+.5,y+.22,-deep))})
    if(eye){m.oval(f.part(a,b,.14),c-a,y+h*.42,.5,h*.27);loose('#d2bf93',PLAIN,()=>{for(const e of [-1,1]){k.beam(p(c+e*.7,y+h*.35,.18),p(c+e*(b-a)*.2,y+h*.3,.18),.24,h*.26);k.beam(p(c+e*(b-a)*.2,y+h*.3,.18),p(c+e*(b-a)*.32,y+h*.16,.18),.2,h*.16)}})}}
  /** A dormer of stone with a flat gable on the roof before the face f. */
  const dormer=(f,u,y=EAVE,big=1)=>{const w=2.3*big,h=3.25*big,g=f.part(u-w/2,u+w/2,.12),open=o.cross(g,w/2,y+.45,1.22*big,2.35*big,{...G,cross:[.6]});k.using({ink:STONE,kind:PLAIN},()=>k.solid([g.at(0),g.at(w),g.at(w,-3),g.at(0,-3)],y-.4,y+h,{openings:open}))
    loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(g,w/2+e*w*.4-.15,w/2+e*w*.4+.15,y,y+h-.35,.16);block(g,-.2,w+.2,y+h-.32,y+h-.1,.24);block(g,-.3,w+.3,y+h-.1,y+h+.1,.4)});for(const d of [face(g.at(w),g.at(w,-3)),face(g.at(0,-3),g.at(0))])lines(d,[[y+h-.3,.35,.25]]);gable(g,0,w,y+h+.05,.75*big,{out:.34,deep:3.2,eye:false});loose(LEAD,PLAIN,()=>k.lid([g.at(0),g.at(w),g.at(w,-3),g.at(0,-3)],y+h+.02))}
  /** A small dormer of lead higher up; back: how far behind the front. */
  const hatch=(f,u,y,back,w=1)=>{const g=f.part(u-w/2,u+w/2,-back);k.using({ink:SLATES,kind:PLAIN,loose:true},()=>{k.solid([g.at(0),g.at(w),g.at(w,-1.9),g.at(0,-1.9)],y,y+1.45);k.solid([g.at(-.14,.14),g.at(w+.14,.14),g.at(w+.14,-1.9),g.at(-.14,-1.9)],y+1.45,y+1.6);o.up(...[[-.14,.14,1.6],[w/2,.14,1.95],[w/2,-1.9,1.95],[-.14,-1.9,1.6]].map(([a,b,c])=>spot(g,a,b,y+c)));o.up(...[[w+.14,.14,1.6],[w/2,.14,1.95],[w/2,-1.9,1.95],[w+.14,-1.9,1.6]].map(([a,b,c])=>spot(g,a,b,y+c)))});loose('#4b5358',GLASS,()=>k.quad(spot(g,.2,.03,y+.3),spot(g,w-.2,.03,y+.3),spot(g,w-.2,.03,y+1.3),spot(g,.2,.03,y+1.3)));loose(WHITE,PLAIN,()=>{block(g,w/2-.03,w/2+.03,y+.3,y+1.3,.05);block(g,.2,w-.2,y+.78,y+.84,.05)})}
  /** A round window of stone in the roof. */
  const eye=(f,u)=>{const y=18.45,g=f.part(u-1.5,u+1.5,.15),c=1.5;loose(TRIM,PLAIN,()=>{k.polygon(Array.from({length:16},(_,i)=>spot(g,c+Math.cos(i/16*6.2832)*1.25,-.02,y+Math.sin(i/16*6.2832)*1.25)));m.arch(g,c,y,y,.78,.28,.22,18,0,360);block(g,.15,2.85,EAVE-.1,17.45,.15);for(const e of [-1,1]){k.beam(spot(g,c+e*1,.05,y+.3),spot(g,c+e*1.5,.05,17.3),.3,.35);k.beam(spot(g,c,.1,y+1.35),spot(g,c+e*.75,.1,y+1.12),.4,.24)}block(g,c-.2,c+.2,y+1,y+1.5,.35)});k.using({ink:LEAD,kind:PLAIN,loose:true},()=>{const e=i=>{const a=Math.PI*(i/8);return [c+Math.cos(a)*1.25,y+Math.sin(a)*1.25]};for(let i=0;i<8;i++){const [a,b]=e(i),[d,h]=e(i+1);o.up(spot(g,a,0,b),spot(g,d,0,h),spot(g,d,-3,h),spot(g,a,-3,b))}});loose('#4b5358',GLASS,()=>k.polygon(Array.from({length:16},(_,i)=>spot(g,c+Math.cos(i/16*6.2832)*.8,.02,y+Math.sin(i/16*6.2832)*.8))));loose(WHITE,PLAIN,()=>{for(const e of [-.27,0,.27])block(g,c+e-.03,c+e+.03,y-.75,y+.75,.05);for(const e of [-.25,.25])block(g,c-.75,c+.75,y+e-.03,y+e+.03,.05)})}
  /** A tall chimney with a panel, a cornice and a round hood on top. l along v, w along u. */
  const chimney=(u,v,y0,w,l,top=28.8)=>{const b=(e,a,c)=>k.solid(V.box(u-w/2-e,v-l/2-e,u+w/2+e,v+l/2+e),a,c);k.using({ink:STONE,kind:PLAIN},()=>{b(0,y0,top-.4);b(.16,y0,y0+1.6)});loose(TRIM,PLAIN,()=>{b(.14,top-2.75,top-2.55);b(.34,top-2.55,top-2.2);b(.1,top-2.2,top-2);b(.2,top-.72,top-.55);b(.36,top-.55,top-.35)})
    const r=[V.F(u-w/2,v+l/2,u+w/2,v+l/2),V.F(u+w/2,v+l/2,u+w/2,v-l/2),V.F(u+w/2,v-l/2,u-w/2,v-l/2),V.F(u-w/2,v-l/2,u-w/2,v+l/2)];for(const f of r){if(f.long>1.2)loose('#cfbb8e',PLAIN,()=>{for(const [a,c,y,h] of [[.25,.33,y0+2,top-3.6-y0],[f.long-.33,f.long-.25,y0+2,top-3.6-y0]])block(f,a,c,y,y+h-.6,.05);block(f,.25,f.long-.25,top-4.3,top-4.2,.05)});garland(f,f.long/2,top-1.45,f.long*.7);garland(f,f.long/2,top-3.3,f.long*.45)}
    // The hood is a half barrel across the longer side.
    const long=w>l,h=(long?w:l)/2+.2,d=(long?l:w)/2+.2,at=(a,c,y)=>{const [x,z]=long?P(u+a,v+c):P(u+c,v+a);return [x,y,z]};loose(TRIM,PLAIN,()=>{const e=i=>[Math.cos(i/8*Math.PI)*h,top-.36+Math.sin(i/8*Math.PI)*.78];for(let i=0;i<8;i++){const [a,y]=e(i),[c,z]=e(i+1);o.up(at(a,-d,y),at(c,-d,z),at(c,d,z),at(a,d,y))}for(const g of [-d,d]){const r=Array.from({length:9},(_,i)=>at(e(i)[0],g,e(i)[1]));k.polygon(r);k.polygon([...r].reverse())}})}
  /** Forged railing around a flat roof. */
  const crest=r=>loose('#4d5a68',IRON,()=>{const y=r[0][1];r.forEach((a,i)=>{const b=r[(i+1)%r.length],l=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.max(1,Math.round(l/.62)),p=(j,h)=>[a[0]+(b[0]-a[0])*j/n,y+h,a[2]+(b[2]-a[2])*j/n];for(const h of [.1,.72,.92])k.beam(p(0,h),p(n,h),.05,.05);for(let j=0;j<n;j++){k.beam(p(j,0),p(j,.98),.045);k.beam(p(j,.1),p(j+.5,.72),.045);k.beam(p(j+.5,.72),p(j+1,.1),.045)}})})
  const roof=(r,list,rail=true)=>{m.hood(r,list,{ink:SLATES,kind:SLATE,seams:0,cap:false});return {r,list,rail}}
  const rail=(f,a,b,y,more)=>m.balustrade(f,a,b,y,{h:1,every:2.7,step:.38,ink:WORN,pier:.55,...more})
  return {low,high,cellar,orders,pair,doric,cornice,base,niche,garland,gable,dormer,hatch,eye,chimney,crest,roof,rail}
}
const deck=(k,r,y,ink=LEAD)=>k.using({ink,kind:CLOTH},()=>k.lid(r,y))

/** One of the two pavilions at the ends of the house. */
function pavilion(k,m,o,q,t,s){
  const {loose,block}=m,{spot}=o
  k.using(story(['Pavilion','Pavillon'],['A steep roof between tall chimneys. The lower storey has Doric pilasters, the upper one Ionic ones; towards the Seine four columns carry a balcony.','Ein steiles Dach zwischen hohen Kaminen. Unten stehen dorische, oben ionische Pilaster; zur Seine tragen vier Säulen einen Balkon.']),()=>{
    const R=[[19.2,-14],[32.7,-14],[32.7,9.5],[21,9.5],[21,8],[19.2,8]],court=front(s,32.7,-14,19.2,-14),inner=front(s,19.2,-14,19.2,-3.3),river=front(s,21,9.5,32.7,9.5),out=front(s,32.7,9.5,32.7,-14),side=front(s,33.25,4,33.25,-8.6),us=(f,...l)=>l.map(f.m)
    const wide=us(river,2.75,8.95),open=[...t.low(river,wide),...t.high(river,wide),...t.niche(river,river.m(5.85),10.6),...t.low(inner,us(inner,3.1,7.9)),...t.high(inner,us(inner,3.1,7.9)),...t.cellar(inner,us(inner,3.1,7.9),1.35),...t.low(out,us(out,2.8,20.4)),...t.high(out,us(out,2.8,20.4)),...[2.8,20.4].flatMap(u=>m.lights(out,out.m(u),-4.6,{n:1,w:1,h:1.7,kind:'segment',over:false,sill:false,back:'dark',deep:.6})),...[2.9,8.8].flatMap(u=>m.lights(river,river.m(u),-3.7,{n:1,w:1.1,h:1.4,kind:'segment',over:false,sill:false,back:'dark',deep:.6}))]
    // The deep niche above the low wing.
    const c=court.m(6.1);open.push([court.at(c),11.2,'round',2.1,4,1.3,'stone']);loose(TRIM,PLAIN,()=>{m.arch(court,c,11.2,14.15,1.05,.28,.16,12);block(court,c-1.7,c+1.7,FLOOR,11.1,.12)});{const [x,z]=court.at(c,-.55);k.using({ink:'#d8ccb0',kind:PLAIN,loose:true},()=>{k.cone(x,z,.42,.5,11.2,11.9,9);k.cone(x,z,.22,.5,11.9,12.5,9);k.cone(x,z,.5,.14,12.5,13,9);k.cone(x,z,.18,.24,13,13.3,8);k.cone(x,z,.24,.08,13.3,13.65,8)})}
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(ring(s,R),MOAT-.4,EAVE,{openings:open})
      k.solid(box(s,32.6,-8.6,33.25,4),MOAT-.4,EAVE,{openings:[...t.low(side,us(side,3.5,9)),...t.high(side,us(side,3.5,9)),...t.cellar(side,us(side,3.5,9),.7),...[3.5,9].flatMap(u=>m.lights(side,side.m(u),-4.6,{n:1,w:1,h:1.7,kind:'segment',over:false,sill:false,back:'dark',deep:.6}))]})})
    t.orders(river,us(river,...t.pair(.85+.12),4.35,7.35,...t.pair(10.75)));t.orders(inner,us(inner,.55,1.5,...t.pair(5.5),10.1));t.orders(out,us(out,.55,1.55,4.45,18.6,21.9,22.95));t.orders(side,us(side,...t.pair(.95),...t.pair(6.25),...t.pair(11.65)));
    o.strips(court,us(court,.6,1.6,3.9,4.75,7.45,8.3,11.7,12.8),FLOOR+.75,15.4,{w:.8,out:.17,ink:TRIM})
    for(const f of [river,inner,out,side,court]){const e=f===side?{a:1,b:1}:f===inner?{a:s>0?1:0,b:s>0?0:1}:{};if(f!==court&&f!==river)t.doric(f,e);if(f!==court)t.base(f,e);t.cornice(f,e)}
    // Where the wall drops into the moat a round moulding runs around it.
    loose(WORN,PLAIN,()=>{for(const f of [river,out,side])block(f,-.2,f.long+.2,-.75,-.35,.3)})
    t.gable(court,Math.min(court.m(2.7),court.m(9.6)),Math.max(court.m(2.7),court.m(9.6)),EAVE+.05,1.3,{eye:false,out:.6,deep:1.2});t.garland(court,c,EAVE+.55,1.6);t.gable(side,0,side.long,EAVE+.05,2.2,{out:.7,deep:1.6})
    // The portico towards the Seine.
    const p=front(s,21,11.4,32.7,11.4),cols=[.75,4.55,7.15,10.95];k.using({ink:STONE,kind:PLAIN},()=>{k.solid(box(s,21,9.4,32.7,11.4),MOAT-.4,1.55,{openings:[2.9,8.8].flatMap(u=>m.lights(p,p.m(u),-3.8,{n:1,w:1.2,h:1.9,kind:'segment',over:false,sill:false,back:'dark',deep:.8}))});k.solid(box(s,21,9.4,32.7,11.4),8.05,9.5,{top:['#c2b99f',CLOTH]});for(const u of cols){const a=21+u;k.solid(box(s,a-.62,10.3,a+.62,11.5),1.5,2.75)}})
    loose(WORN,PLAIN,()=>{block(p,-.2,p.long+.2,-.75,-.35,.25);block(p,-.1,p.long+.1,1.2,1.55,.18)});for(const u of cols){const [x,z]=p.at(p.m(u),-.5);q.column(x,z,.4,2.75,8.05,{turn:38.9,ink:TRIM})}
    for(const [a,b] of [[1.4,3.9],[5.2,6.5],[7.8,10.3]])m.balustrade(p,Math.min(p.m(a),p.m(b)),Math.max(p.m(a),p.m(b)),1.55,{h:1.15,every:99,step:.36,out:-.4,ink:TRIM,pier:.05});t.doric(p);for(const f of [front(s,32.7,11.4,32.7,9.5),front(s,21,9.5,21,11.4)])t.doric(f,{a:0,b:0})
    // Roof, dormers and chimneys.
    const eave=ring(s,[[19.2,-14],[32.7,-14],[32.7,9.5],[21,9.5],[19.2,0]]),top=ring(s,[[24.1,-9.2],[27.8,-9.2],[27.8,4.8],[25.4,4.8],[24.1,0]])
    k.using({ink:SLATES,kind:SLATE},()=>{const at=([x,z],y)=>[x,y,z],outer=eave.map((a,i)=>{const c=P(s*26.2,-2.3),l=Math.hypot(a[0]-c[0],a[1]-c[1]);return [a[0]+(a[0]-c[0])/l*.55,a[1]+(a[1]-c[1])/l*.55]}),mid=eave.map((a,i)=>[a[0]+(top[i][0]-a[0])*.13,a[1]+(top[i][1]-a[1])*.13]),n=eave.length;for(let i=0;i<n;i++){const j=(i+1)%n;o.up(at(outer[i],EAVE-.02),at(outer[j],EAVE-.02),at(mid[j],EAVE+.9),at(mid[i],EAVE+.9));o.up(at(mid[i],EAVE+.9),at(mid[j],EAVE+.9),at(top[j],26.2),at(top[i],26.2))}});deck(k,top,26.2);loose(LEAD,PLAIN,()=>top.forEach((a,i)=>{const b=top[(i+1)%top.length];k.beam([a[0],26.1,a[1]],[b[0],26.1,b[1]],.3,.45)}))
    t.crest(top.map(([x,z])=>[x,26.25,z]));t.dormer(river,river.m(5.85));t.hatch(river,river.m(5.85),21.6,1.9);t.dormer(inner,inner.m(5.5));t.hatch(inner,inner.m(5.5),21.7,2.1);t.hatch(inner,inner.m(9.7),20,1.4);t.hatch(court,court.m(5.4),21.6,2);t.hatch(out,out.m(11.7),21.8,2.1);t.hatch(out,out.m(17.2),19.8,1.3)
    t.chimney(s*23.4,-12.1,17,2.6,1.9);t.chimney(s*32.1,-7,17,1.35,2.5);t.chimney(s*32.1,2.8,17,1.35,2.5);t.chimney(s*22.3,2.4,18,1.9,2)
    void spot
  })
}

/** The low wings of one storey at the court, with a terrace on top. */
function wing(k,m,o,q,t,s){
  const {loose,block}=m
  k.using(story(['Low wing','Niedriger Flügel'],['One storey with a terrace on the roof. Pairs of pilasters stand before the walls, the doors are framed by garlands.','Ein Geschoss mit einer Terrasse auf dem Dach. Vor den Wänden stehen Pilaster in Paaren, Girlanden rahmen die Türen.']),()=>{
    const court=front(s,33.2,-22,20.8,-22),inner=front(s,20.8,-22,20.8,-14),outer=front(s,33.2,-18.4,33.2,-22),bay=front(s,31.4,-14,31.4,-18.4),door=(f,u,back,y=1,w=2.1,h=4.9)=>{loose(TRIM,PLAIN,()=>{for(const e of [-1,1])block(f,u+e*(w/2+.16)-.16,u+e*(w/2+.16)+.16,y,y+h+.1,.14);block(f,u-w/2-.4,u+w/2+.4,y+h+1.15,y+h+1.4,.4,-.1,.2);block(f,u-w/2-.3,u+w/2+.3,y+h,y+h+.2,.18)});t.garland(f,u,y+h+.65,2.3);return back==='wall'?[[f.at(u),y,'rect',w,h,.35,'stone']]:o.cross(f,u,y,w,h,{cross:[.7],panes:4,rim:0,post:.12,sill:false,ink:WHITE,deep:.4})}
    const open=[...door(court,court.m(6.2),'wall'),...door(inner,inner.m(4),'pane'),...door(bay,bay.m(2.2),'pane',1.3,2.3,4.6)]
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(ring(s,[[20.8,-22],[33.2,-22],[33.2,-18.4],[31.4,-18.4],[31.4,-13.8],[20.8,-13.8]]),MOAT-.4,9.4,{openings:open,top:['#c4bba2',CLOTH]});for(const [a,b] of [[21.9,24.6],[29.3,32.2]])k.solid(box(s,a,-23,b,-21.9),MOAT-.4,9.4,{top:['#c4bba2',CLOTH]});for(const [a,b] of [[-21.6,-19.6],[-16.4,-14.5]])k.solid(box(s,20.3,a,20.9,b),-1,9.4)})
    loose('#dcd6c8',PLAIN,()=>{const u=court.m(6.2);block(court,u-1.03,u+1.03,1,5.85,-.28,-.34);block(court,u-.03,u+.03,1,5.8,-.25,-.3)})
    for(const [a,b] of [[21.9,24.6],[29.3,32.2]]){const f=front(s,b,-23,a,-23);t.orders(f,[.5,f.long-.5],{top:false});t.doric(f);t.base(f);for(const e of [front(s,a,-23,a,-22),front(s,b,-22,b,-23)])t.doric(e,{a:0,b:0})}
    for(const [a,b] of [[-21.6,-19.6],[-16.4,-14.5]]){const f=front(s,20.3,a,20.3,b);t.orders(f,[.45,f.long-.45],{top:false,w:.75});t.doric(f);t.base(f)}
    t.orders(court,[.55,court.long-.55],{top:false});t.orders(outer,[.6,outer.long-.6],{top:false});t.orders(bay,[.5,bay.long-.5],{top:false,w:.7});for(const f of [court,inner,outer,bay]){t.doric(f,f===bay?{a:0,b:0}:{});t.base(f,f===bay?{a:0,b:0}:{})}
    // Breastwork of the terrace, closed and open by turns.
    for(const [f,a,b] of [[court,0,3.4],[court,4.2,8.2],[court,9,court.long],[inner,.4,2.4],[inner,2.9,5.2],[inner,5.7,7.6]]){const x=Math.min(f.m(a),f.m(b)),y=Math.max(f.m(a),f.m(b));m.balustrade(f,x,y,9.68,{h:.95,every:99,step:.38,ink:TRIM,pier:.6,out:.2})}
    // The small terrace beside it above a vault over the moat.
    const a=front(s,34.4,-13.6,34.4,-19);k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(s,31.3,-19,34.4,-13.6),MOAT-.4,1.15,{openings:[[a.at(a.long/2),-5.9,'segment',3.6,4.2,1.6,'dark']],top:['#c4bba2',PAVING]}));loose(WORN,PLAIN,()=>block(a,-.1,a.long+.1,-.75,-.35,.25))
  })
}

/** The lower block between middle and pavilion. */
function range(k,m,o,q,t,s){
  k.using(story(['Main block','Hauptbau'],['Three orders stand above each other in the classical sequence, Doric at the bottom, Ionic above and Corinthian at the top.','Die Säulenordnungen folgen von unten nach oben der klassischen Reihe: dorisch, ionisch und ganz oben korinthisch.']),()=>{
    const court=front(s,19.3,-3.3,9.6,-3.3),river=front(s,9.6,8.3,21.1,8.3),cu=[2.35,7.6].map(court.m),ru=[2.5,8.8].map(river.m)
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(s,9.4,-3.3,21.2,8.3),MOAT-.4,EAVE,{openings:[...t.low(court,cu),...t.high(court,cu),...t.cellar(court,cu,1.35),...t.low(river,ru),...t.high(river,ru),...t.niche(river,river.m(5.65),10.6),...ru.flatMap(u=>m.lights(river,u,-3.7,{n:1,w:1.1,h:1.4,kind:'segment',over:false,sill:false,back:'dark',deep:.6}))]}))
    t.orders(court,[.45,...t.pair(5),9.2].map(court.m));t.orders(river,[.5,4.15,7.15,10.9].map(river.m));for(const f of [court,river]){t.doric(f,{a:0,b:0});t.cornice(f,{a:0,b:0});t.base(f,{a:0,b:0})}
    m.loose(WORN,PLAIN,()=>m.block(river,0,river.long,-.75,-.35,.3));t.dormer(court,court.m(5));t.hatch(court,court.m(5),21.2,2.1,.9);t.eye(river,river.m(5.65));t.hatch(river,river.m(5.65),20.7,1.8,.9)
  })
}

/** The middle of the house: three storeys of columns, gables on both sides and the high roof. */
function middle(k,m,o,q,t){
  const {loose,block}=m,{spot}=o
  k.using(story(['Main block','Hauptbau'],['The slate roof ends in a flat walk behind a forged railing.','Das Schieferdach endet in einem flachen Umgang hinter einem geschmiedeten Geländer.']),()=>{
    const e=V.box(-20.6,-3.9,20.6,8.9),top=V.box(-16.8,1,16.8,4.3),at=([x,z],y)=>[x,y,z];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;o.up(at(e[i],EAVE),at(e[j],EAVE),at(top[j],23.9),at(top[i],23.9))}});deck(k,top,23.9);loose(LEAD,PLAIN,()=>top.forEach((a,i)=>{const b=top[(i+1)%4];k.beam([a[0],23.8,a[1]],[b[0],23.8,b[1]],.3,.45)}))
    for(const [a,b] of [[-16.8,-7],[7,16.8]])t.crest(V.box(a,1,b,4.3).map(([x,z])=>[x,23.95,z]));{const [x,z]=P(-9.6,2.8);loose(LEAD,PLAIN,()=>k.cone(x,z,1.2,.3,23.9,24.8,16))}
  })
  k.using(story(['Centre','Mittelbau'],['Columns and pilasters rise through three storeys to a flat gable. Above it stand the dome and a small lantern.','Säulen und Pilaster steigen durch drei Geschosse bis zu einem flachen Giebel. Darüber stehen die Kuppel und eine kleine Laterne.']),()=>{
    const north=V.F(9.6,-4.3,-9.6,-4.3),south=V.F(-9.6,9.1,9.6,9.1),c=9.6,open=[]
    for(const f of [north,south]){open.push(...t.low(f,[c-6.5,c+6.5]),...t.high(f,[c-6.5,c+6.5]));t.orders(f,[.45,1.4,c-8.2+3.45,c+8.2-3.45,17.8,18.75]);t.doric(f);t.cornice(f);t.base(f)}
    k.using({ink:STONE,kind:PLAIN},()=>{k.solid(V.box(-9.6,-4.3,9.6,9.1),MOAT-.4,EAVE,{openings:[...open,...[c-6.5,c+6.5].flatMap(u=>m.lights(south,u,-3.7,{n:1,w:1.1,h:1.4,kind:'segment',over:false,sill:false,back:'dark',deep:.6}))]})
      // Attic blocks behind balustrades on both sides of the gables.
      for(const s of SIDES){k.solid(box(s,4.5,-3.3,8.7,8.1),EAVE-.1,19.5);for(const [f,w] of [[north,1],[south,-1]])void f,w}})
    for(const s of SIDES)for(const v of [-3.3,8.1]){const f=v<0?front(s,8.7,v,4.9,v):front(s,4.9,v,8.7,v);loose(TRIM,PLAIN,()=>{block(f,-.1,f.long+.1,19.1,19.3,.2);block(f,-.3,f.long+.3,19.3,19.6,.45);block(f,f.long*.3,f.long*.75,18.2,18.9,.08)});const r=v<0?front(s,9.4,-4.4,5,-4.4):front(s,5,9.2,9.4,9.2);m.balustrade(r,.1,r.long-.1,EAVE,{h:1.05,every:2.2,step:.36,ink:TRIM,pier:.6});for(const g of [front(s,9.4,-3.4,9.4,-4.4),front(s,9.4,9.2,9.4,8.2)])block(g,0,g.long,EAVE,EAVE+1,.05,-.3)}
    k.using({ink:LEAD,kind:CLOTH},()=>{for(const s of SIDES)k.lid(box(s,4.5,-3.7,9.1,8.5),19.62)})
    // The front that stands out: storeys, door and windows. The third storey is narrower.
    for(const f of [V.F(4.9,-5.4,-4.9,-5.4),V.F(-4.9,10.1,4.9,10.1)]){
      const river=f.at(0)[1]>f.at(0,-1)[1],c=4.9,q0=river?-4.9:4.9,back=river?V.box(-4.9,6,4.9,10.1):V.box(-4.9,-5.4,4.9,0),door=[[f.at(c),1.15,'rect',2.3,5.2,.9,'glass']],high=o.cross(f,c,10.15,1.7,4.2,{cross:[.62],panes:5,rim:.16,post:.12,sill:false,ink:WHITE,deep:.4}),third=o.cross(f,c,river?18.2:18.5,1.6,river?3:2.9,{cross:[.62],panes:4,rim:.16,post:.12,sill:false,ink:WHITE,deep:.4});void q0
      k.using({ink:STONE,kind:PLAIN},()=>{k.solid(back,MOAT-.4,EAVE,{openings:[...door,...high]});k.solid(river?V.box(-4.7,3,4.7,9.9):V.box(-4.7,-5.2,4.7,-.5),EAVE-.1,23,{openings:third})
        // Piers of the portal with the balcony on top.
        for(const e of [-1,1])k.solid([[c+e*1.75,.02],[c+e*4.55,.02],[c+e*4.55,1.25],[c+e*1.75,1.25]].map(([a,b])=>f.at(a,b-.1)),river?MOAT-.4:-.5,8.05);k.solid([[.35,-.1],[9.45,-.1],[9.45,1.15],[.35,1.15]].map(([a,b])=>f.at(a,b)),8.05,9.6,{top:['#c2b99f',CLOTH]})})
      const g=f.part(.35,9.45,1.15),sides=[face(f.at(9.45,1.15),f.at(9.45)),face(f.at(.35),f.at(.35,1.15))];t.doric(g);for(const x of sides)t.doric(x,{a:0,b:0});t.orders(g,[.5,1.6,2.45,6.65,7.5,8.6],{top:false,w:.72});t.base(f)
      loose(WHITE,PLAIN,()=>{block(f,c-1.1,c+1.1,4.55,4.75,-.5,-.85);for(const u of [-1.1,-.04,1.02])block(f,c+u,c+u+.09,1.15,6.35,-.5,-.85);for(const y of [1.9,2.75,3.6,5.5])block(f,c-1.1,c+1.1,y,y+.06,-.62,-.85);for(const u of [-.58,.52])block(f,c+u,c+u+.05,1.15,6.35,-.62,-.85);block(f,c-1.1,c+1.1,1.15,1.95,-.6,-.85)});loose(TRIM,PLAIN,()=>{block(f,c-1.5,c+1.5,6.4,6.65,.2);block(f,c-1.7,c+1.7,7.55,7.8,.4,-.1,.2)});t.garland(f,c,7.05,2.3)
      loose('#33383b',IRON,()=>{for(const y of [9.75,10.45])k.beam(spot(f,c-1.3,.95,y),spot(f,c+1.3,.95,y),.05);for(let i=0;i<=12;i++)k.beam(spot(f,c-1.3+i*2.6/12,.95,9.7),spot(f,c-1.3+i*2.6/12,.95,10.45),.035)})
      // Ionic columns, above them columns by the river and flat piers with medallions at the court.
      for(const u of [.5,2.85,6.95,9.3]){const [x,z]=f.at(u,.42);loose(TRIM,PLAIN,()=>block(f,u-.58,u+.58,9.6,10.3,1.02));q.column(x,z,.4,10.3,15.4,{turn:38.9,ink:TRIM});for(const e of [-1,1])loose(TRIM,PLAIN,()=>block(f,u+e*.42-.13,u+e*.42+.13,14.8,15.15,.95,-.05))
        if(river){const [a,b]=f.at(u<c?u+.1:u-.1,.3);loose(TRIM,PLAIN,()=>block(f,u-.45,u+.45,17,17.75,.8));q.column(a,b,.34,17.75,21.75,{turn:38.9,ink:TRIM})}}
      for(const e of [-1,1]){const u=c+e*3.25;t.garland(f,u,14.6,1.3);loose(TRIM,PLAIN,()=>block(f,u-.75,u+.75,10.4,13.9,.06))
        if(!river){loose(TRIM,PLAIN,()=>{block(f,u-1.3,u+1.3,17,21.7,.3);for(const a of [-1.1,1.1]){block(f,u+a-.22,u+a+.22,17.1,21.3,.4);block(f,u+a-.32,u+a+.32,21.3,21.75,.52)}});loose('#d2bf93',PLAIN,()=>{m.arch(f.part(u-1,u+1,.3),1,19.5,19.5,.5,.18,.16,14,0,360);block(f,u-.25,u+.25,19.2,19.8,.5);block(f,u-.2,u+.2,20.2,20.8,.42);block(f,u-.25,u+.25,17.9,18.7,.44)});for(const a of [-1.1,1.1]){const [x,z]=f.at(u+a,.75);m.vase(x,EAVE+.05,z,1.7,{ink:'#dccfae'})}}
        else loose(TRIM,PLAIN,()=>{block(f,u-.7,u+.7,18.2,21,.06);block(f,u-.45,u+.45,20.9,21.3,.12)})}
      const w=river?f.part(-.1,9.9,.65):f.part(-.05,9.85,.45);k.using({ink:STONE,kind:PLAIN},()=>{k.solid([w.at(0),w.at(w.long),w.at(w.long,-.8),w.at(0,-.8)],15.45,EAVE);k.solid([w.at(.25),w.at(w.long-.25),w.at(w.long-.25,-1.1),w.at(.25,-1.1)],21.75,23)});t.cornice(w);t.cornice(w,{y:23.05,z:.8});for(const y of [EAVE,23.05])for(const [a,b] of river?[[[4.9,10.1],[4.9,9.2]],[[-4.9,9.2],[-4.9,10.1]]]:[[[-4.9,-5.4],[-4.9,-4.4]],[[4.9,-4.4],[4.9,-5.4]]]){const h=V.F(...a,...b);t.cornice(h,{y,a:0,b:0,z:y>20?.8:1})}
      for(const e of SIDES){const h=river?front(e,4.7,9.9,4.7,3):front(e,4.7,-.5,4.7,-5.2);t.cornice(h,{y:23.05,z:.8,a:0,b:0})}
      t.gable(w,.2,w.long-.2,23.05,2,{out:.7,deep:5.4,eye:river});if(!river){t.garland(w,w.long/2,23.8,2);const [x,z]=w.at(w.long/2,-.2);loose('#d2bf93',PLAIN,()=>{k.cone(x,z,.6,.45,25,25.9,9);k.cone(x,z,.3,.36,25.9,26.3,8);k.cone(x,z,.36,.1,26.3,26.8,8)})}
    }
    // The high roof.
    const e=V.box(-9,-4,9,8.8),s1=V.box(-6.2,-1.3,6.2,6.3),top=V.box(-4.9,.2,4.9,4.6),at=([x,z],y)=>[x,y,z];k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;o.up(at(e[i],17.4),at(e[j],17.4),at(s1[j],24.2),at(s1[i],24.2));o.up(at(s1[i],24.2),at(s1[j],24.2),at(top[j],27.8),at(top[i],27.8))}});deck(k,top,27.8);loose(LEAD,PLAIN,()=>top.forEach((a,i)=>{const b=top[(i+1)%4];k.beam([a[0],27.7,a[1]],[b[0],27.7,b[1]],.3,.45)}));t.crest(top.map(([x,z])=>[x,27.85,z]));t.hatch(V.F(-4.9,8.8,4.9,8.8),4.9,24.9,2.9,1.3);for(const u of [-7,7])t.hatch(V.F(9,-4,-9,-4),9+u,21.4,1.9,.8)
  })
}

/** Dome and lantern on the roof. */
function lantern(k,m,o,q,t){
  const {loose,block}=m,[x,z]=P(0,.9),D='#535b66'
  k.using(story(['Dome','Kuppel'],['A small dome with an open lantern stands on the roof, towards the court on a base of its own.','Auf dem Dach steht eine kleine Kuppel mit offener Laterne, zum Hof hin auf einem eigenen Unterbau.']),()=>{
    k.using({ink:D,kind:PLAIN},()=>k.solid(V.box(-2.2,-1.5,2.2,3.1),22,28.7));for(const f of [V.F(2.2,-1.5,-2.2,-1.5),V.F(2.2,3.1,2.2,-1.5),V.F(-2.2,-1.5,-2.2,3.1)])loose(D,PLAIN,()=>{block(f,-.2,4.8,28.4,28.7,.25);for(const u of [.3,1.5,3.1,4.3])block(f,Math.min(u,f.long-.2)-.15,Math.min(u,f.long-.2)+.15,24.5,28.4,.12)})
    const n=28,e=[[2.35,28.7],[2.42,29.1],[2.2,29.9],[1.75,30.5],[1.15,30.85]];k.using({ink:D,kind:SLATE,loose:'roof'},()=>{for(let i=0;i<e.length-1;i++)k.cone(x,z,e[i][0],e[i+1][0],e[i][1],e[i+1][1],n,{under:!i})})
    k.using({ink:LEAD,kind:PLAIN},()=>{k.cone(x,z,1.25,1.25,30.75,31.05,20);for(let i=0;i<6;i++){const a=i/6*6.2832,b=x+Math.sin(a)*.85,c=z-Math.cos(a)*.85;k.box(frame(b,c,i*60+90),.26,.3,31,32.5)}k.cone(x,z,1.05,1.3,32.5,32.75,20);k.cone(x,z,1.3,1.1,32.75,33.1,20);k.cone(x,z,1.1,.45,33.1,33.8,20);k.cone(x,z,.45,.15,33.8,34.1,12)});m.figure(x,34.05,z,1.65,{ink:'#5d666c',turn:128.9,n:7})
  })
}

/** The dry moat with its walls, the terrace of the court and the bridge to the garden. */
function moat(k,m,o,q,t){
  const {loose}=m,wall={ink:'#cdc0a1',kind:ASHLAR},top=[GRAVEL,EARTH],post=(u,v,y,h=1.35,w=1.2)=>k.using({ink:WORN,kind:PLAIN},()=>{const [x,z]=P(u,v);k.box(frame(x,z,38.9),w,w,y-.3,y+h);k.box(frame(x,z,38.9),w+.3,w+.3,y+h,y+h+.2)}),mix=(a,b,e)=>a+(b-a)*e
  k.using({loose:true,...story(['Dry moat','Trockener Graben'],['The house stands in a dry moat. Its lowest storey looks out into it, balustrades run along the edge.','Das Haus steht in einem trockenen Graben. Das unterste Geschoss blickt in ihn hinaus, an seinem Rand laufen Balustraden entlang.'])},()=>{
    for(const s of SIDES){
      const n=8,y=i=>mix(-.55,-1.95,i/n),v=i=>mix(-27.5,24,i/n);for(let i=0;i<n;i++){k.using(wall,()=>k.solid(box(s,46.4,v(i),49.6,v(i+1)+(i===n-1?2.8:0)),MOAT-.5,y(i+.5),{top}));const f=front(s,46.7,v(i),46.7,v(i+1));t.rail(f,0,f.long,y(i+.5),{every:3.3})}
      k.using(wall,()=>{k.solid(box(s,33.6,-30.6,49.6,-27.5),MOAT-.5,-.3,{top});k.solid(box(s,31,-30.6,33.7,-22.4),MOAT-.5,.02,{top});k.solid(box(s,7,23.8,46.5,26.8),MOAT-.5,-1.95,{top})})
      const a=front(s,34,-27.8,46.4,-27.8);t.rail(a,0,a.long,-.3);const b=front(s,33.4,-23.1,33.4,-27.5);t.rail(b,0,b.long,.02);const c=front(s,46.4,24.1,7.2,24.1);t.rail(c,0,c.long,-1.95,{every:3.1});for(const [u,w] of [[33.5,-27.8],[46.7,-27.8]])post(s*u,w,-.2);post(s*46.7,24.1,-1.95)
    }
    // Court before the door, two steps higher.
    k.using({ink:'#cfc4a8',kind:PAVING},()=>{for(let i=0;i<4;i++)k.solid(V.box(-20.4,-19.6+i*.36,20.4,-3),-.6,.24*(i+1))})
  })
  k.using(story(['Bridge to the garden','Brücke zum Garten'],['A bridge leads from the door over the moat to the terrace.','Eine Brücke führt von der Tür über den Graben auf die Terrasse.']),()=>{
    const s1={ink:'#cdc0a1',kind:ASHLAR},f=V.F(3.6,22,3.6,14.6),g=V.F(-3.6,14.6,-3.6,22);k.using(s1,()=>{k.solid(V.box(-1.9,13.4,1.9,15),MOAT-.4,.1);k.solid(V.box(-1.9,11.3,1.9,13.5),-.8,.1);for(let i=0;i<4;i++)k.solid(V.box(-1.9,11.2,1.9,12.6-i*.33),0,.35+i*.24)
      k.solid(V.box(-3.6,14.6,3.6,22),MOAT-.4,-.2,{top:['#c9bfa8',PAVING],openings:[[f.at(3.7),-5.6,'round',4.4,4.2,1.8,'dark'],[g.at(3.7),-5.6,'round',4.4,4.2,1.8,'dark']]});k.solid(V.ring([[-3.6,22],[3.6,22],[4.4,23],[7,24],[7,26.4],[-7,26.4],[-7,24],[-4.4,23]]),MOAT-.4,-1.3,{top:['#c9bfa8',PAVING]});for(let i=0;i<4;i++){k.solid(V.box(-3.6,21.9,3.6,23.4-i*.36),-2,-1.05+i*.25);k.solid(V.box(-7-i*.3,26,7+i*.3,26.8+i*.36),-3,-1.45-i*.15)}})
    for(const s of SIDES){const line=(a,b,y)=>{const h=s>0?face(P(...a),P(...b)):face(P(-b[0],b[1]),P(-a[0],a[1]));m.balustrade(h,0,h.long,y,{h:.95,every:9,step:.38,ink:WORN,pier:.45})};line([3.35,22],[3.35,14.9],-.2);line([1.7,14.6],[1.7,12],.1);line([4.2,23],[3.35,22],-.75);line([6.9,24],[4.2,23],-1.3);line([3.35,14.8],[1.9,14.8],-.15);post(s*3.4,14.8,-.2,1.2,.8);post(s*7,24.2,-1.6,1.3,1)}
  })
  void loose
}

/** Terrace, its wall and the stairs to the garden, with yews and the basin. */
function garden(k,m,o,q,t,ground){
  const {loose}=m,Y=-2.05,L=-5.55,wall={ink:'#cdc0a1',kind:ASHLAR}
  k.using(story(['Garden terrace','Gartenterrasse'],['A wide stair leads down from the terrace to the garden towards the Seine.','Von der Terrasse führt eine breite Treppe in den Garten zur Seine hinab.']),()=>{
    for(const s of SIDES){k.using(wall,()=>k.solid(box(s,7.6,39.8,52,42),L-.8,Y,{top:[GRAVEL,EARTH]}));const f=front(s,7.8,41.8,52,41.8);t.rail(f,0,f.long,Y,{every:3.4});loose(WORN,PLAIN,()=>m.block(f,0,f.long,Y-.25,Y,.3))
      k.using(wall,()=>{k.solid(box(s,6.9,40.6,8.3,43.9),L-.5,Y+.02);k.solid(box(s,2.6,42.2,6.9,43),L-.5,Y-.9)});for(const [a,b,y] of [[[7,43.6],[7,41],Y],[[3,42.7],[6.9,42.7],Y-.9]]){const h=a[0]===b[0]?front(s,...b,...a):front(s,...a,...b);m.balustrade(h,0,h.long,y,{h:.95,every:9,step:.38,ink:WORN,pier:.6})}}
    k.using({ink:'#d6cbb2',kind:ASHLAR},()=>{const n=16;for(let i=0;i<n;i++){const a=(i+1)/n,v=39+(i+1)*.56,w=v<43?6.9:7.4+(v-43)*.1;k.solid(V.box(-w,38.2,w,v),L-.8,Y-.02-(i+1)*(Y-L)/n)}})
  })
  k.using({loose:true},()=>{
    const cone=(u,v,r,h,ink=YEW)=>{const [x,z]=P(u,v),y=Math.max(ground(x,z),v<40?Y:L);k.using({ink,kind:LEAVES},()=>{k.cone(x,z,r*.92,r,y+.05,y+h*.22,10,{under:false,over:false});k.cone(x,z,r,r*.55,y+h*.22,y+h*.68,10,{under:false,over:false});k.cone(x,z,r*.55,.05,y+h*.68,y+h,10,{under:false})})}
    for(const s of SIDES)for(let i=0;i<6;i++){const u=s*(10.6+i*6.75);cone(u,44.9,.95,2.3);for(const v of [29.3,37.3]){const [x,z]=P(u,v);k.using({ink:'#5e7a55',kind:PLAIN},()=>k.box(frame(x,z,38.9),.8,.8,Y-.1,Y+.65));k.using({ink:'#4f6b3a',kind:LEAVES},()=>{k.cone(x,z,.12,.55,Y+.7,Y+1.35,8);k.cone(x,z,.55,.2,Y+1.35,Y+2,8)})}}
    const [x,z]=P(1,103.6),y=ground(x,z);k.using({ink:'#d5c9ae',kind:ASHLAR},()=>k.band(round(x,z,10.4,48),0,k.lengthOf(round(x,z,10.4,48)),-.9,0,y-.4,y+.35));k.using({ink:'#66775a',kind:WATER},()=>k.lid(round(x,z,9.6,48),y+.12))
    for(const s of SIDES){const [a,b]=P(s*37.5,-49),g=ground(a,b);k.using({ink:WORN,kind:PLAIN},()=>{k.box(frame(a,b,38.9),1.1,1.1,g-.2,g+1.4);k.box(frame(a,b,38.9),1.35,1.35,g+1.4,g+1.55)});m.vase(a,g+1.55,b,1.4,{ink:'#8f8d80'})}
  })
}

/** The railing towards the avenue with its gilded gate. */
function grille(k,m,o,q,t,ground){
  const {loose}=m,at=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  k.using(story(['Court gate','Hoftor'],['A black and gold gate closes the court towards the avenue. The railing came here in 1878 from the castle of Mailly.','Ein Tor in Schwarz und Gold schließt den Hof zur Allee ab. Das Gitter kam 1878 vom Schloss Mailly hierher.']),()=>{
    for(const s of SIDES){
      const a=5.6,b=43.5,y=-.15;k.using({ink:WORN,kind:ASHLAR},()=>k.solid(box(s,a,-67,b,-66.4),y-.8,y+.65));const n=126,v=-66.7;loose(BLACK,IRON,()=>{for(const h of [.85,2.35])k.beam(at(s*a,v,y+h),at(s*b,v,y+h),.06);for(let i=0;i<=n;i++){const u=s*(a+(b-a)*i/n);k.beam(at(u,v,y+.65),at(u,v,y+2.6),i%14?.035:.1)}});loose(GOLD,PLAIN,()=>{for(let i=0;i<=n;i+=1){const [x,z]=P(s*(a+(b-a)*i/n),v);k.cone(x,z,i%14?.05:.13,.005,y+2.58,y+(i%14?2.85:3.2),4,{under:false})}})
      // The curve in to the gate.
      loose(BLACK,IRON,()=>{for(let i=0;i<14;i++){const e=i/14,f=(i+1)/14,c=j=>[s*(5.6-3.2*Math.sin(j*1.57)),-66.7-2.3*(1-Math.cos(j*1.57))];for(const h of [.3,2.35])k.beam(at(...c(e),y+h),at(...c(f),y+h),.06);k.beam(at(...c(e),y),at(...c(e),y+2.6),.035)}})
      // Pier of open ironwork.
      for(const [u,w] of [[2.15,.2],[2.85,.2]])loose(BLACK,IRON,()=>{for(const d of [-.3,.3])k.beam(at(s*u,-69+d,y),at(s*u,-69+d,y+4.3),.09)});loose(BLACK,IRON,()=>{for(let i=0;i<7;i++){k.beam(at(s*2.15,-69.3,y+i*.6),at(s*2.85,-69.3,y+(i+1)*.6),.05);k.beam(at(s*2.85,-69.3,y+i*.6),at(s*2.15,-69.3,y+(i+1)*.6),.05)}const [x,z]=P(s*2.5,-69);k.box(frame(x,z,38.9),1,.9,y+4.25,y+4.55)});{const [x,z]=P(s*2.5,-69);loose(GOLD,PLAIN,()=>{k.cone(x,z,.12,.24,y+4.55,y+4.9,8);k.cone(x,z,.24,.04,y+4.9,y+6.1,8)})}
      // Open leaves.
      loose(BLACK,IRON,()=>{for(let i=0;i<=8;i++)k.beam(at(s*(2.1-i*.03),-69+i*.23,y+.15),at(s*(2.1-i*.03),-69+i*.23,y+3.5),.04);for(const h of [.2,1.1,3.45])k.beam(at(s*2.1,-69,y+h),at(s*1.86,-67.16,y+h),.07)})
    }
    const y=-.15,c=i=>{const a=Math.PI*i/10;return [Math.cos(a)*2.15,y+4.3+Math.sin(a)*.9]};loose(BLACK,IRON,()=>{for(let i=0;i<10;i++){const [a,b]=c(i),[d,e]=c(i+1);k.beam(at(a,-69,b),at(d,-69,e),.5,.16)}for(const s of SIDES)k.beam(at(s*1.5,-69,y+5),at(s*.75,-69,y+6),.35,.3);const [x,z]=P(0,-69);k.box(frame(x,z,38.9),1.5,.4,y+5.2,y+6.4);k.box(frame(x,z,38.9),1.8,.5,y+6.4,y+6.6);k.cone(x,z,.5,.4,y+6.6,y+7.6,10)});loose(GOLD,PLAIN,()=>{const [x,z]=P(0,-69);k.cone(x,z,.42,.5,y+7.55,y+7.75,9);for(let i=0;i<5;i++)k.cone(x+Math.sin(i*1.257)*.4,z+Math.cos(i*1.257)*.4,.09,.02,y+7.75,y+8.15,5);for(const s of SIDES){k.beam(at(s*.85,-69.2,y+6.9),at(s*.6,-69.2,y+7.6),.2);k.beam(at(s*1.9,-69.3,y+5),at(s*1.2,-69.3,y+5.35),.22);k.beam(at(s*1.2,-69.3,y+5.35),at(s*.9,-69.3,y+6),.16)}for(let i=1;i<10;i++){const [a,b]=c(i);k.cone(...P(a,-69.28),.08,.08,b-.06,b+.08,5)}})
  })
}

export const castle=surveyed({
  id:'maisons',name:['Château de Maisons','Schloss Maisons'],place:['Maisons-Laffitte, France','Maisons-Laffitte, Frankreich'],spot:[2.15381,48.9472],zero:35,survey:230,office:'fr',park:85,reach:210,woods:[170,.05],themes:[['6',['Baroque','Barock']]],
  clear:clearOf([V.ring([[-51,-67],[51,-67],[51,190],[-50,190]])]),
  level:[[V.ring([[-47,-28],[-32.8,-28],[-32.8,24.3],[-47,24.3]]),MOAT],[V.ring([[32.8,-28],[47,-28],[47,24.3],[32.8,24.3]]),MOAT],[V.ring([[-33,0],[33,0],[33,24.3],[-33,24.3]]),MOAT],[V.ring([[-33,-30],[33,-30],[33,-10],[-33,-10]]),-.12],[V.ring([[-52,26],[52,26],[52,38.4],[-52,38.4]]),-2.12],[V.ring([[-52,40.6],[52,40.6],[52,50],[-52,50]]),-5.6]],
  look:{loose:true,wall:['#e4dccb',6],trim:'#e6dfcf',windows:{wide:1.2,high:1.6,every:7,story:3.3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outlines of the house and the heights of its cornices, roofs and chimneys. The fronts, the stairs and the gate are drawn by hand after photographs, to about half a metre. The two halves are drawn as mirror images. Estimated are parts of the outer side fronts and of the vaults over the moat. Reliefs, capitals and garlands are simplified. The box hedges of older photographs are missing, because the garden follows the newest aerial picture. The inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse des Hauses und die Höhen von Gesimsen, Dächern und Kaminen. Die Fronten, die Treppen und das Tor sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die beiden Hälften sind Spiegelbilder. Geschätzt sind Teile der äußeren Seitenfronten und die Gewölbe über dem Graben. Reliefs, Kapitelle und Girlanden sind vereinfacht. Die Buchshecken älterer Fotografien fehlen, weil der Garten dem neuesten Luftbild folgt. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The house is a national monument. The stables and the forecourt are gone.','Das Haus ist ein Nationaldenkmal. Marstall und Vorhof sind verschwunden.']]],
  home:[P(1,2).toSpliced(1,0,10),152,14,118],cover:[P(0,2).toSpliced(1,0,10),152,13,112],mini:{view:[P(0,0).toSpliced(1,0,6),150,26,125],foot:-6},
  sights:[[['Garden front','Gartenseite'],P(0,9).toSpliced(1,0,12),128.9,5,74],[['Court front','Hofseite'],P(0,-6).toSpliced(1,0,12),309,5,66],[['Three orders','Drei Ordnungen'],P(0,10).toSpliced(1,0,13),140,3,34],[['Portico and balcony','Säulenhalle und Balkon'],P(-27,10).toSpliced(1,0,8),160,6,36],[['Dome and lantern','Kuppel und Laterne'],P(0,0).toSpliced(1,0,28),325,16,34],[['Dry moat','Trockener Graben'],P(-30,2).toSpliced(1,0,6),245,16,62],[['The low wing','Der niedrige Flügel'],P(-26,-16).toSpliced(1,0,8),285,9,46],[['The gate','Das Tor'],P(0,-66).toSpliced(1,0,5),315,5,34],[['From above','Von oben'],P(0,0).toSpliced(1,0,2),140,52,190]],
  story:[['François Mansart built the house for René de Longueil. A contract for eight Ionic columns shows that work had begun by 1634. The gable towards the garden bears the date 1646.','François Mansart baute das Haus für René de Longueil. Ein Vertrag über acht ionische Säulen zeigt, dass die Arbeiten 1634 schon liefen. Am Giebel zum Garten steht die Jahreszahl 1646.'],
    ['In 1777 it went to the Count of Artois, in 1804 to Marshal Lannes and in 1818 to the banker Jacques Laffitte. The stables were pulled down in 1834.','1777 kam es an den Grafen von Artois, 1804 an Marschall Lannes und 1818 an den Bankier Jacques Laffitte. 1834 wurde der Marstall abgerissen.'],
    ['In 1878 the forecourt disappeared, and a railing from the castle of Mailly closed the court. The ministry of culture calls the house the best preserved work of Mansart and a forerunner of Vaux-le-Vicomte and Versailles.','1878 verschwand der Vorhof, seither schließt ein Gitter vom Schloss Mailly den Hof ab. Das Kulturministerium nennt das Haus das am besten erhaltene Werk Mansarts und einen Vorläufer von Vaux-le-Vicomte und Versailles.']],
  sources:[['Région Île-de-France, Inventaire du patrimoine: Château de Maisons','https://inventaire.iledefrance.fr/dossier/pdf/9b0d77ab-38f4-43bb-9970-27407bbeb056/chateau-de-maisons.pdf'],['Ministère de la culture: Château de Maisons','https://www.culture.gouv.fr/rechercher-une-publication-du-ministere-de-la-culture/repertoire-des-informations-publiques/Monuments-nationaux/chateau-de-maisons']]
})
