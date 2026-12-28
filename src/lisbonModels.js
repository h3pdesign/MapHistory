import {area,back,box,column,cornice,dome,drum,extrude,frame,gable,hex,hip,inside,lid,middle,pediment,put,rider,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,FIGURES,GOTHIC,LATTICE,MERLONS,OPEN,PORTAL,ROSE,SHINGLES,STATUES,WINDOWS} from './cityModel.js'
import {european} from './europeanModels.js'
import {FRAMED} from './parisHouses.js'
import {arched,at2,balusters,face,flat,four,move,range,reveal,tau,turned,urn} from './stonework.js'
import {castleKit} from './castles/kit.js'
import {build as belem} from './castles/belem.js'

// The great buildings of Lisbon between 1520 and 1910, for src/lisbon3d.js. Measures are metres from the point `at` of a building,
// a along the direction `turn` (clockwise from north) and b to its right. Outlines come from the buildings and their parts in
// OpenStreetMap; those of the palace burnt in 1755 from old views only. o.year chooses the state of a building.
const LIOZ=hex('#e2d9c6'),PALE=hex('#ede6d8'),WHITE=hex('#eee8dc'),OCHRE=hex('#dfbd77'),TILE=hex('#b5795a'),LEAD=hex('#8f979b'),IRON=hex('#6d7270'),GREY=hex('#cfc7b6'),OLD=hex('#cdbd9c')
const here=(o,parts)=>{const f=parts[0]&&frame(parts[0].ring),a=(o.turn??0)*Math.PI/180;return {x:o.centre?.[0]??f.x,z:o.centre?.[1]??f.z,ux:Math.sin(a),uz:-Math.cos(a)}}
// Where a wall looks: towards growing a, growing b, or the other way. In such a frame b points out of the wall.
const fore=f=>side(back(f)),aft=f=>side(f)
const pane=(m,g,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(g,a0,b,y0),put(g,a1,b,y0),put(g,a1,b,y1),put(g,a0,b,y1),ink,kind,wide,high)
const lathe=(m,x,z,rows,n=16)=>{for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,kind,bays]=rows[i];drum(m,x,z,r0,r1,y0,y1,ink,n,kind,bays)}}
const outline=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>at2(f,a,b))
// A block with its moulding and a hipped roof.
function block(m,f,[a0,a1,b0,b1],y,eave,rise,ink=WHITE,{kind=FRAMED,bay=4,storey=5,roof=TILE,low=y,trim=LIOZ}={}){
  box(m,f,a0,a1,b0,b1,low-(low===y?skirt:0),y+eave,ink,rise?null:roof,kind,bay,storey,low)
  cornice(m,f,a0,a1,b0,b1,y+eave-.7,.45,.7,trim)
  if(!rise)return
  const c=move(f,(a0+a1)/2,(b0+b1)/2),l=(a1-a0)/2+.5,w=(b1-b0)/2+.5
  l>=w?hip(m,c,-l,l,-w,w,y+eave,rise,roof):hip(m,side(c),-w,w,-l,l,y+eave,rise,roof)
}
// Arches open to a dark walk behind: g looks out of the wall, the arches stand before the building.
function arcade(m,g,a0,a1,y,h,{pitch=4.5,open=.33,spring=.84,deep=1.1,ink=LIOZ,edge=0}={}){
  const n=Math.max(1,Math.round((a1-a0-2*edge)/pitch)),d=(a1-a0-2*edge)/n,at=flat(g,deep),holes=range(n,i=>arched(a0+edge+(i+.5)*d,d*open,y+.05,y+h*spring,d*open,8))
  face(m,at,[[a0,y],[a1,y],[a1,y+h],[a0,y+h]],holes,ink);for(const r of holes)reveal(m,at,r,0,deep-.06,ink)
  pane(m,g,a0,a1,.05,y,y+h,'shade');box(m,g,a0,a1,0,deep,y-skirt,y+.05,ink);box(m,g,a0,a1,0,deep+.3,y+h-.5,y+h,ink)
  for(const a of [a0,a1])box(m,g,a-.05,a+.05,0,deep,y,y+h,ink)
}
// The lower part of a square tower, its storey for the bells, and the end: a dome, a tent of stone, or merlons.
function belfry(m,f,a,b,s,y,tall,{ink=PALE,floors=2,bells=.26,end='dome',cap=.2,glass=LATTICE}={}){
  const t=move(f,a,b),top=y+tall*(1-(end==='merlons'?0:cap)),foot=top-tall*bells
  for(const [i,[y0,y1]] of range(floors,i=>[y+(foot-y)*i/floors,y+(foot-y)*(i+1)/floors]).entries()){box(m,t,-s,s,-s,s,i?y0:y-skirt,y1,ink);cornice(m,t,-s,s,-s,s,y1-.7,.35,.7,LIOZ);for(const g of four(t))pane(m,g,-s*.22,s*.22,s+.06,y0+(y1-y0)*.35,y0+(y1-y0)*.72,'shade')}
  box(m,t,-s*.95,s*.95,-s*.95,s*.95,foot,top,ink);cornice(m,t,-s,s,-s,s,top-.9,.5,.9,LIOZ)
  for(const g of four(t)){pane(m,g,-s*.42,s*.42,s,foot+tall*bells*.16,top-1.4,LIOZ,ARCADE,1,1);for(const e of [-1,1])box(m,g,e*s*.8-s*.15,e*s*.8+s*.15,s*.9,s*1.04,foot,top-.9,LIOZ)}
  if(end==='merlons'){for(const g of four(t))pane(m,g,-s-.3,s+.3,s+.3,top,top+1.5,ink,MERLONS,Math.round(s*1.2),1);return}
  for(const i of [-1,1])for(const j of [-1,1])urn(m,t,i*s*.86,j*s*.86,top,Math.max(1.6,s*.6),LIOZ)
  if(end==='tent'){drum(m,t.x,t.z,s*1.15,0,top,y+tall,glass===GOTHIC?ink:TILE,4+4*(cap>.3));return}
  const h=tall*cap;lathe(m,t.x,t.z,[[s*.8,top],[s*.8,top+h*.12,LIOZ],[s*.78,top+h*.3,ink],[s*.62,top+h*.5,ink],[s*.34,top+h*.64,ink],[s*.3,top+h*.78,LIOZ],[s*.12,top+h*.88,ink],[0,y+tall,'gilt']],12)
}
// A dome on a drum with windows between pilasters, and a lantern. from: the foot of the drum, h: the top.
function cupola(m,x,z,r,y0,h,{ink=LIOZ,shell=GREY,drumPart=.34,n=24}={}){
  const d=(h-y0)*drumPart,rise=(h-y0)*.36,lamp=h-y0-d-rise
  drum(m,x,z,r,r,y0,y0+d,ink,n,LATTICE,8);lathe(m,x,z,[[r*1.02,y0+d-.9],[r*1.1,y0+d-.2,ink],[r*1.1,y0+d,ink],[r*.98,y0+d+.1,ink]],n)
  for(let i=0;i<8;i++){const g=turned({x,z,ux:1,uz:0},(i+.5)/8*tau);box(m,g,r*.96,r*1.08,-r*.07,r*.07,y0,y0+d-.6,ink)}
  dome(m,x,z,r*.98,y0+d,rise,shell,n)
  for(let i=0;i<8;i++){const t=(i+.5)/8*tau,p=(k,s)=>{const a=k/6*1.42;return [x+r*Math.cos(a)*Math.cos(t)-s*r*.035*Math.sin(t),y0+d+rise*1.01*Math.sin(a),z+r*Math.cos(a)*Math.sin(t)+s*r*.035*Math.cos(t)]};for(let k=0;k<6;k++)m.quad(p(k,1),p(k,-1),p(k+1,-1),p(k+1,1),ink)}
  const q=y0+d+rise*.97;lathe(m,x,z,[[r*.26,q],[r*.24,q+lamp*.5,ink,ARCADE,6],[r*.3,q+lamp*.54,ink],[r*.2,q+lamp*.72,shell],[r*.06,q+lamp*.8,shell],[0,h,'gilt']],12)
}
// Two storeys of columns under a gable, before the wall of a church.
function porch(m,g,w,b,y,h,{ink=LIOZ,cols=4,rise=3}={}){
  box(m,g,-w,w,b-.4,b+1.4,y-skirt,y+.8,ink);for(let i=0;i<cols;i++)column(m,...at2(g,-w+.6+(2*w-1.2)*i/(cols-1),b+.7),Math.min(.6,h*.045),y+.8,y+h,ink,10);box(m,g,-w,w,b-.4,b+1.5,y+h,y+h+1.2,ink);pediment(m,aft(move(g,0,0)),-b-1.8,-b+.4,-w-.4,w+.4,y+h+1.2,rise,TILE,ink)
}
// The body of an outline with a tiled roof on it.
const mass=(m,parts,y,h,rise,o,ink=WHITE,more={})=>{for(const p of parts){extrude(m,p,y-skirt,y+h,ink,o.slopes?null:TILE,more.kind??FRAMED,more.bay||4,more.storey||5,y)}
  if(o.slopes)european.palace(m,[],h+rise,y,{slopes:o.slopes,roof:TILE,tint:ink,year:o.year,eave:h/(h+rise)});for(const p of parts)for(const [ring,s] of [[p.ring,1],...p.holes.map(q=>[q,-1])])crown(m,ring,s,y+h-.7,y+h)}
