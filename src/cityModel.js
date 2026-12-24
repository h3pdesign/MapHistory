import {ShapeUtils,Vector2} from 'three'

// Simple volumes for a city in 3D, drawn from the outlines of its plan. Everything is in metres: x to the east, z to the
// south, y up. All parts go into one list of triangles, so that a whole city needs only a few draw calls. The pattern of
// a wall or roof comes from the shader in cityView.js, by the third number of `pattern`:
export const PLAIN=0,WINDOWS=1,ARCADE=2,TILES=3,OPEN=4,SEATS=5,COLUMNS=6
export const colours={marble:'#e6dcc6',seat:'#d2c7b0',stone:'#d8c9a9',brick:'#c08a63',plaster:'#e0c79f',tile:'#b0694a',bronze:'#a88a4a',lead:'#a9aca5',sand:'#dcc896',paving:'#d9cfb8',dark:'#6b5844',green:'#6d8750',water:'#4b8794',wood:'#8b6b48',gold:'#d9ad45',red:'#a9573c'}
// Colours of the screen as the amounts of light that the graphics card reckons with, from 0 to 255.
const light=v=>Math.round(255*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4))
const rgb=Object.fromEntries(Object.entries(colours).map(([k,v])=>[k,hex(v).map(light)]))
function hex(v){return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)}
const tau=Math.PI*2

export class Mesh{
  constructor(){this.count=0;this.parts=[];this.grow(3000)}
  // Number of triangles.
  get size(){return this.count/3}
  // Plain lists of numbers would need several times the memory.
  grow(n){
    for(const [name,Kind,width] of [['at',Float32Array,3],['normal',Int8Array,4],['colour',Uint8Array,4],['pattern',Float32Array,3]]){const next=new Kind(n*width);if(this[name])next.set(this[name]);this[name]=next}
    this.room=n
  }
  // Remembers which triangles belong to an item, so that a tap finds it.
  part(item,draw){
    const from=this.size
    draw()
    if(this.size>from)this.parts.push([from,this.size,item])
  }
  tri(a,b,c,ink,kind=PLAIN,s=[0,0],t=[0,0],u=[0,0]){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    const l=Math.hypot(x,y,z)
    if(l<1e-9)return
    x/=l;y/=l;z/=l
    const [r,g,h]=typeof ink==='string'?rgb[ink]:ink.linear??=ink.map(light)
    if(this.count+3>this.room)this.grow(Math.ceil(this.room*1.6))
    for(let k=0;k<3;k++){
      const i=this.count++,q=k===0?a:k===1?b:c,p=k===0?s:k===1?t:u
      this.at[i*3]=q[0];this.at[i*3+1]=q[1];this.at[i*3+2]=q[2]
      this.normal[i*4]=Math.round(x*127);this.normal[i*4+1]=Math.round(y*127);this.normal[i*4+2]=Math.round(z*127)
      this.colour[i*4]=r;this.colour[i*4+1]=g;this.colour[i*4+2]=h
      this.pattern[i*3]=p[0];this.pattern[i*3+1]=p[1];this.pattern[i*3+2]=kind
    }
  }
  // Corners counter-clockwise from the outside, the first two below. wide and high count bays or metres for the pattern.
  quad(a,b,c,d,ink,kind,wide=1,high=1,from=0){
    this.tri(a,b,c,ink,kind,[0,from],[wide,from],[wide,high])
    this.tri(a,c,d,ink,kind,[0,from],[wide,high],[0,high])
  }
}

// The smallest rectangle around a ring: its middle, the direction of its long side, length and width.
export function frame(ring){
  let best
  for(let i=0;i<ring.length;i++){
    const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],l=Math.hypot(bx-ax,bz-az)
    if(l<.5)continue
    const ux=(bx-ax)/l,uz=(bz-az)/l
    let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity
    for(const [x,z] of ring){const a=x*ux+z*uz,b=-x*uz+z*ux;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
    if(!best||(a1-a0)*(b1-b0)<best.area-.01)best={area:(a1-a0)*(b1-b0),ux,uz,a0,a1,b0,b1}
  }
  if(!best)return null
  const {ux,uz,a0,a1,b0,b1}=best,a=(a0+a1)/2,b=(b0+b1)/2,f={x:a*ux-b*uz,z:a*uz+b*ux,ux,uz,l:a1-a0,w:b1-b0}
  return f.l>=f.w?f:side(f)
}
// The same frame turned by a quarter, or to the other end.
export const side=f=>({...f,ux:-f.uz,uz:f.ux,l:f.w,w:f.l})
export const back=f=>({...f,ux:-f.ux,uz:-f.uz})
export const put=(f,a,b,y)=>[f.x+a*f.ux-b*f.uz,y,f.z+a*f.uz+b*f.ux]
export const inside=(ring,x,z)=>{
  let odd=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [ax,az]=ring[i],[bx,bz]=ring[j]
    if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd
  }
  return odd
}
export const area=ring=>ring.reduce((sum,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return sum+x*v-u*z},0)/2
const middle=ring=>{const n=ring.length;return ring.reduce(([a,b],[x,z])=>[a+x/n,b+z/n],[0,0])}
// The rings of the plan follow each other: a hole comes after the area it lies in.
export function areas(rings){
  const out=[]
  for(const ring of rings){
    const last=out.at(-1)
    if(last&&!last.holes.length&&inside(last.ring,...ring[0])&&inside(last.ring,...ring[ring.length>>1]))last.holes.push(ring)
    else out.push({ring,holes:[]})
  }
  return out
}

