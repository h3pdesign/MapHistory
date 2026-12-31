import {F,front,spot} from './timber.js'
import {arc,ASHLAR,BRICK,GLASS,PLAIN,TILES,WOOD} from './kit.js'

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
export function wings(k,m,L,{wall:WALL,trim:TRIM,fine:FINE=TRIM,tile:TILE,slate:SLATES,copper:COPPER,casement:CASEMENT,door:DOOR,chimney:CHIMNEY,kind:KIND=ASHLAR}){
  const {loose,block,frieze}=m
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
  /** Breastwork with merlons on small arches. */
  const crenel=(f,y,{a=0,b=f.long,o=.28,merlon=.95,gap=.62,h=.62,breast=.5,thick=.5,hang=true,ink=WALL}={})=>{
    const n=Math.max(1,Math.round((b-a-merlon)/(merlon+gap))),e=(b-a-merlon)/n
    if(hang)frieze(f,a,b,y-.2,{every:.7,drop:.5,out:o-.04,top:.2,ink:FINE});k.using({ink,kind:ASHLAR},()=>{block(f,a-o,b+o,y,y+breast,o,o-thick);for(let i=0;i<=n;i++)block(f,a+i*e-(i?0:o),a+i*e+merlon+(i===n?o:0),y+breast-.02,y+breast+h,o,o-thick)})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++)block(f,a+i*e-.05-(i?0:o),a+i*e+merlon+.05+(i===n?o:0),y+breast+h,y+breast+h+.12,o+.07,o-thick-.07);for(let i=0;i<n;i++)block(f,a+i*e+merlon,a+(i+1)*e,y+breast,y+breast+.08,o+.04,o-thick-.04)})}
  /** A tall pointed window with tracery. */
  const tracery=(f,c,y,w,h,{n=2,ink=TRIM,glass='pane'}={})=>{const s=y+h-w*.95,o=-.1;loose(ink,PLAIN,()=>{for(const e of [-1,1])block(f,c+e*(w/2+.12)-.12,c+e*(w/2+.12)+.12,y,s+.1,.09);block(f,c-w/2-.3,c+w/2+.3,y-.22,y,.18)
      const P=(q,y1,d)=>spot(f,c+q,d,y1),R=w;for(const e of [-1,1])for(let i=0;i<5;i++){const t=j=>{const a=j/5*1.047;return [e*(w/2-w*(1-Math.cos(a)))*1.02+e*.1*(1-j/5),s+Math.sin(a)*R+.12*j/5]},[a,b]=[t(i),t(i+1)];k.beam(P(a[0],a[1],.03),P(b[0],b[1],.03),.24,.2)}
      for(let i=1;i<n;i++)block(f,c-w/2+w*i/n-.05,c-w/2+w*i/n+.05,y,s+.1,o,-.34);block(f,c-w/2,c+w/2,y+(s-y)*.45,y+(s-y)*.45+.09,o,-.34);const e=w/n/2;for(let i=0;i<n;i++){const q=-w/2+w*(i+.5)/n;for(const d of [-1,1])k.beam(P(q+d*e,s,o-.1),P(q,s+e*1.5,o-.1),.08,.12)}
      const r=w*.18;for(let i=0;i<8;i++){const a=i*.7854;k.beam(P(Math.cos(a)*r,s+w*.42+Math.sin(a)*r,o-.1),P(Math.cos(a+.7854)*r,s+w*.42+Math.sin(a+.7854)*r,o-.1),.08,.12)}})
    return [[f.at(c),y,'pointed',w,h,.42,glass]]}
  /** A pointed or round recess whose back carries a small window: an outline of stone on the wall. */
  const niche=(f,c,y,w,h,ink=TRIM)=>loose(ink,PLAIN,()=>{const s=y+h-w*.86,q=[];for(const e of [-1,1])for(let i=0;i<6;i++){const t=j=>[c+e*(w/2-w*(1-Math.cos(j/6*1.047))),s+Math.sin(j/6*1.047)*w];q.push([t(i),t(i+1)])}for(const [a,b] of q)k.beam(spot(f,a[0],.05,a[1]),spot(f,b[0],.05,b[1]),.2,.18);for(const e of [-1,1])block(f,c+e*w/2-.1,c+e*w/2+.1,y,s,.12)})
  /** A gate: a pointed way through, its arch in dressed stone. */
  const gate=(f,c,y,w,h,deep=4)=>{niche(f,c,y,w+.5,h+.35,FINE);niche(f,c,y,w+1.1,h+.75,TRIM);return [[f.at(c),y,'pointed',w,h,deep,'dark']]}
  /** The wall of a gable in steps over a face, top its highest step. */
  const stepped=(f,y,top,n,{c=f.long/2,half=f.long/2,narrow=.8,ops=[],y0=y-1,thick=.55}={})=>{
    const side=[];for(let i=0;i<=n;i++){const w=half-(half-narrow)*i/n,b=y+(top-y)*(i+.55)/(n+.55),a=i?y+(top-y)*(i-.45)/(n+.55):y0;side.push([w,a],[w,b])}
    shaped(f,side,{c,ops,thick,cope:0})
    loose(TRIM,PLAIN,()=>{for(let i=1;i<side.length;i+=2){const [w,q]=side[i],v=side[i+1]?.[0]??0;for(const s of [-1,1])block(f,Math.min(c+s*w+s*.08,c+s*v-s*.02),Math.max(c+s*w+s*.08,c+s*v-s*.02),q,q+.14,.09,-thick-.09)}})}
  /** Dormers. red: a wooden one under a steep gable; else of stone with a pointed roof. o: how far its front lies behind the face. */
  const dormer=(f,c,y,o,{slope,red=false,w=1.1,h=1.35}={})=>{
    const g=f.part(c-w/2,c+w/2,-o),back=t=>-(y+t-y)/slope-.1,q=(a,d,t)=>spot(g,w/2+a,d,y+t)
    loose(red?CASEMENT:FINE,red?WOOD:ASHLAR,()=>{block(g,0,w,-.6+y,y+h,0,-h/slope-.3);k.polygon([q(-w/2-.05,.02,h),q(w/2+.05,.02,h),q(0,.02,h+w*(red?1.25:.95))])})
    loose('#343b41',GLASS,()=>{for(const s of [-1,1])k.quad(q(s*w*.21-w*.16,.035,.2),q(s*w*.21+w*.16,.035,.2),q(s*w*.21+w*.16,.035,h-.1),q(s*w*.21-w*.16,.035,h-.1))})
    const t=h+w*(red?1.3:1);loose(red?TILE:SLATES,PLAIN,()=>{k.quad(q(-w/2-.16,.14,h-.14),q(0,.14,t),q(0,back(t),t),q(-w/2-.16,back(h),h-.14));k.quad(q(w/2+.16,.14,h-.14),q(w/2+.16,back(h),h-.14),q(0,back(t),t),q(0,.14,t))})
    if(!red)loose(TRIM,PLAIN,()=>{const [x,z]=g.at(w/2,0);k.cone(x,z,.1,.05,y+t-.1,y+t+.5,6);k.cone(x,z,.16,.05,y+t+.5,y+t+.72,6)})}
  return {item,solid,wall,boards,plane,tube,ridge,bell,vane,smoke,band,win,pair,shaped,crenel,tracery,niche,gate,stepped,dormer}
}
