import {ShapeUtils,Vector2} from 'three'
import text from './towns/heidelberg.js'
import {lids,mask} from './town.js'
import {arc,ASHLAR,at,DARK,FACADE,frame,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,TILES,WATER,WOOD} from './kit.js'

// The old town of Heidelberg below its castle, for every phase of the castle. Ground, river and the houses since the rebuilding after 1693 are
// measured, see scripts/heidelberg_town.py; the houses before the fire are made up along the old lanes. Walls, bridges and churches are drawn here.
const RIVER=-89.6,EVER=1e4,GREENS=['#4a6233','#435b2f','#506939','#3d532c'],WOOD_='#476030',RED='#a9705f',PALE='#c8a08c',OLDTILE='#7a5045',COPPER='#55605e'
const BURNT=1693,BUILT=1698,WALLED=1392

let read_
/** The file of towns/: numbers as bytes, seven bits each. Read once, when the castle is opened. */
function read(){
  if(read_)return read_
  const raw=atob(text),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));let i=0
  const next=()=>{let v=0,by=1,b;do{b=bytes[i++];v+=(b&127)*by;by*=128}while(b>127);return v%2?-(v+1)/2:v/2}
  const times=f=>Array.from({length:next()},f),U=.2
  const ring=unit=>{let x=0,z=0;return times(()=>{x+=next();z+=next();return [x*unit,z*unit]})}
  const [step,west,north,wide,deep]=[next(),next(),next(),next(),next()];let last=0
  const heights=Float32Array.from({length:wide*deep},()=>(last+=next())*U)
  const river=times(()=>times(()=>ring(.5))),woods=times(()=>times(()=>ring(1)))
  const measured=()=>{let x=0,z=0;return times(()=>{
    x+=next();z+=next();const base=next(),n=next(),q=[x,z,base]
    const points=Array.from({length:n},()=>{q[0]+=next();q[1]+=next();q[2]+=next();return q.map(v=>v*U)})
    return {base:base*U,points,roofs:times(()=>times(next)),walls:times(()=>[next(),next()])}
  })}
  const old=measured(),near=measured(),late=measured()
  const plain=()=>{let x=0,z=0;return times(()=>{x+=next();z+=next();return {x:x*U,z:z*U,long:next()*U,wide:next()*U,turn:next(),eaves:next()*U,rise:next()*U,base:next()*U}})}
  const core=plain(),suburb=plain(),east=plain(),beyond=plain(),lines=()=>times(()=>ring(U))
  return read_={step,west,north,wide,deep,heights,river,woods,old,near,late,core,suburb,east,beyond,inner:lines(),outer:lines()}
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
/** The ground of the town: every 20 m from the official scan. Under the castle its own closer grid counts, far off that of the satellite. */
function level(x,z,natural){
  const {step,west,north,wide,deep,heights}=read(),u=(x-west)/step,v=(z-north)/step
  const on=smooth((Math.max(Math.abs(x),Math.abs(z))-195)/45)*smooth(Math.min(u,v,wide-1-u,deep-1-v)/5)
  if(!on)return natural
  const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>heights[(j+q)*wide+i+p]
  return natural*(1-on)+on*((g(0,0)*(1-a)+g(1,0)*a)*(1-b)+(g(0,1)*(1-a)+g(1,1)*a)*b)
}

/** Puts the town below the castle: castle holds what surveyed() of survey.js takes. */
export function aboveTown(castle){
  let wet,built
  const inTown=(x,z)=>{
    if(!built){built=new Set;const {old,late,core,suburb,east}=read(),add=(x,z)=>{const i=Math.floor(x/16),j=Math.floor(z/16);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)built.add((i+a)*4096+j+b)};for(const h of [...old,...late])add(...h.points[0]);for(const h of [...core,...suburb,...east])add(h.x,h.z)}
    return built.has(Math.floor(x/16)*4096+Math.floor(z/16))
  }
  return {
    wide:22,...castle,land:level,clear:(x,z)=>(wet||=mask(read().river,4)).inside(x,z)||Math.max(Math.abs(x),Math.abs(z))>190&&inTown(x,z)||z<-245||!!castle.clear?.(x,z),
    more(k,ground,p,data){castle.more?.(k,ground,p,data);town(k,ground,p,data)}
  }
}

