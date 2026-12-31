import {apartFrom,BRICK,COBBLE,EARTH,GLASS,IRON,PLAIN,SLATE,TILES,within,WOOD} from './kit.js'
import {face} from './facade.js'
import {front} from './timber.js'

// What the moated castles of Westphalia share: lakes and islands, stone windows with mullions and red and white shutters, walls drawn
// face by face, tiled roofs over crooked plans, wooden bridges, and the woods around the moats.
export const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
/** Moats and ponds with their islands: whether a place is under water, and how far it lies from the nearest shore. */
export function lakes(waters,isles=[]){
  const all=[...waters,...isles],box=all.map(r=>[Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))])
  const near=(i,x,z,d=0)=>{const [a,b,c,e]=box[i];return x>a-d&&x<c+d&&z>b-d&&z<e+d}
  const isle=(x,z)=>isles.some((r,i)=>near(waters.length+i,x,z)&&within(r,x,z)),wet=(x,z)=>waters.some((r,i)=>near(i,x,z)&&within(r,x,z))&&!isle(x,z)
  const shore=(x,z,most=14)=>{let d=most;all.forEach((r,i)=>{if(near(i,x,z,most))d=Math.min(d,apartFrom(r,x,z,true))});return d}
  return {isle,wet,shore}
}
export function westphalia(k,m,n,{person,tree},{ground,stone='#cfc3a4',tile='#a85c41',ridge='#a56a4c',red='#8d2f2c',white='#efebe0',oak='#6f675b',iron='#3a3a38',lead='#7d8078'}={}){
  const {loose,block}=m,at=n.at
  const put=(pts,d)=>{const [a,b,c]=pts,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];k.polygon(q[0]*d[0]+q[1]*d[1]+q[2]*d[2]>0?pts:[...pts].reverse())}
  /** One face of a wall between y0 and y1, or under any outline `top` [[u, y]…] from right to left, with its openings. */
  const skin=(f,y0,y1,open=[],{ink=stone,kind,top,out=0,from=0,to=f.long}={})=>k.using({ink,...kind===undefined?{}:{kind}},()=>front(k,f,[[from,y0],[to,y0],...top||[[to,y1],[from,y1]]],open.filter(o=>o[1]>y0+.02&&(top||o[1]+o[4]<y1-.02)),out))
  /** A shutter with a white hourglass on red. */
  const shutter=(f,u,y,w,h,o=.07)=>{loose(red,WOOD,()=>block(f,u-w/2,u+w/2,y,y+h,o,0));loose(white,PLAIN,()=>{const c=y+h/2,s=w*.46;n.sheet(f,[[u-s,y+.03],[u+s,y+.03],[u,c]],o+.012);n.sheet(f,[[u,c],[u+s,y+h-.03],[u-s,y+h-.03]],o+.012)})}
  /**
   * A stone window of cols by rows lights. shut: 'b' both sides, 'l' or 'r'; low: the part of the height that the shutters cover;
   * split: height of the first crossbar. Gives the opening for the wall.
   */
  const lights=(f,u,y,w,h,{cols=2,rows=2,shut,low=1,wide=Math.min(.72,w/cols*.8),split=.5,ink=stone,rim=.13,deep=.3,leads=true,sill=true,arch,archInk='#b58a6e'}={})=>{
    loose(ink,PLAIN,()=>{
      if(rim){block(f,u-w/2-rim,u-w/2,y,y+h,.035);block(f,u+w/2,u+w/2+rim,y,y+h,.035);block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,.045)}
      if(sill)block(f,u-w/2-rim-.03,u+w/2+rim+.03,y-.13,y,.1)
      for(let i=1;i<cols;i++){const c=u-w/2+w*i/cols;block(f,c-.065,c+.065,y,y+h,-.05,-deep)}
      for(let i=1;i<rows;i++){const c=y+h*(rows===2?split:i/rows);block(f,u-w/2,u+w/2,c-.06,c+.06,-.055,-deep)}
    })
    if(leads)loose(lead,PLAIN,()=>{const g=(a,b,c,d)=>n.sheet(f,[[a,c],[b,c],[b,d],[a,d]],.02-deep),e=w/cols;for(let i=0;i<cols;i++){const c=u-w/2+e*(i+.5);g(c-.014,c+.014,y,y+h)}for(let v=.34;v<h-.1;v+=.34)g(u-w/2,u+w/2,y+v-.012,y+v+.012)})
    if(shut)for(const s of shut==='b'?[-1,1]:shut==='l'?[-1]:[1])shutter(f,u+s*(w/2+rim+wide/2+.02),y,wide,h*low)
    if(arch)loose(archInk,PLAIN,()=>{const p=n.bow(u,y+h+.32,w+.5,.24,8),q=n.bow(u,y+h+.6,w+.7,.27,8);for(let i=0;i<8;i++)n.sheet(f,[q[i+1],p[i+1],p[i],q[i]],.018)})
    return [[f.at(u),y,'rect',w,h,deep,'pane']]
  }
  const slit=(f,u,y,w=.5,h=.7,{rim=.12,ink=stone,back='dark'}={})=>{if(rim)loose(ink,PLAIN,()=>{block(f,u-w/2-rim,u-w/2,y-rim,y+h+rim,.03);block(f,u+w/2,u+w/2+rim,y-rim,y+h+rim,.03);block(f,u-w/2,u+w/2,y+h,y+h+rim,.03);block(f,u-w/2,u+w/2,y-rim,y,.03)});return [[f.at(u),y,'rect',w,h,.35,back]]}
  /** A door or gate: kind rect, segment or round, with a stone frame. */
  const door=(f,u,y,w,h,{kind='rect',back='door',ink=stone,deep=.25,rim=.18}={})=>{loose(ink,PLAIN,()=>{if(kind==='rect'){block(f,u-w/2-rim,u-w/2,y,y+h,.05);block(f,u+w/2,u+w/2+rim,y,y+h,.05);block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+rim,.06)}else m.arch(f,u,y,y+h-w/2,w/2,rim,.06,12)});return [[f.at(u),y,kind,w,h,deep,back]]}
  /**
   * The slope of a roof between a row of eaves [x, z, y] and as many places of the ridge [x, z, y]; the same place twice gives a
   * triangle. over: metres that it stands over the wall.
   */
  const slope=(low,high,{over=.4,ink=tile,kind=TILES,edge='#5a4638'}={})=>{
    const foot=low.map(([x,z,y],i)=>{const h=high[i],side=j=>{const a=low[j],b=low[j+1];if(!a||!b)return null;const l=dist(a,b);if(l<.01)return null;let q=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(q[0]*(h[0]-x)+q[1]*(h[1]-z)>0)q=[-q[0],-q[1]];return q},s=[-1,1].map(way=>{for(let j=way<0?i-1:i;j>=0&&j<low.length-1;j+=way){const q=side(j);if(q)return q}}).filter(Boolean),v=[s.reduce((t,q)=>t+q[0],0)/s.length,s.reduce((t,q)=>t+q[1],0)/s.length],c=v[0]**2+v[1]**2,o=over/Math.max(.4,c),e=[x+v[0]*o,z+v[1]*o],run=Math.max(.5,Math.abs((h[0]-x)*s[0][0]+(h[1]-z)*s[0][1]));return [e[0],y+.09-(h[2]-y)*over/run,e[1]]}),top=high.map(([x,z,y])=>[x,y+.09,z])
    for(let i=0;i<low.length-1;i++){
      const a=foot[i],b=foot[i+1],c=top[i+1],d=top[i],same=(p,q)=>Math.hypot(...p.map((v,j)=>v-q[j]))<.02,q=[a,b,c,d].filter((p,j,all)=>!all.slice(0,j).some(o=>same(p,o)));if(q.length<3)continue
      k.using({ink,kind},()=>{if(q.length===4){put([a,b,c],[0,1,0]);put([a,c,d],[0,1,0])}else put(q,[0,1,0])})
      if(!same(a,b))loose(edge,PLAIN,()=>{const w=low[i],v=low[i+1],down=p=>[p[0],p[1]-.17,p[2]],o=[a[0]-w[0],0,a[2]-w[1]];put([down(a),down(b),b,a],o);put([down(a),down(b),[v[0],v[2]-.12,v[1]],[w[0],w[2]-.12,w[1]]],[0,-1,0]);k.beam([a[0]+o[0]*.12,a[1]-.06,a[2]+o[2]*.12],[b[0]+(b[0]-v[0])*.12,b[1]-.06,b[2]+(b[2]-v[1])*.12],.13)})
    }
    return {foot,top}
  }
  /** Ridge tiles or a coping along points [x, z, y]. */
  const comb=(pts,{ink=ridge,w=.32,h=.2,up=.12}={})=>loose(ink,PLAIN,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]];k.beam([a[0],a[2]+up,a[1]],[b[0],b[2]+up,b[1]],w,h)}})
  /** A plain house over four corners, its first side an eave: walls from skin(), a saddle roof, gables. own: openings by side. */
  const house=(ring,y0,eave,top,{own=[],ink=stone,kind,roof=tile,cover=TILES,over=.35,skip=[],inks=[]}={})=>{
    const f=ring.map((p,i)=>face(p,ring[(i+1)%4]));f.forEach((g,i)=>{if(skip.includes(i))return;skin(g,y0,eave,own[i]||[],{ink:inks[i]||ink,kind,top:i%2?[[g.long,eave],[g.long/2,top],[0,eave]]:undefined})})
    const a=mid(ring[3],ring[0]),b=mid(ring[1],ring[2]),e=p=>[...p,eave],t=p=>[...p,top];slope([e(ring[0]),e(ring[1])],[t(a),t(b)],{ink:roof,kind:cover,over});slope([e(ring[2]),e(ring[3])],[t(b),t(a)],{ink:roof,kind:cover,over});comb([t(a),t(b)]);return f
  }
  /** The edge of a roof on a gable, u from 0 to the width of the face. */
  const verge=(f,eave,top,{ink='#6b6257',c=f.long/2,o=.05}={})=>loose(ink,PLAIN,()=>{k.beam(at(f,-.3,eave-.3,o-.08),at(f,c,top+.06,o-.08),.34,.2);k.beam(at(f,c,top+.06,o-.08),at(f,f.long+.3,eave-.3,o-.08),.34,.2)})
  const chimney=(x,z,turn,y0,y1,{l=1.1,w=.8,ink='#8e6656',cap='#77787a'}={})=>{const a=turn*Math.PI/180,g={x,z,ux:Math.sin(a),uz:-Math.cos(a),turn};k.using({ink,kind:BRICK},()=>k.box(g,l,w,y0,y1));loose(ink,BRICK,()=>k.box(g,l+.14,w+.14,y1-.36,y1-.12));loose(cap,PLAIN,()=>k.box(g,l+.2,w+.2,y1,y1+.09))}
  /** An iron or wooden railing along points [x, z, y]. */
  const railing=(pts,{h=1,every=1.5,ink=iron,w=.05,bars=[.5,1],post=.06}={})=>loose(ink,ink===iron?IRON:WOOD,()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=dist(a,b),c=Math.max(1,Math.round(l/every)),p=(t,v)=>[mix(a[0],b[0],t),mix(a[2],b[2],t)+v,mix(a[1],b[1],t)];for(const v of bars)k.beam(p(0,h*v),p(1,h*v),w);for(let j=i?1:0;j<=c;j++)k.beam(p(j/c,-.05),p(j/c,h),post)}})
  /** A wooden bridge on trestles with raking posts. */
  const bridge=(a,b,y,y1,w,{every=5,bed=-1.8,ink=oak,rail=oak}={})=>{const f=face(a,b),L=f.long,h=w/2,H=u=>mix(y,y1,u/L),q=(u,o,d)=>at(f,u,H(u)+d,o),c=Math.max(1,Math.round(L/every));k.using({ink,kind:WOOD},()=>{put([q(0,h,0),q(L,h,0),q(L,-h,0),q(0,-h,0)],[0,1,0]);put([q(0,h,-.3),q(L,h,-.3),q(L,-h,-.3),q(0,-h,-.3)],[0,-1,0]);for(const s of [-1,1])put([q(0,h*s,0),q(L,h*s,0),q(L,h*s,-.3),q(0,h*s,-.3)],[f.n[0]*s,0,f.n[1]*s])});loose(ink,WOOD,()=>{for(let i=1;i<c;i++){const u=L*i/c;k.beam(q(u,-h-.7,-.45),q(u,h+.7,-.45),.26);for(const s of [-1,1]){k.beam(at(f,u,bed,s*h*.7),q(u,s*h*.7,-.3),.28);k.beam(q(u,s*(h+.6),-.4),q(u,s*(h-.03),.95),.12)}}for(let u=.4;u<L;u+=.8)k.beam(q(u,-h,.012),q(u,h,.012),.05,.02)});for(const s of [-1,1])railing([[...f.at(0,s*(h-.06)),y],[...f.at(L,s*(h-.06)),y1]],{h:1.05,every:1.7,ink:rail,w:.1,bars:[.35,.68,1],post:.13});return f}
  /** A path or street on the ground along points [x, z]. */
  const path=(list,w,ink='#a79c86',kind=EARTH,low=.5)=>loose(ink,kind,()=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),c=Math.max(1,Math.ceil(f.long/4));for(let j=0;j<c;j++){const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,Math.max(low,ground(x,z))+.08,z]},a=f.long*j/c-(j?0:w/3),b=f.long*(j+1)/c+(j<c-1?0:w/3);k.quad(q(a,w/2),q(b,w/2),q(b,0),q(a,0));k.quad(q(a,0),q(b,0),q(b,-w/2),q(a,-w/2))}}})
  /** Trees over whole woods, one in each cell of a grid, where keep(x, z) allows them. */
  const LEAF=['#5f7a3a','#6d8641','#557035','#7a8f48','#4c6a33','#8a9a4a'],wood=(rings,{every=9,from=9,to=15,reach=230,keep=()=>true}={})=>{const c=Math.ceil(reach/every);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){const x=(i+k.roll()*.8-.4)*every,z=(j+k.roll()*.8-.4)*every,h=from+k.roll()*(to-from),ink=LEAF[Math.floor(k.roll()*6)],kind=k.roll()<.6?'round':'crown';if(Math.hypot(x,z)<reach&&rings.some(r=>within(r,x,z))&&keep(x,z))tree(x,z,{h,kind,ink,y:ground(x,z)-.2})}}
  /** Whether a place lies too close to one of the eyes that look at the castle: views [[x, y, z], bearing, height, distance]. */
  const viewed=(views,r=13)=>{const eyes=views.map(([[x,,z],b,h,d])=>{const a=b*Math.PI/180,l=d*Math.cos(h*Math.PI/180);return [[x+Math.sin(a)*l,z-Math.cos(a)*l],[x,z]]});return (x,z)=>eyes.some(([e,c])=>{const l=dist(e,c),t=Math.max(0,Math.min(1,((x-e[0])*(c[0]-e[0])+(z-e[1])*(c[1]-e[1]))/(l*l)));return Math.hypot(e[0]+(c[0]-e[0])*t-x,e[1]+(c[1]-e[1])*t-z)<r*(1-t*.4)})}
  const bench=(x,z,turn,y=ground(x,z))=>{const a=turn*Math.PI/180,g={x,z,ux:Math.sin(a),uz:-Math.cos(a)};loose('#7a6248',WOOD,()=>{k.box(g,1.8,.42,y+.4,y+.48);k.box(g,1.6,.1,y,y+.4)})}
  const parasol=(x,z,y,r=1.9,ink='#f1efe8')=>{loose('#8a7a62',WOOD,()=>k.cone(x,z,.05,.05,y,y+2.5,6));loose(ink,PLAIN,()=>k.cone(x,z,r,.05,y+2.2,y+3,8));loose('#4d4a46',WOOD,()=>{k.cone(x,z,.6,.6,y+.68,y+.76,8);for(let i=0;i<4;i++){const a=i*1.571+.5;k.box({x:x+Math.cos(a)*1.1,z:z+Math.sin(a)*1.1,ux:1,uz:0},.42,.42,y,y+.46)}})}
  /** A cobbled or grass floor over a ring. */
  const floor=(ring,y,ink='#a3968a',kind=COBBLE)=>k.using({ink,kind},()=>k.lid(ring,y))
  return {put,skin,shutter,lights,slit,door,slope,comb,house,verge,chimney,railing,bridge,path,wood,viewed,bench,parasol,floor,at,GLASS,SLATE}
}
