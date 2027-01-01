// Parts for the inside of great churches: walls with many openings, straight or round, vaults on ribs, domes, coloured windows and the light that falls
// through them. k is the kit of kit.js. A wall is drawn in the flat, as one sees it from inside: u to the right, y up, d into the wall; a mapper such as
// line() or ring() puts it in its place.
const {sin,cos,PI,max,min,abs,sqrt,hypot,ceil,acos}=Math
const mix=(a,b,t)=>a+(b-a)*t

/** A straight wall, seen from inside with the end [x,z] on the left and the other on the right. */
export function line([ax,az],[bx,bz]){const l=hypot(bx-ax,bz-az),ux=(bx-ax)/l,uz=(bz-az)/l;return Object.assign((u,y,d=0)=>[ax+ux*u+uz*d,y,az+uz*u-ux*d],{long:l})}
/** A round wall, seen from its middle. u is the way along it, from the angle 0 (towards -z) to the right. */
export const ring=(cx,cz,r)=>Object.assign((u,y,d=0)=>[cx+(r+d)*sin(u/r),y,cz-(r+d)*cos(u/r)],{r,at:deg=>deg*PI/180*r})

/** The height of a pointed arch above its springing. q: its radius in widths, .5 is round, 1 stands on an even triangle. */
export const rise=(w,q=.5)=>sqrt(max(0,(q*w)**2-(q*w-w/2)**2))
const headOf=({a,b,spring,q=.5},u)=>{if(!q)return spring;const w=b-a,r=q*w,t=abs(u-(a+b)/2)+r-w/2;return spring+sqrt(max(0,r*r-t*t))}
/** The line of an arch from left to right, `off` outside it: [[u,y],...]. */
export function bow({a,b,spring,q=.5},n=12,off=0){
  const w=b-a,r=q*w,e=r-w/2,c=(a+b)/2,end=acos(e/(r+off)),half=Array.from({length:n/2+1},(_,i)=>{const t=i/(n/2)*end;return [(r+off)*cos(t)-e,spring+(r+off)*sin(t)]})
  return [...half.map(([x,y])=>[c-x,y]),...half.slice(0,-1).reverse().map(([x,y])=>[c+x,y])]
}
const circle=(o,n=24,off=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n*2*PI;return [o.c-(o.r+off)*cos(t),o.y+(o.r+off)*sin(t)]})

/**
 * A wall with openings, from u0 to u1 and y0 to y1. holes: {a,b,sill,spring,q} (q 0: straight head) or {c,y,r} for a round one. deep: how thick the wall is there.
 * n: pieces of each arch. reveal: what the inside of the openings is made of, [surface, ink].
 * stand: the arches rest on columns; between the openings the wall only begins at this height.
 */