/* Parts */
export function box(m,f,a0,a1,b0,b1,y0,y1,wall,roof=wall,kind=PLAIN,bay=3,storey=3.4){
  const p=(a,b,y)=>put(f,a,b,y),wide=(b1-b0)/bay,long=(a1-a0)/bay,high=(y1-y0)/storey
  m.quad(p(a0,b1,y0),p(a1,b1,y0),p(a1,b1,y1),p(a0,b1,y1),wall,kind,long,high)
  m.quad(p(a1,b0,y0),p(a0,b0,y0),p(a0,b0,y1),p(a1,b0,y1),wall,kind,long,high)
  m.quad(p(a1,b1,y0),p(a1,b0,y0),p(a1,b0,y1),p(a1,b1,y1),wall,kind,wide,high)
  m.quad(p(a0,b0,y0),p(a0,b1,y0),p(a0,b1,y1),p(a0,b0,y1),wall,kind,wide,high)
  if(roof)m.quad(p(a0,b1,y1),p(a1,b1,y1),p(a1,b0,y1),p(a0,b0,y1),roof,PLAIN)
}
// A roof with its ridge along the first direction of the frame.
export function gable(m,f,a0,a1,b0,b1,y,rise,roof='tile',end='marble'){
  const p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,slope=Math.hypot((b1-b0)/2,rise),long=a1-a0
  m.quad(p(a0,b1,y),p(a1,b1,y),p(a1,mid,y+rise),p(a0,mid,y+rise),roof,TILES,long,slope)
  m.quad(p(a1,b0,y),p(a0,b0,y),p(a0,mid,y+rise),p(a1,mid,y+rise),roof,TILES,long,slope)
  m.tri(p(a1,b1,y),p(a1,b0,y),p(a1,mid,y+rise),end)
  m.tri(p(a0,b0,y),p(a0,b1,y),p(a0,mid,y+rise),end)
}
export function hip(m,f,a0,a1,b0,b1,y,rise,roof='tile'){
  const p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,in_=(b1-b0)/2,slope=Math.hypot(in_,rise),l=p(a0+in_,mid,y+rise),r=p(a1-in_,mid,y+rise)
  m.quad(p(a0,b1,y),p(a1,b1,y),r,l,roof,TILES,a1-a0,slope)
  m.quad(p(a1,b0,y),p(a0,b0,y),l,r,roof,TILES,a1-a0,slope)
  m.tri(p(a1,b1,y),p(a1,b0,y),r,roof,TILES,[0,0],[b1-b0,0],[in_,slope])
  m.tri(p(a0,b0,y),p(a0,b1,y),l,roof,TILES,[0,0],[b1-b0,0],[in_,slope])
}
// A round body whose radius goes from r0 below to r1 above.
export function drum(m,x,z,r0,r1,y0,y1,ink,n=16,kind=PLAIN,bays=n,storeys=1){
  for(let i=0;i<n;i++){
    const a=i/n*tau,b=(i+1)/n*tau,p=(t,r,y)=>[x+r*Math.cos(t),y,z-r*Math.sin(t)]
    if(r1<.01)m.tri(p(a,r0,y0),p(b,r0,y0),[x,y1,z],ink)
    else m.quad(p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),ink,kind,bays/n,storeys)
  }
}
export function disc(m,x,z,r,y,ink,n=16){
  for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;m.tri([x,y,z],[x+r*Math.cos(a),y,z-r*Math.sin(a)],[x+r*Math.cos(b),y,z-r*Math.sin(b)],ink)}
}
export function dome(m,x,z,r,y,rise,ink='lead',n=24,oculus=0){
  const steps=6,at=i=>{const t=i/steps*(1-oculus)*Math.PI/2;return [r*Math.cos(t),y+rise*Math.sin(t)]}
  for(let i=0;i<steps;i++){const [a,ya]=at(i),[b,yb]=at(i+1);drum(m,x,z,a,b,ya,yb,ink,n)}
}
export function column(m,x,z,r,y0,y1,ink='marble',n=6){drum(m,x,z,r,r*.86,y0,y1,ink,n)}
export function extrude(m,{ring,holes},y0,y1,wall,roof=wall,kind=PLAIN,bay=3,storey=3.4){
  const walls=(r,out)=>{
    const line=area(r)<0===out?r:[...r].reverse()
    for(let i=0;i<line.length;i++){
      const [ax,az]=line[i],[bx,bz]=line[(i+1)%line.length]
      m.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],wall,kind,Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/bay)),(y1-y0)/storey)
    }
  }
  walls(ring,true)
  holes.forEach(h=>walls(h,false))
  if(roof)lid(m,{ring,holes},y1,roof)
}
export function lid(m,{ring,holes=[]},y,ink){
  const flat=r=>r.map(([x,z])=>new Vector2(x,z)),all=[ring,...holes].flat()
  for(const face of ShapeUtils.triangulateShape(flat(ring),holes.map(flat))){
    const [a,b,c]=face.map(i=>[all[i][0],y,all[i][1]]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0
    up?m.tri(a,b,c,ink):m.tri(a,c,b,ink)
  }
}
// A wall with openings, seen from the front and drawn along the first direction, b0 to b1 thick.
export function pierced(m,f,a0,a1,b0,b1,y0,y1,holes,ink){
  const outline=[[a0,y0],[a1,y0],[a1,y1],[a0,y1]]
  const arch=([mid,half,top])=>[[mid-half,y0+.05],[mid+half,y0+.05],...Array.from({length:9},(_,i)=>[mid+half*Math.cos(i/8*Math.PI),top-half+half*Math.sin(i/8*Math.PI)])]
  const cut=holes.map(arch),all=[outline,...cut].flat(),v=r=>r.map(([a,y])=>new Vector2(a,y))
  for(const face of ShapeUtils.triangulateShape(v(outline),cut.map(v))){
    let [a,b,c]=face.map(i=>all[i])
    if((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])<0)[b,c]=[c,b]
    const p=(q,z)=>put(f,q[0],z,q[1])
    m.tri(p(a,b1),p(b,b1),p(c,b1),ink);m.tri(p(a,b0),p(c,b0),p(b,b0),ink)
  }
  const strip=(r,out)=>r.forEach((a,i)=>{const b=r[(i+1)%r.length],p=(q,z)=>put(f,q[0],z,q[1]);out?m.quad(p(a,b0),p(b,b0),p(b,b1),p(a,b1),ink):m.quad(p(a,b1),p(b,b1),p(b,b0),p(a,b0),ink)})
  strip(outline,true);cut.forEach(r=>strip(r,false))
}
// Bodies whose outline changes from step to step: way(inset) gives as many points for every inset.
function loft(m,way,steps,closed=true){
  for(let s=1;s<steps.length;s++){
    const [d0,y0]=steps[s-1],[d1,y1,ink,kind=PLAIN,bay=1,storeys=1]=steps[s],a=way(d0),b=way(d1),n=a.length
    const high=kind===SEATS?Math.hypot(d1-d0,y1-y0):storeys
    for(let i=0;i<(closed?n:n-1);i++){
      const j=(i+1)%n,wide=Math.hypot(a[j][0]-a[i][0],a[j][1]-a[i][1])/bay
      m.quad([a[i][0],y0,a[i][1]],[a[j][0],y0,a[j][1]],[b[j][0],y1,b[j][1]],[b[i][0],y1,b[i][1]],ink,kind,wide,high)
    }
  }
}

