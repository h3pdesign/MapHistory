import {bridge,box,column,cornice,dome,drum,extrude,gable,hip,horse,limb,back,pediment,put,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,FRENCH,GOTHIC,LATTICE,MERLONS,SHINGLES,WINDOWS} from './cityModel.js'
import {saxon} from './saxonModels.js'
import {look,move,at,four,pane,lathe,body,pane2,chimneys,lucarnes,portico,scrolled,steep,PALE,CREAM} from './palaceParts.js'

// The great buildings of Frankfurt between 1750 and 1943, for src/frankfurt3d.js. The kinds of src/saxonModels.js serve for smaller churches and
// plain houses. `turn` is the direction in which the front looks, of a church (axis) that of its choir, clockwise from north; `at` is the middle.
// Lengths and heights of what still stands come from the survey of Hesse (LoD2), places of the rest from the plan of about 1844; the look is drawn
// freely from what old views are known to show. o.year chooses a state. MAIN is the red sandstone of the river, from which most of the old buildings were made.
const MAIN=[.64,.43,.35],DEEP=[.55,.36,.3],SMOKE=[.66,.6,.5],WHITE=[.88,.85,.78],OAK=[.34,.24,.18],IRON=[.3,.35,.36]
const axis=o=>{const a=o.turn*Math.PI/180;return {x:o.centre[0],z:o.centre[1],ux:Math.sin(a),uz:-Math.cos(a)}}
/** A frame dx metres east and dy north of the middle, its first direction azi degrees from north. */
const spot=(o,dx,dy,azi)=>{const a=azi*Math.PI/180;return {x:o.centre[0]+dx,z:o.centre[1]-dy,ux:Math.sin(a),uz:-Math.cos(a)}}
const both=draw=>{draw(-1);draw(1)}
const merlons=(m,f,a0,a1,b0,b1,y,ink,high=1.5)=>{for(const [g,s,d,e] of [[f,a1,b1,a0],[back(f),-a0,-b0,-a1],[side(f),b1,-a0,b0],[side(back(f)),-b0,a1,-b1]])for(const k of [0,.35]){const w=Math.max(2,Math.round((s-e)/2.2));k?pane(m,back(g),-s,-e,-d+k,y,y+high,ink,MERLONS,w,1):pane(m,g,e,s,d,y,y+high,ink,MERLONS,w,1)}}
/** A turret with a pointed roof, r wide, from y0 to the eaves y1 and the tip y2. */
const turret=(m,x,z,r,y0,y1,y2,ink,n=8,roof='slate',kind)=>{lathe(m,x,z,[[r,y0],[r,y1,ink,kind,n],[r*1.15,y1+.3,ink]],n);drum(m,x,z,r*1.15,0,y1+.3,y2,roof,n)}
/** Steps of a gable across the direction of the frame, in front of b=0. */
const stepped=(m,f,half,y,h,ink,{n=6,trim=ink,deep=.7}={})=>{for(let i=0;i<n;i++){const s=half*(1-i/n)+.15,q=y+h*i/n;box(m,f,-s,s,-deep,0,q,q+h/n+.6,ink,trim)}
  for(let i=0;i<3;i++){const s=half*(.62-i*.24),c=Math.max(1,3-i);for(let k=0;k<c;k++){const a=c<2?0:-s+2*s*k/(c-1);pane(m,f,a-.5,a+.5,.05,y+h*(.08+i*.24),y+h*(.08+i*.24)+1.7,ink,CASEMENT,1,1)}}}
/** The nave of a church: walls with buttresses and high windows, and a steep roof. */
function nave(m,f,a0,a1,half,y,eave,ridge,ink,{bay=5.4,low=0,out=1.1,glass=GOTHIC}={}){
  box(m,f,a0,a1,-half,half,low?y+low:y-skirt,y+eave,ink,null,glass,bay,eave-low-1,y+low+1)
  if(out){const n=Math.max(1,Math.round((a1-a0)/bay));for(let i=0;i<=n;i++)both(s=>{const a=a0+(a1-a0)*i/n;box(m,f,a-.45,a+.45,s>0?half-.2:-half-out,s>0?half+out:-half+.2,low?y+low-1:y-skirt,y+eave*.86,ink)})}
  gable(m,f,a0-.3,a1+.3,-half-.5,half+.5,y+eave,ridge-eave,'slate',ink,SHINGLES)
}
/** The end of a choir with n sides of a circle. */
function apse(m,f,a,half,y,eave,ridge,ink,glass=GOTHIC,n=8){const [x,z]=at(f,a,0);drum(m,x,z,half,half,y-skirt,y+eave,ink,n,glass,n);drum(m,x,z,half+.6,0,y+eave,y+ridge,'slate',n);for(let i=0;i<n;i++){const t=(i+.0)/n*Math.PI*2,g={x,z,ux:Math.cos(t),uz:-Math.sin(t)};box(m,g,half-.3,half+1,-.45,.45,y-skirt,y+eave*.86,ink)}}
/** A house with a battlement, turrets on its corners and a steep roof behind, as rich merchants and the city built them around 1400. */
function battled(m,f,l,w,y,eave,ridge,ink){
  box(m,f,-l,l,-w,w,y-skirt,y+eave,ink,null,LATTICE,3.4,(eave-1)/Math.round(eave/4.6),y+.4);cornice(m,f,-l,l,-w,w,y+eave-1,.7,1,DEEP);merlons(m,f,-l-.6,l+.6,-w-.6,w+.6,y+eave,ink)
  both(i=>both(j=>turret(m,...at(f,i*l,j*w),1.3,y+eave-3,y+eave+2.2,y+eave+6.5,ink)));hip(m,l>=w?f:side(f),-Math.max(l,w)+.6,Math.max(l,w)-.6,-Math.min(l,w)+.6,Math.min(l,w)-.6,y+eave+.2,ridge-eave,'slate',SHINGLES)
}
const mansard=(m,f,a0,a1,b0,b1,q,low,high,roof='slate')=>{const i=low*.4;for(const [g,s,d,e] of [[f,a1,b1,a0],[back(f),-a0,-b0,-a1],[side(f),b1,-a0,b0],[side(back(f)),-b0,a1,-b1]])m.quad(put(g,e-.5,d+.5,q),put(g,s+.5,d+.5,q),put(g,s-i,d-i,q+low),put(g,e+i,d-i,q+low),roof,SHINGLES,(s-e)/1,low);const long=a1-a0>=b1-b0;hip(m,long?f:side(f),...(long?[a0+i,a1-i,b0+i,b1-i]:[b0+i,b1-i,-a1+i,-a0-i]),q+low,high,roof,SHINGLES)}

