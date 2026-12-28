import {surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,DARK,frame,GLASS,IRON,LEAVES,middle,PAVING,PLAIN,rect,SLATE,WATER,within} from './kit.js'

// Walls and most roofs keep the official survey. The five round towers, the gilded dome, the garden hall's dome, the clock turret, the forecourt
// with its columns and the choir of the church are drawn by hand after photographs of every side and after the surface model. The court lies at 2.
const WALL='#e2c799',TRIM='#ecd8b0',PALE='#d9bd8c',RED='#a4523a',DARKRED='#7c4234',SLATES='#5b5e62',LEAD='#7b7d7d',GOLD='#dcae3e',COPPER='#7fb8a4',BRONZE='#4d3f3a',GREY='#a6a193',WHITE='#e9e6dc',COLUMN='#bdb893',GRASS='#64813f',SAND='#d3c5a6'
const T1=[-12.4,-43.1],T2=[-31.9,-26.1],T3=[-43,24.5],T4=[-1.8,50.6],MAIN=[41.4,18.9],DOME=[-10.1,-21.3],HALL=[-21,13.9],CLOCK=[2.8,26.4],CONE=[46.2,-13.6],ONION=[39.8,-28.3]
// Faces of walls, from left to right as seen from outside. First the lake, then clockwise, then the court.
const f={w1:F([-32.9,-21.6],[-36.2,-7]),w2:F([-36.3,-7.1],[-39,5.4]),w3:F([-38.4,5.6],[-41.7,20.4]),gate:F([-14.7,-39.5],[-27.9,-28.1]),s1:F([-41.3,28.4],[-32,34.2]),s2:F([-31.2,39.3],[-20.2,46.3]),s3:F([-18.2,43],[-6,50.6]),
  e1:F([1.3,47.9],[24.8,30.9]),red:F([27.4,33.2],[37.7,22.3]),long:F([42.1,14],[46.3,-12.3]),church:F([39.3,-13.5],[40.6,-25.4]),north:F([36.8,-27.6],[19.8,-30.2]),k1:F([20.2,-33.1],[7.1,-35]),k2:F([7.1,-35.5],[-6.1,-37.7]),k3:F([-6.1,-37.7],[-8.8,-40.8]),
  cw:F([-18,6.2],[-12.7,-17.2]),cs:F([.4,27.4],[-14.4,18]),ce:F([27.9,11.3],[4.5,28.6]),cl:F([31.3,-14.9],[27.9,11.3]),cn:F([4.4,-18.5],[31.3,-14.9]),ck:F([-5.5,-20.7],[4.5,-19]),stair:F([25,1.1],[23.3,11.9]),
  b1:F([-13.4,16.4],[-13.1,12.2]),b2:F([-13.1,12.2],[-14.9,8.7]),b3:F([-14.9,8.7],[-18,6.2]),gw:F([-15.3,5.6],[-10.9,-14.5]),gs:F([-.1,24.4],[-11.6,16.9]),ge:F([23.3,11.9],[6.8,24.2]),gl:F([29.3,-12.6],[27.2,1.4]),gn:F([-3.2,-17.8],[29.3,-12.6])}
const FLOORS=[12.4,17.6,22.7],WALK=28.4
const GARDEN=[[-34,-31],[-40.6,-33.3],[-42.2,-30.9],[-43.2,-27.2],[-43,-22.9],[-41.9,-20.3],[-39.9,-17.6],[-45.4,7.3],[-46.8,14],[-53.5,12.2],[-62,31.6],[-44.2,37.5],[-42.3,33.1],[-38.3,34.9],[-33.9,37.1],[-29,36],[-29,-20]],YARD=[[-6,-47.6],[19.6,-44.6],[21.8,-44.3],[20.2,-32],[7,-34],[-7,-37]]
const CHOIR=[[39.3,-13.5],[40.6,-25.4],[48.3,-24.1],[50.9,-21.6],[51.4,-18.8],[50.1,-16],[45.4,-12.5]]
const deg=g=>g.turn+90

/** Takes out of the survey what is drawn by hand, and moves the terraces to the heights of the surface model. */
function prepare(data){
  if(data.around)data.around.trees=data.around.trees.filter(([x,z])=>!(within(GARDEN,x,z)||within(YARD,x,z)||Math.hypot(x-MAIN[0],z-MAIN[1])<26||x>-60&&x<-10&&z>-72&&z<-26||x>-52&&x<-38&&z>-22&&z<16||x>62&&x<106&&z>20&&z<62))
  const h=data.find(b=>b.top>50);if(!h||h.ready)return;h.ready=true;for(const b of data)if(b.foot.some(r=>r[0][0]>80&&r[0][0]<108&&r[0][1]>34&&r[0][1]<62)&&b.top<8)b.skip=true
  const round=[...[T1,T2,T3,T4].map(c=>[...c,4.7]),[...MAIN,5.4],[...DOME,5.2],[...HALL,4.7],[...CLOCK,2.9],[...CONE,1.7]],is=(a,b)=>Math.abs(a-b)<.06,has=(r,x,z,y)=>r.some(p=>Math.hypot(p[0]-x,p[2]-z)<.2&&(y===undefined||is(p[1],y)))
  h.faces=h.faces.filter(([kind,[r]])=>{
    if(kind===2)return true
    const top=Math.max(...r.map(p=>p[1])),low=Math.min(...r.map(p=>p[1]))
    if(round.some(([x,z,q])=>r.every(p=>Math.hypot(p[0]-x,p[2]-z)<q)))return false
    if(is(top,6.3)||is(top,2.7)||is(top,11.4)&&!has(r,39.3,-13.5,31.3))return false
    if(has(r,-37.7,-.8,39.1)||has(r,-24.6,2,39.1)||has(r,-21.3,-33.8)||has(r,-13.3,-25,36.6)||is(top,30.6)&&low>28)return false
    return !(kind&&(has(r,1.3,47.9)&&has(r,24.8,30.9)||has(r,-20.2,46.3)&&has(r,-31.2,39.3)))
  })
  const to=[[6.3,0],[2.9,6.6],[10.3,7.7],[11.4,0],[12.2,11.6],[13.2,12],[14.5,13.4]];for(const p of h.points)for(const [a,b] of to)if(is(p[1],a)){p[1]=b;break}
}

const tools=k=>{
  const m=carpenter(k,{stone:WALL,trim:TRIM,roof:SLATES,bar:'#5a4a40',dark:'#3b3835'}),{loose,block}=m,u=k.using
  /** A window with a stone cross between two flat pilasters. */
  const cross=(g,c,y,w=1.5,h=3,{n=2,ink=TRIM,side:e=.2,hood=true}={})=>{loose(ink,PLAIN,()=>{
    block(g,c-w/2-e,c-w/2,y,y+h,.1);block(g,c+w/2,c+w/2+e,y,y+h,.1);block(g,c-w/2-e-.08,c+w/2+e+.08,y-.2,y,.2)
    if(hood)block(g,c-w/2-e-.1,c+w/2+e+.1,y+h+.04,y+h+.26,.22)
    for(let i=1;i<n;i++)block(g,c-w/2+w*i/n-.07,c-w/2+w*i/n+.07,y,y+h,-.08,-.3);if(h>1.5)block(g,c-w/2,c+w/2,y+h*.62,y+h*.62+.13,-.08,-.3)});return [[g.at(c),y,'rect',w,h,.34,'pane']]}
  /** Round-headed lights of terracotta beside each other, with a flat arch over all of them. */
  const lights=(g,c,y,n=3,w=.95,h=2.8,{ink=RED,gap=.26,bow=true,deep=.36}={})=>{const all=n*w+(n-1)*gap,o=[];for(let i=0;i<n;i++)o.push([g.at(c-all/2+w/2+i*(w+gap)),y,'round',w,h,deep,'pane'])
    loose(ink,PLAIN,()=>{for(let i=0;i<=n;i++){const a=c-all/2+i*(w+gap)-gap;block(g,a+.02,a+gap-.02,y,y+h-w/2,.08,-.1)}block(g,c-all/2-gap-.1,c+all/2+gap+.1,y-.28,y,.2)
      if(bow){const a=all/2+gap*.6,p=t=>spot(g,c+t*a,.08,y+h+.12+(1-t*t)*w*.75);for(let i=0;i<8;i++)k.beam(p(i/4-1),p((i+1)/4-1),.34,.2);for(const s of [-1,1])block(g,c+s*a-.16,c+s*a+.16,y+h-w*.5,y+h+.2,.18)}else for(let i=0;i<n;i++)m.arch(g,c-all/2+w/2+i*(w+gap),y,y+h-w/2,w/2,.13,.08,6)})
    return o}
  /** Pilasters over all floors, two between the windows. */
  const ribs=(g,list,y0,y1,{ink=TRIM,w=.34}={})=>loose(ink,PLAIN,()=>{for(const c of list){block(g,c-w/2,c+w/2,y0,y1-.5,.13);block(g,c-w*.75,c+w*.75,y1-.5,y1,.22)}})
  const string=(g,y,{u0=0,u1=g.long,h=.3,o=.2,ink=TRIM}={})=>loose(ink,PLAIN,()=>block(g,u0,u1,y,y+h,o))
  /** The main cornice on small consoles, with a balustrade on it. */
  const cornice=(g,y,{u0=0,u1=g.long,rail=true,ink=TRIM,out=.6,every=.95}={})=>loose(ink,PLAIN,()=>{
    block(g,u0,u1,y-1.75,y-1.5,.14);block(g,u0,u1,y-.35,y,out);const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)block(g,u0+e*(i+.3),u0+e*(i+.7),y-1.15,y-.35,out*.8,-.05,.08)
    if(rail)m.balustrade(g,u0,u1,y,{h:.95,every:2.9,step:.46,out:out-.25,ink})})
  /** A roof with four slopes on corners given in order, the ridge from a to b. */
  const slopes=(list,ink=SLATES,kind=SLATE)=>u({ink,kind},()=>{for(const q of list){const [a,b,c]=q,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);const r=n<0?[...q].reverse():q;r.length===4?k.quad(...r):k.polygon(r)}})
  const hip=(c,y,a,b,top,ink)=>{const P=([x,z],h)=>[x,h,z],[p,q,r,s]=c.map(v=>P(v,y)),A=P(a,top),B=P(b,top);slopes([[p,q,A],[q,r,B,A],[r,s,B],[s,p,A,B]],ink)}
  /** A gilded comb on a ridge. */
  const comb=(a,b,y)=>loose(GOLD,PLAIN,()=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.55),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];k.beam([a[0],y+.1,a[1]],[b[0],y+.1,b[1]],.12,.16);for(let i=1;i<n;i++){const [x,z]=at(i/n);k.beam([x,y,z],[x,y+.62,z],.07);k.cone(x,z,.02,.13,y+.4,y+.52,4)}for(const [x,z] of [a,b]){k.cone(x,z,.16,.07,y,y+1.3,6);k.cone(x,z,.04,.2,y+1.2,y+1.4,7);k.cone(x,z,.2,.03,y+1.4,y+2.2,7)}})
  /** A stone point with a gilded ball. */
  const needle=(x,z,y,h=1.7,r=.24,ink=PALE)=>{loose(ink,PLAIN,()=>{k.box(frame(x,z),r*2,r*2,y,y+h*.22);k.cone(x,z,r*1.25,r*1.25,y+h*.22,y+h*.3,6);k.cone(x,z,r*.95,.03,y+h*.3,y+h,6)});loose(GOLD,PLAIN,()=>k.cone(x,z,.09,.02,y+h,y+h+.35,5))}
  /** One of the many chimneys built like little bell towers. */
  const stack=(x,z,turn,y0,top,{w=1.35,ink=WALL}={})=>{const g=frame(x,z,turn),m2=top-2.9
    u({ink,kind:ASHLAR},()=>k.solid(rect(g,w,w),y0,m2));loose(TRIM,PLAIN,()=>{k.box(g,w+.3,w+.3,m2-.15,m2+.15);k.box(g,w*.42,w*.42,m2,top-.9);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [px,pz]=[x+(g.ux*a-g.uz*b)*(w/2-.13),z+(g.uz*a+g.ux*b)*(w/2-.13)];k.beam([px,m2,pz],[px,top-.9,pz],.25,.25)}k.box(g,w+.12,w+.12,top-1.15,top-.75);k.box(g,w+.45,w+.45,top-.75,top-.5)})
    loose(LEAD,PLAIN,()=>k.roof(g,w+.1,w+.1,top-.5,.45,{over:.18,hip:.5}));const r=rect(g,w,w);loose('#33433f',PLAIN,()=>r.forEach((p,i)=>{const s=F(r[(i+1)%4],p);k.quad(...[[-.28,m2-2.4],[.28,m2-2.4],[.28,m2-.8],[-.28,m2-.8]].map(([a,y])=>spot(s,s.long/2+a,.03,y)));}))
    loose(RED,PLAIN,()=>r.forEach((p,i)=>{const s=F(r[(i+1)%4],p),q=t=>spot(s,s.long/2+Math.cos(t)*.36,.05,m2-3.3+Math.sin(t)*.36);for(let j=0;j<6;j++)k.beam(q(j*1.047),q(j*1.047+1.047),.12,.08)}))}
  /** A dormer with a pediment on a façade: c its middle, w wide, from y to eave, its top above. back: how deep. */
  const gabled=(g,c,w,y,eave,top,openings,{o=0,back=2.6,ink=WALL,shape='arc',roof=LEAD,side:pins=true}={})=>{
    const q=g.part(c-w/2,c+w/2,o),r=[q.at(0),q.at(w),q.at(w,-back),q.at(0,-back)];u({ink,kind:ASHLAR},()=>k.solid(r,y,eave,{openings:openings(q,w/2)}))
    loose(ink===RED||ink===DARKRED?ink:TRIM,PLAIN,()=>{block(q,-.12,w+.12,eave-.25,eave,.22);block(q,0,.24,y,eave-.25,.1);block(q,w-.24,w,y,eave-.25,.1)})
    const h=top-eave,line=shape==='arc'?Array.from({length:9},(_,i)=>{const a=Math.PI*(1-i/8);return [w/2+Math.cos(a)*w*.36,eave+h*.25+Math.sin(a)*h*.6]}):shape==='scroll'?[[w*.02,eave],[w*.02,eave+h*.12],[w*.1,eave+h*.2],[w*.18,eave+h*.42],[w*.3,eave+h*.5],[w*.32,eave+h*.74],[w*.42,eave+h*.9],[w*.5,eave+h*.95],[w*.58,eave+h*.9],[w*.68,eave+h*.74],[w*.7,eave+h*.5],[w*.82,eave+h*.42],[w*.9,eave+h*.2],[w*.98,eave+h*.12],[w*.98,eave]]:[[0,eave],[w/2,top],[w,eave]]
    const outline=shape==='arc'?[[w*.05,eave],...line,[w*.95,eave]]:line,n=q.frame(w/2,-.22)
    u({ink,kind:ASHLAR},()=>k.plate(n,outline.map(([a,b])=>[a-w/2,b]).reverse(),[],.44));loose(TRIM===ink?PALE:ink===RED?RED:TRIM,PLAIN,()=>{for(let i=1;i<outline.length;i++)k.beam(spot(q,outline[i-1][0],-.2,outline[i-1][1]),spot(q,outline[i][0],-.2,outline[i][1]),.6,.16)})
    slopes([[spot(q,0,-.3,eave),spot(q,w/2,-.3,eave+h*.7),spot(q,w/2,-back-h,eave+h*.7),spot(q,0,-back,eave)],[spot(q,w,-.3,eave),spot(q,w/2,-.3,eave+h*.7),spot(q,w/2,-back-h,eave+h*.7),spot(q,w,-back,eave)]],roof,PLAIN)
    const [x,z]=q.at(w/2,-.2);needle(x,z,top-.05,1.5,.2);if(pins)for(const s of [.12,w-.12]){const [a,b]=q.at(s,-.15);needle(a,b,eave,1.7,.2)}}
  /** A gable of the Long House: three round lobes of terracotta, the middle one higher. */
  const lobes=(g,c,y,{w=6.2,top=30.4,ink=RED,o=.06}={})=>{const h=top-y,q=g.part(c-w/2,c+w/2,o),a=w*.17,n=q.frame(w/2,-.2),line=[[0,y]],lobe=(m,r,b)=>{for(let i=0;i<=8;i++){const t=Math.PI*(1-i/8);line.push([m+Math.cos(t)*r,b+Math.sin(t)*r])}}
    lobe(a,a,y+h*.42);line.push([w*.335,y+h*.42],[w*.335,y+h*.72]);lobe(w/2,w*.165,y+h*.72);line.push([w*.665,y+h*.42]);lobe(w-a,a,y+h*.42);line.push([w,y]);u({ink,kind:PLAIN},()=>k.plate(n,line.map(([s,b])=>[s-w/2,b]).reverse(),[],.4))
    loose(DARKRED,PLAIN,()=>{for(const b of [0,h*.22,h*.42])block(q,0,w,y+b,y+b+.16,.12);block(q,w*.33,w*.67,y+h*.72,y+h*.72+.16,.14);for(const s of [0,w*.17,w*.33,w*.5,w*.67,w*.83,w])block(q,Math.max(0,s-.12),Math.min(w,s+.12),y,y+h*(s>w*.3&&s<w*.7?.72:.42),.09);for(const [s,b,r] of [[a,h*.42,a],[w/2,h*.72,w*.165],[w-a,h*.42,a]])for(let i=0;i<8;i++){const p=t=>spot(q,s+Math.cos(t)*(r-.08),.04,y+b+Math.sin(t)*(r-.08));k.beam(p(i*.3927),p(i*.3927+.3927),.2,.16)}})
    loose('#c06b4b',PLAIN,()=>{for(const [s,b] of [[a,h*.42],[w/2,h*.72],[w-a,h*.42]])for(let i=1;i<6;i++){const t=i*.5236;k.beam(spot(q,s,.03,y+b+.2),spot(q,s+Math.cos(t)*a*.72,.03,y+b+.1+Math.sin(t)*a*.72),.13,.08)}
      for(const s of [w*.085,w*.25,w*.415,w*.585,w*.75,w*.915])for(const b of [h*.08,h*.28])block(q,s-.22,s+.22,y+b,y+b+h*.1,.1)});for(const [s,b] of [[0,h*.42],[w*.335,h*.72],[w*.665,h*.72],[w,h*.42]]){const [x,z]=q.at(s,-.1);loose(RED,PLAIN,()=>{k.cone(x,z,.2,.14,y+b,y+b+.55,6);k.cone(x,z,.24,.08,y+b+.55,y+b+.95,6)})}
    slopes([[spot(q,w*.17,-.3,y),spot(q,w/2,-.3,y+h*.72),spot(q,w/2,-6.5,y+h*.72),spot(q,w*.17,-6.5,y)],[spot(q,w*.83,-.3,y),spot(q,w/2,-.3,y+h*.72),spot(q,w/2,-6.5,y+h*.72),spot(q,w*.83,-6.5,y)]])}
  const wheel=(x,z,r,y,n,ink=TRIM,h=.9)=>{const p=arc(x,z,r,0,360,n);loose(ink,PLAIN,()=>p.forEach((a,i)=>{const s=F(p[(i+1)%n],a);m.balustrade(s,0,s.long,y,{h,every:9,step:.5,ink,pier:.26})}))}
  const walls=(a,ops,y0,y1)=>u({ink:WALL,kind:ASHLAR},()=>front(k,a,[[0,y0],[a.long,y0],[a.long,y1],[0,y1]],ops))
  return {...m,cross,lights,ribs,string,cornice,slopes,hip,comb,needle,stack,gabled,lobes,wheel,walls}
}