function town(k,ground,p,data){
  const d=read(),lid=lids(k),chance=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)}
  const loose=(from,to,ink,kind,draw)=>k.using({span:[from,to],ink,kind,loose:true},draw),dark=(x,z)=>ground(x,z)
  // ---- river and woods
  loose(-EVER,EVER,'#546a62',WATER,()=>lid(d.river[0],RIVER));for(const a of d.river.slice(1)){loose(-EVER,1927,'#546a62',WATER,()=>lid(a,RIVER));loose(1928,EVER,'#546a62',WATER,()=>lid(a,RIVER+2.6))}
  // The weir of 1928 at the end of the lower water.
  k.using({span:[1928,EVER],ink:'#a59a8c',kind:ASHLAR,loose:true},()=>{const a=[110,-612],b=[164,-496],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958);k.box(f,l,4,RIVER-3,RIVER+2.9,{under:false});for(let i=0;i<4;i++)k.box(frame(...at(f,-l/2+l*i/3,0),f.turn),5,13,RIVER-3,RIVER+10,{under:false})})
  const wood=mask(d.woods,6),size=27,known=new Map,lump=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)}
  const tree=(i,j)=>{
    const key=i*4096+j;let q=known.get(key)
    if(!q){const x=(i+lump(i,j)*.7)*size,z=(j+lump(j,i+9)*.7)*size,on=wood.inside(x,z)&&Math.max(Math.abs(x),Math.abs(z))>252;known.set(key,q={at:[x,ground(x,z)+(on?14+lump(i+3,j)*5:-2),z],on})}
    return q
  }
  const slope=(i,j)=>{const q=tree(i,j),[a,b,c,e]=[tree(i-1,j),tree(i+1,j),tree(i,j-1),tree(i,j+1)].map(q=>q.at),x=(a[1]-b[1])/(b[0]-a[0]),z=(c[1]-e[1])/(e[2]-c[2]),l=Math.hypot(x,1,z);return q.m||=[x/l,1/l,z/l]}
  const n=Math.ceil(1400/size),leaf=[]
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){const c=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]],q=c.map(v=>tree(...v));if(q.some(v=>v.on))leaf.push([q.map(v=>v.at),c.map(v=>slope(...v))])}
  k.using({ink:WOOD_,kind:LEAVES,loose:true},()=>{for(const [q,m] of leaf)k.quad(...q,null,m)})

  // ---- streets and yards between the houses, in squares on the slope
  const cell=14,paved=(from,to,ink,places,known)=>loose(from,to,ink,PLAIN,()=>{
    const cells=new Set;for(const [x,z] of places){const i=Math.floor(x/cell),j=Math.floor(z/cell);for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])cells.add(`${i+a},${j+b}`)}
    for(const c of cells){
      const [i,j]=c.split(',').map(Number),q=(a,b)=>[(i+a)*cell,ground((i+a)*cell,(j+b)*cell)+.3,(j+b)*cell],v=[q(0,1),q(1,1),q(1,0),q(0,0)]
      if(known.has(c)||v.some(r=>r[1]<RIVER+1.2)||Math.max(...v.map(r=>r[1]))-Math.min(...v.map(r=>r[1]))>5||Math.max(Math.abs(v[3][0]),Math.abs(v[3][2]))<205&&Math.max(Math.abs(v[1][0]),Math.abs(v[1][2]))<205)continue
      known.add(c);k.quad(...v)
    }
  })
  const done=new Set,spot=h=>h.points?h.points[0]:[h.x,h.z],flat=h=>h.points?[h.points[0][0],h.points[0][1]]:spot(h)
  // The squares and the ground round the churches belong to it.
  const squares=[[-409,-167,40,20],[-345,-165,25,18],[-275,-170,18,20],[-560,-22,34,46],[-640,-50,34,26],[-965,-32,20,30],[-180,-200,36,22]].flatMap(([x,z,a,b])=>[-1,-.5,0,.5,1].flatMap(i=>[-1,-.5,0,.5,1].map(j=>[x+a*i,z+b*j])))
  paved(-EVER,EVER,'#8b806c',[...d.core.map(flat),...squares.filter(q=>q[0]>-700)],done);paved(WALLED,EVER,'#8b806c',d.suburb.map(flat),done);paved(-EVER,EVER,'#8b806c',d.east.map(flat),done);paved(BUILT,EVER,'#8b806c',[...d.old,...d.late].map(flat),done)

  // The quay road of the late 19th century, with its wall to the river.
  const shore=d.river[0][0],turnOf=shore.reduce((sum,[x,z],i)=>{const [u,v]=shore[(i+1)%shore.length];return sum+x*v-u*z},0)>0?1:-1
  const bank=shore.filter((a,i)=>[[a,shore[(i+1)%shore.length]],[shore.at(i-1),a]].some(([p,q])=>(p[0]-q[0])*turnOf>.5*Math.hypot(q[0]-p[0],q[1]-p[1]))&&a[0]>-1700&&a[0]<150).sort((a,b)=>a[0]-b[0])
    .filter((a,i,all)=>!i||a[0]-all[i-1][0]>6)
  const edge=(i,out,up)=>{const [x,z]=bank[i],a=bank[Math.max(0,i-1)],b=bank[Math.min(bank.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(a[1]-b[1])/l,v=(b[0]-a[0])/l;return [x+u*out,up??Math.max(RIVER+2.4,ground(x+u*14,z+v*14)+.3),z+v*out]}
  for(let i=1;i<bank.length;i++){
    const [m,s,low]=[0,15,0].map((out,j)=>[i-1,i].map(q=>edge(q,out,j===2?RIVER-1:undefined)))
    loose(1890,EVER,'#9d8877',RUBBLE,()=>k.quad(low[1],low[0],m[0],m[1]));loose(1890,EVER,'#7f7a72',PAVING,()=>k.quad(m[0],s[0],s[1],m[1]))
  }

  // ---- houses measured roof by roof
  const WALLS=['#e2d8c4','#d9c7a4','#e6dfd0','#cfae92','#d6bf98','#c9a08a','#dfd6c6','#c8bfae'],ROOFS=[['#86564a',TILES],['#784e44',TILES],['#8d5d4d',TILES],['#6d4a41',TILES]],FLAT=[['#5d5f63',SLATE],['#6d6964',SLATE]]
  function measured(list,from,to,seed){list.forEach(({base,points,roofs,walls},n)=>{
    const pick=(list,i)=>list[Math.floor(chance(seed+n*3+i)*list.length)],eaves=Math.min(...points.map(q=>q[2])),top=Math.max(...points.map(q=>q[2]))
    loose(from,to,pick(WALLS,0),FACADE,()=>{for(const [i,j] of walls){
      const a=points[i],b=points[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]),low=base-.8,rows=y=>(y-base)/3.1,bays=l<2.6?0:Math.max(1,Math.round(l/2.7))
      k.quad([a[0],low,a[1]],[b[0],low,b[1]],[b[0],b[2],b[1]],[a[0],a[2],a[1]],[[0,-.25],[bays,-.25],[bays,Math.round(rows(b[2]))],[0,Math.round(rows(a[2]))]])
    }})
    const [ink,kind]=pick(top-eaves<1?FLAT:ROOFS,1)
    loose(from,to,ink,kind,()=>{for(const f of roofs){
      const r=f.map(i=>points[i]);let x=0,y=0,z=0;r.forEach((a,i)=>{const b=r[(i+1)%r.length];x+=(a[2]-b[2])*(a[1]+b[1]);y+=(a[1]-b[1])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[2]+b[2])})
      const l=Math.hypot(x,z)||1,ux=z/l,uz=-x/l,uv=l>Math.abs(y)*.03?q=>[q[0]*ux+q[2]*uz,q[1]*1.25]:q=>[q[0],q[2]]
      for(const t of r.length<4?[[0,1,2]]:ShapeUtils.triangulateShape(r.map(q=>new Vector2(q[0],q[1])),[])){
        const v=t.map(i=>[r[i][0],r[i][2],r[i][1]]),up=(v[1][2]-v[0][2])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][2]-v[0][2])>0,w=up?v:[v[0],v[2],v[1]]
        k.tri(...w,w.map(uv))
      }
    }})
  })}
  measured(d.old,BUILT,EVER,1);measured(d.near,BUILT,1799,5);measured(d.late,1890,EVER,9)

  // ---- plain houses: gables to the lane, steep roofs
  const HALF=['#d9cdb6','#cbb794','#dcd3c1','#bfa27f','#c7b08c','#b89a80']
  const both=q=>{k.polygon(q);k.polygon([...q].reverse())}
  function plain(list,from,to,seed,{walls=HALF,roofs=ROOFS,ruin}={}){list.forEach((h,n)=>{
    const f=frame(h.x,h.z,h.turn),c=(a,b,y)=>{const q=at(f,a,b);return [q[0],y,q[1]]},a=h.long/2,b=h.wide/2,pick=(list,i)=>list[Math.floor(chance(seed+n*3+i)*list.length)],low=h.base-.8
    const top=ruin?h.base+h.eaves*(.5+chance(seed+n)*.5):h.base+h.eaves,rows=Math.max(1,Math.round((top-h.base)/2.9)),bays=l=>Math.max(1,Math.round(l/2.4)),wall=(p,q,l)=>k.quad(c(...p,low),c(...q,low),c(...q,top),c(...p,top),[[0,-.25],[bays(l),-.25],[bays(l),rows],[0,rows]])
    // After a fire the gables stand longest, without floors or roof.
    if(ruin)return loose(from,to,'#8a7565',RUBBLE,()=>{for(const s of [-1,1]){const high=h.rise*(.25+chance(seed+n*5+s)*.75),q=[c(s*a,s*b,low),c(s*a,-s*b,low),c(s*a,-s*b,top),c(s*a,0,top+high),c(s*a,s*b,top)];both(q)}for(const s of [-1,1]){const y=top-(top-low)*chance(seed+n*7+s)*.8;both([c(-a,s*b,low),c(a*.9,s*b,low),c(-a,s*b,y)])}})
    loose(from,to,pick(walls,0),FACADE,()=>{
      wall([-a,-b],[-a,b],h.wide);wall([a,b],[a,-b],h.wide);wall([-a,b],[a,b],h.long);wall([a,-b],[-a,-b],h.long)
      for(const s of [-1,1])k.tri(c(s*a,s*b,top),c(s*a,-s*b,top),c(s*a,0,top+h.rise),[[0,rows],[bays(h.wide),rows],[bays(h.wide)/2,rows]])
    })
    const [ink,kind]=pick(roofs,1),o=.3,drop=o*h.rise/b,slant=Math.hypot(b,h.rise)
    loose(from,to,ink,kind,()=>{for(const s of [-1,1]){const q=[c(-s*(a+o),s*(b+o),top-drop),c(s*(a+o),s*(b+o),top-drop),c(s*(a+o),0,top+h.rise),c(-s*(a+o),0,top+h.rise)];k.quad(...q,[[0,0],[h.long,0],[h.long,slant],[0,slant]])}})
  })}
  plain(d.core,-EVER,BURNT-1,1);plain(d.east,-EVER,BURNT-1,2);plain(d.suburb,WALLED,BURNT-1,3);plain(d.beyond,1900,EVER,4,{walls:WALLS})
  // Burned: a part of the walls still stands.
  const left=list=>list.filter((_,i)=>i%5===0);plain([...left(d.core),...left(d.suburb),...left(d.east)],BURNT,BUILT-1,5,{ruin:true})

  // ---- walls and gates
  function wall(lines,from,to,high){for(const line of lines){
    let since=0
    for(let i=0;i<line.length-1;i++){
      const [a,b]=[line[i],line[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958,m=Math.max(1,Math.round(l/26)),on=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
      for(let j=0;j<m;j++){
        const e=[on(j/m),on((j+1)/m)].map(q=>dark(...q)),y=(e[0]+e[1])/2+high;k.using({span:[from,to],ink:'#a08672',kind:RUBBLE,loose:true},()=>k.box(frame(...on((j+.5)/m),turn),l/m+.6,1.7,Math.min(...e)-2,y,{under:false}))
        since+=l/m
        if(since>75){since=0;tower(...on((j+1)/m),turn,from,to,7,high+5)}
      }
    }
  }}
  function tower(x,z,turn,from,to,w,high,{round,hat=6,ink='#a88a76',roof=['#5d4d49',SLATE],foot=dark(x,z)}={}){
    const ring=round?arc(x,z,w/2,0,360,12):rect(frame(x,z,turn),w,w)
    k.using({span:[from,to],ink,kind:RUBBLE,loose:true},()=>k.solid(ring,foot-3,foot+high,{under:false}))
    loose(from,to,...roof,()=>{const r=w*(round?.56:.76),m=round?12:4,f=frame(x,z,turn);if(round)k.cone(x,z,r,0,foot+high,foot+high+hat,m,{under:false});else{const e=rect(f,w+.8,w+.8),t=[x,foot+high+hat,z];e.forEach((a,i)=>{const b=e[(i+1)%4];k.tri([b[0],foot+high-.1,b[1]],[a[0],foot+high-.1,a[1]],t,[[0,0],[w,0],[w/2,hat]])})}})
  }
  wall(d.inner,-EVER,BURNT-1,7);wall(d.outer,WALLED,BURNT-1,6.5)
  // Gates on the long street: a tower with a way through it, shown as a dark arch.
  const gate=(x,z,turn,from,to,w,high,o)=>{tower(x,z,turn,from,to,w,high,o);const f=frame(x,z,turn),y=dark(x,z);loose(from,to,'#241f1c',DARK,()=>{for(const s of [-1,1]){const c=(a,h)=>{const q=at(f,s*(w/2+.06),a*s);return [q[0],y+h,q[1]]};k.polygon([c(-1.7,0),c(1.7,0),c(1.7,3.2),c(1,4.4),c(0,4.9),c(-1,4.4),c(-1.7,3.2)])}})}
  gate(-695,-74,80,-EVER,1713,10,20,{hat:9});gate(-695,-74,80,1714,1827,10,24,{hat:5,roof:[COPPER,SLATE]});gate(-1602,-5,70,WALLED,1743,11,21,{hat:10});gate(-37,-245,60,-EVER,BURNT-1,9,17,{hat:8});gate(-1602,-5,70,1752,1856,13,12,{hat:4,ink:'#c9a592'})
  // The corner tower that still stands.
  tower(-624,54,0,-EVER,EVER,9.5,21,{hat:5,roof:[OLDTILE,TILES]})

  // ---- Marstall: the arsenal on the river, about 1510, with towers at its corners
  loose(1510,BURNT-1,'#b98f7d',FACADE,()=>k.solid(rect(frame(-785,-274,79),112,15),dark(-785,-262)-6,-75,{under:false}));k.using({span:[1510,BURNT-1],ink:OLDTILE,kind:TILES,loose:true},()=>k.roof(frame(-785,-274,79),112,15,-75,9,{gable:{ink:'#b98f7d',kind:RUBBLE}}))
  for(const [x,z] of [[-843,-263],[-727,-285],[-832,-181],[-718,-206]])tower(x,z,0,1510,BURNT-1,9,15,{round:true,hat:8,foot:-86})
  loose(1590,BURNT-1,'#c6a390',FACADE,()=>k.solid(rect(frame(-775,-194,77),105,17),-88,-71,{under:false}));k.using({span:[1590,BURNT-1],ink:OLDTILE,kind:TILES,loose:true},()=>k.roof(frame(-775,-194,77),105,17,-71,13,{gable:{ink:'#c6a390',kind:PLASTER}}))

  // ---- churches
  const stone={ink:RED,kind:ASHLAR,loose:true},span=(from,to)=>({span:[from,to]})
  /** A long house from a to b metres along the frame, with tall windows and a steep roof. */
  function nave(f,a,b,w,foot,eaves,rise,from,to,{ink=RED,roof=[OLDTILE,TILES],hip=0,every=6.5,kind='pointed',wide=1.9,flatTop}={}){
    const g=frame(...at(f,(a+b)/2,0),f.turn),l=b-a,m=Math.max(1,Math.floor(l/every)),h=(eaves-foot)*.55,openings=[-1,1].flatMap(s=>Array.from({length:m},(_,i)=>[at(g,-l/2+l*(i+.5)/m,s*w/2),foot+(eaves-foot)*.24,kind,wide,h,.35,'pane']))
    k.using({...stone,ink,...span(from,to)},()=>k.solid(rect(g,l,w),foot-3,eaves,{openings,under:false}))
    k.using({ink:roof[0],kind:roof[1],loose:true,...span(from,to)},()=>flatTop?(k.roof(g,l,w,eaves,rise*1.5,{hip:hip||w*.3,over:.4})):k.roof(g,l,w,eaves,rise,{hip,over:.4,gable:{ink,kind:ASHLAR}}))
  }
  /** Drums on each other: [half width, height above the foot below, corners], then a hood of cones [[radius, height]...]. */
  function steeple(x,z,turn,foot,floors,hood,from,to,ink=RED,roof=[COPPER,SLATE]){
    let y=foot-3
    k.using({...stone,ink,...span(from,to)},()=>{for(const [r,top,corners] of floors){const ring=corners===4?rect(frame(x,z,turn),r*2,r*2):arc(x,z,r*1.06,turn+22.5,turn+382.5,8),far=foot+top,open=[0,90,180,270].map(a=>[a+turn,far-7,'pointed',Math.min(1.9,r*.55),5,.5]);k.solid(ring,y,far,{openings:far-y>9?open:[],under:false});y=far-.01}})
    k.using({ink:roof[0],kind:roof[1],loose:true,...span(from,to)},()=>{for(let i=0;i<hood.length-1;i++)k.cone(x,z,hood[i][0],hood[i+1][0],foot+hood[i][1],foot+hood[i+1][1],12,{under:!i,over:i===hood.length-2})})
  }
  const small=(x,z,turn,l,w,from,to)=>{const f=frame(x,z,turn),y=dark(x,z);nave(f,-l/2,l/2,w,y,y+10,w*.62,from,to,{every:5.5,wide:1.3});const [a,b]=at(f,l*.1,0);loose(from,to,...[COPPER,SLATE],()=>{k.box(frame(a,b,turn),1.8,1.8,y+9+w*.6,y+13+w*.6);k.cone(a,b,1.6,0,y+13+w*.6,y+19+w*.6,8)})}
  // Holy Spirit: choir 1398 to 1411, nave to 1441, tower to 1544; steep roof before the fire, broken roof and hood after 1709.
  const H=frame(-409,-167,86),F=-83;small(-405,-167,86,34,12,-EVER,1397)
  nave(H,3,32,18,F,-62,12,1398,BURNT-1,{hip:7});nave(H,-31,3,25,F,-62,16,1441,BURNT-1);nave(H,-31,3,25,F,-62,9,BUILT,EVER,{flatTop:true});nave(H,3,32,18,F,-62,8,BUILT,EVER,{hip:8,flatTop:true})
  k.using({...stone,ink:'#8d6a5d',...span(BURNT,BUILT-1)},()=>{k.solid(rect(frame(...at(H,-14,0),86),34,25),F-3,-64,{holes:[rect(frame(...at(H,-14,0),86),31.6,22.6)],under:false});k.solid(rect(frame(...at(H,17.5,0),86),29,18),F-3,-63,{holes:[rect(frame(...at(H,17.5,0),86),26.6,15.6)],under:false})})
  const T=at(H,-30,0);steeple(...T,86,F,[[6,24,4]],[[7.6,24],[0,33]],1441,1543,RED,[OLDTILE,TILES]);steeple(...T,86,F,[[6,38,4],[5,55,8]],[[5.8,55],[5.4,59],[2,62],[2,66],[2.3,66],[0,74]],1544,BURNT-1);steeple(...T,86,F,[[6,38,4],[5,55,8]],[[4.9,55],[4.9,55.2]],BURNT,BUILT+10,'#8d6a5d',['#3a322e',DARK]);steeple(...T,86,F,[[6,38,4],[5,55,8]],[[5.9,55],[6,57],[4.6,61],[2.4,63.5],[2.2,69],[2.9,70],[2,73],[.3,76],[.1,82]],BUILT+11,EVER)
  // St Peter: Gothic from 1496, spire of 1870.
  const S=frame(-671,142,90),G=-76;nave(S,-22,28,17,G,-64,11,-EVER,BURNT-1,{hip:4});nave(S,-22,28,17,G,-65.5,8,BUILT,1863,{hip:4});nave(S,-22,28,19,G,-66,9.5,1866,EVER,{hip:3,roof:['#6a6f74',SLATE]});steeple(...at(S,-26,0),90,G,[[4,22,4]],[[4.6,22],[0,36]],-EVER,BURNT-1);steeple(...at(S,-26,0),90,G,[[4,22,4]],[[4.6,22],[3.6,25],[1.2,27],[1.2,29],[0,32]],BUILT,1863);steeple(...at(S,-26,0),90,G,[[4,24,4],[3.4,32,8]],[[3.9,32],[0,56]],1866,EVER,RED,['#7d8486',SLATE])
  // Jesuits 1759, tower 1872. Providence 1661 and 1721.
  const J=frame(-551.5,-22,176.8),Y=-80.6;nave(J,-33,26,27,Y,-61,13,1759,EVER,{ink:PALE,kind:'round',hip:0,roof:['#646a70',SLATE],every:9,wide:2.6});steeple(-549.7,8,176.8,Y,[[4.6,44,4],[3.9,54,8]],[[4.6,54],[4.4,57],[2,62],[1.9,66],[0,75]],1872,EVER,PALE)
  const V=frame(-965,-32,170.5),W=-83;for(const [a,b] of [[1661,BURNT-1],[1700,EVER]])nave(V,-17,18,16,W,-70,6,a,b,{ink:PALE,kind:'round',hip:3,every:7,wide:1.8});steeple(...at(V,-19,0),170.5,W,[[3.3,24,4],[2.8,32,8]],[[3.6,32],[3.2,35],[1.3,38],[1.2,41],[0,47]],1721,EVER,PALE)
  // Monasteries, only as plain churches where they stood.
  small(-171,-200,78,42,11,-EVER,BURNT-1);small(-171,-200,78,42,11,BUILT,1803);small(-632,-36,82,40,12,-EVER,BURNT-1);small(-1275,-117,76,38,11,1476,1622)
  // The New University hides the Witches’ Tower from the river; Karl's Gate of 1781 stands alone.
  k.using({span:[1781,EVER],ink:'#b98d7c',kind:ASHLAR,loose:true},()=>{const f=frame(181,-391,128),y=dark(181,-391),c=[[-7,y-2],[-2.6,y-2],[-2.6,y+6],[-1.8,y+7.8],[0,y+8.6],[1.8,y+7.8],[2.6,y+6],[2.6,y-2],[7,y-2],[7,y+13],[-7,y+13]];k.plate(frame(181,-391,38),c,[],9);k.box(frame(181,-391,38),9,8,y+13,y+15);for(const s of [-8,8]){const q=at(frame(181,-391,38),s,0);k.cone(...q,2.7,2.7,y-2,y+15,12);k.cone(...q,2.9,0,y+15,y+18,12)};void f})

  // ---- the bridges: piers, then what lay on them
  const PIERS=[-329.5,-357,-384.3,-411.8,-439,-466,-491],SOUTH=-306,NORTH=-514,xOf=z=>-414.2+(z+306)*.0288,B=frame(xOf(-410),-410,358.35)
  const pier=(z,r,top,ink,from,to)=>k.using({span:[from,to],ink,kind:ASHLAR,loose:true},()=>{const x=xOf(z);k.solid([[x-8,z],[x-4.5,z-r],[x+4.5,z-r],[x+8,z],[x+4.5,z+r],[x-4.5,z+r]],RIVER-3,top,{under:false})})
  for(const z of PIERS){pier(z,2.6,-84,'#a48c7a',-EVER,1784);pier(z,2.4,-85.4,'#b08876',1788,EVER)}
  const way=(from,to,w,y0,y1,ink,kind)=>loose(from,to,ink,kind,()=>k.solid(rect(frame(xOf(-410),-410,B.turn),208,w),y0,y1))
  const WOODS='#7a6148',MID=[[-EVER,1565],[1708,1784]]
  for(const [a,b] of MID){way(a,b,6,-84,-83.2,WOODS,WOOD);for(const s of [-2.9,2.9])loose(a,b,WOODS,WOOD,()=>k.solid(rect(frame(...at(B,0,s),B.turn),208,.25),-83.2,-82.1))}
  // 1566 to 1689: a roofed way with a tower towards Neuenheim, after Merian.
  way(1566,1688,6.6,-84,-80,'#8a7157',WOOD);loose(1566,1688,OLDTILE,TILES,()=>k.roof(B,208,6.6,-80,3.6,{over:.5,gable:{ink:WOODS,kind:WOOD}}));tower(xOf(-466),-466,B.turn,1566,1688,9,23,{foot:-86,hat:9})
  // 1788: nine arches of stone, the deck rises to the middle.
  k.using({span:[1788,EVER],ink:'#b98a77',kind:ASHLAR,loose:true},()=>{
    const deck=u=>-78.6-Math.abs(u/104)**1.8*4,u=z=>-(z+410),ends=[SOUTH,...PIERS,NORTH].map(u),low=[]
    for(let i=0;i<ends.length-1;i++){const a=ends[i]+(i?2.2:.6),b=ends[i+1]-(i<ends.length-2?2.2:.6),r=(b-a)/2,foot=-86.6,top=deck((a+b)/2)-1.7;for(let j=0;j<=8;j++){const t=j/8*Math.PI;low.push([(a+b)/2-Math.cos(t)*r,foot+Math.sin(t)*(top-foot)])}}
    const top=Array.from({length:13},(_,i)=>{const v=104-i*208/12;return [v,deck(v)]}),shape=(up)=>[[-104,-90],...low.flatMap((q,i)=>i%9===0&&i?[[q[0]-2.2,-90],q]:[q]),[104,-90],...top.map(([v,y])=>[v,y+up])]
    k.plate(B,shape(0),[],8.4)
    for(const s of [-4,4]){const rail=[...top.map(([v,y])=>[v,y+1.1]),...top.map(([v,y])=>[v,y-.2]).reverse()];k.plate(frame(...at(B,0,s),B.turn),rail,[],.4)}
  })
  // Its two statues, the elector and Minerva.
  k.using({span:[1790,EVER],ink:'#b9a08c',kind:PLAIN,loose:true},()=>{for(const [z,s] of [[-357,-5.6],[-439,5.6]]){const [x,q]=at(B,-(z+410),s);k.box(frame(x,q,B.turn),2.4,2.4,-86,-75.5);k.cone(x,q,.75,.35,-75.5,-72.6,8);k.cone(x,q,.32,.2,-72.7,-72,8)}})
  // The gate: two round towers, pointed roofs before the fire, baroque hoods since 1711.
  const gateway=(from,to,hood,ink='#d8cbb9')=>{for(const x of [-420.2,-408.6]){k.using({span:[from,to],ink,kind:PLASTER,loose:true},()=>k.solid(arc(x,-302.6,3,0,360,14),-91,-64,{under:false,openings:[180,0].flatMap(a=>[-80,-71].map(y=>[a,y,'slit',.4,1.6]))}));if(hood)loose(from,to,...hood[0],()=>{for(let i=1;i<hood.length-1;i++)k.cone(x,-302.6,hood[i][0],hood[i+1][0],-64+hood[i][1],-64+hood[i+1][1],14)})}
    k.using({span:[from,to],ink,kind:PLASTER,loose:true},()=>{const f=frame(-414.4,-302.6,90);k.plate(f,[[-3.4,-86],[-2.1,-86],[-2.1,-80.5],[-1.4,-79],[0,-78.4],[1.4,-79],[2.1,-80.5],[2.1,-86],[3.4,-86],[3.4,-70],[-3.4,-70]],[],5)});if(hood)loose(from,to,OLDTILE,TILES,()=>k.roof(frame(-414.4,-302.6,90),7,5.6,-70,3.4,{over:.2,gable:{ink,kind:PLASTER}}))}
  gateway(1470,BURNT-1,[['#5d5550',SLATE],[3.6,0],[0,11]]);gateway(BURNT,1708,null,'#8d7a6c');gateway(1709,EVER,[[COPPER,SLATE],[3.7,0],[3.8,1.2],[2.9,3.6],[1.4,4.8],[1.3,7],[1.7,7.3],[.9,9],[.15,9.8],[.05,12]])

  // ---- gardens of the suburb, and trees by the river
  const spots=[...d.suburb];for(let i=0;i<45;i++){const h=spots[Math.floor(chance(i+.4)*spots.length)],x=h.x+(chance(i)-.5)*46,z=h.z+(chance(i+77)-.5)*46;if(ground(x,z)>RIVER+3&&!spots.some(o=>Math.hypot(o.x-x,o.z-z)<8.5))k.using({span:[-EVER,BUILT-1]},()=>p.tree(x,z,{h:6+chance(i+5)*4,kind:'round',ink:GREENS[i%4]}))}
}