function crown(m,ring,s,y0,y1,ink=LIOZ){const line=area(ring)<0===s>0?ring:[...ring].reverse();line.forEach(([ax,az],i)=>{const [bx,bz]=line[(i+1)%line.length],l=Math.hypot(bx-ax,bz-az);if(l>2)box(m,{x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},-l/2-.3,l/2+.3,-.1,.5,y0,y1,ink)})}

// Pointed arches of stone, a thickness of wall on both sides: g runs along them.
function bays(m,g,a0,a1,b,y0,spring,top,n,ink,thick=1.2,w=.38){
  const d=(a1-a0)/n,holes=range(n,i=>{const c=a0+(i+.5)*d,r=d*w,k=7;return [[c-r,y0+.05],[c+r,y0+.05],...range(k+1,j=>{const t=j/k*Math.PI/3;return [c-r+2*r*Math.cos(t),spring+2*r*Math.sin(t)*.92]}),...range(k,j=>{const t=(k-1-j)/k*Math.PI/3;return [c+r-2*r*Math.cos(t),spring+2*r*Math.sin(t)*.92]})]}),shape=[[a0,y0],[a1,y0],[a1,top],[a0,top]]
  const A=flat(g,b+thick/2),e=move(g,(a0+a1)/2,b),B=flat(back(e),thick/2),turnA=r=>r.map(([a,v])=>[-(a-(a0+a1)/2),v]).reverse()
  face(m,A,shape,holes,ink);face(m,B,turnA(shape),holes.map(turnA),ink);for(const r of holes)reveal(m,A,r,0,thick,ink)
  box(m,g,a0,a1,b-thick/2,b+thick/2,top-.02,top+.3,ink)
}
// Walls with merlons between points [a, b], and square towers.
function curtain(m,f,points,o,h,{thick=1,ink=OLD}={}){
  for(let i=1;i<points.length;i++){
    const [a0,b0]=points[i-1],[a1,b1]=points[i],l=Math.hypot(a1-a0,b1-b0),c=move(f,(a0+a1)/2,(b0+b1)/2),g=turned(c,Math.atan2(b1-b0,a1-a0)),n=Math.max(1,Math.round(l/9))
    for(let k=0;k<n;k++){const u0=-l/2+l*k/n,u1=u0+l/n,q=[u0,(u0+u1)/2,u1].map(a=>o.ground(...at2(g,a,0))),low=Math.min(...q)-2.5,top=Math.max(...q)*.5+(q[0]+q[2])*.25+h;box(m,g,u0,u1,-thick,thick,low,top,ink,GREY,ASHLAR,1.5,.8);for(const s of [g,back(g)])pane(m,s,s===g?u0:-u1,s===g?u1:-u0,thick,top,top+1.4,ink,MERLONS,Math.round(l/n/1.7),1)}
  }
}
function keep(m,f,a,b,s,o,h,ink=OLD){const g=move(f,a,b),y=o.ground(g.x,g.z);box(m,g,-s,s,-s,s,y-6,y+h,ink,GREY,ASHLAR,1.5,.8,y);for(const w of four(g)){pane(m,w,-s,s,s,y+h,y+h+1.5,ink,MERLONS,Math.round(s*1.3),1);pane(m,w,-.25,.25,s+.05,y+h*.6,y+h*.76,'shade')}}

