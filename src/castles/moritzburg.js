import {surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,rail,spot} from './timber.js'
import {arc,ASHLAR,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,SLATE,TILES,within,frame} from './kit.js'

// Four round towers around a cross of wings on a raised terrace. The survey gives the walls and roofs of the wings; towers, chapel, terrace, ramps
// and stairs are drawn by hand after photographs and the surface model. The terrace lies at 5, the garden at -0.8 and the water at about -4.5.
const OCHRE='#e4bb68',FRAME='#cf9a46',WHITE='#f1ecdf',RED='#8f5a44',SLATES='#454d52',COPPER='#7fae9a',GOLD='#dcae3e',STONE='#c3b392',DARKSTONE='#aa9b80',LINE='#cf9f58',BAR='#83694a'
const TOP=5,LOW=-.8,BELT=10.8,ROWS=[[11.7,2.3],[15.6,2]],HIGH=[...ROWS,[19.3,1.7]]
const T=[[-8,-47.3],[.4,-47.6],[11.2,-48],[13.5,-46.6],[16.2,-43.8],[41.2,-45.2],[42.2,-24.3],[46.5,-20],[50,-14.5],[51.9,-8],[52.5,-1],[52.2,5.5],[50.6,11.5],[47.6,16.5],[43.6,20],[44.6,43.2],[20.6,44.2],[18,46.6],[14.5,48.9],[10.8,49.7],[7,50.2],[-2.4,50.5],[-10.8,50.8],[-13.6,48.6],[-15.6,45.8],[-39.8,47.6],[-41,25.2],[-45.5,21],[-48.6,15],[-50,8.5],[-50.3,1.5],[-49.8,-5],[-48,-11],[-45.2,-16],[-43.6,-18.4],[-45.4,-40.6],[-22.4,-42],[-19.5,-45],[-16.4,-46.9]]
const PITS=[[[-30.2,-3],[-41,-3],[-40.6,-6],[-38.5,-9],[-35,-10.8],[-30.6,-11]],[[-28.8,11.5],[-39.8,12.2],[-38.8,14],[-36,16.8],[-32,18.8],[-28.2,19]],[[28.5,-8],[28.1,-14.2],[33,-14.3],[38,-13.6],[41,-11.5],[42.8,-8.6]],[[29.3,5.2],[43.6,4.6],[42,8.5],[39,11.4],[35,12.7],[29.6,12.8]]]
// Towers: place, bearings of the windows, those of the dormers and of the oval lights in the dome, and the colour of the lead.
const TOWERS=[[27.9,28.4,[256,216,175,134,94,54],[256,216,175,134,94,54],[236,196,114,74],COPPER],[-24.9,30.2,[306,266,226,185,144,104],[306,266,226,185,144,104],[286,246,164,124],SLATES],[-28.5,-25.5,[260,302,345,28,70],[302,28],[281,345,60],SLATES],[25.4,-28.2,[268,310,352,34,76,118],[352,76,268],[331,13,55,97],SLATES]]
const f={south:F([-9.24,17.4],[7.79,16.73]),north:F([6.52,-15.33],[-10.51,-14.65]),sw:F([-20.51,17.85],[-9.24,17.4]),se:F([7.79,16.73],[21.96,15.92]),ne:F([19.86,-15.86],[6.52,-15.33]),nw:F([-10.51,-14.65],[-22.61,-14.07]),
  sw2:F([-20.06,24.85],[-20.51,17.85]),se2:F([21.96,15.92],[22.42,23.68]),ne2:F([19.3,-24.29],[19.86,-15.86]),nw2:F([-22.61,-14.07],[-23.06,-20.79]),west:F([-30.74,-18.63],[-27.94,23.71]),east:F([30.1,21.47],[27.33,-21.27]),
  hallS:F([28.8,5.44],[43.8,4.44]),hallE:F([43.8,4.44],[42.96,-8.31]),hallN:F([42.96,-8.31],[28,-7.32])}
const C=(e,s)=>[-41+e*.998+s*.06,-1.2-e*.06+s*.998]
const near=(x,z)=>Math.hypot(x,z)<128

