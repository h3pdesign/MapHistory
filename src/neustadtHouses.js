import {SHINGLES,back,box,drum,put,side} from './cityModel.js'
import {arched,at2,face,flat,move,mould,pieces,pull,range,reveal,square,sunk,urn} from './stonework.js'
import {figure,lathe,rect} from './terraceHouses.js'

// The houses round the Epiphany Church and the market hall opposite, in the frame of the church: a along the nave to
// Hauptstraße, b to its right. South of the church, along Hauptstraße and at the corner of Königstraße the houses still stand:
// outline, eaves and ridges from the state survey (GeoSN, LoD2), axes, storeys and dormers from photographs from the air, the
// fronts on Hauptstraße also from Gurlitt (1903). The row north of the church is gone: the map of 1938 gives its front and depth,
// its division and heights are estimated.
const TILE=[.6,.32,.22],DARK=[.37,.2,.17],PANE=[.21,.24,.25],SASH=[.8,.78,.72],DOOR=[.28,.2,.14],SAND=[.72,.66,.53],LEAD=[.5,.53,.52],HOOD=[.72,.74,.73]
const EAVE=[[0,-.55],[.12,-.5],[.14,-.2],[.4,0],[.42,.18],[-.1,.25,true]]
const bar=(m,at,u0,u1,v0,v1,d,ink)=>m.quad(at(u0,v0,d),at(u1,v0,d),at(u1,v1,d),at(u0,v1,d),ink)
// A window with its sashes and a frame of stone; gives its opening for the wall.
function sash(m,g,a,w,y0,y1,trim,round){
  const at=flat(g,0),p=m.posts||m,r=round?arched(a,w,y0,y1,w,8):square(a,w,y0,y1),e=.22
  reveal(m,at,r,0,e,trim);bar(m,at,a-w,a+w,y0,y1,e,PANE);for(const u of [-w+.05,0,w-.05])bar(p,at,a+u-.045,a+u+.045,y0,y1,e-.04,SASH);for(const v of [y0+.05,y0+(y1-y0)*.66,y1-.05])bar(p,at,a-w,a+w,v-.045,v+.045,e-.04,SASH)
  const o=.05,f=.17;for(const s of [-1,1])bar(p,at,Math.min(a+s*w,a+s*(w+f)),Math.max(a+s*w,a+s*(w+f)),y0-.1,y1+f,-o,trim);if(!round)bar(p,at,a-w,a+w,y1,y1+f,-o,trim);box(p,g,a-w-f-.05,a+w+f+.05,0,.16,y0-.16,y0,trim);return r
}
const door=(m,g,a,w,y,top,trim,round=true)=>{const at=flat(g,0),r=round?arched(a,w,y+.06,top,w,10):square(a,w,y+.06,top);reveal(m,at,r,0,.35,trim);bar(m,at,a-w,a+w,y+.06,top,.33,DOOR);bar(m.posts||m,at,a-.04,a+.04,y+.06,top,.3,'shade');const p=m.posts||m;for(const s of [-1,1])box(p,g,Math.min(a+s*w,a+s*(w+.35)),Math.max(a+s*w,a+s*(w+.35)),0,.16,y,round?top-w:top,trim);if(round)pull(p,at,range(9,i=>{const v=i/8*Math.PI;return [a-(w+.1)*Math.cos(v),(w+.1)*Math.sin(v)]}),[[0,top-w-.05],[.2,top-w],[.2,top-w+.25],[0,top-w+.3]],trim,trim);return r}
// A wall with axes of windows: floors as [foot, head, half the width].
function wall(m,g,l,y,top,n,floors,ink,trim,{gate=[],margin=0,high}={}){
  const d=(l-2*margin)/n,x=i=>-l/2+margin+d*(i+.5),holes=[]
  for(let i=0;i<n;i++)floors.forEach(([v0,v1,w=.52,round],k)=>{const way=k===0&&gate.find(q=>q[0]===i);if(way)holes.push(door(m,g,x(i),way[1],y,y+way[2],trim,way[3]));else holes.push(sash(m,g,x(i),Math.min(w,d*.36),y+v0,y+v1,trim,round))})
  face(m,flat(g,0),[[-l/2,y],[l/2,y],[l/2,top],[-l/2,top]],holes,ink,0);if(!high){sunk(m,g,l,y,trim);box(m.posts||m,g,-l/2,l/2,0,.08,y-1,y+.5,trim)}return x
}
// A window in the roof: its front at b, `v` above the ground, under a slope (shed), a bent hood or a small gable.
function dormer(m,g,a,b,v,w,tall,deep,kind,roof,ink){
  const at=flat(g,b),e=.14,n=Math.max(1,Math.round(w/.55));bar(m,at,a-w,a+w,v,v+tall,0,ink);for(let i=0;i<n;i++){const u0=a-w+2*w*(i+.14)/n,u1=a-w+2*w*(i+.86)/n;bar(m,at,u0,u1,v+.2,v+tall-.12,-.03,PANE);bar(m.posts||m,at,(u0+u1)/2-.04,(u0+u1)/2+.04,v+.2,v+tall-.12,-.05,SASH)}
  for(const s of [-1,1])m.quad(...(s>0?[at(a+w,v,0),at(a+w,v,deep),at(a+w,v+tall,deep),at(a+w,v+tall,0)]:[at(a-w,v,deep),at(a-w,v,0),at(a-w,v+tall,0),at(a-w,v+tall,deep)]),roof)
  if(kind==='shed'){m.quad(at(a-w-e,v+tall,-.3),at(a+w+e,v+tall,-.3),at(a+w+e,v+tall+deep*.3,deep*1.35),at(a-w-e,v+tall+deep*.3,deep*1.35),roof,SHINGLES,2*w,deep*1.4);for(const s of [-1,1])m.tri(at(a+s*w,v+tall,0),at(a+s*w,v+tall,deep*1.3),at(a+s*w,v+tall+deep*.28,deep*1.3),roof);return}
  const rise=kind==='hood'?w*.35:w*.95,line=kind==='hood'?range(7,i=>{const t=i/6*Math.PI;return [a+(w+e)*Math.cos(t),v+tall+rise*Math.sin(t)]}):[[a+w+e,v+tall],[a,v+tall+rise],[a-w-e,v+tall]]
  for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i];m.quad(at(...p,-.25),at(...p,deep*1.5),at(...q,deep*1.5),at(...q,-.25),kind==='hood'?HOOD:roof);m.tri(at(...p,-.02),at(...q,-.02),at(a,v+tall,-.02),ink)}
}
/* A house in a row: g is the middle of its front, which looks along b. Its roof rises from front and back; hips close a free end. */
function terraced(m,g,y,{l,d,eave,ridge,n,floors,ink,trim=SAND,roof=TILE,gate,hips=[false,false],ends=[0,0],strip,dormers=[],steep,lisene,chimneys=[.3]}){
  const top=y+eave,x=wall(m,g,l,y,top,n,floors,ink,trim,{gate}),b=move(back(g),0,d),rear=floors.map(([v0,v1])=>[v0,v1,.48]),q=(a,o,v)=>put(g,a,o,y+v)
  wall(m,b,l,y,top,Math.max(2,Math.round(l/3.4)),rear,ink,trim)
  for(const [i,s] of [-1,1].entries()){const e=s>0?move(back(side(g)),d/2,l/2):move(side(g),-d/2,l/2);if(ends[i])wall(m,e,d,y,top,ends[i],floors,ink,trim);else{face(m,flat(e,0),[[-d/2,y],[d/2,y],[d/2,top],[-d/2,top]],[],ink,0);sunk(m,e,d,y,ink)}}
  mould(m,g,rect(-l/2,l/2,-d,0),top,EAVE,trim)
  // Two slopes, or below them the steep foot of a mansard roof.
  const o=.4,rise=ridge-eave,[sh,si]=steep||[0,0],L=l/2+(hips[0]?o:0),R=l/2+(hips[1]?o:0),f0=eave+.15,k=si,h1=eave+sh,hl=hips[0]?d*.42:0,hr=hips[1]?d*.42:0,c=-d/2
  if(steep){for(const [u,v,w,z,p,r,s,t] of [[-L,o,R,o,R-(hips[1]?k:0),-k+o,-L+(hips[0]?k:0),-k+o],[R,-d-o,-L,-d-o,-L+(hips[0]?k:0),-d-o+k,R-(hips[1]?k:0),-d-o+k]])m.quad(q(u,v,f0),q(w,z,f0),q(p,r,h1),q(s,t,h1),DARK,SHINGLES,l,sh*1.1)
    if(hips[1])m.quad(q(R,o,f0),q(R,-d-o,f0),q(R-k,-d-o+k,h1),q(R-k,o-k,h1),DARK,SHINGLES,d,sh);if(hips[0])m.quad(q(-L,-d-o,f0),q(-L,o,f0),q(-L+k,o-k,h1),q(-L+k,-d-o+k,h1),DARK,SHINGLES,d,sh)}
  const A=-L+(steep&&hips[0]?k:0),B=R-(steep&&hips[1]?k:0),F=o-k,G=-d-o+k,z=steep?h1:f0,s=Math.hypot(d/2,ridge-z)
  m.quad(q(A,F,z),q(B,F,z),q(B-hr,c,ridge),q(A+hl,c,ridge),roof,SHINGLES,l,s);m.quad(q(B,G,z),q(A,G,z),q(A+hl,c,ridge),q(B-hr,c,ridge),roof,SHINGLES,l,s)
  const end=(a,t,e,i)=>{const v=i?[q(a,F,z),q(a,G,z),q(t,c,ridge)]:[q(a,G,z),q(a,F,z),q(t,c,ridge)];e?m.tri(...v,roof,SHINGLES+.1,[0,0],[d,0],[d/2,s]):m.tri(...v,ink);if(steep&&!e)m.quad(...(i?[q(a,o,f0),q(a,-d-o,f0),q(a,G,h1),q(a,F,h1)]:[q(a,-d-o,f0),q(a,o,f0),q(a,F,h1),q(a,G,h1)]),ink)}
  end(A,A+hl,hips[0],0);end(B,B-hr,hips[1],1)
  // A narrow roof of tiles below the attic storey.
  if(strip){const v=strip;m.quad(q(-l/2,.75,v),q(l/2,.75,v),q(l/2,0,v+.75),q(-l/2,0,v+.75),roof,SHINGLES,l,1.1);box(m,g,-l/2,l/2,0,.72,y+v-.12,y+v,trim)}
  if(lisene)for(let i=0;i<=n;i++){const a=Math.min(l/2-.3,Math.max(-l/2+.3,-l/2+l*i/n));box(m,g,a-.3,a+.3,0,.14,y+lisene,top-.5,trim);box(m,g,a-.4,a+.4,0,.24,top-1,top-.55,trim)}
  box(m.posts||m,g,-l/2,l/2,0,.12,y+floors[0][1]+.55,y+floors[0][1]+.8,trim)
  for(const [a,w,kind,v=eave+.7,tall=1.25] of dormers){const t=steep&&v<h1,out=t?o-k*(v-f0)/(h1-f0)-.05:o-k-(v-z)/(ridge-z)*(d/2+o-k)+.25;dormer(m,g,a,out,y+v,w,tall,t?k+.5:Math.min(3,tall*(d/2)/rise+.5),kind,roof,ink)}
  for(const a of chimneys)box(m,g,a*l-.55,a*l+.55,c-1.3,c-.5,y+ridge-1.6,y+ridge+1,[.62,.42,.33])
  return x
}
const F3=[[.9,2.8],[4,5.7],[6.9,8.4]],F4=[[.9,2.7],[3.9,5.5],[6.8,8.3],[9.6,10.9]],attic=[10.25,11.35,.42]
const south=(f,a0,a1)=>move(back(f),-(a0+a1)/2,-29.45),north=(f,a0,a1)=>move(f,(a0+a1)/2,-31.1),street=(f,b0,b1)=>move(back(side(f)),-(b0+b1)/2,28.6)