/** The bridge of the Middle Ages with its two mills, a gilded cock on a cross in the middle and Charlemagne since 1843. */
export function oldBridge(m,way,river,ground,year){
  const top=bridge(m,way,river,ground,false,4.6,true),[a,b]=[way[0],way.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l}
  for(const [u,s] of [[l*.2,1],[l*.3,-1]]){const g=move(f,u,s*13);box(m,g,-9,9,-7,7,river-2,top+3.6,[.8,.72,.58],null,WINDOWS,3,3.3,river+1);gable(m,g,-9.4,9.4,-7.5,7.5,top+3.6,6,'slate',[.8,.72,.58],SHINGLES);const [x,z]=at(g,0,-s*9.4);for(let i=0;i<8;i++){const t=i/8*Math.PI,p=(r,e)=>put(g,-r*Math.cos(t+(e<0?Math.PI:0)),s*8,river+1+r*Math.sin(t+(e<0?Math.PI:0)));limb(m,p(4.4,1),p(4.4,-1),.16,.16,OAK,4)}}
  const [x,z]=at(f,0,5.4);limb(m,[x,top,z],[x,top+6,z],.12,.1,'dark',5);limb(m,[x-.8,top+4.6,z],[x+.8,top+4.6,z],.09,.09,'dark',4);drum(m,x,z,.42,.1,top+6,top+6.9,'gilt',6)
  if(year>=1843){const [u,w]=at(f,-6,-5.6);box(m,{...f,x:u,z:w},-1.2,1.2,-1.2,1.2,river,top+2.6,MAIN);statue(m,u,w,top+2.6,3,MAIN)}
  return top
}
/** Eight broad arches of red sandstone, 1926. */
export const newBridge=(m,way,river,ground)=>{const [a,b]=[way[0],way.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l};return arches(m,f,l/2+4,9.7,8,river,Math.max(river+8.4,(ground(...a)+ground(...b))/2+1),MAIN)}
/** Flat arches from bank to bank; iron ones show their ribs. */
function arches(m,f,long,half,n,river,y,ink,iron){
  const wide=2*long/n,t=iron?1.5:1.9
  for(let i=0;i<=n;i++){const u=-long+i*wide;box(m,f,u-t,u+t,-half-1.6,half+1.6,river-3,i&&i<n?y-1.4:y,iron?MAIN:ink,iron?MAIN:ink,ASHLAR,2,1)}
  for(let i=0;i<n;i++){const c=-long+(i+.5)*wide,r=wide/2-t,k=10,low=river+1.6,rise=y-1.3-low,p=j=>{const e=j/k*2-1;return [c+e*r,low+rise*Math.sqrt(1-e*e*.96)]}
    for(let j=0;j<k;j++){const [a0,q0]=p(j),[a1,q1]=p(j+1);for(const g of [1,-1]){const v=(a,q)=>put(f,a,g*half,q),e=iron?[v(a0,q0),v(a1,q1),v(a1,q1+.9),v(a0,q0+.9)]:[v(a0,q0),v(a1,q1),v(a1,y),v(a0,y)];m.quad(...(g>0?e:[e[1],e[0],e[3],e[2]]),iron||ink);if(iron)limb(m,v(a0,q0+.5),v(a0,y),.12,.12,iron,4)}
      m.quad(put(f,a0,-half,q0),put(f,a1,-half,q1),put(f,a1,half,q1),put(f,a0,half,q0),iron||ink)}}
  both(s=>{box(m,f,-long,long,s*half-.35,s*half+.35,y-.7,y+(iron?.1:1.2),iron||ink);if(iron)pane(m,s>0?f:back(f),-long,long,half+.36,y,y+1.2,iron,ARCADE,Math.round(long*1.4),1)})
  m.quad(put(f,-long,half,y+.3),put(f,long,half,y+.3),put(f,long,-half,y+.3),put(f,-long,-half,y+.3),'paving');return y
}
export const ironBridge=(n,half)=>(m,way,river,ground)=>{const [a,b]=[way[0],way.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l};return arches(m,f,l/2+2,half,n,river,Math.max(river+8,(ground(...a)+ground(...b))/2+1.2),PALE,IRON)}
/** The iron footbridge of 1869: two trusses that rise above the piers, stairs in towers of red sandstone at both ends. */
export function footbridge(m,way,river,ground){
  const [a,b]=[way[0],way.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l},y=Math.max(river+9.4,(ground(...a)+ground(...b))/2+4.6),t=l/2-8,pier=l*.21,n=28
  const high=u=>{const d=Math.abs(Math.abs(u)-pier);return y+1.4+7*Math.max(0,1-d/(Math.abs(u)<pier?pier:t-pier))**1.7}
  box(m,f,-t,t,-2.7,2.7,y-.5,y,IRON,'wood')
  both(s=>{for(let i=0;i<n;i++){const u=-t+2*t*i/n,v=-t+2*t*(i+1)/n,p=(w,q)=>put(f,w,s*2.8,q),r=(g,h)=>limb(m,g,h,.13,.13,IRON,4);r(p(u,high(u)),p(v,high(v)));r(p(u,y),p(u,high(u)));r(i%2?p(u,y):p(u,high(u)),i%2?p(v,high(v)):p(v,y))}
    for(const u of [-pier,pier]){box(m,f,u-1.1,u+1.1,s*3-1.3,s*3+1.3,river-3,y,MAIN,null,ASHLAR,2,1);box(m,f,u-.5,u+.5,s*2.8-.5,s*2.8+.5,y,y+9.4,IRON);drum(m,...at(f,u,s*2.8),.6,0,y+9.4,y+11.4,IRON,6)}
    box(m,f,s*(t+4)-4,s*(t+4)+4,-4,4,river-1,y,MAIN,'paving',ASHLAR,2,1);both(k=>turret(m,...at(f,s*(t+1),k*3.4),.8,y,y+4,y+6.4,MAIN));box(m,f,s*(t+1)-.7,s*(t+1)+.7,-3.4,3.4,y+4,y+5.2,MAIN)
    for(let i=0;i<8;i++)box(m,f,s*(t+4),s*(t+4)+4,-11-i,-4-i,river-1,y-(i+1)*(y-ground(...(s<0?a:b)))/9,MAIN)})
  return y
}

