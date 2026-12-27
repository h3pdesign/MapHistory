import {caps} from './caps.js'
import {face} from './facade.js'
import {ASHLAR,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

/** How far a place lies from the line a-b, and from the edge of a ring. */
export const gap=(x,z,[a,b],[c,d])=>{const l=(c-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))}
export const edge=(ring,x,z)=>Math.min(...ring.map((q,i)=>gap(x,z,q,ring[(i+1)%ring.length])))

/** What hill castles with walls on slopes share. kit: the kit of kit.js; m: its mason of facade.js; then the colours. */
export function wards(k,ground,m,{wall,tile,roof,metal,body}){
  const {block,loose}=m,{cap}=caps(k,m)
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),on=(q,y)=>[q[0],q[1],y],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),step=(f,u,y,o)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A thin iron point with a knob of copper. */
  const point=(x,y,z,h=1.6)=>loose(metal,PLAIN,()=>{k.cone(x,z,.16,.05,y-.2,y+h*.4,6);k.cone(x,z,.05,.15,y+h*.4,y+h*.52,6);k.cone(x,z,.15,.02,y+h*.52,y+h,6)})
  /** Walls that climb: path of [x, z, top], the outside on the right hand. Merlons with a tile each, or a coping of tiles. */
  function climb(path,{thick=1.1,merlons=true,ink=wall,kind=RUBBLE,deep=2,foot}={}){
    for(let i=0;i<path.length-1;i++){
      const a=path[i],b=path[i+1],f=face([a[0],a[1]],[b[0],b[1]]),l=f.long,top=u=>a[2]+(b[2]-a[2])*u/l-(merlons?1:.12),low=u=>foot??Math.min(ground(...f.at(u,thick)),ground(...f.at(u,-thick)))-deep
      const n=Math.max(1,Math.round(l/8)),t=thick/2
      k.using({ink,kind},()=>{for(let j=0;j<n;j++){const u=j*l/n-(j?0:.3),v=(j+1)*l/n+(j===n-1?.3:0),A=o=>[step(f,u,low(u),o),step(f,v,low(v),o),step(f,v,top(v),o),step(f,u,top(u),o)],O=A(t),I=A(-t);k.quad(...O);k.quad(I[1],I[0],I[3],I[2]);k.quad(O[3],O[2],I[2],I[3]);if(!j)k.quad(I[0],O[0],O[3],I[3]);if(j===n-1)k.quad(O[1],I[1],I[2],O[2])}})
      if(!merlons){loose(tile,SLATE,()=>{for(const s of [1,-1]){const q=(u,o,y)=>step(f,u,top(u)+y,o*s),c=[q(0,t+.18,0),q(l,t+.18,0),q(l,0,.4),q(0,0,.4)];k.quad(...s>0?c:[...c].reverse(),s>0?[[0,0],[l,0],[l,.9],[0,.9]]:[[0,.9],[l,.9],[l,0],[0,0]])}});continue}
      const c=Math.max(1,Math.round(l/2.05)),e=l/c
      for(let j=0;j<c;j++){const u=(j+.5)*e,y=top(u)-.25;k.using({ink,kind,loose:true},()=>block(f,u-.62,u+.62,y,y+1.15,t,t-.5));loose(tile,SLATE,()=>block(f,u-.7,u+.7,y+1.15,y+1.27,t+.08,t-.58))}
      k.using({ink,kind,loose:true},()=>{for(let j=0;j<c;j++){const u=j*e,y=Math.min(top(u),top(u+e));block(f,u,u+e,y-.3,y+.35,t,t-.45)}})
    }
  }
  /** A chimney of ashlar with a cornice. */
  const flue=(x,z,y0,y1,w=1.1,turn=10)=>{const g={x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)};paint('#b09f84',ASHLAR,()=>k.solid(rect(g,w*1.25,w),y0,y1));loose('#a08f75',PLAIN,()=>{k.solid(rect(g,w*1.5,w*1.25),y1-.75,y1-.55);k.solid(rect(g,w*1.5,w*1.25),y1-.05,y1+.15)})}
  /** A square body with a pointed roof of slate. */
  function tower(ring,y0,y1,tip,openings=[],{ink=body,kind=PLASTER,over=.35,flare=1}={}){
    const c=ring.reduce((s,q)=>[s[0]+q[0]/ring.length,s[1]+q[1]/ring.length],[0,0]);paint(ink,kind,()=>k.solid(ring,y0,y1,{openings}))
    const r=ring.map(q=>on(mix(q,c,.24),y1+(tip-y1)*.24*(flare?.92:1))),o=ring.map(q=>on(q,y1));cap([...o.map((q,i)=>[q,o[(i+1)%o.length],r[(i+1)%o.length],r[i]]),...r.map((q,i)=>[q,r[(i+1)%r.length],on(c,tip)])],y1-.05,{ink:roof,over});point(c[0],tip,c[1],1.3)
  }
  return {point,climb,flue,tower}
}