const tools=k=>{
  const m=carpenter(k,{stone:OCHRE,trim:WHITE,roof:RED,bar:BAR}),{loose,block}=m
  /** A window in an ochre frame with wooden bars. */
  const window=(g,c,y,w,h,kind='rect')=>{loose(FRAME,PLAIN,()=>{for(const s of [-1,1])block(g,c+s*(w/2+.09)-.09,c+s*(w/2+.09)+.09,y-.18,y+h-(kind==='rect'?0:w*.2),.1);block(g,c-w/2-.24,c+w/2+.24,y-.3,y-.12,.17);if(kind==='rect')block(g,c-w/2-.18,c+w/2+.18,y+h,y+h+.18,.1);else m.arch(g,c,y+h-w*.2,y+h-w*.2,w/2,.18,.1,8,18,162)})
    loose(BAR,PLAIN,()=>{block(g,c-.045,c+.045,y,y+h*.96,-.12,-.22);for(const t of h>1.8?[.33,.66]:[.5])block(g,c-w/2,c+w/2,y+h*t-.03,y+h*t+.03,-.12,-.22)});return [g.at(c),y,kind,w,h,.26,'pane']}
  /** Windows above each other in a white strip with ochre fields between them. */
  const stripe=(g,c,rows,y0,y1,{w=1.2,s=2}={})=>{loose(WHITE,PLAIN,()=>{for(const q of [-1,1]){const a=c+q*(w/2+.18),b=c+q*s/2;block(g,Math.min(a,b),Math.max(a,b),y0,y1,.05)}
      const ys=[y0,...rows.flatMap(([y,h])=>[y-.3,y+h+.18]),y1];for(let i=0;i<ys.length;i+=2)if(ys[i+1]-ys[i]>.05)block(g,c-w/2-.18,c+w/2+.18,ys[i],ys[i+1],.05)})
    loose(OCHRE,PLASTER,()=>{const ys=[y0,...rows.flatMap(([y,h])=>[y-.3,y+h+.18]),y1];for(let i=2;i<ys.length-2;i+=2)block(g,c-w/2,c+w/2,ys[i]+.2,ys[i+1]-.2,.08)});return rows.map(([y,h])=>window(g,c,y,w,h))}
  /** The plain storey at the foot with its joints, the band over it and the cornice under the roof. */
  const plinth=(g,eave,gaps=[],u0=0,u1=g.long)=>{loose(LINE,PLAIN,()=>{for(let y=TOP+.7;y<BELT-.4;y+=.62){let a=u0;for(const [c,w,y0,y1] of [...gaps].sort((p,q)=>p[0]-q[0]))if(y>y0-.2&&y<y1){block(g,a,c-w/2,y,y+.05,.02);a=c+w/2}block(g,a,u1,y,y+.05,.02)}});loose(OCHRE,PLASTER,()=>{block(g,u0,u1,BELT-.25,BELT+.05,.16);if(eave){block(g,u0,u1,eave-.45,eave-.2,.2);block(g,u0,u1,eave-.2,eave+.02,.42)}});loose(WHITE,PLAIN,()=>{block(g,u0,u1,BELT+.1,BELT+.35,.05);if(eave)block(g,u0,u1,eave-.75,eave-.5,.05)})}
  const stag=(g,c,y)=>{const P=(a,b,o)=>spot(g,c+a,o,y+b);loose(WHITE,PLAIN,()=>{block(g,c-.62,c+.62,y-.75,y+.25,.27);block(g,c-.4,c+.4,y-1.35,y-.75,.24);m.oval(g,c,y-.3,.3,.4)});loose('#6d4a33',PLAIN,()=>{k.beam(P(0,-.05,.1),P(0,.1,.55),.34,.42);k.beam(P(0,.05,.5),P(0,-.35,.8),.26,.24)});loose('#8d7350',PLAIN,()=>{for(const s of [-1,1]){k.beam(P(s*.1,.25,.45),P(s*.45,.7,.55),.08);k.beam(P(s*.45,.7,.55),P(s*.55,1.3,.5),.07);k.beam(P(s*.35,.58,.52),P(s*.25,1,.7),.05);k.beam(P(s*.5,.95,.52),P(s*.85,1.2,.6),.05)}})}
  /** A dormer with a curved hood: `g` is a face one width wide, its foot at y. */
  const hood=(g,y,{h=1.4,deep=1.9}={})=>{const l=g.long,c=l/2,z=y+h+.65,v=l*.6;k.using({ink:FRAME,kind:PLAIN},()=>k.solid([g.at(0),g.at(l),g.at(l,-deep),g.at(0,-deep)],y-.4,z,{openings:[[g.at(c),y+.35,'segment',v,h,.18,'pane']]}));loose(FRAME,PLAIN,()=>{block(g,-.12,l+.12,y-.05,y+.15,.14);for(let i=0;i<6;i++){const P=j=>{const q=j/3-1;return spot(g,c+q*(c+.18),.08,z+.22*l*Math.cos(q*1.5)**2)};k.beam(P(i),P(i+1),.4,.13)}})
    loose(RED,TILES,()=>k.polygon([spot(g,-.1,.2,z+.1),spot(g,l+.1,.2,z+.1),spot(g,l,-deep-.2,z+.45),spot(g,0,-deep-.2,z+.45)]));loose(BAR,PLAIN,()=>{block(g,c-.03,c+.03,y+.35,y+h+.3,-.05,-.14);block(g,c-v/2,c+v/2,y+.35+h*.5,y+.4+h*.5,-.05,-.14)})}
  const iron=(g,a,b,y,o,back=0)=>loose('#38393b',IRON,()=>{const run=(p,q)=>{const n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[2]-p[2])/.3));k.beam([p[0],y+1,p[2]],[q[0],y+1,q[2]],.09,.07);k.beam([p[0],y+.08,p[2]],[q[0],y+.08,q[2]],.06);for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[2]+(q[2]-p[2])*i/n;k.beam([x,y,z],[x,y+1,z],.045)}};run(spot(g,a,o,y),spot(g,b,o,y));run(spot(g,a,back,y),spot(g,a,o,y));run(spot(g,b,back,y),spot(g,b,o,y))})
  const chimney=(x,z,turn,y,top,{l=1,w=.75}={})=>{const g=frame(x,z,turn);k.using({ink:'#e8e2d3',kind:PLASTER},()=>{k.box(g,l,w,y,top-.35);k.box(g,l+.24,w+.24,top-.35,top-.12)});loose('#46423f',PLAIN,()=>k.box(g,l*.8,w*.8,top-.12,top+.1))}
  /** A weathercock on a gilded ball. */
  const cock=(x,z,y,h=3)=>loose(GOLD,PLAIN,()=>{k.cone(x,z,.05,.03,y,y+h,5);k.cone(x,z,.08,.27,y+.1,y+.36,8);k.cone(x,z,.27,.08,y+.36,y+.62,8);const t=y+h*.72;k.polygon([[x-.55,t+.5,z],[x-.2,t+.1,z],[x+.2,t+.1,z],[x+.5,t+.75,z],[x+.15,t+.45,z],[x-.2,t+.45,z]]);k.polygon([[x-.2,t+.45,z-.01],[x+.15,t+.45,z-.01],[x+.5,t+.75,z-.01],[x+.2,t+.1,z-.01],[x-.2,t+.1,z-.01],[x-.55,t+.5,z-.01]])})
  return {...m,hood,window,stripe,plinth,stag,iron,chimney,cock}
}