/* Models. Each gets the mesh, the areas of the item, its height, and the ground below it. */
const skirt=9
function podiumTemple(m,f,h,y,{roof='tile',wall='marble'}={}){
  const {l,w}=f,foot=Math.min(5,h*.16),eave=h*.76,gap=Math.max(2.6,w/9),r=gap*.2
  box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+foot,wall)
  // Steps in front.
  for(let i=1;i<4;i++)box(m,f,l/2,l/2+i*1.3,-w*.4,w*.4,y-skirt,y+foot*(1-i/4),wall)
  const inset=r*2.2
  box(m,f,-l*.42,l*.2,-w*.31,w*.31,y+foot,y+eave,'stone',null)
  const across=Math.max(4,Math.round((w-2*inset)/gap)+1),along=Math.max(5,Math.round((l-2*inset)/gap)+1)
  const post=(a,b)=>{const [x,,z]=put(f,a,b,0);column(m,x,z,r,y+foot,y+eave)}
  for(let i=0;i<along;i++){const a=-l/2+inset+(l-2*inset)*i/(along-1);post(a,-w/2+inset);post(a,w/2-inset)}
  for(let i=1;i<across-1;i++){const b=-w/2+inset+(w-2*inset)*i/(across-1);post(l/2-inset,b);if(w>16)post(l/2-inset-gap*1.6,b)}
  box(m,f,-l/2,l/2,-w/2,w/2,y+eave,y+h*.84,wall)
  gable(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,y+h*.84,h*.16,roof,wall)
}
// The cella of a temple in the plan stands nearer its back.
function facing(part,rest){
  const f=frame(part.ring),inner=part.holes[0]||rest?.ring
  if(!inner)return f
  const [x,z]=middle(inner.slice(0,4))
  return (x-f.x)*f.ux+(z-f.z)*f.uz>0?back(f):f
}
function portico(m,part,y,h,{wall='plaster',roof='tile'}={}){
  const {ring,holes}=part,inner=holes[0]
  if(!inner||ring.length!==4||inner.length!==4){extrude(m,part,y-skirt,y+h,wall,roof,WINDOWS);return}
  const f=frame(ring),near=ring.map(p=>inner.reduce((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])<Math.hypot(b[0]-p[0],b[1]-p[1])?a:b))
  const turned=area(ring)<0
  for(let i=0;i<4;i++){
    const j=(i+1)%4,[a,b]=turned?[i,j]:[j,i],o=k=>[ring[k][0],0,ring[k][1]],n=k=>[near[k][0],0,near[k][1]],at=(p,h)=>[p[0],h,p[2]]
    const long=Math.hypot(ring[i][0]-ring[j][0],ring[i][1]-ring[j][1]),deep=Math.hypot(ring[i][0]-near[i][0],ring[i][1]-near[i][1])/1.4
    m.quad(at(o(a),y-skirt),at(o(b),y-skirt),at(o(b),y+h),at(o(a),y+h),wall,h>9?WINDOWS:PLAIN,long/4,(h+skirt)/4)
    m.quad(at(o(a),y+h),at(o(b),y+h),at(n(b),y+h*.82),at(n(a),y+h*.82),roof,TILES,long,deep)
    m.quad(at(n(b),y),at(n(a),y),at(n(a),y+h*.82),at(n(b),y+h*.82),'marble',COLUMNS,Math.round(long/4.2),h>11?2:1)
  }
  return f
}
function bathBlock(m,f,h,y,domed){
  const {l,w}=f,low=h*.5
  box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+low,'plaster','paving',ARCADE,9,low+skirt)
  // The great hall with its three vaults, rooms beside it, open yards at both ends.
  const hl=Math.min(l*.3,62),hw=Math.min(w*.24,27)
  box(m,f,-hl/2,hl/2,-hw/2,hw/2,y+low,y+h*.86,'plaster',null,ARCADE,hl/3,h*.36)
  for(let i=0;i<3;i++){const a=-hl/2+i*hl/3;gable(m,side({...f,...at2(f,a+hl/6,0)}),-hw/2,hw/2,-hl/6,hl/6,y+h*.86,h*.14,'tile','plaster')}
  gable(m,f,-hl/2,hl/2,-hw/2,hw/2,y+h*.86,h*.12,'tile','plaster')
  for(const s of [-1,1]){
    const a=s*l*.34
    box(m,f,a-l*.1,a+l*.1,-w*.42,-w*.24,y+low,y+h*.68,'plaster',null,ARCADE,8,h*.18);gable(m,f,a-l*.1,a+l*.1,-w*.42,-w*.24,y+h*.68,h*.08,'tile','plaster')
    box(m,f,a-l*.1,a+l*.1,w*.24,w*.42,y+low,y+h*.68,'plaster',null,ARCADE,8,h*.18);gable(m,f,a-l*.1,a+l*.1,w*.24,w*.42,y+h*.68,h*.08,'tile','plaster')
    // Exercise yards look dark from above.
    const p=(b,c)=>put(f,b,c,y+low+.15);m.quad(p(a-l*.07,w*.13),p(a+l*.07,w*.13),p(a+l*.07,-w*.13),p(a-l*.07,-w*.13),'sand')
  }
  if(domed){
    const [x,,z]=put(f,0,w*.5*domed,0),r=Math.min(19,w*.16)
    drum(m,x,z,r,r,y-skirt,y+h*.72,'plaster',24,ARCADE,12,1.8);dome(m,x,z,r,y+h*.72,h*.36,'lead')
  }
}
const at2=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {x,z}}
const each=draw=>(m,parts,h,y,o)=>parts.forEach((part,i)=>draw(m,part,h,o.under?o.under(part.ring):y,o,i,parts))
function statue(m,x,z,y,h,ink='bronze'){
  drum(m,x,z,h*.11,h*.15,y,y+h*.55,ink,8);drum(m,x,z,h*.15,h*.09,y+h*.55,y+h*.84,ink,8);dome(m,x,z,h*.075,y+h*.9,h*.1,ink,8);drum(m,x,z,h*.05,h*.075,y+h*.84,y+h*.9,ink,8)
}
export const models={
  none(){},
  paving:each((m,part,h,y)=>lid(m,part,y+.4,'paving')),
  water:each((m,part,h,y)=>lid(m,part,y+.5,'water')),
  block:each((m,part,h,y)=>extrude(m,part,y-skirt,y+h,'marble','stone')),
  basin:each((m,part,h,y)=>{
    const [x,z]=middle(part.ring),grown=part.ring.map(([a,b])=>{const l=Math.hypot(a-x,b-z);return [a+(a-x)/l*7,b+(b-z)/l*7]})
    extrude(m,{ring:grown,holes:[part.ring]},y-skirt,y+h,'stone','paving');lid(m,part,y+1,'water')
  }),
  hall:each((m,part,h,y)=>{const f=frame(part.ring);box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h*.8,'plaster',null,WINDOWS,5,h*.4);gable(m,f,-f.l/2-.4,f.l/2+.4,-f.w/2-.4,f.w/2+.4,y+h*.8,h*.2,'tile','plaster')}),
  vault:each((m,part,h,y)=>{const f=frame(part.ring);box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h*.7,'brick',null,ARCADE,6,h*.7+skirt);gable(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y+h*.7,h*.3,'tile','brick')}),
  arcade:each((m,part,h,y)=>extrude(m,part,y-skirt,y+h,'stone','paving',ARCADE,6,7)),
  court:each((m,part,h,y,o,i,parts)=>{
    if(part.holes.length){portico(m,part,y,h);return}
    // Without a yard in the plan the building gets one of its own.
    const f=frame(part.ring),d=Math.min(12,f.w*.24),r=(l,w)=>[[-l,-w],[l,-w],[l,w],[-l,w]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})
    if(part.ring.length===4)portico(m,{ring:part.ring,holes:[r(f.l/2-d,f.w/2-d)]},y,h)
    // The arena of the training school of the gladiators.
    else extrude(m,part,y-1,y+5,'stone','sand')
  }),
  temple:each((m,part,h,y,o,i,parts)=>{
    // A temple has walls around its cella, a sacred court only a narrow colonnade.
    if(part.holes.length&&area2(part.holes[0])<area2(part.ring)*.45){podiumTemple(m,facing(part,parts[i+1]),h,y,o);o.skip=i+1;return}
    if(o.skip===i)return
    if(part.holes.length){portico(m,part,y,Math.min(11,h*.5));return}
    const f=frame(part.ring)
    if(part.ring.length>12&&f.l<f.w*1.15)models.round(m,[part],h,y,o)
    else podiumTemple(m,o.front?turnTo(f,o.front):f,h,y,o)
  }),
  precinct:each((m,part,h,y)=>{
    const f=frame(part.ring),r=(l,w)=>[[-l,-w],[l,-w],[l,w],[-l,w]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})
    portico(m,{ring:r(f.l/2,f.w/2),holes:[r(f.l/2-9,f.w/2-9)]},y,9);podiumTemple(m,{...f,l:f.l*.5,w:f.w*.4},h,y)
  }),
  round:(m,parts,h,y)=>{
    if(parts.length>1&&parts[0].holes.length&&parts[0].ring.length===4)portico(m,parts[0],y,9)
    const {ring}=parts[0].ring.length===4&&parts.length>1?parts.at(-1):parts[0],f=frame(ring),r=Math.min(f.l,f.w)/2,n=Math.max(10,Math.min(24,Math.round(r*1.3)))
    drum(m,f.x,f.z,r,r,y-skirt,y+h*.1,'marble',24);disc(m,f.x,f.z,r,y+h*.1,'marble',24)
    drum(m,f.x,f.z,r*.66,r*.66,y+h*.1,y+h*.74,'stone',20)
    for(let i=0;i<n;i++)column(m,f.x+r*.9*Math.cos(i/n*tau),f.z+r*.9*Math.sin(i/n*tau),Math.max(.35,r*.05),y+h*.1,y+h*.7)
    drum(m,f.x,f.z,r,r,y+h*.7,y+h*.77,'marble',24);drum(m,f.x,f.z,r*1.04,0,y+h*.77,y+h,'tile',24)
  },
  basilica:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),{l,w}=f
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+h*.52,'plaster',null,ARCADE,6,h*.52+skirt)
    const nave=w*.26,p=(a,b,q)=>put(f,a,b,q),slope=Math.hypot(w/2-nave,h*.1)
    m.quad(p(-l/2,w/2,y+h*.52),p(l/2,w/2,y+h*.52),p(l/2,nave,y+h*.62),p(-l/2,nave,y+h*.62),'tile',TILES,l,slope)
    m.quad(p(l/2,-w/2,y+h*.52),p(-l/2,-w/2,y+h*.52),p(-l/2,-nave,y+h*.62),p(l/2,-nave,y+h*.62),'tile',TILES,l,slope)
    box(m,f,-l/2,l/2,-nave,nave,y+h*.52,y+h*.82,'plaster',null,ARCADE,5,h*.3);gable(m,f,-l/2-.5,l/2+.5,-nave-.5,nave+.5,y+h*.82,h*.18,o.roof||'tile','plaster')
    // The court in front of a church.
    parts.slice(1).forEach(q=>{if(q.holes.length)portico(m,q,y,8)})
  },
  vaults:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),{l,w}=f,n=w*.21
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+h*.7,'brick','paving',ARCADE,l/3,h*.7+skirt)
    box(m,f,-l*.42,l*.42,-n,n,y+h*.7,y+h*.88,'brick',null,ARCADE,l*.28,h*.18)
    gable(m,f,-l*.42,l*.42,-n,n,y+h*.88,h*.12,'bronze','brick')
    for(let i=-1;i<2;i++)for(const s of [-1,1])gable(m,side({...f,...at2(f,i*l*.3,s*w*.355)}),-w*.145,w*.145,-l*.13,l*.13,y+h*.7,h*.08,'tile','brick')
  },
  pantheon:(m,parts,h,y)=>{
    // The rotunda lies at the round end of the outline, the porch at the other, to the north.
    let f=frame(parts[0].ring)
    if(f.uz>0)f=back(f)
    const r=f.w/2*.96,c=put(f,-f.l/2+r,0,0),[x,,z]=c,porch=Math.min(17,f.w*.3)
    drum(m,x,z,r,r,y-skirt,y+h*.72,'brick',36,PLAIN);drum(m,x,z,r,r*.9,y+h*.72,y+h*.745,'marble',36)
    dome(m,x,z,r*.9,y+h*.745,h*.3,'bronze',36,.13)
    const a0=-f.l/2+r*1.8,a1=f.l/2,top=y+15.5
    box(m,f,a0,a0+(a1-a0)*.45,-porch,porch,y-skirt,top+5,'brick')
    box(m,f,a0,a1,-porch,porch,y-skirt,y+1.3,'marble')
    for(const row of [0,1,2])for(let i=0;i<8;i++){if(row&&![0,2,5,7].includes(i))continue;const [px,,pz]=put(f,a1-1.2-row*4.6,-porch+1.2+(2*porch-2.4)*i/7,0);column(m,px,pz,.75,y+1.3,top-2,'marble',8)}
    box(m,f,a0,a1,-porch,porch,top-2,top,'marble');gable(m,f,a0,a1+.4,-porch-.4,porch+.4,top,8,'bronze','marble')
  },
  arena:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),n=72,inner=parts[0].holes[0]&&frame(parts[0].holes[0])
    const deep=inner?(f.w-inner.w)/2:f.w*.33
    const way=d=>Array.from({length:n},(_,i)=>{const t=i/n*tau,[x,,z]=put(f,(f.l/2-d)*Math.cos(t),-(f.w/2-d)*Math.sin(t),0);return [x,z]})
    const bay=h>40?6.8:5
    loft(m,way,[[0,y-skirt],[0,y,'stone'],[0,y+h,'marble',ARCADE,bay,h>40?4:2],[2,y+h,'marble'],[2.1,y+h*.9,'stone'],[deep*.18,y+h*.88,'tile'],[deep*.2,y+h*.7,'marble',COLUMNS,4],[deep*.95,y+h*.08,'seat',SEATS],[deep,y+h*.08,'marble'],[deep+.1,y,'red']])
    lid(m,{ring:way(deep-.5)},y+.4,'sand')
  },
  theatre:(m,parts,h,y)=>{
    const stage=frame(parts.find(p=>p.ring.length===4).ring),half=parts.find(p=>p.ring.length>4).ring,[hx,hz]=middle(half)
    // b points from the stage to the seats.
    const s=(hx-stage.x)*-stage.uz+(hz-stage.z)*stage.ux>0?1:-1,r=stage.l/1.7,c=put(stage,0,s*r*.31,0),n=36
    const way=d=>Array.from({length:n+1},(_,i)=>{const t=-.04*Math.PI+i/n*1.08*Math.PI,q=r-d;return [c[0]+q*Math.cos(t)*stage.ux-s*q*Math.sin(t)*stage.uz,c[2]+q*Math.cos(t)*stage.uz+s*q*Math.sin(t)*stage.ux]})
    const order=s>0?d=>way(d).reverse():way,seat=r*.64
    loft(m,order,[[0,y-skirt],[0,y,'stone'],[0,y+h,'marble',ARCADE,5.5,3],[1.6,y+h,'marble'],[1.7,y+h*.88,'stone'],[seat*.12,y+h*.86,'tile'],[seat*.13,y+h*.74,'marble',COLUMNS,4],[seat,y+1.5,'seat',SEATS],[seat+.1,y,'marble']],false)
    // The two ends of the seats.
    for(const i of [0,n]){
      const p=d=>order(d)[i],a=p(0),b=p(1.7),e=p(seat),v=(q,t)=>[q[0],t,q[1]],one=[v(a,y-skirt),v(e,y-skirt),v(e,y+1.5),v(b,y+h*.74),v(a,y+h)]
      for(let k=1;k<4;k++){m.tri(one[0],one[k],one[k+1],'stone');m.tri(one[0],one[k+1],one[k],'stone')}
    }
    lid(m,{ring:order(seat-.5)},y+.4,'paving')
    box(m,stage,-stage.l/2,stage.l/2,-stage.w/2,stage.w/2,y-skirt,y+h*.86,'marble',null,COLUMNS,4,(h*.86+skirt)/3);gable(m,stage,-stage.l/2,stage.l/2,-stage.w/2,stage.w/2,y+h*.86,h*.1)
  },
  circus:(m,parts,h,y,o)=>{
    let f=frame(parts[0].ring)
    // The round end has most of the points.
    const [x,z]=middle(parts[0].ring)
    if((x-f.x)*f.ux+(z-f.z)*f.uz<0)f=back(f)
    const {l,w}=f,deep=h>9?Math.min(w*.24,32):w*.12,n=20,c=l/2-w/2
    const way=d=>{const r=w/2-d,list=[[-l/2,-r]]
      for(let i=0;i<=n;i++){const t=-Math.PI/2+i/n*Math.PI;list.push([c+r*Math.cos(t),r*Math.sin(t)])}
      list.push([-l/2,r]);return list.map(([a,b])=>{const [px,,pz]=put(f,a,b,0);return [px,pz]}).reverse()}
    loft(m,way,[[0,y-skirt],[0,y+h,'stone',ARCADE,6,h>18?3:h>9?2:1],[2,y+h,'marble'],[deep*.96,y+h*.1,'seat',SEATS],[deep,y+h*.1,'marble'],[deep+.1,y,'stone']],false)
    lid(m,{ring:way(deep-.5)},y+.4,'sand')
    // Starting gates, the barrier with its turning posts, and the obelisks.
    if(h>9)box(m,f,-l/2-7,-l/2+7,-w/2,w/2,y-skirt,y+Math.min(9,h*.4),'marble','tile',ARCADE,6,Math.min(9,h*.4)+skirt)
    if(o.spina===false)return
    box(m,f,-l*.28,l*.28,-2.5,2.5,y,y+1.6,'marble');for(const e of [-1,1]){const [px,,pz]=put(f,e*l*.295,0,0);drum(m,px,pz,2.4,.3,y,y+8,'gold',8)}
    for(const [a,tall] of o.obelisks||[])models.obelisk(m,null,tall,y+1.6,{at:put(f,l*a,0,0)})
  },
  baths:(m,parts,h,y,o)=>{
    const yard=parts.length>1&&parts[0].holes.length
    if(yard)portico(m,parts[0],y,12)
    bathBlock(m,frame(parts.at(-1).ring),h,y,o.domed)
  },
  bathsDome:(m,parts,h,y)=>{
    // The domed hall looks to the south-west, into the garden.
    const f=frame(parts.at(-1).ring),[,,z]=put(f,0,1,0)
    models.baths(m,parts,h,y,{domed:z>f.z?1:-1})
  },
  palace:each((m,part,h,y)=>{
    if(part.holes.length){portico(m,part,y,h);return}
    const f=frame(part.ring),{l,w}=f,d=Math.min(l,w)*.22,r=[[-l/2+d,-w/2+d],[l/2-d,-w/2+d],[l/2-d,w/2-d],[-l/2+d,w/2-d]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})
    const ring=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})
    portico(m,{ring,holes:[r]},y,h)
  }),
  sheds:each((m,part,h,y)=>{
    const f=frame(part.ring),n=Math.round(f.l/9.7),step=f.l/n
    box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h*.7,'plaster',null,ARCADE,step,h*.7+skirt)
    for(let i=0;i<n;i++)gable(m,side({...f,...at2(f,-f.l/2+(i+.5)*step,0)}),-f.w/2,f.w/2,-step/2,step/2,y+h*.7,h*.3,'tile','plaster')
  }),
  arch:each((m,part,h,y)=>{const f=frame(part.ring);pierced(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-2,y+h,[[0,f.l*.2,y+h*.62]],'marble')}),
  arch3:each((m,part,h,y)=>{const f=frame(part.ring);pierced(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-2,y+h,[[0,f.l*.13,y+h*.56],[-f.l*.31,f.l*.065,y+h*.36],[f.l*.31,f.l*.065,y+h*.36]],'marble')}),
  gate:(m,parts,h,y,{direction:[ux,uz]=[1,0],at}={})=>{
    const [x,z]=at||middle(parts[0].ring),f={x,z,ux,uz,l:22,w:8}
    pierced(m,f,-6,6,-3,3,y-3,y+h*.72,[[0,2.4,y+6.4]],'stone')
    for(const s of [-1,1]){const [px,,pz]=put(f,s*8.4,0,0);drum(m,px,pz,4.4,4.2,y-skirt,y+h,'brick',12,WINDOWS,6,3);disc(m,px,pz,4.2,y+h-.6,'paving',12)}
  },
  camp:(m,parts,h,y,{under})=>{
    const {ring}=parts[0],f=frame(ring),shrink=ring.map(([x,z])=>{const l=Math.hypot(x-f.x,z-f.z);return [x-(x-f.x)/l*4,z-(z-f.z)/l*4]})
    extrude(m,{ring,holes:[shrink]},y-skirt,y+h,'brick','brick')
    const long=ring.map((p,i)=>[p,ring[(i+1)%ring.length]]).sort((a,b)=>Math.hypot(b[0][0]-b[1][0],b[0][1]-b[1][1])-Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]))[0]
    const l=Math.hypot(long[1][0]-long[0][0],long[1][1]-long[0][1]),g={x:f.x,z:f.z,ux:(long[1][0]-long[0][0])/l,uz:(long[1][1]-long[0][1])/l}
    for(let b=-190;b<=190;b+=20)for(const a of [-150,-75,0,75,150]){
      if(Math.abs(b)<12)continue
      if(![[-34,-6],[34,-6],[34,6],[-34,6]].every(([da,db])=>{const [x,,z]=put(g,a+da,b+db,0);return inside(shrink,x,z)}))continue
      const s={...g,...at2(g,a,b)},[x,,z]=put(s,0,0,0),q=under?under([[x,z]]):y
      box(m,s,-32,32,-5,5,q-4,q+5,'plaster',null,WINDOWS);gable(m,s,-32.4,32.4,-5.4,5.4,q+5,2.6)
    }
  },
  column:each((m,part,h,y)=>{
    const f=frame(part.ring),r=Math.max(1.3,h*.05),foot=h*.14
    box(m,{...f,ux:1,uz:0},-r*1.6,r*1.6,-r*1.6,r*1.6,y-3,y+foot,'marble');column(m,f.x,f.z,r,y+foot,y+h*.9,'marble',14);box(m,{...f,ux:1,uz:0},-r*1.2,r*1.2,-r*1.2,r*1.2,y+h*.9,y+h*.92,'marble')
    statue(m,f.x,f.z,y+h*.92,h*.11)
  }),
  obelisk:(m,parts,h,y,{at}={})=>{
    const f=at?{x:at[0],z:at[2]}:frame(parts[0].ring),r=h*.055
    box(m,{x:f.x,z:f.z,ux:1,uz:0},-r*1.5,r*1.5,-r*1.5,r*1.5,y-3,y+h*.14,'marble')
    const four=(q0,q1,y0,y1,ink)=>drum(m,f.x,f.z,q0*1.4,q1*1.4,y0,y1,ink,4)
    four(r,r*.65,y+h*.14,y+h*.94,'red');four(r*.65,0,y+h*.94,y+h,'gold')
  },
  statue:each((m,part,h,y)=>{const f=frame(part.ring);box(m,f,-5,5,-5,5,y-4,y+h*.14,'marble');statue(m,f.x,f.z,y+h*.14,h*.86)}),
  cone:each((m,part,h,y)=>{const f=frame(part.ring);drum(m,f.x,f.z,f.w*.5,f.w*.5,y-2,y+1.2,'marble',20);disc(m,f.x,f.z,f.w*.5,y+1.1,'water',20);drum(m,f.x,f.z,f.w*.2,.5,y,y+h,'marble',14)}),
  hut:each((m,part,h,y)=>{const f=frame(part.ring);drum(m,f.x,f.z,f.w*.45,f.w*.45,y-2,y+h*.45,'wood',12);drum(m,f.x,f.z,f.w*.6,0,y+h*.42,y+h,'dark',12)}),
  dome:each((m,part,h,y)=>{const f=frame(part.ring),r=f.w/2;drum(m,f.x,f.z,r,r,y-skirt,y+h*.55,'brick',20,ARCADE,10,2);dome(m,f.x,f.z,r*.96,y+h*.55,h*.45,'lead',20)}),
  pyramid:each((m,part,h,y)=>{
    const f=frame(part.ring),p=(a,b,q)=>put(f,a*f.l/2,b*f.w/2,q),top=[f.x,y+h,f.z]
    box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y,'marble');m.tri(p(-1,1,y),p(1,1,y),top,'marble');m.tri(p(1,1,y),p(1,-1,y),top,'marble');m.tri(p(1,-1,y),p(-1,-1,y),top,'marble');m.tri(p(-1,-1,y),p(-1,1,y),top,'marble')
  }),
  mound:each((m,part,h,y)=>{const f=frame(part.ring);loft(m,d=>Array.from({length:28},(_,i)=>{const t=i/28*tau,k=1+.09*Math.sin(3*t)+.05*Math.sin(7*t),[x,,z]=put(f,(f.l/2-d)*k*Math.cos(t),-(f.w/2-d*f.w/f.l)*k*Math.sin(t),0);return [x,z]}),[[0,y-skirt],[0,y+1,'red'],[f.l*.17,y+h*.62,'brick'],[f.l*.31,y+h*.94,'brick'],[f.l*.45,y+h,'brick'],[f.l*.4999,y+h,'brick']])}),
  tiers:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),r=f.w/2
    drum(m,f.x,f.z,r,r,y-skirt,y+h*.27,'marble',40,ARCADE,24,1.6);drum(m,f.x,f.z,r,r*.62,y+h*.27,y+h*.46,'green',40)
    drum(m,f.x,f.z,r*.5,r*.5,y+h*.44,y+h*.68,'marble',32,COLUMNS,24,1);drum(m,f.x,f.z,r*.62,r*.5,y+h*.46,y+h*.47,'marble',32);drum(m,f.x,f.z,r*.52,r*.1,y+h*.68,y+h*.86,'green',32);disc(m,f.x,f.z,r*.1,y+h*.86,'marble',12)
    statue(m,f.x,f.z,y+h*.86,h*.14)
    trees(m,f.x,f.z,r*.8,y+h*.36,20,6)
  },
  hadrian:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),s=44,r=32
    // The square base stands parallel to the river.
    const q={x:f.x,z:f.z,ux:Math.cos(.05),uz:Math.sin(.05)}
    box(m,q,-s,s,-s,s,y-skirt,y+h*.21,'marble','paving',COLUMNS,5,1);drum(m,f.x,f.z,r,r,y+h*.21,y+h*.63,'marble',40,COLUMNS,32,1);drum(m,f.x,f.z,r,r*.42,y+h*.63,y+h*.72,'green',40)
    trees(m,f.x,f.z,r*.75,y+h*.66,18,6);drum(m,f.x,f.z,r*.3,r*.3,y+h*.68,y+h*.84,'marble',20,COLUMNS,12,1);disc(m,f.x,f.z,r*.3,y+h*.84,'marble',20)
    statue(m,f.x,f.z,y+h*.84,h*.16)
  }
}
const area2=ring=>Math.abs(area(ring))
const turnTo=(f,[x,z])=>x*f.ux+z*f.uz<0?back(f):f
const cypress=[.24,.34,.2],crown=[[.3,.41,.22],[.33,.45,.24]],bush=[[.37,.48,.28],[.42,.53,.31]]
function trees(m,x,z,r,y,n,h){for(let i=0;i<n;i++)drum(m,x+r*Math.cos(i/n*tau),z+r*Math.sin(i/n*tau),1.5,0,y,y+h,cypress,6)}