export function pierced(k,P,{u0,u1,y0,y1,holes=[],deep=0,n=10,cut=1.3,reveal,top,front=true,stand}){
  const us=new Set([u0,u1]),edges=new Map()
  for(const h of holes){
    const m=h.n||n,list=h.r?Array.from({length:m+1},(_,i)=>h.c-h.r*cos(i/m*PI)):h.q===0?[h.a,h.b]:bow(h,m).map(p=>p[0]);edges.set(h,list);for(const u of list)us.add(+u.toFixed(5))
  }
  const all=[...us].filter(u=>u>=u0-1e-6&&u<=u1+1e-6).sort((a,b)=>a-b),low=(h,u)=>h.r?h.y-sqrt(max(0,h.r**2-(u-h.c)**2)):h.sill,high=(h,u)=>h.r?h.y+sqrt(max(0,h.r**2-(u-h.c)**2)):headOf(h,u)
  if(front)for(let i=0;i<all.length-1;i++){
    const a=all[i],b=all[i+1];if(b-a<1e-4)continue
    const m=(a+b)/2,here=holes.filter(h=>h.r?abs(m-h.c)<h.r:h.a<m&&h.b>m).sort((p,q)=>low(p,m)-low(q,m)),roof=top?u=>top(u):()=>y1,low0=stand!==undefined&&!here.length?stand:y0;let from=()=>low0
    const put=(f,g)=>{if(max(g(a)-f(a),g(b)-f(b))<.004)return;const nv=max(1,ceil((g(m)-f(m))/cut)),nu=max(1,ceil((b-a)/cut));k.sheet(nu,nv,(s,t)=>{const u=mix(a,b,s);return P(u,mix(f(u),max(f(u),g(u)),t))},{uv:(s,t)=>{const u=mix(a,b,s);return [u,mix(f(u),g(u),t)]}})}
    for(const h of here){put(from,u=>low(h,u));from=u=>high(h,u)}
    put(from,roof)
  }
  if(!deep)return
  const draw=()=>{for(const h of holes){
    const list=edges.get(h),d=h.deep??deep,nd=max(1,ceil(d/1.2)),uv=(s,t)=>[t*d,s*3]
    const foot=h.r?0:stand??h.sill;if(!h.r){const ny=max(1,ceil((h.spring-foot)/cut));if(h.spring>foot+.01){k.sheet(nd,ny,(s,t)=>P(h.a,mix(foot,h.spring,t),s*d));k.sheet(nd,ny,(s,t)=>P(h.b,mix(foot,h.spring,t),(1-s)*d))}if(h.sill>y0+.02)k.sheet(max(1,ceil((h.b-h.a)/cut)),nd,(s,t)=>P(mix(h.a,h.b,s),h.sill,t*d))}
    for(let i=0;i<list.length-1;i++){const a=list[i],b=list[i+1]
      k.sheet(1,nd,(s,t)=>{const u=mix(a,b,s);return P(u,mix(high(h,a),high(h,b),s),(1-t)*d)},{uv})
      if(h.r)k.sheet(1,nd,(s,t)=>{const u=mix(a,b,s);return P(u,mix(low(h,a),low(h,b),s),t*d)},{uv})}
  }}
  reveal?k.use(reveal[0],reveal[1],draw):draw()
  if(stand!==undefined)for(let i=0;i<=holes.length;i++){const a=holes[i-1]?.b??u0,b=holes[i]?.a??u1;if(b-a>.01)k.sheet(1,2,(s,t)=>P(mix(a,b,s),stand,(1-t)*deep))}
}
/** A round moulding of radius r along an opening, `off` outside its edge. legs: down to the sill. */
export function moulding(k,P,h,r,{off=0,d=0,n=12,sides=5,legs=false}={}){
  const pts=(h.r?circle(h,n*2,off):bow(h,n,off)).map(([u,y])=>P(u,y,d));if(legs&&!h.r){pts.unshift(P(h.a-off,h.sill,d));pts.push(P(h.b+off,h.sill,d))}
  k.pipe(pts,()=>r,sides,{caps:false})
}
/** A ledge along a wall: profile [[out,up],...] from below, drawn from u0 to u1 at height y. */
export function ledge(k,P,u0,u1,y,profile,{cut=1.2,ends=false}={}){
  const n=max(1,ceil((u1-u0)/cut));let run=0
  for(let i=0;i<profile.length-1;i++){const [o,a]=profile[i],[p,b]=profile[i+1],l=hypot(p-o,b-a),from=run;run+=l;k.sheet(n,1,(s,t)=>P(mix(u0,u1,s),y+mix(a,b,t),-mix(o,p,t)),{uv:(s,t)=>[mix(u0,u1,s),from+t*l]})}
  if(ends)for(const [u,s] of [[u0,1],[u1,-1]])for(let i=0;i<profile.length-1;i++){const [o,a]=profile[i],[p,b]=profile[i+1],q=[P(u,y+a,0),P(u,y+b,0),P(u,y+b,-p),P(u,y+a,-o)];s>0?k.quad(q[0],q[3],q[2],q[1]):k.quad(q[0],q[1],q[2],q[3])}
}
/** A flat piece before or in a wall: a picture, a field of marble, gold. */
export const field=(k,P,a,b,y0,y1,d=-.02,{uv,cut=1.3}={})=>k.sheet(max(1,ceil((b-a)/cut)),max(1,ceil((y1-y0)/cut)),(s,t)=>P(mix(a,b,s),mix(y0,y1,t),d),{uv:uv||((s,t)=>[mix(a,b,s),mix(y0,y1,t)])})
/** A raised rim around such a field. */
export function rim(k,P,a,b,y0,y1,w=.08,out=.04){
  const bar=(u0,u1,v0,v1)=>{field(k,P,u0,u1,v0,v1,-out);k.sheet(1,1,(s,t)=>P(mix(u0,u1,s),v1,-out*(1-t)));k.sheet(1,1,(s,t)=>P(mix(u0,u1,s),v0,-out*t));k.sheet(1,1,(s,t)=>P(u0,mix(v0,v1,t),-out*s));k.sheet(1,1,(s,t)=>P(u1,mix(v0,v1,t),-out*(1-s)))}
  bar(a,b,y0,y0+w);bar(a,b,y1-w,y1);bar(a,a+w,y0+w,y1-w);bar(b-w,b,y0+w,y1-w)
}