function openings(k,ground,data){
  if(data.around){data.near=data.around.trees.filter(([x,z])=>near(x,z));data.around.trees=data.around.trees.filter(([x,z])=>!near(x,z))}
  for(const b of data){const [x,z]=b.foot[0][0];if(b.foot[0].length>30||b.base>20||b.top<0||b.foot[0].some(p=>Math.hypot(p[0]+41,p[1]+1.2)<.3)||b.top<18&&b.top>15)b.skip=true}
  // The survey cuts the outer walls into pieces that run through windows, so they are drawn anew: ochre, and white above at the halls.
  const on=(g,r)=>{const o=g.at(0),u=r.map(q=>(q[0]-o[0])*g.d[0]+(q[2]-o[1])*g.d[1]),mid=(Math.min(...u)+Math.max(...u))/2;return mid>0&&mid<g.long&&r.every(q=>Math.abs((q[0]-o[0])*g.n[0]+(q[2]-o[1])*g.n[1])<.2)}
  for(const b of data)if(b.top>22&&!b.skip)b.faces=b.faces.filter(([kind,[r]])=>kind!==1||Math.min(...r.map(q=>q[1]))>0||!Object.values(f).some(g=>on(g,r)))
  const facade=(g,top,all,over=WHITE)=>{for(const [ink,a,b] of over===OCHRE?[[OCHRE,LOW,top]]:[[OCHRE,LOW,BELT],[over,BELT,top]])k.using({ink,kind:PLASTER},()=>front(k,g,[[0,a],[g.long,a],[g.long,b],[0,b]],all.filter(q=>q[1]>a&&q[1]<b)))}
  const shield=(g,c,y,w,o)=>{const p=[[-1,.5],[-.7,-.35],[0,-.9],[.7,-.35],[1,.5],[.45,.75],[0,.6],[-.45,.75]].map(([a,b])=>[c+a*w,y+b*w*1.3]);k.polygon(p.map(([a,b])=>spot(g,a,o,b)));p.forEach((q,i)=>{const n=p[(i+1)%p.length];k.quad(spot(g,q[0],0,q[1]),spot(g,n[0],0,n[1]),spot(g,n[0],o,n[1]),spot(g,q[0],o,q[1]))})}
  const glazed=(g,c,kind,w,h,d)=>{loose('#8b8468',PLAIN,()=>{for(const q of [-w/2+.07,-.07,.07,w/2-.07])block(g,c+q-.07,c+q+.07,TOP+.1,TOP+h*.8,-d+.12,-d);for(const y of [.1,.75,1.6,2.3,h-1.05])block(g,c-w/2,c+w/2,TOP+y,TOP+y+(y<.2?.65:.09),-d+.1,-d)});return [g.at(c),TOP+.1,kind,w,h,d,'pane']}
  const t=tools(k),{loose,block,window,stripe,plinth,stag,iron,arch,hood}=t,list=[],put=(...a)=>list.push(...a.flat())
  const wing=(g,at,{eave=20.3,ground:low=at,w=1.2,more=[]}={})=>{const mine=[],put=(...a)=>mine.push(...a.flat());plinth(g,eave,[...low.map(c=>[c,1.5,6.4,8.4]),...more.map(()=>[5.4,1.2,5,7.6])]);for(const c of at)put(stripe(g,c,ROWS,BELT+.35,eave-.75,{w}));for(const c of low)put([window(g,c,6.6,1.2,1.75)]);put(more);facade(g,eave,mine,OCHRE)}
  wing(f.sw,[1.3,4.2,7.1,10]);wing(f.se,[1.6,5,8.6,12.2]);wing(f.ne,[1.4,4.6,8.2,11.8]);wing(f.nw,[1.4,4.3,7.6,10.6]);wing(f.sw2,[2.6,5.4],{ground:[2.6],more:[[f.sw2.at(5.4),5.2,'rect',1.2,2.4,.3,'door']]});wing(f.se2,[1.7,4.7]);wing(f.ne2,[2.7,5.8]);wing(f.nw2,[1.7,4.5])
  wing(f.west,[1.6,4.2,8,12.6,15,32.2,34.9,40.6]);wing(f.east,[1.6,5.2,8.8,13,30.9,34,37.6,41.2])
  // The great halls in the middle of both fronts: pilasters with stags' heads, tall windows over the balcony.
  for(const g of [f.south,f.north]){const c=8.5,mine=[],put=(...a)=>mine.push(...a.flat());plinth(g,22.5,[[3,1.9,5,9.1],[14,1.9,5,9.1],[c,2.4,5,9.4]]);for(const v of [3,14]){put([window(g,v,11.7,1.2,2.3),window(g,v,15.6,1.2,2),window(g,v,19.3,1.2,1.7),glazed(g,v,'segment',1.65,3.7,.35)]);loose(OCHRE,PLASTER,()=>{for(const [a,b] of [[14.6,15],[18.1,18.7]])block(g,v-.62,v+.62,a,b,.08)});loose(FRAME,PLAIN,()=>arch(g,v,TOP+.1,TOP+3.4,.83,.2,.07,8,20,160))}
    put([window(g,c,11,1.8,3.1,'segment'),window(g,c,15.4,1.8,2.9,'segment'),window(g,c,19.3,1.8,1.8,'segment'),glazed(g,c,'round',2.4,4.2,.7)])
    loose(OCHRE,PLASTER,()=>{for(const [a,b] of [[0,1.65],[4.25,5.1],[5.9,7.1],[9.9,11.1],[11.9,12.75],[15.35,17]])block(g,a,b,12.1,20.9,.16);block(g,c-1.9,c-1.35,TOP,10,.35);block(g,c+1.35,c+1.9,TOP,10,.35);block(g,c-1.9,c+1.9,10,10.4,.45)});loose(WHITE,PLAIN,()=>{for(const [a,b] of [[0,1.65],[4.25,5.1],[5.9,7.1],[9.9,11.1],[11.9,12.75],[15.35,17]]){block(g,a-.06,b+.06,BELT+.05,12.1,.26);block(g,a-.08,b+.08,20.9,21.15,.26)}})
    for(const v of [.85,4.7,6.5,10.5,12.3,16.15])stag(g,v,20.8)
    // Hoods over the windows, the coat of arms, and the balcony on its brackets.
    for(const [y,q] of [[14.35,1.25],[18.55,1.35]]){loose(FRAME,PLAIN,()=>{for(let i=0;i<6;i++){const P=j=>{const s=j/3-1;return spot(g,c+s*q,.28,y+.36*Math.cos(s*1.5)**2)};k.beam(P(i),P(i+1),.5,.16)}});loose(COPPER,PLAIN,()=>{for(let i=0;i<6;i++){const P=j=>{const s=j/3-1;return spot(g,c+s*q,.3,y+.13+.36*Math.cos(s*1.5)**2)};k.beam(P(i),P(i+1),.56,.05)}})}
    loose(WHITE,PLAIN,()=>{shield(g,c,14.6,.42,.62);k.cone(...g.at(c,.62),.2,.42,15.15,15.4,8);k.cone(...g.at(c,.62),.42,.1,15.4,15.7,8);shield(g,c,9.95,.5,.7);block(g,c-2.7,c+2.7,10.45,10.72,1.35);for(const s of [-1.9,1.9]){block(g,c+s-.32,c+s+.32,9.6,10.45,1);block(g,c+s-.26,c+s+.26,8.8,9.6,.6);block(g,c+s-.18,c+s+.18,8.2,8.8,.34)}});iron(g,c-2.6,c+2.6,10.72,1.25);facade(g,22.5,mine)}
  // The east wing with the great dining hall: white walls, ochre corners.
  for(const [g,at] of [[f.hallS,[2.9,5.8,8.6,11.6]],[f.hallN,[3,6,8.9,11.9]],[f.hallE,[2.3,6.35,10.4]]]){const mine=[],put=(...a)=>mine.push(...a.flat());plinth(g,23.1,at.map(v=>[v,1.5,6.4,8.4]));for(const v of at){for(const [y,h] of HIGH)put([window(g,v,y,1.2,h)]);put([window(g,v,6.6,1.2,1.75)]);loose(OCHRE,PLASTER,()=>{for(const [a,b] of [[14.45,15.1],[18,18.8]])block(g,v-.55,v+.55,a,b,.07)})}
    loose(OCHRE,PLASTER,()=>{for(const s of g===f.hallS?[g.long-.7]:g===f.hallN?[0]:[0,g.long-.7])for(let y=11.2;y<22.3;y+=.62)block(g,s,s+.7,y,y+.56,.09)});facade(g,23.1,mine)}
  {const g=f.hallE,c=6.35;loose(WHITE,PLAIN,()=>{block(g,c-2.2,c+2.2,11,11.25,1.2);for(const s of [-1.5,1.5]){block(g,c+s-.25,c+s+.25,10.2,11,.9);block(g,c+s-.2,c+s+.2,9.4,10.2,.45)}});iron(g,c-2.1,c+2.1,11.25,1.1)}
  // The little guard houses at the water.
  for(const b of data)if(b.top>4.5&&b.top<6)for(const r of b.foot)r.forEach((p,i)=>{const q=r[(i+1)%r.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<4)return;let g=F(p,q);if(within(r,...g.at(l/2,.4)))g=F(q,p);for(const c of l>5.4?[l*.27,l*.73]:[l/2])put([window(g,c,.35,1.05,1.75)]);loose(FRAME,PLAIN,()=>{block(g,0,l,2.35,2.6,.18);for(const c of [.22,l-.22])block(g,c-.22,c+.22,-1,2.4,.06)})})
  return list
}

