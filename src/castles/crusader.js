import {arc,area,ASHLAR,EARTH,grow,IRON,PAVING,PLAIN,RUBBLE} from './kit.js'
import {face,mason} from './facade.js'
import {fort} from './fort.js'
import {props} from './props.js'
import {chance,ruins} from './ruin.js'
import {southern} from './southern.js'

// What the crusader castles share: blocks with broken breastworks, pointed gates of big wedge stones, vaulted passages, old columns
// built into walls, scrub and fallen stones.
export const turn=r=>area(r)<0?r:[...r].reverse()
export const round=(x,z,r,n=28)=>turn(arc(x,z,r,0,360,n))
/** A pointed arch over the width 2a, from its left foot over the crown to the right, moved out by o. */
export const point=(c,a,spring,crown,o=0,n=5)=>{
  const h=Math.max(crown-spring,a*1.001),r=(a*a+h*h)/2/a,end=Math.acos((r-a)/r),half=Array.from({length:n+1},(_,i)=>{const t=end*i/n;return [a-r+Math.cos(t)*(r+o),spring+Math.sin(t)*(r+o)]})
  half[n][0]=Math.max(0,half[n][0])
  return [...half.map(([x,y])=>[c-x,y]),...half.slice(0,-1).reverse().map(([x,y])=>[c+x,y])]
}