function openings(k,ground,data){
  prepare(data)
  const t=tools(k),{loose,block,cross,lights,ribs,string,cornice}=t,list=[],put=(...a)=>a.forEach(q=>list.push(...q))
  const palace=(g,at,{base=true,attic=true,rows=FLOORS,w=1.5,rib}={})=>{for(const c of at){for(const y of rows)put(cross(g,c,y,w,3));if(base)put(cross(g,c,8.2,w*.85,1.9,{hood:false}));if(attic)for(const s of [-.5,.5])put(cross(g,c+s,WALK-1,.75,1.15,{n:1,side:.08,hood:false}))}
    for(const y of [11.3,16.7,21.8])string(g,y);ribs(g,rib||at.flatMap(c=>[c-w/2-.62,c+w/2+.62]),11.6,26.2);cornice(g,27.2)}
  // The front to the castle lake.
  palace(f.w1,[2.6,6.1,9.8,13.2]);palace(f.w3,[2.2,5.6,9,12.6]);for(const g of [f.w1,f.w3])string(g,28.95,{h:.25,o:.35})
  // The southern front beside its middle part, and the kitchen houses to the north.
  palace(f.s1,[4.2,8.4],{attic:false});palace(f.s3,[2.6,6.8],{attic:false});for(const [g,at] of [[f.s1,[4.2,8.4]],[f.s3,[2.6,6.8]]])for(const c of at)for(const s of [-.5,.5])put(cross(g,c+s,WALK-.6,.75,1,{n:1,side:.08,hood:false}))
  palace(f.k1,[2.6,6.7,10.8],{attic:false});palace(f.k2,[3.4,6.7,10],{attic:false});palace(f.k3,[1.9],{attic:false,w:1.2})
  for(const g of [f.k1,f.k2])string(g,29.05,{h:.3,o:.4});
  // The Long House to the gardens: three floors of terracotta arcades.
  for(const c of [7.2,11.2,15.4,19.7,23.8]){if(c!==15.4)put(lights(f.long,c,10.6,3,.85,2.9),lights(f.long,c,5.2,3,.75,2,{bow:false}));put(lights(f.long,c,15.4,3,.85,2.8))}
  for(const c of [6.6,14.7,22.8])for(const s of [-2,0,2])put(lights(f.long,c+s,20.5,2,.62,2.4,{bow:false,gap:.2}))
  for(const [y,h] of [[8.6,.4],[14.4,.45],[19.2,.7]])string(f.long,y,{h,ink:RED});loose(RED,PLAIN,()=>{for(const c of [6.6,14.7,22.8])for(const s of [-3.05,-1,1,3.05])block(f.long,c+s-.18,c+s+.18,19.9,23.6,.16);block(f.long,3,26.6,23.55,23.95,.3)})
  for(const c of [3.1,7.7])put(lights(f.red,c,15.2,3,.85,2.8),lights(f.red,c,10,3,.85,2.8));put(lights(f.red,3.1,5.4,2,.8,2),lights(f.red,7.7,5.4,2,.8,2))
  for(const [y,h] of [[8.6,.35],[14,.45],[19.4,.5]])string(f.red,y,{h,ink:RED,u1:10.6});loose(DARKRED,PLAIN,()=>{block(f.red,0,10.6,19.9,22.7,.1);block(f.red,0,10.6,22.7,23.1,.32)});loose('#b8694c',PLAIN,()=>{for(let i=0;i<15;i++)block(f.red,.25+i*.69,.65+i*.69,20.4,22.2,.17)})
  // House over the church, to the garden and to the north.
  for(const c of [2.6,8.4]){for(const y of [14.2,18.8])for(const s of [-.65,.65])put(cross(f.church,c+s,y,.95,2.3,{n:1}));}put(lights(f.church,5.6,23.8,3,.6,1.7,{ink:TRIM,bow:false}));for(const y of [12.9,17.8,22.8])string(f.church,y)
  for(const c of [2.6,6.7,13.6]){for(const y of [10.2,14.8,19.2])for(const s of c>9?[-1.2,0,1.2]:[-.62,.62])put(cross(f.north,c+s,y,.9,2.5,{n:1}));put(cross(f.north,c,7,1,1.7,{hood:false}))}for(const y of [9.2,13.8,18.4])string(f.north,y);cornice(f.north,23.7,{rail:false,out:.45})
  // The court: rows of crosses over the galleries.
  for(const c of [2.8,7.6,12.3,17,21.6])for(const y of [13.1,17.9,22.9])put(cross(f.cw,c,y,1.5,2.7));for(const c of [6.2,10.6,15])for(const y of [13.1,17.9,22.9])put(cross(f.cs,c,y,1.5,2.7))
  for(const [g,at] of [[f.cw,[.6,5.2,10,14.7,19.3,23.4]],[f.cs,[4.2,8.4,12.8,17]]]){for(const c of at)ribs(g,[c-.4,c+.4],12.4,26);for(const y of [16.9,21.9])string(g,y);cornice(g,27.6)}
  for(const g of [f.b1,f.b2,f.b3]){const c=g.long/2;for(const y of [13.2,18,23])put(lights(g,c,y,y>20?2:1,y>20?.9:1.5,3,{ink:TRIM,bow:false}));for(const y of [17,22])string(g,y);cornice(g,27.6)}
  for(const c of [2.4,6,9.6])for(const y of [17.6,22.7])put(cross(f.cn,c,y,1.4,2.7));for(const c of [16.4,20.4,24.4])for(const s of [-.6,.6])put(cross(f.cn,c+s,18.6,.85,2.3,{n:1}));for(const c of [3.6,7])for(const y of [17.6,22.7])put(cross(f.ck,c,y,1.4,2.7))
  string(f.cn,22);string(f.ck,22);cornice(f.ck,27.6);cornice(f.cn,28.6,{u1:13.3,rail:false})
  for(const c of [3.2,7.9])put(lights(f.ce,c,13.4,3,.8,2.8));string(f.ce,18.2,{h:.5,u1:11,ink:RED});loose(DARKRED,PLAIN,()=>{block(f.ce,0,11,20.4,23,.1);block(f.ce,0,11,23,23.4,.3)});loose('#b8694c',PLAIN,()=>{for(let i=0;i<15;i++)block(f.ce,.35+i*.7,.75+i*.7,20.8,22.5,.17)})
  for(const c of [14.4,19.6])for(const y of [13,17.2,21.2])for(const s of [-.65,.65])put(cross(f.ce,c+s,y,.95,2.2,{n:1}));for(const y of [16.4,20.4])string(f.ce,y,{u0:11,u1:23})
  for(const c of [3,7.6,12.2])for(const s of [-1,1])put(lights(f.cl,c+s,20.3,2,.62,2.4,{bow:false,gap:.2}));for(const c of [2.6,7.6,12.6])put(lights(f.cl,c,17.2,2,.7,1.9,{bow:false}));string(f.cl,19.4,{h:.5,ink:RED});loose(RED,PLAIN,()=>block(f.cl,0,f.cl.long,23.5,23.9,.3))
  // The galleries: arches below, three lights under a red arch above.
  const gallery=(g,n,y,h,w=2.6)=>{const e=g.long/n;for(let i=0;i<n;i++){const c=(i+.5)*e;put([[g.at(c),1.9,'round',Math.min(w,e-1.2),4,.9,'dark']],lights(g,c,y,3,.72,h));loose(PALE,PLAIN,()=>t.arch(g,c,1.9,5.9-Math.min(w,e-1.2)/2,Math.min(w,e-1.2)/2,.22,.1,8))}
    loose(PALE,PLAIN,()=>{for(let i=0;i<=n;i++){const c=Math.max(.3,Math.min(g.long-.3,i*e));block(g,c-.28,c+.28,1.7,6.2,.26);block(g,c-.36,c+.36,6.2,6.7,.38)}block(g,0,g.long,6.7,7.2,.42)});loose(RED,PLAIN,()=>{for(let i=0;i<=n;i++){const c=Math.max(.2,Math.min(g.long-.2,i*e));block(g,c-.18,c+.18,7.2,y+h+1,.14)}})}
  gallery(f.gw,5,7.9,2.7);gallery(f.gs,3,7.9,2.7);gallery(f.ge,5,7.9,2.7);gallery(f.gl,3,9.4,3.2);gallery(f.gn,8,9.4,3.2);for(const g of [f.gw,f.gs,f.ge])cornice(g,12,{rail:false,out:.45,every:1.3});for(const g of [f.gl,f.gn])cornice(g,16.8,{rail:false,out:.45,every:1.3})
  // The stair house: terracotta pilasters, busts and coats of arms, and a relief in its gable.
  {const g=f.stair,L=g.long;for(const [c,w] of [[2.1,1.6],[L/2,1.9],[L-2.1,1.6]])for(const y of [8.6,14.4]){put([[g.at(c),y,'round',w,3.7,.35,'pane']]);loose(RED,PLAIN,()=>t.arch(g,c,y,y+3.7-w/2,w/2,.26,.12,10));if(c!==L/2)put([[g.at(c),y+4.15,'ring',.7,.7,.25,'pane']])}
    put([[g.at(L/2),1.9,'round',2.4,4.2,.7,'door']]);loose(RED,PLAIN,()=>{for(const c of [.35,3.6,4.35,6.7,7.4,L-.35])block(g,c-.24,c+.24,7,21.3,.2);for(const y of [7,13.3,19.3,21.3])block(g,-.1,L+.1,y,y+.45,.34);block(g,L/2-1.6,L/2+1.6,6.2,6.6,.7)});loose(TRIM,PLAIN,()=>{for(const y of [9.4,15.2])for(const c of [3.98,7.05]){block(g,c-.18,c+.18,y,y+1.5,.14);t.oval(g,c,y+2.6,.2,.28)}})}
  // The bastion garden and the terrace walls.
  return list
}