function more(k,ground,p,data){
  const t=tools(k),{loose,block,stripe,window,cock,chimney,oval,vase,figure,balustrade,arch}=t,u=k.using
  for(const [x,z,at,dorm,eyes,lead] of TOWERS)tower(k,t,x,z,at,dorm,eyes,lead)
  chapel(k,t)
  // Dormers and chimneys of the wings.
  const small=(g,list,y,{w=1.15,h=.8,back=.75}={})=>{for(const c of list)t.hood(g.part(c-w/2,c+w/2,-back),y,{h,deep:2})}
  small(f.sw,[2.8,5.7,8.6],21.2);small(f.se,[3.2,6.7,10.2],21.2);small(f.ne,[3.2,6.6,10],21.2);small(f.nw,[2.8,6,9],21.2);small(f.west,[6.2,10.4,33.6],21.2);small(f.east,[3.4,10.9,32.5,35.8],21.2);small(f.sw2,[3.6],21.2);small(f.se2,[3.2],21.2)
  small(f.south,[5.6,11.4],23.9,{back:1,h:.9});small(f.north,[8.5],23.9,{back:1,h:.9});small(f.hallS,[7,11],24.1,{back:.8,h:.6,w:1.4});small(f.hallN,[5,9],24.1,{back:.8,h:.6,w:1.4})
  for(const [x,z] of [[-19,-10.6],[-15.8,-10.8],[-12.4,-11],[8.8,-12],[12.2,-12.1],[16.6,-12.3],[-18.2,11.9],[-15.4,11.8],[-12.6,11.7],[10.4,10.8],[13.8,10.7],[17.2,10.6]])chimney(x,z,-2.4,21.5,25.9,{l:.7,w:.95})
  chimney(-1.65,-5.6,-2.4,29.6,33.2,{l:1.5,w:.95});chimney(-1.15,7.2,-2.4,29.6,33.2,{l:1.5,w:.95});chimney(29,-1.1,86,28,31.6,{l:1.1,w:1.2});chimney(37.6,-1.6,86,28,31.6,{l:1.1,w:1.2});for(const [x,z] of [[-24.4,-8.6],[-24,8.4],[23.8,-8.6],[24.6,8]])chimney(x,z,-2.4,24,27.6)
  terrace(k,t,p)
  garden(k,t,p,data)
}