/** The height of such an arch, 1 in the middle and 0 at the ends -1 and 1. */
export const profile=q=>{const r=2*q,e=r-1,h=sqrt(r*r-e*e);return t=>sqrt(max(0,r*r-(min(1,abs(t))+e)**2))/h}
/**
 * A vault over a field with the corners [[x,z],...]: each side is an arch, and ribs run from the corners to the middle. walls: which sides get no cell (an opening
 * to the next part needs none of them left out). q as in rise(). rib: its radius, 0 for none. draw: what the ribs are made of, [surface, ink].
 */
export function vault(k,corners,spring,crown,{q=.5,rib=.14,ribs=['limestone','#d8c49a'],arch,middle,n=10,m=5,boss=.3,lift=0,sides}={}){
  const f=profile(q),h=crown-spring,c=middle||corners.reduce((s,p)=>[s[0]+p[0]/corners.length,s[1]+p[1]/corners.length],[0,0]),y=(s,t)=>spring+h*f(s*t)+lift*(1-t*t)
  corners.forEach((a,i)=>{
    if(sides&&!sides.includes(i))return
    let b=corners[(i+1)%corners.length],l=a;const o=[(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1]];if((b[0]-a[0])*o[1]-(b[1]-a[1])*o[0]<0)[l,b]=[b,a]
    k.sheet(n,m,(u,v)=>{const s=u*2-1;return [c[0]+v*(mix(l[0],b[0],u)-c[0]),y(s,v),c[1]+v*(mix(l[1],b[1],u)-c[1])]})
  })
  if(rib)k.use(ribs[0],ribs[1],()=>{
    for(const p of corners)k.pipe(Array.from({length:n+1},(_,i)=>{const t=i/n;return [mix(c[0],p[0],t),spring+h*f(t)+lift*(1-t*t)-rib*.55,mix(c[1],p[1],t)]}),()=>rib,6,{caps:false})
    if(arch)for(const i of arch===true?corners.keys():arch){const a=corners[i],b=corners[(i+1)%corners.length];k.pipe(Array.from({length:n+1},(_,j)=>{const t=j/n*2-1;return [mix(a[0],b[0],j/n),spring+h*f(t)-rib*.6,mix(a[1],b[1],j/n)]}),()=>rib*1.5,6,{caps:false})}
    if(boss)k.lathe(c[0],c[1],[[0,crown+lift-rib*2.6],[boss*.7,crown+lift-rib*2.4],[boss,crown+lift-rib*1.4],[boss*.8,crown+lift]],12)
  })
}
/** A round vault like half a barrel, over x0..x1 along z0..z1, seen from below. turned: it runs along x. */
export function barrel(k,x0,x1,z0,z1,spring,crown=spring+(x1-x0)/2,{n=16,cut=1.5,turned=false,uv}={}){
  const h=crown-spring,w=turned?z1-z0:x1-x0,l=turned?x1-x0:z1-z0,m=max(1,ceil(l/cut))
  if(turned)k.sheet(m,n,(u,v)=>[mix(x0,x1,u),spring+h*sin(v*PI),mix(z0,z1,.5-cos(v*PI)/2)],{uv:uv||((u,v)=>[u*l,v*w*1.5])})
  else k.sheet(n,m,(u,v)=>[mix(x0,x1,.5-cos(u*PI)/2),spring+h*sin(u*PI),mix(z0,z1,v)],{uv:uv||((u,v)=>[u*w*1.5,v*l])})
}
/** Part of a dome or half dome seen from inside: r(t) and y(t) for t from 0 (below) to 1, between two angles in degrees, 0 towards -z and growing to the right. */
export function shell(k,cx,cz,r,y,{from=0,to=360,n=32,m=10,uv,tint,t0=0,t1=1}={}){
  k.sheet(n,m,(u,v)=>{const a=mix(from,to,u)*PI/180,t=mix(t0,t1,v),q=r(t,a);return [cx+q*sin(a),y(t,a),cz-q*cos(a)]},{uv,tint})
}