// The row south of the church, from the corner of the small lane in the west to Hauptstraße in the east. Its fronts look north.
export function southRow(m,f,y){
  const at=(a0,a1,o)=>terraced(m,south(f,a0,a1),y,{l:a1-a0,d:10,ink:[.86,.79,.57],...o})
  at(-65.8,-45.6,{d:8.4,eave:11.9,ridge:17.9,n:8,floors:F4,ink:[.89,.85,.68],gate:[[3,.75,2.9]],hips:[false,true],ends:[0,3],dormers:[[8.3,.55,'gable'],[6.2,.55,'gable'],[-4.6,.7,'gable',13.4]],chimneys:[-.38]})
  at(-45.6,-33.9,{d:12.2,eave:12,ridge:17.5,n:6,floors:[...F3,attic],ink:[.83,.69,.42],gate:[[3,.8,3]],strip:9.2,dormers:[[.3,2.1,'shed',13.6]]});for(let i=0;i<6;i++)box(m.posts||m,south(f,-45.6,-33.9),-5.85+1.95*(i+.5)-.5,-5.85+1.95*(i+.5)+.5,0,.1,y+6.05,y+6.55,SAND)
  at(-33.9,-15.2,{eave:12.2,ridge:15.9,n:9,floors:[[.5,2.9,.75],...F3.slice(1),attic],ink:[.88,.78,.48],gate:[[5,1.2,3.3]],strip:9.2})
  at(-15.2,4.1,{d:11.6,eave:10.3,ridge:16.2,n:9,floors:[[.8,2.8],[4,5.6],[7,8.6]],gate:[[0,.9,2.9,false]],dormers:[-5.4,-2,1.4,4.8].map(a=>[a,.75,'shed',11.5,1.2]),chimneys:[]})
  at(4.1,8.4,{d:7,eave:10,ridge:13.4,n:2,floors:[[.8,2.8],[4,5.6],[7,8.6]],chimneys:[]});at(8.4,16.7,{d:6.2,eave:12.6,ridge:16.6,n:4,floors:F4.map(([a,b])=>[a*1.05,b*1.05]),ink:[.84,.77,.6]})
}
// Hauptstraße 21 to 15, from the corner of the church to the south, fronts to the east. Gurlitt counts five windows and two upper
// storeys for numbers 19 and 17, with flat pilasters and a cartouche below the eaves.
export function mainStreet(m,f,y){
  const at=(b0,b1,o)=>{const g=street(f,b0,b1);terraced(m,g,y,{l:b1-b0,d:11.9,...o});if(o.cartouche)lathe(m.posts||m,...at2(g,0,.05),[[.05,y+o.cartouche-.9],[.5,y+o.cartouche-.5,SAND],[.6,y+o.cartouche,SAND],[.3,y+o.cartouche+.6,SAND],[0,y+o.cartouche+.8,SAND]],8)}
  const tall=[[.8,3.2,.6],[5,7.4],[9,11.1]]
  at(29.3,57,{eave:14,ridge:18.3,n:11,floors:[[.8,3,.6],[4.6,6.5],[7.9,9.6],[11,12.5]],ink:[.87,.82,.67],gate:[[2,1.3,3.9],[8,.9,3.2]],hips:[false,true],ends:[0,4],dormers:[-10,-6,-2,2,6,10].map(a=>[a,.6,'gable',14.8]),chimneys:[-.25,.15]})
  at(57,69,{d:10.5,eave:13.1,ridge:18.2,n:5,floors:tall.map(([a,b,w])=>[a,b+.3,w]),ink:[.9,.88,.8],gate:[[2,1.1,3.7]],lisene:4.6,cartouche:12.1,steep:[3,1.1],dormers:[-4,0,4].map(a=>[a,.6,'hood',14,1.4])})
  at(69,80.2,{d:13,eave:11.7,ridge:18.2,n:5,floors:[[.8,3],[4.5,6.6],[7.9,9.9]],ink:[.88,.82,.64],gate:[[2,1.1,3.5]],cartouche:10.9,steep:[3.4,1.2],dormers:[-4,0,4].map(a=>[a,.6,'hood',12.7,1.4])})
  at(80.2,91,{eave:13.6,ridge:18,n:5,floors:tall.map(([a,b,w])=>[a,b+.3,w]),ink:[.86,.74,.5],gate:[[2,1.1,3.7]],lisene:4.6,dormers:[-3.4,0,3.4].map(a=>[a,.6,'gable',14.6])})
}
// The vanished houses north of the church. Only their front and their depth are known.
export function northRow(m,f,y){
  const w=[[-42,-30,12.2,17.4,5],[-30,-18.5,10.8,16.4,5],[-18.5,-5,12.8,17.6,6],[-5,6.5,11.4,16.8,5],[6.5,18,12.4,17.4,5],[18,28.8,13,17.8,5]],inks=[[.87,.82,.66],[.85,.73,.5],[.9,.87,.76],[.8,.76,.62],[.86,.78,.55],[.88,.84,.7]]
  w.forEach(([a0,a1,eave,ridge,n],i)=>{const tall=eave>11.9,l=a1-a0,floors=tall?F4:F3;terraced(m,north(f,a0,a1),y,{l,d:9,eave,ridge,n,floors,ink:inks[i],gate:[[i%2?0:2,i%3?.75:1.15,3]],hips:[false,i===5],ends:[0,i===5?3:0],dormers:range(i%2?3:2,k=>[(k-(i%2?1:.5))*l*.3,.6,i%2?'shed':'gable'])})})
}
// The red house at the corner of Königstraße, with its cut corner.
export function redHouse(m,f,y){
  const P=[[-59.7,-45.7],[-66.3,-32.6],[-64.7,-30.1],[-42,-30.3],[-42,-38],[-49.7,-40.5],[-59.7,-45.7]],top=y+13.6,W=[.8,.77,.7],RED=[.62,.24,.17],floors=[[1,2.8,.5],[4.2,5.9,.5],[7.4,9.1,.5],[10.6,12.2,.5]]
  pieces(f,P).forEach(({g,l},i)=>{wall(m,g,l,y,top,[6,1,9,3,3,4][i],floors,i===1?W:RED,W,{margin:i===1||i===5?.2:.9,gate:i===2?[[5,.8,3]]:[]});if(i!==5)for(const s of [-1,1])box(m,g,Math.min(s*l/2,s*(l/2-.7)),Math.max(s*l/2,s*(l/2-.7)),-.1,.07,y,top-.3,W);box(m,g,-l/2,l/2,0,.1,y+3.3,y+3.6,W)})
  mould(m,f,P,top,EAVE,W)
  const at=(r,v)=>r.map(([a,b])=>put(f,a,b,y+v)),low=at([[-59.9,-46],[-66.7,-32.7],[-64.9,-29.7],[-42,-29.9],[-42,-38.4],[-49.7,-40.6]],13.8),mid=at([[-58.9,-45.3],[-65.2,-32.7],[-64.2,-31.1],[-42,-31.3],[-42,-37.3],[-50.1,-39.9]],17),high=at([[-55.4,-43.5],[-61.5,-33.7],[-61.2,-33.3],[-42,-33.7],[-42,-34.6],[-54,-38]],20.5)
  for(const [p,q,ink] of [[low,mid,DARK],[mid,high,TILE]])p.forEach((v,i)=>{const j=(i+1)%6,l=Math.hypot(p[j][0]-v[0],p[j][2]-v[2]);m.quad(v,p[j],q[j],q[i],i===3?RED:ink,i===3?0:SHINGLES,l,i===3?1:3.6)});for(let i=1;i<5;i++)m.tri(high[0],high[i],high[i+1],TILE)
  const [k,,s]=pieces(f,P);for(const [a,w] of [[-5,.55],[-1.9,1],[2,1],[5,.55]])dormer(m,k.g,a,-.15,y+14.3,w,1.5,1.4,'hood',DARK,W);for(const a of [-8,-3.5,1,5.5,10])dormer(m,s.g,a-1,-.15,y+14.3,.55,1.5,1.4,'hood',DARK,W)
}
/* The market hall of 1899: a head building with flats on Hauptstraße, behind it the hall, lit from above. */
export function marketHall(m,f,y){
  const S=[.76,.68,.52],W=[.86,.82,.7],floors=[[5.6,8.2,.6],[9.6,12,.6],[13.3,15.6,.6],[17.6,19,.5]],head=[[-38.5,15],[-14,15],[-14,-15],[-38.5,-15],[-38.5,15]]
  pieces(f,head).forEach(({g,l},i)=>{
    if(i===1)return box(m,g,-15,15,-.4,0,y+9,y+20.8,W)
    const n=i===3?9:7;face(m,flat(g,0),[[-l/2,y],[l/2,y],[l/2,y+4.9],[-l/2,y+4.9]],range(n,k=>{const a=-l/2+l*(k+.5)/n;return i===3&&k===4?door(m,g,a,1.3,y,y+4.3,S):sash(m,g,a,l/n*.34,y+.8,y+4.2,S,true)}),S);sunk(m,g,l,y,S)
    wall(m,g,l,y+5.1,y+20.8,n,floors.map(([a,b,w])=>[a-5.1,b-5.1,w]),W,S,{high:true});for(let k=0;k<=n;k++){const a=Math.min(l/2-.4,Math.max(-l/2+.4,-l/2+l*k/n));box(m,g,a-.28,a+.28,0,.2,y+5.5,y+16.2,S)}
  })
  for(const v of [4.9,16.4])mould(m,f,head,y+v,[[0,-.3],[.3,0],[.35,.35],[-.1,.45,true]],S);mould(m,f,head,y+20.7,[[0,-.9],[.2,-.8],[.3,-.3],[.9,0],[1,.3],[-.2,.4,true]],S)
  const q=(a,b,v)=>put(f,a,b,y+v),lo=[[-39,15.5],[-13.7,15.5],[-13.7,-15.5],[-39,-15.5]],hi=[[-36.3,12.9],[-16,12.9],[-16,-12.9],[-36.3,-12.9]];lo.forEach((p,i)=>{const j=(i+1)%4;m.quad(q(...p,21),q(...lo[j],21),q(...hi[j],25.1),q(...hi[i],25.1),DARK,SHINGLES,Math.hypot(lo[j][0]-p[0],lo[j][1]-p[1]),4.8)});m.quad(...hi.map(p=>q(...p,25.1)),LEAD)
  pieces(f,head).forEach(({g,l},i)=>{if(i!==1)for(let k=0;k<(i===3?9:7);k++)dormer(m,g,-l/2+l*(k+.5)/(i===3?9:7),.15,y+21.7,.6,1.1,1.6,'hood',DARK,S)})
  // The hall: aisles with pilasters and tall windows, a parapet with vases, and the nave above them.
  for(const s of [1,-1]){
    const g=move(s>0?f:back(f),s*14.4,15),l=56.8,n=15,at=flat(g,0),d=l/n
    face(m,at,[[-l/2,y],[l/2,y],[l/2,y+10.2],[-l/2,y+10.2]],range(n,k=>{const a=-l/2+d*(k+.5),mid=k===7;if(mid)return door(m,g,a,1.25,y,y+5,S);return sash(m,g,a,1.05,y+1.6,y+7.6,S,true)}),S);sunk(m,g,l,y,S);for(let k=0;k<=n;k++)box(m,g,Math.max(-l/2,-l/2+d*k-.4),Math.min(l/2,-l/2+d*k+.4),0,.32,y+1,y+8.9,S)
    box(m,g,-l/2,l/2,-.1,.25,y-1,y+1,S);pull(m,at,[[-l/2,0],[l/2,0]],[[0,y+8.9],[.4,y+9.1],[.7,y+9.5],[.7,y+9.8],[0,y+9.9]],S,LEAD);box(m,g,-l/2,l/2,-.35,.1,y+10.1,y+11,S);for(let k=1;k<n;k+=2)urn(m,g,-l/2+d*k,-.1,y+11,1.3,S)
    for(const [a,w,h] of [[0,3.4,2.3],[s*-8,1.5,1.2],[s*8,1.5,1.2]]){face(m,flat(g,.15),[[a-w,y+11],[a+w,y+11],...range(9,i=>{const t=i/8*Math.PI;return [a+w*Math.cos(t),y+11+h*Math.sin(t)]})],[],S);box(m,g,a-w,a+w,-.5,.1,y+10.9,y+11.2,S)}
    m.quad(put(g,-l/2,0,y+10.3),put(g,l/2,0,y+10.3),put(g,l/2,-7.2,y+10.9),put(g,-l/2,-7.2,y+10.9),LEAD)
    // Round windows light the nave; in the middle a cross gable with a large one.
    const c=move(g,0,-7.2);face(m,flat(c,0),[[-l/2,y+10.3],[l/2,y+10.3],[l/2,y+15.4],[-l/2,y+15.4]],range(12,k=>sash(m,c,(k<6?-1:1)*(6.6+(k%6)*3.9),1.1,y+11.7,y+14.4,S,true)),W,0)
    face(m,flat(c,.4),[[-4.6,y+10.3],[4.6,y+10.3],[4.6,y+15.6],[0,y+18.6],[-4.6,y+15.6]],[sash(m,move(c,0,.4),0,2.9,y+11.6,y+16.2,S,true)],W,0);pull(m,flat(c,.4),[[-5,0],[0,3.3],[5,0]],[[0,y+15.4],[.35,y+15.5],[.4,y+15.8],[-4.5,y+15.9,true]],S,TILE)
    for(const e of [-1,1])m.quad(...(e>0?[put(c,4.9,.6,y+15.5),put(c,4.9,-4.5,y+15.5),put(c,0,-4.5,y+18.8),put(c,0,.6,y+18.8)]:[put(c,-4.9,-4.5,y+15.5),put(c,-4.9,.6,y+15.5),put(c,0,.6,y+18.8),put(c,0,-4.5,y+18.8)]),TILE,SHINGLES,5,6)
    m.quad(put(c,-l/2,.5,y+15.3),put(c,l/2,.5,y+15.3),put(c,l/2,-4.6,y+18.2),put(c,-l/2,-4.6,y+18.2),TILE,SHINGLES,l,6);m.quad(put(c,-l/2,-4.6,y+18.5),put(c,l/2,-4.6,y+18.5),put(c,l/2,-7.8,y+19.8),put(c,-l/2,-7.8,y+19.8),[.47,.55,.58]);for(let i=0;i<=28;i++)box(m.posts||m,move(c,0,0),-l/2+i*l/28-.06,-l/2+i*l/28+.06,-7.8,-4.6,y+18.45,y+18.6,LEAD)
  }
  {const e=move(back(side(f)),0,42.8);face(m,flat(e,0),[[-15,y],[15,y],[15,y+10.3],[7.2,y+11],[7.2,y+15.4],[0,y+19.8],[-7.2,y+15.4],[-7.2,y+11],[-15,y+10.3]],[door(m,e,0,1.8,y,y+5.4,S),...[-11,-6.5,6.5,11].map(a=>sash(m,e,a,1.05,y+1.6,y+7.2,S,true)),sash(m,e,0,2.6,y+10.6,y+15,S,true)],W,0);sunk(m,e,30,y,S);box(m,e,-15.1,15.1,0,.4,y+8.9,y+9.5,S)}
}
/* The fountain on the church square. Its figure is known, its form here is free. */
export function rebekka(m,f,y){
  const x=at2(f,0,0),n=8,T=[.6,.55,.47];for(const [r,v] of [[2.7,.15],[2.3,.3]])drum(m,...x,r,r,y-1,y+v,T,n),lathe(m,...x,[[r,y+v],[0,y+v+.01,T]],n)
  lathe(m,...x,[[1.8,y+.3],[1.9,y+.9,T],[2,y+1,T],[1.75,y+1.02,T],[1.7,y+.85,T],[0,y+.86,'water']],n);lathe(m,...x,[[.62,y+.6],[.55,y+1,T],[.42,y+1.15,T],[.4,y+2,T],[.6,y+2.15,T],[.55,y+2.3,T],[0,y+2.31,T]],n);figure(m,f,0,0,y+2.3,1.75,T);lathe(m.posts||m,...at2(f,.3,.15),[[.1,y+2.35],[.19,y+2.55,T],[.08,y+2.8,T],[.12,y+2.9,T]],8)
}