function tower(k,t,x,z,at,dorm,eyes,lead){
  const {loose,block,stripe,window,oval,cock}=t,u=k.using,r=7.35,w=2.05,o=[],faces=at.map(s=>side(x,z,r,s,w))
  for(const g of faces){o.push(...stripe(g,w/2,HIGH,BELT+.35,22.25,{w:1.25,s:2}),window(g,w/2,6.6,1.25,1.85))}
  u({ink:OCHRE,kind:PLASTER},()=>k.solid(drum(x,z,r,at.map(s=>[s,w]),56),LOW,22.9,{openings:o}))
  loose(WHITE,PLAIN,()=>{k.cone(x,z,r+.05,r+.05,BELT+.1,BELT+.35,56);k.cone(x,z,r+.05,r+.05,22.2,22.45,56)});loose(OCHRE,PLASTER,()=>{k.cone(x,z,r+.05,r+.2,BELT-.25,BELT+.05,56);k.cone(x,z,r+.06,r+.3,22.45,22.75,56);k.cone(x,z,r+.4,r+.72,22.75,23.05,56)});loose(LINE,PLAIN,()=>{for(let y=TOP+.7;y<BELT-.4;y+=.62)if(y<6.4||y>8.6)k.cone(x,z,r+.02,r+.02,y,y+.05,56,{under:false,over:false})})
  t.cupola(x,z,[[8.15,23],[7.7,23.5],[7.42,24.6],[7.05,26.2],[6.5,27.7],[5.7,29.2],[4.6,30.5],[3.4,31.5],[2.3,32.2]],{n:36,turn:0,ink:RED,kind:TILES})
  for(const s of dorm){const g=side(x,z,7.52,s,1.6);t.hood(g,24.2);loose(GOLD,PLAIN,()=>k.cone(...g.at(.8,.02),.14,.05,26.55,26.95,6))}
  for(const s of eyes){const g=side(x,z,6.62,s,1.3);u({ink:FRAME,kind:PLAIN},()=>k.solid([g.at(0),g.at(1.3),g.at(1.3,-1.6),g.at(0,-1.6)],26.9,28.75));oval(g,.65,27.85,.42,.58,{ink:FRAME});loose(RED,TILES,()=>k.polygon([spot(g,-.05,.08,28.78),spot(g,1.35,.08,28.78),spot(g,1.3,-1.7,29.1),spot(g,0,-1.7,29.1)]))}
  // Skirt of lead or copper, the open lantern with its curved cap, and the weathercock.
  const a0=f.south.turn+45;t.cupola(x,z,[[2.6,32],[1.9,32.6],[1.45,33.6],[1.35,34.2]],{n:16,turn:a0,ink:lead,kind:PLAIN});const box=(q,y0,y1,ink,kind=PLAIN,os=[])=>u({ink,kind},()=>k.solid(arc(x,z,q*1.414,a0,a0+360,4),y0,y1,{openings:os})),ring=arc(x,z,.82*1.414,a0,a0+360,4)
  box(1.15,34.1,34.4,FRAME);box(.98,34.4,34.75,OCHRE);box(.82,34.75,37.5,OCHRE,PLASTER,ring.map((p,i)=>{const g=F(ring[(i+1)%4],p);return [g.at(g.long/2),35.2,'round',.72,1.9,.3,'dark']}));loose(WHITE,PLAIN,()=>ring.forEach((p,i)=>{const g=F(ring[(i+1)%4],p);block(g,.05,.32,35,37.4,.04);block(g,g.long-.32,g.long-.05,35,37.4,.04)}));box(1,37.4,37.6,FRAME);box(1.18,37.6,37.85,FRAME)
  t.cupola(x,z,[[1.7,37.85],[1.45,38.3],[.95,38.8],[.3,39.15],[.1,39.4]],{n:8,turn:a0+22.5,ink:lead,kind:PLAIN});cock(x,z,39.3,3.1)
}