/** A picture of signs.js that shines by itself, for windows. Give the number to panes(). */
export const shining=(k,kind,w,h,more={})=>k.signs.push({text:'',w,h,kind,border:false,glow:true,...more})-1
/** The glass of an opening: picture number i, behind the wall at depth d. ink above 1 is brighter than white paper. */
export function pane(k,P,h,i,d,ink=[1.5,1.5,1.5],part=[0,0,1,1]){
  const [a,b,y0,y1]=h.r?[h.c-h.r,h.c+h.r,h.y-h.r,h.y+h.r]:[h.a,h.b,h.sill,h.spring+(h.q===0?0:rise(h.b-h.a,h.q??.5))],e=.03
  k.ghost(()=>k.use('sign:'+i,ink,()=>k.sheet(max(1,ceil((b-a)/2)),1,(s,t)=>P(mix(a-e,b+e,s),mix(y0-e,y1+e,t),d),{uv:(s,t)=>[mix(part[0],part[2],s),mix(part[1],part[3],t)]})))
}
/**
 * A beam of light that one can see in the dust: from an opening w wide and h high with its middle at `at`, along `way` down to the floor at height y.
 * Soft sheets lie across it. patch: also a bright place on the floor; spots(u,v) gives its colours.
 */
export function beam(k,at,side,w,h,way,y,ink,{sheets=3,patch=1,spots,strength=1}={}){
  const l=hypot(...way),d=way.map(v=>v/l),s=side,up=[0,1,0],P=(a,b,t)=>at.map((v,i)=>v+s[i]*a*w/2+up[i]*b*h/2+d[i]*t),long=b=>(at[1]+b*h/2-y)/-d[1],fade=u=>sin(u*PI)
  k.ghost(()=>k.use('ray',()=>{
    for(let i=0;i<sheets;i++){const q=sheets>1?i/(sheets-1)*1.3-.65:0
      k.sheet(4,8,(u,v)=>P(u*2-1,q,v*long(q)),{tint:(u,v)=>ink.map(c=>c*strength*fade(u)*(1-v*.72)*(1-abs(q)*.5)*min(1,v*9))})
      k.sheet(4,8,(u,v)=>P(q,u*2-1,v*long(u*2-1)),{tint:(u,v)=>ink.map(c=>c*strength*fade(u)*(1-v*.72)*(1-abs(q)*.5)*min(1,v*9))})}
    if(patch)k.sheet(spots?10:5,spots?18:7,(u,v)=>{const p=P(u*2-1,1-v*2,long(1-v*2));p[1]=y+.02;return p},{tint:(u,v)=>{const e=min(1,fade(u)*2.2)*min(1,fade(v)*2.6),c=spots?spots(u,v):ink;return c.map(x=>x*e*patch)}})
  }))
}
/** Light of a window, or of several together, as a large lamp that hardly mirrors itself. */
export const daylight=(k,x,y,z,power,{size=5,reach=48}={})=>k.lamp(x,y,z,power,{size,reach})
