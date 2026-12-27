import {area,box,column,cornice,corners,dome,drum,disc,gable,hip,loft,pediment,put,back,rider,side,skirt,ARCADE,ASHLAR,CASEMENT,FRENCH,GOTHIC,LATTICE,PLAIN,PORTAL,ROSE,SHINGLES,STATUES,WINDOWS} from './cityModel.js'
import {ahead,axisOf,european} from './europeanModels.js'

// The great buildings of Paris between 1610 and 1789, for src/paris3d.js. Each is put together from wings and pavilions on a frame
// of its own: metres from a place given in metres east and south of 2.34, 48.856, turned clockwise from east. Widths and heights of
// what still stands come from the laser survey of the IGN, the rest from old plans and views. o.year chooses the state.
const STONE='limestone'
const move=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {...f,x,z}}
const at=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
const four=f=>[f,side(f),back(f),side(back(f))]
const pane=(m,f,a0,a1,b,y0,y1,ink,kind,wide=1,high=1)=>m.quad(put(f,a0,b,y0),put(f,a1,b,y0),put(f,a1,b,y1),put(f,a0,b,y1),ink,kind,wide,high)
// The middle of the ground of src/paris3d.js lies at 2.34, 48.856, so the frame needs no more than its numbers.
const frameAt=(x,z,turn)=>{const t=turn*Math.PI/180;return {x,z,ux:Math.cos(t),uz:Math.sin(t)}}
// The same rectangle seen along its longer side: [frame, a0, a1, b0, b1].
const longer=(f,[a0,a1,b0,b1])=>a1-a0>=b1-b0?[f,a0,a1,b0,b1]:[side(f),b0,b1,-a1,-a0]
const grown=([a0,a1,b0,b1],d)=>[a0-d,a1+d,b0-d,b1+d]
// A roof whose sides follow a list of [inwards, height]; the last step is flat.
function stepped(m,f,r,y,steps,ink){
  loft(m,d=>corners(f,...grown(r,-d)).reverse(),[[-.45,y],...steps.map(([d,h],i)=>{const [e,g]=i?steps[i-1]:[-.45,0];return [d,y+h,ink,SHINGLES+.1,1,Math.hypot(h-g,d-e)]})])
  const [d,h]=steps.at(-1),[a0,a1,b0,b1]=grown(r,-d);if(a1-a0>.5&&b1-b0>.5)box(m,f,a0,a1,b0,b1,y+h-.1,y+h+.25,'lead')
}
const roofs={
  hip:(m,f,r,y,rise,ink)=>{const [g,...q]=longer(f,r);hip(m,g,q[0]-.45,q[1]+.45,q[2]-.45,q[3]+.45,y,rise,ink,SHINGLES)},
  gable:(m,f,r,y,rise,ink)=>{const [g,...q]=longer(f,r);gable(m,g,q[0],q[1],q[2]-.45,q[3]+.45,y,rise,ink,STONE,SHINGLES)},
  // The high roof of a pavilion, cut off flat.
  high:(m,f,r,y,rise,ink)=>stepped(m,f,r,y,[[Math.min(rise*.42,(Math.min(r[1]-r[0],r[3]-r[2])/2)*.62),rise]],ink),
  // Steep below, flat above.
  broken:(m,f,r,y,rise,ink)=>{const s=Math.min(r[1]-r[0],r[3]-r[2])/2;stepped(m,f,r,y,[[rise*.24,rise*.66],[s*.92,rise]],ink)},
  // A dome over a square.
  square:(m,f,r,y,rise,ink)=>{const s=Math.min(r[1]-r[0],r[3]-r[2])/2;stepped(m,f,r,y,[[s*.02,rise*.2],[s*.1,rise*.42],[s*.24,rise*.63],[s*.42,rise*.81],[s*.62,rise*.93],[s*.74,rise]],ink)},
  // Lead behind a parapet of small pillars.
  flat:(m,f,r,y,rise)=>{box(m,f,...r,y,y+1.3,STONE,null,ARCADE,.9,1.3);box(m,f,...grown(r,-.7),y-.2,y+.4,'lead');if(rise>2)roofs.hip(m,f,grown(r,-2.2),y+.3,rise,'lead')}
}
function dormer(m,f,a,b,y,slope){
  const p=(u,v,q)=>put(f,a+u,b-v,q),deep=2.1/slope+.3
  m.quad(p(-.8,0,y),p(.8,0,y),p(.8,0,y+2.1),p(-.8,0,y+2.1),STONE,CASEMENT,1,2,1,7)
  for(const e of [-1,1]){const w=[p(e*.8,0,y),p(e*.8,deep,y),p(e*.8,deep,y+2.1),p(e*.8,0,y+2.1)];m.quad(...(e>0?w:[w[1],w[0],w[3],w[2]]),STONE)}
  m.quad(p(1,-.2,y+2.1),p(1,deep+.5,y+2.1),p(0,deep+.5,y+3),p(0,-.2,y+3),'slate');m.quad(p(-1,deep+.5,y+2.1),p(-1,-.2,y+2.1),p(0,-.2,y+3),p(0,deep+.5,y+3),'slate');m.tri(p(-1,-.15,y+2.1),p(1,-.15,y+2.1),p(0,-.15,y+3),STONE)
}
// A wing or pavilion on [a0,a1,b0,b1]. floors from below: [height, pattern, rows of windows]. posts: pilasters over these floors [from, to], dormers and
// stacks: a dormer or chimney every so many metres.
function wing(m,f,r,y,floors,{roof='hip',rise=6,ink='slate',tint=STONE,bay=4.3,posts,dormers=0,stacks=0,foot=skirt}={}){
  const levels=[y];let q=y
  floors.forEach(([high,kind=FRENCH,rows=1],i)=>{box(m,f,...r,i?q:q-foot,q+high,tint,null,kind,bay,high/rows,q);q+=high;levels.push(q);const last=i===floors.length-1;cornice(m,f,...r,q-(last?.95:.25),last?.6:.22,last?.95:.4,STONE)})
  const [g,a0,a1,b0,b1]=longer(f,r)
  if(posts){
    const [from,to]=posts,n=Math.max(1,Math.round((a1-a0)/bay)),step=(a1-a0)/n
    for(const [h,l0,l1,edge] of [[g,a0,a1,b1],[back(g),-a1,-a0,-b0]])for(let i=0;i<=n;i++){const a=Math.min(l1-.4,Math.max(l0+.4,l0+step*i));box(m,h,a-.38,a+.38,edge,edge+.32,levels[from],levels[to]-.9,STONE,null)}
  }
  if(roof)roofs[roof](m,f,r,q,rise,ink)
  if(dormers){
    const slope=roof==='hip'||roof==='gable'?rise/((b1-b0)/2):2.6
    for(const [h,l0,l1,edge] of [[g,a0,a1,b1],[back(g),-a1,-a0,-b0]]){const n=Math.floor((l1-l0-4)/dormers);for(let i=0;i<n;i++)dormer(m,h,(l0+l1)/2+(i-(n-1)/2)*dormers,edge-.35,q+.15,slope)}
  }
  if(stacks){const n=Math.max(1,Math.round((a1-a0)/stacks)),c=(b0+b1)/2;for(let i=0;i<n;i++)for(const e of n>1||a1-a0<b1-b0+4?[-1,1]:[1]){const a=a0+(a1-a0)*(i+.5)/n,b=c+e*(b1-b0)*.22;box(m,g,a-1.2,a+1.2,b-.45,b+.45,q+rise*.4,q+rise+1.8,'brickwork',STONE);box(m,g,a-1.35,a+1.35,b-.6,b+.6,q+rise+1.4,q+rise+1.8,STONE)}}
  return q
}
// Part of a front that steps forward on the second direction of a frame, with a round or pointed gable.
function step(m,f,a,half,b,out,y,top,{round=false,rise=half*.42,posts=2}={}){
  box(m,f,a-half,a+half,b-.5,b+out,y-skirt,top,STONE,STONE,FRENCH,half*2/Math.max(1,Math.round(half*2/4.3)),(top-y)/Math.max(1,Math.round((top-y)/7.5)),y)
  for(let i=0;i<posts;i++)for(const e of [-1,1]){const u=a+e*(half-.45-i*1.15);box(m,f,u-.36,u+.36,b+out,b+out+.3,y,top-.9,STONE,null)}
  cornice(m,f,a-half,a+half,b,b+out,top-.8,.5,.8,STONE)
  const p=(u,v,q)=>put(f,a+u,v,q),n=round?8:2,e=half+.4,arc=k=>{const u=-e+2*e*k/n;return [u,top+(round?rise*(1-(u/e)**2):rise*(1-Math.abs(u)/e))]}
  for(let k=0;k<n;k++){const [u,q]=arc(k),[v,w]=arc(k+1),o=b+out+.45;m.quad(p(u,o,top-.05),p(v,o,top-.05),p(v,o,w),p(u,o,q),STONE);m.quad(p(u,o,q),p(v,o,w),p(v,b-1.5,w),p(u,b-1.5,q),'lead');m.quad(p(u*.84,o+.12,top+rise*.1),p(v*.84,o+.12,top+rise*.1),p(v*.84,o+.12,top+rise*.1+(w-top)*.74),p(u*.84,o+.12,top+rise*.1+(q-top)*.74),'relief')}
}
// The front of a church of the 17th century, facing the second direction of a frame: storeys with pairs of columns, each narrower
// than the one below, scrolls beside them and a gable on top.
function front(m,f,half,storeys,y){
  let q=y,s=half
  storeys.forEach((high,i)=>{
    const top=q+high,last=i===storeys.length-1,wide=i?half*.62:s,r=high*.052,spots=(i?[.9,.62]:[.93,.76,.5,.34]).flatMap(k=>[k,-k])
    box(m,f,-wide,wide,-1.4,1,i?q:q-skirt,top,STONE);if(i===1)for(const e of [-1,1]){const p=(a,b,h)=>put(f,e*a,b,h),v=[p(wide,.6,q),p(half*.98,.6,q),p(half*.8,.6,q+high*.22),p(wide*1.08,.6,q+high*.5),p(wide,.6,q+high*.8)];for(let k=1;k<4;k++){const t=[v[0],v[k],v[k+1]];m.tri(...(e>0?t:t.reverse()),STONE);m.tri(...(e>0?[t[2],t[1],t[0]].map(([x,u,z])=>[x-f.uz*-.8,u,z-f.ux*.8]):t.map(([x,u,z])=>[x-f.uz*-.8,u,z-f.ux*.8]).reverse()),STONE)}}
    for(const k of spots)column(m,...at(f,k*wide,1+r*1.5),r,q+high*.06,top-high*.14,STONE,10)
    box(m,f,-wide,wide,0,1.4+r*2.6,q,q+high*.06,STONE);box(m,f,-wide-.3,wide+.3,0,1.4+r*2.7,top-high*.14,top-.5,STONE);box(m,f,-wide-.8,wide+.8,-1.4,2+r*2.8,top-.5,top,STONE,'lead')
    if(i){pane(m,f,-wide*.4,wide*.4,1.06,q+high*.16,q+high*.8,STONE,LATTICE)}else{pane(m,f,-half*.22,half*.22,1.06,y,q+high*.66,'shade');for(const e of [-1,1])pane(m,f,e*half*.63-half*.09,e*half*.63+half*.09,1.06,q+high*.3,q+high*.66,'shade')}
    if(last){const n=storeys.length>2?8:2,w=wide+.8,rise=w*.4,h=a=>top+(n>2?rise*(1-(a/w)**2):rise*(1-Math.abs(a)/w)),o=1.6+r*2.7;for(let k=0;k<n;k++){const a=-w+2*w*k/n,b=-w+2*w*(k+1)/n;m.quad(put(f,a,o,top),put(f,b,o,top),put(f,b,o,h(b)),put(f,a,o,h(a)),STONE);m.quad(put(f,b,-1.4,top),put(f,a,-1.4,top),put(f,a,-1.4,h(a)),put(f,b,-1.4,h(b)),STONE);m.quad(put(f,a,o,h(a)),put(f,b,o,h(b)),put(f,b,-1.4,h(b)),put(f,a,-1.4,h(a)),'lead')}pane(m,f,-w*.2,w*.2,o+.1,top+.3,top+rise*.66,'relief')
      const [x,z]=at(f,0,.4);box(m,{...f,x,z},-.12,.12,-.12,.12,top+rise,top+rise+3,'gilt');box(m,{...f,x,z},-.8,.8,-.12,.12,top+rise+1.8,top+rise+2.05,'gilt')}
    q=top;s=wide
  })
}
// A round tower with a pointed roof.
function turret(m,[x,z],r,y,h,tip){drum(m,x,z,r,r,y-skirt,y+h,STONE,14,WINDOWS,7,h/5);drum(m,x,z,r+.35,r+.35,y+h-.7,y+h,STONE,14);drum(m,x,z,r+.5,0,y+h,y+tip,'slate',14)}