function more(k,ground,p,data){
  const t=tools(k),{loose,block,cross,lights,string,ribs,cornice,hip,comb,needle,stack,gabled,lobes,wheel,figure}=t,u=k.using,stone=draw=>u({ink:WALL,kind:ASHLAR},draw)
  /** Walls of an outline that go down to the ground, with a floor of their own on top. */
  const terrace=(ring,y,top,from=y0)=>u({ink:PALE,kind:ASHLAR},()=>k.solid(ring,from,y,{top}))
  // A round tower at a corner: windows at the bearings of the list, a walk at 28, dormers in its roof and a lantern on top.
  const corner=([x,z],list,{r=4.6,R=3.92}={})=>{
    const low=drum(x,z,r,list.map(b=>[b,2.1]),32),up=drum(x,z,R,list.map(b=>[b,1.7]),32),a=[],b=[],D=[0,1,2,3,4].map(i=>list[0]+i*72)
    for(const s of list){const g=side(x,z,r,s,2.1);for(const y of FLOORS)a.push(...cross(g,1.05,y,1.35,3));a.push(...cross(g,1.05,8.4,1.1,1.7,{hood:false}))}
    for(const s of D){const g=side(x,z,R,s,1.7);if(list.includes(s))b.push(...cross(g,.85,31,.95,1.7,{n:1}),[g.at(.5),29.2,'rect',.3,.85,.3,'dark'],[g.at(1.2),29.2,'rect',.3,.85,.3,'dark'])
      const c=[g.at(-.1,.28),g.at(1.8,.28),g.at(1.8,-2.6),g.at(-.1,-2.6)];stone(()=>k.solid(c,33.4,36.6,{openings:[[g.at(.85,.28),34.1,'rect',.85,1.8,.3,'pane']]}));loose(TRIM,PLAIN,()=>{block(g,-.2,1.9,33.2,33.6,.5);block(g,-.2,1.9,36.4,36.75,.46);for(const q of [0,1.7]){block(g,q-.17,q+.17,30.4,36.4,.42,-.1);block(g,q-.12,q+.12,29.9,30.4,.3,-.1,.05)}})
      t.slopes([[spot(g,-.2,.4,36.7),spot(g,.85,.4,37.7),spot(g,.85,-2.6,37.7),spot(g,-.2,-2.6,36.7)],[spot(g,1.9,.4,36.7),spot(g,.85,.4,37.7),spot(g,.85,-2.6,37.7),spot(g,1.9,-2.6,36.7)]],LEAD,PLAIN);loose(TRIM,PLAIN,()=>k.polygon([spot(g,-.1,.36,36.7),spot(g,1.8,.36,36.7),spot(g,.85,.36,37.6)]));for(const [q,h,v] of [[0,36.7,1.3],[1.7,36.7,1.3],[.85,37.5,1.2]]){const [m,n]=g.at(q,.2);needle(m,n,h,v,.17)}}
    stone(()=>{k.solid(low,y0,27.3,{openings:a});k.solid(up,27.2,33.9,{openings:b})})
    loose(TRIM,PLAIN,()=>{for(const y of [7.4,11.3,16.7,21.8])k.cone(x,z,r+.2,r+.2,y,y+.32,36);k.cone(x,z,r+.12,r+.12,25.7,25.95,36);k.cone(x,z,r+.2,r+.62,26.9,27.3,36);k.cone(x,z,r+.66,r+.66,27.3,27.65,36);for(let i=0;i<26;i++)block(side(x,z,r,i*360/26,.44),0,.44,26.2,27.1,.44,-.1,.08);k.cone(x,z,R+.12,R+.3,33.3,33.9,36)});wheel(x,z,r+.5,27.65,14)
    loose(SLATES,SLATE,()=>{k.cone(x,z,R+.3,R-.35,33.88,34.9,32);k.cone(x,z,R-.35,1.15,34.9,40.4,32)})
    loose(PALE,PLAIN,()=>{k.cone(x,z,1.35,1.2,40.3,40.7,16);for(let i=0;i<6;i++){const s=i*1.0472;k.cone(x+Math.sin(s)*.86,z-Math.cos(s)*.86,.15,.13,40.7,43,7)}k.cone(x,z,1.15,1.4,42.95,43.3,16);k.cone(x,z,.3,.05,44.6,47.2,8);k.cone(x,z,.36,.3,45.1,45.3,8)});loose(SLATES,PLAIN,()=>{k.cone(x,z,1.3,1.05,43.3,43.9,16);k.cone(x,z,1.05,.25,43.9,44.7,16)});loose(GOLD,PLAIN,()=>k.cone(x,z,.1,.02,47.1,47.7,6))}
  corner(T1,[331,43,259,115]);corner(T2,[311,239,23]);corner(T3,[270,198,342]);corner(T4,[174,246,102])
  main(k,t)

  // The front to the town: Niklot, prince of the Obotrites, on horseback in a high niche.
  {const g=f.gate,L=g.long,c=8.7,o=[],i=[];for(const v of [2.4,L-2.3])for(const y of FLOORS)o.push(...cross(g,v,y,1.45,3));cornice(g,27.2,{u1:3.6});cornice(g,27.2,{u0:13.8})
    for(const y of [11.3,16.7,21.8])string(g,y);o.push(...[4.6,c,12.8].map(v=>[g.at(v),1.6,'round',2.2,4.6,.8,v===c?'door':'dark']));t.walls(g,o.concat([[g.at(c),22,'rect',5.8,6.39,.3,'open']]),-2,28.4)
    const q=g.part(4,13.4,.7),M=q.long/2;for(const s of [-1.35,0,1.35]){i.push([q.at(M+s),17.2,'round',.85,2.9,.4,'pane'],[q.at(M+s),12.6,'round',.85,2.6,.4,'pane']);loose(TRIM,PLAIN,()=>{t.arch(q,M+s,17.2,19.67,.43,.14,.08,8);t.arch(q,M+s,12.6,14.77,.43,.14,.08,8)})}
    i.push([q.at(M),22.2,'round',4,7.1,3,'wall']);for(const s of [-3.2,3.2]){i.push([q.at(M+s),22.4,'round',1.2,2.6,.9,'dark'],[q.at(M+s),17.2,'round',.8,2.4,.35,'wall'],[q.at(M+s),12.6,'round',.8,2.2,.35,'wall']);for(const y of [17.2,12.6]){const [x,z]=q.at(M+s,-.08);figure(x,y,z,1.7,{ink:TRIM,turn:deg(g)})}}
    stone(()=>{k.solid([q.at(0),q.at(2*M),q.at(2*M,-1.2),q.at(0,-1.2)],-2,21.9,{openings:i.filter(v=>v[3]<3&&v[1]<21)});for(const [a,b] of [[0,M-2.95],[M+2.95,2*M]])k.solid([q.at(a),q.at(b),q.at(b,-1.2),q.at(a,-1.2)],21.9,28.4,{openings:i.filter(v=>v[3]<3&&v[1]>22&&(a>0)===(F(q.at(0),q.at(1)).d[0]*(v[0][0]-q.at(M)[0])+F(q.at(0),q.at(1)).d[1]*(v[0][1]-q.at(M)[1])>0))});k.solid([q.at(M-2.95),q.at(M+2.95),q.at(M+2.95,-4),q.at(M-2.95,-4)],21.9,31.2,{openings:[i.find(v=>v[3]===4)]});for(const [a,b,d] of [[3.5,5.7,-.3],[11.7,13.5,-.3],[3.5,13.5,-3.4]])k.solid([g.at(a,d),g.at(b,d),g.at(b,-11.7),g.at(a,-11.7)],27,30.4)})
    loose(TRIM,PLAIN,()=>{t.arch(q,M,22.2,27.3,2,.4,.16,14);block(q,M-3.1,M+3.1,30.9,31.35,.4,-4.1);for(const s of [-2.6,2.6,-4.35,4.35])block(q,M+s-.25,M+s+.25,11.6,s*s>9?26:29.6,.16);for(const y of [15.8,20.4,21.5])block(q,0,2*M,y,y+.35,.24);block(q,0,2*M,28,28.4,.3)
      const P=(a,o)=>spot(q,M+Math.cos(a)*2.9,o,31.35+Math.sin(a)*1.45);for(let j=0;j<12;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12;k.beam(P(a,.15),P(b,.15),.5,.26);k.tri(spot(q,M,.05,31.35),P(b,.05),P(a,.05),[[0,0],[1,0],[.5,1]])}})
    loose(PALE,PLAIN,()=>{for(let j=0;j<7;j++)k.cone(...q.at(M-1.8+j*.6,.12),.3,.12,31.5,32+Math.sin((j+.5)/7*Math.PI)*.5,6)})
    for(const s of [-3.2,3.2]){const a=q.part(M+s-1,M+s+1,0);loose(TRIM,PLAIN,()=>{for(let j=0;j<8;j++){const P=v=>spot(a,1+Math.cos(v)*.95,.1,28.5+Math.sin(v)*.95),A=j*.3927;k.beam(P(A),P(A+.3927),.3,.2);k.tri(spot(a,1,.04,28.5),P(A+.3927),P(A),[[0,0],[1,0],[.5,1]])}});for(const v of [-.1,2.1])needle(...a.at(v,-.2),28.4,1.6,.2)}for(const s of [-2.8,2.8]){const [x,z]=q.at(M+s,-.3);figure(x,31.3,z,1.8,{ink:TRIM,turn:deg(g),arm:s<0})}
    for(const [a,b] of [[0,2.3],[M-1.9,M+1.9],[2*M-2.3,2*M]])t.balustrade(q,a+.1,b-.1,22.2,{h:.85,every:2.4,step:.4,out:-.1})
    // The barrel roof behind it.
    loose(LEAD,PLAIN,()=>{const n=10,P=(j,d)=>{const a=j/n*Math.PI;return spot(g,c-.2-Math.cos(a)*4.1,-d,30.4+Math.sin(a)*3.1)};for(let j=0;j<n;j++)k.quad(P(j,3),P(j+1,3),P(j+1,11.6),P(j,11.6))});stone(()=>{for(const [d,s] of [[3,1],[11.6,-1]]){const r=Array.from({length:11},(_,j)=>spot(g,c-.2-Math.cos(j/10*Math.PI)*4.1*s,-d,30.4+Math.sin(j/10*Math.PI)*3.1));k.polygon(r.reverse())}})
    rider(k,t,q,M,22.6)}

  // The middle of the lake front, with its row of arched windows, corner turrets and dormer; the same roof looks into the court.
  {const g=f.w2,L=g.long,o=[],at=[3.2,6.4,9.6];for(const c of at){for(const y of FLOORS)o.push(...cross(g,c,y,1.5,3));o.push(...cross(g,c,8.2,1.3,1.9,{hood:false}));o.push(...lights(g,c,27.9,2,.72,2.1,{ink:TRIM,bow:true,gap:.16}))}
    for(const y of [11.3,16.7,21.8])string(g,y);ribs(g,[1.6,2,4.5,5.1,7.7,8.3,10.8,11.2],11.6,26.2);cornice(g,27.2);cornice(g,31.1,{rail:false,out:.45});t.walls(g,o,-2,31.1);for(const [a,b] of [[g.at(0,-9),g.at(0)],[g.at(L),g.at(L,-9)]])t.walls(F(a,b),[],27,31.1)
    for(const c of [.75,L-.75]){const [x,z]=g.at(c,.35),r=arc(x,z,1.15,deg(g),deg(g)+360,6);stone(()=>k.solid(r,24.5,32.4,{openings:[]}));loose(TRIM,PLAIN,()=>{k.cone(x,z,.3,1.2,23.2,24.6,6);for(const y of [27.2,31,32.1])k.cone(x,z,1.35,1.35,y,y+.3,6)});loose(BRONZE,PLAIN,()=>k.cone(x,z,1.35,.06,32.4,36.4,6));needle(x,z,36.2,1.2,.12,GOLD)}
    gabled(g,L/2,4.4,31,35,37.3,(q,m)=>lights(q,m,31.9,2,.95,2.5,{ink:TRIM,bow:false}),{o:.1,back:3.4})
    const b=F([-28.4,19.7],[-20.9,-16.5]),B=b.long,w=[];for(const c of [13.6,18,22.4])w.push(...cross(b,c,29,1.3,2.3));
    stone(()=>front(k,b,[[0,27.8],[B,27.8],[B,29.2],[24.3,29.2],[24.3,32.2],[11.8,32.2],[11.8,29.2],[0,29.2]],w));cornice(b,32.2,{u0:11.8,u1:24.3,rail:false,out:.4});for(const [q,d] of [[11.8,1],[24.3,-1]]){const s=d>0?F(b.at(q,-6),b.at(q)):F(b.at(q),b.at(q,-6));t.walls(s,[],28,32.2)}
    const A=[g.at(0),g.at(L),b.at(11.8),b.at(24.3)],mid=(p,q,v)=>[p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v],r0=mid(mid(A[0],A[1],.5),mid(A[2],A[3],.5),.24),r1=mid(mid(A[0],A[1],.5),mid(A[2],A[3],.5),.76);hip(A,31.4,r0,r1,39.1);comb(r0,r1,39.1);gabled(b,18,4.2,32,35.6,37.8,(q,m)=>lights(q,m,32.6,2,.9,2.4,{ink:TRIM,bow:false}),{back:3})}
  for(const [a,b,y] of [[[-28.2,-13.2],[-29.1,-9.1],37.9],[[-33.8,14.4],[-32.8,9.9],37.9],[[-29.8,23.3],[-19.1,30],37.9],[[-17.3,31.2],[-4.5,39.1],38.1],[[9.5,-23.2],[14.3,-22.6],35.7],[[-2.9,-32.2],[2.2,-31.4],37.2]])comb(a,b,y)

  // The middle of the southern front and its sides.
  {const g=f.s2.part(0,f.s2.long,.14),L=g.long;t.gabled(g,L/2,4.2,32.4,36,38.2,(q,m)=>lights(q,m,33,2,.95,2.4,{ink:TRIM,bow:false}),{o:0,back:3.4});const o=[];for(const c of [2.6,6.5,10.4]){for(const y of [...FLOORS,28.2])o.push(...cross(g,c,y,1.6,3));o.push(...cross(g,c,8.2,1.3,1.9,{hood:false}))}for(const y of [11.3,16.7,21.8])string(g,y);ribs(g,[.6,1.3,3.9,5.2,7.8,9.1,11.7,12.4],11.6,26.2);cornice(g,27.2,{rail:false,out:.3});cornice(g,32.4,{rail:false,out:.45})
    stone(()=>k.solid([g.at(0),g.at(L),g.at(L,-3.6),g.at(0,-3.6)],y0,32.4,{openings:o}));for(const c of [.5,L-.5]){const [x,z]=g.at(c,-.3);stone(()=>k.box(g.frame(c,-.3),1.5,1.5,32.3,34.2));loose(TRIM,PLAIN,()=>k.box(g.frame(c,-.3),1.8,1.8,34.1,34.4));loose(BRONZE,PLAIN,()=>k.cone(x,z,1.05,.05,34.4,37.4,4))}
    t.slopes([[spot(g,0,.3,32.4),spot(g,L,.3,32.4),spot(g,L/2,-3.6,39.1)],[spot(g,0,.3,32.4),spot(g,L/2,-3.6,39.1),spot(g,0,-3.6,32.4)],[spot(g,L,.3,32.4),spot(g,L/2,-3.6,39.1),spot(g,L,-3.6,32.4)]]);comb([-23.8,39.6],[-14.7,25.1],39.1)}

  // To the gardens: two bays with onion domes, and houses with scrolled gables.
  {const g=f.e1,L=g.long,o=[],bay=(c,ink)=>{const r=[g.at(c-1.7,1.7),g.at(c+1.7,1.7),g.at(c+1.7,-1.5),g.at(c-1.7,-1.5)],faces=[F(r[0],r[1]),F(r[1],r[2]),F(r[3],r[0])],w=[],[x,z]=g.at(c,.1);faces.forEach((q,i)=>{const m=i===0?1.7:i===1?.85:2.35;for(const y of [6,10.2,14.6,19,23])w.push(...cross(q,m,y,.95,2.1,{n:1}));for(const y of [9.2,13.6,18,22.2])string(q,y);cornice(q,26.6,{rail:false,out:.35,every:.7})})
      stone(()=>k.solid(r,y0,26.6,{openings:w}));loose(BRONZE,PLAIN,()=>{k.cone(x,z,2.5,1.5,26.6,27.6,12);k.cone(x,z,1.5,1.2,27.6,28,12)});loose(TRIM,PLAIN,()=>{k.cone(x,z,1.2,1.1,27.9,28.3,12);k.cone(x,z,.5,.5,28.2,30,8);for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*.82,z-Math.cos(a)*.82,.12,.1,28.3,30,6)}k.cone(x,z,.95,1.15,29.9,30.2,12)})
      loose(ink,PLAIN,()=>onion(k,x,z,1.35,30.2,3.6,12));loose(GOLD,PLAIN,()=>{k.cone(x,z,.05,.18,33.9,34.1,7);k.cone(x,z,.18,.02,34.1,34.9,7)})}
    bay(9.2,COPPER);bay(19.6,'#453c3a');const at=[3,5.6,13,16];for(const c of at)for(const y of [6,10.2,14.6,19,23])for(const s of c<6?[0]:[-.58,.58])o.push(...cross(g,c+s,y,.95,2.1,{n:1}));for(const c of [23.4,26.6])for(const y of [6,10.2,14.6,19])for(const s of [-.58,.58])o.push(...cross(g,c+s,y,.95,2.2,{n:1}))
    for(const y of [9.2,13.6,18,22.2])string(g,y);cornice(g,26.4,{rail:false,out:.35,every:.7,u1:21.4});stone(()=>{front(k,g,[[0,-3],[L,-3],[L,23.9],[21.4,23.9],[21.4,26.4],[0,26.4]],o);k.solid([g.at(.1,-.02),g.at(21.4,-.02),g.at(21.4,-1.6),g.at(.1,-1.6)],23.2,26.35)})
    for(const c of [4.4,13,16.2])gabled(g,c,2.9,26.2,27.4,30,(q,m)=>[],{shape:'scroll',back:3});gabled(g,25.1,6.6,22.6,26.6,31.2,(q,m)=>[-1.6,1.6].flatMap(s=>[-.55,.55].flatMap(v=>cross(q,m+s+v,23.2,.9,2.1,{n:1}))),{o:.08,shape:'scroll',back:5})
    for(const c of [2.7,8]){lattice(k,t,f.red,c,23.1,4.4,27.8)}for(const c of [3.2,7.9])lattice(k,t,f.ce,c,23.4,4.2,27.9);for(const c of [14.4,19.6])gabled(f.ce,c,3.7,23.4,25.6,29.6,(q,m)=>cross(q,m,23.8,1,1.5,{n:1,hood:false}),{shape:'scroll',back:4})}
  // The Long House: three lobed gables to both sides, the portal with its balcony, and the turret with the green cone.
  for(const c of [6.6,14.7,22.8])lobes(f.long,c,23.9);for(const c of [2.9,12])lobes(f.cl,c,23.9,{top:29.8,w:6});
  {const g=f.long,q=g.part(13.3,17.7,1.5),c=2.2;u({ink:GREY,kind:ASHLAR},()=>k.solid([q.at(0),q.at(4.4),q.at(4.4,-1.6),q.at(0,-1.6)],3,14.1,{openings:[[q.at(c),4.7,'round',1.7,3.4,.6,'door'],[q.at(1.2),10,'round',1,3,.35,'pane'],[q.at(3.2),10,'round',1,3,.35,'pane']]}));loose('#b8b3a5',PLAIN,()=>{for(const y of [8.8,13.9])block(q,-.2,4.6,y,y+.35,.35);for(const v of [.15,2.2,4.25])block(q,v-.17,v+.17,9.1,13.9,.2);for(const v of [.4,4]){const [x,z]=q.at(v,.3);k.column(x,z,.2,4.6,8.8,{n:10})}t.balustrade(q,-.1,4.5,14.2,{h:.8,every:2.2,step:.4,ink:'#b8b3a5'})})
    const [x,z]=CONE,r=1.35,o=[];for(const s of [20,75,130])for(const y of [7,12,17,22,26])o.push([side(x,z,r,s,.7).at(.35),y,'rect',.42,1.4,.25,'dark']);stone(()=>k.solid(drum(x,z,r,[20,75,130].map(s=>[s,.7]),18),y0,28.4,{openings:o}));loose(RED,PLAIN,()=>{for(const y of [14.4,19.2,24])k.cone(x,z,r+.12,r+.12,y,y+.4,20);k.cone(x,z,r+.1,r+.3,27.9,28.5,20)});loose(COPPER,PLAIN,()=>k.cone(x,z,r+.35,.08,28.5,34,20));loose(GOLD,PLAIN,()=>{k.cone(x,z,.1,.24,33.8,34.1,7);k.cone(x,z,.24,.03,34.1,35,7)})}
  // The stair house in the court.
  {const g=f.stair,L=g.long,q=g.part(L/2-2.2,L/2+2.2,0);u({ink:RED,kind:PLAIN},()=>{k.solid([q.at(0),q.at(4.4),q.at(4.4,-.6),q.at(0,-.6)],21.7,25);k.plate(q.frame(2.2,-.3),Array.from({length:11},(_,i)=>[Math.cos(i/10*Math.PI)*1.9,25+Math.sin(i/10*Math.PI)*1.5]),[],.6)});loose(TRIM,PLAIN,()=>block(q,.8,3.6,22.1,24.5,.1));{const [x,z]=q.at(2.2,.12);figure(x,22.2,z,2.1,{ink:'#cfc4ae',turn:deg(g)})}
    loose(DARKRED,PLAIN,()=>{block(q,-.1,4.5,24.7,25.05,.25);for(const s of [.3,4.1])block(q,s-.25,s+.25,21.7,24.7,.2);for(const s of [-1,1])for(let i=0;i<7;i++){const P=v=>spot(g,L/2+s*(3.4+Math.cos(v)*.75),-.1,22.5+Math.sin(v)*.75);k.beam(P(i*.9),P(i*.9+.9),.5,.3)}});for(const s of [.9,L-.9]){const a=g.part(s-.85,s+.85,0);loose(RED,PLAIN,()=>{for(let i=0;i<6;i++){const P=v=>spot(a,.85+Math.cos(v)*.8,.02,21.8+Math.sin(v)*.8);k.beam(P(i*.5236),P(i*.5236+.5236),.4,.22);k.tri(spot(a,.85,.02,21.8),P(i*.5236+.5236),P(i*.5236),[[0,0],[1,0],[.5,1]])}})}
    // Steps before its door.
    const [a,b]=[g.at(L/2,.2),g.at(L/2,3.4)];loose(GREY,PAVING,()=>k.stairs([b[0],b[1],1.9],[a[0],a[1],2.4],5,{solidTo:1}))}
  // House over the church: gables, the corner tower with its gilded onion, a slim turret, dormers of the kitchen houses.
  gabled(f.church,5.6,5.4,23.8,27.2,31.6,(q,m)=>lights(q,m,24.6,2,.8,1.9,{ink:TRIM,bow:false}),{shape:'scroll',back:4,o:.1});for(const c of [4.4,13.6])lattice(k,t,f.north,c,23.6,4,27.9,BRONZE);for(const c of [15.4,20.2,25])gabled(f.cn,c,2.7,23.6,25,28.4,(q,m)=>cross(q,m,23.7,.8,1.1,{n:1,hood:false}),{shape:'scroll',back:3})
  gabled(f.k1,6.7,4,29.3,32,34.4,(q,m)=>lights(q,m,29.7,2,.85,1.9,{ink:TRIM,bow:false}));gabled(f.k2,6.7,4,29.8,33,35.6,(q,m)=>lights(q,m,30.4,2,.85,2,{ink:TRIM,bow:false}));gabled(f.cn,6.6,4,29.3,31.8,34,(q,m)=>lights(q,m,29.6,2,.85,1.8,{ink:TRIM,bow:false}))
  {const [x,z]=f.north.at(10.2,.2),r=1.15;stone(()=>k.solid(arc(x,z,r,0,360,10),4,23.8));loose(TRIM,PLAIN,()=>{for(const y of [9.2,13.8,18.4,23.4])k.cone(x,z,r+.15,r+.15,y,y+.35,10)});loose(BRONZE,PLAIN,()=>k.cone(x,z,r+.35,.05,23.8,28.6,10));needle(x,z,28.3,1.1,.1,GOLD)
    const [a,b]=[19.9,-32.7];stone(()=>k.solid(arc(a,b,1,0,360,8),20,30.6));loose(TRIM,PLAIN,()=>{k.cone(a,b,.15,1.05,18.4,20,8);k.cone(a,b,1.2,1.2,30.3,30.7,8)});loose(BRONZE,PLAIN,()=>k.cone(a,b,1.15,.05,30.7,35.6,8))}
  {const [x,z]=ONION,r=2.15,R=arc(x,z,r,22.5,382.5,8),o=[];R.map((a,i)=>F(R[(i+1)%8],a)).forEach(q=>{if(q.n[0]>.3||q.n[1]<-.3)for(const y of [4.5,10,14.8,19.4,24])o.push(...cross(q,q.long/2,y,.72,2.1,{n:1,side:.1,hood:false}));loose(TRIM,PLAIN,()=>{for(const y of [9,13.8,18.4,23,27.4])block(q,-.06,q.long+.06,y,y+.32,.16);block(q,-.12,q.long+.12,30.3,30.8,.3)});if(1){const c=q.long/2;o.push([q.at(c),28,'round',.8,1.9,.4,'dark'])}});stone(()=>k.solid(R,y0,30.8,{openings:o}))
    loose(TRIM,PLAIN,()=>{k.cone(x,z,1.75,1.5,30.8,31.2,12);k.cone(x,z,.6,.6,31.2,34.2,8);for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*1.15,z-Math.cos(a)*1.15,.16,.14,31.2,34.2,7);needle(x+Math.sin(a+.39)*1.8,z-Math.cos(a+.39)*1.8,30.8,1.3,.15)}k.cone(x,z,1.35,1.6,34.1,34.5,12)});loose(GOLD,PLAIN,()=>{onion(k,x,z,1.55,34.5,4.4,14);k.cone(x,z,.05,.05,38.9,40.6,5);k.beam([x-.35,40.1,z],[x+.35,40.1,z],.07);k.cone(x,z,.18,.18,38.9,39.2,7)})}
  choir(k,t);dome(k,t);hall(k,t);clock(k,t)
  for(const [x,z] of [[-6.5,-32.5],[6.5,-27.5],[15.5,-26.5],[-30.5,-17.5],[-21.5,-13.5],[-25.5,5.8],[-36.5,17.5],[-19.5,21.5],[-32.5,25.5],[-13.5,24.5],[-9.5,27.6],[-3.5,36.5],[-8.5,42.5]])stack(x,z,Math.abs(x+30)<8&&z<20?f.w2.turn:x>-8&&z<0?f.k1.turn:f.s2.turn,28,39.4)
  for(const [x,z,y] of [[39.3,-20.5,34.6],[1.5,37.5,33.4],[7.5,33.5,33.2],[13.5,29.5,32.8],[21.5,25.5,33.2]])stack(x,z,f.e1.turn,24,y,{w:1.1})
  grounds(k,t,ground,p,data,terrace)
}

