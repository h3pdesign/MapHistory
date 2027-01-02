// What the walks through the homes of the museum of everyday life share. Furniture, people and the walls at the back come from the models in
// src/everyday/models, which are cut open; the file of each home adds the walls, roofs and doors that are missing there, the light and the surroundings.
import {frame} from './decor.js'
import {sign} from './fittings.js'
import {hex,kit,luck} from './kit.js'

const {min,max,abs,cos,sin,PI,round}=Math
/** What a walk through a home needs to know. box: where one may walk, [x0,x1,z0,z1]. */
export const aboutHome=(id,box,high,more)=>({id,eye:1.56,pace:1.5,exposure:1.15,...more,walk:{cell:.1,box,low:-.5,high,figure:{tall:1.68,step:.46,body:.19},...more?.walk}})
/** Colours of flames in src/everyday/models/parts.js. */
const FLAMES=['#ffb02e','#f2701d','#ffc046']
const over=(c,base,most=1.8)=>c.map((v,i)=>min(most,v/base[i]))
/** Finishes of src/land/kit.js as surfaces of a room. */
export function made(colour,finish){
  const c=hex(colour)
  return finish==='paint'?['plaster',c]:finish==='wood'?['pine',over(c,[.56,.36,.15])]:finish==='metal'?c[0]-c[2]>.12?['brass',over(c,[.65,.36,.07],1.2)]:['silver',c]:finish==='iron'?['dark',c.map(v=>v*1.5)]
    :['chrome','bright','gem'].includes(finish)?['silver',c]:['enamel','lacquer'].includes(finish)?['lino',c]:finish==='glass'?['glass',c]:finish==='pane'?['clear',c]:finish==='shade'?['glow',c.map(v=>v*1.7)]
    :finish==='fur'?['carpet',c.map(v=>v*1.15)]:finish==='rubber'?['leather',c]:[['cloth','leather','skin'].includes(finish)?finish:'cloth',c]
}
/**
 * Puts the model of a home into the rooms. drop(x,y,z,finish,colour) leaves a triangle out, by its middle. outer(x,y,z,nx,ny,nz) tells which ones one sees from
 * outside only; they belong to the zone "out". look(colour,finish) may name another [surface,colour], and move(x,y,z) gives
 * [dx,dz] for what has to stand elsewhere.
 */