export const frankfurt={
  ...saxon,
  // St Bartholomew's: a high transept, a hall nave and the tower of 1415 to 1514. It ended in a low cap until the fire of 1867; Denzinger raised the
  // nave and gave the tower the dome and lantern that its architect had drawn.
  dom:(m,_,h,y,o)=>{
    const f=axis(o),late=o.year>=1870,done=o.year>=1877,ink=MAIN,eave=late?26.8:22,ridge=late?40.9:35
    nave(m,f,-29,2,7.2,y,late?eave:17,late?ridge:29,ink,{low:late?8:0,bay:6});both(s=>{const g=move(f,-14,s*10.4);box(m,g,-15,13,-3.6,3.6,y-skirt,y+(late?17:12),ink,null,GOTHIC,6,late?14:10,y+1);for(let i=0;i<4;i++)gable(m,side(move(g,-11.5+i*7,0)),-4,4,-3.5,3.5,y+(late?17:12),late?6:4,'slate',ink,SHINGLES)})
    nave(m,side(f),-33.3,33.3,8.6,y,eave,ridge,ink,{bay:6.4});both(s=>{const g=s>0?side(f):back(side(f));pane(m,side(back(move(g,33.45,0))),-2.7,2.7,0,y+7,y+eave-1,ink,GOTHIC);const p=side(back(move(g,33.5,0)));pane(m,p,-1.8,1.8,.02,y,y+5,'shade',ARCADE)})
    nave(m,f,6,28,7,y,eave,ridge,ink,{bay:5.4});apse(m,f,28,7,y,eave,ridge,ink);turret(m,f.x,f.z,1.1,y+ridge-2,y+ridge+6,y+ridge+17,'slate')
    // The low chapel for the election of the king, the cloister, and the hall at its northern door.
    box(m,move(f,22,11),-9,9,-3,3,y-skirt,y+9,ink,'lead',GOTHIC,5,8,y);box(m,move(f,-36,-26),-14,15,-9,9,y-skirt,y+8,CREAM,'slate',GOTHIC,5,7,y)
    const t=move(f,-35,0),[x,z]=[t.x,t.z],r=8.1
    for(const [q0,q1,s] of [[-skirt,16,r],[16,30,r*.97],[30,44.8,r*.93]]){box(m,t,-s,s,-s,s,y+q0,y+q1,ink,ink,null);cornice(m,t,-s,s,-s,s,y+q1-1,.5,.8,DEEP);for(const g of four(t)){both(e=>box(m,g,e*s-1.3,e*s+1.3,s-.6,s+1.6-q1*.018,y+q0,y+q1-2,ink));pane(m,g,-s*.55,s*.55,s+.05,y+Math.max(q0,0)+(q0<0?7:1.5),y+q1-2,ink,GOTHIC,2,1)}}
    pane(m,side(back(back(t))),-2.6,2.6,r+.1,y,y+6.5,'shade',ARCADE);both(i=>both(j=>turret(m,...at(t,i*r*.9,j*r*.9),1.2,y+44,y+51,y+59,ink)));merlons(m,t,-r,r,-r,r,y+44.8,ink)
    lathe(m,x,z,[[6.5,y+44.8],[6.3,y+66,ink,GOTHIC,8],[7,y+66.6,DEEP],[7,y+67.8,DEEP]],8);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;turret(m,x+6.7*Math.cos(a),z+6.7*Math.sin(a),.6,y+45,y+68,y+(done?74:70),ink,4,ink)}
    if(done){lathe(m,x,z,[[5.9,y+67],[5.7,y+70,ink],[4.7,y+74.4,ink],[3.1,y+78,ink],[1.9,y+80,ink],[1.6,y+80.4,ink],[1.6,y+86,ink,ARCADE,8],[2,y+86.6,ink]],8);drum(m,x,z,1.7,0,y+86.6,y+h-1.4,ink,8);drum(m,x,z,.4,.1,y+h-1.8,y+h,'gilt',6)}
    else lathe(m,x,z,[[6,y+67],[4.6,y+70.6,'slate'],[1.2,y+72.6,'slate'],[1.2,y+75,'slate',ARCADE,8],[0,y+77,'slate']],8)
  },
  // The oval of 1789 to 1833 with its tower to the south, in which the first German parliament met.
  paulskirche:(m,_,h,y,o)=>{
    const f=look(o),oval=(k,q)=>Array.from({length:36},(_,i)=>{const a=i/36*Math.PI*2;return put(f,20.1*k*Math.cos(a),16*k*Math.sin(a),q)}),ring=k=>({ring:oval(k,0).map(([x,,z])=>[x,z]),holes:[]}),ink=MAIN
    extrude(m,ring(1),y-skirt,y+3.4,ink,null,ASHLAR,2.4,1.1,y);extrude(m,ring(.985),y+3.4,y+20,ink,null,LATTICE,5.6,8.2,y+3.6);for(const [k,q0,q1] of [[1.01,3.2,3.8],[1.01,11.3,11.9],[1.035,19.2,20.6]])extrude(m,ring(k),y+q0,y+q1,PALE)
    const rows=[[1.03,20.6],[.9,24.2],[.7,27.4],[.42,29.6],[.14,30.6]];for(let i=1;i<rows.length;i++){const p=oval(rows[i-1][0],y+rows[i-1][1]),q=oval(rows[i][0],y+rows[i][1]);for(let k=0;k<36;k++){const j=(k+1)%36;m.quad(p[j],p[k],q[k],q[j],'slate',SHINGLES,3.4,4)}}
    lathe(m,f.x,f.z,[[2.8,y+30.4],[2.6,y+33,PALE,ARCADE,10],[2.9,y+33.4,PALE],[0,y+35.4,'slate']],12)
    for(const a of [-15.4,15.4]){const g=move(f,a,-12.2);box(m,g,-4.2,4.2,-4,4,y-skirt,y+21,ink,'lead',LATTICE,4,8.4,y+3)}
    const t=move(f,0,18.4);for(const [q0,q1,s] of [[-skirt,14,5.4],[14,30,4.9],[30,43,4.3]]){box(m,t,-s,s,-s,s,y+q0,y+q1,ink);cornice(m,t,-s,s,-s,s,y+q1-1,.6,1,PALE);for(const g of four(t))pane(m,g,-1.7,1.7,s+.06,y+Math.max(q0,0)+(q0<0?0:3),y+q1-3,q0<0?'shade':ink,q0<0?ARCADE:LATTICE)}
    lathe(m,t.x,t.z,[[3.4,y+43],[3.3,y+50,ink,ARCADE,8],[3.9,y+50.6,PALE],[3.9,y+51.4,PALE]],16);dome(m,t.x,t.z,3.4,y+51.4,3.4,'copper',16);drum(m,t.x,t.z,.3,.05,y+54.6,y+h,'gilt',6)
  },
  // The chapel of the council on the Römerberg: a gallery with a battlement, from which the councillors watched the feasts.
  nikolai:(m,_,h,y,o)=>{
    const f=axis(o),ink=[.72,.5,.42];box(m,f,-11.5,6,-8.6,8.6,y-skirt,y+11.3,ink,null,GOTHIC,5.6,9.6,y+1);cornice(m,f,-11.5,6,-8.6,8.6,y+10.6,.8,.8,DEEP);merlons(m,f,-12.1,6.6,-9.2,9.2,y+11.4,ink);both(i=>both(j=>turret(m,...at(f,-2.75+i*9,j*8.8),1,y+8,y+14.5,y+19,ink)))
    hip(m,f,-11,5.5,-8,8,y+11.5,h>24?12.9:12,'slate',SHINGLES);box(m,f,5,10,-4.4,4.4,y-skirt,y+10,ink,null,GOTHIC,4,8.6,y);apse(m,f,10,4.4,y,10,17,ink)
    const [x,z]=at(f,7.4,-6.2);lathe(m,x,z,[[3,y-skirt],[2.9,y+26,ink],[2.8,y+33,ink,GOTHIC,8],[3.2,y+33.5,DEEP]],8);if(o.year>=1843){for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;drum(m,x+2.8*Math.cos(a),z+2.8*Math.sin(a),.3,0,y+33,y+37,IRON,4)}drum(m,x,z,2.5,0,y+33.5,y+h,IRON,8)}else drum(m,x,z,3.1,0,y+33.5,y+44,'slate',8)
  },
  // St Leonard's near the river: two slender Romanesque towers beside its choir.
  leonhard:(m,_,h,y,o)=>{const f=axis(o),ink=[.86,.76,.62];box(m,f,-16,4,-10.5,10.5,y-skirt,y+13,ink,null,GOTHIC,5,11.4,y+1);gable(m,f,-16.4,4.4,-11,11,y+13,17,'slate',ink,SHINGLES);nave(m,f,3,11,4.6,y,13,21,ink,{bay:4});apse(m,f,11,4.6,y,13,21,ink);both(s=>{const [x,z]=at(f,5.4,s*7.2);lathe(m,x,z,[[2.3,y-skirt],[2.2,y+24,ink],[2.1,y+29,ink,ARCADE,8],[2.4,y+29.4,ink]],8);drum(m,x,z,2.4,0,y+29.4,y+h,'slate',8)})},
  // Town hall since 1405: old merchants' houses with stepped gables. Their fronts got the balcony, the emperors and the tracery from 1896 to 1900.
  roemer:(m,_,h,y,o)=>{
    const f=look(o),rich=o.year>=1900
    // Middle, half the width, eaves, ridge, colour: Alt-Limpurg, Zum Römer, Löwenstein, Frauenstein, Salzhaus.
    for(const [a,s,eave,ridge,ink] of [[-21.5,7,14.4,23.4,[.87,.79,.64]],[-7.4,7.1,15,26,rich?[.82,.6,.5]:[.84,.72,.56]],[6.6,6.9,14.4,23.4,[.86,.76,.62]],[17,3.5,14.6,22,[.8,.66,.48]],[24.7,4.2,14.4,23.6,[.6,.44,.32]]]){
      const g=move(f,a,0);box(m,g,-s,s,-20,23,y-skirt,y+5.2,ink,null,ARCADE,s*2/3,4.8,y);box(m,g,-s,s,-20,23,y+5.2,y+eave,ink,null,s>5?LATTICE:CASEMENT,s>5?2.8:1.8,(eave-5.2)/2,y+5.2);steep(m,side(g),-20,23,-s,s,y+eave,ridge-eave-1,ink)
      const c=move(g,0,23.4);if(a>10)scrolled(m,move(g,0,23),s,y+eave,ridge-eave+1.5,ink,a>20?OAK:DEEP);else stepped(m,c,s,y+eave-.4,ridge-eave+1.2,ink,{trim:DEEP,n:7});box(m,g,-s,s,22.9,23.35,y+5,y+5.5,DEEP);if(s>5)chimneys(m,g,[[-s+2,6],[s-2,-6]],y+eave,y+ridge+.8)
      if(a>20)for(let i=0;i<4;i++)box(m,g,-s,s,22.9,23.3,y+6.4+i*2.2,y+6.7+i*2.2,OAK)
    }
    const g=move(f,-7.4,23.4);for(let i=0;i<5;i++){const a=-5.2+i*2.6;pane(m,g,a-.95,a+.95,.1,y+7.2,y+12.4,PALE,GOTHIC)}
    if(rich){box(m,g,-6.6,6.6,0,1.5,y+5.4,y+5.8,MAIN);pane(m,g,-6.6,6.6,1.5,y+5.8,y+6.9,MAIN,ARCADE,12,1);for(const a of [-6.5,-2.2,2.2,6.5])statue(m,...at(g,a,.7),y+12.7,2.5,PALE,{fine:false});pane(m,g,-1.1,1.1,.2,y+18,y+20.2,'gilt');turret(m,...at(g,0,-1),.7,y+25,y+29,y+32,'copper')}
    // Wings round the courts behind.
    body(m,f,-28,28,-23,-15,y,[[5,ARCADE,4],[5,LATTICE,3.4],[4.4,WINDOWS,3.4]],[.84,.74,.58],{rise:7})
  },
  // The new town hall of 1900 to 1908 by von Hoven and Neher, with the towers called Langer Franz and Kleiner Cohn and a covered bridge.
  rathaus:(m,_,h,y,o)=>{
    const ink=[.72,.52,.42],s=[[5,ARCADE,4],[5,LATTICE,3.4],[4.8,LATTICE,3.4],[4.4,WINDOWS,3.4]],r={rise:7,trim:[.78,.66,.54]}
    for(const [dx,dy,l,w,azi,n] of [[2,-2,16,5.5,76,2],[17,-18,14.5,6.2,166,2],[-2,-22,13.6,5.6,166,1],[-30,-21,14,5.6,175,2],[26,6,11,5.3,66,1],[-17,-6,6,5.2,87,0],[-12,-36,16,6,75,2],[5,43,22,6.5,72,3],[-16,26,14,5.6,162,1],[26,28,14,5.6,162,1]]){
      const g=spot(o,dx,dy,azi),q=body(m,g,-l,l,-w,w,y,s,ink,r);for(let i=0;i<n;i++)for(const c of [g,back(g)]){const a=-l+l*(2*i+1)/n;box(m,c,a-3,a+3,w-3,w+.5,y,q+2.4,ink,null,LATTICE,3,4.8,y);scrolled(m,move(c,a,w+.3),3,q+2.4,5.6,ink,MAIN)}
    }
    const t=spot(o,-32,-5,85);for(const [q0,q1,k] of [[-skirt,40,4.9],[40,50,4.6]]){box(m,t,-k,k,-k,k,y+q0,y+q1,ink,null,LATTICE,3.4,5,y);cornice(m,t,-k,k,-k,k,y+q1-1,.7,1,MAIN)}both(i=>both(j=>turret(m,...at(t,i*4.5,j*4.5),1,y+46,y+53,y+58,ink)));lathe(m,t.x,t.z,[[5.4,y+50],[4,y+55,'slate'],[2.4,y+58,'slate'],[2.3,y+62,'slate',ARCADE,8],[2.7,y+62.4,'slate'],[0,y+h,'slate']],8)
    const c=spot(o,-27,-48,75);lathe(m,c.x,c.z,[[4.6,y-skirt],[4.5,y+30,ink,LATTICE,8],[5.1,y+30.8,MAIN],[5,y+34,ink,ARCADE,10],[5.4,y+34.4,MAIN],[4.6,y+37,'slate'],[1.8,y+41,'slate'],[1.6,y+44,'slate',ARCADE,8],[0,y+48,'slate']],14)
    const b=spot(o,27,20,157);box(m,b,-8,8,-2.4,2.4,y+7,y+12,ink,null,LATTICE,2.6,4.8,y+7);gable(m,b,-8,8,-2.7,2.7,y+12,2.4,'slate',ink,SHINGLES)
  },
  // The Saalhof on the river, on the place of the Staufen castle: the house of the Bernus family (1717) with two curved gables; from 1842 a front with round arches.
  saalhof:(m,_,h,y,o)=>{
    const f=look(o),ink=[.86,.72,.58],b=body(m,move(f,-3,8),-17,17,-5.5,5.5,y,[[5,LATTICE,3],[5,CASEMENT,2.4],[4.8,CASEMENT,2.4]],ink,{rise:6.4,trim:DEEP});for(const a of [-9,9])scrolled(m,move(f,a-3,13.4),6.4,b,8,ink,DEEP)
    if(o.year>=1842){const g=move(f,24,8);body(m,g,-9.6,9.6,-6,6,y,[[6,ARCADE,3.8],[6.4,ARCADE,3.8],[6,ARCADE,3.8]],[.78,.62,.5],{rise:0,roof:'lead',trim:MAIN});box(m,g,-9.6,9.6,-6,6,y+18.4,y+19.6,MAIN,'lead')}else{const g=move(f,24,8);box(m,g,-9.6,9.6,-6,6,y-skirt,y+10,MAIN,null,ASHLAR,2,1);gable(m,g,-10,10,-6.4,6.4,y+10,7,'slate',MAIN,SHINGLES)}
    body(m,move(f,-4,-12),-15,15,-5,5,y,[[5,LATTICE,3],[4.8,CASEMENT,2.4],[4.6,CASEMENT,2.4]],ink,{rise:5});body(m,move(f,24,-14),-6,6,-9,9,y,[[8,GOTHIC,5]],MAIN,{rise:5})
  },
  // The tower of the bridge toll, 1456, beside the gate to the ferry.
  rententurm:(m,_,h,y,o)=>{const f=look(o),ink=[.74,.52,.43];box(m,f,-3.7,3.7,-3.7,3.7,y-skirt,y+18.6,ink,null,CASEMENT,3.6,4.4,y);cornice(m,f,-3.7,3.7,-3.7,3.7,y+18,.8,.8,DEEP);merlons(m,f,-4.3,4.3,-4.3,4.3,y+18.8,ink);both(i=>both(j=>turret(m,...at(f,i*4,j*4),.9,y+16.5,y+21.4,y+25,ink)));hip(m,f,-3.9,3.9,-3.9,3.9,y+19,h-19,'slate',SHINGLES);box(m,f,3.6,11,-2,2,y-skirt,y+7,ink,'slate');for(const g of [f,back(f)])pane(m,g,g===f?5:-10,g===f?10:-5,2.05,y,y+5.4,'shade',ARCADE)},
  battled:(m,_,h,y,o)=>battled(m,look(o),o.l,o.w,y,o.eave,h,o.ink||[.74,.52,.43]),
  // The richest house of timber in the town, 1619: arches of stone, two storeys that jut out, and a small garden house on its roof.
  waage:(m,_,h,y,o)=>{
    const f=look(o),ink=[.86,.76,.58];box(m,f,-6.6,6.6,-6,6,y-skirt,y+5.2,MAIN,null,ARCADE,4.4,5,y);for(let k=0;k<3;k++){const e=.5+k*.45,q=y+5.2+k*3.5;box(m,f,-6.6-e,6.6+e,-6-e*.3,6+e,q,q+3.5,ink,null,CASEMENT,1.6,3.5,q);for(const [g,s,d] of [[f,6.6+e,6+e],[side(back(f)),6+e*.3,6.6+e],[side(f),6+e,6.6+e]]){for(const v of [0,.95,3.3])pane(m,g,-s,s,d+.04,q+v,q+v+.22,OAK);for(let i=0;i<=8;i++){const a=-s+.1+(2*s-.2)*i/8;pane(m,g,a-.1,a+.1,d+.05,q,q+3.5,OAK)}}}
    const q=y+15.7;steep(m,side(f),-7.6,7.4,-8,8,q,8.6,ink);scrolled(m,move(f,0,7.2),7.6,q,9.2,ink,MAIN);const t=move(f,-3,-3.4);box(m,t,-3,3,-2.6,2.6,q+3,q+9,ink,null,CASEMENT,1.6,3,q+3);hip(m,t,-3.5,3.5,-3.1,3.1,q+9,2.4,'slate',SHINGLES)
  },
  // Goethe's birthplace as his father had it rebuilt in 1756.
  goethe:(m,_,h,y,o)=>{const f=look(o),ink=[.9,.83,.62],q=y+13.6;box(m,f,-8.4,8.4,-5.4,5.4,y-skirt,y+4.4,ink,null,CASEMENT,2.4,4.2,y);for(let k=0;k<3;k++){const e=.35+k*.3;box(m,f,-8.4,8.4,-5.4,5.4+e,y+4.4+k*3.1,y+7.5+k*3.1,ink,null,CASEMENT,2.4,3.1,y+4.4+k*3.1);box(m,f,-8.5,8.5,5.4,5.5+e,y+4.3+k*3.1,y+4.6+k*3.1,MAIN)}mansard(m,f,-8.4,8.4,-5.4,6.2,q,3.6,3.2);box(m,f,-4,4,0,6.5,q,q+3.8,ink,null,CASEMENT,2.4,3.6,q);gable(m,side(f),0,7,-4.4,4.4,q+3.8,3.4,'slate',ink,SHINGLES);lucarnes(m,f,-8,8,4,5.6,q+.6)},
  // The city's main guard, 1730, one storey under a broken roof.
  guard:(m,_,h,y,o)=>{const f=look(o),ink=[.8,.6,.5];body(m,f,-10.4,10.4,-7.4,7.4,y,[[5.4,ARCADE,3]],ink,{rise:0,trim:MAIN});mansard(m,f,-10.4,10.4,-7.4,7.4,y+5.4,4,3.4);box(m,f,-3.6,3.6,6,8,y,y+7.6,ink,null,CASEMENT,2.4,4,y+4);pediment(m,side(f),3,8.4,-4,4,y+7.6,2.4,'slate',MAIN,'relief');lucarnes(m,f,-10,10,4,7,y+5.8);portico(m,f,-6,6,7.4,2.4,y,4.6,4,MAIN,{r:.3,steps:2})},
  // Palace of the princes who ran the post of the Empire, 1731 to 1739, by Robert de Cotte: a court of honour behind a gate, a dome on the garden side.
  thurn:(m,_,h,y,o)=>{
    const f=look(o),ink=[.84,.66,.55],s=[[6,FRENCH,3.2],[5.4,FRENCH,3.2]],r={rise:0,trim:MAIN},wing=(a0,a1,b0,b1)=>{const q=body(m,f,a0,a1,b0,b1,y,s,ink,r);mansard(m,f,a0,a1,b0,b1,q,4,3);return q}
    wing(-25,25,-23,-10);wing(-25,-14,-10,13);wing(14,25,-10,13);both(e=>{const c=move(f,e*18,18.4);body(m,c,-7,7,-5,5,y,s,ink,r);mansard(m,c,-7,7,-5,5,y+11.4,4,3)});box(m,f,-11,11,17,20,y-skirt,y+7,ink,'slate');for(const g of [move(f,0,20),back(move(f,0,17))]){pane(m,g,-2.4,2.4,.05,y,y+6,'shade',ARCADE);pediment(m,side(g),-1,.4,-4,4,y+7,2.2,'slate',MAIN,'relief')}
    const [x,z]=at(f,0,-20);lathe(m,x,z,[[8,y-skirt],[8,y+12.6,ink,LATTICE,12],[8.6,y+13.4,MAIN]],20);dome(m,x,z,8.2,y+13.4,7.4,'slate',20);lathe(m,x,z,[[1.5,y+20],[1.4,y+23,PALE,ARCADE,8],[1.8,y+23.4,'slate'],[0,y+25,'slate']],8)
  },
  // Stüler's exchange of 1843 near the Paulskirche, striped, with fan vaults inside.
  oldexchange:(m,_,h,y,o)=>{const f=look(o),ink=[.86,.72,.56],q=body(m,f,-15,15,-10.5,10.5,y,[[7.4,ARCADE,4.3],[7.4,ARCADE,4.3]],ink,{rise:0,roof:'lead',trim:MAIN});for(let i=0;i<6;i++)box(m,f,-15.08,15.08,-10.58,10.58,y+1+i*2.2,y+1.35+i*2.2,MAIN);merlons(m,f,-15,15,-10.5,10.5,q,ink,1.2);both(i=>both(j=>turret(m,...at(f,i*15,j*10.5),.8,q-3,q+2.4,q+4,ink)))},
  // The exchange of 1879 by Burnitz and Sommer: a front of two orders between corner blocks, domes, and a hall lit from above.
  exchange:(m,_,h,y,o)=>{
    const f=look(o),ink=[.8,.72,.58],s=[[7,ARCADE,4.6],[9,FRENCH,4.6]],q=body(m,f,-43,43,-28,24,y,s,ink,{rise:0,roof:'lead'});pane(m,f,-43,43,24.2,q,q+1.4,ink,ARCADE,60,1)
    both(e=>{const c=move(f,e*37,20);body(m,c,-6.6,6.6,-7,7,y,[...s,[4,WINDOWS,3]],ink,{rise:0});for(const g of four(c))for(const a of [-5.8,5.8])column(m,...at(g,a,7.4),.5,y+7,y+15.4,PALE,8);dome(m,c.x,c.z,6.4,y+20,5.4,'slate',4+12);turret(m,c.x,c.z,.9,y+25,y+27.6,y+30,'slate')})
    const c=move(f,0,24);box(m,c,-15,15,-6,3.4,y-skirt,y+20,ink,'lead',ARCADE,6,7,y);for(let i=0;i<6;i++){const a=-14+i*5.6;column(m,...at(c,a,4),.62,y+7,y+16.4,PALE,10);statue(m,...at(c,a,3),y+20,2.8,PALE,{fine:false})}box(m,c,-15.4,15.4,2,4.8,y+16.4,y+18,ink);pediment(m,side(c),-2,4,-8,8,y+20,3.6,'slate',ink,'relief')
    box(m,f,-20,20,-22,14,q,q+7,ink,null,ARCADE,5,6.4,q);cornice(m,f,-20,20,-22,14,q+6.4,.6,.8,PALE);const g=side(f);gable(m,g,-22,14,-20.4,20.4,q+7,6,'glass',ink,CASEMENT)
  },
  // Lucae's opera house of 1880: a hall of arches in front, a high gable behind it with Pegasus on top.
  opera:(m,_,h,y,o)=>{
    const f=look(o),ink=[.85,.79,.66],s=[[7,ARCADE,4.4],[8.6,ARCADE,4.4],[4,WINDOWS,4.4]],q=body(m,f,-20,20,-39,31,y,s,ink,{rise:0,roof:'lead'});body(m,f,-28,28,-20,0,y,s,ink,{rise:0,roof:'lead'});for(const g of [f])pane(m,g,-20,20,31.2,q,q+1.4,PALE,ARCADE,30,1)
    // The front: five arches, above them a loggia with columns between two corner blocks.
    box(m,f,-15,15,30,40,y-skirt,y+17,ink,'lead',ARCADE,5,7.4,y);cornice(m,f,-15,15,30,40,y+16,.8,1,PALE);for(let i=0;i<6;i++){const a=-14.4+i*5.76;column(m,...at(f,a,40.7),.5,y+7.4,y+15.6,PALE,10);statue(m,...at(f,a,39.4),y+17,2.4,PALE,{fine:false})}pediment(m,side(f),34,40.6,-6,6,y+17,3.6,'copper',PALE,'relief')
    box(m,f,-15.4,15.4,-37,24,q,y+31,ink,null,LATTICE,5,9,q+1);cornice(m,f,-15.4,15.4,-37,24,y+30,.8,1,PALE);pediment(m,side(f),-37.4,24.8,-16,16,y+31,6,'copper',PALE,'relief');horse(m,side(back(move(f,0,23))),y+37,4.4,'bronze',1.6);both(e=>statue(m,...at(f,e*15,23.4),y+31.2,3.2,PALE,{fine:false}))
  },
  // Seeling's playhouse of 1902, rich forms, a dome behind the front.
  playhouse:(m,_,h,y,o)=>{
    const f=look(o),ink=[.8,.74,.63],s=[[6,ARCADE,4.4],[8,FRENCH,4.4]],q=body(m,f,-22,22,-20,28,y,s,ink,{rise:5});body(m,f,-13,13,-35,-14,y,[[14,LATTICE,5],[9,WINDOWS,5]],ink,{rise:6});body(m,f,-27,27,-8,8,y,s,ink,{rise:5})
    portico(m,f,-10,10,28,4,y+6,9,6,PALE,{r:.55,steps:0,rise:4});box(m,f,-10.4,10.4,28,32.4,y-skirt,y+6,ink,null,ARCADE,4,5.8,y);both(e=>{const c=move(f,e*18,23);body(m,c,-5,5,-5.6,5.6,y,[...s,[3.4,WINDOWS,3]],ink,{rise:0});dome(m,c.x,c.z,5,y+17.4,5,'copper',12);turret(m,c.x,c.z,.8,y+22,y+24,y+26.4,'copper')})
    const c=at(f,0,8);box(m,move(f,0,8),-11,11,-11,11,q,q+6,ink,'copper',LATTICE,4.4,5.6,q);dome(m,...c,10.6,q+6,8,'copper',24);lathe(m,...c,[[2,q+13.4],[1.9,q+17,PALE,ARCADE,8],[2.4,q+17.4,'copper'],[0,y+h,'copper']],10)
  },
  // The station of 1888 by Eggert and Faust: three vaults of iron and glass, 168 metres long and 56 wide, and Atlas with the globe on the middle.
  // Two lower halls at the sides came in 1924.
  station:(m,_,h,y,o)=>{
    const f=look(o),ink=[.82,.74,.6],n=12,vault=(a,r,top,b0,b1,first)=>{
      const p=(i,b)=>{const t=i/n*Math.PI;return put(f,a-r*Math.cos(t),b,y+top-r*.62+(r*.62)*Math.sin(t))};for(let i=0;i<n;i++)for(let k=0;k<6;k++){const u=b0+(b1-b0)*k/6,v=b0+(b1-b0)*(k+1)/6;m.quad(p(i,v),p(i+1,v),p(i+1,u),p(i,u),i>3&&i<8?'glass':'lead',i>3&&i<8?CASEMENT:SHINGLES,3,4);m.quad(p(i,u),p(i+1,u),p(i+1,v),p(i,v),[.5,.5,.48])}
      for(const [b,s] of [[b0,-1],[b1,1]])for(let i=0;i<n;i++){const c=put(f,a,b,y+top-r*.62),e=[p(i,b),p(i+1,b),c];s>0?m.tri(e[1],e[0],e[2],'glass'):m.tri(e[0],e[1],e[2],'glass')}
      both(s=>box(m,f,a+s*r-.8,a+s*r+.8,b0,b1,y-skirt,y+top-r*.62,first?ink:[.62,.6,.55],'lead',ARCADE,9.3,9,y));for(let i=0;i<Math.round(r/8);i++)box(m,f,a-r+6+i*13.4,a-r+12+i*13.4,b0+4,b1-2,y-1,y+.8,'paving')
    }
    for(const a of [-56.6,0,56.6])vault(a,28,28.6,-84,82,true);if(o.year>=1924)both(e=>{vault(e*101,16,20.5,-84,80);body(m,f,e*101-16,e*101+16,84,100,y,[[8,ARCADE,5],[8,FRENCH,5]],PALE,{rise:0,roof:'lead'});portico(m,f,e*101-9,e*101+9,100,3,y,15,6,PALE,{r:.7,steps:3})})
    const s=[[7.4,ARCADE,5],[6.6,FRENCH,5]];both(e=>{body(m,f,...(e<0?[-84,-26]:[26,84]),82,101,y,s,ink,{rise:5});const c=move(f,e*76,93);body(m,c,-9,9,-10,11,y,[...s,[3.4,WINDOWS,3]],ink,{rise:0});mansard(m,c,-9,9,-10,11,y+17.4,5,2);turret(m,c.x,c.z,1,y+23,y+26,y+30,'slate')})
    // The middle: a great arch of glass between two towers.
    body(m,f,-30,30,100,134,y,s,ink,{rise:0,roof:'lead'});box(m,f,-19,19,84,136,y,y+22,ink);const c=move(f,0,136);gable(m,side(f),84,136.4,-19.4,19.4,y+22,6,'slate',ink,SHINGLES);for(let i=0;i<12;i++){const t=i/12*Math.PI,u=(i+1)/12*Math.PI,q=v=>put(c,-11.5*Math.cos(v),.1,y+9+11.5*Math.sin(v));m.tri(q(u),q(t),put(c,0,.1,y+9),'glass',CASEMENT,[0,0],[1,0],[0,2])}pane(m,c,-11.5,11.5,.1,y+5.6,y+9,'glass',CASEMENT,10,1);box(m,c,-14,14,0,5,y-skirt,y+5.6,ink,'lead',ARCADE,5.6,5.4,y)
    both(e=>{const t=move(f,e*23.4,133);box(m,t,-5,5,-5,5,y-skirt,y+26,ink,null,LATTICE,4.6,6.4,y);cornice(m,t,-5,5,-5,5,y+25,.8,1,PALE);dome(m,t.x,t.z,4.8,y+26,4.6,'slate',12);turret(m,t.x,t.z,.8,y+30,y+32,y+35,'slate')})
    const [x,z]=at(c,0,-2);box(m,move(c,0,-2),-3,3,-1.6,1.6,y+26,y+29.4,PALE);statue(m,x,z,y+29.4,3.6,'bronze',{fine:false});dome(m,x,z,1.7,y+34,1.7,'bronze',12);drum(m,x,z,.4,1.7,y+32.4,y+34,'bronze',12);for(const a of [-4,4])statue(m,...at(c,a,-2),y+27,2.8,'bronze',{fine:false})
  },
  // The three stations of 1839 to 1850 on the western promenade, each a low front of arches with an open shed.
  oldstation:(m,_,h,y,o)=>{const f=look(o),{l,w}=o,ink=o.ink||[.84,.76,.6];body(m,f,-l*.55,l*.55,w-12,w,y,[[6,ARCADE,4],[4,WINDOWS,4]],ink,{rise:3.6});both(e=>{body(m,f,...(e<0?[-l,-l*.5]:[l*.5,l]),w-10,w-1,y,[[6,ARCADE,4]],ink,{rise:3.4});const c=move(f,e*l*.55,w-4);box(m,c,-2.6,2.6,-2.6,2.6,y,y+h-3,ink,null,ARCADE,2.6,5,y);hip(m,c,-3,3,-3,3,y+h-3,3,'slate',SHINGLES)});for(let i=0;i<8;i++)both(e=>box(m,f,e*8-.2,e*8+.2,-w+i*(2*w-12)/8,-w+.4+i*(2*w-12)/8,y,y+6,OAK));gable(m,side(f),-w,w-12,-10,10,y+6,3.4,'slate',OAK,SHINGLES)},
  // The post office of the Empire on the Zeil, 1892 to 1895, with rooms for the emperor in its middle.
  post:(m,_,h,y,o)=>{const f=look(o),ink=[.78,.66,.54],s=[[6,ARCADE,4.4],[5.4,LATTICE,3.8],[5,LATTICE,3.8]],r={rise:7,trim:PALE};body(m,f,-49,49,26,41,y,s,ink,r);body(m,f,-49,49,-41,-28,y,s,ink,r);both(e=>{body(m,f,...(e<0?[-49,-36]:[36,49]),-29,27,y,s,ink,r);const c=move(f,e*42,35);const q=body(m,c,-7.4,7.4,-7,7,y,[...s,[3.6,WINDOWS,3]],ink,{rise:0});mansard(m,c,-7.4,7.4,-7,7,q,6,2);scrolled(m,move(c,0,7.2),5,q,6,ink,PALE)});body(m,f,-8,8,-29,27,y,s,ink,{...r,rise:5});const q=body(m,f,-12,12,25,43.4,y,[...s,[5,LATTICE,3.8]],ink,{rise:0});mansard(m,f,-12,12,25,43.4,q,8,2);scrolled(m,move(f,0,43.6),9,q,9,ink,PALE);turret(m,...at(f,0,34),1.8,q+9,q+13,y+h,'copper');for(let i=0;i<5;i++)column(m,...at(f,-10.6+i*5.3,44.2),.5,y+6,y+15.6,PALE,8)},
  // The gate tower of 1428 by Madern Gerthener, saved in 1806 when the walls fell.
  eschenheimer:(m,_,h,y,o)=>{const f=look(o),{x,z}=f,ink=[.7,.55,.45];box(m,f,-5.6,5.6,-5.2,5.2,y-skirt,y+10,ink,ink,ASHLAR,2,1.1);for(const g of [f,back(f)])pane(m,g,-2,2,5.25,y,y+5,'shade',ARCADE);lathe(m,x,z,[[5,y+10],[4.7,y+27,ink,ASHLAR,14],[5.7,y+29,ink],[5.7,y+31.4,ink,ARCADE,16],[5.9,y+31.6,DEEP]],20);drum(m,x,z,5,0,y+31.6,y+h,'slate',16);for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,u=x+5.2*Math.cos(a),w=z+5.2*Math.sin(a);turret(m,u,w,1.35,y+26.6,y+33.6,y+41,ink)}},
  // Sommer's museum of 1878 above the river, wings behind a middle of arches.
  staedel:(m,_,h,y,o)=>{const f=look(o),ink=[.8,.72,.6],q=body(m,f,-42,42,-12,12,y,[[6.4,LATTICE,4.6],[8.6,FRENCH,4.6]],ink,{rise:0,roof:'lead'});box(m,f,-38,38,-8,8,q,q+2.4,'glass');const c=move(f,0,4);body(m,c,-11,11,-12,12,y,[[6.4,ARCADE,5.4],[10,ARCADE,5.4]],ink,{rise:0,roof:'lead'});for(let i=0;i<4;i++)column(m,...at(c,-9.6+i*6.4,12.6),.55,y+6.4,y+15,PALE,8);dome(m,c.x,c.z,8.4,y+16.6,6,'lead',20);statue(m,c.x,c.z,y+22.6,2.4,'bronze',{fine:false});for(let i=0;i<8;i++)box(m,c,-6+i*.4,6-i*.4,12,17-i*.6,y-skirt,y+.18*(i+1),PALE)},
  // Hess's library of 1825 at the upper gate to the river: a portico of six Corinthian columns.
  library:(m,_,h,y,o)=>{const f=look(o);body(m,f,-22,22,-8,8,y,[[5,LATTICE,4.4],[7,FRENCH,4.4]],WHITE,{rise:h-12,trim:PALE});portico(m,f,-10,10,8,6,y,12.6,6,WHITE,{r:.72,steps:8,rise:4})},
  // The main synagogue of 1860 by Kayser in the old Judengasse, of red sandstone, with two towers; sacked in November 1938 and pulled down.
  synagogue:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-10,10,-18,14,y,[[7,ARCADE,4],[8,ARCADE,4]],MAIN,{rise:0,trim:PALE});gable(m,side(f),-18.4,14.6,-10.6,10.6,q,6.4,'copper',MAIN,SHINGLES);both(e=>{const c=move(f,e*8.6,14.4);box(m,c,-3.1,3.1,-3.1,3.1,y-skirt,y+20.6,MAIN,null,ARCADE,3,6.6,y);cornice(m,c,-3.1,3.1,-3.1,3.1,y+20,.5,.8,PALE);lathe(m,c.x,c.z,[[2.6,y+20.8],[2.6,y+23.4,PALE,ARCADE,8],[3.4,y+24.4,'copper'],[3.2,y+26,'copper'],[1.2,y+28,'copper'],[0,y+h,'gilt']],12)});stepped(m,move(f,0,14.8),6,y+15,6,MAIN,{trim:PALE,n:4});pane(m,f,-2,2,14.9,y,y+6,'shade',ARCADE);pane(m,f,-2.6,2.6,14.9,y+8,y+14,PALE,LATTICE)},
  // Kusnitzky's synagogue of 1882 on the corner of the Börneplatz.
  boerneplatz:(m,_,h,y,o)=>{const f=look(o),ink=[.76,.6,.5],q=body(m,f,-17,17,-10.5,10.5,y,[[6,ARCADE,4],[7.6,ARCADE,4]],ink,{rise:5});box(m,f,-6,6,9,12,y-skirt,q+2,ink,null,ARCADE,4,6.6,y);pediment(m,side(f),6,12.4,-6.4,6.4,q+2,3,'slate',PALE,'relief');const c=move(f,14,7);lathe(m,c.x,c.z,[[5,y-skirt],[5,y+17,ink,ARCADE,8],[5.6,y+17.6,PALE],[4.4,y+18,ink],[4.4,y+22,ink,ARCADE,8],[4.9,y+22.5,PALE]],8);lathe(m,c.x,c.z,[[4.6,y+22.5],[5.1,y+24.4,'copper'],[4.2,y+27.4,'copper'],[1.6,y+30,'copper'],[.3,y+32,'copper'],[0,y+h,'gilt']],16)},
  // The largest synagogue of the town, 1907, by Jürgensen and Bachmann, of light shell limestone; burnt in November 1938.
  anlage:(m,_,h,y,o)=>{const f=look(o),ink=[.82,.78,.68],q=body(m,f,-16,16,-26,14,y,[[7,LATTICE,5],[11,ARCADE,5]],ink,{rise:0,roof:'slate'});gable(m,side(f),-26.4,14.4,-16.6,16.6,q,8,'slate',ink,SHINGLES);const c=move(f,0,15);box(m,c,-11,11,-5,6,y-skirt,y+27,ink,'slate',null);pane(m,c,-6.4,6.4,6.05,y+7,y+23,ink,GOTHIC,3,1);for(const a of [-4.5,0,4.5])pane(m,c,a-1.5,a+1.5,6.1,y,y+5.4,'shade',ARCADE);cornice(m,c,-11,11,-5,6,y+26,.6,1,ink);hip(m,c,-11.6,11.6,-5.6,6.6,y+27,h-27,'slate',SHINGLES);both(e=>{body(m,f,...(e<0?[-24,-15]:[15,24]),-8,16,y,[[6,LATTICE,4],[5,WINDOWS,4]],ink,{rise:5});turret(m,...at(c,e*11,6),1.8,y,y+25,y+30,ink)})},
  // Westend synagogue, 1910, by Franz Roeckle: a heavy dome over rough stone; the only great one that still stands.
  westend:(m,_,h,y,o)=>{const f=look(o),ink=[.74,.7,.62],r={rise:5,trim:ink};body(m,f,-16,16,-24,18,y,[[5,ASHLAR,4],[7,LATTICE,4]],ink,r);const c=move(f,0,-2);body(m,c,-13,13,-13,13,y,[[15.5,LATTICE,5],[4.6,WINDOWS,3]],ink,{rise:0,roof:'slate'});lathe(m,c.x,c.z,[[11.6,y+20],[11.4,y+24,ink,ARCADE,16],[12,y+24.6,ink]],24);dome(m,c.x,c.z,11.6,y+24.6,h-27,'copper',24);turret(m,c.x,c.z,1.2,y+h-3,y+h-1.4,y+h,'copper');box(m,f,-20,-8,16,30,y-skirt,y+14,ink,null,LATTICE,4,6.6,y);hip(m,side(f),15.4,30.6,7.4,20.6,y+14,5,'slate',SHINGLES)},
  // Mylius and Bluntschli's hotel of 1876, three wings round a court with columns.
  hotel:(m,_,h,y,o)=>{const f=look(o),ink=[.84,.77,.64],s=[[5.6,ARCADE,4],[4.8,FRENCH,3.6],[4.6,FRENCH,3.6],[4.2,WINDOWS,3.6]],r={rise:0},wing=(a0,a1,b0,b1)=>mansard(m,f,a0,a1,b0,b1,body(m,f,a0,a1,b0,b1,y,s,ink,r),5,2);wing(-35,35,-32,-16);wing(-35,-20,-17,30);wing(20,35,-17,30);const q=body(m,f,-8,8,-20,-13.6,y,[...s,[3.4,WINDOWS,3]],ink,r);mansard(m,f,-8,8,-30,-13.6,q,7,2);portico(m,f,-20,20,25,3,y,5.4,12,PALE,{r:.35,steps:2});both(e=>pediment(m,side(f),27,30.6,e*27.5-5,e*27.5+5,y+19.2,3,'slate',PALE,'relief'))},
  // Schumann's house for circus and variety, 1905: a front in the new style between two towers.
  variety:(m,_,h,y,o)=>{const f=look(o),ink=[.84,.8,.7];body(m,f,-28,28,-22,12,y,[[6,ARCADE,5],[9,LATTICE,5]],ink,{rise:0,roof:'lead'});dome(m,...at(f,0,-6),17,y+15,9,'copper',28);body(m,f,-28,28,10,23,y,[[6,ARCADE,5],[6,FRENCH,3.6],[6,FRENCH,3.6]],ink,{rise:6});box(m,f,-10,10,20,24.4,y-skirt,y+25,ink);pane(m,f,-7,7,24.5,y+7,y+22,'glass',LATTICE,3,1);pane(m,f,-6,6,24.5,y,y+5.4,'shade',ARCADE,3,1);both(e=>{const c=move(f,e*13,20);box(m,c,-3.4,3.4,-3.4,4,y-skirt,y+28,ink,null,LATTICE,3,6,y);cornice(m,c,-3.4,3.4,-3.4,4,y+27,.6,1,PALE);dome(m,c.x,c.z,3.4,y+28,4,'copper',12);statue(m,c.x,c.z,y+32,3,'bronze',{fine:false})})},
  // Elsaesser's market hall of 1928: 220 metres of concrete and brick under fifteen thin vaults, a tall block at each end.
  market:(m,_,h,y,o)=>{const f=look(o),ink=[.5,.4,.34],l=110,w=25.5;box(m,f,-l,l,-w,w,y-skirt,y+17,ink,'lead',LATTICE,4.8,4.2,y);for(let i=0;i<=30;i++){const a=-l+i*2*l/30;both(s=>box(m,f,a-.45,a+.45,s>0?w-.1:-w-.7,s>0?w+.7:-w+.1,y,y+18.6,PALE))}for(let i=0;i<15;i++){const a=-l+(i+.5)*2*l/15,r=l/15;for(let k=0;k<6;k++){const p=(j,b)=>{const t=j/6*Math.PI;return put(f,a-r*Math.cos(t),b,y+17.6+5.4*Math.sin(t))};m.quad(p(k,w),p(k+1,w),p(k+1,-w),p(k,-w),'lead');both(s=>{const v=[p(k,s*w),p(k+1,s*w),put(f,a,s*w,y+17.6)];s>0?m.tri(v[1],v[0],v[2],'glass'):m.tri(v[0],v[1],v[2],'glass')})}}
    both(e=>{const c=move(f,e*(l+7.5),0);box(m,c,-7.5,7.5,-w+3,w-3,y-skirt,y+h,ink,'lead',CASEMENT,2.6,3.6,y);cornice(m,c,-7.5,7.5,-w+3,w-3,y+h-.6,.2,.6,PALE)});both(e=>box(m,f,e*70-16,e*70+16,w,w+13,y-skirt,y+8,ink,'lead',LATTICE,4.8,4,y))},
  // Poelzig's offices of 1930: six blocks on a gentle curve, joined by a corridor, clad in travertine.
  igfarben:(m,parts,h,y,o)=>{for(const p of parts){extrude(m,p,y-skirt,y+h,[.82,.75,.6],'lead',CASEMENT,3,h/9,y)}const f=look(o);portico(m,f,-13,13,14,6,y,9.6,6,[.82,.75,.6],{r:.5,steps:8,roof:'lead'})},
  lodge:(m,_,h,y,o)=>{const f=look(o),q=body(m,f,-7.5,7.5,-5,5,y,[[4.6,FRENCH,3],[4.2,FRENCH,3]],WHITE,{rise:0,trim:MAIN});mansard(m,f,-7.5,7.5,-5,5,q,3.6,3);box(m,f,-1.6,1.6,5,22,y-3,y,MAIN,'paving')},
  // Justice with sword and scales above a basin, on the Römerberg since 1611.
  fountain:(m,_,h,y,o)=>{const [x,z]=o.centre;lathe(m,x,z,[[3.6,y-1],[3.6,y+1.1,MAIN],[3.2,y+1.2,MAIN]],8);drum(m,x,z,3.2,3.1,y+.9,y+1,'water',8);drum(m,x,z,3.1,0,y+1,y+1.01,'water',8);lathe(m,x,z,[[.9,y],[.7,y+3,MAIN],[1.1,y+3.3,MAIN]],8);statue(m,x,z,y+3.3,2.3,'bronze')},
  monument:(m,_,h,y,o)=>{const f=look(o);for(let i=0;i<3;i++)box(m,f,-3.2+i*.6,3.2-i*.6,-3.2+i*.6,3.2-i*.6,y-1,y+.3*(i+1),SMOKE);box(m,f,-1.4,1.4,-1.4,1.4,y+.9,y+h*.5,SMOKE);cornice(m,f,-1.4,1.4,-1.4,1.4,y+h*.48,.35,.35,SMOKE);if(o.three)for(const a of [-1.3,0,1.3])statue(m,...at(f,a,0),y+h*.53,h*.42,'bronze',{fine:false});else statue(m,f.x,f.z,y+h*.53,h*.47,'bronze')}
}