/** An onion dome: r its widest radius, from y, h high. */
const onion=(k,x,z,r,y,h,n)=>{const list=[[.72,0],[.95,.08],[1,.2],[.9,.34],[.62,.5],[.34,.64],[.16,.8],[.04,1]];for(let i=1;i<list.length;i++)k.cone(x,z,r*list[i-1][0],r*list[i][0],y+h*list[i-1][1],y+h*list[i][1],n,{under:false,over:false})}
/** A stepped gable of red bands with small arches and round windows. */
function lattice(k,t,g,c,y,w,top,ink=RED){
  const {loose,block}=t,q=g.part(c-w/2,c+w/2,.05),h=top-y,line=[[0,y],[0,y+h*.32],[w*.12,y+h*.36],[w*.2,y+h*.55],[w*.32,y+h*.62],[w*.36,y+h*.86],[w*.5,y+h],[w*.64,y+h*.86],[w*.68,y+h*.62],[w*.8,y+h*.55],[w*.88,y+h*.36],[w,y+h*.32],[w,y]]
  k.using({ink:WALL,kind:PLAIN},()=>k.plate(q.frame(w/2,-.2),line.map(([a,b])=>[a-w/2,b]).reverse(),[],.4));loose(ink,PLAIN,()=>{for(let i=1;i<line.length;i++)k.beam(spot(q,line[i-1][0],-.18,line[i-1][1]),spot(q,line[i][0],-.18,line[i][1]),.6,.24);block(q,0,w,y,y+.2,.14);block(q,0,w,y+h*.34,y+h*.34+.22,.12);block(q,w*.2,w*.8,y+h*.6,y+h*.6+.2,.12);for(const s of [.33,.67])block(q,w*s-.1,w*s+.1,y,y+h*.6,.1)})
  loose('#363e45',GLASS,()=>{for(const s of [.17,.5,.83])k.polygon([[-.3,y+.3],[.3,y+.3],[.3,y+h*.22],[.15,y+h*.28],[-.15,y+h*.28],[-.3,y+h*.22]].map(([a,b])=>spot(q,w*s+a,.03,b)))});for(const [s,b] of [[.33,.47],[.67,.47],[.5,.74]])t.oval(q,w*s,y+h*b,.22,.22,{ink})
  t.slopes([[spot(q,w*.12,-.3,y+.2),spot(q,w/2,-.3,y+h*.8),spot(q,w/2,-5,y+h*.8),spot(q,w*.12,-5,y+.2)],[spot(q,w*.88,-.3,y+.2),spot(q,w/2,-.3,y+h*.8),spot(q,w/2,-5,y+h*.8),spot(q,w*.88,-5,y+.2)]])
}
/** Niklot on his horse, on a plinth. */
function rider(k,t,q,c,y){
  const {loose,figure}=t,O=-1.5,P=(a,b,o)=>spot(q,c+a,O+o,y+b),leg=(a,b,o)=>{k.beam(P(a,1.95,o),P(a+.05,1.05,o+.05),.26,.24);k.beam(P(a+.05,1.05,o+.05),P(a+b,.1,o),.17,.17)}
  k.using({ink:TRIM,kind:ASHLAR},()=>k.box(q.frame(c,O),2.6,1.7,y-.4,y+.9));y+=.9
  loose(WHITE,PLAIN,()=>{k.beam(P(-1.05,2.05,.1),P(.75,2.15,.35),.85,.95);k.beam(P(.6,2.2,.35),P(1.25,3.15,.6),.42,.55);k.beam(P(1.2,3.15,.6),P(1.6,2.75,.8),.34,.3);leg(-.95,0,-.1);leg(-.85,-.1,.4);leg(.65,0,.15);k.beam(P(.7,1.95,.55),P(1.2,1.6,.7),.22,.22);k.beam(P(1.2,1.6,.7),P(1.1,1,.7),.16,.16);k.beam(P(-1.1,2.3,.05),P(-1.5,1.1,0),.22,.2);k.beam(P(-.2,2.1,.75),P(.05,1.2,.85),.2,.22);k.beam(P(-1.05,1.8,-.4),P(-.35,3.4,.1),.7,.16)})
  const [x,z]=q.at(c-.1,O+.25);figure(x,y+2.1,z,2.1,{ink:WHITE,turn:deg(q),arm:true});loose('#8f8a7c',IRON,()=>k.beam(P(-1,1.9,.5),P(-.75,5.3,.45),.07,.07))
}

