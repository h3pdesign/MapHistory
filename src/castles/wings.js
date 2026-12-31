import {F,front,spot} from './timber.js'
import {arc,ASHLAR,BRICK,PLAIN,TILES} from './kit.js'

// What castles with many wings share, each wing drawn in axes of its own. marienburghannover.js and bueckeburg.js show it.

/** Axes of a castle that stands askew: u along its main front, v outwards, as places of the plan. C and S: cosine and sine of the angle. */
export const askew=(C,S)=>(u,v)=>[u*C+v*S,v*C-u*S]
/** Axes with their zero at o, in metres of the castle, and n, the direction of their front. P(a, b): a to the right as seen from before the front, b outwards.
 * L may turn a house over, (u, v) => L(-u, v), for a second one that mirrors the first. */
export const axes=(L,o=[0,0],n=[0,1])=>{
  const l=Math.hypot(...n),d=[n[1]/l,-n[0]/l],g=[n[0]/l,n[1]/l],P=(a,b)=>L(o[0]+d[0]*a+g[0]*b,o[1]+d[1]*a+g[1]*b)
  /** A face to the front (s), back (n), right (e) or left (w), from a to b, at c on the other axis; of: its own metres for a place. */
  const W=(s,a,b,c)=>{
    const long=s==='s'||s==='n',at=(t,q=c)=>long?P(t,q):P(q,t),[x,z]=at(a),[x1,z1]=at(a,s==='s'||s==='e'?c+1:c-1),f=F(at(a),at(b)),right=f.n[0]*(x1-x)+f.n[1]*(z1-z)>0,g=right?f:F(at(b),at(a))
    g.of=t=>right?t-a:b-t;return g
  }
  return {P,W,box:(a,b,c,d)=>[P(a,c),P(b,c),P(b,d),P(a,d)]}
}

/** The outer faces of a closed ring of places around its middle. */
export const faces=ring=>{
  const n=ring.length,[x,z]=ring.reduce((q,r)=>[q[0]+r[0]/n,q[1]+r[1]/n],[0,0])
  return ring.map((a,i)=>{const b=ring[(i+1)%n],f=F(a,b);return f.n[0]*((a[0]+b[0])/2-x)+f.n[1]*((a[1]+b[1])/2-z)>0?f:F(b,a)})
}

