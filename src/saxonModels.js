import {area,box,column,cornice,dome,drum,disc,extrude,frame,gable,hip,horse,inside,lid,back,pediment,put,ringLid,side,skirt,statue,ARCADE,ASHLAR,CASEMENT,FRENCH,GOTHIC,LATTICE,MERLONS,SHINGLES,WINDOWS} from './cityModel.js'
import {european} from './europeanModels.js'

// The great buildings of Dresden between 1750 and 1944, for src/dresden3d.js. Measures are metres from the middle `at` of a
// building, along the direction `turn` (clockwise from north) and to its right. They come from the parts of the buildings in
// OpenStreetMap, the ground plans and photographs. o.year chooses the state of a building.
const tau=Math.PI*2
// The sandstone of the Elbe is ochre when new. Within some decades of coal smoke it turns dark.
const stone=o=>o.year<1850?'sandstone':'sooty'
const facing=(o,parts)=>{
  const f=parts[0]&&frame(parts[0].ring),a=(o.turn??0)*Math.PI/180
  return o.turn===undefined?f:{x:o.centre?.[0]??f.x,z:o.centre?.[1]??f.z,ux:Math.sin(a),uz:-Math.cos(a),l:f?.l,w:f?.w}
}
const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
const turned=(f,t)=>({...f,ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)})
const four=f=>[f,side(f),back(f),side(back(f))]
// A flat picture in front of a wall: along the first direction from a0 to a1, facing the second one at b.
const pane=(m,f,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(f,a0,b,y0),put(f,a1,b,y0),put(f,a1,b,y1),put(f,a0,b,y1),ink,kind,wide,high)
// Round bodies from below to above: [radius, height, colour, pattern, bays].
function lathe(m,x,z,rows,n=16){for(let i=1;i<rows.length;i++){const [r0,y0]=rows[i-1],[r1,y1,ink,kind,bays]=rows[i];if(y1>y0||r1!==r0)drum(m,x,z,r0,r1,y0,y1,ink||rows[i+1][2],n,kind,bays)}}
const onion=(r,y,h,ink)=>[[r,y],[r*1.13,y+h*.1,ink],[r*1.17,y+h*.25,ink],[r*1,y+h*.42,ink],[r*.62,y+h*.6,ink],[r*.3,y+h*.77,ink],[r*.12,y+h*.9,ink],[0,y+h,ink]]
const cross=(m,x,z,y,h,f)=>{drum(m,x,z,h*.13,h*.13,y,y+h*.2,'gilt',6);const g={...f,x,z},t=h*.035;box(m,g,-t,t,-t,t,y+h*.2,y+h,'gilt');box(m,g,-t,t,-h*.2,h*.2,y+h*.66,y+h*.74,'gilt')}
// A square storey of a tower with pilasters at its corners, a tall opening on every side and a moulding on top.
function storey(m,f,s,y0,y1,ink,{glass=LATTICE,open=.5,high=1.2}={}){
  const t=s*.2
  box(m,f,-s,s,-s,s,y0,y1,ink)
  for(const i of [-1,1])for(const j of [-1,1])box(m,f,i*s-t*(i<0?.35:1),i*s+t*(i<0?1:.35),j*s-t*(j<0?.35:1),j*s+t*(j<0?1:.35),y0,y1-high,ink)
  const tall=y1-high-y0;for(const g of four(f))pane(m,g,-s*open,s*open,s+.08,y0+tall*.14,y0+tall*.9,ink,glass)
  cornice(m,f,-s,s,-s,s,y1-high,s*.1+.25,high,ink)
}
// Points at equal distances along a ring, with the direction of its edge.
function round(ring,gap,from=0){
  const out=[];let left=gap/2
  ring.forEach(([ax,az],i)=>{
    const [bx,bz]=ring[(i+1)%ring.length],l=Math.hypot(bx-ax,bz-az)
    while(left<l){out.push([ax+(bx-ax)*left/l,az+(bz-az)*left/l]);left+=gap}
    left-=l
  })
  return out.slice(from)
}
// A ring moved inwards by d. Good enough for the edge of a roof.
function inset(ring,d){
  const s=area(ring)<0?1:-1,n=ring.length
  return ring.map(([x,z],i)=>{
    const [ax,az]=ring[(i+n-1)%n],[bx,bz]=ring[(i+1)%n],l=Math.hypot(x-ax,z-az)||1,k=Math.hypot(bx-x,bz-z)||1
    let u=(z-az)/l+(bz-z)/k,v=-(x-ax)/l-(bx-x)/k;const q=Math.hypot(u,v)||1;u/=q;v/=q
    return [x+u*d*s,z+v*d*s]
  })
}
// A moulding along an outline, open in its middle.
const rim=(m,ring,out,y0,y1,ink)=>extrude(m,{ring:inset(ring,-out),holes:[ring]},y0,y1,ink)
// A railing with figures on it.
function balustrade(m,part,y,ink,{gap=0,tall=2.6,high=1.1}={}){
  extrude(m,{ring:part.ring,holes:[]},y,y+high,ink,null,ARCADE,.9,high)
  const inner=inset(part.ring,.7);extrude(m,{ring:[...inner].reverse(),holes:[]},y,y+high,ink,null)
  if(gap)for(const [x,z] of round(inset(part.ring,.35),gap)){box(m,{x,z,ux:1,uz:0},-.45,.45,-.45,.45,y,y+high+.35,ink);statue(m,x,z,y+high+.35,tall,ink,{fine:false})}
}
const simple=({ring,holes},d=.9)=>({ring:thin(ring,d),holes:holes.map(h=>thin(h,d))})
// Leaves out the smallest steps of an outline.
function thin(ring,d){
  let out=ring
  for(let again=true;again&&out.length>4;){
    again=false
    for(let i=0;i<out.length&&out.length>4;i++){
      const a=out[(i+out.length-1)%out.length],b=out[i],c=out[(i+1)%out.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1
      if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/l<d*.5&&Math.hypot(b[0]-a[0],b[1]-a[1])<9){out=out.filter((_,j)=>j!==i);again=true}
    }
  }
  return out
}
// A stepped or curved gable in front of a roof, facing the second direction of the frame.
function zwerch(m,f,half,y,h,ink,roof){
  const deep=h*.75
  box(m,f,-half,half,-deep,0,y-1,y+h*.38,ink,null);pane(m,f,-half*.8,half*.8,.06,y-.5,y+h*.34,ink,CASEMENT,2,1)
  box(m,f,-half*.68,half*.68,-.5,.1,y+h*.38,y+h*.68,ink);pane(m,f,-half*.4,half*.4,.16,y+h*.4,y+h*.64,ink,CASEMENT,1,1)
  box(m,f,-half*.36,half*.36,-.5,.1,y+h*.68,y+h*.88,ink);drum(m,...at(f,0,-.2),half*.2,0,y+h*.88,y+h*1.08,ink,4)
  for(const s of [-1,1]){drum(m,...at(f,s*half*.86,-.2),half*.12,0,y+h*.38,y+h*.6,ink,4);drum(m,...at(f,s*half*.52,-.2),half*.12,0,y+h*.68,y+h*.84,ink,4)}
  gable(m,side(move(f,0,-deep*.62)),-deep*.62,deep*.6,-half,half,y+h*.38,h*.5,roof,ink,SHINGLES)
}
const at=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
// Fine chimneys and dormers of the palaces of src/europeanModels.js, in the stone of Dresden.
const house=(m,parts,h,y,o)=>european.palace(m,parts.map(p=>simple(p,.6)),h,y,{tint:'plaster',...o})