function main(k,t){
  const {loose,block,cross,wheel,needle}=t,u=k.using,[x,z]=MAIN,r=5.05,list=[118,46,190,262,334],out=[118,46,190],stone=draw=>u({ink:WALL,kind:ASHLAR},draw),a=[],b=[],flats=w=>list.map(s=>[s,w])
  // The porch on columns towards the garden.
  for(const s of out){const g=side(x,z,4.7,s,2.2);a.push([g.at(1.1),9.8,'round',1.6,4.2,.4,s===118?'door':'pane']);loose(GREY,PLAIN,()=>t.arch(g,1.1,9.8,13.2,.82,.24,.1,10))}for(const s of [82,154]){const g=side(x,z,4.7,s,2);a.push([g.at(1),10.6,'round',1.3,3.3,.35,'pane'])}
  stone(()=>k.solid(drum(x,z,4.7,[...out,82,154].map(s=>[s,2]),40),y0,15.6,{openings:a.map(o=>o)}));loose(GREY,PLAIN,()=>{for(let i=0;i<9;i++){const s=(10+i*27)/57.2958;k.column(x+Math.sin(s)*5.75,z-Math.cos(s)*5.75,.3,9.6,15,{n:10})}k.cone(x,z,6.2,6.2,15,15.7,40);k.cone(x,z,6.35,6.45,15.7,16.1,40)});wheel(x,z,6,16.1,16,GREY,.8)
  for(const s of list){const g=side(x,z,r,s,2.6);if(out.includes(s))for(const y of [17.3,22.1])b.push(...cross(g,1.3,y,1.4,2.8));for(const [y,h] of [[37.2,1.7],[40.7,1.8]])b.push(...cross(g,1.3,y,1.1,h,{n:1}));for(const q of [.8,1.8])b.push([g.at(q),29,'rect',.35,.9,.35,'dark'],[g.at(q),45.6,'rect',.3,.8,.3,'dark']);b.push([g.at(1.3),33,'rect',.4,1,.35,'dark'])
    loose(TRIM,PLAIN,()=>{for(const q of [.12,2.48]){block(g,q-.17,q+.17,16.2,26.6,.22);block(g,q-.15,q+.15,36.6,43.4,.18)}block(g,-.15,2.75,36.4,36.7,.32);block(g,-.15,2.75,39.4,39.65,.3);block(g,-.2,2.8,43.3,43.7,.4)})
    // Dormers over the cornice.
    const d=side(x,z,r+.35,s,2);stone(()=>k.solid([d.at(0),d.at(2),d.at(2,-3),d.at(0,-3)],46.4,50.6,{openings:[[d.at(1),47.8,'rect',.9,1.9,.3,'pane']]}));loose(TRIM,PLAIN,()=>{block(d,-.1,2.1,50.3,50.7,.2);for(const q of [.1,1.9])block(d,q-.16,q+.16,44.6,50.3,.16)});t.slopes([[spot(d,-.1,.2,50.7),spot(d,1,.2,51.9),spot(d,1,-3,51.9),spot(d,-.1,-3,50.7)],[spot(d,2.1,.2,50.7),spot(d,1,.2,51.9),spot(d,1,-3,51.9),spot(d,2.1,-3,50.7)]],LEAD,PLAIN);loose(TRIM,PLAIN,()=>k.polygon([spot(d,0,.15,50.7),spot(d,2,.15,50.7),spot(d,1,.15,51.8)]));for(const [q,h,v] of [[.1,50.7,1.7],[1.9,50.7,1.7],[1,51.8,1.4]]){const [m,n]=d.at(q,0);needle(m,n,h,v,.2)}}
  stone(()=>{k.solid(drum(x,z,r,flats(2.6),44),15.5,46.4,{openings:b});k.solid(arc(x,z,r+.45,0,360,44),45.1,47.2)})
  // Two crowns of small gables and points, and the cornices.
  loose(TRIM,PLAIN,()=>{for(const [y,h,o] of [[20.7,.4,.25],[25.8,.5,.35],[31.4,.3,.15],[39.9,.35,.2],[44.4,.35,.35],[46.9,.4,.62]])k.cone(x,z,r+o,r+o,y,y+h,44);k.cone(x,z,r+.05,r+.45,44.7,45.15,44);for(let i=0;i<30;i++)block(side(x,z,r,i*12,.4),0,.4,43.9,44.7,.36,-.1,.06)
    for(let i=0;i<20;i++){const g=side(x,z,r,i*18+10,1.1);block(g,.1,1,26.3,27.7,.14);k.polygon([spot(g,0,.16,27.7),spot(g,1.1,.16,27.7),spot(g,.55,.16,28.8)])}for(const y of [35.9])k.cone(x,z,r+.1,r+.1,y,y+.2,44)});for(let i=0;i<20;i++){const s=(i*18+1)/57.2958;needle(x+Math.sin(s)*(r+.2),z-Math.cos(s)*(r+.2),26.3,i%2?4.2:3.2,.2)}
  loose(SLATES,SLATE,()=>{k.cone(x,z,r+.1,r-.5,47.1,48.4,40);k.cone(x,z,r-.5,1.35,48.4,55.6,40)})
  loose(WHITE,PLAIN,()=>{k.cone(x,z,1.7,1.5,55.5,56,16);for(let i=0;i<8;i++){const s=i*.7854;k.cone(x+Math.sin(s)*1.15,z-Math.cos(s)*1.15,.17,.15,56,59,7)}k.cone(x,z,.35,.35,56,59,8);k.cone(x,z,1.35,1.75,58.9,59.4,16)});for(let i=0;i<8;i++){const s=i*.7854;needle(x+Math.sin(s)*1.55,z-Math.cos(s)*1.55,59.4,1.5,.16,WHITE)}
  loose(SLATES,PLAIN,()=>k.cone(x,z,1.35,.1,59.4,64.2,12));loose(GOLD,PLAIN,()=>{k.cone(x,z,.06,.04,64,66.4,5);k.cone(x,z,.22,.22,64.1,64.5,7);k.beam([x,65.7,z],[x+1.1,65.7,z+.4],.05,.5)})
}

