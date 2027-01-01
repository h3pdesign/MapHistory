import {ShapeUtils,Vector2} from 'three'
import {greekHouse} from './greekHouses.js'

// Simple volumes for a city in 3D, drawn from the outlines of its plan. Everything is in metres: x to the east, z to the
// south, y up. All parts go into one list of triangles, so that a whole city needs only a few draw calls. The pattern of
// a wall or roof comes from the shader in cityView.js, by the third number of `pattern`: the kind, and behind the point a
// tenth of how much taller than wide one bay is, so that arches stay round.
export const PLAIN=0,WINDOWS=1,ARCADE=2,TILES=3,OPEN=4,SEATS=5,COLUMNS=6,ORDER=7,ATTIC=8,FLUTES=9,FRIEZE=10,SLABS=11,MERLONS=12,ASHLAR=13,LATTICE=14,SPIRAL=15,HOUSE=16,WATER=17,STATUES=18,FIGURES=19,TRIGLYPHS=20,FRENCH=21,GOTHIC=22,ROSE=23,LEAVES=24,CASEMENT=25,PORTAL=26,SHINGLES=27,INSULA=30,BLOCKS=31
export const colours={marble:'#e6dcc6',seat:'#d2c7b0',stone:'#d8c9a9',brick:'#c08a63',plaster:'#e0c79f',tile:'#a86b51',bronze:'#a08a55',lead:'#a9aca5',sand:'#dcc896',paving:'#d9cfb8',dark:'#6b5844',green:'#6d8750',water:'#4b8794',wood:'#8b6b48',gold:'#d9ad45',red:'#a9573c',shade:'#4d3d30',terrace:'#cdb78f',relief:'#cdb896',blue:'#5f7d9c',rock:'#b9ad90',limestone:'#d9ccac',slate:'#78828c',gilt:'#c9a850',river:'#416567',brickwork:'#a9583f',timber:'#b7a07b',sandstone:'#d2bd92',sooty:'#93877a',copper:'#7f9f8d',glass:'#8fa7ad',earth:'#8a9a5b'}
// Colours of the screen as the amounts of light that the graphics card reckons with, from 0 to 255.
const light=v=>Math.round(255*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4))
const rgb=Object.fromEntries(Object.entries(colours).map(([k,v])=>[k,hex(v).map(light)]))
export function hex(v){return [1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255)}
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
  quad(a,b,c,d,ink,kind=PLAIN,wide=1,high=1,from=0,left=0){
    if(kind){
      const tall=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2])/(high-from),broad=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/wide
      kind+=Math.max(.05,Math.min(9.5,tall/broad||1))/10
    }
    this.tri(a,b,c,ink,kind,[left,from],[left+wide,from],[left+wide,high])
    this.tri(a,c,d,ink,kind,[left,from],[left+wide,high],[left,high])
  }
  // Rounds off the light on a body around an upright axis, from one corner of the list on.
  round(from,x,z){
    for(let i=from;i<this.count;i++){
      const u=this.at[i*3]-x,v=this.at[i*3+2]-z,l=Math.hypot(u,v)
      if(l<.01)continue
      const flat=Math.sqrt(Math.max(0,127*127-this.normal[i*4+1]**2))
      this.normal[i*4]=Math.round(u/l*flat);this.normal[i*4+2]=Math.round(v/l*flat)
    }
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
export const middle=ring=>{const n=ring.length;return ring.reduce(([a,b],[x,z])=>[a+x/n,b+z/n],[0,0])}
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
// g is the level from which the storeys of the pattern count, where a wall goes on below the ground.
export function box(m,f,a0,a1,b0,b1,y0,y1,wall,roof=wall,kind=PLAIN,bay=3,storey=3.4,g=y0){
  const p=(a,b,y)=>put(f,a,b,y),bays=l=>Math.max(1,Math.round(l/bay)),wide=bays(b1-b0),long=bays(a1-a0),high=(y1-g)/storey,from=(y0-g)/storey
  m.quad(p(a0,b1,y0),p(a1,b1,y0),p(a1,b1,y1),p(a0,b1,y1),wall,kind,long,high,from)
  m.quad(p(a1,b0,y0),p(a0,b0,y0),p(a0,b0,y1),p(a1,b0,y1),wall,kind,long,high,from)
  m.quad(p(a1,b1,y0),p(a1,b0,y0),p(a1,b0,y1),p(a1,b1,y1),wall,kind,wide,high,from)
  m.quad(p(a0,b0,y0),p(a0,b1,y0),p(a0,b1,y1),p(a0,b0,y1),wall,kind,wide,high,from)
  if(roof)m.quad(p(a0,b1,y1),p(a1,b1,y1),p(a1,b0,y1),p(a0,b0,y1),roof,PLAIN)
}
// A moulding around a box: a low slab that stands out a little.
export const cornice=(m,f,a0,a1,b0,b1,y,out=.6,high=.6,ink='marble')=>{const step=(o,y0,y1,top)=>box(m,f,a0-o,a1+o,b0-o,b1+o,y0,y1,ink,top);step(out*.5,y,y+high*.45,null);step(out,y+high*.45,y+high,ink)}
// A roof with its ridge along the first direction of the frame.
export function gable(m,f,a0,a1,b0,b1,y,rise,roof='tile',end='marble',kind=TILES){
  const p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,slope=Math.hypot((b1-b0)/2,rise),long=a1-a0
  m.quad(p(a0,b1,y),p(a1,b1,y),p(a1,mid,y+rise),p(a0,mid,y+rise),roof,kind,long,slope)
  m.quad(p(a1,b0,y),p(a0,b0,y),p(a0,mid,y+rise),p(a1,mid,y+rise),roof,kind,long,slope)
  m.tri(p(a1,b1,y),p(a1,b0,y),p(a1,mid,y+rise),end)
  m.tri(p(a0,b0,y),p(a0,b1,y),p(a0,mid,y+rise),end)
}
export function hip(m,f,a0,a1,b0,b1,y,rise,roof='tile',kind=TILES){
  const p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,in_=(b1-b0)/2,slope=Math.hypot(in_,rise),l=p(a0+in_,mid,y+rise),r=p(a1-in_,mid,y+rise)
  m.quad(p(a0,b1,y),p(a1,b1,y),r,l,roof,kind,a1-a0,slope)
  m.quad(p(a1,b0,y),p(a0,b0,y),l,r,roof,kind,a1-a0,slope)
  m.tri(p(a1,b1,y),p(a1,b0,y),r,roof,kind,[0,0],[b1-b0,0],[in_,slope])
  m.tri(p(a0,b0,y),p(a0,b1,y),l,roof,kind,[0,0],[b1-b0,0],[in_,slope])
}
// The edges of a gable roof: boards along the eaves and the verges, and a row of round tiles on the ridge.
function eaves(m,f,a0,a1,b0,b1,y,rise,roof){
  const e=.04,p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,top=y+rise+.05,t=.24
  a0-=e;a1+=e;b0-=e;b1+=e;y+=.05
  m.quad(p(a0,b1,y-t),p(a1,b1,y-t),p(a1,b1,y),p(a0,b1,y),'wood');m.quad(p(a1,b0,y-t),p(a0,b0,y-t),p(a0,b0,y),p(a1,b0,y),'wood')
  for(const s of [1,-1]){
    const a=s>0?a1:a0,quad=(...q)=>m.quad(...(s>0?q:q.reverse()),'wood')
    quad(p(a,b1,y-t),p(a,mid,top-t),p(a,mid,top),p(a,b1,y));quad(p(a,mid,top-t),p(a,b0,y-t),p(a,b0,y),p(a,mid,top))
  }
  crest(m,p(a0,mid,top),p(a1,mid,top),f,roof)
}
export function crest(m,a,b,{ux,uz},roof,r=.2){
  const q=([x,y,z],s,h)=>[x-uz*s*r,y+h,z+ux*s*r]
  for(const s of [1,-1]){const v=[q(a,s*1.3,-.12),q(b,s*1.3,-.12),q(b,0,r),q(a,0,r)];m.quad(...(s>0?v:v.reverse()),roof,TILES,1,Math.hypot(b[0]-a[0],b[2]-a[2]))}
}
// Someone on the street, seen from afar.
const robes={town:['#d9cdb4','#c9b48f','#a7674b','#e4dcc8','#8d7a5a','#b98d5c'],northern:['#4b4a52','#6b4a3a','#3d4a5a','#7a6a52','#8a3f38','#b9ab90']},skin=hex('#b98a68')
for(const list of Object.values(robes))list.forEach((v,i)=>list[i]=hex(v))
export function person(m,x,y,z,look,style){
  const list=robes[style==='northern'?'northern':'town'],ink=list[Math.floor(look*97)%list.length],h=1.55+look*.25
  if(style!=='northern'){drum(m,x,z,.3,.17,y,y+h*.84,ink,5);drum(m,x,z,.13,.1,y+h*.84,y+h,skin,4);return}
  // A skirt to the ground, or a coat over trousers; arms, and a hat or a cap.
  const a=look*40,f={x,z,ux:Math.cos(a),uz:Math.sin(a)},dress=look*53%1<.45,hat=dress?list[(Math.floor(look*31)+2)%list.length]:list[0]
  if(dress)drum(m,x,z,.34,.15,y,y+h*.58,ink,7)
  else{for(const s of [-.1,.1])box(m,f,s-.07,s+.07,-.09,.09,y,y+h*.5,list[2]);drum(m,x,z,.23,.17,y+h*.36,y+h*.6,ink,6)}
  drum(m,x,z,.15,.21,y+h*.56,y+h*.8,ink,6);drum(m,x,z,.21,.06,y+h*.8,y+h*.85,ink,6)
  for(const s of [-.24,.24])box(m,f,s-.05,s+.05,-.06,.07,y+h*.46,y+h*.79,ink)
  drum(m,x,z,.09,.1,y+h*.84,y+h*.95,skin,6);drum(m,x,z,dress?.17:.15,dress?.15:.12,y+h*.94,y+h*.96,hat,6);drum(m,x,z,.11,dress?.05:.1,y+h*.96,y+h*(look*17%1<.3?1.1:1.02),hat,6)
}
// A gable roof with thick edges, the field of its pediments set back between them.
export function pediment(m,f,a0,a1,b0,b1,y,rise,roof='tile',ink='marble',field='relief',deep=.9){
  const p=(a,b,h)=>put(f,a,b,h),mid=(b0+b1)/2,t=Math.min(.7,rise*.18),low=y+t,top=y+rise,slope=Math.hypot((b1-b0)/2,rise),long=a1-a0
  m.quad(p(a0,b1,low),p(a1,b1,low),p(a1,mid,top),p(a0,mid,top),roof,TILES,long,slope)
  m.quad(p(a1,b0,low),p(a0,b0,low),p(a0,mid,top),p(a1,mid,top),roof,TILES,long,slope)
  m.quad(p(a0,b1,y),p(a1,b1,y),p(a1,b1,low),p(a0,b1,low),ink);m.quad(p(a1,b0,y),p(a0,b0,y),p(a0,b0,low),p(a1,b0,low),ink)
  for(const [a,s] of [[a1,1],[a0,-1]]){
    const q=(b,h)=>p(a,b,h),n=(b,h)=>p(a-s*deep,b,h),flip=(...v)=>s>0?v:v.reverse()
    m.quad(...flip(q(b1,y),q(mid,top-t),q(mid,top),q(b1,low)),ink);m.quad(...flip(q(mid,top-t),q(b0,y),q(b0,low),q(mid,top)),ink)
    // Reliefs fill the field. X tells the pattern how many figures stand on each side of the middle.
    const X=(b1-b0)/2/(rise*.3),u=s*X
    if(field==='relief'&&rise>1.6)m.tri(...flip(n(b1,y),n(b0,y),n(mid,top-t*.5)),field,FIGURES+Math.min(9.5,X/2)/10,...flip([-u,0],[u,0],[0,1]))
    else m.tri(...flip(n(b1,y),n(b0,y),n(mid,top-t*.5)),field)
    m.quad(...flip(q(b1,y),n(b1,y),n(mid,top-t),q(mid,top-t)),ink);m.quad(...flip(q(mid,top-t),n(mid,top-t),n(b0,y),q(b0,y)),ink)
    m.quad(...flip(q(b1,y+.05),q(b0,y+.05),n(b0,y+.05),n(b1,y+.05)),ink)
  }
}
// A round body whose radius goes from r0 below to r1 above.
export function drum(m,x,z,r0,r1,y0,y1,ink,n=16,kind=PLAIN,bays=n,storeys=1,from=0){
  const first=m.count
  for(let i=0;i<n;i++){
    const a=i/n*tau,b=(i+1)/n*tau,p=(t,r,y)=>[x+r*Math.cos(t),y,z-r*Math.sin(t)]
    if(r1<.01)m.tri(p(a,r0,y0),p(b,r0,y0),[x,y1,z],ink)
    else m.quad(p(a,r0,y0),p(b,r0,y0),p(b,r1,y1),p(a,r1,y1),ink,kind,bays/n,storeys,from,i*bays/n)
  }
  if(n>5)m.round(first,x,z)
}
export function disc(m,x,z,r,y,ink,n=16){
  for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;m.tri([x,y,z],[x+r*Math.cos(a),y,z-r*Math.sin(a)],[x+r*Math.cos(b),y,z-r*Math.sin(b)],ink)}
}
export function dome(m,x,z,r,y,rise,ink='lead',n=24,oculus=0){
  const steps=n>12?9:5,first=m.count,at=i=>{const t=i/steps*(1-oculus)*Math.PI/2;return [r*Math.cos(t),y+rise*Math.sin(t)]}
  for(let i=0;i<steps;i++){const [a,ya]=at(i),[b,yb]=at(i+1);drum(m,x,z,a,b,ya,yb,ink,n)}
  // The light changes evenly over the curve.
  for(let i=first;i<m.count;i++){
    const u=(m.at[i*3]-x)/(r*r),v=(m.at[i*3+1]-y)/(rise*rise),q=(m.at[i*3+2]-z)/(r*r),l=Math.hypot(u,v,q)||1
    m.normal[i*4]=Math.round(u/l*127);m.normal[i*4+1]=Math.round(v/l*127);m.normal[i*4+2]=Math.round(q/l*127)
  }
}
// A column with its base and capital; those of long colonnades are simpler.
export function column(m,x,z,r,y0,y1,ink='marble',n=8,fine=true){
  const cap=Math.min(r*2.1,(y1-y0)*.16)
  // Columns go into a list of their own, which a distant view leaves out.
  m=m.posts||m
  if(fine)drum(m,x,z,r*1.4,r*1.15,y0,y0+r*.7,ink,n)
  drum(m,x,z,r,r*.86,y0,y1-cap,ink,n,fine?FLUTES:PLAIN,n)
  if(!fine||!close.take?.('capital',{x,y:y1-cap,z,r,h:cap,ink}))drum(m,x,z,r*.86,r*1.5,y1-cap,y1,ink,n,fine?FLUTES:PLAIN,n)
}
// Columns between two points, with the beam that they carry.
export function colonnade(m,[ax,az],[bx,bz],y0,y1,gap=4.2,ink='marble',r=.42){
  const l=Math.hypot(bx-ax,bz-az)
  if(l<2)return
  const n=Math.max(1,Math.round(l/gap)),beam=Math.min(1.1,(y1-y0)*.16),f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l}
  for(let i=0;i<n;i++)column(m,ax+(bx-ax)*i/n,az+(bz-az)*i/n,Math.min(r,(y1-y0)*.07),y0,y1-beam,ink,6,false)
  box(m,f,-l/2-.4,l/2+.4,-.45,.45,y1-beam,y1,ink,null,FRIEZE,1.2,beam)
}
export function extrude(m,{ring,holes},y0,y1,wall,roof=wall,kind=PLAIN,bay=3,storey=3.4,g=y0){
  const walls=(r,out)=>{
    const line=area(r)<0===out?r:[...r].reverse()
    for(let i=0;i<line.length;i++){
      const [ax,az]=line[i],[bx,bz]=line[(i+1)%line.length]
      m.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],wall,kind,Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/bay)),(y1-g)/storey,(y0-g)/storey)
    }
  }
  walls(ring,true)
  holes.forEach(h=>walls(h,false))
  if(roof)lid(m,{ring,holes},y1,roof)
}
export function lid(m,{ring,holes=[]},y,ink,slab=0,pattern=SLABS){
  const flat=r=>r.map(([x,z])=>new Vector2(x,z)),all=[ring,...holes].flat(),f=slab?frame(ring):null
  for(const face of ShapeUtils.triangulateShape(flat(ring),holes.map(flat))){
    const [a,b,c]=face.map(i=>[all[i][0],y,all[i][1]]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0
    const kind=slab?pattern+.1:PLAIN,s=v=>f?[((v[0]-f.x)*f.ux+(v[2]-f.z)*f.uz)/slab,((v[2]-f.z)*f.ux-(v[0]-f.x)*f.uz)/slab]:[0,0]
    up?m.tri(a,b,c,ink,kind,s(a),s(b),s(c)):m.tri(a,c,b,ink,kind,s(a),s(c),s(b))
  }
}
// Still water: the pattern counts metres.
export const pool=(m,part,y)=>lid(m,part,y,'water',1,WATER)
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
export function loft(m,way,steps,closed=true){
  for(let s=1;s<steps.length;s++){
    const [d0,y0]=steps[s-1],[d1,y1,ink,kind=PLAIN,bay=1,storeys=1]=steps[s],a=way(d0),b=way(d1),n=a.length
    const high=kind===SEATS?Math.hypot(d1-d0,y1-y0):storeys
    for(let i=0;i<(closed?n:n-1);i++){
      const j=(i+1)%n,l=Math.hypot(a[j][0]-a[i][0],a[j][1]-a[i][1])/bay,wide=kind===SEATS?l:Math.max(1,Math.round(l))
      m.quad([a[i][0],y0,a[i][1]],[a[j][0],y0,a[j][1]],[b[j][0],y1,b[j][1]],[b[i][0],y1,b[i][1]],ink,kind,wide,high)
    }
  }
}

/* Models. Each gets the mesh, the areas of the item, its height, and the ground below it. */
export const skirt=9
function podiumTemple(m,f,h,y,{roof='tile',wall='marble'}={}){
  const {l,w}=f,foot=Math.min(5,h*.16),eave=h*.72,gap=Math.max(2.6,w/9),r=gap*.2,floor=y+foot,beam=h*.09
  box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,floor,wall,'paving',ASHLAR,2.4,.9,y)
  cornice(m,f,-l/2,l/2,-w/2,w/2,floor-.5,.3,.5)
  // Steps in front, between two low walls.
  const steps=Math.max(4,Math.min(9,Math.round(foot/.5))),run=Math.min(1,l*.03)
  for(let i=1;i<=steps;i++)box(m,f,l/2+(i-1)*run,l/2+i*run,-w*.4,w*.4,y-2,floor-foot*i/(steps+1),wall)
  for(const s of [-1,1])box(m,f,l/2,l/2+steps*run*.8,s*w*.43-.9,s*w*.43+.9,y-2,floor-.4,wall)
  const inset=r*2.2,c0=-l*.42,c1=l*.2,cw=w*.31,p=(a,b,q)=>put(f,a,b,q)
  box(m,f,c0,c1,-cw,cw,floor,y+eave,'relief',null,ASHLAR,2.2,1.1)
  // The door with its frame.
  const dw=Math.min(3.2,cw*.42),dh=Math.min(9,(eave-foot)*.72)
  box(m,f,c1,c1+.35,-dw-.6,dw+.6,floor,floor+dh+.6,wall);m.quad(p(c1+.4,dw,floor),p(c1+.4,-dw,floor),p(c1+.4,-dw,floor+dh),p(c1+.4,dw,floor+dh),'shade')
  const across=Math.max(4,Math.round((w-2*inset)/gap)+1),along=Math.max(5,Math.round((l-2*inset)/gap)+1)
  const post=(a,b)=>{const [x,,z]=put(f,a,b,0);column(m,x,z,r,floor,y+eave,wall,r>.7?8:6)}
  for(let i=0;i<along;i++){const a=-l/2+inset+(l-2*inset)*i/(along-1);post(a,-w/2+inset);post(a,w/2-inset)}
  for(let i=1;i<across-1;i++){const b=-w/2+inset+(w-2*inset)*i/(across-1);post(l/2-inset,b);if(w>16)post(l/2-inset-gap*1.6,b)}
  box(m,f,-l/2+.3,l/2-.3,-w/2+.3,w/2-.3,y+eave,y+eave+beam,wall,null,FRIEZE,beam*.9,beam);m.quad(p(-l/2+.3,-w/2+.3,y+eave),p(l/2-.3,-w/2+.3,y+eave),p(l/2-.3,w/2-.3,y+eave),p(-l/2+.3,w/2-.3,y+eave),'relief')
  cornice(m,f,-l/2,l/2,-w/2,w/2,y+eave+beam,.5,.5,wall)
  const top=y+eave+beam+.5,rise=y+h-top
  pediment(m,f,-l/2-.7,l/2+.7,-w/2-.7,w/2+.7,top,rise,roof,wall)
  // Figures on the corners and the ridge of the front.
  for(const [b,q,tall] of [[0,top+rise-.2,h*.1],[-w/2-.3,top+.5,h*.075],[w/2+.3,top+.5,h*.075]]){const [x,,z]=put(f,l/2+.2,b,0);statue(m,x,z,q,tall,'bronze',{fine:tall>2.4,turn:Math.atan2(f.ux,f.uz)})}
  // The altar stands before the steps.
  const [x,,z]=put(f,l/2+steps*run+Math.min(6,l*.12),0,0);box(m,{...f,x,z},-1.4,1.4,-2.2,2.2,y-2,y+1.5,wall);cornice(m,{...f,x,z},-1.4,1.4,-2.2,2.2,y+1.5,.25,.3)
}
// The cella of a temple in the plan stands nearer its back.
function facing(part,rest){
  const f=frame(part.ring),inner=part.holes[0]||rest?.ring
  if(!inner)return f
  const [x,z]=middle(inner.slice(0,4))
  return (x-f.x)*f.ux+(z-f.z)*f.uz>0?back(f):f
}
export function portico(m,part,y,h,{wall='plaster',roof='tile',paved}={}){
  const {ring,holes}=part,inner=holes[0]
  if(!inner||ring.length!==4||inner.length!==4){extrude(m,part,y-skirt,y+h,wall,roof,WINDOWS,3,3.4,y);return}
  const f=frame(ring),near=ring.map(p=>inner.reduce((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])<Math.hypot(b[0]-p[0],b[1]-p[1])?a:b))
  const turned=area(ring)<0,two=h>11,eave=h*.84
  for(let i=0;i<4;i++){
    const j=(i+1)%4,[a,b]=turned?[i,j]:[j,i],o=k=>[ring[k][0],0,ring[k][1]],n=k=>[near[k][0],0,near[k][1]],at=(p,h)=>[p[0],h,p[2]]
    const long=Math.hypot(ring[i][0]-ring[j][0],ring[i][1]-ring[j][1]),deep=Math.hypot(ring[i][0]-near[i][0],ring[i][1]-near[i][1])/1.4
    const high=Math.max(1,Math.round(h/4.6)),bays=Math.max(1,Math.round(long/4.6))
    m.quad(at(o(a),y-skirt),at(o(b),y-skirt),at(o(b),y+h),at(o(a),y+h),wall,h>9?WINDOWS:ASHLAR,bays,high,-skirt/h*high)
    // A moulding below the eaves.
    const [ax,,az]=o(a),[bx,,bz]=o(b);box(m,{x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/long,uz:(bz-az)/long},-long/2-.4,long/2+.4,-.4,.4,y+h-.7,y+h,'marble',null)
    m.quad(at(o(a),y+h),at(o(b),y+h),at(n(b),y+eave),at(n(a),y+eave),roof,TILES,long,deep)
    if(deep<1.4){m.quad(at(n(b),y),at(n(a),y),at(n(a),y+eave),at(n(b),y+eave),'marble',COLUMNS,Math.max(1,Math.round(long/4.2)),two?2:1);continue}
    const span=Math.hypot(near[i][0]-near[j][0],near[i][1]-near[j][1]),gap=span>150?5:4.2
    if(two){colonnade(m,near[i],near[j],y,y+eave*.54,gap);colonnade(m,near[i],near[j],y+eave*.54,y+eave,gap,'marble',.34);m.quad(at(o(a),y+eave*.54),at(o(b),y+eave*.54),at(n(b),y+eave*.54),at(n(a),y+eave*.54),'paving')}
    else colonnade(m,near[i],near[j],y,y+eave,gap)
  }
  if(paved)lid(m,{ring:inner},y+.35,'paving',3.4)
  return f
}
export const corners=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>{const [x,,z]=put(f,a,b,0);return [x,z]})
function bathBlock(m,f,h,y,south,domed){
  const {l,w}=f,low=h*.5,storeys=h>24?2:1,g=south>0?f:back(f)
  // From here on the hot room lies on the side of growing b. Two yards for exercise and the pool are open to the sky.
  const yards=[-1,1].map(s=>corners(g,s*l*.31-l*.085,s*l*.31+l*.085,-w*.2,w*.17)),basin=corners(g,-l*.13,l*.13,-w*.43,-w*.27)
  extrude(m,{ring:corners(g,-l/2,l/2,-w/2,w/2),holes:[...yards,basin]},y-skirt,y+low,'plaster',null,LATTICE,Math.max(5,l/24),low/storeys,y)
  extrude(m,{ring:corners(g,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5),holes:[...yards,basin]},y+low-.9,y+low,'marble','terrace')
  pool(m,{ring:basin},y+.6)
  for(const yard of yards){lid(m,{ring:yard},y+.5,'sand');const c=frame(yard),q=corners(c,-c.l/2+3.4,c.l/2-3.4,-c.w/2+3.4,c.w/2-3.4),o=corners(c,-c.l/2,c.l/2,-c.w/2,c.w/2);for(let i=0;i<4;i++){const j=(i+1)%4;colonnade(m,q[i],q[j],y+.5,y+low*.62,4);m.quad([o[j][0],y+low*.72,o[j][1]],[o[i][0],y+low*.72,o[i][1]],[q[i][0],y+low*.62,q[i][1]],[q[j][0],y+low*.62,q[j][1]],'tile',TILES,20,3)}}
  // The great hall with its three vaults and the buttresses that hold them.
  const hl=Math.min(l*.3,62),hw=Math.min(w*.24,27),up=y+h*.84
  box(m,g,-hl/2,hl/2,-hw/2,hw/2,y+low,up,'plaster',null,LATTICE,hl/3,up-y-low);cornice(m,g,-hl/2,hl/2,-hw/2,hw/2,up-.7,.5,.7)
  for(let i=0;i<3;i++){const a=-hl/2+i*hl/3;pediment(m,side({...g,...at2(g,a+hl/6,0)}),-hw/2-.5,hw/2+.5,-hl/6,hl/6,up,h*.14,'tile','plaster','plaster',.3)}
  gable(m,g,-hl/2,hl/2,-hw*.4,hw*.4,up,h*.12,'tile','plaster')
  for(let i=0;i<4;i++)for(const s of [-1,1]){const a=-hl/2+i*hl/3;box(m,g,a-1.2,a+1.2,s>0?hw/2:-hw/2-4,s>0?hw/2+4:-hw/2,y+low,up-h*.08,'plaster','tile')}
  const room=(a,b,rl,rw,tall)=>{box(m,g,a-rl,a+rl,b-rw,b+rw,y+low,y+h*tall,'plaster',null,LATTICE,Math.max(5,rl/2),h*(tall-.5));hip(m,g,a-rl-.5,a+rl+.5,b-rw-.5,b+rw+.5,y+h*tall,Math.min(h*.1,rw*.5),'tile')}
  for(const s of [-1,1]){room(s*l*.31,-w*.34,l*.1,w*.09,.68);room(s*l*.31,w*.33,l*.1,w*.1,.72);room(s*l*.445,-w*.02,l*.035,w*.17,.62);room(s*l*.18,w*.35,l*.022,w*.08,.6)}
  room(0,w*.24,l*.08,w*.06,.66)
  const [x,,z]=put(g,0,w*(domed?.5:.45),0),r=Math.min(domed?19:13,w*.16)
  if(domed){
    drum(m,x,z,r,r,y-skirt,y+h*.74,'plaster',32,LATTICE,12,2,-skirt/h*2.7);drum(m,x,z,r+.7,r+.7,y+h*.71,y+h*.74,'marble',32);disc(m,x,z,r+.7,y+h*.74,'marble',32);dome(m,x,z,r*.95,y+h*.74,h*.3,'lead',32)
    for(let i=0;i<12;i++){const t=(i+.5)/12*tau;box(m,{x:x+r*Math.cos(t),z:z+r*Math.sin(t),ux:Math.cos(t),uz:Math.sin(t)},-.5,1.6,-.8,.8,y-skirt,y+h*.66,'plaster')}
  }else{drum(m,x,z,r,r,y-skirt,y+h*.62,'plaster',24,LATTICE,10,2,-skirt/h*3.2);drum(m,x,z,r+.5,r+.5,y+h*.6,y+h*.62,'marble',24);drum(m,x,z,r+.5,0,y+h*.62,y+h*.76,'tile',24)}
}
const spot2=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
export const at2=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return {x,z}}
export const each=draw=>(m,parts,h,y,o)=>parts.forEach((part,i)=>draw(m,part,h,o.under?o.under(part.ring):y,o,i,parts))
// A round limb between two points, r0 thick at the first and r1 at the other.
export function limb(m,a,b,r0,r1,ink,n=5){
  const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d)||1,[x,y,z]=d.map(v=>v/l),k=Math.hypot(x,z)
  const u=k<.01?[1,0,0]:[z/k,0,-x/k],v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]]
  const at=(o,r,i)=>{const t=i/n*tau,c=r*Math.cos(t),s=r*Math.sin(t);return o.map((q,j)=>q+u[j]*c+v[j]*s)}
  for(let i=0;i<n;i++)m.quad(at(a,r0,i),at(a,r0,i+1),at(b,r1,i+1),at(b,r1,i),ink)
}
// A walking horse of the height h at its head, looking to growing b.
export function horse(m,f,y,h,ink='bronze',lift=0){
  const p=(a,b,q)=>put(f,a*h,b*h,y+q*h),part=(a,b,r0,r1,n)=>limb(m,a,b,r0*h,r1*h,ink,n)
  part(p(0,-.33,.52),p(0,-.24,.56),.03,.12,6);part(p(0,-.24,.56),p(0,.2,.56),.12,.115,6);part(p(0,.2,.56),p(0,.32,.62),.115,.05,6)
  part(p(0,.22,.6),p(0,.38,.9),.1,.055,5);part(p(0,.36,.95),p(0,.54,.8),.055,.028,5);part(p(0,-.32,.55),p(0,-.4,.2),.03,.012,3)
  for(const [a,b,up] of [[-.07,-.25,0],[.07,-.2,0],[-.07,.2,0],[.07,.22,lift]]){part(p(a,b,.5),p(a,b+.03+up*.14,.27+up*.12),.05,.03,4);part(p(a,b+.03+up*.14,.27+up*.12),p(a,b+up*.08,up*.12),.028,.024,4)}
}
// A bronze four-horse chariot.
export function chariot(m,f,y,h){
  for(let i=0;i<4;i++)horse(m,{...f,...at2(f,(i-1.5)*h*.36,h*.28)},y,h*.98,'bronze',i%2)
  const [x,,z]=put(f,0,-h*.48,0);box(m,f,-h*.3,h*.3,-h*.62,-h*.26,y+h*.2,y+h*.26,'bronze');box(m,f,-h*.3,h*.3,-h*.32,-h*.26,y+h*.26,y+h*.6,'bronze')
  for(const s of [-1,1]){box(m,f,s*h*.29-h*.02,s*h*.29+h*.02,-h*.62,-h*.26,y+h*.26,y+h*.48,'bronze');limb(m,put(f,s*h*.32,-h*.44,y+h*.2),put(f,s*h*.37,-h*.44,y+h*.2),h*.2,h*.2,'bronze',8)}
  statue(m,x,z,y+h*.26,h*.95)
}
// A ruler on horseback, on a high base. f: its first direction runs across, the second is that of the ride.
export function rider(m,f,y,h,low=y-3){
  const foot=h*.42,top=y+foot,tall=h*.44,[x,,z]=put(f,0,-tall*.02,0)
  box(m,f,-h*.17,h*.17,-h*.3,h*.3,low,y+foot*.12,'marble');box(m,f,-h*.13,h*.13,-h*.25,h*.25,y+foot*.12,top,'marble',null,ASHLAR,1.2,.8);cornice(m,f,-h*.13,h*.13,-h*.25,h*.25,top-.25,.2,.25)
  horse(m,f,top,tall,'bronze',1);statue(m,x,z,top+tall*.5,h-foot-tall*.5,'bronze',{turn:Math.atan2(-f.uz,f.ux)})
}
// An arch of honour: columns on both faces, a moulding, and an upper wall with the inscription.
function honour(m,f,h,y,holes,posts,group){
  const {l,w}=f,mid=y+h*.7,p=(a,b,q)=>put(f,a,b,q),deep=Math.max(2,w/2-.9)
  pierced(m,f,-l/2,l/2,-deep,deep,y-2,mid,holes,'marble')
  cornice(m,f,-l/2,l/2,-deep,deep,mid,1.1,h*.05);box(m,f,-l/2+.4,l/2-.4,-deep+.2,deep-.2,mid+h*.05,y+h-.7,'marble',null,ASHLAR,2,1);cornice(m,f,-l/2+.4,l/2-.4,-deep+.2,deep-.2,y+h-.7,.5,.7)
  for(const s of [1,-1]){
    for(const a of posts){const [x,,z]=put(f,a*l,s*(deep+.7),0),c={...f,x,z},t=h*.17;box(m,c,-.95,.95,-.8,.8,y-2,y+t,'marble');column(m,x,z,Math.min(.6,h*.03),y+t,mid,'stone',8);if(h>14)statue(m,x,z,mid+h*.05,h*.13,'relief')}
    const a=s*l*.27,b=s*(deep-.1),q0=mid+h*.09,q1=y+h-1.6;m.quad(p(-a,b,q0),p(a,b,q0),p(a,b,q1),p(-a,b,q1),'bronze',ASHLAR,1,4)
  }
  if(group)chariot(m,f,y+h,h*.15)
}
// A standing figure in a long robe: height, half its breadth and depth. The small ones of gables and roofs have fewer parts.
const figure=[[0,.13,.11],[.05,.115,.1],[.3,.108,.092],[.47,.1,.085],[.6,.09,.075],[.73,.122,.085],[.81,.115,.068],[.845,.045,.045],[.87,.042,.045],[.905,.054,.062],[.955,.05,.058],[1,.012,.014]]
const small=[[0,.13,.11],[.5,.098,.085],[.73,.125,.085],[.83,.085,.055],[.87,.045,.05],[.94,.056,.062],[1,.012,.014]]
/** Who walks through the city sees statues, capitals, reliefs and doors from near by: src/walks/romeCity.js then sets take, which gets each of them, and answers true where it draws it itself. */
export const close={take:null}
export function statue(m,x,z,y,h,ink='bronze',{turn=0,fine=h>2.6}={}){
  if(close.take?.('statue',{x,y,z,h,ink,turn}))return
  const rows=fine?figure:small,n=fine?9:6,first=m.count,c=Math.cos(turn),s=Math.sin(turn)
  const at=(u,q,v)=>[x+(u*c+v*s)*h,y+q*h,z+(v*c-u*s)*h],ring=([q,a,b],i)=>at(a*Math.cos(i/n*tau),q,-b*Math.sin(i/n*tau))
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++)m.quad(ring(rows[j-1],i),ring(rows[j-1],i+1),ring(rows[j],i+1),ring(rows[j],i),ink,fine&&j<7?FLUTES:PLAIN,1,1,0,i)
  m.round(first,x,z)
  if(!fine)return
  const arm=(...points)=>{for(let i=1;i<points.length;i++)limb(m,at(...points[i-1]),at(...points[i]),h*(.036-.006*i),h*(.03-.006*i),ink,5)}
  arm([.11,.785,0],[.175,.655,.03],[.215,.76,.13]);arm([-.11,.785,0],[-.15,.63,.02],[-.07,.55,.1])
}
export const ringLid=(m,x,z,r0,r1,y,ink,n=64)=>{for(let i=0;i<n;i++){const p=(t,r)=>[x+r*Math.cos(t/n*tau),y,z-r*Math.sin(t/n*tau)];m.quad(p(i,r0),p(i+1,r0),p(i+1,r1),p(i,r1),ink)}}
// Storeys of arches with half columns, a moulding above each. The last one may be a closed wall with small windows.
function orders(y,h,n,bay,attic,figures){
  const out=[],each=h/(n+(attic?.95:0))
  for(let i=0;i<n+(attic?1:0);i++){
    const top=i===n?h:each*(i+1)
    out.push([0,y+top-.9,'marble',i===n?ATTIC:figures&&i?STATUES:ORDER,bay,1],[-.8,y+top-.7,'marble'],[-.8,y+top,'marble'],[0,y+top,'marble'])
  }
  return out
}
const battlement=(m,f,a0,a1,b,y,ink='brick')=>{for(const s of [1,-1])m.quad(put(f,a0,s*b,y),put(f,a1,s*b,y),put(f,a1,s*b,y+1.5),put(f,a0,s*b,y+1.5),ink,MERLONS,Math.max(1,Math.round((a1-a0)/2)),1)}
export const models={
  none(){},
  paving:each((m,part,h,y)=>lid(m,part,y+.4,'paving',3)),
  water:each((m,part,h,y)=>pool(m,part,y+.5)),
  block:each((m,part,h,y)=>{extrude(m,part,y-skirt,y+h-.5,'marble',null,ASHLAR,2.2,.9,y);extrude(m,part,y+h-.5,y+h,'marble','stone')}),
  basin:each((m,part,h,y)=>{
    const [x,z]=middle(part.ring),grown=part.ring.map(([a,b])=>{const l=Math.hypot(a-x,b-z);return [a+(a-x)/l*7,b+(b-z)/l*7]})
    extrude(m,{ring:grown,holes:[part.ring]},y-skirt,y+h,'stone','paving');pool(m,part,y+1)
  }),
  hall:each((m,part,h,y)=>{
    const f=frame(part.ring),{l,w}=f,top=y+h*.76,p=(a,b,q)=>put(f,a,b,q)
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,top,'plaster',null,LATTICE,6,h*.38,y);cornice(m,f,-l/2,l/2,-w/2,w/2,top,.6,.7);box(m,f,-l/2-.25,l/2+.25,-w/2-.25,w/2+.25,y-2,y+1.6,'marble',null)
    pediment(m,f,-l/2-.7,l/2+.7,-w/2-.7,w/2+.7,top+.7,h*.24-.7,'tile','marble')
    const d=Math.min(2.2,w*.12),t=Math.min(6,h*.3);for(const s of [1,-1]){const a=s*(l/2+.35);m.quad(p(a,s*d,y),p(a,-s*d,y),p(a,-s*d,y+t),p(a,s*d,y+t),'bronze')}
  }),
  vault:each((m,part,h,y)=>{const f=frame(part.ring);box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h*.7,'brick',null,ARCADE,6,h*.7,y);cornice(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y+h*.7-.5,.4,.5);pediment(m,f,-f.l/2-.4,f.l/2+.4,-f.w/2-.4,f.w/2+.4,y+h*.7,h*.3,'tile','brick','brick')}),
  arcade:each((m,part,h,y)=>{const n=Math.max(1,Math.round(h/8));extrude(m,part,y-skirt,y+h-1.2,'stone',null,ORDER,6,(h-1.2)/n,y);extrude(m,part,y+h-1.2,y+h,'marble',null);lid(m,part,y+h-.9,'paving',2.4)}),
  // The senate house: smooth walls, one door, three windows above it and a porch before the front.
  curia:each((m,part,h,y,o)=>{
    // It looks southwest onto the Comitium.
    const west=g=>g.uz-g.ux,f=[side,back,g=>back(side(g))].reduce((best,turn)=>{const g=turn(frame(part.ring));return west(g)>west(best)?g:best},frame(part.ring))
    const {l,w}=f,top=y+h*.78,a=l/2+.06,p=(b,q)=>put(f,a,b,q),hole=(b,r,q0,q1,ink)=>{m.quad(p(b+r+.35,q0-.3),p(b-r-.35,q0-.3),p(b-r-.35,q1+.4),p(b+r+.35,q1+.4),'marble');const c=q=>put(f,a+.05,q[0],q[1]);m.quad(c([b+r,q0]),c([b-r,q0]),c([b-r,q1]),c([b+r,q1]),ink)}
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,top,'plaster',null,ASHLAR,2.4,.9,y);box(m,f,-l/2-.2,l/2+.2,-w/2-.2,w/2+.2,y-2,y+4.4,'marble',null,ASHLAR,2.4,1.1,y);cornice(m,f,-l/2,l/2,-w/2,w/2,top,.7,.8)
    pediment(m,f,-l/2-.8,l/2+.8,-w/2-.8,w/2+.8,top+.8,h*.22-.8,'tile','marble','plaster')
    for(const b of [-1,0,1])hole(b*w*.24,1.5,y+h*.46,y+h*.64,'shade')
    {const [x,,z]=put(f,l/2,0,0);close.take?.('curia',{x,y,z,h,w,top,turn:Math.atan2(f.ux,f.uz)})}
    for(const s of [-1,1])for(const e of [-1,1])box(m,f,e*(l/2-1.4)-1.4,e*(l/2-1.4)+1.4,s>0?w/2:-w/2-1.1,s>0?w/2+1.1:-w/2,y-skirt,top,'plaster')
    // The porch and its columns.
    const e=l/2+4.4;box(m,f,l/2,e+.6,-w/2,w/2,y-skirt,y+.9,'marble');for(let i=0;i<8;i++){const [x,,z]=put(f,e-.4,-w/2+.8+(w-1.6)*i/7,0);column(m,x,z,.42,y+.9,y+h*.32,'marble',10)}
    box(m,f,l/2,e+.2,-w/2,w/2,y+h*.32,y+h*.37,'marble',null,FRIEZE,1.1,h*.05);m.quad(put(f,l/2,-w/2-.4,y+h*.44),put(f,l/2,w/2+.4,y+h*.44),put(f,e+.7,w/2+.4,y+h*.37),put(f,e+.7,-w/2-.4,y+h*.37),'tile',TILES,w,5)
    const door=(b,q)=>put(f,l/2+.35,b,q);m.quad(door(2,y+.9),door(-2,y+.9),door(-2,y+h*.27),door(2,y+h*.27),'bronze',ASHLAR,2,4)
  }),
  court:each((m,part,h,y,o,i,parts)=>{
    // Temples inside the colonnade of the plan.
    if(i&&part.ring.length===4&&parts[0].holes.length&&inside(parts[0].ring,...middle(part.ring))){podiumTemple(m,frame(part.ring),Math.max(h,15),y);return}
    if(part.holes.length){portico(m,part,y,h,{paved:o.paved});return}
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
    if(part.holes.length){portico(m,part,y,Math.min(11,h*.5),{paved:!o.green});return}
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
    drum(m,f.x,f.z,r*.66,r*.66,y+h*.1,y+h*.74,'relief',20,ASHLAR,18,7)
    for(let i=0;i<n;i++)column(m,f.x+r*.9*Math.cos(i/n*tau),f.z+r*.9*Math.sin(i/n*tau),Math.max(.35,r*.05),y+h*.1,y+h*.68)
    drum(m,f.x,f.z,r*.97,r*.97,y+h*.68,y+h*.75,'marble',24,FRIEZE,r*7,1);drum(m,f.x,f.z,r*1.05,r*1.05,y+h*.75,y+h*.78,'marble',24)
    drum(m,f.x,f.z,r*1.05,r*.1,y+h*.78,y+h*.95,'tile',24,TILES,r*6.5,r);drum(m,f.x,f.z,r*.1,r*.05,y+h*.93,y+h,'bronze',8)
  },
  basilica:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),{l,w}=f,n=h>20?2:1,low=h*.5
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+low,'plaster',null,ORDER,5.4,low/n,y);cornice(m,f,-l/2,l/2,-w/2,w/2,y+low,.5,.5)
    const nave=w*.26,p=(a,b,q)=>put(f,a,b,q),slope=Math.hypot(w/2-nave,h*.1),e=y+low+.5
    for(const s of [1,-1]){
      m.quad(p(-s*l/2,s*w/2,e),p(s*l/2,s*w/2,e),p(s*l/2,s*nave,y+h*.62),p(-s*l/2,s*nave,y+h*.62),'tile',TILES,l,slope)
      // The ends of the lower roofs.
      for(const a of [-l/2,l/2])m.tri(...(s*a>0?[p(a,s*w/2,e),p(a,s*nave,e),p(a,s*nave,y+h*.62)]:[p(a,s*nave,e),p(a,s*w/2,e),p(a,s*nave,y+h*.62)]),'plaster')
    }
    box(m,f,-l/2,l/2,-nave,nave,y+low,y+h*.8,'plaster',null,LATTICE,4.6,h*.18,y+h*.62);cornice(m,f,-l/2,l/2,-nave,nave,y+h*.8,.5,.5)
    pediment(m,f,-l/2-.6,l/2+.6,-nave-.6,nave+.6,y+h*.8+.5,h*.2-.5,o.roof||'tile','marble','plaster')
    // The court in front of a church.
    parts.slice(1).forEach(q=>{if(q.holes.length)portico(m,q,y,8,{paved:true})})
  },
  vaults:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),{l,w}=f,n=w*.21,low=h*.66
    box(m,f,-l/2,l/2,-w/2,w/2,y-skirt,y+low,'brick','paving',ORDER,l/9,low/2,y);cornice(m,f,-l/2,l/2,-w/2,w/2,y+low-.8,.7,.8)
    box(m,f,-l*.42,l*.42,-n,n,y+low,y+h*.86,'brick',null,LATTICE,l*.28,h*.2);cornice(m,f,-l*.42,l*.42,-n,n,y+h*.86-.6,.5,.6)
    pediment(m,f,-l*.42-.6,l*.42+.6,-n-.6,n+.6,y+h*.86,h*.14,'bronze','marble','brick')
    for(let i=-1;i<2;i++)for(const s of [-1,1]){
      pediment(m,side({...f,...at2(f,i*l*.3,s*w*.355)}),-w*.145,w*.145,-l*.13,l*.13,y+low,h*.1,'tile','brick','brick',.3)
      if(i<1){const a=(i+.5)*l*.3;box(m,f,a-1.8,a+1.8,s>0?n:-w*.42,s>0?w*.42:-n,y+low,y+h*.76,'brick','tile')}
    }
  },
  pantheon:(m,parts,h,y)=>{
    // The rotunda lies at the round end of the outline, the porch at the other, to the north.
    let f=frame(parts[0].ring)
    if(f.uz>0)f=back(f)
    const r=f.w/2*.96,c=put(f,-f.l/2+r,0,0),[x,,z]=c,porch=Math.min(17,f.w*.3)
    drum(m,x,z,r,r,y-skirt,y+h*.7,'brick',64,ASHLAR,120,48)
    for(const q of [.22,.45,.69])drum(m,x,z,r+.7,r+.7,y+h*q,y+h*(q+.025),'marble',64),ringLid(m,x,z,r+.7,r-.1,y+h*(q+.025),'marble')
    ringLid(m,x,z,r+.7,r*.9,y+h*.715,'paving')
    // The steps at the foot of the dome.
    for(let i=0;i<5;i++){const a=r*(.95-i*.035),q=y+h*(.715+i*.022);drum(m,x,z,a,a,q,q+h*.022,'lead',64);ringLid(m,x,z,a,a-r*.04,q+h*.022,'lead')}
    dome(m,x,z,r*.9,y+h*.76,h*.2525,'bronze',64,.13);drum(m,x,z,r*.2,r*.2,y+h*.985,y+h,'bronze',32);disc(m,x,z,r*.19,y+h*.993,'shade',32)
    const a0=-f.l/2+r*1.8,a1=f.l/2,top=y+15.5,back_=a0+(a1-a0)*.45,p=(a,b,q)=>put(f,a,b,q)
    box(m,f,a0,back_,-porch,porch,y-skirt,top+7,'brick','paving',ASHLAR,2,.9);cornice(m,f,a0,back_,-porch,porch,top+6.4,.5,.6)
    pediment(m,f,back_-1,back_+.5,-porch,porch,top+7,6,'tile','brick','brick',.3)
    box(m,f,a0,a1,-porch,porch,y-skirt,y+1.3,'marble');for(let i=1;i<4;i++)box(m,f,a1,a1+i*.6,-porch,porch,y-2,y+1.3-i*.33,'marble')
    m.quad(p(back_+.1,3.2,y+1.3),p(back_+.1,-3.2,y+1.3),p(back_+.1,-3.2,y+12),p(back_+.1,3.2,y+12),'bronze')
    for(const row of [0,1,2])for(let i=0;i<8;i++){if(row&&![0,2,5,7].includes(i))continue;const [px,,pz]=put(f,a1-1.2-row*4.6,-porch+1.2+(2*porch-2.4)*i/7,0);column(m,px,pz,.78,y+1.3,top-2,'stone',12)}
    box(m,f,back_,a1,-porch,porch,top-2,top-.5,'marble',null,FRIEZE,1.4,1.5);cornice(m,f,back_,a1,-porch,porch,top-.5,.6,.5);pediment(m,f,back_,a1+.7,-porch-.7,porch+.7,top,8,'bronze','marble')
  },
  arena:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),n=h>40?80:64,inner=parts[0].holes[0]&&frame(parts[0].holes[0])
    const deep=inner?(f.w-inner.w)/2:f.w*.33
    const way=d=>Array.from({length:n},(_,i)=>{const t=i/n*tau,[x,,z]=put(f,(f.l/2-d)*Math.cos(t),-(f.w/2-d)*Math.sin(t),0);return [x,z]})
    const bay=h>40?6.8:5
    // Walls and walks divide the seats: wooden ones on top, two blocks of stone, and broad steps for the chairs of the senators.
    const blocks=[[deep*.34,y+h*.6,'timber',SEATS],[deep*.35,y+h*.52,'marble',WINDOWS,4,1],[deep*.38,y+h*.515,'paving'],[deep*.6,y+h*.31,'seat',SEATS],[deep*.605,y+h*.27,'marble',WINDOWS,5,1],[deep*.63,y+h*.265,'paving'],[deep*.86,y+h*.13,'seat',SEATS],[deep*.865,y+h*.11,'marble'],[deep*.95,y+h*.085,'marble',SEATS]]
    loft(m,way,[[0,y-skirt],[0,y,'stone'],...orders(y,h,h>40?3:2,bay,h>40,h>40),[2,y+h,'marble'],[2.1,y+h*.9,'stone'],[deep*.18,y+h*.88,'tile'],[deep*.2,y+h*.7,'marble',COLUMNS,4],...(h>40?blocks:[[deep*.95,y+h*.08,'seat',SEATS]]),[deep,y+h*.08,'marble'],[deep+.1,y,'red']])
    lid(m,{ring:way(deep-.5)},y+.4,'sand')
    // The gates of the emperor and of the officials, on the short axis, carry chariots.
    if(h>40)for(const s of [-1,1]){const g={...f,...at2(f,0,s*(f.w/2+1.2))},d=s>0?g:back(g);box(m,d,-4.6,4.6,-1.6,2.6,y-skirt,y+h*.25,'marble');pierced(m,d,-4.6,4.6,2.6,2.9,y-1,y+h*.25,[[0,2.4,y+h*.19]],'marble');cornice(m,d,-4.6,4.6,-1.6,2.9,y+h*.25,.4,.7);for(const a of [-3.6,3.6]){const [x,,z]=put(d,a,3.4,0);column(m,x,z,.5,y,y+h*.25,'marble',10)}chariot(m,{...d,...at2(d,0,.8)},y+h*.25+.7,3.4)}
    // Masts that held the awning.
    if(h>40)way(.6).forEach(([x,z])=>drum(m,x,z,.35,.25,y+h*.93,y+h+5,'wood',3))
  },
  theatre:(m,parts,h,y)=>{
    const stage=frame(parts.find(p=>p.ring.length===4).ring),half=parts.find(p=>p.ring.length>4).ring,[hx,hz]=middle(half)
    // b points from the stage to the seats.
    const s=(hx-stage.x)*-stage.uz+(hz-stage.z)*stage.ux>0?1:-1,r=stage.l/1.7,c=put(stage,0,s*r*.31,0),n=36
    const way=d=>Array.from({length:n+1},(_,i)=>{const t=-.04*Math.PI+i/n*1.08*Math.PI,q=r-d;return [c[0]+q*Math.cos(t)*stage.ux-s*q*Math.sin(t)*stage.uz,c[2]+q*Math.cos(t)*stage.uz+s*q*Math.sin(t)*stage.ux]})
    const order=s>0?d=>way(d).reverse():way,seat=r*.64
    loft(m,order,[[0,y-skirt],[0,y,'stone'],...orders(y,h,2,5.5,true),[1.6,y+h,'marble'],[1.7,y+h*.88,'stone'],[seat*.12,y+h*.86,'tile'],[seat*.13,y+h*.74,'marble',COLUMNS,4],[seat,y+1.5,'seat',SEATS],[seat+.1,y,'marble']],false)
    // The two ends of the seats.
    for(const i of [0,n]){
      const p=d=>order(d)[i],a=p(0),b=p(1.7),e=p(seat),v=(q,t)=>[q[0],t,q[1]],one=[v(a,y-skirt),v(e,y-skirt),v(e,y+1.5),v(b,y+h*.74),v(a,y+h)]
      for(let k=1;k<4;k++){m.tri(one[0],one[k],one[k+1],'stone');m.tri(one[0],one[k+1],one[k],'stone')}
    }
    lid(m,{ring:order(seat-.5)},y+.4,'paving')
    const sl=stage.l/2,sw=stage.w/2,wall_=h*.84
    box(m,stage,-sl,sl,-sw,sw,y-skirt,y+wall_,'marble',null,ORDER,5,wall_/3,y);cornice(m,stage,-sl,sl,-sw,sw,y+wall_-.6,.6,.7);pediment(m,stage,-sl-.5,sl+.5,-sw-.5,sw+.5,y+wall_,h*.12)
    // Three rows of columns behind the actors.
    for(let i=0;i<3;i++){const e=t=>{const [x,,z]=put(stage,t*sl*.72,s*(sw+1.5),0);return [x,z]};colonnade(m,e(-1),e(1),y+1.2+i*(wall_-1.2)/3,y+1.2+(i+1)*(wall_-1.2)/3,4,'marble',.5)}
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
    loft(m,way,[[0,y-skirt],...(h>9?orders(y,h,h>18?3:2,6):[[0,y,'stone'],[0,y+h,'stone',ARCADE,6,1]]),[2,y+h,'marble'],...(h>18?[[2.1,y+h*.93,'stone'],[deep*.15,y+h*.9,'tile'],[deep*.16,y+h*.74,'marble',COLUMNS,4],[deep*.5,y+h*.44,'timber',SEATS],[deep*.505,y+h*.4,'marble',WINDOWS,5,1],[deep*.54,y+h*.395,'paving']]:[]),[deep*.96,y+h*.1,'seat',SEATS],[deep,y+h*.1,'marble'],[deep+.1,y,'stone']],false)
    lid(m,{ring:way(deep-.5)},y+.4,'sand')
    // Starting gates, the barrier with its turning posts, and the obelisks.
    if(h>9)box(m,f,-l/2-7,-l/2+7,-w/2,w/2,y-skirt,y+Math.min(9,h*.4),'marble','tile',ORDER,6,Math.min(9,h*.4),y)
    if(o.spina===false)return
    const great=h>18,half=great?3.8:2.5,top=y+Math.min(1.6,h*.2),cone=Math.min(7,h*.6)
    box(m,f,-l*.28,l*.28,-half,half,y,top,'marble',great?'paving':'marble')
    // Three gilded cones on a round base at each end.
    for(const e of [-1,1]){const [px,,pz]=put(f,e*l*.295,0,0);drum(m,px,pz,half+1,half+1,y,top,'marble',18);disc(m,px,pz,half+1,top,'marble',18);for(const [a,b] of [[e*1.7,0],[-e*.9,1.7],[-e*.9,-1.7]]){const [x,,z]=put(f,e*l*.295+a,b,0);drum(m,x,z,1.1,.25,top,top+cone,'gold',10);dome(m,x,z,.42,top+cone-.1,.8,'gold',8)}}
    if(great){
      // Basins of water, and between them shrines, statues on columns, and the seven eggs and dolphins that counted the laps.
      for(const [a,b] of [[-.27,-.235],[-.2,-.165],[-.08,-.02],[.06,.12],[.165,.2],[.235,.27]]){pool(m,{ring:corners(f,l*a,l*b,-half+1,half-1)},top+.12);for(const s of [-1,1])box(m,f,l*a,l*b,s*(half-.7)-.3,s*(half-.7)+.3,top,top+.5,'marble')}
      for(const [a,tall] of [[-.22,9],[-.145,11],[.135,11],[.22,9]]){const [x,,z]=put(f,l*a,0,0);box(m,{...f,x,z},-1.1,1.1,-1.1,1.1,top,top+1.2,'marble');column(m,x,z,.5,top+1.2,top+tall,'red',10);statue(m,x,z,top+tall,3.2,'gold')}
      for(const [a,eggs] of [[-.115,true],[.035,false]]){const g={...f,...at2(f,l*a,0)};for(const e of [-3.4,3.4])for(const b of [-1.2,1.2]){const [x,,z]=put(g,e,b,0);column(m,x,z,.3,top,top+5,'marble',8)}box(m,g,-3.9,3.9,-1.6,1.6,top+5,top+5.6,'marble');for(let i=0;i<7;i++)eggs?dome(m,...spot2(g,(i-3)*1.05,0),.36,top+5.6,.95,'marble',8):limb(m,put(g,(i-3)*1.05,-.7,top+5.7),put(g,(i-3)*1.05,.7,top+6.7),.3,.08,'bronze',5)}
      for(const a of [-.185,.18]){const g={...f,...at2(f,l*a,0)};box(m,g,-1.7,1.7,-1.5,1.5,top,top+3,'marble',null,ASHLAR,1.2,.6);gable(m,g,-2,2,-1.8,1.8,top+3,1.1)}
    }
    for(const [a,tall] of o.obelisks||[])models.obelisk(m,null,tall,y+1.6,{at:put(f,l*a,0,0)})
  },
  baths:(m,parts,h,y,o)=>{
    const yard=parts.length>1&&parts[0].holes.length
    if(yard)portico(m,parts[0],y,10)
    // The hot rooms look to the south-west, into the afternoon sun.
    const f=frame(parts.at(-1).ring),[,,z]=put(f,0,1,0)
    bathBlock(m,f,h,y,z>f.z?1:-1,o.domed)
  },
  bathsDome:(m,parts,h,y)=>models.baths(m,parts,h,y,{domed:true}),
  palace:each((m,part,h,y)=>{
    const f=frame(part.ring),{l,w}=f,d=Math.min(l,w)*.22,hole=part.holes[0]
    const yard=hole?{...part,holes:[hole]}:{ring:corners(f,-l/2,l/2,-w/2,w/2),holes:[corners(f,-l/2+d,l/2-d,-w/2+d,w/2-d)]},big=l>60&&w>45&&yard.ring.length===4
    portico(m,yard,y,big?h*.72:h)
    if(!big)return
    // Halls of state rise over the wings, a basin lies in the garden between them.
    const inner=frame(yard.holes[0]),da=(l-inner.l)/2,db=(w-inner.w)/2
    const hall=(g,a,b,rl,rw)=>{if(Math.min(rl,rw)<4)return;box(m,g,a-rl,a+rl,b-rw,b+rw,y+h*.5,y+h*.86,'plaster',null,LATTICE,6,h*.3,y+h*.54);cornice(m,g,a-rl,a+rl,b-rw,b+rw,y+h*.86-.5,.5,.6);pediment(m,g,a-rl-.6,a+rl+.6,b-rw-.6,b+rw+.6,y+h*.86,h*.14)}
    for(const s of [-1,1]){hall(f,s*(l/2-da/2),0,da/2-1.2,w*.15);hall(side(f),s*(w/2-db/2),0,db/2-1.2,l*.12)}
    const basin=corners(inner,-inner.l*.2,inner.l*.2,-inner.w*.14,inner.w*.14),rim=corners(inner,-inner.l*.2-1,inner.l*.2+1,-inner.w*.14-1,inner.w*.14+1)
    extrude(m,{ring:rim,holes:[basin]},y-1,y+1,'marble');pool(m,{ring:basin},y+.7)
  }),
  sheds:each((m,part,h,y)=>{
    const f=frame(part.ring),n=Math.round(f.l/9.7),step=f.l/n
    box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y+h*.7,'plaster',null,ARCADE,step/2,h*.7,y)
    for(let i=0;i<n;i++)gable(m,side({...f,...at2(f,-f.l/2+(i+.5)*step,0)}),-f.w/2,f.w/2,-step/2,step/2,y+h*.7,h*.3,'tile','plaster')
  }),
  arch:each((m,part,h,y)=>{const f=frame(part.ring);honour(m,f,h,y,[[0,f.l*.2,y+h*.58]],h>8?[-.42,-.28,.28,.42]:[],h>14)}),
  arch3:each((m,part,h,y)=>{const f=frame(part.ring);honour(m,f,h,y,[[0,f.l*.13,y+h*.56],[-f.l*.31,f.l*.065,y+h*.36],[f.l*.31,f.l*.065,y+h*.36]],[-.43,-.19,.19,.43],h>18)}),
  gate:(m,parts,h,y,{direction:[ux,uz]=[1,0],at,square}={})=>{
    const [x,z]=at||middle(parts[0].ring),f={x,z,ux,uz,l:22,w:8}
    if(square){
      // A Greek gate: a passage between two square towers.
      pierced(m,f,-4.5,4.5,-2.6,2.6,y-3,y+h*.66,[[0,1.9,y+4.6]],'stone');battlement(m,f,-4.5,4.5,2.4,y+h*.66,'plaster')
      for(const s of [-1,1]){const t={...f,...at2(f,s*7.8,0)};box(m,t,-3.6,3.6,-4.2,4.2,y-skirt,y+2,'stone',null,ASHLAR,1.6,.6,y);box(m,t,-3.5,3.5,-4.1,4.1,y+2,y+h,'plaster','stone',ATTIC,3.5,(h-2)/2,y+2);battlement(m,t,-3.5,3.5,4.1,y+h,'plaster');battlement(m,side(t),-4.1,4.1,3.5,y+h,'plaster')}
      return
    }
    pierced(m,f,-6,6,-3,3,y-3,y+h*.5,[[0,2.4,y+6.4]],'stone');box(m,f,-6,6,-2.6,2.6,y+h*.5,y+h*.74,'brick','paving',ARCADE,2.4,h*.24);cornice(m,f,-6,6,-3,3,y+h*.5,.3,.4);battlement(m,f,-6,6,2.6,y+h*.74)
    for(const s of [-1,1]){const [px,,pz]=put(f,s*8.4,0,0);drum(m,px,pz,4.4,4.2,y-skirt,y+h,'brick',20,ARCADE,8,3,-skirt/h*3);drum(m,px,pz,4.6,4.6,y+h*.64,y+h*.67,'stone',20);disc(m,px,pz,4.2,y+h-.4,'paving',20);drum(m,px,pz,4.3,4.3,y+h,y+h+1.4,'brick',20,MERLONS,14,1)}
  },
  camp:(m,parts,h,y,{under})=>{
    const {ring}=parts[0],f=frame(ring),shrink=ring.map(([x,z])=>{const l=Math.hypot(x-f.x,z-f.z);return [x-(x-f.x)/l*4,z-(z-f.z)/l*4]})
    extrude(m,{ring,holes:[shrink]},y-skirt,y+h,'brick','stone',WINDOWS,5,h/2,y);extrude(m,{ring,holes:[]},y+h,y+h+1.4,'brick',null,MERLONS,2,1.4)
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
    box(m,{...f,ux:1,uz:0},-r*1.6,r*1.6,-r*1.6,r*1.6,y-3,y+foot,'marble','marble',FRIEZE,2,foot+3);cornice(m,{...f,ux:1,uz:0},-r*1.6,r*1.6,-r*1.6,r*1.6,y+foot,.4,.5)
    drum(m,f.x,f.z,r*1.35,r*1.15,y+foot,y+foot+r*.7,'marble',20);drum(m,f.x,f.z,r,r*.9,y+foot+r*.7,y+h*.87,'marble',24,h>30?SPIRAL:PLAIN,1,22);drum(m,f.x,f.z,r*.92,r*1.3,y+h*.87,y+h*.9,'marble',20);box(m,{...f,ux:1,uz:0},-r*1.2,r*1.2,-r*1.2,r*1.2,y+h*.9,y+h*.92,'marble')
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
  dome:each((m,part,h,y)=>{const f=frame(part.ring),r=f.w/2;drum(m,f.x,f.z,r,r,y-skirt,y+h*.55,'brick',30,LATTICE,10,2,-skirt/h*3.6);drum(m,f.x,f.z,r+.5,r+.5,y+h*.53,y+h*.56,'marble',30);ringLid(m,f.x,f.z,r+.5,r*.9,y+h*.56,'marble',30);dome(m,f.x,f.z,r*.94,y+h*.56,h*.44,'lead',30)
    for(let i=0;i<10;i++){const t=i/10*tau;box(m,{x:f.x+r*Math.cos(t),z:f.z+r*Math.sin(t),ux:Math.cos(t),uz:Math.sin(t)},-.4,1.2,-.6,.6,y-skirt,y+h*.5,'brick')}}),
  pyramid:each((m,part,h,y)=>{
    const f=frame(part.ring),p=(a,b,q)=>put(f,a*f.l/2,b*f.w/2,q),top=[f.x,y+h,f.z]
    box(m,f,-f.l/2,f.l/2,-f.w/2,f.w/2,y-skirt,y,'marble');m.tri(p(-1,1,y),p(1,1,y),top,'marble');m.tri(p(1,1,y),p(1,-1,y),top,'marble');m.tri(p(1,-1,y),p(-1,-1,y),top,'marble');m.tri(p(-1,-1,y),p(-1,1,y),top,'marble')
  }),
  mound:each((m,part,h,y)=>{const f=frame(part.ring);loft(m,d=>Array.from({length:28},(_,i)=>{const t=i/28*tau,k=1+.09*Math.sin(3*t)+.05*Math.sin(7*t),[x,,z]=put(f,(f.l/2-d)*k*Math.cos(t),-(f.w/2-d*f.w/f.l)*k*Math.sin(t),0);return [x,z]}),[[0,y-skirt],[0,y+1,'red'],[f.l*.17,y+h*.62,'brick'],[f.l*.31,y+h*.94,'brick'],[f.l*.45,y+h,'brick'],[f.l*.4999,y+h,'brick']])}),
  tiers:(m,parts,h,y)=>{
    // The plan also shows the core of the tomb.
    const f=frame(parts.toSorted((a,b)=>area2(b.ring)-area2(a.ring))[0].ring),r=f.w/2
    drum(m,f.x,f.z,r,r,y-skirt,y+h*.27,'marble',48,ORDER,36,1,-skirt/h/.27);drum(m,f.x,f.z,r+.6,r+.6,y+h*.255,y+h*.275,'marble',48);drum(m,f.x,f.z,r,r*.62,y+h*.27,y+h*.46,'green',40)
    drum(m,f.x,f.z,r*.5,r*.5,y+h*.44,y+h*.68,'marble',32,ASHLAR,60,10);for(let i=0;i<32;i++)column(m,f.x+r*.56*Math.cos(i/32*tau),f.z+r*.56*Math.sin(i/32*tau),.6,y+h*.46,y+h*.67,'marble',6);drum(m,f.x,f.z,r*.6,r*.6,y+h*.67,y+h*.7,'marble',32,FRIEZE,80,1);drum(m,f.x,f.z,r*.61,r*.1,y+h*.7,y+h*.86,'green',32);disc(m,f.x,f.z,r*.1,y+h*.86,'marble',12)
    statue(m,f.x,f.z,y+h*.86,h*.14)
    trees(m,f.x,f.z,r*.8,y+h*.36,20,6)
  },
  hadrian:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),s=44,r=32
    // The square base stands parallel to the river.
    const q={x:f.x,z:f.z,ux:Math.cos(.05),uz:Math.sin(.05)}
    box(m,q,-s,s,-s,s,y-skirt,y+h*.21,'marble','paving',ASHLAR,3,1,y);cornice(m,q,-s,s,-s,s,y+h*.21-1.4,.9,1.4);drum(m,f.x,f.z,r,r,y+h*.21,y+h*.6,'marble',48,ASHLAR,70,18);for(let i=0;i<40;i++)column(m,f.x+(r+1)*Math.cos(i/40*tau),f.z+(r+1)*Math.sin(i/40*tau),.85,y+h*.21,y+h*.58,'marble',6);drum(m,f.x,f.z,r+2,r+2,y+h*.58,y+h*.63,'marble',48,FRIEZE,120,1);ringLid(m,f.x,f.z,r+2,r-1,y+h*.63,'marble',48)
    for(const a of [-1,1])for(const b of [-1,1]){const [x,,z]=put(q,a*(s-3),b*(s-3),0);box(m,{...q,x,z},-2,2,-2,2,y+h*.21,y+h*.25,'marble');statue(m,x,z,y+h*.25,7)};drum(m,f.x,f.z,r,r*.42,y+h*.63,y+h*.72,'green',40)
    trees(m,f.x,f.z,r*.75,y+h*.66,18,6);drum(m,f.x,f.z,r*.26,r*.26,y+h*.68,y+h*.84,'marble',20,ASHLAR,24,6);for(let i=0;i<14;i++)column(m,f.x+r*.31*Math.cos(i/14*tau),f.z+r*.31*Math.sin(i/14*tau),.5,y+h*.68,y+h*.82,'marble',6);drum(m,f.x,f.z,r*.34,r*.34,y+h*.82,y+h*.84,'marble',20);disc(m,f.x,f.z,r*.34,y+h*.84,'marble',20)
    statue(m,f.x,f.z,y+h*.84,h*.16)
  }
}
export const area2=ring=>Math.abs(area(ring))
export const turnTo=(f,[x,z])=>x*f.ux+z*f.uz<0?back(f):f
const cypress=[.24,.34,.2],crown=[[.3,.41,.22],[.33,.45,.24]],bush=[[.37,.48,.28],[.42,.53,.31]]
function trees(m,x,z,r,y,n,h){for(let i=0;i<n;i++)tree(m,x+r*Math.cos(i/n*tau),z+r*Math.sin(i/n*tau),y,h*1.3,.1+i*.01)}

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
// (x,z) of heart lies inside the city: galleries open to that side, the outside is closed but for slits.
export function wall(m,line,h,ground,ink='brick',towers=29.6,heart=[0,0]){
  const list=along(line,14.8)
  list.push([...line.at(-1),...list.at(-1).slice(2)])
  const inner=f=>(heart[0]-f.x)*-f.uz+(heart[1]-f.z)*f.ux>0?1:-1
  for(let i=1;i<list.length;i++){
    const [ax,az]=list[i-1],[bx,bz]=list[i],l=Math.hypot(bx-ax,bz-az)
    if(l<.5)continue
    const f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},a=ground(ax,az),b=ground(bx,bz),low=Math.min(a,b)-3,t=1.8,n=h>12?2:1,in_=inner(f)
    const p=(e,s,y)=>put(f,e*(l/2+.6),s*t,y)
    for(const s of [1,-1]){
      const e=-s,kind=ink!=='brick'?ASHLAR:s===in_?ARCADE:ATTIC
      m.quad(p(e,s,low),p(-e,s,low),p(-e,s,(s>0?b:a)+h),p(e,s,(s>0?a:b)+h),ink,kind,Math.max(1,Math.round(l/(kind===ASHLAR?1.8:5))),kind===ASHLAR?h/.6:n,-3/h*(kind===ASHLAR?h/.6:n))
      m.quad(p(e,s,(s>0?a:b)+h),p(-e,s,(s>0?b:a)+h),p(-e,s,(s>0?b:a)+h+1.5),p(e,s,(s>0?a:b)+h+1.5),ink,MERLONS,Math.max(1,Math.round(l/2)),1)
    }
    m.quad(p(-1,1,a+h),p(1,1,b+h),p(1,-1,b+h),p(-1,-1,a+h),'stone')
  }
  if(towers)for(const [x,z,ux,uz] of along(line,towers)){
    // Towers stand out before the wall.
    const y=ground(x,z),f={x,z,ux,uz},s=inner(f),b=s>0?[-5.2,2.4]:[-2.4,5.2],top=y+h+4.5
    box(m,f,-3.8,3.8,...b,y-5,top,ink,'stone',ink==='brick'?ATTIC:ASHLAR,3.8,(h+4.5)/3,y);cornice(m,f,-3.8,3.8,...b,y+h,.25,.4,'stone')
    const c={...f,...at2(f,0,(b[0]+b[1])/2)};battlement(m,c,-3.8,3.8,3.8,top,ink);battlement(m,side(c),-3.8,3.8,3.8,top,ink)
  }
}
// The faces show arches by leaving out pixels; this closes the vault between them. The numbers match OPEN in cityView.js.
function soffit(m,p,u,half,low,high,wide,ink){
  const r=half*wide,spring=high-(high-low)*.08-r,line=[[u-half,low]]
  for(let i=0;i<=6;i++)line.push([u-half*Math.cos(i/6*Math.PI),spring+r*Math.sin(i/6*Math.PI)])
  line.push([u+half,low])
  for(let i=1;i<line.length;i++){const [a,ya]=line[i-1],[b,yb]=line[i];m.quad(p(a,1,ya),p(a,-1,ya),p(b,-1,yb),p(b,1,yb),ink)}
}
// Arches carry the channel at one even height, so they grow over a valley.
export function aqueduct(m,line,h,ground){
  const list=along(line,12),first=ground(...list[0]),last=ground(...list.at(-1)),n=list.length-1
  let lift=h
  list.forEach(([x,z],i)=>{lift=Math.max(lift,ground(x,z)-first-(last-first)*i/n+5)})
  const top=i=>first+(last-first)*i/n+Math.min(lift,h*2.4)
  for(let i=1;i<=n;i++){
    const [ax,az]=list[i-1],[bx,bz]=list[i],l=Math.hypot(bx-ax,bz-az),f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l}
    const low=Math.min(ground(ax,az),ground(bx,bz))-1,a=top(i-1),b=top(i),p=(e,s,y)=>put(f,e*l/2,s*1.6,y),q=(e,s,y)=>put(f,e*l/2,s*2,y)
    if(Math.min(a,b)<low+2)continue
    m.quad(p(-1,1,low),p(1,1,low),p(1,1,b-2.4),p(-1,1,a-2.4),'brick',OPEN,2,1);m.quad(p(1,-1,low),p(-1,-1,low),p(-1,-1,a-2.4),p(1,-1,b-2.4),'brick',OPEN,2,1)
    for(const u of [-.5,.5])soffit(m,p,u,.18*2,low,(a+b)/2-2.4,l/2,'brick')
    m.quad(q(-1,1,a-2.4),q(1,1,b-2.4),q(1,1,b),q(-1,1,a),'stone',ASHLAR,6,3);m.quad(q(1,-1,b-2.4),q(-1,-1,a-2.4),q(-1,-1,a),q(1,-1,b),'stone',ASHLAR,6,3)
    m.quad(q(-1,1,a),q(1,1,b),q(1,-1,b),q(-1,-1,a),'stone')
  }
}
// half: half the width of the roadway.
// refuges: half-round bays for people on foot above every pier.
export function bridge(m,line,river,ground,wood,half=4.2,refuges=false){
  const [a,b]=[line[0],line.at(-1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ux:(b[0]-a[0])/l,uz:(b[1]-a[1])/l}
  const y=Math.max(river+7,Math.min(river+11,(ground(...a)+ground(...b))/2+1)),long=l/2+14,ink=wood?'wood':'stone',p=(e,s,q)=>put(f,e*long,s*half,q),n=Math.max(2,Math.round(2*long/22)),wide=2*long/n
  for(const s of [1,-1]){
    const e=-s;m.quad(p(e,s,river-2),p(-e,s,river-2),p(-e,s,y),p(e,s,y),ink,OPEN,n,1)
    box(m,f,-long,long,s*(half+.2)-.3,s*(half+.2)+.3,y-.5,y+1.3,ink,ink,ASHLAR,2,.9)
  }
  for(let i=0;i<n;i++)soffit(m,p,-1+(i+.5)*2/n,.36*2/n,river-2,y,long,ink)
  // Piers with a sharp edge against the current.
  for(let i=1;i<n;i++){
    const u=-long+i*wide,t=wide*.12,q=(da,b,h)=>put(f,u+da,b,h),h=river+(y-river)*.45
    for(const s of [1,-1]){const v=[q(-t,s*half,river-3),q(t,s*half,river-3),q(0,s*(half+2.8),river-3)],w=v.map(([x,,z])=>[x,h,z]);for(const [c,d] of s>0?[[0,2],[2,1]]:[[2,0],[1,2]])m.quad(v[c],v[d],w[d],w[c],ink,ASHLAR,2,5);s>0?m.tri(w[0],w[2],w[1],ink):m.tri(w[0],w[1],w[2],ink)
      if(refuges){const [x,,z]=put(f,u,s*half,0),r=t*1.05;drum(m,x,z,r*.7,r,h-1,h+2.2,ink,14);drum(m,x,z,r,r,h+2.2,y+1.3,ink,14,ASHLAR,10,(y-h)/.9);disc(m,x,z,r,y+.32,'paving',14)}}
  }
  m.quad(p(-1,1,y+.3),p(1,1,y+.3),p(1,-1,y+.3),p(-1,-1,y+.3),wood?'wood':'paving',SLABS,Math.round(long),Math.round(half))
  return y
}

/* Houses fill what is left of the city. Nothing is known of most of them. */
export function random(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// free(x,z) is 1 where a house may stand, take fills the ground of one. streets are lines, tall(x,z) gives the usual height.
export function houses({box:[x0,z0,x1,z1],free,take,streets,tall,kind,share=1,sizes,gap=2.6}){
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
  const tryAt=(x,z,ux,uz,l,w,to)=>{
    if(!free(x,z))return
    const f={x,z,ux,uz,l,w}
    if(!fits(f))return
    take({...f,l:l+gap,w:w+gap})
    if(next()<share)out.push({...f,h:tall(x,z)*(.72+next()*.5),tint:next(),shape:next(),...(to?{to}:{})})
  }
  sizes??=kind==='huts'?[[8,6]]:kind==='greek'?[[46,24],[34,23],[23,22],[23,11.5],[23,11.5],[11.5,11],[11.5,11],[8,7.5]]:[[38,26],[27,18],[17,12],[12,9],[9,8]]
  for(const [l0,w0] of sizes){
    // First along the streets, then in rows behind them.
    for(const line of streets)for(const [x,z,ux,uz] of along(line,l0+4))for(const s of [-1,1]){
      const l=l0*(.8+next()*.3),w=w0*(.85+next()*.3),d=s*(w/2+6)
      tryAt(x-uz*d,z+ux*d,ux,uz,l,w,-s)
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
const walls=['#dcc8a6','#d4ba94','#caa780','#e3d7be','#c39c7e','#cfb08a','#ba8d70'].map(hex),roofs=['#ad7154','#a0674d','#b88263','#94604a','#b37c5d','#a5755b'].map(hex),thatch=[hex('#9a8253'),hex('#8a7449')]
const fronts=['#d9cbaa','#cdbb95','#e0d4b8','#c9b592','#d3c09a','#bfa98a'].map(hex),northern=['#99604a','#8a5846','#a56f55','#7f5243','#9d6a52','#917060','#77594b','#a97c62'].map(hex),slates=['#6f7780','#7d858c','#666c74'].map(hex)
// A narrow house of a northern city: high roof, its ridge or its gable to the street, chimneys on the walls between neighbours.
const trims=hex('#dccfae'),stacks=hex('#94674f'),cloths=['#b5533c','#d8c08a','#7d8f6a','#c98a4b'].map(hex)
// Dressed stone at the four corners of a house.
function quoins(m,f,y0,y1,ink){
  const e=.07,t=.55,face=(a,b,c,d)=>m.quad(put(f,a,b,y0),put(f,c,d,y0),put(f,c,d,y1),put(f,a,b,y1),ink,ASHLAR,1,(y1-y0)/.55)
  for(const s of [1,-1])for(const r of [1,-1]){
    const a=s*(f.l/2+e),b=r*(f.w/2+e)
    // Each face runs so that it looks outwards.
    s*r>0?face(a,b,a,b-r*t):face(a,b-r*t,a,b)
    s*r>0?face(a-s*t,b,a,b):face(a,b,a-s*t,b)
  }
}
function townhouse(m,f,h,low,y,tint,shape,near,edges,known,ink,sure){
  const wall=ink||fronts[Math.floor(tint*97)%fronts.length],roof=ink||(shape>.8||known===0?slates[Math.floor(tint*31)%3]:northern[Math.floor(tint*61)%northern.length]),g=known===undefined&&shape<(sure===undefined?.38:.1)&&f.w>f.l?side(f):f,{l,w}=g
  const rise=known??Math.min(6.5,w*.46),bays=v=>Math.max(1,Math.round(v/2.6)),floors=h/Math.max(1,Math.round(h/3.1)),kind=near?CASEMENT:WINDOWS
  const p=(a,b,q)=>put(g,a*l/2,b*w/2,q),face=(a,b,c,d,long)=>m.quad(p(a,b,low),p(c,d,low),p(c,d,y+h),p(a,b,y+h),wall,kind,bays(long),h/floors,(low-y)/floors,Math.floor(tint*50)*7)
  face(-1,1,1,1,l);face(1,-1,-1,-1,l);face(1,1,1,-1,w);face(-1,-1,-1,1,w)
  if(edges){
    m=edges;eaves(m,g,-l/2,l/2,-w/2-.4,w/2+.4,y+h,rise,roof)
    box(m,g,-l/2-.2,l/2+.2,-w/2-.2,w/2+.2,y+h-.42,y+h-.14,trims,null);box(m,g,-l/2-.09,l/2+.09,-w/2-.09,w/2+.09,y+floors-.1,y+floors+.12,trims,null);box(m,g,-l/2-.1,l/2+.1,-w/2-.1,w/2+.1,low,y+.55,trims)
    quoins(m,g,y+.5,y+h-.4,trims)
    return
  }
  gable(m,g,-l/2,l/2,-w/2-(near?.4:0),w/2+(near?.4:0),y+h,rise,roof,wall,SHINGLES)
  if(!near)return
  for(const s of tint<.5?[-1]:[-1,1]){
    if(sure===undefined){box(m,g,s*(l/2-.45)-.4,s*(l/2-.45)+.4,-w*.12,w*.04,y+h+rise*.5,y+h+rise+1.5,stacks);continue}
    // Where houses are known one by one, their chimneys are slender, plastered or of brick, with a slab on top.
    const c=s*(l/2-.6),b=(tint*7%1-.5)*w*.16,d=.38+(tint*13%1)*.3,q=y+h+rise+.7+(tint*29%1)*.5;box(m,g,c-.28,c+.28,b-d,b+d,y+h+rise*.6,q,tint*17%1>.4?trims:stacks,null);box(m,g,c-.36,c+.36,b-d-.08,b+d+.08,q,q+.14,trims)
  }
  // Windows in the roof.
  if(near>1&&l>5&&g===f)for(const s of [-1,1])for(let i=0,n=l>8?2:1;i<n;i++){
    const a=(i-(n-1)/2)*l*.42,b=s*w*.33,q=y+h+rise*.2
    box(m,g,a-.65,a+.65,Math.min(b,b-s*1.6),Math.max(b,b-s*1.6),q,q+1.6,wall,roof);m.quad(...(s>0?[put(g,a-.4,b+.03,q+.3),put(g,a+.4,b+.03,q+.3),put(g,a+.4,b+.03,q+1.35),put(g,a-.4,b+.03,q+1.35)]:[put(g,a+.4,b-.03,q+.3),put(g,a-.4,b-.03,q+.3),put(g,a-.4,b-.03,q+1.35),put(g,a+.4,b-.03,q+1.35)]),'shade')
  }
}
const nowhere={quad(){},tri(){},round(){}}
// near: 0 the plain body for the distance, 1 fewer parts for phones, 2 everything.
// edges: a list that gets the edges of roofs, corner stones and mouldings of the same house, and nothing else is drawn.
// style: 'huts', 'northern' for narrow houses with high roofs, 'greek' for the blocks of greekHouses.js, or 'town' for those of Rome.
export function house(m,{x,z,ux,uz,l,w,h,tint,shape,rise:known,sure},ground,style,near=2,edges,mark){
  if(edges)m=nowhere
  if(style==='greek')return greekHouse(m,{x,z,ux,uz,l,w,h,tint,shape},ground,near,edges)
  const huts=style==='huts',bay=3.2,skin=HOUSE
  const simple=near<2
  const f={x,z,ux,uz,l,w},at=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([a,b])=>{const [px,,pz]=put(f,a*l,b*w,0);return ground(px,pz)})
  const y=(Math.max(...at)+Math.min(...at))/2,low=Math.min(...at)-1,ink=walls[Math.floor(tint*97)%walls.length],roof=huts?thatch[Math.floor(tint*31)%2]:roofs[Math.floor(tint*61)%roofs.length]
  if(style==='northern')return townhouse(m,f,h,low,y,tint,shape,near,edges,known,mark,sure)
  const rise=huts?h*.5:Math.min(l,w)*.2,floor=h/Math.max(1,Math.round(h/3.4)),over=.6
  const front=(p0,p1,h1,long)=>{const up=v=>[v[0],y+h1,v[2]];m.quad(p0,p1,up(p1),up(p0),ink,skin,Math.max(1,Math.round(long/bay)),h1/floor,(low-y)/floor,Math.floor(tint*50)*7)}
  const block=(a0,a1,b0,b1,h1)=>{const p=(a,b)=>put(f,a,b,low);front(p(a0,b1),p(a1,b1),h1,a1-a0);front(p(a1,b0),p(a0,b0),h1,a1-a0);front(p(a1,b1),p(a1,b0),h1,b1-b0);front(p(a0,b0),p(a0,b1),h1,b1-b0)}
  // Balconies of wood along the first floor of the taller houses.
  const balcony=()=>{if(huts||simple||h<9||tint*13%1>.42)return;const s=tint<.5?1:-1,b=s*w/2,q=y+floor;box(m,f,-l*.42,l*.42,Math.min(b,b+s),Math.max(b,b+s),q,q+1.1,'wood')}
  // Up close: a base of stone, a moulding above the shops, and cloth over some of their doors.
  const trim=()=>{
    if(!edges||huts)return
    const m=edges
    box(m,f,-l/2-.1,l/2+.1,-w/2-.1,w/2+.1,low,y+.45,trims)
    if(h>7)box(m,f,-l/2-.1,l/2+.1,-w/2-.1,w/2+.1,y+floor-.08,y+floor+.16,trims,null)
    for(const s of [1,-1])if((tint*41+s*.3)%1>.62){
      const g=s>0?f:back(f),a=(tint*17%1-.5)*l*.5,q=y+floor*.8,ink=cloths[Math.floor(tint*53)%4],c=[put(g,a-1.6,w/2+1.7,q-.7),put(g,a+1.6,w/2+1.7,q-.7),put(g,a+1.6,w/2+.05,q),put(g,a-1.6,w/2+.05,q)]
      m.quad(...c,ink);m.quad(...c.reverse(),ink)
    }
  }
  if(!huts&&w>17&&shape<.62){
    // A block around a yard, its roofs sloping to both sides.
    const d=w*.27
    if(!near){
      const ring=(e,t)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>put(f,a*(l/2-e),b*(w/2-e),t)),o=ring(0,low),top=ring(0,y+h),n=ring(d,y+h+.8),in_=ring(d,y)
      for(let i=0;i<4;i++){const j=(i+1)%4,long=i%2?w:l;front(o[j],o[i],h,long);m.quad(top[j],top[i],n[i],n[j],roof,TILES,long,d);m.quad(in_[i],in_[j],n[j],n[i],ink,WINDOWS,Math.max(1,Math.round((long-2*d)/3.2)),h/floor)}
      return
    }
    const ring=(e,t)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>put(f,a*(l/2-e),b*(w/2-e),t)),o=ring(0,low),eave=ring(-over,y+h-.15),top=ring(d*.5,y+h+d*.22),in_=ring(d,y+h-.15),n=ring(d,y)
    for(let i=0;i<4;i++){
      const j=(i+1)%4,long=i%2?w:l
      front(o[j],o[i],h,long)
      m.quad(eave[j],eave[i],top[i],top[j],roof,TILES,long,d*.6);m.quad(in_[i],in_[j],top[j],top[i],roof,TILES,long,d*.6)
      m.quad(n[i],n[j],in_[j],in_[i],ink,skin,Math.max(1,Math.round((long-2*d)/3.2)),h/floor,0,3)
    }
    if(edges){
      box(edges,f,-l/2-over,l/2+over,-w/2-over,w/2+over,y+h-.35,y+h-.15,'wood',null)
      for(let i=0;i<4;i++){const j=(i+1)%4,g=i%2?side(f):f;crest(edges,top[i],top[j],g,roof)}
    }
    balcony();trim()
    return
  }
  const cover=(a0,a1,b0,b1,h1,up)=>{
    const e=[a0-over,a1+over,b0-over,b1+over]
    if(edges)box(edges,f,a0-.22,a1+.22,b0-.22,b1+.22,y+h1-.5,y+h1-.2,trims,null)
    if(shape<=.8){edges?eaves(edges,f,...e,y+h1-.12,up,roof):gable(m,f,...e,y+h1-.12,up,roof,ink);return}
    hip(m,f,...e,y+h1-.12,up,roof)
    if(!edges)return
    box(edges,f,...e,y+h1-.32,y+h1-.12,'wood',null)
    const mid=(b0+b1)/2,in_=(b1-b0)/2+over
    crest(edges,put(f,e[0]+in_,mid,y+h1-.12+up),put(f,e[1]-in_,mid,y+h1-.12+up),f,roof)
  }
  if(!near&&!huts){block(-l/2,l/2,-w/2,w/2,h);gable(m,f,-l/2,l/2,-w/2,w/2,y+h,rise,roof,ink);return}
  if(huts){box(m,f,-l/2,l/2,-w/2,w/2,low,y+h,ink,null);gable(m,f,-l/2-.5,l/2+.5,-w/2-.5,w/2+.5,y+h,rise,roof,ink);return}
  if(!simple&&l>11&&shape<.45){
    // A lower wing at one end.
    const cut=(shape<.22?1:-1)*l*.12,a=[-l/2,cut],b=[cut,l/2],[big,small]=cut>0?[a,b]:[b,a],h2=Math.max(3.2,h-floor*(1+Math.floor(tint*2)))
    block(...big,-w/2,w/2,h);cover(...big,-w/2,w/2,h,rise);block(...small,-w*.44,w*.44,h2);cover(...small,-w*.44,w*.44,h2,rise*.9)
  }else if(shape>.93&&w>10&&w<17){
    // A flat roof with a parapet and a room on it.
    block(-l/2,l/2,-w/2,w/2,h+.9);m.quad(put(f,-l/2,w/2,y+h),put(f,l/2,w/2,y+h),put(f,l/2,-w/2,y+h),put(f,-l/2,-w/2,y+h),'terrace');box(m,f,-l*.3,l*.05,-w*.28,w*.12,y+h,y+h+2.8,ink,null);gable(m,f,-l*.3-.4,l*.05+.4,-w*.28-.4,w*.12+.4,y+h+2.8,1.2,roof,ink)
  }else{block(-l/2,l/2,-w/2,w/2,h);cover(-l/2,l/2,-w/2,w/2,h,rise)}
  balcony();trim()
}
// Rings of leaves around a trunk: height and radius of each. Its light is that of a round body, so that no edges show.
function foliage(m,x,z,rows,n,ink,seed){
  const first=m.count,low=rows[0][0],high=rows.at(-1)[0],mid=(low+high)/2,tall=(high-low)/2,wide=Math.max(...rows.map(r=>r[1]))
  const at=(j,i)=>{const [y,r]=rows[j],t=(i%n+j*.5)/n*tau,q=r*(1+.17*Math.sin(seed*50+i%n*2.4+j*1.7));return [x+q*Math.cos(t),y,z-q*Math.sin(t)]}
  for(let j=1;j<rows.length;j++){const from=rows[j][0]-low,h=rows[j][0]-rows[j-1][0];for(let i=0;i<n;i++)m.quad(at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i),ink,LEAVES,wide*tau/n,from,from-h,i*wide*tau/n)}
  for(let i=first;i<m.count;i++){
    const u=(m.at[i*3]-x)/wide,v=(m.at[i*3+1]-mid)/tall*.8+.15,w=(m.at[i*3+2]-z)/wide,l=Math.hypot(u,v,w)||1
    m.normal[i*4]=Math.round(u/l*127);m.normal[i*4+1]=Math.round(v/l*127);m.normal[i*4+2]=Math.round(w/l*127)
    // Little light reaches the leaves below.
    const shade=.62+.42*Math.min(1,Math.max(0,(m.at[i*3+1]-low)/(high-low)*1.3))
    for(let k=0;k<3;k++)m.colour[i*4+k]=Math.min(255,m.colour[i*4+k]*shade)
  }
}
export function tree(m,x,z,y,h,kind,near=2){
  // From afar a tree is a small cone or cap.
  if(!near){const pine=kind>=.35&&kind<.6;drum(m,x,z,kind<.35?h*.13:h*.36,0,pine?y+h*.66:y+h*.1,y+h*.95,kind<.35?cypress:pine?crown[1]:bush[1],4);return}
  const rows=list=>list.map(([a,r])=>[y+h*a,h*r]),fine=near>1
  if(kind<.35)foliage(m,x,z,rows(fine?[[.04,.05],[.18,.115],[.5,.125],[.82,.065],[1,.004]]:[[.02,.08],[.35,.13],[1,.004]]),fine?6:5,cypress,kind)
  else if(kind<.6){
    // The umbrella of a pine on its bare trunk.
    drum(m,x,z,h*.03,h*.022,y,y+h*.7,'wood',fine?5:3)
    foliage(m,x,z,rows(fine?[[.64,.1],[.7,.36],[.8,.43],[.93,.27],[1,.02]]:[[.66,.12],[.77,.42],[1,.03]]),fine?8:6,crown[kind<.47?0:1],kind)
  }else{
    drum(m,x,z,h*.035,h*.025,y,y+h*.3,'wood',fine?4:3)
    foliage(m,x,z,rows(fine?[[.16,.12],[.32,.31],[.54,.36],[.76,.25],[.9,.03]]:[[.14,.18],[.45,.35],[.88,.03]]),fine?7:6,bush[kind<.8?0:1],kind)
  }
}