function chapel(k,t){
  const {loose,block,arch,cock}=t,u=k.using,E=11.4,S=13.2,ring=[C(0,0),C(E,0),C(E,S),C(0,S)],west=F(C(0,0),C(0,S)),south=F(C(0,S),C(E,S)),north=F(C(E,0),C(0,0)),o=[],eave=17.3
  for(const [g,at] of [[west,[2.9,6.6,10.3]],[south,[2.2,5.6,9]],[north,[2.4,5.8,9.2]]]){at.forEach((c,i)=>{const mid=i===1&&g===west,y=mid?11.6:7.4,w=2.5;o.push([g.at(c),y,'round',w,15.9-y,.55,'wall']);loose(FRAME,PLAIN,()=>{arch(g,c,y,15.9-w/2,w/2,.26,.12,12);for(let j=0;j<5;j++){const P=q=>{const s=q/2.5-1;return spot(g,c+s*1.55,.1,y-.05-.35*Math.cos(s*1.5)**2)};k.beam(P(j),P(j+1),.36,.2)}})
      const h=g.part(c-w/2,c+w/2,-.53);t.oval(h,w/2,14.1,.52,.7,{ink:WHITE});if(!mid){loose('#39424a',GLASS,()=>k.quad(...[[-.58,8.2],[.58,8.2],[.58,12.6],[-.58,12.6]].map(([a,b])=>spot(h,w/2+a,.02,b))));loose(WHITE,PLAIN,()=>{block(h,w/2-.7,w/2-.58,8.1,12.7,.06);block(h,w/2+.58,w/2+.7,8.1,12.7,.06)});loose(BAR,PLAIN,()=>{for(const a of [-.2,.2])block(h,w/2+a-.03,w/2+a+.03,8.2,12.6,.05);for(let b=9;b<12.6;b+=.9)block(h,w/2-.58,w/2+.58,b,b+.06,.05)})}})
    loose(FRAME,PLAIN,()=>{for(const c of [.45,g.long-.45])block(g,c-.45,c+.45,5,16.2,.14);block(g,0,g.long,16.2,16.6,.2);block(g,0,g.long,16.9,17.35,.5);block(g,0,g.long,5,6.2,.16)})}
  u({ink:WHITE,kind:PLASTER},()=>k.solid(ring,LOW-.2,eave,{openings:o}))
  // The curved roof: flat at the eaves, steep above, and drawn up to a point under the turret.
  const line=[[-.8,17.2],[.5,18],[1.5,19.5],[2.5,21.5],[3.5,23],[4.5,24.1],[5.5,25.4],[6.3,27]],P=(e,s,y)=>{const [x,z]=C(e,s);return [x,y,z]};loose(RED,TILES,()=>{for(let i=1;i<line.length;i++){const [a,y]=line[i-1],[b,h]=line[i],Z=14.4;k.quad(P(a,S-a,y),P(Z,S-a,y),P(Z,S-b,h),P(b,S-b,h));k.quad(P(Z,a,y),P(a,a,y),P(b,b,h),P(Z,b,h));k.quad(P(a,a,y),P(a,S-a,y),P(b,S-b,h),P(b,b,h))}k.quad(P(6.3,S-6.3,27),P(14.4,S-6.3,27),P(14.4,6.3,27),P(6.3,6.3,27))})
  // The slender turret of the first chapel, all in slate.
  {const [x,z]=C(9.4,6.6),a=f.south.turn,L=x=>({n:8,turn:a+22.5,ink:SLATES,kind:SLATE,...x}),oct=r=>arc(x,z,r,a+22.5,a+382.5,8);t.cupola(x,z,[[4.3,23.6],[3.6,25.2],[3.2,27.4]],{n:4,turn:a+45,ink:SLATES,kind:SLATE});u({ink:SLATES,kind:SLATE},()=>{k.solid(arc(x,z,3.25,a+45,a+405,4),27.3,29.7);const r=oct(2.55);k.solid(r,29.7,32.9,{openings:r.map((p,i)=>{const g=F(r[(i+1)%8],p);return [g.at(g.long/2),30.7,'round',.75,1.5,.2,'dark']})});k.solid(oct(1.3),35.2,36.9)})
    t.cupola(x,z,[[3.6,29.6],[2.6,30.2]],L());t.cupola(x,z,[[2.95,32.8],[2.8,33.4],[2.2,34.4],[1.4,35.2]],L());t.cupola(x,z,[[1.75,36.8],[1,37.7],[.62,39.6],[.34,43],[.1,46.6]],L());loose('#9aa38a',PLAIN,()=>{for(const r of [oct(1.33)])r.forEach((p,i)=>{const g=F(r[(i+1)%8],p);k.polygon(Array.from({length:8},(_,j)=>spot(g,g.long/2+Math.cos(j*.785)*.26,.03,36+Math.sin(j*.785)*.36)))})});cock(x,z,46.4,3.6)}
  // Low annexes with copper roofs beside the walls.
  for(const [a,b,c,d] of [[4.6,9.9,S-.1,S+1.9],[3.7,8.9,-1.8,.1]]){const r=[C(a,c),C(b,c),C(b,d),C(a,d)],g=d>S?F(C(a,d),C(b,d)):F(C(b,c),C(a,c)),q=[];for(const y of [6,8.3])for(const v of [1.4,3.9])q.push(t.window(g,v,y,.95,1.5));u({ink:WHITE,kind:PLASTER},()=>k.solid(r,LOW,11,{openings:q}));loose(FRAME,PLAIN,()=>block(g,-.1,g.long+.1,10.6,11,.25));const i=d>S?1:-1,s=d>S?d:c,e=d>S?c:d;loose(COPPER,PLAIN,()=>{const A=P(a-.3,s+i*.4,11),B=P(b+.3,s+i*.4,11),D=P(b+.3,e,12.4),G=P(a-.3,e,12.4);i>0?k.quad(A,B,D,G):k.quad(B,A,G,D)})}
}