function dome(k,t){
  const {loose,block,figure,cross}=t,[x,z]=DOME,turn=f.gate.turn+90+22.5,stone=draw=>k.using({ink:WALL,kind:ASHLAR},draw),ring=r=>arc(x,z,r,turn,turn+360,8),faces=r=>{const p=ring(r);return p.map((a,i)=>F(p[(i+1)%8],a))}
  const low=[],mid=[],up=[],court=g=>g.n[0]*.45+g.n[1]*.9>.5
  for(const g of faces(5.25)){const c=g.long/2;if(court(g)){low.push([g.at(c),22.4,'round',1.9,4.6,.5,'pane'],[g.at(c),17,'round',1.4,3.2,.4,'pane']);loose(TRIM,PLAIN,()=>{t.arch(g,c,22.4,26.05,.95,.24,.12,10);t.arch(g,c,17,19.5,.7,.2,.1,8)})}loose(TRIM,PLAIN,()=>{for(const y of [21.4,28,33.9])block(g,-.1,g.long+.1,y,y+.45,.3);for(const s of [.25,g.long-.25])block(g,s-.22,s+.22,12,33.9,.16);for(let i=0;i<4;i++)block(g,g.long*(i+.35)/4,g.long*(i+.65)/4,33.2,33.9,.26)})}
  // The open storey with its arches, the gallery and the small windows under the gilded dome.
  for(const g of faces(5)){const c=g.long/2;mid.push([g.at(c),35.4,'round',1.8,4.4,.7,'glass']);loose(TRIM,PLAIN,()=>{t.arch(g,c,35.4,38.9,.9,.26,.14,10);for(const s of [.3,g.long-.3])block(g,s-.24,s+.24,34.6,40.6,.24);block(g,-.12,g.long+.12,40.6,41.2,.4);t.balustrade(g,c-.9,c+.9,35.4,{h:.8,every:3,step:.36,out:-.1})});t.balustrade(g,0,g.long,41.2,{h:.95,every:4,step:.42,out:.05})}
  for(const g of faces(4.35)){const c=g.long/2;up.push(...t.lights(g,c,42.1,2,.55,1.8,{ink:TRIM,bow:false,gap:.18}));loose(TRIM,PLAIN,()=>{for(const s of [.15,g.long-.15])block(g,s-.2,s+.2,41.3,44.2,.2);k.polygon([spot(g,.35,.2,44.3),spot(g,g.long-.35,.2,44.3),spot(g,c,.2,45.4)])})}
  stone(()=>{k.solid(ring(5.25),10,34.6,{openings:low});k.solid(ring(5),34.6,41.2,{openings:mid});k.solid(ring(4.35),41.2,44.4,{openings:up})});loose(TRIM,PLAIN,()=>k.cone(x,z,4.7,4.7,44.2,44.5,24));for(let i=0;i<8;i++){const a=(turn+i*45)/57.2958;figure(x+Math.sin(a)*4.6,41.6,z-Math.cos(a)*4.6,2.2,{ink:TRIM,turn:turn+i*45})}
  const R=4.4,H=4.7,Y=44.5,list=Array.from({length:8},(_,i)=>{const s=i/7*1.33;return [Math.cos(s)*R,Y+Math.sin(s)*H]});t.cupola(x,z,list,{n:16,turn,ink:'#46565a',kind:PLAIN,ribs:GOLD})
  loose(GOLD,PLAIN,()=>{const P=(i,j)=>{const [r,y]=list[Math.min(7,j)],a=(turn+i*22.5)/57.2958;return [x+Math.sin(a)*(r+.04),y,z-Math.cos(a)*(r+.04)]};for(let i=0;i<16;i++){for(const j of [0,3,5])k.beam(P(i,j),P(i+1,j),.2,.14);if(i%2===0)for(const j of [0,3]){k.beam(P(i,j),P(i+1,j+2),.24,.12);k.beam(P(i+2,j),P(i+1,j+2),.24,.12);k.beam(P(i+1,j),P(i+1,j+1),.4,.12)}if(i%2===0)for(let j=0;j<7;j++){const q=P(i,j);k.cone(q[0],q[2],.13,.02,q[1],q[1]+.42,5)}}
    k.cone(x,z,1.35,1.1,48.9,49.3,12);k.cone(x,z,.9,.55,49.3,50.1,10);k.cone(x,z,.75,.75,50,50.2,10)});
  // The archangel Michael.
  figure(x,50.1,z,2.1,{ink:GOLD,turn:f.gate.turn+90,arm:true});const g=f.gate;loose(GOLD,PLAIN,()=>{const [a,b]=[g.d[0],g.d[1]];for(const s of [-1,1])k.polygon([[.1,51.6],[.55,52],[.85,52.9],[.7,51.9],[.55,51.1],[.15,51]].map(([d,y])=>[x+a*d*s-g.n[0]*.2,y,z+b*d*s-g.n[1]*.2]).slice()[s>0?'slice':'reverse']());for(const s of [-1,1])k.beam([x+a*.15*s-g.n[0]*.2,51.4,z+b*.15*s-g.n[1]*.2],[x+a*.75*s-g.n[0]*.25,52.8,z+b*.75*s-g.n[1]*.25],.32,.1)})
}
function hall(k,t){
  const {loose,block,lights}=t,[x,z]=HALL,r=4.5,o=[],turns=Array.from({length:8},(_,i)=>i*45+12);for(const s of turns){const g=side(x,z,r,s,2.2);o.push(...lights(g,1.1,29.4,2,.72,2.3,{ink:TRIM,bow:false,gap:.2}));loose(TRIM,PLAIN,()=>{t.arch(g,1.1,31.2,31.3,1,.16,.14,8);const c=side(x,z,r,s+22.5,.5);block(c,0,.5,28.4,33,.16)})}
  k.using({ink:WALL,kind:ASHLAR},()=>k.solid(drum(x,z,r,turns.map(s=>[s,2.2]),40),27.6,33.6,{openings:o}));loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.15,r+.4,33,33.6,40);k.cone(x,z,r+.45,r+.45,33.6,33.85,40);k.cone(x,z,r+.15,r+.15,28.9,29.1,40)});t.wheel(x,z,r+.2,33.85,14)
  const list=Array.from({length:8},(_,i)=>{const s=i/7*1.36;return [Math.cos(s)*4.15,34.4+Math.sin(s)*4.1]});t.cupola(x,z,list.slice(0,5),{n:24,turn:0,ink:'#5a4a47',kind:PLAIN});t.cupola(x,z,list.slice(4),{n:24,turn:0,ink:COPPER,kind:PLAIN});loose(GOLD,PLAIN,()=>{for(let i=0;i<12;i++){const a=i*.5236,P=([q,y])=>[x+Math.sin(a)*(q+.02),y,z-Math.cos(a)*(q+.02)];for(let j=1;j<8;j++)k.beam(P(list[j-1]),P(list[j]),.13,.1)}})
  loose(BRONZE,PLAIN,()=>{k.cone(x,z,1,.9,38.3,38.7,12);for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*.62,z-Math.cos(a)*.62,.12,.12,38.7,39.9,6)}k.cone(x,z,.35,.35,38.7,39.9,6);k.cone(x,z,1,.85,39.9,40.4,8);k.cone(x,z,.85,.05,40.4,44.6,8)});loose(GOLD,PLAIN,()=>k.cone(x,z,.12,.02,44.5,45.2,6))
}
function clock(k,t){
  const {loose,block,cross}=t,[x,z]=CLOCK,r=2.85,p=arc(x,z,r,22.5+f.cs.turn,382.5+f.cs.turn,8),o=[]
  p.map((a,i)=>F(p[(i+1)%8],a)).forEach((g,i)=>{const c=g.long/2;if(g.n[1]<.4){for(const y of [14,18.6,23.2])o.push([g.at(c),y,'round',.9,3,.35,'pane']);for(const y of [14,18.6,23.2])loose(TRIM,PLAIN,()=>t.arch(g,c,y,y+2.55,.45,.16,.08,8))}o.push(...t.lights(g,c,28.4,2,.5,1.7,{ink:TRIM,bow:false,gap:.14}))
    loose(TRIM,PLAIN,()=>{for(const y of [17.8,22.4,27.4,33])block(g,-.1,g.long+.1,y,y+.42,.26);for(const s of [.12,g.long-.12])block(g,s-.14,s+.14,12,33,.14);k.polygon([spot(g,.1,.2,33.4),spot(g,g.long-.1,.2,33.4),spot(g,c,.2,34.9)])});const [a,b]=g.at(0,0);t.needle(a,b,33.4,1.7,.18)
    if(i%2===0){const d=side(...g.at(c,-1),1.06,deg(g),1.5);loose('#2f4a44',PLAIN,()=>k.polygon(Array.from({length:16},(_,j)=>spot(d,.75+Math.cos(j*.3927)*.7,.03,31.4+Math.sin(j*.3927)*.7))));loose(GOLD,PLAIN,()=>{for(let j=0;j<16;j++)k.beam(spot(d,.75+Math.cos(j*.3927)*.74,.06,31.4+Math.sin(j*.3927)*.74),spot(d,.75+Math.cos(j*.3927+.3927)*.74,.06,31.4+Math.sin(j*.3927+.3927)*.74),.1,.09);k.beam(spot(d,.75,.09,31.4),spot(d,.75,.09,31.95),.07,.05);k.beam(spot(d,.75,.09,31.4),spot(d,1.1,.09,31.2),.08,.05)})}})
  k.using({ink:WALL,kind:ASHLAR},()=>k.solid(p,10,33.4,{openings:o}));t.cupola(x,z,[[2.9,33.4],[2,35],[1,37.6]],{n:8,turn:22.5+f.cs.turn,ink:SLATES,kind:SLATE,ribs:COPPER});loose(PALE,PLAIN,()=>{k.cone(x,z,1.1,1,37.5,37.9,8);for(let i=0;i<8;i++){const a=i*.7854;k.cone(x+Math.sin(a)*.72,z-Math.cos(a)*.72,.12,.11,37.9,39.6,6)}k.cone(x,z,.95,1.1,39.5,39.8,8)});loose(SLATES,PLAIN,()=>k.cone(x,z,1.05,.06,39.8,43.8,8));loose(GOLD,PLAIN,()=>k.cone(x,z,.1,.02,43.7,44.5,6))
}
/** The choir of the castle church, of grey sandstone with tracery and points. */
function choir(k,t){
  const {loose,block}=t,ring=CHOIR,o=[],n=ring.length
  for(let i=1;i<n-0;i++){const a=ring[i],b=ring[(i+1)%n],g=F(b,a);if(i===n-1)continue;const c=g.long/2,wide=g.long>5,at=wide?[g.long*.27,g.long*.73]:[c]
    for(const v of at){const w=Math.min(1.7,g.long-1);o.push([g.at(v),4.2,'pointed',w,7,.45,'pane']);loose(GREY,PLAIN,()=>{for(const s of [-w/6,w/6])block(g,v+s-.05,v+s+.05,4.2,10,-.1,-.3);block(g,v-w/2,v+w/2,7.4,7.52,-.1,-.3);for(const s of [-1,1])k.beam(spot(g,v+s*(w/2+.1),.08,9.8),spot(g,v,.08,11.7),.22,.16);k.beam(spot(g,v-w/2,-.15,9.6),spot(g,v,-.15,10.9),.1,.1);k.beam(spot(g,v+w/2,-.15,9.6),spot(g,v,-.15,10.9),.1,.1)})}
    if(!wide)o.push([g.at(c),0,'pointed',1.1,2.4,.5,i===3?'door':'dark']);loose('#b3ad9e',PLAIN,()=>{for(const [y,q] of [[2.9,.25],[12.2,.35]])block(g,-.1,g.long+.1,y,y+.35,q);const m=Math.round(g.long/.7);for(let j=0;j<m;j++)block(g,(j+.2)*g.long/m,(j+.55)*g.long/m,12.55,13.3,.16,-.1);block(g,0,g.long,13.3,13.45,.2,-.12)})}
  k.using({ink:GREY,kind:ASHLAR},()=>k.solid([...ring].reverse(),y0,12.55,{openings:o,top:[LEAD,PLAIN]}))
  const mid=middle(ring);for(const [x,z] of ring.slice(2)){const d=Math.hypot(x-mid[0],z-mid[1]),g=frame(x+(x-mid[0])/d*.45,z+(z-mid[1])/d*.45,Math.atan2(x-mid[0],-(z-mid[1]))*57.2958);k.using({ink:GREY,kind:ASHLAR},()=>{k.box(g,1.5,.7,y0,5);k.box(g,1.1,.6,5,9.6);k.box(g,.75,.55,9.6,13.6)});loose('#8f8a7c',PLAIN,()=>{k.cone(g.x,g.z,.5,.02,13.6,17,4);for(const y of [14.3,15,15.7])k.box(g,.62-(y-14.3)*.25,.62-(y-14.3)*.25,y,y+.12)})}
  t.slopes([[[45.4,12.6,-12.5],[50.1,12.6,-16],[39.9,14.6,-18.5]],[[50.1,12.6,-16],[51.4,12.6,-18.8],[39.9,14.6,-19]],[[51.4,12.6,-18.8],[50.9,12.6,-21.6],[39.9,14.6,-19.4]],[[50.9,12.6,-21.6],[48.3,12.6,-24.1],[40,14.6,-20]],[[48.3,12.6,-24.1],[40.6,12.6,-25.4],[40,14.6,-20.4]]],LEAD,PLAIN)
}