const drawn={
  ...european,
  house,
  // Bähr's church of 1726 to 1743: a square with cut corners and round-headed windows, a tower at each corner, and the bell
  // of stone that grows out of it.
  frauenkirche:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),half=20.4,cut=12.4,at_=(a,b)=>at(f,a,b),ring=[[half,-cut],[half,cut],[cut,half],[-cut,half],[-half,cut],[-half,-cut],[-cut,-half],[cut,-half]].map(p=>at_(...p))
    // The choir.
    const apse=[[half-2,-8],...Array.from({length:9},(_,i)=>{const t=(i/8-.5)*Math.PI;return [half+Math.cos(t)*7.6,Math.sin(t)*8]}),[half-2,8]].map(p=>at_(...p))
    extrude(m,{ring:apse,holes:[]},y-skirt,y+24,ink,null,LATTICE,4.6,13,y+3);lathe(m,...at_(half,0),[[8.6,y+24],[8.8,y+25.4,ink],[8.2,y+26,ink],[5.2,y+31.5,ink],[1.4,y+36,ink]],20)
    extrude(m,{ring,holes:[]},y-skirt,y+24.2,ink);extrude(m,{ring:ring.map(([x,z])=>[f.x+(x-f.x)*1.012,f.z+(z-f.z)*1.012]),holes:[]},y-3,y+3,ink,ink,ASHLAR,2.2,.9)
    for(const g of four(f)){
      // Each front: a middle with a gable and three tall windows between pilasters.
      box(m,g,-9,9,half-.5,half+.9,y-skirt,y+24.2,ink)
      for(const a of [-8.4,-3.1,3.1,8.4])box(m,g,a-.75,a+.75,half,half+1.35,y+3,y+24.2,ink)
      for(const a of [-5.75,0,5.75]){pane(m,g,a-1.5,a+1.5,half+1,y+4.6,y+13.4,ink,LATTICE);pane(m,g,a-1.5,a+1.5,half+1,y+15,y+22.4,ink,LATTICE)}
      pane(m,g,-1.7,1.7,half+1.06,y,y+4.4,'shade');for(const a of [-10.9,10.9])pane(m,g,a-1.1,a+1.1,half+.06,y+5,y+20,ink,LATTICE,1,2)
      box(m,g,-half*.62,half*.62,half-1,half+2,y+24.2,y+25.5,ink);box(m,g,-half*.6,half*.6,half-1,half+1.5,y+25.5,y+27.6,ink)
      // The curved gable with its window.
      const c=move(g,0,half+.3),n=10,p=(a,q)=>put(c,a,1,q),r=k=>{const t=k/n*Math.PI;return [8*Math.cos(t),y+27.6+6.4*Math.sin(t)]}
      for(let k=0;k<n;k++){const [a,q]=r(k),[b,w]=r(k+1);m.tri(p(b,w),p(0,y+27.6),p(a,q),ink);m.quad(put(c,a,1,q),put(c,a,-5,q),put(c,b,-5,w),put(c,b,1,w),ink)}
      pane(m,c,-1.7,1.7,1.08,y+28.4,y+32.6,ink,LATTICE)
    }
    extrude(m,{ring:ring.map(([x,z])=>[f.x+(x-f.x)*1.06,f.z+(z-f.z)*1.06]),holes:[]},y+24.2,y+25.4,ink);extrude(m,{ring,holes:[]},y+25.4,y+28,ink)
    // The stairs at the corners, crowned with small towers.
    for(const i of [-1,1])for(const j of [-1,1]){
      const c=turned(move(f,i*15.4,j*15.4),Math.PI/4),[x,z]=[c.x,c.z]
      box(m,c,-3.7,3.7,-3.7,3.7,y-skirt,y+28,ink);for(const g of four(c))for(const q of [5,12.5,19])pane(m,g,-.9,.9,3.78,y+q,y+q+3.6,ink,LATTICE)
      storey(m,c,3.3,y+28,y+39.4,ink,{open:.42});for(const g of four(c)){const s=y+39.4;m.tri(put(g,-3.4,3.5,s),put(g,3.4,3.5,s),put(g,0,3.5,s+2),ink)}
      lathe(m,x,z,[[3.6,y+39.4],[3,y+41.4,ink],[1.9,y+42.6,ink],[1.7,y+43,ink],[1.7,y+45.6,ink,ARCADE,6],[2,y+45.8,ink],...onion(1.5,y+45.8,3.2,ink)],10);cross(m,x,z,y+48.6,1.6,f)
    }
    // The stone bell: a hollow curve out of the square, then the steep dome with its ribs and windows.
    const bell=[[18.4,y+28],[16.6,y+30.2,ink],[14.9,y+33.2,ink],[13.8,y+36.4,ink],[13.3,y+38.6,ink],[13.6,y+39.2,ink],[13.1,y+39.6,ink],[12.75,y+43.5,ink],[12.1,y+47.4,ink],[11.1,y+51.2,ink],[9.7,y+54.8,ink],[8,y+58,ink],[6.4,y+60.4,ink],[6.1,y+61.2,ink]]
    lathe(m,f.x,f.z,bell,40)
    const width=q=>{for(let i=1;i<bell.length;i++)if(q<=bell[i][1]-y){const [r0,a]=bell[i-1],[r1,b]=bell[i];return r0+(r1-r0)*(q+y-a)/(b-a)}return 6}
    for(let i=0;i<8;i++){
      const g=turned(f,(i+.5)/8*tau),e=turned(f,i/8*tau)
      for(let q=39.6;q<60;q+=3.4){const u=Math.min(q+3.4,60.4),r0=width(q),r1=width(u),p=(b,r,v)=>put(g,b,r,y+v);m.quad(p(-.75,r0+.28,q),p(.75,r0+.28,q),p(.6,r1+.28,u),p(-.6,r1+.28,u),ink)}
      for(const [q,s] of [[31.6,1.5],[41,1.35],[46,1.15],[50.8,.9]]){const r=width(q)+.5,back_=width(q+s*2.6)-.6;box(m,e,-s,s,back_,r,y+q,y+q+s*2.1,ink);pane(m,e,-s*.7,s*.7,r+.05,y+q+.2,y+q+s*1.95,ink,LATTICE);m.tri(put(e,-s*1.2,r+.1,y+q+s*2.1),put(e,s*1.2,r+.1,y+q+s*2.1),put(e,0,r+.1,y+q+s*2.9),ink);for(const k of [-1,1]){const v=[put(e,k*s*1.2,r+.1,y+q+s*2.1),put(e,k*s*1.2,back_-.5,y+q+s*2.1),put(e,0,back_-1.2,y+q+s*2.9),put(e,0,r+.1,y+q+s*2.9)];m.quad(...(k>0?v:v.reverse()),ink)}}
    }
    // The platform and the lantern, open on eight sides.
    lathe(m,f.x,f.z,[[6.1,y+61.2],[7,y+62,ink],[7,y+63.2,ink,ARCADE,28],[6.6,y+63.3,ink]],28);disc(m,f.x,f.z,6.7,y+63.2,ink,28)
    drum(m,f.x,f.z,2.7,2.7,y+63.2,y+72,'shade',12)
    for(let i=0;i<8;i++){const g=turned(f,(i+.5)/8*tau);box(m,g,-.75,.75,3,4.9,y+63.2,y+72,ink);const e=turned(f,i/8*tau);pane(m,e,-1.4,1.4,4.1,y+69.4,y+72,ink)}
    lathe(m,f.x,f.z,[[4.9,y+72],[5.5,y+72.9,ink],[4.7,y+73.4,ink],[4.9,y+75,'copper'],[4.6,y+77.4,'copper'],[3.4,y+79.8,'copper'],[1.9,y+81.6,'copper'],[1.2,y+83,'copper'],[1.3,y+84.2,'copper'],[.5,y+85.6,'copper']],16)
    cross(m,f.x,f.z,y+85.2,h-85.2,f)
  },
  // Chiaveri's court church of 1739 to 1755: low aisles, a high nave with round ends, 78 figures and a tower of open storeys.
  hofkirche:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),low=simple(parts[0],1.4),tower=move(f,41,0),[x,z]=[tower.x,tower.z]
    const oval=(a,b,n=9)=>[...Array.from({length:n},(_,i)=>{const t=(i/(n-1)-.5)*Math.PI;return [a+b*.8*Math.cos(t),b*Math.sin(t)]}),...Array.from({length:n},(_,i)=>{const t=(i/(n-1)+.5)*Math.PI;return [-a+b*.8*Math.cos(t),b*Math.sin(t)]})].map(([p,q])=>at(f,p-1,q))
    extrude(m,low,y-skirt,y+16,ink,'copper',LATTICE,6.2,14.5,y+1);rim(m,low.ring,.7,y+14.6,y+15.6,ink)
    balustrade(m,{ring:low.ring},y+16,ink,{gap:6.6,tall:3.4})
    // The roof of the aisles leans on the nave.
    const nave={ring:oval(19,12.4),holes:[]},wide=oval(23.5,17)
    nave.ring.forEach((a,i)=>{const n=nave.ring.length,j=(i+1)%n,b=nave.ring[j],c=wide[j],d=wide[i],q=[[a[0],y+22,a[1]],[b[0],y+22,b[1]],[c[0],y+17,c[1]],[d[0],y+17,d[1]]],flat=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);m.quad(...(flat>0?q:q.reverse()),'copper')})
    extrude(m,nave,y+15,y+37.4,ink,'copper',LATTICE,5.6,12.6,y+22.6);extrude(m,{ring:oval(19.3,13.1),holes:[]},y+36,y+37.4,ink,ink);balustrade(m,{ring:oval(19,12.6)},y+37.4,ink,{gap:6.4,tall:3.4})
    const top=oval(18,10.6),ridge=oval(16,2.4),q=(r,i,v)=>[r[i][0],v,r[i][1]]
    top.forEach((_,i)=>{const j=(i+1)%top.length,p=[q(top,i,y+37.6),q(top,j,y+37.6),q(ridge,j,y+43),q(ridge,i,y+43)],up=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2]);m.quad(...(up>0?p:p.reverse()),'copper')});lid(m,{ring:ridge},y+43,'copper')
    // The tower: a curved front with columns, two open storeys, and an onion on slender pillars.
    const open=(s,y0,y1,posts)=>{
      drum(m,x,z,s*.55,s*.55,y0,y1,'shade',8)
      for(let i=0;i<4;i++){const c=turned(tower,(i+.5)/4*tau);box(m,c,-s*.24,s*.24,s*.62,s*1.12,y0,y1-1.2,ink);if(posts)for(const e of [-1,1])column(m,...at(c,e*s*.42,s*1.05),s*.085,y0,y1-1.2,ink,8,false)}
      for(const g of four(tower)){box(m,g,-s*.5,s*.5,s*.6,s*.8,y1-(y1-y0)*.2,y1-1.2,ink);for(const e of [-1,1])column(m,...at(g,e*s*.5,s*.88),s*.09,y0,y1-1.2,ink,8,false)}
      lathe(m,x,z,[[s*1.1,y1-1.2],[s*1.28,y1-.5,ink],[s*1.3,y1,ink]],20);disc(m,x,z,s*1.3,y1,ink,20)
    }
    storey(m,tower,7.4,y-skirt,y+17,ink,{open:.3,glass:LATTICE});for(const e of [-1,1])for(const a of [-1,1])column(m,...at(tower,e*5.4+(e>0?3.2:-2),a*8),.8,y,y+15.6,ink,10)
    storey(m,tower,6.6,y+17,y+32.6,ink,{open:.34});open(6.1,y+32.6,y+46.4,true);open(4.5,y+46.4,y+58,true)
    for(const [r,v] of [[8.6,17.2],[7.4,32.8],[6.6,46.5]])for(let i=0;i<4;i++){const c=turned(tower,(i+.5)/4*tau),p=at(c,0,r);statue(m,...p,y+v,3.4,ink,{fine:false})}
    lathe(m,x,z,[[4.6,y+58],[4.9,y+59,'copper'],[4.6,y+61.6,'copper'],[3.2,y+64,'copper'],[1.9,y+65.4,'copper'],[1.7,y+66,'copper'],[1.7,y+70.6,'copper',ARCADE,8],[2.1,y+71,'copper'],...onion(1.7,y+71,8,'copper')],16);cross(m,x,z,y+78.4,h-78.4,f)
  },
  // The palace of the electors. Its gables and high dormers came back with the rebuilding of 1889 to 1901.
  residence:(m,parts,h,y,o)=>{
    const f=facing(o,parts),rich=o.year>=1890,ink=rich?stone(o):'plaster',ridge=rich?31:28,[x,z]=at(f,46.1,0),t=move(f,46.1,0)
    const p0={ring:thin(parts[0].ring,.8),holes:parts[0].holes.map(r=>thin(r,.8))}
    european.palace(m,[p0,...parts.slice(1)],ridge,y,{...o,centre:null,tint:ink,ridge})
    // The Hausmannsturm: square, then eight-sided, with a gallery and a curved copper helmet.
    box(m,t,-7.2,7.2,-7.2,7.2,y-skirt,y+40,'plaster','plaster',CASEMENT,7,8,y);cornice(m,t,-7.2,7.2,-7.2,7.2,y+39.4,.6,.8,'sandstone')
    lathe(m,x,z,[[7.3,y+40],[7.3,y+58,'plaster',LATTICE,8],[7.9,y+59,'sandstone'],[8.4,y+60,'sandstone'],[8.4,y+61.3,'sandstone',ARCADE,40]],8);disc(m,x,z,8.3,y+60.6,'sandstone',8)
    lathe(m,x,z,[[6.4,y+60],[6.4,y+67.5,'plaster',LATTICE,8],[7.1,y+68.2,'sandstone'],[6.9,y+69.4,'copper'],[6.2,y+72,'copper'],[4.4,y+74.6,'copper'],[3.4,y+75.8,'copper'],[3.2,y+76.4,'copper'],[3.2,y+81.6,'copper',ARCADE,8],[3.8,y+82,'copper'],[3.5,y+84,'copper'],[2,y+86,'copper'],[1.2,y+88,'copper'],[.6,y+92,'copper'],[.2,y+98,'copper'],[0,y+h,'gilt']],8);drum(m,x,z,.7,.7,y+91.6,y+92.8,'gilt',8)
    // The stairs in the corners of the great court.
    for(const [a,b] of [[35.7,-31.2],[37.3,32.4],[-1.7,27.7],[-3.3,-31.8]]){const p=at(f,a,b);lathe(m,...p,[[3.6,y-2],[3.6,y+24,ink,WINDOWS,8],[4,y+24.6,ink],[3.6,y+25.6,'copper'],[2.4,y+27.6,'copper'],[1.6,y+28.4,'copper'],[1.6,y+30.4,'copper',ARCADE,6],[1.7,y+31,'copper'],[0,y+34,'copper']],14)}
    if(!rich)return
    for(const [a,b,r] of [[-61.7,39.7,4.4],[-56,-10.6,4.2],[-17.4,-55.5,3.4],[51,-56,3.4]])lathe(m,...at(f,a,b),[[r,y-skirt],[r,y+22,ink,WINDOWS,8],[r*1.12,y+22.8,ink],[r*1.1,y+24,'copper'],[r*.85,y+27,'copper'],[r*.45,y+29,'copper'],[r*.4,y+31.4,'copper'],[0,y+36,'copper']],16)
    // Gables along the outer edge and in the court.
    const eave=y+ridge*.66
    for(const ring of [p0.ring,p0.holes[0]].filter(Boolean)){
      const outer=ring===p0.ring,line=area(ring)<0===outer?ring:[...ring].reverse()
      line.forEach(([ax,az],i)=>{
        const [bx,bz]=line[(i+1)%line.length],l=Math.hypot(bx-ax,bz-az),n=Math.round(l/26)
        if(l<22)return
        for(let k=0;k<n;k++){const s=(k+.5)/n,g={x:ax+(bx-ax)*s,z:az+(bz-az)*s,ux:(bx-ax)/l,uz:(bz-az)/l};zwerch(m,g,outer?4.6:3.4,eave,outer?13:10,ink,'slate')}
      })
    }
  },
  // Pöppelmann's Zwinger of 1709 to 1728: galleries of one storey with figures on their edge, four long pavilions, two curved
  // ones in the middle of the arcs, and the gate below the crown of Poland.
  zwinger:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),top=9.4,wall=(g,a,b,y0,y1,bay=3.7,kind=FRENCH)=>{box(m,g,-a,a,-b,b,y0,y1,ink,null,kind,bay,y1-y0-1,y0);cornice(m,g,-a,a,-b,b,y1-.9,.45,.9,ink)}
    for(const part of parts){
      const p=simple(part,.8);extrude(m,p,y-skirt,y+top,ink,ink,LATTICE,3.7,top-1,y);rim(m,p.ring,.35,y+top-.9,y+top,ink)
      balustrade(m,p,y+top,ink,{gap:10.5,tall:2.5});for(const c of p.holes)if(Math.abs(area(c))>900)balustrade(m,{ring:[...c]},y+top,ink,{gap:11,tall:2.5})
    }
    const body=(e,n,l,w,turn)=>{
      const g={...facing({turn:turn},parts),x:f.x+e,z:f.z-n};wall(g,l/2,w/2,y-skirt,y+top);wall(g,l/2,w/2,y+top,y+15.4)
      // A roof with a bend, and a gable in the middle of each long side.
      const s=[[l/2+.3,w/2+.3,15.4],[l/2-1.8,w/2-1.8,18.4],[l/2-4.4,.4,20.4]];for(let i=1;i<3;i++){const [a0,b0,q0]=s[i-1],[a1,b1,q1]=s[i],c=(a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]];c(a0,b0).forEach((p,k)=>{const r=c(a0,b0)[(k+1)%4],u=c(a1,b1)[(k+1)%4],v=c(a1,b1)[k];m.quad(put(g,...r,y+q0),put(g,...p,y+q0),put(g,...v,y+q1),put(g,...u,y+q1),'copper')})}
      for(const e_ of [g,back(g)]){const c=move(e_,0,w/2);m.tri(put(c,-4,.5,y+15.4),put(c,4,.5,y+15.4),put(c,0,.5,y+18.2),ink);for(const a of [-l/2+1,-5,5,l/2-1])statue(m,...at(c,a,-.2),y+15.4,2.6,ink,{fine:false})}
    }
    body(-19.6,-81.2,30.5,12,58);body(-5.2,67.4,30,12,58);body(57,-30.9,30,12,58);body(-80.2,18.3,30,12,58)
    // Wallpavillon and Glockenspiel: a bundle of figures and tall windows.
    for(const [a,b] of [[-100,18.6],[103.8,6]]){
      const g=move(facing({...o,turn:152},parts),a,b),r=9.6,c=[]
      for(let i=0;i<14;i++){const t=i/14*tau,k=i%2?.93:1;c.push(at(g,r*.72*k*Math.cos(t),r*k*Math.sin(t)))}
      const ring=c.reverse();extrude(m,{ring,holes:[]},y-skirt,y+9.6,ink,ink,LATTICE,4,9,y);extrude(m,{ring:ring.map(([x,z])=>[g.x+(x-g.x)*.95,g.z+(z-g.z)*.95]),holes:[]},y+9.6,y+18,ink,ink,LATTICE,4,8.4)
      for(const [x,z] of round(ring,4.3)){box(m,{x,z,ux:1,uz:0},-.55,.55,-.55,.55,y,y+9.8,ink);statue(m,x,z,y+9.8,2.6,ink,{fine:false});statue(m,g.x+(x-g.x)*.94,g.z+(z-g.z)*.94,y+18.6,2.4,ink,{fine:false})}
      extrude(m,{ring,holes:[]},y+17.6,y+18.6,ink,ink);dome(m,g.x,g.z,r*.72,y+18.6,3.6,'copper',14);statue(m,g.x,g.z,y+22,3.6,ink)
    }
    // The Kronentor.
    const g=move(f,5,75.8),[x,z]=[g.x,g.z]
    for(const [s,y0,y1] of [[6.3,y-skirt,y+10.6],[5.4,y+10.6,y+19.6]]){
      for(const c of four(g)){for(const e of [-1,1]){box(m,c,e*s-(e<0?0:s*.42),e*s+(e<0?s*.42:0),s*.55,s,y0,y1-1.1,ink);column(m,...at(c,e*s*.62,s+.55),.5,Math.max(y,y0),y1-1.1,ink,8)}box(m,c,-s,s,s*.6,s,y1-2.4,y1-1.1,ink)}
      cornice(m,g,-s,s,-s,s,y1-1.1,1,1.1,ink);for(const i of [-1,1])for(const j of [-1,1])statue(m,...at(g,i*s*.95,j*s*.95),y1,2.5,ink,{fine:false})
    }
    lathe(m,x,z,[[5.6,y+19.6],[5.9,y+20.4,'copper'],[5.7,y+22,'copper'],[4.7,y+23.8,'copper'],[2.9,y+25,'copper'],[2.3,y+25.5,'gilt'],[2.6,y+26.6,'gilt'],[2.9,y+27.4,'gilt'],[1.8,y+28.6,'gilt'],[.5,y+29.4,'gilt'],[0,y+h,'gilt']],16)
    for(let i=0;i<8;i++){const c=turned(g,i/8*tau);m.quad(put(c,-.22,6,y+20.4),put(c,.22,6,y+20.4),put(c,.16,3.1,y+25.1),put(c,-.16,3.1,y+25.1),'gilt')}
    for(let i=0;i<4;i++)statue(m,...at(turned(g,(i+.5)/4*tau),0,3),y+25,2.4,'gilt',{fine:false})
  },
  // Semper's gallery of 1847 to 1855, with an arch of triumph and a low dome in its middle.
  gallery:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),p=simple(parts[0],1.2),top=y+20.5
    extrude(m,p,y-skirt,y+9.6,ink,null,ARCADE,5,9.6,y);extrude(m,p,y+9.6,top,ink,'lead',LATTICE,5,10.5);rim(m,p.ring,.5,y+9.2,y+10,ink);extrude(m,{ring:inset(p.ring,-.8),holes:[]},top-1,top,ink,'lead');balustrade(m,p,top,ink,{gap:12,tall:2.4})
    hip(m,f,-58,-13,-9,9,top+.4,3.6,'glass');hip(m,f,13,58,-9,9,top+.4,3.6,'glass')
    box(m,f,-13,13,-15.5,15.5,y-skirt,y+24.6,ink,ink,LATTICE,6.5,12.3,y);cornice(m,f,-13,13,-15.5,15.5,y+23.6,.7,1,ink)
    for(const g of [f,back(f)])for(const a of [-12,-4.4,4.4,12]){column(m,...at(g,a,16.4),.62,y+1,y+22,ink,8);statue(m,...at(g,a,15.4),y+24.6,2.8,ink,{fine:false})}
    drum(m,f.x,f.z,8.6,8.6,y+24.6,y+28,ink,8,LATTICE,16);lathe(m,f.x,f.z,[[9.1,y+28],[8.4,y+29.2,'copper'],[6.4,y+31.6,'copper'],[2.4,y+33.4,'copper'],[2.2,y+34.6,'glass'],[0,y+h,'copper']],8)
  },
  // Semper's theatres: `first` had a round front with a drum behind, the second one a flatter arc, a deep niche with the
  // panthers of Dionysus above the door, and a high stage.
  opera:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),first=o.first,arc=(r,c,t,n=22)=>Array.from({length:n+1},(_,i)=>{const a=(i/n-.5)*2*t;return [c+r*Math.cos(a),r*Math.sin(a)]}).map(([a,b])=>at(f,a,b))
    const [r,c,t]=first?[31,0,Math.PI/2]:[34.3,4.7,1.29],close=(line,a,b)=>[...line,at(f,a,b),at(f,a,-b)],outer=close(arc(r,c,t),c-4,Math.sin(t)*r)
    const wall=(ring,y0,y1,kind,bay,roof)=>{extrude(m,{ring,holes:[]},y0,y1,ink,roof||'copper',kind,bay,y1-y0-1,Math.max(y,y0));rim(m,ring,.6,y1-.9,y1,ink)}
    wall(outer,y-skirt,y+8.4,ARCADE,4.8);wall(outer,y+8.4,y+17.5,ARCADE,4.8);balustrade(m,{ring:outer},y+17.5,ink,{gap:9.6,tall:2.5})
    const r2=r-7.5,inner=close(arc(r2,c,t),c-4,Math.sin(t)*r2);wall(inner,y+17.5,y+(first?26:25.6),LATTICE,4.6);balustrade(m,{ring:inner},y+(first?26:25.6),ink,{gap:0})
    // The roof over the seats leans back to the stage.
    drum(m,...at(f,c,0),r2-1.2,3,y+(first?26:25.6),y+(first?32:30),'copper',28)
    const s=first?15:16.4,w=first?-28:-23,high=h-4
    box(m,f,w,first?0:4.6,-s,s,y-skirt,y+high-2,ink,null,LATTICE,6,high/4,y);cornice(m,f,w,first?0:4.6,-s,s,y+high-3,.8,1.2,ink);pediment(m,f,w-.6,first?.6:5.2,-s-.6,s+.6,y+high-2,first?5:6,'copper',ink,'relief')
    if(first){for(const e of [-1,1])box(m,f,w,-4,e*s-(e<0?9:0),e*s+(e<0?0:9),y-skirt,y+17,ink,'copper',ARCADE,5,8.2,y);return}
    box(m,f,-43,-23,-s,s,y-skirt,y+25,ink,null,LATTICE,5,8,y);cornice(m,f,-43,-23,-s,s,y+24,.6,1,ink);hip(m,side(move(f,-33,0)),-s,s,-10,10,y+25,3.4,'copper')
    for(const e of [-1,1]){
      const g=e>0?f:back(f),q=v=>e*v;box(m,f,-34,1.4,e>0?s:-33,e>0?33:-s,y-skirt,y+19,ink,'copper',LATTICE,5,9,y);cornice(m,f,-34,1.4,e>0?s:-33,e>0?33:-s,y+18,.6,1,ink)
      const a0=Math.min(q(1),q(26)),a1=Math.max(q(1),q(26));box(m,g,a0,a1,31,41,y-skirt,y+8,ink,ink,ARCADE,4.4,7.4,y);cornice(m,g,a0,a1,31,41,y+7.4,.5,.8,ink)
      for(const a of [-32,-16,0])statue(m,...at(g,q(a),32.6),y+19,2.6,ink,{fine:false})
    }
    // The niche and the chariot with four panthers.
    const n=move(f,40.4,0);box(m,n,-7,3.4,-6.4,6.4,y-skirt,y+23.4,ink);cornice(m,n,-7,3.4,-6.4,6.4,y+22.4,.7,1.1,ink)
    const g=side(back(n)),b=3.5;pane(m,g,-3.6,3.6,b,y+9.4,y+21,'shade',ARCADE);pane(m,g,-2.6,2.6,b,y,y+7,'shade');for(const a of [-5.2,5.2])for(const v of [0,9.6]){column(m,...at(g,a,b+.8),.6,y+v,y+v+8.6,ink,8);}
    const top=y+23.5;for(const a of [-2.7,-.9,.9,2.7])horse(m,{...g,...xz(move(g,a,1.6))},top,2.6,'bronze',a>0?1:0);box(m,g,-1.7,1.7,-3.4,-1,top,top+1.3,'bronze');for(const a of [-.7,.7])statue(m,...at(g,a,-2.2),top+.7,3.6,'bronze',{fine:false})
  },
  // The church of the Holy Cross after 1764: a hall under a high roof with the tower in its front.
  kreuzkirche:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),t=move(f,-21.7,-.4),p=simple(parts[0],1.4)
    extrude(m,p,y-skirt,y+22.5,ink,null,LATTICE,7,9.6,y+2);rim(m,p.ring,.8,y+21.4,y+23,ink)
    hip(m,f,-25,31,-19.8,19.6,y+23,13.6,'copper',SHINGLES)
    for(const g of [f,back(f)]){const c=move(g,g===f?-2:2,20.6);box(m,c,-7,7,-4,1.6,y-skirt,y+22.4,ink,null,LATTICE,4.6,9.8,y+1.6);pediment(m,side(c),-6,2.2,-7.6,7.6,y+22.4,4.6,'copper',ink,'relief');for(const a of [-6.4,-2.3,2.3,6.4])column(m,...at(c,a,2.4),.7,y+1,y+21.4,ink,10)}
    storey(m,t,8.2,y-skirt,y+23,ink,{open:.4});for(const g of four(t))for(const a of [-7,-4.4,4.4,7])column(m,...at(g,a,9),.65,y+1,y+21.6,ink,8)
    storey(m,t,7.2,y+23,y+37,ink,{open:.36});storey(m,t,6.2,y+37,y+51.6,ink,{open:.4});for(const g of four(t))for(const a of [-5.4,-3.4,3.4,5.4])column(m,...at(g,a,6.8),.5,y+37.4,y+50.3,ink,8)
    storey(m,t,5,y+51.6,y+65.6,ink,{open:.44});balustrade(m,{ring:[[-6.6,-6.6],[6.6,-6.6],[6.6,6.6],[-6.6,6.6]].map(q=>at(t,...q))},y+51.6,ink)
    lathe(m,t.x,t.z,[[5.4,y+65.6],[5.6,y+66.6,ink],[4.9,y+70,'copper'],[4.4,y+73,'copper'],[3,y+75.4,'copper'],[2.5,y+76,'copper'],[2.5,y+81,'copper',ARCADE,8],[2.9,y+81.5,'copper'],[2.3,y+84,'copper'],[.9,y+86,'copper'],[.4,y+88,'copper']],16);cross(m,t.x,t.z,y+87.6,h-87.6,f)
  },
  // The Franciscan church: two naves side by side. Its open towers and the new front came in 1864 to 1868.
  sophien:(m,parts,h,y,o)=>{
    const f=facing(o,parts),{l,w}=f,tall=o.year>=1866,ink=tall?stone(o):'plaster',eave=y+15
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,eave,ink,null,GOTHIC,5.5,13,y+1);for(const s of [-1,1])gable(m,f,-l/2+.4,l/2+.4,s*w/4-w/4-.3,s*w/4+w/4+.3,eave,13,'tile',ink,SHINGLES)
    for(let i=0;i<=8;i++)for(const s of [-1,1]){const a=-l/2+i*l/8;box(m,f,a-.6,a+.6,s*w/2-(s<0?1.6:0),s*w/2+(s<0?0:1.6),y-skirt,y+12,ink)}
    if(!tall){drum(m,...at(f,0,0),1.6,1.6,y+20,y+29,'slate',8);drum(m,...at(f,0,0),2,0,y+29,y+38,'slate',8);return}
    for(const s of [-1,1]){
      const t=move(f,-l/2-1,s*w*.29);storey(m,t,3.6,y-skirt,y+20,ink,{glass:GOTHIC});storey(m,t,3.3,y+20,y+36,ink,{glass:GOTHIC,open:.6})
      for(const i of [-1,1])for(const j of [-1,1])drum(m,...at(t,i*3.4,j*3.4),.8,0,y+36,y+43,ink,4)
      lathe(m,t.x,t.z,[[3.1,y+36],[2.7,y+42,ink,GOTHIC,8],[1.5,y+54,ink,LATTICE,8],[.3,y+h-2,ink,LATTICE,8],[.6,y+h-1,ink],[0,y+h,ink]],8)
    }
    box(m,f,-l/2-2,-l/2+2,-w*.18,w*.18,y-skirt,y+24,ink);gable(m,f,-l/2-2,-l/2+4,-w*.2,w*.2,y+24,9,'slate',ink)
  },
  // The Academy of Arts on the terrace, with its folded dome of glass and the winged Fama.
  academy:(m,parts,h,y,o)=>{
    const ink=stone(o),[x,z]=o.centre,f=facing({turn:97,centre:o.centre},parts)
    european.palace(m,parts.map(p=>simple(p,1.2)),24,y,{...o,centre:null,tint:ink})
    drum(m,x,z,9.6,9.6,y-2,y+20,ink,16,LATTICE,16);lathe(m,x,z,[[10.4,y+20],[10.6,y+21.2,ink],[9.8,y+22,ink]],24)
    // Each fold runs from the edge to the crown.
    const n=20,ribs=[[9.6,22],[9.2,27],[7.8,31.4],[5,35.2],[1.7,37.4]];for(let i=0;i<n;i++)for(const s of [0,1])for(let k=1;k<ribs.length;k++){const p=(e,[r,q])=>{const t=(i+e/2)/n*tau,u=r*(e%2?.86:1);return [x+u*Math.cos(t),y+q,z-u*Math.sin(t)]};m.quad(p(s,ribs[k-1]),p(s+1,ribs[k-1]),p(s+1,ribs[k]),p(s,ribs[k]),s?'glass':'lead')}
    lathe(m,x,z,[[1.8,y+37.2],[1.9,y+38,'copper'],[.9,y+39,'gilt'],[.6,y+39.6,'gilt']],10);statue(m,x,z,y+39.4,h-39.4,'gilt');for(const s of [-1,1]){const p=(a,q)=>put(f,a,-.3,y+39.4+q);const w=[p(0,3.2),p(s*2.4,5.2),p(s*2.6,3.6),p(s*.4,2)];m.quad(...w,'gilt');m.quad(...w.reverse(),'gilt')}
    // The temple front towards the river.
    const c=move(back(f),6,44);box(m,c,-14,14,-8,0,y-skirt,y+20,ink,null,ARCADE,5.6,10,y);for(let i=0;i<6;i++)column(m,...at(c,-12.5+i*5,1.5),.8,y+8,y+19,ink,10);pediment(m,side(c),-9,2.6,-14.6,14.6,y+19.4,6,'copper',ink,'relief')
  },
  // A tower with a body around it: `towers` [forward, right, half its width, height, how it ends]
  hall:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.tint||stone(o),roof=o.roof||'slate'
    european.palace(m,parts.map(p=>simple(p,1.2)),o.ridge,y,{...o,centre:null,tint:ink,roof})
    for(const [a,b,s,high,end] of o.towers||[]){
      const t=move(f,a,b),top=y+high,[x,z]=[t.x,t.z]
      if(end==='council'){
        // The tower of the New Town Hall: bare up to the clock, then an open gallery, and the golden man on his copper helmet.
        box(m,t,-s,s,-s,s,y-skirt,y+56,ink,ink,WINDOWS,s,9,y);storey(m,t,s*.95,y+56,y+68,ink,{open:.6});for(const g of four(t)){drum(m,...at(g,0,s+.1),.1,.1,y+48,y+48.1,ink,4);pane(m,g,-2.6,2.6,s+.12,y+47,y+52.2,'gilt')}
        balustrade(m,{ring:[[-s,-s],[s,-s],[s,s],[-s,s]].map(q=>at(t,...q))},y+68,ink);const r=s*.62;drum(m,x,z,r*.6,r*.6,y+68,y+77,'shade',12);for(let i=0;i<12;i++)column(m,x+r*Math.cos(i/12*tau),z+r*Math.sin(i/12*tau),.55,y+68,y+77,ink,8,false)
        lathe(m,x,z,[[r*1.05,y+77],[r*1.16,y+78.2,ink],[r*1.06,y+79,'copper'],[r*.98,y+83,'copper'],[r*.7,y+87,'copper'],[r*.35,y+89.6,'copper'],[r*.3,y+92,'copper'],[.9,y+94.4,'copper'],[.6,top-5,'copper']],16);statue(m,x,z,top-5.05,5.05,'gilt');continue
      }
      box(m,t,-s,s,-s,s,y-skirt,y+high*.66,ink,ink,WINDOWS,s,6,y);cornice(m,t,-s,s,-s,s,y+high*.62,.6,1,ink)
      if(end==='crown'){lathe(m,x,z,[[s*1.1,y+high*.66],[s*.95,y+high*.76,'copper'],[s*.5,y+high*.84,'copper'],[s*.4,y+high*.86,'copper'],[s*.4,y+high*.92,'copper',ARCADE,6],[s*.55,y+high*.93,'gilt'],[s*.3,y+high*.97,'gilt'],[0,top,'gilt']],12)}
      else drum(m,x,z,s*1.4,0,y+high*.66,top,roof,4)
    }
  },
  // Churches of the 18th and 19th century: a hall with round or pointed windows and towers [forward, right, half width, height, end].
  parish:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.tint||stone(o),glass=o.round?LATTICE:GOTHIC,ridge=o.ridge,eave=ridge*(o.eave||.55),roof=o.roof||'slate',{l,w}=f,p=simple(parts[0],1)
    extrude(m,p,y-skirt,y+eave,ink,null,glass,5.4,eave-1.6,y+1);const s=w*(o.half||.36),a=l*(o.long||.42);
    if(o.half){box(m,f,-a,a,-s,s,y+eave-1,y+eave+ridge*.14,ink);lid(m,p,y+eave,roof)}
    else extrude(m,{ring:inset(p.ring,-.4),holes:[]},y+eave-.6,y+eave,ink,roof)
    const e=y+eave+(o.half?ridge*.14:0),rise=ridge-(e-y),b=o.half?s+.3:w/2;o.round?hip(m,f,-(o.half?a:l/2),o.half?a:l/2,-b,b,e,rise,roof,SHINGLES):gable(m,f,-(o.half?a:l/2),o.half?a:l/2,-b,b,e,rise,roof,ink,SHINGLES)
    if(o.cross){const g=side(move(f,o.cross,0)),r=w/2+(o.arm||1);box(m,g,-r,r,-s*.9,s*.9,y-skirt,e,ink,null,glass,6,eave-1.6,y+1);gable(m,g,-r,r,-s*.92,s*.92,e,rise*.96,roof,ink,SHINGLES)}
    for(const [q,r,s,high,end,from] of o.towers||[]){
      if(from>o.year)continue
      const t=move(f,q,r),[x,z]=[t.x,t.z],body=high*(end==='cap'?.7:.58),n=Math.max(2,Math.round(body/16))
      for(let i=0;i<n;i++)storey(m,t,s*(1-i*.035),i?y+body*i/n:y-skirt,y+body*(i+1)/n,ink,{glass,open:.42})
      if(end==='cap'){lathe(m,x,z,[[s*1.15,y+body],[s*1.08,y+high*.74,roof],[s*.8,y+high*.79,roof],[s*.5,y+high*.81,roof],[s*.48,y+high*.88,roof,ARCADE,8],[s*.62,y+high*.89,roof],[s*.4,y+high*.93,roof],[s*.1,y+high*.96,roof],[0,y+high,'gilt']],12);continue}
      if(end==='bulb'){lathe(m,x,z,[[s*1.05,y+body],[s*.95,y+high*.68,roof],[s*.6,y+high*.72,roof],[s*.58,y+high*.8,roof,ARCADE,8],...onion(s*.6,y+high*.8,high*.2,roof)],12);continue}
      // Four gables at the foot of the spire, and small towers at its corners.
      for(const g of four(t))m.tri(put(g,-s,s+.1,y+body),put(g,s,s+.1,y+body),put(g,0,s*.5,y+body+s*1.7),ink)
      for(const i of [-1,1])for(const j of [-1,1])drum(m,...at(t,i*s*.92,j*s*.92),s*.2,0,y+body,y+body+s*1.7,ink,4)
      drum(m,x,z,s*1.08,0,y+body,y+high,end==='stone'?ink:roof,8)
    }
  },
  // The cigarette factory of 1909 that looks like a mosque: a dome of coloured glass, minarets for chimneys and striped walls.
  yenidze:(m,parts,h,y,o)=>{
    const f=facing(o,parts),{l,w}=f
    extrude(m,simple(parts[0],1),y-skirt,y+22,'limestone',null,ARCADE,3.6,4.4,y);for(const q of [4.4,8.8,13.2,17.6])rim(m,simple(parts[0],1).ring,.15,y+q-.35,y+q+.35,'brickwork')
    extrude(m,{ring:inset(simple(parts[0],1).ring,-.5),holes:[]},y+21.4,y+23,'brickwork','lead',MERLONS,1.6,1.6)
    const c=move(f,o.mid||0,0),x=c.x,z=c.z;drum(m,x,z,11,11,y+22,y+31,'limestone',16,ARCADE,16);lathe(m,x,z,[[11.6,y+31],[11.7,y+32,'brickwork'],[10,y+32.4,'limestone'],[10,y+37,'limestone',LATTICE,24],[10.6,y+37.6,'brickwork']],24)
    lathe(m,x,z,[[9.6,y+37.6],[10.3,y+41,'glass'],[9.9,y+45,'gilt'],[8.4,y+49,'glass'],[5.6,y+52.6,'gilt'],[2.4,y+55.2,'glass'],[.6,y+57,'gilt'],[0,y+h,'gilt']],24)
    for(const [a,b,q] of [[-l*.42,-w*.3,40],[-l*.42,w*.3,40],[l*.42,-w*.3,40],[l*.42,w*.3,40],[l*.2,w*.3,52]]){const p=at(f,a,b);lathe(m,...p,[[2.4,y-skirt],[2,y+q*.76,'limestone',ASHLAR,6],[2.7,y+q*.78,'brickwork'],[2.7,y+q*.81,'limestone',ARCADE,10],[1.7,y+q*.815,'limestone'],[1.7,y+q*.88,'limestone',ARCADE,6],...onion(1.7,y+q*.88,q*.12,'glass')],12)}
  },
  // Semper's synagogue of 1840: a cube with a tent roof on eight sides, two low towers in front.
  synagogue:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),s=f.w/2;box(m,f,-s,s,-s,s,y-skirt,y+13,ink,null,LATTICE,6,6,y);hip(m,f,-s,s,-s,s,y+13,4,'slate',SHINGLES);drum(m,f.x,f.z,s*.72,s*.72,y+12,y+20,ink,8,LATTICE,16);drum(m,f.x,f.z,s*.78,0,y+20,y+h,'slate',8)
    for(const b of [-1,1]){const t=move(f,-f.l/2+2.4,b*(s-2.4));storey(m,t,2.4,y-skirt,y+17,ink,{open:.3});lathe(m,t.x,t.z,[[2.5,y+17],[2.4,y+18.6,'copper'],[1.4,y+20,'copper'],[0,y+21.4,'gilt']],8)}
    box(m,f,-f.l/2,-s,-s*.5,s*.5,y-skirt,y+11,ink,'slate',LATTICE,5,5,y)
  },
  // The Russian church: a tent over the tower and five onions.
  russian:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),{l,w}=f;box(m,f,-l*.12,l*.36,-w*.34,w*.34,y-skirt,y+13,ink,'copper',ARCADE,4,6,y);box(m,f,-l*.5,-l*.12,-w*.2,w*.2,y-skirt,y+8,ink,'copper',ARCADE,4,6,y)
    const bulb=(a,b,r,q,z0)=>{const p=at(f,a,b);lathe(m,...p,[[r,y+z0],[r,y+q*.66,ink,LATTICE,8],[r*1.1,y+q*.68,ink],...onion(r*.95,y+q*.68,q*.28,'blue')],12);cross(m,...p,y+q*.95,q*.09,f)}
    bulb(l*.12,0,2.5,31,13);for(const i of [-1,1])for(const j of [-1,1])bulb(l*.12+i*l*.16,j*w*.23,1.3,24,13)
    const t=move(f,-l*.36,0);storey(m,t,2.9,y,y+18,ink,{glass:ARCADE});drum(m,t.x,t.z,3.4,.6,y+18,y+32,ink,8);lathe(m,t.x,t.z,onion(1.1,y+32,h-34,'blue'),10);cross(m,t.x,t.z,y+h-2.4,2.4,f)
  },
  // Halls of iron and glass behind a front of stone. `halls`: [right, half width, height, from, to]
  station:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o)
    for(const [b,half,high,a0,a1,low] of o.halls){
      const n=12,p=k=>{const t=k/n*Math.PI;return [b-half*Math.cos(t),y+low+(high-low)*Math.sin(t)]}
      for(let k=0;k<n;k++){const [b0,q0]=p(k),[b1,q1]=p(k+1);m.quad(put(f,a0,b0,q0),put(f,a0,b1,q1),put(f,a1,b1,q1),put(f,a1,b0,q0),k%4===1||k%4===2?'glass':'lead',k%4===1||k%4===2?FRENCH:0,Math.round((a1-a0)/6),1);for(const [a,s] of [[a0,1],[a1,-1]]){const v=[put(f,a,b0,q0),put(f,a,b0,y+low),put(f,a,b1,y+low),put(f,a,b1,q1)];m.quad(...(s>0?v:v.reverse()),'glass',CASEMENT,1,2)}}
      box(m,f,a0,a1,b-half,b+half,y-skirt,y+low,ink,null,ARCADE,8,low,y)
    }
    for(const [a0,a1,b0,b1,q] of o.fronts){box(m,f,a0,a1,b0,b1,y-skirt,y+q,ink,'lead',LATTICE,6,q/2,y);cornice(m,f,a0,a1,b0,b1,y+q-1,.5,1,ink)}
    if(o.cupola){const [a,b,r]=o.cupola,p=at(f,a,b);box(m,move(f,a,b),-r,r,-r,r,y-skirt,y+19,ink,ink,LATTICE,r,9,y);dome(m,...p,r*.98,y+19,h-19,'glass',20);statue(m,...p,y+h-.4,4.4,ink)}
  },
  // A hall for exhibitions or a circus: a round room under a dome.
  circus:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),r=Math.min(f.l,f.w)/2;drum(m,f.x,f.z,r,r,y-skirt,y+12,ink,32,ARCADE,32);lathe(m,f.x,f.z,[[r+.5,y+12],[r+.5,y+13,ink],[r*.78,y+15,'copper'],[r*.78,y+19,ink,LATTICE,32]],32);dome(m,f.x,f.z,r*.8,y+19,h-21,'copper',32);drum(m,f.x,f.z,1.6,0,y+h-2.4,y+h,'copper',8)
  },
  // The house as a ball, built of steel in 1928.
  ball:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),r=12,c=y+h-r,rows=[];for(let i=0;i<=12;i++){const t=(i/12-.5)*Math.PI*.98;rows.push([r*Math.cos(t),c+r*Math.sin(t),i%2?'lead':'glass',i%2?0:FRENCH,32])}
    drum(m,f.x,f.z,7.4,7.4,y-skirt,c-r*.72,'lead',20,FRENCH,16);lathe(m,f.x,f.z,rows,28)
  },
  // Pöppelmann's Japanese Palace: four wings with bent copper roofs and higher pavilions at the corners and in the middle.
  japanese:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=o.year<1850?'plaster':'sooty',{l,w}=f;european.palace(m,parts.map(p=>simple(p,1)),18,y,{...o,centre:null,tint:ink,roof:'copper'})
    const block=(a,b,s,t,q)=>{const g=move(f,a,b);box(m,g,-s,s,-t,t,y-skirt,y+q*.68,ink,null,FRENCH,4.6,5.8,y);cornice(m,g,-s,s,-t,t,y+q*.65,.6,.8,'sandstone')
      for(const [e0,e1,q0,q1] of [[.4,-1.6,.68,.8],[-1.6,-2.4,.8,.84],[-2.4,-t+.6,.84,1]]){const c=e=>[[-s-e,-t-e],[s+e,-t-e],[s+e,t+e],[-s-e,t+e]],u=c(e0),v=c(e1);u.forEach((p,k)=>{const n=(k+1)%4;m.quad(put(g,...u[n],y+q*q0),put(g,...p,y+q*q0),put(g,...v[k],y+q*q1),put(g,...v[n],y+q*q1),'copper')})}
    }
    for(const i of [-1,1])for(const j of [-1,1])block(i*(l/2-8),j*(w/2-8),8.4,8.4,h);for(const j of [-1,1])block(0,j*(w/2-7),10,8,h+3)
    const c=move(f,0,w/2+1.6);for(const a of [-6,-2,2,6])column(m,...at(c,a,0),.6,y,y+13,'sandstone',8)
  },
  // The palace in the Great Garden: wings like an H, a hall in the middle, a steep roof with a bend.
  garden:(m,parts,h,y,o)=>{
    const f=facing(o,parts),ink=stone(o),wing=(g,a,b)=>{box(m,g,-a,a,-b,b,y-skirt,y+14.4,ink,null,LATTICE,4.2,7.2,y);cornice(m,g,-a,a,-b,b,y+13.6,.5,.8,ink);hip(m,g,-a-.3,a+.3,-b-.3,b+.3,y+14.4,h-14.4,'copper',SHINGLES)}
    wing(f,22.4,7.5);const g=side(f);for(const e of [-1,1])wing(move(g,0,e*18),17.6,5.6)
    for(const c of [f,back(f)]){const d=move(c,0,7.5);box(m,d,-6,6,-1,2.6,y-skirt,y+15.6,ink,ink,LATTICE,4,7.4,y);for(const a of [-5.4,-2,2,5.4]){column(m,...at(d,a,3.4),.45,y+7.4,y+14,ink,8);statue(m,...at(d,a,2.2),y+15.6,2.2,ink,{fine:false})}for(let i=0;i<5;i++)box(m,d,-8,8,2.6,8-i*1.1,y-2,y+i*.6+.6,ink)}
  },
  // Ramparts of earth behind a wall of stone, with grass on their back.
  bulwark:(m,parts,h,y,o)=>{for(const part of parts){const p=simple(part,1.2);extrude(m,p,y-skirt,y+h*.8,'sandstone',null,ASHLAR,3,1.5,y);extrude(m,p,y+h*.8,y+h,'earth','earth');rim(m,p.ring,.4,y+h*.72,y+h*.8,'sandstone')}},
  terrace:(m,parts,h,y,o)=>{for(const part of parts){extrude(m,part,y-12,y+h,stone(o),'terrace',ASHLAR,3,1.2,y);balustrade(m,{ring:part.ring},y+h,stone(o))}},
  // Augustus the Strong as a Roman on a rearing horse, all gilded.
  goldenrider:(m,parts,h,y,o)=>{const f=facing(o,parts),g=side(f),foot=h*.42,t=h*.46;box(m,f,-2.6,2.6,-1.7,1.7,y-3,y+.8,'sandstone');box(m,f,-2.1,2.1,-1.2,1.2,y+.8,y+foot,'sandstone');cornice(m,f,-2.1,2.1,-1.2,1.2,y+foot-.4,.35,.4,'sandstone');horse(m,g,y+foot,t,'gilt',1.6);statue(m,...at(g,0,-.1),y+foot+t*.5,h-foot-t*.5,'gilt')},
  // Warehouse of 1914 by Erlwein: concrete, with steep tiled roofs and rows of dormers.
  store:(m,parts,h,y,o)=>{const f=frame(parts[0].ring),{l,w}=f,top=y+h*.62;box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,top,'plaster',null,WINDOWS,4,3.4,y);for(let i=0;i<4;i++){const g=side(move(f,(i-1.5)*l/4,0));gable(m,g,-w/2-.4,w/2+.4,-l/8,l/8,top,h*.38,'tile','plaster',SHINGLES)}},
  high:(m,parts,h,y)=>{const f=frame(parts[0].ring);box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h,'limestone','lead',WINDOWS,3,3.4,y);cornice(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y+h-.6,.5,.6,'limestone')}
}
const xz=({x,z})=>({x,z})
// A building with several courts: areas() of src/cityModel.js gives only the first one to the outline around it.
const nest=parts=>parts.reduce((out,part)=>{
  const around=out.find(p=>inside(p.ring,...part.ring[0])&&inside(p.ring,...part.ring[part.ring.length>>1]))
  return around?[...out.slice(0,out.indexOf(around)),{...around,holes:[...around.holes,part.ring,...part.holes]},...out.slice(out.indexOf(around)+1)]:[...out,part]
},[])
export const saxon=Object.fromEntries(Object.entries(drawn).map(([kind,draw])=>[kind,(m,parts,...rest)=>draw(m,nest(parts),...rest)]))