export function crusader(k,ground,{stone='#c9b48c',trim='#ddcda8',roof='#b0a080',dark='#8f8672'}={}){
  const u=k.using,m=mason(k,{stone,trim,metal:'#4b4a48'}),{block,arch,loose}=m,{person,tree,rock,...more}=props(k,ground),{hole}=fort(k,ground),{wall,line,breast,crag}=ruins(k,ground),{palm}=southern(k,ground),{roll}=k
  const named=(name,text,draw)=>u({item:{name,text}},draw),made=(draw,ink=stone,kind=ASHLAR)=>u({ink,kind},draw)
  const R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),sides=r=>turn(r).map((p,i,a)=>face(p,a[(i+1)%a.length])),on=(f,v,y,o=0)=>{const [x,z]=f.at(v,o);return [x,y,z]}
  const slits=(f,y,list,h=1.1,w=.16)=>{for(const v of list)hole(f,v,y,w,h)}
  /** A block with a flat roof and what is left of its breastwork, high metres above it. */
  const mass=(ring,y0,y1,{openings=[],rag=.6,high=.9,ink=stone,kind=ASHLAR,left,thick=.8,step=1.5,top=[roof,EARTH],holes,out}={})=>{
    const r=turn(ring);made(()=>k.solid(r,y0,y1,{openings,top,...out?{out}:{}}),ink,kind)
    if(high)made(()=>wall(r,left||y1+high,{rag,step,inner:[grow(r,-thick)],foot:y1-.3}),ink,kind)
  }
  /** Wedge stones around a pointed gate: v and y its middle and foot, w and h its size, wide: length of the stones. */
  const wedges=(f,v,y,w,h,{wide=.6,out=.07,ink=trim,n=5,legs=true}={})=>loose(ink,ASHLAR,()=>{
    const s=y+h-w*.866,a=point(0,w/2,s,y+h,0,n),b=point(0,w/2,s,y+h,wide,n)
    for(let i=0;i<a.length-1;i++)k.plate(f.frame(v,out/2-.03),turnUp([a[i],a[i+1],b[i+1],b[i]]),[],out+.06+(i%2)*.04)
    if(legs){block(f,v-w/2-wide*.7,v-w/2,y,s,out);block(f,v+w/2,v+w/2+wide*.7,y,s,out)}
  })
  const turnUp=r=>area(r)>0?r:[...r].reverse()
  /** A vaulted passage from a to b, open at both ends. */
  const hall=(a,b,wide,{y=0,high=5,crown=4.1,spring=1.5,inner=.72,ink=stone,kind=RUBBLE,rough=.5}={})=>{
    const f=face(a,b),g=f.frame(f.long/2,0),t=(g.turn-90)*Math.PI/180,w=wide/2*inner
    made(()=>k.plate({x:g.x,z:g.z,turn:g.turn-90,ux:Math.sin(t),uz:-Math.cos(t)},[[-wide/2,y-.05],[wide/2,y-.05],[wide/2,y+high-rough],[wide*.2,y+high+rough*.2],[-wide*.25,y+high],[-wide/2,y+high-rough*1.2]],[[[-w,y+.03],[w,y+.03],...point(0,w,y+spring,y+crown).reverse()]],f.long),ink,kind)
  }
  /** Ends of old columns that bind a wall: they show as grey discs. list: [along, height, radius]. */
  const discs=(f,list,inks=['#8d8c8a','#a39f9a','#9a8580'],o=.06)=>list.forEach(([v,y,r=.24],i)=>loose(inks[i%inks.length],PLAIN,()=>{const c=on(f,v,y,o),e=Array.from({length:12},(_,j)=>on(f,v+Math.cos(j/6*Math.PI)*r,y+Math.sin(j/6*Math.PI)*r,o));e.forEach((p,j)=>{const q=e[(j+1)%12];k.tri(p,q,c,[p,q,c].map(([a,b,e])=>[a+e,b]));const [a,b]=[p,q].map(([x,s,z])=>[x-f.n[0]*(o+.05),s,z-f.n[1]*(o+.05)]);k.quad(a,b,q,p)})}))
  /** A bridge of stone along a face: arches of a width with piers between them, from the height y0 at its start to y1. */
  const arches=(f,wide,foot,y0,y1,{span=4,pier=2,spring=1.2,crown=.7,kind='pointed',ink=stone,out=0,from=0,to=f.long}={})=>{
    const l=to-from,n=Math.max(1,Math.round((l-pier)/(span+pier))),s=(l-pier*(n+1))/n,top=v=>y0+(y1-y0)*v/f.long
    made(()=>{for(let i=0;i<n;i++){
      const a=from+(i?pier/2+i*(s+pier):0),b=from+(i<n-1?pier/2+(i+1)*(s+pier):l),c=from+pier+i*(s+pier)+s/2,g=(a+b)/2,t=top(c)-crown,h=kind==='pointed'?point(c-g,s/2,Math.min(t-s*.5,Math.max(foot+.2,t-s*.866)),t):Array.from({length:9},(_,j)=>{const w=Math.PI*(1-j/8);return [c-g+Math.cos(w)*s/2,t-s/2+Math.sin(w)*s/2]})
      k.plate(f.frame(g,out),[[a-g,foot],[c-g-s/2,foot],...h,[c-g+s/2,foot],[b-g,foot],[b-g,top(b)],[a-g,top(a)]],[],wide)
    }},ink,ASHLAR)
  }
  /** Fallen stones in a ring of the plan. */
  const fallen=(n,spot,{size=[.35,.9],inks=['#b3a07b','#c4b28c','#9d8d6d'],y}={})=>{for(let i=0;i<n;i++){const [x,z]=spot(i),r=size[0]+roll()*(size[1]-size[0]),b=y===undefined?ground(x,z):typeof y==='function'?y(x,z):y,t=roll()*3.14,c=Math.cos(t)*r,s=Math.sin(t)*r,q=.6+.3*roll();loose(inks[i%inks.length],PLAIN,()=>k.solid(turn([[x-c+s*q,z-s-c*q],[x+c+s*q,z+s-c*q],[x+c-s*q,z+s+c*q],[x-c-s*q,z-s+c*q]]),b-.4,b+r*(.7+.8*roll())))}}
  /** A road or path over the land. */
  const path=(P,w,{ink='#a89b82',kind=PAVING,lift=.12}={})=>loose(ink,kind,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.ceil(f.long/4),p=(v,o)=>{const [x,z]=f.at(v,o);return [x,Math.max(ground(...f.at(v,0)),ground(x,z))+lift,z]};for(let j=0;j<n;j++){const a=j*f.long/n-(j?0:.3),b=(j+1)*f.long/n+.3;k.quad(p(a,w/2),p(b,w/2),p(b,-w/2),p(a,-w/2))}}})
  /** A face of living rock along a path: it looks to the right of somebody who walks along it. top and foot: heights or functions of x and z. */
  const cliff=(P,top,foot,{ink=['#a89c88','#9f927d','#b3a48c'],rough=1,step=3,rows=6,lip=3,cap,kind=PLAIN}={})=>{
    const Q=[],y=(h,p)=>typeof h==='function'?h(...p):h
    for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.max(1,Math.round(f.long/step));for(let j=0;j<n+(i===P.length-1?1:0);j++){const p=f.at(f.long*j/n),a=y(top,p),b=y(foot,p);Q.push([f.at(f.long*j/n,-lip),a,Array.from({length:rows+1},(_,r)=>{const t=r/rows,o=r?rough*(.75*chance(p[0]+r,p[1],r)+.35*chance(p[0],p[1])+t*.8):0,[x,z]=f.at(f.long*j/n,o);return [x,a+(b-a)*t,z]})])}}
    for(let i=1;i<Q.length;i++){const [a,b]=[Q[i-1],Q[i]];for(let r=0;r<rows;r++)loose(ink[(i*7+r*3)%ink.length],kind,()=>{k.quad(a[2][r+1],b[2][r+1],b[2][r],a[2][r])});loose(cap||ink[0],EARTH,()=>k.quad(a[2][0],b[2][0],[b[0][0],b[1],b[0][1]],[a[0][0],a[1],a[0][1]]))}
  }
  /** A flag on a pole. */
  const flag=(x,z,y,h,stripes,[l,t]=[1.8,.9])=>{loose('#8a8a86',IRON,()=>k.beam([x,y,z],[x,y+h,z],.07));stripes.forEach(([ink,a,b])=>loose(ink,PLAIN,()=>{const p=(s,v)=>[x+s*.93,y+h-.1-t*v-s*.1,z+s*.36],q=[p(0,b),p(l,b),p(l,a),p(0,a)];k.quad(...q);k.quad(...[...q].reverse())}))}
  /** Low walls of ruined rooms: rings of the plan with a height above the ground. */
  const rooms=(list,{thick=.8,rag=.4,ink=stone,kind=RUBBLE,step=1.4}={})=>{for(const [r,h,y] of list)made(()=>{const t=turn(r);wall(t,(x,z)=>(y===undefined?ground(x,z):y)+h,{rag,step,inner:[grow(t,-thick)],...y===undefined?{}:{foot:y-1.2}})},ink,kind)}
  const WALK=['#d2c19c',PAVING],at=(f,v,y,w,h,kind='rect',d=.9)=>[f.at(v),y,kind,w,h,d,'dark']
  /** Courses of rough blocks on a face, light and dark mixed. */
  const patch=(f,y0,y1,n=.35,free=[],tones=[trim,'#c0a67c',dark,'#c9aa80','#9d8a6c'])=>{for(let y=y0,j=0;y+.45<y1;y+=.62,j++)for(let v=.1+(j%2)*.5;v+.5<f.long;){const l=Math.min(f.long-v-.05,.7+roll()*.8);if(roll()<n&&!free.some(([a,b,p,q])=>v+l>a&&v<b&&y+.5>p&&y<q)){const o=.04+roll()*.08;loose(tones[Math.floor(roll()*tones.length)],ASHLAR,()=>block(f,v+.03,v+l-.03,y+.03,y+.56,o))}v+=l}}
  /** An outer wall: broad to the level of the ward inside, a broken breastwork above. tops: heights at the corners of P. */
  const curtain=(P,foot,tops,{thick=3.4,n=.3,cuts={},rag=.7,inks=['#c8ae83','#d4bc92'],tones}={})=>{for(let i=1;i<P.length;i++){
    const f=face(P[i-1],P[i]),m=Math.max(1,Math.round(f.long/6));for(let j=0;j<m;j++){const a=f.long*j/m,b=f.long*(j+1)/m,[x,z]=f.at((a+b)/2,-thick-.8);made(()=>k.solid(R(f,a,b,-thick,0),foot,ground(x,z)+.3,{top:WALK}),[stone,...inks][(i+j)%3])}
    const [x,z]=f.at(f.long/2,-thick-.8),y=ground(x,z)+.3,h=v=>Math.max(y+rag+.2,tops[i-1]+(tops[i]-tops[i-1])*v/f.long),o=f.at(0);made(()=>line(f.at(0,-.85),f.at(f.long,-.85),1.5,(a,b)=>h(Math.hypot(a-o[0],b-o[1])),{rag,step:1.5,foot:y-1.2,windows:(cuts[i]||[]).map(([v,s,w=.5,q=1])=>[...f.at(v,-.85),s,w,q,'rect'])}))
    patch(f,foot+2,Math.min(...tops.slice(i-1,i+1))-1.4,n,[],tones)
  }}
  /** A piece of wall left standing: its outline across the face. */
  const tooth=(a,b,y,tops,thick=1.2,ink=stone)=>{const f=face(a,b),l=f.long,n=tops.length-1;made(()=>k.plate(f.frame(l/2,-thick/2),[[-l/2,y],[l/2,y],...tops.map((t,i)=>[l/2-l*i/n,y+t])],[],thick),ink,RUBBLE)}
  /** A wall along f with one pointed gate in it, thick metres deep. tops: heights along the wall from its left end. */
  const portal=(f,m,y,w,h,tops,{thick=1.2,wide=.45,ink=stone,low=y-1.2}={})=>{const l=f.long,n=tops.length-1,s=y+h-w*.866;made(()=>k.plate(f.frame(l/2,-thick/2),[[-l/2,low],[m-l/2-w/2,low],[m-l/2-w/2,s],...point(m-l/2,w/2,s,y+h).slice(1,-1),[m-l/2+w/2,s],[m-l/2+w/2,low],[l/2,low],...tops.map((q,i)=>[l/2-l*i/n,q])],[],thick),ink);wedges(f,m,y,w,h,{wide,legs:false})}
  return {...more,u,m,block,arch,loose,named,made,R,sides,on,slits,mass,wedges,hall,discs,arches,fallen,path,flag,rooms,cliff,WALK,at,patch,curtain,tooth,portal,person,tree,rock,hole,wall,line,breast,crag,palm,roll,chance}
}

/** The houses of a town with flat roofs, as they are built in these countries. */
export const flat=town=>({...town,houses:town.houses.map(h=>({...h,lean:0}))})
