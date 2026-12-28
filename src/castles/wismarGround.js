import {lids} from './town.js'
import {COBBLE,PAVING,PLAIN,RUBBLE,WATER,within} from './kit.js'
import {CANAL,SEA,STREETS} from './towns/wismarGround.js'

// Streets, harbour and the canal of Wismar (the Grube), from the numbers that scripts/wismar_town.py writes.
const read=(text,wide)=>{const n=text.split(',').map(Number),out=[],at=Array(wide).fill(0);for(let i=0;i<n.length;i+=wide)out.push(at.map((_,j)=>(at[j]+=n[i+j])/10));return out}
export const streets=STREETS.split(';').flatMap(part=>{const [wide,all]=part.split(':');return all.split('/').map(l=>[+wide,read(l,2)])})
export const sea=SEA.split(';').map(p=>p.split('/').map(l=>read(l,2))),canal=CANAL.split('/').map(l=>read(l,5))
export const HARBOUR=0
const inSea=(x,z)=>sea.some(([r,...h])=>within(r,x,z)&&!h.some(q=>within(q,x,z)))
/** Distance of a place from the middle of the canal. */
const segments=canal.flatMap(l=>l.slice(1).map((b,i)=>[l[i],b]))
const toCanal=(x,z)=>{let best=[99];for(const [a,b] of segments){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<best[0])best=[d,a[3]+(b[3]-a[3])*t,a[4]+(b[4]-a[4])*t]}return best}
const edges=sea.flat().flatMap(r=>r.map((p,i)=>[p,r[(i+1)%r.length]])).filter(([a,b])=>Math.max(...a.map(Math.abs))<1380&&Math.max(...b.map(Math.abs))<1380)
const toSea=(x,z)=>{let d=99;for(const [a,b] of edges){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return d}
const QUAY=2,APRON=9,known=new Map
/** The land: the banks stand on their own drawn ground, so the coarse grid keeps below them. */
export function land(x,z,y){
  if(z>-190)return y
  const key=Math.round(x*4)*1e5+Math.round(z*4);let c=known.get(key)
  if(c===undefined)known.set(key,c=[inSea(x,z)?1:0,Math.abs(x)<800&&z>-1380?toSea(x,z):99,z>-340&&z<-190?toCanal(x,z):[99]])
  if(c[0])return -3
  if(c[1]<APRON-1)return Math.min(y,QUAY)-1.6
  if(c[2][0]<6.5)return Math.min(c[2][1],c[2][2])-2.6
  return y
}
export function drawGround(k,ground){
  const loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  // The height of the streets: beside the canal that of its banks.
  const level=(x,z)=>{if(z<-190&&z>-340){const [d,a,b]=toCanal(x,z);if(d<9)return (a+b)/2}if(z<-300&&toSea(x,z)<APRON+3)return QUAY;return ground(x,z)}
  const strip=(points,wide,o)=>{
    const across=Math.max(1,Math.ceil(wide/6)),row=[]
    points.forEach(([x,z],i)=>{
      const a=points[i-1]||[x,z],b=points[i+1]||[x,z],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],on=(px,pz)=>row.push(Array.from({length:across+1},(_,j)=>{const t=(j/across-.5)*wide,X=px+n[0]*t,Z=pz+n[1]*t;return [X,level(X,Z)+o,Z]}))
      if(i){const q=points[i-1],d=Math.hypot(x-q[0],z-q[1]),m=Math.ceil(d/11);for(let s=1;s<m;s++)on(q[0]+(x-q[0])*s/m,q[1]+(z-q[1])*s/m)}
      on(x,z)
    })
    for(let i=1;i<row.length;i++)for(let j=0;j<across;j++){const q=[row[i-1][j+1],row[i][j+1],row[i][j],row[i-1][j]];k.quad(...q,q.map(p=>[p[0],-p[2]]))}
  }
  loose('#a8a095',PAVING,()=>{for(const [w,p] of streets)strip(p,w,.12)})
  loose('#8d857a',COBBLE,()=>{for(const [w,p] of streets)if(w>9)strip(p,w*.52,.2)})
  // The market, 100 metres square, and the pavement before its houses.
  loose('#a59d92',PAVING,()=>strip([[165,86],[165,207]],114,.05))
  loose('#aba397',COBBLE,()=>strip([[166,97],[166,184]],86,.1));loose('#aba397',COBBLE,()=>strip([[122,74],[122,100]],22,.1))
  // The harbour's paved banks between quay and warehouses.
  loose('#aca598',PAVING,()=>{for(const [w,p] of [[34,[[-176,-388],[-184,-430],[-196,-470]]],[30,[[-196,-470],[-250,-560],[-300,-640]]],[52,[[-150,-475],[-95,-555]]],[26,[[-262,-392],[-272,-450],[-300,-512]]]])strip(p,w,.04)})
  loose('#4c6468',WATER,()=>{for(const p of sea)lids(k)(p,HARBOUR)})
  // Quays: a wall of granite and the paved edge behind it.
  for(const [a,b] of edges){
    if(Math.hypot((a[0]+b[0])/2,(a[1]+b[1])/2)>1100)continue
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue
    let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(inSea((a[0]+b[0])/2+n[0]*.6,(a[1]+b[1])/2+n[1]*.6))n=n.map(v=>-v)
    const p=(q,o,y)=>[q[0]+n[0]*o,y,q[1]+n[1]*o],flip=(b[0]-a[0])*n[1]-(b[1]-a[1])*n[0]<0,quad=(...q)=>k.quad(...flip?q:[...q].reverse())
    loose('#8b867c',RUBBLE,()=>quad(p(a,0,-1.5),p(b,0,-1.5),p(b,0,QUAY),p(a,0,QUAY)))
    loose('#b7b0a2',PLAIN,()=>quad(p(a,0,QUAY+.1),p(b,0,QUAY+.1),p(b,.8,QUAY+.1),p(a,.8,QUAY+.1)))
    loose('#a39c90',PAVING,()=>quad(p(a,.8,QUAY+.05),p(b,.8,QUAY+.05),p(b,APRON,QUAY-.05),p(a,APRON,QUAY-.05)))
  }
  // The canal between its brick walls, with railings.
  for(const line of canal)line.slice(1).forEach((b,i)=>{
    const a=line[i],before=line[i-1]||a,after=line[i+2]||b,side=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [-(q[1]-p[1])/l,(q[0]-p[0])/l]},na=side(before,b),nb=side(a,after)
    const p=(q,n,o,y)=>[q[0]+n[0]*o,y,q[1]+n[1]*o]
    loose('#4f6156',WATER,()=>k.quad(p(a,na,2.6,a[2]),p(b,nb,2.6,b[2]),p(b,nb,-2.6,b[2]),p(a,na,-2.6,a[2])))
    for(const s of [1,-1]){const j=s>0?3:4,quad=(...q)=>k.quad(...s>0?q:[...q].reverse())
      loose('#96705c',RUBBLE,()=>quad(p(b,nb,s*2.6,b[2]-.3),p(a,na,s*2.6,a[2]-.3),p(a,na,s*2.6,a[j]+.25),p(b,nb,s*2.6,b[j]+.25)))
      loose('#a59d92',PAVING,()=>quad(p(a,na,s*8,a[j]+.02),p(b,nb,s*8,b[j]+.02),p(b,nb,s*2.6,b[j]+.25),p(a,na,s*2.6,a[j]+.25)))
      loose('#3f4742',PLAIN,()=>{for(const h of [1.15,.7])k.quad(p(a,na,s*2.75,a[j]+h-.04),p(b,nb,s*2.75,b[j]+h-.04),p(b,nb,s*2.7,b[j]+h+.04),p(a,na,s*2.7,a[j]+h+.04));k.beam(p(a,na,s*2.75,a[j]+.2),p(a,na,s*2.75,a[j]+1.15),.08,.08)})}
  })
}