function terrace(k,t,p){
  const {loose,block,balustrade,vase,figure,arch}=t,u=k.using,o=[],edges=T.map((a,i)=>{const b=T[(i+1)%T.length];return F(b,a)})
  // Windows and doors of the vaults under the terrace.
  edges.forEach((g,i)=>{const n=Math.floor(g.long/4.6);if(g.long>20)for(let j=0;j<n;j++){const c=(j+.5)*g.long/n,door=j%4===1;o.push([g.at(c),door?LOW:.6,'rect',door?1.5:1.25,door?2.9:1.7,.35,door?'door':'pane']);loose(DARKSTONE,PLAIN,()=>{const w=door?.75:.63,y=door?LOW:.6,h=door?2.9:1.7;for(const s of [-1,1])block(g,c+s*(w+.12)-.12,c+s*(w+.12)+.12,y,y+h,.07);block(g,c-w-.24,c+w+.24,y+h,y+h+.25,.1)})}loose(DARKSTONE,PLAIN,()=>{block(g,-.05,g.long+.05,TOP-.35,TOP,.2);block(g,0,g.long,LOW-.3,-.2,.12)})})
  u({ink:STONE,kind:ASHLAR},()=>k.solid(T,LOW-1.2,TOP,{holes:PITS,openings:o,top:['#a39b8c',PAVING]}));u({ink:'#a39b8c',kind:PAVING},()=>{for(const r of PITS)k.solid(r,-2,.2)})
  // The balustrade with vases and children of stone, open where the ramps and stairs arrive.
  const open=i=>i===0||i===20,stand=(x,z,i,turn)=>{loose(DARKSTONE,PLAIN,()=>k.box(frame(x,z,turn),.62,.62,TOP,TOP+1.12));if(i%2)vase(x,TOP+1.12,z,1.35,{ink:STONE});else figure(x,TOP+1.12,z,1.35,{ink:STONE,turn:turn+90,arm:i%4===0})};let count=0
  edges.forEach((g,i)=>{if(open(i))return;balustrade(g,0,g.long,TOP,{h:1,every:g.long>9?4.2:g.long,step:.5,out:-.3,ink:STONE,pier:.5});const n=Math.max(1,Math.round(g.long/9));for(let j=0;j<n;j++){const [x,z]=g.at(g.long*(j+(g.long>9?.02:0))/n+.25,-.3);stand(x,z,count++,g.turn)}})
  for(const r of PITS){const c=r.length;for(let i=0;i<c;i++){const g=F(r[i],r[(i+1)%c]),h=within(r,...g.at(g.long/2,.3))?g:F(r[(i+1)%c],r[i]);const [x,z]=h.at(h.long/2,-.5);if(Math.abs(x)<31.3&&h.long>6||h.long>9||Math.hypot(x,z)<29)continue;balustrade(h,0,h.long,TOP,{h:.95,every:3,step:.5,out:-.25,ink:STONE})}}
  // Two long ramps, from the town and from the park.
  for(const [a,b,c,d,y] of [[[-2.4,50.2],[7,49.9],[-.6,98],[8.8,97.6],-.62],[[.4,-47.4],[-8,-47],[-1.8,-98],[-10.2,-97.6],-.62]]){const A=[a[0],TOP,a[1]],B=[b[0],TOP,b[1]],D=[c[0],y,c[1]],G=[d[0],y,d[1]];u({ink:'#b9ae98',kind:PAVING},()=>k.quad(D,G,B,A));for(const [p0,p1,s] of [[a,c,1],[d,b,-1]]){const g=F(p0,p1),y0=s>0?TOP:y,y1=s>0?y:TOP;u({ink:STONE,kind:ASHLAR},()=>k.quad(spot(g,0,0,-1.6),spot(g,g.long,0,-1.6),spot(g,g.long,0,y1),spot(g,0,0,y0)))
        rail(k,g,0,y0,g.long,y1,-.25,{h:1,step:.62});loose(STONE,PLAIN,()=>{const n=9;for(let i=0;i<=n;i++){const [x,z]=g.at(Math.min(g.long-.3,Math.max(.3,g.long*i/n)),-.25),h=y0+(y1-y0)*i/n;k.box(frame(x,z,g.turn),.55,.55,h-.2,h+1.2)}});const q=s>0?6:g.long-6,h=TOP-.75;loose('#2c2a28',PLAIN,()=>k.polygon(Array.from({length:9},(_,i)=>{const e=Math.PI*(1-i/8);return spot(g,q+Math.cos(e)*1.5,.03,h-2.6+Math.sin(e)*1.4)}).concat([spot(g,q+1.5,.03,LOW),spot(g,q-1.5,.03,LOW)]).reverse()));loose(DARKSTONE,PLAIN,()=>arch(g,q,LOW,h-2.6,1.5,.3,.1,8))}
    // Hunters with horn and hound at the foot.
    const s=Math.sign(a[1]);for(const [x,z] of [c,d]){loose(STONE,PLAIN,()=>{k.box(frame(x,z,0),1.3,1.3,LOW-.2,1.5);k.box(frame(x,z,0),1.55,1.55,1.5,1.75)});figure(x,1.75,z,2.6,{ink:STONE,turn:s>0?178:-2,arm:true});loose(STONE,PLAIN,()=>{k.beam([x+.5,2.1,z],[x+.5,2.5,z+s*.55],.3,.35);k.cone(x+.5,z+s*.6,.17,.12,2.5,2.95,6)});if(s>0)loose('#8a7a4e',PLAIN,()=>k.beam([x-.45,1.8,z+.35],[x-.2,5.3,z+.2],.06))}}
  // Curved flights of steps up to the terrace on both sides.
  for(const [from,to,back] of [[6,9,0],[11,14,1],[26,29,0],[31,34,1]]){let path=T.slice(from,to+1);if(back)path=path.reverse();const w=2.7,off=path.map(([x,z])=>{const l=Math.hypot(x,z-1);return [x+x/l*w/2,z+(z-1)/l*w/2]}),far=path.map(([x,z])=>{const l=Math.hypot(x,z-1);return [x+x/l*w,z+(z-1)/l*w]}),L=off.map((q,i)=>i?Math.hypot(q[0]-off[i-1][0],q[1]-off[i-1][1]):0),all=L.reduce((a,b)=>a+b);let s=0
    for(let i=1;i<off.length;i++){const a=TOP-(TOP-LOW)*s/all;s+=L[i];const b=TOP-(TOP-LOW)*s/all;loose('#b5aa94',PAVING,()=>k.stairs([...off[i],b],[...off[i-1],a],w,{solidTo:LOW-.4,tread:.45}));let g=F(far[i-1],far[i]),y0=a,y1=b;if(g.n[0]*far[i][0]+g.n[1]*(far[i][1]-1)<0){g=F(far[i],far[i-1]);[y0,y1]=[b,a]}u({ink:STONE,kind:ASHLAR},()=>k.quad(spot(g,0,.05,LOW-.4),spot(g,g.long,.05,LOW-.4),spot(g,g.long,.05,y1),spot(g,0,.05,y0)));rail(k,g,0,y0,g.long,y1,-.12,{h:1,step:.5});loose(STONE,PLAIN,()=>{for(const v of [.1,g.long-.1]){const [x,z]=g.at(v,-.12);k.box(frame(x,z,g.turn),.45,.45,(v<1?y0:y1)-.3,(v<1?y0:y1)+1.15)}})}}
}

function garden(k,t,p,data){
  const {loose,block}=t,u=k.using,inside=(x,z)=>(data.around?.areas||[]).some(a=>a[0]===1&&a[1].some(r=>within(r,x,z)))
  // Quays of sandstone around the ponds.
  for(const a of data.around?.areas||[])if(a[0]===1)for(const r of a[1])r.forEach((q,i)=>{const b=r[(i+1)%r.length],l=Math.hypot(b[0]-q[0],b[1]-q[1]),c=[(q[0]+b[0])/2,(q[1]+b[1])/2];if(l<.8||l>120||Math.hypot(...c)>138)return;let g=F(q,b);if(!within(r,...g.at(l/2,.6)))g=F(b,q);u({ink:'#b3a485',kind:ASHLAR},()=>block(g,-.2,l+.2,-5,LOW-.02,.25,-.5));loose(STONE,PLAIN,()=>block(g,-.25,l+.25,LOW-.02,LOW+.22,.35,-.6))})
  // Limes and chestnuts in rows, cut round every year, as the surface model shows them.
  for(const [x,z,h] of data.near||[])if(!inside(x,z))p.tree(x,z,{y:LOW-.1,h:h+.8,kind:'round',ink:['#4f6b33','#58743a','#486330'][Math.round(Math.abs(x+z))%3]})
}