function grounds(k,t,ground,p,data,terrace){
  const {loose,block,balustrade,figure,needle}=t,u=k.using,DECK=9.5
  // The garden strip above the lake and the yard before the kitchens.
  terrace(GARDEN,5.2,[GRASS,LEAVES]);terrace(YARD,5.1,[SAND,PAVING]);const edge=(path,y,h=.9)=>{for(let i=1;i<path.length;i++){const g=F(path[i-1],path[i]);u({ink:PALE,kind:ASHLAR},()=>block(g,-.1,g.long+.1,y-.3,y+h,.12,-.4));loose(TRIM,PLAIN,()=>block(g,-.15,g.long+.15,y+h,y+h+.18,.2,-.48))}}
  edge(GARDEN.slice(1,14),5.2);edge([[21.8,-44.3],[19.6,-44.6],[-4,-47.3]],5.1);for(let i=0;i<9;i++){const z=-13+i*3.1,x=-41.4-(z+13)*.215;p.tree(x,z,{y:5.2,h:1,kind:'bush',ink:i%2?'#4f7038':'#6a7f3c'})}
  for(const g of [F([-39.9,-17.6],[-45.4,7.3]),F([-53.5,12.2],[-62,31.6])]){const n=Math.floor(g.long/4.2);loose('#3a3734',DARK,()=>{for(let i=0;i<n;i++)k.quad(...[[-.45,1.9],[.45,1.9],[.45,3.3],[-.45,3.3]].map(([a,y])=>spot(g,(i+.5)*g.long/n+a,.03,y)))});loose(TRIM,PLAIN,()=>block(g,0,g.long,4.4,4.65,.16))}
  // The forecourt: a gallery on columns around an open yard, its roof a walk with balustrades, ramps down to both sides.
  const deck=r=>u({ink:WALL,kind:ASHLAR},()=>k.solid(r,8.1,DECK,{top:['#cdbf9f',PAVING]})),A=[-46.5,-44.5],B=[-29.3,-59.9],P=F(B,A),L=P.long,W=4.6
  const NE=F([-14.4,-47.8],[-25.2,-60]),SW=F([-47,-40.4],[-36.6,-28.8]),column=(x,z,s=.36)=>loose(COLUMN,PLAIN,()=>k.column(x,z,s,1.1,8.1,{n:12})),ledge=(g,a,b,o=0)=>loose(TRIM,PLAIN,()=>{block(g,a,b,7.9,8.25,o+.18);block(g,a,b,9.25,9.55,o+.32)})
  deck([P.at(0),P.at(L),P.at(L,-W),P.at(0,-W)]);deck([NE.at(0),NE.at(NE.long),NE.at(NE.long,-W),NE.at(0,-W)]);deck([SW.at(0),SW.at(SW.long),SW.at(SW.long,-W),SW.at(0,-W)]);deck([f.gate.at(0,3.2),f.gate.at(f.gate.long,3.2),f.gate.at(f.gate.long,-.1),f.gate.at(0,-.1)])
  for(const [x,z] of [[-27.3,-61.2],[-47.7,-42.7]]){u({ink:WALL,kind:ASHLAR},()=>k.solid(arc(x,z,2.35,0,360,24),y0,DECK,{top:['#cdbf9f',PAVING]}));loose(TRIM,PLAIN,()=>{k.cone(x,z,2.55,2.55,7.9,8.25,24);k.cone(x,z,2.65,2.65,9.25,9.55,24)});t.wheel(x,z,2.2,DECK,8,TRIM,1)}
  // The gate in the middle, two small arches beside it, and pairs of columns.
  {const ops=[],c=L/2;for(const d of [0,-W+.9])for(const o of [0,-.9])for(const [s,w,h] of [[0,4.3,6.2],[-4.1,1.7,3.6],[4.1,1.7,3.6]]){ops.push([d,o,[P.at(c+s,d+o),1.2,'round',w,h,.45,'open']]);if(s)ops.push([d,o,[P.at(c+s,d+o),5.6,'ring',1.25,1.25,.45,'open']])}
    u({ink:WALL,kind:ASHLAR},()=>{for(const d of [0,-W+.9])k.solid([P.at(c-5.5,d),P.at(c+5.5,d),P.at(c+5.5,d-.9),P.at(c-5.5,d-.9)],y0,8.2,{openings:ops.filter(q=>q[0]===d).map(q=>q[2])})});loose(TRIM,PLAIN,()=>{t.arch(P,c,1.2,5.25,2.15,.35,.14,14);for(const s of [-4.1,4.1])t.arch(P,c+s,1.2,3.95,.85,.2,.1,8);block(P,c-.5,c+.5,7.2,8.7,.4)})
    for(const s of [-5.4,-2.85,2.85,5.4,-8.3,8.3])for(const d of s*s>40?[-.45,-W+.45]:[.42]){const [x,z]=P.at(c+s,d);column(x,z)}for(const s of [-5.4,-2.85,2.85,5.4])loose(TRIM,PLAIN,()=>block(P,c+s-.5,c+s+.5,8.1,9.9,.9));ledge(P,0,L);loose(PALE,PLAIN,()=>{for(let i=0;i<14;i++){const v=1+i*(L-2)/13;if(Math.abs(v-c)>2.5)t.oval(P,v,8.75,.5,.2,{ink:PALE})}})
    u({ink:WALL,kind:ASHLAR},()=>block(P,c-2.4,c+2.4,DECK,10.5,.3,-.3));balustrade(P,1.5,c-2.6,DECK,{h:1,every:3,step:.44,out:-.1});balustrade(P,c+2.6,L-1.5,DECK,{h:1,every:3,step:.44,out:-.1})
    const I=F(P.at(L,-W),P.at(0,-W)),q=F(NE.at(NE.long,-W),NE.at(0,-W)),s=F(SW.at(SW.long,-W),SW.at(0,-W)),r=F(f.gate.at(0,3.2),f.gate.at(f.gate.long,3.2));for(const [g,a,b] of [[I,1.5,L-1.5],[q,2,q.long-2],[s,1.5,s.long-2],[r,3,14.6]]){balustrade(g,a,b,DECK,{h:1,every:3,step:.44,out:-.1});ledge(g,0,g.long)}
    for(const g of [q,s,r]){const n=Math.round(g.long/3);for(let i=1;i<n;i++){const [x,z]=g.at(i*g.long/n,-.4);column(x,z,.3)}}
    // The outer sides of both arms are closed walls.
    for(const [g,n] of [[NE,11],[SW,12]]){u({ink:WALL,kind:ASHLAR},()=>k.solid([g.at(0),g.at(g.long),g.at(g.long,-.7),g.at(0,-.7)],y0,8.2));ledge(g,0,g.long);balustrade(g,n>11?1.5:4,g.long-(n>11?6:1.5),DECK,{h:1,every:3,step:.44,out:-.1})}}
  for(const [[x,z],from,to,a,b,low] of [[T1,322,436,4.4,11.3,5],[T2,304,190,4.4,8.6,5.1]]){const n=14,s=(to-from)/n;for(let i=0;i<n;i++){const y=Math.max(low+.1,DECK-Math.max(0,i-2)/(n-2)*(DECK-low)),c=from+s*i,d=c+s,ring=s>0?[...arc(x,z,b,c,d,2),...arc(x,z,a,d,c,1)]:[...arc(x,z,b,d,c,2),...arc(x,z,a,c,d,1)];u({ink:WALL,kind:ASHLAR},()=>k.solid(ring,y0,y,{top:['#cdbf9f',PAVING]}))
      const e=arc(x,z,b-.15,c,d,1),g=s>0?F(e[1],e[0]):F(e[0],e[1]);u({ink:WALL,kind:ASHLAR},()=>block(g,0,g.long,y-.5,y+.25,.14,-.2));loose(TRIM,PLAIN,()=>{block(g,0,g.long,y+.85,y+1.02,.18,-.2);for(let j=0;j<5;j++)k.cone(...g.at((j+.5)*g.long/5,0),.1,.07,y+.25,y+.85,5,{under:false,over:false})})}}
  // Beds in arcs that climb to the great tower, and the stairs between them.
  {const [x,z]=MAIN,way=118,ring=(r0,r1,a,b,y,ink,kind)=>{const r=[...arc(x,z,r1,a,b,12),...arc(x,z,r0,b,a,12)];u({ink:PALE,kind:ASHLAR},()=>k.solid(r,4,y,{top:[ink,kind]}))};u({ink:GREY,kind:ASHLAR},()=>k.solid(arc(x,z,8.9,0,360,40),3,9.6,{top:['#b9b3a6',PAVING]}))
    for(const [a,b] of [[14,way-11],[way+11,205]]){ring(8.6,12.3,a,b,7.9,'#5d7a3a',LEAVES);ring(12.3,13.6,a+2,b,7.2,SAND,PAVING);ring(13.6,16.6,a+3,b,6.4,'#5a7437',LEAVES);ring(16.6,17.6,a+4,b,5.6,SAND,PAVING);ring(17.6,20.6,a+5,b,5.1,GRASS,LEAVES)
      for(let i=0;i<22;i++){const s=a+4+(b-a-6)*(i+.5)/22,[r,y,h]=[[9.6,7.9,1.6],[11.6,7.9,1],[14.4,6.4,1.1],[15.8,6.4,.8]][i%4];p.tree(x+Math.sin(s/57.3)*r,z-Math.cos(s/57.3)*r,{y,h,kind:'bush',ink:['#4d7034','#a8505a','#6a8440','#c9a24a'][(i*3)%4]})}}
    const S=(r,y)=>[x+Math.sin(way/57.3)*r,z-Math.cos(way/57.3)*r,y];loose(GREY,PAVING,()=>k.stairs(S(20.5,4.6),S(8.7,9.6),5.6,{solidTo:4,tread:.38}));for(const s of [-1,1]){const g=F(S(21.2,0).slice(0,2),S(8.6,0).slice(0,2));u({ink:GREY,kind:ASHLAR},()=>k.beam(spot(g,0,s*3.1,4.9),spot(g,g.long,s*3.1,9.9),.5,1))
      const v=side(x,z,24.4,way+s*22,2),[a,b]=v.at(1);u({ink:WHITE,kind:PLAIN},()=>k.box(v.frame(1),.9,.9,4.6,6.1));figure(a,6.1,b,2.6,{ink:WHITE,turn:way,arm:true});loose(WHITE,PLAIN,()=>{for(const e of [-1,1])k.beam(spot(v,1+e*.2,-.15,7.9),spot(v,1+e*1,-.4,9.4),.5,.12)})}
    t.wheel(x,z,8.5,9.6,18,GREY,.85)}
  orangery(k,t,p);p.tree(-46.4,8.6,{y:5.2,h:9,kind:'round',ink:'#46602f'})
  // The court is paved around a round lawn, and a lawn lies before the Long House.
  u({ink:'#b9ab8d',kind:PAVING},()=>k.solid([[-17.5,6.5],[-12.4,-16.6],[-3.4,-17.5],[29,-12.4],[26.8,1.2],[24.6,1.2],[22.9,11.9],[6.5,24.2],[-.5,24.2],[-12,16.8]],1,2.3));u({ink:GRASS,kind:LEAVES},()=>k.solid(arc(5,0,6.4,0,360,32),1.5,2.42))
  u({ink:GRASS,kind:LEAVES},()=>k.solid([[54,-9.5],[61.5,-5.5],[68.5,2],[70.5,10],[66.5,13],[60.5,2.5],[54,-3.5]],4.2,4.78));for(let i=0;i<9;i++)p.tree(56+i*1.55,-7+i*1.75,{y:4.7,h:.8,kind:'bush',ink:['#a8505a','#6a8440','#d0b04c'][i%3]})
  // The garden pavilion on the northern bastion, with a round bed.
  {const [x,z]=[29,-47];loose(GREY,PLAIN,()=>k.cone(x,z,1.6,1.5,6.6,7.1,20));loose('#5b7f86',WATER,()=>k.cone(x,z,1.35,1.35,7.1,7.14,20));loose(GREY,PLAIN,()=>{k.cone(x,z,.2,.12,7,8.4,8);k.cone(x,z,.6,.7,8.3,8.5,10)});for(const [a,b,r] of [[26,-37,2.2],[34,-46,2],[25.4,-46,1.6],[31,-39,1.6]]){u({ink:'#5d7a3a',kind:LEAVES},()=>k.solid(arc(a,b,r,0,360,14),6.5,6.95));for(let i=0;i<5;i++)p.tree(a+Math.sin(i*1.26)*r*.6,b+Math.cos(i*1.26)*r*.6,{y:6.9,h:.9,kind:'bush',ink:['#a8505a','#6a8440','#c9a24a'][i%3]})}
    const [a,b]=[37.3,-57.3];loose('#3a3734',PLAIN,()=>{for(let i=0;i<8;i++){const g=side(a,b,2.55,i*45,1.2);k.polygon([[.2,8.2],[1,8.2],[1,10.2],[.6,10.6],[.2,10.2]].map(([q,y])=>spot(g,q,.1,y)))}});needle(a,b,13.2,1.5,.2)}
  // Bridges, quays and lamps.
  const water=(data.around?.areas||[]).filter(a=>a[0]===1).map(a=>a[1]);for(const rings of water)for(const r of rings)r.forEach((a,i)=>{const b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(l<.8||c[0]>-50||c[0]<-84||c[1]<-80||c[1]>66)return
    let g=F(a,b);const q=g.at(l/2,.6);if(!within(r,...q))g=F(b,a);const y=.55;u({ink:PALE,kind:ASHLAR},()=>block(g,-.1,l+.1,-4,y+.1,.2,-.4));balustrade(g,0,l,y,{h:.95,every:4,step:.6,out:-.1})})
}
/** The orangery: a sunken garden between two glasshouses, closed towards the lake by a curved colonnade. */
function orangery(k,t,p){
  const {loose,block,figure}=t,u=k.using,IRONGREEN='#5f7f4a',y=0,W=F([66.4,44.6],[74.8,26])
  for(const g of [F([66.9,45],[75.2,26.6]),F([75.2,26.4],[91.6,34.2]),F([80.6,52.6],[66.6,44.9])]){const L=g.long,n=Math.max(3,Math.round(L/3.6)),e=L/n;loose('#4a5a50',GLASS,()=>k.quad(...[[0,y],[L,y],[L,3.7],[0,3.7]].map(([a,b])=>spot(g,a,.12,b))));loose(IRONGREEN,IRON,()=>{for(let i=0;i<=n;i++)block(g,Math.max(0,i*e-.12),Math.min(L,i*e+.12),y,3.9,.36);for(let i=0;i<n;i++){t.arch(g,(i+.5)*e,2.2,2.2,e/2-.35,.14,.34,8);for(let j=1;j<5;j++)block(g,i*e+j*e/5-.03,i*e+j*e/5+.03,y,3.6,.2);for(const b of [1.1,2.2])block(g,i*e,(i+1)*e,b,b+.06,.2)}});loose(WHITE,PLAIN,()=>block(g,0,L,3.8,4.5,.4));loose('#8d4036',IRON,()=>{block(g,0,L,5.5,5.6,.3,.2);block(g,0,L,4.75,4.83,.3,.2);for(let i=0;i<=n*4;i++)block(g,i*e/4-.03,i*e/4+.03,4.6,5.5,.3,.22)})}
  // Curved arms of columns towards the lake.
  const out=[[83.3,56],[86.8,58.2],[90.4,58.9],[94.9,58.7],[97.9,57.5],[101,54.9],[103.2,50.8],[103.5,47.3],[103,44.1],[101.6,41.3],[98.3,38.1],[94.3,35.9]],inn=[[84.8,53.3],[88,55.3],[91.6,56],[94,55.7],[96.2,54.9],[98.6,52.6],[100.3,49.4],[100.3,47],[100,44.9],[98.9,42.7],[96.6,40.3],[92.8,38.5]]
  for(let i=1;i<out.length;i++){const r=[out[i-1],out[i],inn[i],inn[i-1]];u({ink:WHITE,kind:ASHLAR},()=>k.solid(r,3.9,4.7,{top:['#d8d0bd',PAVING]}));for(const [a,b] of [[out[i],out[i-1]],[inn[i-1],inn[i]]]){const g=F(a,b);loose(WHITE,PLAIN,()=>{block(g,-.05,g.long+.05,4.5,4.8,.2);t.balustrade(g,0,g.long,4.75,{h:.8,every:5,step:.5,ink:WHITE,out:-.1})});loose('#ddd6c4',PLAIN,()=>{for(const v of [.2,g.long/2]){const [x,z]=g.at(v,-.35);k.column(x,z,.22,-.6,3.9,{n:9})}})}}
  // The garden: an oval bed with borders of box, flowers and a palm, and a fountain in the half circle.
  const c=[77.6,39.4],bed=(r,b,ink,h=.35)=>u({ink,kind:LEAVES},()=>k.solid(arc(0,0,1,0,360,28).map(([a,d])=>{const g=W,x=a*r,z=d*b;return [c[0]+g.n[0]*x+g.d[0]*z,c[1]+g.n[1]*x+g.d[1]*z]}),-1,y+h));u({ink:SAND,kind:PAVING},()=>k.solid([[67,44.6],[75.2,27],[91.5,34.7],[97,41],[99.6,46],[98,52],[93,55.4],[84.6,53]],-2,.05));bed(5.6,7.4,'#5b7a35');bed(4.7,6.4,SAND,.38);bed(4.2,5.8,'#4e6e2f',.5);bed(3.2,4.6,'#7a68a8',.55);bed(2.5,3.7,'#54752f',.7);bed(1.6,2.4,'#b04048',.75);bed(1.1,1.6,'#54752f',.95);p.tree(c[0],c[1],{y:.8,h:2.2,kind:'round',ink:'#4a7a3a'})
  for(let i=0;i<14;i++){const a=i*.4488,g=W,x=Math.sin(a)*5.2,z=Math.cos(a)*7;p.tree(c[0]+g.n[0]*x+g.d[0]*z,c[1]+g.n[1]*x+g.d[1]*z,{y:.3,h:.9,kind:'bush',ink:['#a8505a','#6a8440','#d0b04c'][i%3]})}
  loose(GREY,PLAIN,()=>{k.cone(91.6,47.2,2.4,2.3,-.5,.7,26);k.cone(91.6,47.2,.25,.2,.6,2.2,8);k.cone(91.6,47.2,.25,.9,2,2.35,12);k.cone(91.6,47.2,.15,.1,2.3,3,8)});loose('#5b7f86',WATER,()=>k.cone(91.6,47.2,2,2,.6,.74,24));for(const [x,z] of [[74.2,24.8],[65.6,43.6]])figure(x,6.2,z,2,{ink:WHITE,turn:113}),u({ink:WHITE,kind:PLAIN},()=>k.box(frame(x,z,20),.8,.8,4.6,6.2));
  // Flights of steps with red iron rails lead down from the terrace.
  for(const [a,b] of [[[87.6,43.6],[90.6,37.3]],[[85.6,47],[80.6,50.6]]]){u({ink:GREY,kind:PAVING},()=>k.stairs([...a,.05],[...b,4.6],2.2,{solidTo:0}));const g=F(b,a),n=9;loose('#8d4036',IRON,()=>{for(const s of [-1.1,1.1]){const P=(i,h)=>spot(g,g.long*i/n,s,4.6*(1-i/n)+h);for(const h of [.25,1.05])k.beam(P(0,h),P(n,h),.08,.09);for(let i=0;i<=n;i++)k.beam(P(i,0),P(i,1.1),.08);for(let i=0;i<n;i++)k.beam(P(i,.25),P(i+1,1.05),.05)}})}
}
const y0=-3