export function furnish(k,model,{drop=()=>false,outer=()=>false,look=()=>undefined,move,cut=.32}={}){
  const fires=[]
  for(const {look:[colour,finish],position:p,normal:n,uv} of model){
    // The flames of the model stand still; those of a walk take their places.
    if(finish==='shade'&&FLAMES.includes(colour)){
      for(let i=0;i<p.length;i+=3){const f=fires.find(f=>abs(f.x-p[i])<.25&&abs(f.z-p[i+2])<.25&&abs(f.y-p[i+1])<.5)||fires[fires.push({x:p[i],y:p[i+1],z:p[i+2],top:p[i+1],all:[]})-1];f.y=min(f.y,p[i+1]);f.top=max(f.top,p[i+1]);f.all.push(p[i],p[i+2])}
      continue
    }
    const way=look(colour,finish)||made(colour,finish),many=p.length/9,zone=new Uint8Array(many);let out=0
    for(let i=0;i<many;i++){
      const q=i*9,m=[0,1,2].map(c=>(p[q+c]+p[q+3+c]+p[q+6+c])/3)
      zone[i]=drop(...m,finish,colour)?2:outer(...m,n[q],n[q+1],n[q+2])?1:0;out|=zone[i]&1
      const far=move?.(...m);if(far)for(let c=0;c<9;c+=3){p[q+c]+=far[0];p[q+c+2]+=far[1]}
    }
    // The grain of wood runs along the piece.
    const lie=finish==='wood'?uv.map((_,i)=>uv[i^1]):undefined
    const put=()=>{for(const [id,which] of [['in',0],['out',1]])if(!which||out){k.zone(id);k.shape(p,n,i=>zone[i]===which?way:null,cut,lie)}}
    ;['glow','clear'].includes(way[0])?k.ghost(put):put()
  }
  k.zone('in')
  for(const {y,top,all} of fires){
    const mid=c=>{const l=all.filter((_,i)=>i%2===c);return (min(...l)+max(...l))/2},h=top-y
    h>.1?k.fire(mid(0),y-.02,mid(1),h*.5,h*1.5,{n:8}):k.flame(mid(0),y,mid(1),max(.07,h*1.5))
  }
}
/** A level slab with a hole [x0,x1,z0,z1] in it. */
export function slab(k,[x0,x1,z0,z1],y0,y1,hole,o){
  if(!hole)return k.box(x0,x1,y0,y1,z0,z1,o)
  const [a,b,c,d]=hole;k.box(x0,a,y0,y1,z0,z1,o);k.box(b,x1,y0,y1,z0,z1,o);k.box(a,b,y0,y1,z0,c,o);k.box(a,b,y0,y1,d,z1,o)
}
/** A wall between x0 and x1 (or along z) as a block with holes [from,to,low,high], seen from both sides. */
export function block(k,axis,[a0,a1],[b0,b1],y0,y1,holes=[],o){
  const put=(p,q,l,h)=>{if(q-p>.002&&h-l>.002)axis==='x'?k.box(p,q,l,h,b0,b1,o):k.box(b0,b1,l,h,p,q,o)},cuts=[a0,a1,...holes.flatMap(h=>h.slice(0,2))].filter(v=>v>=a0&&v<=a1).sort((p,q)=>p-q)
  for(let i=1;i<cuts.length;i++){const m=(cuts[i]+cuts[i-1])/2,h=holes.find(q=>q[0]<m&&q[1]>m);if(h){put(cuts[i-1],cuts[i],y0,h[2]);put(cuts[i-1],cuts[i],h[3],y1)}else put(cuts[i-1],cuts[i],y0,y1)}
}
/** Boards side by side. */
export const boards=(k,[x0,x1,z0,z1],y0,y1,wide,along='x',next=luck(3),ink=[1,1,1],surface='pine')=>{
  const n=round((along==='x'?z1-z0:x1-x0)/wide);for(let i=0;i<n;i++){const t=.8+next()*.35,c=ink.map(v=>v*t),a=i/n,b=(i+.97)/n;k.use(surface,c,()=>along==='x'?k.box(x0,x1,y0,y1,z0+(z1-z0)*a,z0+(z1-z0)*b):k.box(x0+(x1-x0)*a,x0+(x1-x0)*b,y0,y1,z0,z1))}
}
/** A round pole. */
export const pole=(k,a,b,r,ink=[.5,.42,.34],n=8)=>k.use('pine',ink,()=>k.pipe([a,b],r,n))
/** Light of a fire or a lamp that the model already shows. */
export const blaze=(k,x,y,z,power=1,ink=[1,.5,.2],more={})=>k.lamp(x,y,z,ink.map(v=>v*power),{size:.12,reach:7,...more})
export const clay=(c,n=1)=>hex(c).map(v=>v*n)
/** A picture in a frame on a wall: its middle, and where it faces (turn 0 is +z). kind: one of the pictures in signs.js. */
export const hung=(k,x,y,z,turn,w,h,kind,{wood='pine',ink=[.45,.33,.24],rim=.035,...style}={})=>k.at({x,y,z,turn},()=>{k.use(wood,ink,()=>{k.box(-w/2,w/2,-h/2,h/2,0,.008);frame(k,-w/2-rim,w/2+rim,-h/2-rim,h/2+rim,rim,.022)});k.at({z:.008},()=>sign(k,'',w,h,{kind,border:false,...style}))})
export {hex,kit,luck}
/** Land out to the horizon. ink(u,v) gives its colour. */
export const plain=(k,y,ink,{from=12,to=1500,surface='limestone'}={})=>k.use(surface,()=>k.sheet(48,12,(u,v)=>{const a=-u*2*PI,r=from+v**2.4*to;return [r*cos(a),y-v*.5,-r*sin(a)]},{tint:(u,v)=>hex(ink(u,v))}))
/** Hills in the haze: high(angle) metres at a distance r. */
export const ridge=(k,r,high,y=-8,foot=[.4,.47,.56],top=[.36,.44,.55])=>k.ghost(()=>k.use('glow',()=>k.sheet(140,3,(u,v)=>{const a=u*2*PI;return [r*cos(a),y+max(0,high(a))*v,r*sin(a)]},{tint:(u,v)=>foot.map((c,i)=>c+(top[i]-c)*v)})))