/** Drawing helpers for walls, roofs and windows. m: the carpenter of the castle; the rest: its colours, tile and slate for flat and round roofs. */
export function wings(k,m,L,{wall:WALL,trim:TRIM,tile:TILE,slate:SLATES,copper:COPPER,casement:CASEMENT,door:DOOR,chimney:CHIMNEY,kind:KIND=ASHLAR}){
  const {loose,block}=m
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),solid=(ink,kind,ring,y0,y1,o)=>k.using({ink,kind},()=>k.solid(ring,y0,y1,o))
  /** A wall from y0 to y1, or with an outline [[along, y] ...] for y1, and its openings; doors get their boards. */
  const wall=(f,y0,y1,ops=[],ink=WALL,kind=KIND)=>{k.using({ink,kind},()=>front(k,f,Array.isArray(y1)?y1:[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops));for(const [[x,z],y,shape,w,h,deep,back] of ops)if(back==='door')boards(f,Math.hypot(x-f.at(0)[0],z-f.at(0)[1]),y,shape,w,h,deep-.05)}
  /** Doors and shutters in the colour of the house, with ledges. */
  const boards=(f,c,y,shape,w,h,d)=>loose(DOOR,PLAIN,()=>{const q=[[-w/2,0],[w/2,0]],s=shape==='rect'?h:shape==='round'?h-w/2:h-w*.86;if(shape==='rect')q.push([w/2,h],[-w/2,h]);else for(let i=0;i<=12;i++){const t=i/12;if(shape==='round')q.push([Math.cos(t*Math.PI)*w/2,s+Math.sin(t*Math.PI)*w/2]);else{const e=t<=.5?1:-1,a=(t<=.5?t*2:2-t*2)*1.047;q.push([e*(w/2-w*(1-Math.cos(a))),s+Math.sin(a)*w])}}k.polygon(q.map(([a,b])=>spot(f,c+a,-d,y+b)));block(f,c-.03,c+.03,y,y+h*.96,.02-d,-d);for(const t of [.3,.62])block(f,c-w/2,c+w/2,y+h*t,y+h*t+.07,.03-d,-d)})
  /** A piece of roof through places [u, v, y] or, with P, of other axes. */
  const plane=(list,ink=TILE,kind=TILES,P=L)=>{const q=list.map(([a,b,y])=>{const [x,z]=P(a,b);return [x,y,z]}),[a,b,c]=q,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.using({ink,kind,loose:'roof'},()=>k.polygon(up>0?q:q.reverse()))}
  /** A round tower of n sides; its openings [bearing, y, kind, wide, high, deep, back] move to the middle of the nearest side, or they would not be cut. */
  const tube=(q,r,n,y0,y1,{openings=[]}={})=>{const e=360/n,most=2*r*Math.sin(Math.PI/n)-.21;k.solid(arc(...q,r,0,360,n),y0,y1,{openings:openings.map(([a,y,kind,w,...o])=>[(Math.round(a/e-.5)+.5)*e,y,kind,Math.min(w,most),...o])})}
  const ridge=(a,b,y,P=L,ink=TILE)=>loose(ink,PLAIN,()=>{const [q,r]=[P(...a),P(...b)];k.beam([q[0],y,q[1]],[r[0],y,r[1]],.34,.2)})
  /** Round roofs in a curve: [[radius, height] ...]. */
  const bell=([x,z],list,ink=SLATES,n=24)=>k.using({ink,kind:PLAIN,loose:'roof'},()=>{for(let i=1;i<list.length;i++)k.cone(x,z,list[i-1][0],list[i][0],list[i-1][1],list[i][1],n,{under:i===1,over:false})})
  const vane=([x,z],y,h=2)=>{loose(COPPER,PLAIN,()=>{k.cone(x,z,.13,.05,y-.6,y+h*.4,7);k.cone(x,z,.05,.03,y+h*.4,y+h,5);k.cone(x,z,.04,.2,y+h*.3,y+h*.38,8);k.cone(x,z,.2,.04,y+h*.38,y+h*.46,8)});loose('#c9a548',PLAIN,()=>k.beam([x-.05,y+h*.82,z],[x+.5,y+h*.86,z+.12],.04,.26))}
  const smoke=(a,b,y,{h=1.7,w=.9,turn=28.5,ink=CHIMNEY,kind=BRICK,P=L}={})=>loose(ink,kind,()=>{const [x,z]=P(a,b),r=q=>arc(x,z,q,turn,turn+360,4);k.solid(r(w*.7),y-1.6,y+h);loose(TRIM,PLAIN,()=>k.solid(r(w*.7+.1),y+h-.3,y+h-.08))})
  const band=(f,y,{a=0,b=f.long,h=.2,o=.12,ink=TRIM}={})=>loose(ink,PLAIN,()=>block(f,a-o*.6,b+o*.6,y,y+h,o))
  /** Lights side by side: a stone frame, casements, panes in lead. kind: rect, round, pointed; cross: a post in the middle of each light. */
  const win=(f,c,y,h,{n=2,w=.72,gap=.16,kind='rect',frame=true,rail=.62,deep=.3,ink=CASEMENT,hood=false,lead=true,cross=false}={})=>{
    const all=n*w+(n-1)*gap,open=[],a0=c-all/2
    if(frame)loose(TRIM,PLAIN,()=>{for(const s of [a0-.22,a0+all])block(f,s,s+.22,y,y+h,.05);if(kind==='rect')block(f,a0-.22,a0+all+.22,y+h,y+h+.26,.05);block(f,a0-.28,a0+all+.28,y-.18,y,.12);for(let i=1;i<n;i++)block(f,a0+i*(w+gap)-gap,a0+i*(w+gap),y,y+h,.02,-.28);if(hood){block(f,a0-.5,a0+all+.5,y+h+.42,y+h+.56,.16);for(const s of [a0-.5,a0+all+.32])block(f,s,s+.18,y+h-.1,y+h+.42,.12)}})
    for(let i=0;i<n;i++){const a=a0+i*(w+gap),b=a+w,t=kind==='rect'?h:h-w*.5;open.push([f.at((a+b)/2),y,kind,w,h,deep,'pane'])
      if(ink)loose(ink,PLAIN,()=>{for(const [q,s] of [[a,a+.07],[b-.07,b],...(cross?[[(a+b)/2-.05,(a+b)/2+.05]]:[])])block(f,q,s,y,y+t,-.12,-deep);block(f,a,b,y,y+.08,-.12,-deep);if(kind==='rect')block(f,a,b,y+h-.08,y+h,-.12,-deep);if(rail)block(f,a,b,y+h*rail-.05,y+h*rail+.05,-.1,-deep)})
      if(lead)loose('#8c8f8e',PLAIN,()=>{const bar=(u0,u1,y0,y1)=>k.quad(spot(f,u0,.04-deep,y0),spot(f,u1,.04-deep,y0),spot(f,u1,.04-deep,y1),spot(f,u0,.04-deep,y1));if(w>.5)bar((a+b)/2-.015,(a+b)/2+.015,y,y+t);for(let j=1;j<4;j++)bar(a,b,y+t*j/4-.015,y+t*j/4+.015)})}
    return open}
  const pair=(f,list,y,h,o)=>list.flatMap(c=>win(f,c,y,h,o))
  /** The wall of a gable around the middle c of a face. list: half its width and the height, [[half, y] ...] from the foot to the top. cope: a stone edge along it, metres wide. */
  const shaped=(f,list,{c=f.long/2,ops=[],thick=.55,ink=WALL,kind=KIND,cope=.16}={})=>{
    const ring=[...list.map(([w,q])=>[c+w,q]),...[...list].reverse().filter(([w])=>w>.01).map(([w,q])=>[c-w,q])],b=F(f.at(f.long,-thick),f.at(0,-thick))
    k.using({ink,kind},()=>{front(k,f,ring,ops);front(k,b,ring.map(([q,s])=>[f.long-q,s]).reverse(),[]);for(let i=1;i<list.length;i++)for(const s of [-1,1]){const [p,q]=[list[i-1],list[i]],a=[spot(f,c+s*p[0],0,p[1]),spot(f,c+s*p[0],-thick,p[1]),spot(f,c+s*q[0],-thick,q[1]),spot(f,c+s*q[0],0,q[1])];k.quad(...s>0?a:a.reverse())}})
    if(cope)loose(TRIM,PLAIN,()=>{for(let i=1;i<list.length;i++)for(const s of [-1,1]){const [p,q]=[list[i-1],list[i]];if(p[1]!==q[1]||p[0]!==q[0])k.beam(spot(f,c+s*p[0],-thick/2,p[1]),spot(f,c+s*q[0],-thick/2,q[1]),thick+.2,cope)}})
  }
  return {item,solid,wall,boards,plane,tube,ridge,bell,vane,smoke,band,win,pair,shaped}
}