/* Lines */
// Points every few metres along a line, each with the direction there.
export function along(line,step){
  const out=[]
  let left=0
  for(let i=1;i<line.length;i++){
    const [ax,az]=line[i-1],[bx,bz]=line[i],l=Math.hypot(bx-ax,bz-az)
    if(!l)continue
    const ux=(bx-ax)/l,uz=(bz-az)/l
    for(;left<=l;left+=step)out.push([ax+ux*left,az+uz*left,ux,uz])
    left-=l
  }
  return out
}
export function wall(m,line,h,ground,ink='brick',towers=29.6){
  const list=along(line,14.8)
  list.push([...line.at(-1),...list.at(-1).slice(2)])
  for(let i=1;i<list.length;i++){
    const [ax,az]=list[i-1],[bx,bz]=list[i],l=Math.hypot(bx-ax,bz-az)
    if(l<.5)continue
    const f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},a=ground(ax,az),b=ground(bx,bz),low=Math.min(a,b)-3,t=1.8
    const p=(e,s,y)=>put(f,e*(l/2+.6),s*t,y)
    for(const s of [1,-1]){const e=-s;m.quad(p(e,s,low),p(-e,s,low),p(-e,s,(s>0?b:a)+h),p(e,s,(s>0?a:b)+h),ink,h>12?ARCADE:PLAIN,l/5,h>12?2:1)}
    m.quad(p(-1,1,a+h),p(1,1,b+h),p(1,-1,b+h),p(-1,-1,a+h),'stone')
  }
  if(towers)for(const [x,z,ux,uz] of along(line,towers)){const y=ground(x,z);box(m,{x,z,ux,uz},-3.8,3.8,-3.4,3.4,y-5,y+h+4.5,ink,'tile',WINDOWS,3.8,h/2)}
}
// Arches carry the channel at one even height, so they grow over a valley.
export function aqueduct(m,line,h,ground){
  const list=along(line,12),first=ground(...list[0]),last=ground(...list.at(-1)),n=list.length-1
  let lift=h
  list.forEach(([x,z],i)=>{lift=Math.max(lift,ground(x,z)-first-(last-first)*i/n+5)})
  const top=i=>first+(last-first)*i/n+Math.min(lift,h*2.4)
  for(let i=1;i<=n;i++){
    const [ax,az]=list[i-1],[bx,bz]=list[i],l=Math.hypot(bx-ax,bz-az),f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l}
    const low=Math.min(ground(ax,az),ground(bx,bz))-1,a=top(i-1),b=top(i),p=(e,s,y)=>put(f,e*l/2,s*1.6,y)
    if(Math.min(a,b)<low+2)continue
    m.quad(p(-1,1,low),p(1,1,low),p(1,1,b-2.4),p(-1,1,a-2.4),'brick',OPEN,2,1);m.quad(p(1,-1,low),p(-1,-1,low),p(-1,-1,a-2.4),p(1,-1,b-2.4),'brick',OPEN,2,1)
    m.quad(p(-1,1,a-2.4),p(1,1,b-2.4),p(1,1,b),p(-1,1,a),'stone');m.quad(p(1,-1,b-2.4),p(-1,-1,a-2.4),p(-1,-1,a),p(1,-1,b),'stone')
    m.quad(p(-1,1,a),p(1,1,b),p(1,-1,b),p(-1,-1,a),'stone')
  }
}
export function bridge(m,line,river,ground,wood){
  const [a,b]=[line[0],line.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l}
  const y=Math.max(river+7,Math.min(river+11,(ground(...a)+ground(...b))/2+1)),long=l/2+14,ink=wood?'wood':'stone',p=(e,s,q)=>put(f,e*long,s*4.2,q),n=Math.max(2,Math.round(2*long/22))
  for(const s of [1,-1]){const e=-s;m.quad(p(e,s,river-2),p(-e,s,river-2),p(-e,s,y),p(e,s,y),ink,OPEN,n,1);m.quad(p(e,s,y),p(-e,s,y),p(-e,s,y+1.2),p(e,s,y+1.2),ink)}
  m.quad(p(-1,1,y+.3),p(1,1,y+.3),p(1,-1,y+.3),p(-1,-1,y+.3),'paving')
  return y
}