export const castle=surveyed({
  id:'moritzburg',name:['Moritzburg Castle','Schloss Moritzburg'],place:['Germany','Deutschland'],spot:[13.67947,51.16756],zero:170,survey:150,reach:150,office:'sn',
  look:{wall:[OCHRE,PLASTER],roof:[RED,TILES],trim:'#dcb35f',windows:null,eaves:.45,finial:0,chimneys:false,openings,
    parts:[[100,-16],[5,-110],[101.5,7.4],[-100.5,19],[17.5,111],[-101.5,-6],[-18.5,-109],[-7,112]].map(([x,z])=>[x,z,{wall:[WHITE,PLASTER]}])},
  more,level:[[grow(T,7),LOW],[[[-16,-104],[10,-104],[10,-40],[-16,-40]],(x,z,n)=>Math.min(n,LOW)],[[[-8,40],[16,40],[16,104],[-8,104]],(x,z,n)=>Math.min(n,LOW)]],
  woods:[260,.2],home:[[0,10,2],200,26,175],
  mini:{view:[[0,10,2],205,34,180],foot:-2},
  about:['The four towers with their domes and lanterns, the chapel, every front with its windows and stags\' heads, the terrace, the ramps, the outer stairs and the banks are drawn by hand after photographs and the aerial picture. The outlines and roofs of the wings and all heights follow the official 3D survey and the surface model of today. Statues, vases and small ornaments are simplified, and some windows hidden behind trees are estimated. The inside is not shown.','Die vier Türme mit Kuppeln und Laternen, die Kapelle, alle Fronten mit Fenstern und Hirschköpfen, die Terrasse, die Rampen, die Außentreppen und die Ufer sind von Hand nach Fotografien und dem Luftbild gezeichnet. Umrisse und Dächer der Flügel und alle Höhen folgen der amtlichen 3D-Vermessung und dem Oberflächenmodell von heute. Statuen, Vasen und kleiner Schmuck sind vereinfacht, einige von Bäumen verdeckte Fenster geschätzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The hunting palace of Augustus the Strong on its island in the castle pond, a museum since 1947.','Das Jagdschloss Augusts des Starken auf seiner Insel im Schlossteich, seit 1947 Museum.']]],
  sights:[[['South front and balcony','Südfront und Balkon'],[-1,13,17],178,7,52],[['Stags\' heads','Hirschköpfe'],[2.5,19,17],160,2,20],[['Chapel','Schlosskapelle'],[-38,14,6],236,12,52],[['Tower with copper lantern','Turm mit Kupferlaterne'],[28,28,28],150,8,48],[['East wing','Ostflügel'],[40,13,0],98,14,66],[['North front','Nordfront'],[0,13,-20],8,12,82],[['Ramp and huntsmen','Rampe und Jäger'],[2,3,80],184,16,56],[['Across the pond','Über den Teich'],[-10,12,0],262,7,185]],
  story:[['Duke Maurice of Saxony had a fortified hunting lodge with four round towers built here in the Friedewald forest. Work began in 1541 or 1542 and ended in 1546. His successors enlarged it. On 1 November 1661 John George II laid the foundation stone of the chapel, which Wolf Caspar von Klengel designed. It was finished in 1672 and became Catholic at Christmas 1699, after Augustus the Strong had changed his faith to be king of Poland.','Herzog Moritz von Sachsen ließ hier im Friedewald ein befestigtes Jagdhaus mit vier runden Türmen bauen. Die Arbeiten begannen 1541 oder 1542 und endeten 1546. Seine Nachfolger erweiterten es. Am 1. November 1661 legte Johann Georg II. den Grundstein der Kapelle, die Wolf Caspar von Klengel entwarf. Sie war 1672 fertig und wurde zu Weihnachten 1699 katholisch geweiht, nachdem August der Starke für die polnische Krone den Glauben gewechselt hatte.'],
    ['From 1703 Augustus sketched a much larger palace. The rebuilding began in 1723 after plans by Matthäus Daniel Pöppelmann: the towers were changed, new wings rose over the old lodge and the ponds around it were dug. Work stopped when Augustus died in 1733. The former royal family of Saxony lived here from 1924 to 1945; since 1947 it has been a museum. The film "Three Wishes for Cinderella" of 1973 was made here.','Ab 1703 skizzierte August ein viel größeres Schloss. Der Umbau begann 1723 nach Plänen von Matthäus Daniel Pöppelmann: Die Türme wurden verändert, neue Flügel entstanden über dem alten Jagdhaus, und die Teiche ringsum wurden ausgehoben. Mit Augusts Tod 1733 endeten die Arbeiten. Von 1924 bis 1945 wohnte hier die ehemalige sächsische Königsfamilie; seit 1947 ist es Museum. 1973 wurde hier „Drei Haselnüsse für Aschenbrödel“ gedreht.']],
  sources:[['Schlösserland Sachsen: Moritzburg, Geschichte in fünf Episoden','https://wissen.schloesserland-sachsen.de/haeuser-gaerten/schloss-moritzburg/moritzburg-geschichte-in-fuenf-episoden/'],['Schlösserland Sachsen: Schloss Moritzburg','https://wissen.schloesserland-sachsen.de/haus-garten/schloss-moritzburg/'],['Historische Häuser: Schloss Moritzburg in Sachsen','https://historische-haeuser.com/schloss-moritzburg-in-sachsen/']]
})