export const castle=surveyed({
  id:'schwerin',region:'schwerindom',name:['Schwerin Castle','Schloss Schwerin'],place:['Germany','Deutschland'],spot:[11.41858,53.62449],zero:40,survey:150,reach:150,office:'mv',
  look:{wall:[WALL,ASHLAR],roof:[SLATES,SLATE],trim:TRIM,windows:null,eaves:0,finial:0,chimneys:false,openings,paintRoof:(x,y,z)=>y<9?['#cbbd9f',PAVING]:y<17.5?[LEAD,PLAIN]:undefined},
  // No trees where theatre and museum stand.
  clear:(x,z)=>Math.hypot(x+89,z+273)<56||Math.hypot(x+16,z+218)<40,
  more,woods:[160,.15],home:[[2,16,4],285,40,165],
  mini:{view:[[0,14,0],292,42,205],foot:-3},
  about:['The five round towers, the gold dome, the domes and turrets of the court, the gate with Niklot, the forecourt, the choir of the church, the windows, gables and chimneys and the orangery are drawn by hand after photographs of every side. The outlines, most roofs and all heights follow the official 3D survey and the surface model of today. Windows of the courtyard behind scaffolding, small ornaments and statues are simplified or estimated. The inside is not shown.','Die fünf Rundtürme, die Goldkuppel, die Kuppeln und Türmchen am Hof, das Tor mit Niklot, der Vorhof, der Chor der Kirche, die Fenster, Giebel und Schornsteine und die Orangerie sind von Hand nach Fotografien aller Seiten gezeichnet. Umrisse, die meisten Dächer und alle Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell von heute. Hoffenster hinter Gerüsten, kleiner Schmuck und Statuen sind vereinfacht oder geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The palace of 1845 to 1857 on its island in Lake Schwerin, with the castle garden and the orangery. It is the seat of the state parliament.','Das Schloss von 1845 bis 1857 auf seiner Insel im Schweriner See, mit Burggarten und Orangerie. Es ist Sitz des Landtags.']]],
  sights:[[['Gate and Niklot','Tor und Niklot'],[-22,20,-36],318,10,58],[['Gold dome','Goldkuppel'],[-10,42,-21],292,8,40],[['Courtyard','Schlosshof'],[4,12,0],45,42,75],[['Great tower and garden front','Hauptturm und Gartenseite'],[42,20,6],96,14,92],[['Orangery','Orangerie'],[90,2,44],100,28,58],[['Church choir and north side','Kirchenchor und Nordseite'],[36,16,-26],14,16,70],[['Lake side','Seeseite'],[-36,20,0],258,12,95]],
  story:[['A Slavic castle stood on this island in the 10th century, held later by the Obotrites. In 1160 Henry the Lion defeated their prince Niklot, rebuilt the castle that Niklot had burned down and founded the town of Schwerin. In 1358 the dukes of Mecklenburg, who descended from Niklot, bought the county and moved here. The castle church of 1563 was the first new Protestant church in Mecklenburg.','Auf dieser Insel stand im 10. Jahrhundert eine slawische Burg, später eine der Obotriten. 1160 besiegte Heinrich der Löwe ihren Fürsten Niklot, baute die von ihm niedergebrannte Burg wieder auf und gründete die Stadt Schwerin. 1358 kauften die Herzöge von Mecklenburg, Nachkommen Niklots, die Grafschaft und zogen hierher. Die Schlosskirche von 1563 war der erste protestantische Kirchenneubau in Mecklenburg.'],
    ['The court returned from Ludwigslust in 1837, and from 1845 the old houses were turned into a palace after plans by Georg Adolf Demmler, with ideas by Gottfried Semper; Friedrich August Stüler and Hermann Willebrand completed it. It was opened on 26 May 1857. A fire in December 1913 destroyed about a third of it, and in 1918 the last grand duke abdicated. The state parliament has met here since 1990, and in 2024 the palace and its surroundings became World Heritage.','1837 kehrte der Hof aus Ludwigslust zurück, und ab 1845 wurden die alten Häuser nach Plänen von Georg Adolf Demmler mit Ideen von Gottfried Semper zum Schloss umgebaut; Friedrich August Stüler und Hermann Willebrand vollendeten es. Am 26. Mai 1857 wurde es eingeweiht. Ein Brand im Dezember 1913 zerstörte etwa ein Drittel, und 1918 dankte der letzte Großherzog ab. Seit 1990 tagt hier der Landtag, und 2024 wurde das Schloss mit seiner Umgebung Welterbe.']],
  sources:[['Landtag Mecklenburg-Vorpommern: Schloss','https://www.landtag-mv.de/schloss'],['Schwerin World Heritage: the palatial castle with the Burggarten','https://www.schwerinworldheritage.de/preserving-world-heritage/residence-ensemble-schwerin/buildings/the-palatial-castle-with-the-burggarten/']]
})
