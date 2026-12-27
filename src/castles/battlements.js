import {face,facesOf} from './facade.js'
import {turned} from './roofs.js'
import {chance} from './ruin.js'
import {arc,CLOTH,DARK,EARTH,grow,PAVING,PLAIN,rect,RUBBLE} from './kit.js'

// Battlemented houses, towers and broken walls that the castles on the Rhine share.
/** The widest face of a ring that looks towards a bearing (0 north, 90 east). */
export const front=(ring,b)=>{const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)];return facesOf(turned(ring)).filter(f=>f.long>.6).sort((p,q)=>d[0]*(q.n[0]-p.n[0])+d[1]*(q.n[1]-p.n[1]))[0]}
/** stone, kind: the wall; trim: the small arches under a walk; shade: the dark behind them; lead: flat roofs; ground: heights of the land. */
export function battler(k,m,R,{stone,kind=RUBBLE,trim=stone,shade='#6f6353',lead='#7b8082',ground}){
  const {loose,block,arch}=m;let seed=7
  const roll=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  /** A row of small arches on corbels below the height y. */
  const row=(f,u0,u1,y,{every=.75,ink=trim,out=.26}={})=>{loose(shade,PLAIN,()=>block(f,u0,u1,y-.42,y+.01,.03,-.05));loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y-.62,y-e*.36,e*.5-.08,.16,out,5)})}
  /** A house under a walk on small arches: foot, arches, floor of the walk, then merlons. arches: false for a plain wall, or a test for each face. */
  const hall=(ring,y0,y,top,{out=.26,every=.78,ink=trim,wall,arches=true,merlon=1.2,gap=.75,high=.95,breast=.9,thick=.45,lid=lead,cope}={})=>{
    ring=turned(ring);const big=arches?grow(ring,out):ring
    k.using(wall?{ink:wall[0],kind:wall[1]}:{},()=>{k.solid(ring,y0,y);k.solid(big,y-.02,top);R.crest(big,top-.02,{breast,high,merlon,gap,thick,ink:cope})});if(lid)loose(lid,PLAIN,()=>k.lid(grow(ring,-.1),top+.03))
    if(arches)for(const f of facesOf(ring))if(f.long>.45&&(arches===true||arches(f)))row(f,0,f.long,y,{every:Math.min(every,f.long),ink,out})
  }
  /** A round (n 20) or many-sided tower with the same walk. */
  const tower=(x,z,r,y0,y,top,{n=20,turn=0,...own}={})=>hall(arc(x,z,r,turn,turn+360,n),y0,y,top,{out:.24,every:.62,breast:.55,high:.85,merlon:.8,gap:.55,thick:.35,...own})
  /** Broken walls along [x, z, top]; holes [part, u, sill, width, height, round]; dark: what lies behind the holes, 1 for the outer side; slits [distance, sill, height]. */
  const ruin=(path,{thick=1.1,holes=[],rough=.5,foot,ink=stone,sunk=1.4,slits,dark}={})=>k.using({ink,kind},()=>path.slice(1).forEach((b,i)=>{
    const a=path[i],f=face(a,b),L=f.long,e=thick*.35,s=u=>u-L/2,low=u=>(foot??Math.min(ground(...f.at(u,1)),ground(...f.at(u,-1)),ground(...f.at(u))))-sunk,top=u=>a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,u/L)),n=Math.max(1,Math.ceil(L/4)),edge=[]
    for(let j=0;j<=n;j++){const u=-e+(L+2*e)*j/n;edge.push([s(u),low(Math.max(0,Math.min(L,u)))])}
    const p=Math.max(1,Math.round(L/1.3));let last=0;for(let j=p;j>=0;j--){const u=-e+(L+2*e)*j/p,h=rough?(roll()-.5)*rough*(j%p?1:.3):0;if(j<p)edge.push([s(u+(L+2*e)/p*.02),top(u+1)+last]);edge.push([s(u),top(u)+h]);last=h}
    const own=holes.filter(h=>h[0]===i).map(([,u,y,w,h,round])=>[[s(u-w/2),y],[s(u+w/2),y],...round?Array.from({length:7},(_,j)=>{const t=j/6*Math.PI;return [s(u+Math.cos(t)*w/2),y+h-w*.32+Math.sin(t)*w*.32]}):[[s(u+w/2),y+h],[s(u-w/2),y+h]]])
    k.plate(f.frame(L/2,-thick/2),edge.filter((q,j)=>{const r=edge[(j+1)%edge.length];return Math.hypot(q[0]-r[0],q[1]-r[1])>.03}),own,thick)
    if(dark)loose('#2c2723',DARK,()=>{for(const [,u,y,w,h] of holes.filter(h=>h[0]===i)){const [g,v]=dark>0?[f,u]:[face(b,a).part(0,L,thick),L-u];k.polygon([[v-w/2,y],[v+w/2,y],[v+w/2,y+h],[v-w/2,y+h]].map(([q,t])=>{const [x,z]=g.at(q,-.45);return [x,t,z]}))}})
    if(slits)for(const g of [f,face(b,a).part(0,L,thick)])loose('#2c2723',DARK,()=>{const c=Math.floor(L/slits[0]);for(let j=0;j<c;j++){const u=(j+.5)*L/c;block(g,u-.11,u+.11,slits[1],slits[1]+slits[2],.03)}})
  }))
  /** A block of wall on a face with all its sides, from u0 to u1, reaching from out to deep (below 0) of the face. */
  const lump=(f,u0,u1,y0,y1,out=0,deep=-.6)=>k.solid(rect(f.frame((u0+u1)/2,(out+deep)/2),u1-u0,out-deep),y0,y1)
  /** A wall on a slope whose merlons rise in steps and carry a slanting cap: path of [x, z, top of the wall], merlon [width, gap, height]; wall: false for the merlons alone. */
  const stepped=(path,{thick=.8,merlon:[mw,gap,h]=[1.5,.7,.8],cope='#8a97a3',ink=stone,wall=true}={})=>{
    if(wall)R.rampart(path,ground,{ink,kind,thick})
    for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],f=face(a,b),L=f.long,c=Math.max(1,Math.round(L/(mw+gap))),e=L/c;for(let j=0;j<c;j++){const u=(j+.5)*e,y=a[2]+(b[2]-a[2])*u/L,u0=u-mw/2,u1=u+mw/2;k.using({ink,kind},()=>lump(f,u0,u1,y-.6,y+h,.02,-thick-.02));if(cope)loose(cope,PLAIN,()=>{lump(f,u0-.08,u1+.08,y+h,y+h+.1,.14,-thick*.5);lump(f,u0-.08,u1+.08,y+h,y+h+.22,-thick*.3,-thick-.14)})}}
  }
  /** Rock between two rings [x, z] of the same number of corners, from y0 up to y1, broken in facets of three colours. */
  const crag=(low,high,y0,y1,inks=['#6d655b','#7c7367','#5f594f'])=>{
    let own=11;const some=()=>(own=own*16807%2147483647)/2147483647-.5,c=[0,1].map(i=>low.reduce((a,p)=>a+p[i]/low.length,0)),more=r=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length];return [0,.33,.67].map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}),a=more(low),b=more(high),N=a.length,H=5
    const at=Array.from({length:H+1},(_,l)=>a.map((p,i)=>{const t=l/H,s=l%H?1:0,u=t+s*some()*.16;return [p[0]+(b[i][0]-p[0])*u+s*some()*.7,y0+(y1-y0)*(t**.8+s*some()*.13),p[1]+(b[i][1]-p[1])*u+s*some()*.7]}))
    ;inks.forEach((ink,n)=>k.using({ink,kind:EARTH},()=>{for(let l=0;l<H;l++)for(let i=0;i<N;i++)if((i*5+l*3+(i*l)%4)%3===n){const j=(i+1)%N;R.up([at[l][i],at[l][j],at[l+1][j]],c);R.up([at[l][i],at[l+1][j],at[l+1][i]],c)}}))
  }
  const flag=(x,z,y,h,ink='#f0eee8')=>{loose('#d9d9d6',PLAIN,()=>k.cone(x,z,.07,.05,y,y+h,6));loose(ink,CLOTH,()=>k.solid(turned([[x+.05,z],[x+1.3,z+.45],[x+1.28,z+.5],[x+.05,z+.05]]),y+h-1,y+h-.1))}
  /** A door or gateway painted on a face, with a frame of stone. */
  const door=(f,u,y,a,h,{ink='#3b332d',edge=trim,round=false}={})=>{const p=(q,v)=>{const [x,z]=f.at(q,.06);return [x,v,z]},s=round?1:1.5,e=round?1:.8;loose(ink,PLAIN,()=>k.polygon([p(u-a,y),p(u+a,y),...Array.from({length:9},(_,i)=>{const t=i/8*Math.PI;return p(u+Math.cos(t)*a,y+h-a*s+Math.sin(t)**e*a*s)})]));loose(edge,PLAIN,()=>{const q=i=>{const t=i/8*Math.PI;return p(u+Math.cos(t)*(a+.1),y+h-a*s+Math.sin(t)**e*(a*s+.1))};for(let i=0;i<8;i++)k.beam(q(i),q(i+1),.26,.12);for(const o of [-1,1])k.beam(p(u+o*(a+.1),y),p(u+o*(a+.1),y+h-a*s),.26,.12)})}
  /** A level piece of paved ground over a foot of wall. */
  const yard=(ring,y0,y,ink='#b4a995')=>{k.solid(ring,y0,y);loose(ink,PAVING,()=>k.lid(ring,y+.04))}
  /** Patches with torn edges, of old plaster or ivy, on a surface at(u, v) of nu by nv pieces, seen from outside with u to the right; much(u, v) from 0 to 1 is their share. */
  const patches=(at,nu,nv,much,{ink,kind,seed=0}={})=>k.using({ink,kind},()=>{
    const blob=(i,j)=>.5+.27*chance(Math.floor(i/3),Math.floor(j/3),seed)+.23*chance(i,j,seed+1),q=(i,j)=>at((i+.38*chance(i,j,seed+2)*(i%nu?1:0))/nu,(j+.38*chance(i,j,seed+3)*(j%nv?1:0))/nv)
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)if(blob(i,j)<much((i+.5)/nu,(j+.5)/nv))k.polygon([q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)])
  })
  return {row,hall,tower,ruin,lump,crag,stepped,flag,door,yard,patches}
}