const ORDER2=[[8.6,ARCADE],[7.6],[4.6,CASEMENT]]
export const parisian={
  ...european,
  // Until 1624 the castle of the Middle Ages with the wing of Lescot, then his wing doubled around the pavilion with the clock, and
  // since the 1660s the square court with the colonnade. The long gallery leads along the river to the Tuileries.
  louvre:(m,parts,h,y,o)=>{
    const f=frameAt(-107,-483,18.5),t=o.year
    const lescot=(b0,b1)=>{
      wing(m,f,[-80,-61,b0,b1],y,ORDER2,{rise:9.4,bay:4.1,posts:[0,3],stacks:28})
      // Fronts with round gables stand forward to the court: seen from the first direction.
      const e=side(back(f));for(const k of [.14,.5,.86]){const b=b0+(b1-b0)*k;step(m,e,-b,3.6,-61,1.3,y,y+21,{round:true,rise:2.1})}
    }
    lescot(6,59)
    if(t>=1640){lescot(-61,-14);wing(m,f,[-83,-58.6,-14,6],y,[...ORDER2,[9,STATUES]],{roof:'square',rise:14.6,bay:4.8,posts:[0,3]})}
    if(t<1661){
      wing(m,f,[-80,-12,60,78],y,ORDER2,{rise:9,bay:4.3,posts:[0,2],stacks:24});wing(m,f,[-22,-12,2,60],y,[[7,WINDOWS],[7,WINDOWS]],{rise:8})
      for(const [a,b] of [[-14,62],[-14,32],[-14,4]])turret(m,at(f,a,b),5,y,20,33)
      if(t<1640){wing(m,f,[-78,-14,0,10],y,[[7,WINDOWS],[7,WINDOWS]],{rise:8});for(const a of [-76,-56,-36])turret(m,at(f,a,1),5,y,20,33)}
    }else{
      const three=[[8.8,FRENCH],[9.2,FRENCH],[8,FRENCH]]
      // North and south wings. The river front has tall pilasters above a plain ground floor.
      wing(m,f,[-82,63,-80,-62],y,three,{roof:'flat',rise:2.6,bay:4.6});wing(m,f,[-15,15,-84,-60],y,[...three,[1.4,PLAIN]],{roof:'flat',rise:2.4})
      wing(m,f,[-82,63,59,83],y,[[8.8,ASHLAR],[17.2,FRENCH,2]],{roof:'flat',rise:2.6,bay:5.2,posts:[1,2]});for(const a of [-73,0])wing(m,f,a?[-84,-62,60,84.6]:[-12,12,57.5,85],y,[[8.8,ASHLAR],[17.2,FRENCH,2],...a?[]:[[1.4,PLAIN]]],{roof:'flat',rise:2.6,bay:5,posts:[1,2]})
      // East wing: the lower body, then paired columns before a wall that stands back.
      wing(m,f,[61,82,-62,62],y,[[9.4,FRENCH]],{roof:null,bay:5});wing(m,f,[61,77.2,-62,62],y+9.4,[[14,LATTICE]],{roof:null,bay:6.8})
      box(m,f,76,82.4,-62,62,y+21.6,y+24.6,STONE,'lead');roofs.flat(m,f,[61,82.4,-62,62],y+24.6,2.4)
      for(const [b0,b1] of [[-88,-62],[62,85]])wing(m,f,[61,84,b0,b1],y,[[9.4,FRENCH],[15.2,FRENCH]],{roof:'flat',rise:2.4,bay:7.6,posts:[1,2]})
      box(m,f,76,83.6,-13,13,y-skirt,y+9.4,STONE,STONE,FRENCH,8.6,9.4,y);box(m,f,76,84.6,-13,13,y+21.6,y+24.6,STONE)
      const e=side(back(f));pane(m,e,-3.6,3.6,83.7,y,y+11.6,STONE,ARCADE)
      for(let i=0;i<14;i++){const b=(i<7?-1:1)*(17+(i%7)*6.9);for(const d of [-.95,.95])column(m,...at(f,80.9,b+d),.62,y+9.4,y+21.6,STONE,8,false)}
      for(const b of [-11.6,-9.6,-4.6,-2.7,2.7,4.6,9.6,11.6])column(m,...at(f,83.1,b),.66,y+9.4,y+21.6,STONE,8,false)
      pediment(m,f,72,85.4,-13.6,13.6,y+24.6,5.4,'lead',STONE,'relief',.7)
    }
    // The small gallery, the hall at its end, and the long gallery on the shore.
    const small=frameAt(-231.6,-426.5,18.5);wing(m,small,[-7.5,7.5,-24,16],y,[[8.5,ARCADE],[8]],{roof:'broken',rise:8,posts:[1,2],dormers:t>1661?0:8})
    wing(m,small,[-11,10,14,34],y,[[8.5,ASHLAR],[8.6]],{roof:'high',rise:9.5,posts:[1,2]})
    const long=frameAt(-463.5,-477,20.6),south=long
    wing(m,long,[15,228,-7,7],y,[[5.6,ASHLAR],[3.4,CASEMENT],[7.4]],{rise:8.6,bay:4.6,posts:[2,3],stacks:44});wing(m,long,[-228,-4,-7,7],y,[[7,ASHLAR],[9.4]],{rise:8.6,bay:4.8,posts:[0,2],stacks:44})
    // Pointed and round gables take turns above the river front.
    for(let i=0;i<15;i++){const a=22+i*13.8,round=i%2===1,p=(u,v,q)=>put(south,a+u,v,q),q=y+16.4,n=round?6:2;for(let k=0;k<n;k++){const u=-4.4+8.8*k/n,v=-4.4+8.8*(k+1)/n,r=w=>q+(round?2.3*(1-(w/4.4)**2):2.5*(1-Math.abs(w)/4.4));m.quad(p(u,7.3,q-.1),p(v,7.3,q-.1),p(v,7.3,r(v)),p(u,7.3,r(u)),STONE);m.quad(p(u,7.3,r(u)),p(v,7.3,r(v)),p(v,4.4,r(v)),p(u,4.4,r(u)),'slate')}}
    wing(m,long,[-4,15,-8.4,8.4],y,[[7,ASHLAR],[9.4],[4.4,CASEMENT]],{roof:'high',rise:8.5,posts:[0,2]});const [x,z]=at(long,5.5,0);drum(m,x,z,2.2,2.2,y+29,y+32.4,STONE,8,ARCADE,8,1);dome(m,x,z,2.4,y+32.4,2.4,'slate',8)
  },
  // The palace of the Tuileries after Le Vau. Its northern half was only built from 1660 on.
  tuileries:(m,parts,h,y,o)=>{
    // The first direction runs north.
    const f=frameAt(-629,-684,-62.9),two=[[8.4,ARCADE],[7]],giant=[[4.6,ASHLAR],[12.6,FRENCH,2]],late=o.year>=1664
    wing(m,f,[-11,11,-12,12],y,[...two,[5.6,CASEMENT]],{roof:'square',rise:15,posts:[0,3]});const [x,z]=[f.x,f.z];drum(m,x,z,1.7,1.7,y+36,y+38.6,'slate',8);dome(m,x,z,1.9,y+38.6,1.8,'slate',8)
    for(const s of late?[-1,1]:[-1]){
      const r=(a0,a1,b)=>s>0?[a0,a1,-b,b]:[-a1,-a0,-b,b]
      wing(m,f,r(11,45,8.6),y,[...two,...late?[[4,CASEMENT]]:[]],{rise:6,posts:[0,2],stacks:17});wing(m,f,r(45,64,11),y,[...two,[4.4,CASEMENT]],{roof:'high',rise:9.5,posts:[0,3],dormers:5})
      wing(m,f,r(64,112,9.4),y,giant,{rise:8,posts:[0,2],dormers:7,stacks:24});wing(m,f,r(112,138,14),y,[...giant,[6]],{roof:'high',rise:16,posts:[0,2],dormers:6,stacks:20})
    }
    if(!late)wing(m,f,[11,45,-8.6,8.6],y,two,{rise:6,posts:[0,2]})
  },
  // The palace of the kings of the Middle Ages, seat of the high courts, as it stood before the fire of 1776.
  cite:(m,parts,h,y,o)=>{
    const f=frameAt(330,30,26),low=[[6,WINDOWS],[6,WINDOWS]],plain=[[6.4],[6]],w=(r,floors,rise,more)=>wing(m,f,r,y,floors,{rise,bay:3.8,...more})
    // The great hall under its two roofs, rebuilt after 1618, with buttresses and large windows.
    for(const [b0,b1] of [[-78,-62],[-62,-46]])wing(m,f,[20,90,b0,b1],y,[[7,ASHLAR],[11,LATTICE]],{roof:'gable',rise:11,bay:8.4})
    for(let i=0;i<9;i++)for(const [b0,b1] of [[-80.4,-78],[-46,-43.6]])box(m,f,20.6+i*8.5,22.2+i*8.5,b0,b1,y-skirt,y+15,STONE)
    pane(m,side(back(f)),49,59,90.15,y+19,y+24,STONE,ROSE,1,1)
    // The front on the quay with its towers, and the tower of the clock at the corner.
    w([-12,18,-98,-86],low,8);w([40,82,-101,-82],low,9.5,{stacks:20});w([20,40,-97,-80],low,8);w([-40,-20,-96,-84],low,7)
    turret(m,at(f,21.5,-101),4.9,y,21,36);turret(m,at(f,37.5,-101),4.9,y,21,36);turret(m,at(f,-16,-96),4.7,y,17,30)
    wing(m,f,[80.5,91.5,-104,-92],y,[[8,ASHLAR],[8,WINDOWS],[8,WINDOWS],[6,WINDOWS]],{roof:'high',rise:10,bay:5});const [x,z]=at(f,86,-98);drum(m,x,z,1.9,1.9,y+40,y+43.4,'slate',8,ARCADE,8,1);drum(m,x,z,2.2,0,y+43.4,y+48,'slate',8)
    const e=side(back(f)),c=move(e,99.5,91.5);pane(m,c,-1.7,1.7,.12,y+9,y+12.6,'blue');pane(m,c,-.12,.12,.2,y+9.8,y+12.2,'gilt');m.tri(put(c,-2.3,.3,y+12.8),put(c,2.3,.3,y+12.8),put(c,0,.3,y+14.4),STONE)
    // The great chamber with its round tower, the keep of Montgomery, and the gallery of the merchants before the court.
    w([-14,14,-86,-46],low,8.5);w([33,46,-46,8],plain,8,{posts:[0,2],dormers:9});if(o.year<1778)turret(m,at(f,2,-30),7.4,y,24,39)
    w([46,90,-45.5,-36],[[5,ARCADE],[4.4]],4.6,{dormers:8});w([10,33,-44,-34],plain,7);w([12,33,-6,6],plain,7)
    // Chambers of accounts and the wing south of the chapel; walls and shops close the courts to the street.
    w([-6,72,58,71],plain,8,{dormers:8,stacks:26});w([-6,6,20,58],plain,7);w([76,88,4,96],[[5,ARCADE],[4.6],[4.2]],6,{dormers:7,stacks:18});w([10,78,84,95],plain,7,{dormers:9});w([-6,8,71,95],plain,7)
    box(m,f,88.6,90,-35.5,4,y-skirt,y+5.2,STONE);box(m,f,88,90.8,-19,-12,y-skirt,y+8,STONE);pane(m,e,13,18,90.9,y,y+7.4,STONE,PORTAL)
    // Houses and offices to the west, around the courts of the first president, of 1671.
    if(o.year>1670){const rows=[[4.6,ARCADE],[4],[3.8]];w([-95,-84,-88,-2],rows,6,{dormers:7,stacks:18});w([-84,-30,-50,-40],rows,6,{dormers:7,stacks:18});w([-84,-42,-88,-78],rows,6,{dormers:7,stacks:18});w([-84,-30,-12,-2],rows,6,{dormers:7,stacks:18});w([-40,-29,-40,-12],rows,6,{dormers:7})}
    else w([-60,-30,-60,-46],plain,7,{stacks:14})
    w([-28,-14,-46,56],plain,8,{dormers:9,stacks:24})
    w([-78,-40,18,30],plain,7,{dormers:8,stacks:18});w([-82,-28,46,57],plain,7,{dormers:8,stacks:18});w([-88,-78,18,57],plain,7,{stacks:18})
  },
  // Two chapels one above the other, glass between slender piers, and a tall roof.
  chapelle:(m,parts,h,y)=>{
    const f=frameAt(330,30,26),g=move(f,0,17.6),[a0,a1,s]=[36,62,5.6],eave=y+27.6,low=y+7.2,apse=Array.from({length:6},(_,i)=>{const t=-Math.PI/2+i/5*Math.PI;return [a1+6.6*Math.cos(t),s*Math.sin(t)]})
    const line=[[a0,-s],...apse,[a0,s]]
    for(let i=0;i<7;i++){
      const [p,q]=[line[i],line[i+1]],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/5.2)),v=(c,t)=>put(g,...c,t)
      m.quad(v(q,y-skirt),v(p,y-skirt),v(p,low),v(q,low),STONE,GOTHIC,n,1);m.quad(v(q,low),v(p,low),v(p,eave),v(q,eave),STONE,GOTHIC,n,1)
      const out=[(q[1]-p[1])/l,-(q[0]-p[0])/l]
      for(let k=0;k<n;k++){
        // A pointed gable above each window, and a pier with its small spire beside it.
        const c=u=>[p[0]+(q[0]-p[0])*u+out[0]*.3,p[1]+(q[1]-p[1])*u+out[1]*.3],a=(k+.1)/n,b=(k+.9)/n;m.tri(v(c(b),eave),v(c(a),eave),v(c((a+b)/2),eave+3.4),STONE);m.tri(v(c(a),eave),v(c(b),eave),v(c((a+b)/2),eave+3.4),STONE)
        const e=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n],d={x:0,z:0,ux:out[0]*g.ux-out[1]*g.uz,uz:out[0]*g.uz+out[1]*g.ux},[x,z]=at(g,...e),w={...d,x,z}
        box(m,w,-.4,1.5,-.55,.55,y-skirt,y+17,STONE);box(m,w,-.4,1.1,-.45,.45,y+17,eave+1,STONE);drum(m,...at(w,.4,0),.75,0,eave+1,eave+5.4,STONE,4)
      }
      m.quad(v(q,eave),v(p,eave),v(p,eave+1.1),v(q,eave+1.1),STONE,ARCADE,Math.max(1,Math.round(l/.8)),1)
    }
    // The roof with its spire of wood and lead.
    const top=eave+13.6,v=(a,b,q)=>put(g,a,b,q);for(const e of [-1,1]){const r=[v(a0,e*s,eave+.4),v(a1,e*s,eave+.4),v(a1,0,top),v(a0,0,top)];m.quad(...(e>0?r:[r[1],r[0],r[3],r[2]]),'slate',SHINGLES+.1,a1-a0,14)}
    for(let i=0;i<5;i++)m.tri(v(...apse[i+1],eave+.4),v(...apse[i],eave+.4),v(a1,0,top),'slate')
    const [x,z]=at(g,a0+17,0);drum(m,x,z,1.9,1.6,top-3,top+5,'lead',8,GOTHIC,8,1);drum(m,x,z,2.1,0,top+5,y+h+30,'lead',8)
    // The west front: porch, rose, gable and two small towers.
    const e=side(f),w=move(e,17.6,-a0),p=(b,d,q)=>put(w,b,d,q)
    m.quad(p(-s,.1,y-skirt),p(s,.1,y-skirt),p(s,.1,eave+1),p(-s,.1,eave+1),STONE);m.tri(p(-s+.4,.1,eave+1),p(s-.4,.1,eave+1),p(0,.1,top+.6),STONE)
    pane(m,w,-3.9,3.9,.3,low+7.6,low+15.4,STONE,ROSE);pane(m,w,-1.9,1.9,.2,eave+2,eave+5.8,STONE,ROSE)
    box(m,w,-s,s,0,4.6,y-skirt,low+.6,STONE,null,GOTHIC,3.6,7.8,y);box(m,w,-s,s,0,4.6,low+.6,low+6.6,STONE,'lead',GOTHIC,3.6,6)
    for(const b of [-1,1]){box(m,w,b*(s+.3)-1.1,b*(s+.3)+1.1,-.6,1.6,y-skirt,eave+2,STONE);const c=at(w,b*(s+.3),.5);drum(m,...c,1.2,1.1,eave+2,eave+8,STONE,8,GOTHIC,8,1);drum(m,...c,1.35,0,eave+8,eave+15,STONE,8)}
  },
  // The town hall of the Renaissance, finished in 1628: a low front between two pavilions and a bell turret in the middle.
  hotelville:(m,parts,h,y)=>{
    const f=frameAt(851,-74,25.3),w=(r,floors,rise,more)=>wing(m,f,r,y,floors,{rise,bay:4,...more}),e=side(f)
    w([1,14,-20,20],[[6.4,ARCADE],[7]],9,{posts:[0,2],dormers:6});for(const s of [-1,1])w(s>0?[0,16,20,33]:[0,16,-33,-20],[[6.4,ARCADE],[7],[5.4]],11,{roof:'high',posts:[0,3],dormers:6,stacks:12})
    w([14,46,22,33],[[6.4],[6]],7,{dormers:8,stacks:16});w([14,46,-33,-22],[[6.4],[6]],7,{dormers:8,stacks:16});w([46,58,-33,33],[[6.4],[7]],8,{dormers:7,stacks:18})
    // The chapel of the Holy Spirit beside it.
    w([0,30,-45,-34],[[12,GOTHIC]],8,{roof:'gable',bay:5})
    // Above the door the king on horseback and the clock, then the turret.
    const top=y+13.4;box(m,f,-.4,3.4,-4.2,4.2,y-skirt,top+4.6,STONE);const g=side(f),c=move(g,0,.4);pane(m,c,-1.3,1.3,.1,top+1,top+3.6,'blue');pane(m,c,-1.8,1.8,.1,y,y+5.6,STONE,PORTAL);pane(m,c,-2.6,2.6,.12,y+7,y+12,STONE,STATUES,3,1);m.tri(put(c,-4.6,.1,top+4.6),put(c,4.6,.1,top+4.6),put(c,0,.1,top+7.4),STONE)
    const [x,z]=at(f,7,0);drum(m,x,z,3.4,3.2,top+4,top+11,STONE,8,ARCADE,8,1);drum(m,x,z,3.7,3.7,top+11,top+11.6,STONE,8);drum(m,x,z,2.3,2.2,top+11.6,top+17,STONE,8,ARCADE,8,1);dome(m,x,z,2.6,top+17,3.2,'slate',8);drum(m,x,z,.5,0,top+20,y+h,'slate',6)
  },
  // The palace of Maria de’ Medici by Salomon de Brosse: a court behind a domed gate, pavilions at every corner, rough stone everywhere.
  luxembourg:(m,parts,h,y)=>{
    const f=frameAt(-198,820,.7),three=[[7.2,FRENCH],[6.8],[6,CASEMENT]],w=(r,floors,rise,more)=>wing(m,f,r,y,floors,{rise,bay:4.2,...more})
    for(const r of [[-44,-24,1,21],[25,47,1,21],[-44,-25,31,51],[25,46.5,31,51]])w(r,three,10,{roof:'high',posts:[0,3],dormers:6,stacks:16})
    w([-40,42,19,33],[[7.2],[6.8],[2.6,PLAIN]],7.6,{posts:[0,2],stacks:22});for(const [r] of [[[-38,-28,-52,1]],[[31,42,-50,1]]])w(r,[[6.8,ARCADE],[4.6]],5.4,{posts:[0,2],dormers:7,stacks:18})
    for(const r of [[-42,-27,-67,-52],[33,48,-66,-50]])w(r,[[6.8],[6],[4.4,CASEMENT]],9.5,{roof:'high',posts:[0,3],dormers:5,stacks:13})
    // The terrace on both sides of the gate.
    for(const r of [[-27,-4,-59,-50],[7,33,-59,-50]])w(r,[[6.8,ARCADE]],0,{roof:'flat',posts:[0,1]})
    const g=back(f);step(m,f,1,7.5,33,6,y,y+16.5);step(m,g,-1,7,-19,1.6,y,y+17)
    w([-5,8,-60.5,-48],[[7],[6.6]],0,{roof:null,posts:[0,2]});const [x,z]=at(f,1.5,-54.2);drum(m,x,z,5.6,5.6,y+13.6,y+17,STONE,16,ARCADE,8,1);dome(m,x,z,5.8,y+17,4.6,'lead',16);drum(m,x,z,1,1,y+21.4,y+24,STONE,8,ARCADE,8,1);drum(m,x,z,1.2,0,y+24,y+26,'lead',8)
    for(const s of [f,g])pane(m,s,s===f?-1.8:-4.8,s===f?4.8:1.8,s===f?-47.9:60.6,y,y+6.4,STONE,ARCADE)
  },
  // o.front: half its width, the heights of its storeys, and the year when it was built before the west end.
  church:(m,parts,h,y,o)=>{
    european.church(m,parts,h,y,o);if(!o.front||o.front[2]>o.year)return
    const f=axisOf(parts.reduce((a,b)=>Math.abs(area(b.ring))>Math.abs(area(a.ring))?b:a).ring,o.axis);front(m,side(move(f,-f.l/2+1.2,o.front[3]||0)),o.front[0],o.front[1],y)
  },
  // The outline of today; o.more names what stands above it.
  palace:(m,parts,h,y,o)=>{european.palace(m,parts,h,y,o);extras[o.more]?.(m,y,o)},
  // Hardouin-Mansart's fronts around the king on horseback: arches below, tall pilasters above, and roofs with dormers.
  vendome:(m,parts,h,y,o)=>{
    const f=frameAt(-772.4,-1275.6,26),w=r=>wing(m,f,r,y,[[5.8,ARCADE],[10.6,FRENCH,2]],{roof:'broken',rise:6.4,bay:4.4,posts:[1,2],dormers:4.4,stacks:15})
    for(const s of [-1,1]){
      w(s>0?[69,83,-88,88]:[-83,-69,-88,88]);for(const e of [-1,1])w([...(s>0?[8,69]:[-69,-8]),...(e>0?[74,88]:[-88,-74])])
      step(m,side(s>0?f:back(f)),0,8.4,-69,.8,y,y+16.4)
      // The corners of the square are cut off, each with a front of its own.
      for(const e of [-1,1]){const t=Math.SQRT1_2,vx=-t*(s*f.ux-e*f.uz),vz=-t*(s*f.uz+e*f.ux);step(m,{...move(f,s*66,e*71),ux:vz,uz:-vx},0,7.6,-1.4,1,y,y+16.4)}
    }
    if(o.rider<=o.year)rider(m,{x:f.x,z:f.z,...ahead(o.ride)},y,o.tall)
  },
  // The pump at the Pont Neuf that lifted water from the river, with its clock and bells.
  samaritaine:(m,parts,h,y)=>{
    const f=frameAt(132,-224,29),s=6.4
    for(const a of [-5.4,-1.8,1.8,5.4])for(const b of [-5,0,5])box(m,f,a-.3,a+.3,b-.3,b+.3,y-4,y+5,'wood')
    box(m,f,-s,s,-6,6,y+5,y+5.6,'wood');wing(m,f,[-s+.3,s-.3,-5.6,5.6],y+5.6,[[3.6,CASEMENT],[4],[3.6,CASEMENT]],{roof:'high',rise:5.6,bay:3,posts:[0,3],dormers:4,stacks:9,foot:0})
    const [x,z]=at(f,0,0);drum(m,x,z,1.7,1.7,y+22,y+25,STONE,8,ARCADE,8,1);dome(m,x,z,1.9,y+25,1.7,'slate',8);drum(m,x,z,.3,0,y+26.6,y+28.4,'gilt',5)
    // Christ and the woman at the well above the clock.
    const g=side(f);for(const q of [g,back(g)]){pane(m,q,-1.2,1.2,s-.1,y+14.2,y+16.6,'blue');pane(m,q,-3.6,3.6,s-.05,y+10,y+13.6,STONE,STATUES,3,1)}
  }
}
// What stands above the outlines of some palaces.
const extras={
  institute:(m,y)=>{
    const f=frameAt(-215,-110,20)
    for(const r of [[-83.4,-61.6,-66.6,-43.6],[25.6,47.4,-68.4,-45]])wing(m,f,r,y,[[8],[7.6]],{roof:'high',rise:7,posts:[0,2],dormers:5,stacks:14})
    const g=back(f);wing(m,f,[-30,-6,-39,-12],y,[[15.6,PLAIN]],{roof:'flat',rise:0});box(m,f,-26,-9.6,-42.6,-38.8,y-skirt,y+15,STONE,'lead',FRENCH,5.4,7.5,y)
    for(const a of [10.6,13,15.8,19.8,22.6,25])column(m,...at(g,a,43.4),.72,y+1,y+13,STONE,10);box(m,g,9.4,26.2,42,44.6,y+13,y+14.8,STONE);pediment(m,side(g),42.2,45,-26.6,-9,y+14.8,3.6,'lead',STONE,'relief',.5)
    for(let i=1;i<5;i++)box(m,g,8,27.6,42,46.6-i*.5,y-3,y+i*.25,STONE)
  },
  invalides:(m,y)=>{
    // The church of the soldiers, the gate to the esplanade under its round arch, and high pavilions at the corners.
    const f=frameAt(-2002,0,3.2);wing(m,f,[-13.4,13.4,6,70],y,[[11,LATTICE]],{roof:'hip',rise:3,bay:6.4});wing(m,f,[-7.6,7.6,4,76],y+10,[[12.4,LATTICE]],{roof:'hip',rise:13,bay:6.4})
    for(const r of [[-97.4,-79.6,-126,-108],[81.6,103.4,-122.4,-104]])wing(m,f,r,y,[[5.4],[5],[4.6]],{roof:'high',rise:8.4,dormers:5,stacks:12})
    const g=back(f),c=move(g,-6,0),[b,w]=[121.6,15],p=(u,v,q)=>put(c,u,v,q);box(m,c,-w,w,108,b,y-skirt,y+15.6,STONE,'slate',FRENCH,4.6,5.2,y);for(const a of [-13.6,-10.4,-7.2,7.2,10.4,13.6])box(m,c,a-.6,a+.6,b,b+.7,y,y+15.6,STONE)
    pane(m,c,-5.6,5.6,b+.3,y,y+13.4,STONE,ARCADE);for(let k=0;k<10;k++){const u=-w+2*w*k/10,v=-w+2*w*(k+1)/10,r=e=>y+15.6+7.4*Math.sqrt(1-(e/w)**2*.999);m.quad(p(u,b+.8,y+15.5),p(v,b+.8,y+15.5),p(v,b+.8,r(v)),p(u,b+.8,r(u)),STONE);m.quad(p(u,b+.8,r(u)),p(v,b+.8,r(v)),p(v,108,r(v)),p(u,108,r(u)),'slate');m.quad(p(u*.86,b+.95,y+16),p(v*.86,b+.95,y+16),p(v*.86,b+.95,y+16+(r(v)-y-15.6)*.8),p(u*.86,b+.95,y+16+(r(u)-y-15.6)*.8),'relief')}
  },
  royal:(m,y)=>{
    const f=frameAt(-220,-850,18.8);wing(m,f,[-20,34,28.6,40.4],y,[[6.6,ARCADE],[6.4],[4.4,CASEMENT]],{roof:'broken',rise:7,posts:[1,3],dormers:6,stacks:18});step(m,back(f),-7,8,-28.6,1.4,y,y+18)
  }
}