const drawn={
  // The tower of the castle museum (src/castles/belem.js), without the river and the park.
  belem:(m,parts,h,y,o)=>{
    const kit=castleKit(19,{forest:true}),[x0,z0]=o.centre,inks=new Map();belem(kit,()=>0,true)
    for(const s of kit.sheets.values()){if(s.part!=='solid')continue
      for(let i=0;i<s.n;i+=3){
        const p=j=>[s.at[(i+j)*3]+x0,s.at[(i+j)*3+1]+y,s.at[(i+j)*3+2]+z0],c=s.colour,k=i*4,key=c[k]<<16|c[k+1]<<8|c[k+2],stone=c[k+3]===1,uv=j=>stone?[s.uv[(i+j)*2]/1.3,s.uv[(i+j)*2+1]/.65]:[0,0]
        if(!inks.has(key))inks.set(key,{linear:[c[k],c[k+1],c[k+2]].map(v=>Math.round(v*v/255))})
        m.tri(p(0),p(1),p(2),inks.get(key),stone?ASHLAR+.05:0,uv(0),uv(1),uv(2))
      }
    }
  },
  // Santa Maria de Belém: a hall church with a portal of lace on its south side, the cloister of two storeys, and the long dormitory,
  // which got its small towers and its upper windows in 1867 to 1878. Its new middle tower fell in 1878.
  jeronimos:(m,parts,h,y,o)=>{
    const f=here(o,parts),ink=PALE,late=o.year>=1878,c=3.6,south=move(f,0,17),done=o.year>=1540
    const spikes=(g,a0,a1,b,q,gap=4,tall=2.6)=>{const n=Math.round((a1-a0)/gap);for(let i=0;i<=n;i++){const p=at2(g,a0+(a1-a0)*i/n,b);drum(m,...p,.42,.34,q,q+tall*.45,ink,4);drum(m,...p,.5,0,q+tall*.45,q+tall,ink,4)}}
    const lace=(g,a0,a1,b,q)=>{pane(m,g,a0,a1,b,q,q+1.4,ink,OPEN,Math.round((a1-a0)/.9),1);box(m,g,a0,a1,b-.5,b+.15,q-.7,q,LIOZ);spikes(g,a0,a1,b-.2,q+.2)}
    // Nave, arms of the cross, and the chancel of 1572.
    box(m,f,-30,34,-10,17,y-skirt,y+22,ink,null,ASHLAR,1.6,.8,y);hip(m,move(f,2,3.5),-32,32,-13.5,13.5,y+22,4.5,TILE)
    box(m,f,10,34,-13.5,21,y-skirt,y+21,ink,LEAD,ASHLAR,1.6,.8,y);box(m,f,15,29,21,31,y-skirt,y+14,ink,LEAD,ASHLAR,1.6,.8,y)
    box(m,f,34,54,-5.5,11.5,y-skirt,y+17,LIOZ,null,ASHLAR,1.6,.8,y);gable(m,f,34,54.3,-6,12,y+17,4,TILE,LIOZ);cornice(m,f,34,54,-5.5,11.5,y+16.3,.4,.7,LIOZ)
    lace(f,-30,10,17.1,y+22);lace(back(f),-34,30,10,y+22);lace(f,10,34,21.1,y+21)
    // Tall windows between bands of tracery and piers.
    for(const a of [-25,-17.4,1.6]){pane(m,f,a-2.5,a+2.5,17.14,y+6.4,y+18.4,LIOZ,ARCADE);pane(m,f,a-1.5,a+1.5,17.22,y+7.6,y+17,hex('#8b9594'),GOTHIC,2,1);box(m,f,a-2.8,a+2.8,17,17.5,y+5.8,y+6.4,LIOZ)}
    for(const a of [-29.4,-21.2,-13.7,-2.2,5.6]){box(m,f,a-.7,a+.7,17,18.4,y-skirt,y+19,ink);drum(m,...at2(f,a,17.7),.9,0,y+19,y+25,ink,4)}
    for(const q of [5.2,19.6])box(m,f,-30,10,17,17.3,y+q,y+q+.5,LIOZ)
    // The south portal, 32 metres high in its time the largest: two doors, rows of figures under canopies, Our Lady and an archangel on top.
    {const g=move(f,-8,17.2);box(m,g,-6,6,-1,1.1,y-skirt,y+17,LIOZ);for(const [a,q] of [[-6,24],[-3.4,27],[3.4,27],[6,24]]){box(m,g,a-.55,a+.55,.2,1.9,y-2,y+q-6,LIOZ);drum(m,...at2(g,a,1.05),.75,.5,y+q-6,y+q-3,LIOZ,6);drum(m,...at2(g,a,1.05),.6,0,y+q-3,y+q,LIOZ,6);for(const v of [3,7.2,11.4,15.6])statue(m.posts||m,...at2(g,a,2.2),y+v,2.3,PALE,{fine:false})}
      const at=flat(g,1.14),big=arched(0,3,y,y+10.5,3,12);for(let i=1;i<big.length-1;i++)m.tri(at(...big[0],0),at(...big[i],0),at(...big[i+1],0),GREY)
      for(const s of [-1,1]){const r=arched(s*1.35,1.1,y+.3,y+5.6,1.1,8),d=flat(g,1.2);for(let i=1;i<r.length-1;i++)m.tri(d(...r[0],0),d(...r[i],0),d(...r[i+1],0),'shade')}
      statue(m,...at2(g,0,1.7),y+1,2.6,LIOZ,{fine:false});pane(m,g,-2.4,2.4,1.22,y+6.6,y+9,LIOZ,STATUES,5);pane(m,g,-2.6,2.6,1.2,y+11,y+16.6,LIOZ,STATUES,5);pane(m,g,-1.6,1.6,1.3,y+12,y+20,hex('#8b9594'),GOTHIC,2,1)
      m.tri(put(g,-6,1,y+17),put(g,6,1,y+17),put(g,0,.8,y+25),LIOZ,FIGURES,[-3,0],[3,0],[0,1]);m.tri(put(g,6,-.2,y+17),put(g,-6,-.2,y+17),put(g,0,.8,y+25),LIOZ);statue(m,...at2(g,0,1.7),y+17,3.4,LIOZ,{turn:Math.atan2(g.ux,g.uz)+Math.PI/2});statue(m,...at2(g,0,.8),y+25,3,LIOZ,{fine:false})}
    // West block with the bell tower at the corner towards the river.
    box(m,f,-41,-30,-10.6,19,y-skirt,y+22,ink,LEAD,ASHLAR,1.6,.8,y);lace(f,-41,-30,19.1,y+22);{const g=aft(move(f,-41,0));pane(m,g,-1,8,.1,y,y+9,LIOZ,ARCADE);lace(g,-18,10,.1,y+22)}
    if(done){const t=move(f,-35.5,13),s=5.2;box(m,t,-s,s,-s,s,y,y+27,ink,null,ASHLAR,1.6,.8,y);box(m,t,-s*.86,s*.86,-s*.86,s*.86,y+27,y+36,ink,LEAD);for(const g of four(t)){for(const e of [-1,1])pane(m,g,e*2-1.2,e*2+1.2,s*.86+.06,y+28.6,y+34.4,'shade',ARCADE);lace(g,-s,s,s,y+27);box(m,g,-s*.9,s*.9,s*.8,s*.95,y+35.4,y+36.1,LIOZ)}
      if(late)lathe(m,t.x,t.z,[[4.3,y+36],[4.2,y+39,LIOZ,ARCADE,12],[4.8,y+39.5,LIOZ],[4.4,y+42,ink],[3.2,y+44.8,ink],[1.4,y+46.6,ink],[.8,y+47.2,LIOZ],[.7,y+48.6,LIOZ],[0,y+50,LIOZ]],16);else drum(m,t.x,t.z,6,0,y+36,y+45,TILE,4)}
    // Cloister: 55 metres square, its court with cut corners.
    const oct=k=>[[-33+k,-53],[-27,-59+k],[2,-60+k],[7.6-k,-54],[8.2-k,-26],[2.6,-19.4-k],[-26.6,-18.8-k],[-32.4+k,-24.4]].map(([a,b])=>at2(f,a,b)),shell=outline(f,-52,32,-67,-10)
    extrude(m,{ring:shell,holes:[oct(0)]},y-skirt,y+13.4,ink,GREY,ARCADE,5.2,6.7,y);extrude(m,{ring:shell,holes:[outline(f,-46,26,-65,-13)]},y+13.4,y+14.6,LIOZ,null,OPEN,.9,1.2);for(const [p,i] of oct(-.4).map((p,i)=>[p,i])){drum(m,...p,.7,.6,y,y+15,LIOZ,6);drum(m,...p,.8,0,y+15,y+18,LIOZ,6)}
    lid(m,{ring:oct(0)},y+.3,'earth');lid(m,{ring:oct(-10)},y+.32,'paving')
    // Dormitory: open arches below, later walled up and glazed; 190 metres.
    const L=move(f,0,0),long=[-240,-41]
    box(m,L,...long,-2,9,y+6.5,y+15,ink,null,late?GOTHIC:WINDOWS,late?5.4:7,8.5,y+6.5);arcade(m,move(L,0,9),...long,y,6.6,{pitch:7,open:.36,spring:.86,ink,deep:1});box(m,L,...long,-2,8,y-skirt,y+6.6,ink);gable(m,L,...long,-2.4,9.4,y+15,4.4,TILE,ink);cornice(m,L,...long,-2,9,y+14.4,.4,.6,LIOZ)
    if(late){spikes(L,-238,-43,9.2,y+15,5.4,2.4);block(m,L,[-156,-135,-20,13],y,19,5,ink,{kind:GOTHIC,bay:5,storey:9});for(const a of [-156,-135]){const p=at2(L,a,13);lathe(m,...p,[[2,y-skirt],[2,y+21,ink],[2.4,y+21.6,LIOZ],[0,y+28,LIOZ]],8)}for(const b of [-5,11])for(const a of [-239,-54])lathe(m,...at2(L,a,b),[[2.4,y-skirt],[2.4,y+18,ink],[2.9,y+18.6,LIOZ],[2.6,y+21,ink],[1.6,y+23,ink],[0,y+26,LIOZ]],8)}
    if(o.year>=1865){block(m,f,[-222,-210,-96,-3],y,10,3,WHITE);block(m,f,[-222,-68,-97,-85],y,10,3,WHITE)}
  },
  // The cathedral: a Romanesque front between two towers, the choir with chapels all round of the 14th century.
  se:(m,parts,h,y,o)=>{
    const f=here(o,parts),old=o.year<=1755,ink=OLD,G=aft(move(f,-39.4,0)),mid=3.5
    box(m,f,-31,0,-16,9,y-skirt,y+13,ink,null,ASHLAR,1.5,.75,y);for(const [b0,b1] of [[-16.3,-9.6],[2.2,9.3]])gable(m,f,-31,0,b0,b1,y+13,2.6,TILE,ink)
    box(m,f,-39,0,-10,2.4,y,y+20,ink,null,ASHLAR,1.5,.75,y);gable(m,f,-39,0,-10.4,2.8,y+20,3.4,TILE,ink)
    box(m,f,-1,10,-24,17,y-skirt,y+19,ink,null,ASHLAR,1.5,.75,y);gable(m,side(move(f,4.5,-3.6)),-20.4,20.6,-5.9,5.9,y+19,3.4,TILE,ink)
    block(m,f,[-22,-1,9,18],y,10,2,WHITE);block(m,f,[-32,-1,-23,-16],y,9,2,WHITE)
    for(const b of [-13.2,5.2]){belfry(m,f,-35.8,b,4.9,y,29,{ink,floors:2,bells:.3,end:'merlons'});if(old)drum(m,...at2(f,-35.8,b),5.6,0,y+29,y+40,LEAD,8)}
    // The front: a deep porch with a round arch, the rose above it, and merlons.
    box(m,G,-10,2.4,-3,.9,y-skirt,y+22,ink);pane(m,G,-7.2,0,.96,y,y+9.4,'shade',ARCADE);pane(m,G,-6.6,-.6,1,y+11.4,y+17.4,LIOZ,ROSE);pane(m,G,-10,2.4,.95,y+22,y+23.4,ink,MERLONS,8)
    if(old){const t=move(f,4.5,-3.8);box(m,t,-5,5,-5,5,y+18,y+34,ink,null,LATTICE,5,8);cornice(m,t,-5,5,-5,5,y+33.4,.4,.7,LIOZ);drum(m,t.x,t.z,7,0,y+34,y+44,LEAD,4)}
    // Choir and the walk around it.
    const E=move(f,21,-3.8),arcs=(r,n=14)=>range(n+1,i=>at2(E,r*Math.sin(i/n*Math.PI),-r*Math.cos(i/n*Math.PI)));const ring=(r)=>[at2(f,9,-3.8+r),at2(f,9,-3.8-r),...arcs(r)]
    extrude(m,{ring:ring(18.4),holes:[]},y-skirt,y+9.4,ink,null,GOTHIC,7,8,y);lid(m,{ring:ring(18.4)},y+9.4,TILE);extrude(m,{ring:ring(7.6),holes:[]},y+9,y+19,ink,TILE,LATTICE,4,9)
    for(let i=0;i<9;i++){const g=turned(E,-Math.PI/2+(i+.5)/9*Math.PI);box(m,g,18,20,-.7,.7,y-skirt,y+8,ink);box(m,g,7.4,8.8,-.5,.5,y+9,y+16,ink)}
    block(m,turned(move(f,45,-19),.24),[-22,22,-5,5],y,7,2,WHITE);block(m,turned(move(f,42,22),.42),[-24,22,-4,4],y,7,2,WHITE)
  },
  // São Vicente: Terzi's church of 1582 to 1629, white and plain, with a front of two towers; the dome fell in 1755.
  vicente:(m,parts,h,y,o)=>{
    const f=here(o,parts),old=o.year<=1755,ink=PALE,c=-15.4,G=aft(move(f,-56,c))
    extrude(m,{ring:outline(f,-49,28,.5,41),holes:[outline(f,-36,-16,4.5,24),outline(f,3.5,23,4.5,24)]},y-skirt,y+14,WHITE,TILE,FRAMED,4,5,y)
    for(const r of [[-56,28,28,41],[28,43,0,28],[43,56,-30,41]])block(m,f,r,y,15,3,WHITE)
    box(m,f,-49,28,-30,-.4,y-skirt,y+12,ink,TILE,LATTICE,7,11,y);box(m,f,-49,28,-24.2,-6.6,y+11,y+21,ink,null,LATTICE,7,9);gable(m,f,-49,28.4,-24.7,-6.1,y+21,4,TILE,ink)
    box(m,f,-18,1,-30.2,-.3,y,y+21,ink,null,LATTICE,9,18,y);gable(m,side(move(f,-8.5,c)),-15.1,15.1,-9.8,9.8,y+21,4,TILE,ink)
    const x=at2(f,-8.5,c);old?cupola(m,...x,8.6,y+22,y+56):lathe(m,...x,[[9,y+22],[9,y+27,ink,LATTICE,8],[9.6,y+27.6,LIOZ],[0,y+32,TILE]],8)
    box(m,f,-56,-49,-30.4,-.3,y-skirt,y+29,LIOZ,LIOZ,ASHLAR,1.8,.9,y);for(const q of [13.4,27.8])cornice(m,f,-56,-49,-30.4,-.3,y+q,.5,1,LIOZ)
    for(const b of [-26.6,-4.1])belfry(m,f,-52.2,b,3.8,y,44,{ink:LIOZ,floors:3,bells:.24,cap:.18})
    for(const a of [-3.6,0,3.6]){pane(m,G,a-1.3,a+1.3,.08,y+.6,y+6.6,'shade',ARCADE);pane(m,G,a-1.2,a+1.2,.08,y+16.4,y+23,'shade',ARCADE);statue(m,...at2(G,a,.5),y+9,3,PALE,{fine:false})}for(const a of [-7,-5.4,-1.8,1.8,5.4,7])box(m,G,a-.4,a+.4,0,.5,y,y+28,LIOZ)
    for(let i=0;i<6;i++)box(m,G,-9-i*.6,9+i*.6,0,1.6+i*.9,y-3,y+.7-i*.24,GREY);balusters(m,G,-9,9,.3,y+29.2,1.3,LIOZ)
  },
  // Santa Engrácia was begun in 1682 and stood without a roof until its dome of 1966.
  engracia:(m,parts,h,y,o)=>{
    const f=here(o,parts),p=parts[0].ring,[cx,cz]=middle(p),part=Math.min(1,.35+(o.year-1682)/40),top=y+h*part
    const thin=p.map(([x,z])=>{const l=Math.hypot(x-cx,z-cz);return [x+(cx-x)/l*3.4,z+(cz-z)/l*3.4]})
    extrude(m,{ring:p,holes:[thin]},y-skirt,top,LIOZ,GREY,LATTICE,6,h*.45,y);lid(m,{ring:thin},y+.6,'paving');crown(m,p,1,y+h*.44,y+h*.48);if(part>=1){crown(m,p,1,top-1.6,top)}
    const G=aft(move(f,-27.5,0));for(const a of [-4.6,0,4.6]){pane(m,G,a-1.3,a+1.3,.5,y+.6,y+7.6,'shade',ARCADE)}for(let i=0;i<8;i++)box(m,G,-11-i*.4,11+i*.4,0,2+i*.8,y-3,y+.6-i*.22,GREY)
  },
  // The basilica that Queen Maria I had built from 1779 to 1790: two towers, a front with columns, and a dome of stone.
  estrela:(m,parts,h,y,o)=>{
    const f=here(o,parts),ink=LIOZ,G=fore(move(f,33.4,0))
    box(m,f,-32,30,-10.4,10.4,y-skirt,y+13,ink,TILE,LATTICE,7,12,y);box(m,f,-32,30,-7.2,7.4,y+12,y+22,ink,null,LATTICE,7,9);gable(m,f,-32.4,30,-7.7,7.9,y+22,4,TILE,ink);box(m,f,-19.6,-5,-20.8,20.4,y-skirt,y+22,ink,null,LATTICE,7,11,y);gable(m,side(move(f,-12.3,0)),-21,20.8,-7.7,7.7,y+22,4,TILE,ink)
    const x=at2(f,-12.3,0);box(m,move(f,-12.3,0),-8.2,8.2,-8.2,8.2,y+22,y+27.5,ink,GREY);cupola(m,...x,7.6,y+27.5,y+h)
    box(m,f,22,33.4,-7.4,7.2,y-skirt,y+24,ink,GREY,ASHLAR,1.6,.8,y);for(const q of [12,23])cornice(m,f,22,33.4,-7.4,7.2,y+q,.5,1,ink)
    for(const b of [-12,11.6])belfry(m,f,26.2,b,4.1,y,46,{ink,floors:3,bells:.22,cap:.22})
    for(const v of [0,12.8]){for(const a of [-6,-2.4,2.4,6])column(m,...at2(G,a,1.1),.62,y+v+.8,y+v+10.8,ink,12);box(m,G,-7,7,0,1.9,y+v-(v?0:skirt),y+v+.8,ink);box(m,G,-7,7,0,1.9,y+v+10.8,y+v+12,ink)}
    for(const a of [-4.2,0,4.2]){pane(m,G,a-1.1,a+1.1,.08,y+.8,y+7,'shade',ARCADE);pane(m,G,a-1.1,a+1.1,.08,y+14.4,y+20,'shade',ARCADE)}
    pediment(m,aft(G),-2,1.8,-7.6,7.6,y+24.8,3.6,TILE,ink);for(const a of [-6,-2.4,2.4,6])statue(m,...at2(G,a,1.3),y+24.8,2.6,PALE,{fine:false})
    // The convent behind it.
    for(const p of parts){extrude(m,p,y-skirt,y+12,WHITE,o.slopes?null:TILE,FRAMED,4,4.2,y)}if(o.slopes)european.palace(m,[],16,y,{slopes:o.slopes,roof:TILE,year:o.year,eave:.75,tint:WHITE})
  },
  // The church of the Carmelites, whole until 1755; since then its arches stand under the sky.
  carmo:(m,parts,h,y,o)=>{
    const f=here(o,parts),whole=o.year<=1755,ink=OLD,c=.3,G=aft(move(f,-46.6,c)),wall=16
    const line=(b,a0,a1,g=f)=>{box(m,g,a0,a1,b-.7,b+.7,y-skirt,y+wall,ink,GREY,ASHLAR,1.5,.8,y);const n=Math.round((a1-a0)/9);for(let i=0;i<n;i++)for(const s of [1,-1]){const a=a0+(a1-a0)*(i+.5)/n,w=s>0?g:back(g),e=s*b+.75;pane(m,w,s*a-1.1,s*a+1.1,e,y+5,y+13.4,'shade',GOTHIC)}}
    line(-11.4,-46,2);line(13,-46,-7);for(const a of [-35.4,-26,-17,-7.6])box(m,f,a-.7,a+.7,13.4,15.4,y-skirt,y+12,ink,GREY)
    box(m,G,-11.8,12.6,-1.2,0,y-skirt,y+20,ink,GREY,ASHLAR,1.5,.8,y);m.tri(put(G,-6.5,0,y+20),put(G,6.5,0,y+20),put(G,0,0,y+26),ink);m.tri(put(G,6.5,-1.2,y+20),put(G,-6.5,-1.2,y+20),put(G,0,-1.2,y+26),ink)
    box(m,G,-4,4,0,1.2,y-skirt,y+10,LIOZ);pane(m,G,-2.8,2.8,1.25,y,y+8.8,'shade',PORTAL);pane(m,G,-2.9,2.9,.06,y+12,y+17.8,LIOZ,ROSE)
    // Nave arcades, and the arches that once bore the vault.
    for(const b of [-5.4,6])bays(m,f,-45.4,-3,b,y,y+8.5,y+(whole?24:15.4),5,ink,1.3)
    for(const a of [-37,-28.4,-20,-11.6,-3])if(!whole)bays(m,side(move(f,a,c)),-5.7,5.7,0,y,y+13,y+20.6,1,ink,1,.44)
    // Choir and its four chapels keep their vaults.
    const k=move(f,20,c),apse=[at2(f,2,c-7),...range(7,i=>{const t=-Math.PI/2+i/6*Math.PI;return at2(k,10.5*Math.cos(t),7*Math.sin(t))}),at2(f,2,c+7)].reverse();extrude(m,{ring:apse,holes:[]},y-skirt,y+22,ink,TILE,GOTHIC,5,20,y)
    for(const [b0,b1] of [[-18,-7],[7,18]])box(m,f,3,23,b0,b1,y-skirt,y+12,ink,TILE,GOTHIC,5,11,y);for(let i=0;i<6;i++){const g=turned(k,-Math.PI/2+(i+.5)/6*Math.PI);box(m,g,9.4,11.6,-.6,.6,y-skirt,y+18,ink)}
    if(whole){gable(m,f,-46,4,-6.4,6.9,y+24,5,TILE,ink);for(const [b0,b1] of [[-12,-5.4],[6,13.6]])gable(m,f,-46,2,b0,b1,y+wall,2.6,TILE,ink);belfry(m,f,-2,-9.4,3.4,y,40,{ink,cap:.3,end:'tent',glass:GOTHIC})}else lid(m,{ring:outline(f,-45,2,-11,12.5)},y+.4,'earth')
    block(m,f,[-46,-34,-60,-12.4],y,12,3,WHITE);block(m,f,[-34,10,-20,-12.4],y,11,2.4,WHITE)
  },
  // The Moorish castle on its hill: eleven towers and the wall down to the tower of São Lourenço.
  castelo:(m,parts,h,y,o)=>{
    const f=here(o,parts),t=[[-27,-61],[-9,-61],[6,-60],[24,-56],[40,-43],[38,-20],[30,7],[6,5],[-22,4],[-29,-28]]
    curtain(m,f,[...t,t[0]],o,8.5);curtain(m,f,[[-22,-40],[35,-24]],o,8.5);curtain(m,f,[[28,-58],[75,-92]],o,6);curtain(m,f,[[30,10],[50,66],[53,87]],o,6);curtain(m,f,[[-34,-64],[-37,-30],[-33,8],[-20,12]],o,3.4)
    curtain(m,f,[[53,87],[20,96],[-40,92],[-120,60],[-150,10],[-128,-52],[-70,-78],[-34,-64]],o,5.5)
    for(const [a,b] of t)keep(m,f,a,b,4.2,o,13);keep(m,f,15,-26,4.2,o,16);keep(m,f,75,-92,3.6,o,12);keep(m,f,53,87,4,o,10);for(const [a,b] of [[-40,92],[-120,60],[-150,10],[-128,-52],[-70,-78]])keep(m,f,a,b,3.4,o,8)
    // Royal palace of the Alcáçova until 1755, barracks after it.
    const p=o.ground(...at2(f,-70,20));block(m,f,[-92,-50,-34,-22],p,9,3);block(m,f,[-92,-80,-22,26],p,9,3);if(o.year<=1755)block(m,f,[-62,-50,-22,20],p,12,4,WHITE)
  },
  // The royal palace of Ajuda, begun in 1802 and never finished: only the east half of the plan was built.
  ajuda:(m,parts,h,y,o)=>{
    const f=here(o,parts),G=fore(move(f,20,-1.2)),ink=LIOZ,ready=o.year>=1826
    mass(m,parts,y,ready?20:9,4,ready?o:{},WHITE,{storey:6.6,bay:4.6});if(!ready)return
    box(m,f,2,18.2,-60,58,y-skirt,y+20.4,ink,GREY,FRAMED,4.6,6.7,y);for(const b of [-55.6,55]){const t=move(f,11.4,b);box(m,t,-9,9,-9,9,y-skirt,y+25,ink,GREY,FRAMED,4.6,8.2,y);for(const q of [8,20,24])cornice(m,t,-9,9,-9,9,y+q,.5,.9,ink);for(const g of four(t)){for(const a of [-8,-4,4,8])box(m,g,a-.6,a+.6,9,9.4,y+8.8,y+20,ink);for(const a of [-7,7])urn(m,g,a,8,y+25,2.6,ink)}}
    box(m,G,-12,12,-8,.6,y-skirt,y+22,ink,GREY,ASHLAR,1.6,.8,y);for(const v of [0,9.6]){for(const a of [-9.6,-6.2,-2.9,2.9,6.2,9.6])column(m,...at2(G,a,1.6),.65,y+v+.6,y+v+8.6,ink,12);box(m,G,-11,11,0,2.6,y+v+8.6,y+v+9.6,ink)}for(const a of [-7.8,0,7.8]){pane(m,G,a-1.5,a+1.5,.66,y+.4,y+6.6,'shade',ARCADE);pane(m,G,a-1.2,a+1.2,.66,y+11,y+16.6,'shade',ARCADE)}
    pediment(m,f,8,22.8,-12.6,10.2,y+22,4.4,TILE,ink);for(const a of [-11,11])statue(m,...at2(G,a,1.4),y+19.4,2.8,PALE,{fine:false})
  },
  // The monastery of São Bento, from 1834 the parliament. The front with the great columns was finished only later.
  bento:(m,parts,h,y,o)=>{
    const f=here(o,parts),G=move(f,-13,37.4),ink=PALE;mass(m,parts,y,17,4,o,WHITE,{storey:5.6,bay:4.4})
    box(m,G,-15,15,-4,.8,y-skirt,y+19,LIOZ,GREY,ASHLAR,1.6,.8,y);for(const a of [-12,-6,0,6,12]){pane(m,G,a-1.4,a+1.4,.86,y+.4,y+6.6,'shade',ARCADE);pane(m,G,a-1.1,a+1.1,.86,y+9.6,y+14.6,'shade')}for(const q of [7.6,18])box(m,G,-15.3,15.3,-4,1.4,y+q,y+q+1,LIOZ)
    if(o.year<1895)for(const e of [-1,1])belfry(m,G,e*12,-3,3.6,y+10,24,{ink,floors:1,bells:.42,cap:.3});pediment(m,aft(G),-1.2,3,-15,15,y+19,3.6,TILE,LIOZ)
  },
  // The court of the kings from about 1505. The tower on the river, first with merlons, got a lead dome after 1581.
  ribeira:(m,parts,h,y,o)=>{
    const f=here(o,parts),late=o.year>=1582,ink=late?PALE:WHITE,E=move(f,0,7),deep=[-7,7]
    // The wing on the square, arches below, seen from there; the tower stands at its end, before the shore.
    block(m,f,[10,132,...deep],y,late?17:13,4,ink,{storey:5.6,bay:4.6});arcade(m,E,11,132,y,5.6,{pitch:4.6,ink:LIOZ});for(let a=14;a<132;a+=9.2)box(m,E,a-.35,a+.35,0,.4,y+5.6,y+(late?16.4:12.4),LIOZ)
    const t=move(f,-1,0),s=11.5,top=late?24:19;box(m,t,-s,s,-s,s,y-skirt,y+top,late?LIOZ:OLD,GREY,late?FRAMED:ASHLAR,late?4.6:1.5,late?6:.8,y);cornice(m,t,-s,s,-s,s,y+top-1,.6,1,LIOZ)
    for(const g of four(t)){if(!late){pane(m,g,-s,s,s,y+top,y+top+1.8,OLD,MERLONS,11);pane(m,g,-3,3,s+.06,y+9,y+15,LIOZ,STATUES,3);for(const e of [-1,1])drum(m,...at2(g,e*6.4,s),1.6,1.6,y+10.6,y+13.6,LIOZ,10);continue}for(const e of [-1,1])for(const k of [.93,.32])box(m,g,e*s*k-.6,e*s*k+.6,s,s+.5,y,y+top-1,LIOZ);balusters(m,g,-s,s,s,y+top,1.3,LIOZ)}
    if(late){const x=[t.x,t.z];lathe(m,...x,[[9.4,y+top],[9.4,y+top+3.4,LIOZ,LATTICE,12],[10.2,y+top+4,LIOZ],[9.4,y+top+4.4,LEAD],[8.6,y+top+8,LEAD],[6.4,y+top+11.4,LEAD],[3.2,y+top+13.4,LEAD],[1.9,y+top+13.8,LEAD],[1.7,y+top+16.6,LIOZ,ARCADE,6],[2.1,y+top+17,LEAD],[0,y+top+20,LEAD]],16);for(const i of [-1,1])for(const j of [-1,1]){const q=at2(t,i*(s-1.6),j*(s-1.6));lathe(m,...q,[[1.5,y+top],[1.5,y+top+3,LIOZ,ARCADE,6],[0,y+top+7,LEAD]],8)}}
    // The older rooms of the king, across the end of the court, and the wings behind.
    block(m,f,[118,132,-70,-7],y,16,4,ink);block(m,f,[62,74,-70,-7],y,13,3.6,ink);block(m,f,[74,118,-70,-58],y,12,3.6,ink);block(m,f,[20,62,-34,-22],y,10,3,WHITE);block(m,f,[94,106,-9,9],y,22,6,LIOZ)
    if(o.year>=1740){belfry(m,f,140,-8,4,y,42,{ink:LIOZ,floors:3,bells:.24,cap:.24});block(m,f,[106,150,-52,-34],y,20,5,LIOZ,{kind:LATTICE,bay:6,storey:18})}
  },
  // Praça do Comércio: 86 arches of the ground storey, two storeys above, and a square tower at each end on the river.
  praca:(m,parts,h,y,o)=>{
    const f=here(o,parts),part=o.part,ink=OCHRE
    const front=(g,a0,a1,q=2)=>{arcade(m,g,a0,a1,y,6.6,{pitch:4.55,open:.32,edge:1});for(let k=0,n=Math.round((a1-a0-2)/4.55);k<=n;k++){const a=a0+1+(a1-a0-2)*k/n;if(k%q===0)box(m,g,a-.4,a+.4,0,.35,y+6.6,y+15.6,LIOZ)}box(m,g,a0,a1,0,.7,y+15.6,y+16.8,LIOZ);balusters(m,g,a0,a1,.5,y+16.8,1.2,LIOZ)}
    if(part==='north'){mass(m,parts,y,16.4,4,o,ink,{storey:5.4,bay:4.55});box(m,f,101.6,118,78.6,102,y-skirt,y+16.4,ink,TILE,FRAMED,4.55,5.4,y);const N=aft(move(f,101.6,0));for(const [b0,b1] of [[-103,-80],[-66.5,-11.4],[9,64],[78.6,102]])front(N,b0,b1);return}
    mass(m,parts,y,16.4,4,o,ink,{storey:5.4,bay:4.55})
    const s=part==='west'?-1:1,W=s<0?move(f,0,-96):back(move(f,0,96.6)),at=a=>s<0?a:-a,a0=Math.min(at(-44.8),at(88)),a1=Math.max(at(-44.8),at(88));front(W,a0,a1)
    const t=move(f,s<0?-56.5:-53.6,s<0?-99.6:102),r=11.7;box(m,t,-r,r,-r,r,y-skirt,y+22,ink,GREY,FRAMED,4.6,7.2,y);for(const g of four(t)){arcade(m,move(g,0,r-.9),-r,r,y,7.4,{pitch:4.6,open:.32,edge:1.4});for(const k of [.93,.31])for(const e of [-1,1])box(m,g,e*r*k-.5,e*r*k+.5,r,r+.45,y+7.4,y+21,LIOZ);balusters(m,g,-r,r,r+.3,y+22.4,1.3,LIOZ);for(const e of [-1,0,1])urn(m,g,e*(r-.6),r-.3,y+23.7,2.4,LIOZ)}
    cornice(m,t,-r,r,-r,r,y+21,.7,1.4,LIOZ);cornice(m,t,-r,r,-r,r,y+13.6,.3,.6,LIOZ);block(m,t,[-r+2,r-2,-r+2,r-2],y+21,2.4,4,LIOZ,{low:y+21})
  },
  // The arch of 1873: six tall columns, four men of the history of Portugal, two rivers, and Glory on top.
  arch:(m,parts,h,y,o)=>{
    const f=here(o,parts),ink=LIOZ,G=aft(move(f,-7,0)),B=fore(move(f,6,0)),ready=o.year>=1873,q=ready?22:12
    for(const g of [G,B]){const at=flat(g,0),r=arched(0,4.1,y+.05,y+Math.min(q-.4,14.6),4.1,14);if(ready){face(m,at,[[-10,y],[10,y],[10,y+q],[-10,y+q]],[r],ink);reveal(m,at,r,0,6.5,ink)}for(const e of [-1,1]){box(m,g,Math.min(e*4.3,e*10),Math.max(e*4.3,e*10),0,2,y-skirt,y+3,ink);for(const a of [5.4,8.9])column(m,...at2(g,e*a,1.1),.85,y+3,y+(ready?16.4:12),ink,14)}
      if(ready){box(m,g,-10.2,10.2,0,2.2,y+16.4,y+18.6,ink);cornice(m,g,-10.2,10.2,-1,2.2,y+18.2,.4,.8,ink);for(const a of [-8.9,-5.4,5.4,8.9])statue(m,...at2(g,a,1.2),y+19,3.6,PALE)}}
    for(const e of [-1,1])box(m,f,-7,6,Math.min(e*4.1,e*10),Math.max(e*4.1,e*10),y-skirt,y+(ready?15:4),ink,ink,ASHLAR,1.6,.8,y);if(!ready)return
    box(m,f,-7,6,-10,10,y+15,y+q,ink,ink);cornice(m,f,-7,6,-10,10,y+q-.6,.6,1,ink);box(m,f,-4.4,3.4,-6,6,y+q,y+q+2.6,ink);pane(m,G,-3.4,3.4,.1,y+18.9,y+21.2,'relief',STATUES,4);for(const e of [-1,1])box(m,f,-3,2,Math.min(e*6,e*8.6),Math.max(e*6,e*8.6),y+q,y+q+1.4,ink)
    statue(m,...at2(f,-.5,0),y+q+2.6,h-q-2.6,PALE,{turn:Math.atan2(G.ux,G.uz)+Math.PI/2});for(const e of [-1,1]){statue(m,...at2(f,-.8,e*2.9),y+q+2.6,(h-q-2.6)*.68,PALE);statue(m,...at2(f,-1,e*7.3),y+q+1.4,3,PALE)}
  },
  // Machado de Castro's statue of 1775: the king rides over snakes, Triumph and Fame at the sides of a tall base.
  king:(m,parts,h,y,o)=>{const f=back(here(o,parts)),[x,z]=[f.x,f.z];for(let i=0;i<4;i++)drum(m,x,z,8.4-i*.9,8.4-i*.9,y-2,y+.4+i*.3,GREY,24),lid(m,{ring:range(24,k=>[x+(8.4-i*.9)*Math.cos(k/24*tau),z+(8.4-i*.9)*Math.sin(k/24*tau)])},y+.4+i*.3,GREY);rider(m,aft(f),y+1.3,h-1.3);const g=side(f);for(const s of [g,back(g)]){const [u,,w]=put(f,.4,s===g?3.4:-3.4,0);box(m,{...f,x:u,z:w},-2.2,2.2,-1.2,1.2,y+1,y+2.8,LIOZ);statue(m,u,w,y+2.8,3.6,PALE)}},
  // A tall column or an obelisk with a figure.
  pillar:(m,parts,h,y,o)=>{const f=here(o,parts),[x,z]=[f.x,f.z],k=h/27;for(let i=0;i<4;i++)box(m,f,-(4-i*.6)*k,(4-i*.6)*k,-(4-i*.6)*k,(4-i*.6)*k,y-2,y+(.5+i*.5)*k,GREY)
    box(m,f,-1.9*k,1.9*k,-1.9*k,1.9*k,y+2*k,y+6*k,LIOZ);cornice(m,f,-1.9*k,1.9*k,-1.9*k,1.9*k,y+5.6*k,.35,.6,LIOZ)
    if(o.obelisk){for(const g of [f,back(f)])statue(m,...at2(g,0,2.6*k),y+2.2*k,3.2*k,'bronze');for(const g of four(f))m.quad(put(g,-1.3*k,1.3*k,y+6.2*k),put(g,1.3*k,1.3*k,y+6.2*k),put(g,.8*k,.8*k,y+h-1.8*k),put(g,-.8*k,.8*k,y+h-1.8*k),LIOZ,ASHLAR,2,16);drum(m,x,z,1.13*k,0,y+h-1.8*k,y+h,LIOZ,4);return}
    for(const i of [-1,1])for(const j of [-1,1])statue(m,...at2(f,i*2.3*k,j*2.3*k),y+2*k,2.6*k,PALE,{fine:false});column(m,x,z,1.05*k,y+6.2*k,y+h-4.4*k,LIOZ,16);box(m,f,-1*k,1*k,-1*k,1*k,y+h-4.4*k,y+h-3.6*k,LIOZ);statue(m,x,z,y+h-3.6*k,3.6*k,'bronze')},
  // The theatre on the Rossio, 1842 to 1846, with six columns from a church that fell in 1755.
  theatre:(m,parts,h,y,o)=>{const f=here(o,parts),G=fore(move(f,14.7,0));block(m,f,[-14.7,14.7,-30.6,30.6],y,14.6,5,PALE,{bay:4.6,storey:7});block(m,f,[-12,6,-12,12],y+14,6,4,PALE,{low:y+14});for(const e of [-1,1])box(m,G,e*24-6,e*24+6,-2,.9,y-skirt,y+15,LIOZ,GREY,FRAMED,4,7.2,y);porch(m,G,11,.2,y,12.4,{cols:6,rise:4.4});for(const [a,q] of [[-11,17.6],[0,21.8],[11,17.6]])statue(m,...at2(G,a,1),y+(a?q-3.4:q-3.6),3,LIOZ,{fine:false})},
  // The station of 1890: two doors like horseshoes in a front in the manner of King Manuel's time, and the hall of iron behind.
  station:(m,parts,h,y,o)=>{const f=here(o,parts),G=fore(f);box(m,f,-16,0,-22.8,22.8,y-skirt,y+19,PALE,GREY,ASHLAR,1.6,.8,y)
    for(const e of [-1,1]){const at=flat(G,.12),r=range(19,i=>{const t=-.5+i/18*(Math.PI+1);return [e*4.6+3.1*Math.cos(t),y+4.4+3.1*Math.sin(t)]});for(let i=1;i<r.length-1;i++)m.tri(at(...r[0],0),at(...r[i],0),at(...r[i+1],0),'shade');pane(m,G,e*4.6-1.9,e*4.6+1.9,.13,y+.2,y+3.4,'shade');for(let i=1;i<r.length;i++){const p=r[i-1],q=r[i],k=([a,v])=>[e*4.6+(a-e*4.6)*1.2,y+4.4+(v-y-4.4)*1.2];m.quad(at(...p,-.3),at(...q,-.3),at(...k(q),-.3),at(...k(p),-.3),LIOZ);m.quad(at(...q,-.3),at(...p,-.3),at(...k(p),-.3),at(...k(q),-.3),LIOZ)}for(const a of [12.4,18.6])pane(m,G,e*a-2,e*a+2,.1,y+.3,y+6.4,'shade',ARCADE)}
    for(const v of [9.6,14])pane(m,G,-22.4,22.4,.1,y+v,y+v+3.6,LIOZ,GOTHIC,11);for(const v of [8.4,13.4,18.4])box(m,G,-23,23,0,.5,y+v,y+v+.6,LIOZ);pane(m,G,-22.8,22.8,.2,y+19,y+20.6,LIOZ,OPEN,40);for(let i=0;i<=8;i++)drum(m,...at2(G,-22+i*5.5,0),.7,0,y+19,y+23.6,LIOZ,6)
    {const t=move(f,-1.4,0);box(m,t,-1.5,1.7,-2,2,y+19,y+24,LIOZ);pane(m,fore(t),-1.3,1.3,1.8,y+20.4,y+23,PALE,ROSE);drum(m,t.x,t.z,2.3,0,y+24,y+29,LEAD,8)}
    // The hall lies askew behind the front.
    const L=turned(move(f,-73,-8),(129.5-56)*Math.PI/180),n=10,p=k=>{const t=k/n*Math.PI;return [-20*Math.cos(t),y+10+11*Math.sin(t)]}
    for(let k=0;k<n;k++){const [b0,q0]=p(k),[b1,q1]=p(k+1);m.quad(put(L,-60,b0,q0),put(L,-60,b1,q1),put(L,60,b1,q1),put(L,60,b0,q0),k>2&&k<7?'glass':'lead',CASEMENT,20,1);for(const s of [1,-1]){const e=[put(L,s*60,b0,y+10),put(L,s*60,b1,y+10),put(L,s*60,b1,q1),put(L,s*60,b0,q0)];m.quad(...(s<0?e:e.reverse()),'glass')}}box(m,L,-60,60,-20,20,y-skirt,y+10,PALE,null,ARCADE,6,9,y)},
  // Raoul Mesnier's lift of 1902: a tower of iron with pointed arches, and the bridge to the Carmo hill.
  lift:(m,parts,h,y,o)=>{const f=here(o,parts),s=3.6;for(let i=0;i<4;i++){const q=y+i*8;box(m,f,-s,s,-s,s,q,q+7.4,IRON,null,GOTHIC,2.4,7.4);box(m,f,-s-.3,s+.3,-s-.3,s+.3,q+7.4,q+8,IRON)}
    box(m,f,-s-2,s+2,-s-2,s+2,y+32,y+32.5,IRON);for(const g of four(f))pane(m,g,-s-2,s+2,s+2,y+32.5,y+33.7,IRON,OPEN,16);box(m,f,-s,s,-s,s,y+32.5,y+37,IRON,null,ARCADE,2.4,4.5);box(m,f,-s-1.2,s+1.2,-s-1.2,s+1.2,y+37,y+37.4,IRON);for(const g of four(f))pane(m,g,-s-1.2,s+1.2,s+1.2,y+37.4,y+38.6,IRON,OPEN,14);const [x,z]=[f.x,f.z];lathe(m,x,z,[[1.5,y+37.4],[1.5,y+40,IRON,ARCADE,6],[2,y+40.4,IRON],[0,y+h,IRON]],8)
    const g=back(f);box(m,g,s,s+26,-1.6,1.6,y+31.6,y+32.2,IRON);for(const e of [g,back(g)])pane(m,e,e===g?s:-s-26,e===g?s+26:-s,1.6,y+32.2,y+33.4,IRON,OPEN,36);for(const a of [s+13])box(m,g,a-.8,a+.8,-1.6,1.6,o.ground(...at2(g,a,0))-2,y+31.6,IRON,null,LATTICE,1.6,4)},
  // Halls for a market: long roofs side by side, of iron and glass.
  market:(m,parts,h,y,o)=>{const f=frame(parts[0].ring),{l,w}=f,n=o.halls||4;box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+h*.5,WHITE,null,ARCADE,5,h*.5,y);for(let i=0;i<n;i++){const b=-w/2+w*(i+.5)/n;gable(m,f,-l/2,l/2,b-w/n/2,b+w/n/2,y+h*.5,h*.3,i%2?TILE:LEAD,'glass')}if(o.corners)for(const i of [-1,1])for(const j of [-1,1]){const t=move(f,i*(l/2-5),j*(w/2-5));box(m,t,-5,5,-5,5,y,y+h*.7,WHITE,null,ARCADE,5,h*.35,y);dome(m,t.x,t.z,5.6,y+h*.7,h*.24,'glass',12);drum(m,t.x,t.z,.9,0,y+h*.92,y+h,'lead',6)}},
  // The aqueduct over the valley of Alcântara: 35 arches, the pointed ones in the middle up to 65 metres high.
  aqueduct:(m,parts,h,y,o)=>{
    const ring=parts[0].ring,far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),i0=ring.reduce((n,p,i)=>far(p,ring[0])>far(ring[n],ring[0])?i:n,0),i1=ring.reduce((n,p,i)=>far(p,ring[i0])>far(ring[n],ring[i0])?i:n,0),half=[];for(let i=i0;i!==i1;i=(i+1)%ring.length)half.push(ring[i]);half.push(ring[i1])
    const way=half,long=way.slice(1).map((p,i)=>Math.hypot(p[0]-way[i][0],p[1]-way[i][1])),all=long.reduce((a,b)=>a+b),spot=d=>{let i=0;while(i<long.length-1&&d>long[i])d-=long[i++];const t=d/long[i];return [way[i][0]+(way[i+1][0]-way[i][0])*t,way[i][1]+(way[i+1][1]-way[i][1])*t]}
    // The arches grow wider with the depth of the valley.
    const top=Math.max(o.ground(...way[0]),o.ground(...way.at(-1)))+7,stops=[0];while(stops.at(-1)<all-9){const d=stops.at(-1),[x,z]=spot(Math.min(all,d+12)),deep=top-o.ground(x,z);stops.push(d+Math.min(33,Math.max(14,deep*.55)))}stops[stops.length-1]=all
    for(let i=1;i<stops.length;i++){const [ax,az]=spot(stops[i-1]),[bx,bz]=spot(stops[i]),l=Math.hypot(bx-ax,bz-az),g={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},low=Math.min(o.ground(ax,az),o.ground(bx,bz),o.ground(g.x,g.z))-3,deep=top-low,point=deep>34,r=l*.39
      if(deep<5)continue
      if(point)bays(m,g,-l/2,l/2,0,low,top-5-r*1.6,top-1,1,OLD,4.4,.39);else{const at=flat(g,2),ring=arched(0,r,low+.05,top-3,Math.min(r,deep*.5),10),bk=flat(back(g),2),shape=[[-l/2,low],[l/2,low],[l/2,top-1],[-l/2,top-1]];face(m,at,shape,[ring],OLD);face(m,bk,shape,[ring],OLD);reveal(m,at,ring,0,4,OLD)}
      box(m,g,-l/2,l/2,-2.6,2.6,top-1.4,top-.9,LIOZ);box(m,g,-l/2,l/2,-.9,.9,top-.9,top+1.6,OLD,GREY);if(point)for(const e of [-1,1]){box(m,g,e*l/2-2.6,e*l/2+2.6,-3.4,3.4,low,low+deep*.45,OLD,GREY,ASHLAR,1.6,.8)}if(i%4===0){const [x,z]=[ax,az];box(m,{...g,x,z},-1.3,1.3,-1.3,1.3,top+1.4,top+4,LIOZ);drum(m,x,z,1.9,0,top+4,top+6,LIOZ,4)}
    }
  },
  // Churches of the city: the front with a gable, one or two towers, and a hall behind. o.front: half its width.
  igreja:(m,parts,h,y,o)=>{
    const p=parts.reduce((a,b)=>Math.abs(area(b.ring))>Math.abs(area(a.ring))?b:a),f=here(o,[p]),to=([x,z])=>[(x-f.x)*f.ux+(z-f.z)*f.uz,(z-f.z)*f.ux-(x-f.x)*f.uz],q=p.ring.map(to),a1=Math.max(...q.map(v=>v[0])),near=q.filter(v=>v[0]>a1-6),b0=Math.min(...near.map(v=>v[1])),b1=Math.max(...near.map(v=>v[1])),w=Math.min((b1-b0)/2,o.front||12),G=fore(move(f,a1,(b0+b1)/2)),ink=o.ink||WHITE
    for(const part of parts)extrude(m,part,y-skirt,y+h*.62,ink,o.slopes?null:TILE,LATTICE,6,h*.6,y);if(o.slopes)european.palace(m,[],h,y,{slopes:o.slopes,roof:TILE,year:o.year,eave:.62,tint:ink})
    const n=o.towers??2,s=w*.24,in_=n===2?w-2*s:w;box(m,G,-w,w,-3,.7,y-skirt,y+h*.8,ink,LIOZ);for(const v of [.4,.78])box(m,G,-w-.2,w+.2,-3,1.1,y+h*v,y+h*v+.8,LIOZ);for(const a of [-w+.6,-in_+.5,in_-.5,w-.6])box(m,G,a-.5,a+.5,0,1.05,y,y+h*.78,LIOZ)
    pediment(m,aft(G),-.9,3,-in_,in_,y+h*.8+.7,h*.2,TILE,LIOZ);pane(m,G,-1.6,1.6,.76,y,y+h*.26,'shade',ARCADE);for(const a of [-in_*.56,0,in_*.56])pane(m,G,a-1,a+1,.76,y+h*.47,y+h*.68,'shade',CASEMENT);for(const a of [-in_*.56,in_*.56])pane(m,G,a-.9,a+.9,.76,y+.2,y+h*.2,'shade')
    if(n)for(const e of n===2?[-1,1]:[1])belfry(m,G,e*(w-s),-s+.6,s,y,h*1.42,{ink,floors:2,bells:.24,cap:.2});if(o.cupola){const [a,r]=o.cupola;cupola(m,...at2(G,0,a),r,y+h*.7,y+(o.high||h*1.9))}
  },
  // White or coloured houses of the state and of the great families, with tiled roofs.
  casa:(m,parts,h,y,o)=>mass(m,parts,y,h*.8,h*.2,o,o.ink||WHITE,{storey:o.storey||5,bay:o.bay||4}),
  // The City Hall: columns through two storeys under a carved gable, and a dome over the stairs.
  hall:(m,parts,h,y,o)=>{const f=here(o,parts),l=o.reach||22,G=fore(move(f,l,0));mass(m,parts,y,17,4,o,PALE,{storey:5.6});box(m,G,-9,9,-3,.6,y-skirt,y+18,LIOZ,GREY,ASHLAR,1.6,.8,y);for(const a of [-7.8,-4.8,-1.7,1.7,4.8,7.8])column(m,...at2(G,a,1.5),.55,y+6.4,y+15.6,LIOZ,12);box(m,G,-9,9,.4,2.4,y,y+6.4,LIOZ);for(const a of [-5,0,5])pane(m,G,a-1.2,a+1.2,2.46,y+.2,y+5,'shade',ARCADE);box(m,G,-9,9,0,2.4,y+15.6,y+17.4,LIOZ);pediment(m,aft(G),-2.8,2.4,-9.4,9.4,y+17.4,4.6,TILE,LIOZ);cupola(m,f.x,f.z,5,y+19,y+h)}
}
// A building with several courts: areas() of src/cityModel.js gives only the first one to the outline around it.
const nest=parts=>parts.reduce((out,part)=>{
  const around=out.find(p=>inside(p.ring,...part.ring[0])&&inside(p.ring,...part.ring[part.ring.length>>1]))
  return around?[...out.slice(0,out.indexOf(around)),{...around,holes:[...around.holes,part.ring,...part.holes]},...out.slice(out.indexOf(around)+1)]:[...out,part]
},[])
export const lisbon={...european,...Object.fromEntries(Object.entries(drawn).map(([kind,draw])=>[kind,(m,parts,...rest)=>draw(m,nest(parts),...rest)]))}