/* Houses fill what is left of the city. Nothing is known of most of them. */
export function random(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// free(x,z) is 1 where a house may stand, take fills the ground of one. streets are lines, tall(x,z) gives the usual height.
export function houses({box:[x0,z0,x1,z1],free,take,streets,tall,kind,share=1}){
  const next=random(7),out=[],cell=60,wide=Math.ceil((x1-x0)/cell),ways=new Map()
  for(const line of streets)for(const p of along(line,12)){const k=Math.floor((p[0]-x0)/cell)+wide*Math.floor((p[1]-z0)/cell);ways.has(k)?ways.get(k).push(p):ways.set(k,[p])}
  // Houses turn to the nearest street.
  const turn=(x,z)=>{
    const i=Math.floor((x-x0)/cell),j=Math.floor((z-z0)/cell)
    let best,far=Infinity
    for(let r=0;r<4&&!best;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      if(Math.max(Math.abs(a),Math.abs(b))!==r)continue
      for(const p of ways.get(i+a+wide*(j+b))||[]){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<far){far=d;best=p}}
    }
    return best||[0,0,.94,.34]
  }
  const fits=f=>{
    const nl=Math.ceil(f.l/5),nw=Math.ceil(f.w/5)
    for(let i=0;i<=nl;i++)for(let j=0;j<=nw;j++){const [x,,z]=put(f,(i/nl-.5)*f.l,(j/nw-.5)*f.w,0);if(!free(x,z))return false}
    return true
  }
  const tryAt=(x,z,ux,uz,l,w)=>{
    if(!free(x,z))return
    const f={x,z,ux,uz,l,w}
    if(!fits(f))return
    take({...f,l:l+2.6,w:w+2.6})
    if(next()<share)out.push({...f,h:tall(x,z)*(.72+next()*.5),tint:next(),shape:next()})
  }
  const sizes=kind==='huts'?[[8,6]]:[[38,26],[27,18],[17,12],[12,9],[9,8]]
  for(const [l0,w0] of sizes){
    // First along the streets, then in rows behind them.
    for(const line of streets)for(const [x,z,ux,uz] of along(line,l0+4))for(const s of [-1,1]){
      const l=l0*(.8+next()*.3),w=w0*(.85+next()*.3),d=s*(w/2+6)
      tryAt(x-uz*d,z+ux*d,ux,uz,l,w)
    }
    const step=(l0+w0)/2+3
    for(let z=z0;z<z1;z+=step)for(let x=x0;x<x1;x+=step){
      const a=x+(next()-.5)*step*.7,b=z+(next()-.5)*step*.7,l=l0*(.8+next()*.35),w=w0*(.85+next()*.3)
      if(!free(a,b))continue
      const [,,ux,uz]=turn(a,b)
      tryAt(a,b,ux,uz,l,w)
    }
  }
  return out
}
const walls=['#e3cfa8','#dcc096','#d3ab7c','#e8dabd','#cf9f78','#d9b58c','#c98f68'].map(hex),roofs=['#b26a4a','#a86143','#ba7752','#9d5b41','#b87350','#a96d50'].map(hex),thatch=[hex('#9a8253'),hex('#8a7449')]
export function house(m,{x,z,ux,uz,l,w,h,tint,shape},ground,huts){
  const f={x,z,ux,uz,l,w},at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)})
  const y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,ink=walls[Math.floor(tint*97)%walls.length],roof=huts?thatch[Math.floor(tint*31)%2]:roofs[Math.floor(tint*61)%roofs.length]
  const rise=huts?h*.5:Math.min(l,w)*.2
  if(!huts&&w>17&&shape<.62){
    // A block around a yard.
    const d=w*.27,q=[[-1,-1],[1,-1],[1,1],[-1,1]],o=q.map(([a,b])=>put(f,a*l/2,b*w/2,0)),n=q.map(([a,b])=>put(f,a*(l/2-d),b*(w/2-d),0)),p=(v,t)=>[v[0],t,v[2]]
    for(let i=0;i<4;i++){
      const j=(i+1)%4,long=i%2?w:l
      m.quad(p(o[j],low),p(o[i],low),p(o[i],y+h),p(o[j],y+h),ink,WINDOWS,long/3,(y+h-low)/3.4)
      m.quad(p(o[j],y+h),p(o[i],y+h),p(n[i],y+h+1.4),p(n[j],y+h+1.4),roof,TILES,long,d)
      m.quad(p(n[i],y),p(n[j],y),p(n[j],y+h+1.4),p(n[i],y+h+1.4),ink,WINDOWS,(long-2*d)/3,h/3.4)
    }
    return
  }
  box(m,f,-l/2,l/2,-w/2,w/2,low,y+h,ink,null,huts?PLAIN:WINDOWS)
  if(shape>.8&&!huts)hip(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,y+h,rise,roof)
  else gable(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,y+h,rise,roof,ink)
}
export function tree(m,x,z,y,h,kind){
  if(kind<.35)drum(m,x,z,h*.13,0,y,y+h,cypress,5)
  else if(kind<.6){drum(m,x,z,h*.03,h*.03,y,y+h*.7,'wood',3);drum(m,x,z,h*.12,h*.42,y+h*.66,y+h*.76,crown[0],6);drum(m,x,z,h*.42,0,y+h*.76,y+h,crown[1],6)}
  else{drum(m,x,z,h*.2,h*.34,y,y+h*.4,bush[0],6);drum(m,x,z,h*.34,0,y+h*.4,y+h*.85,bush[1],6)}
}
