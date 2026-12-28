import {heights,plan,surface} from './towns/traben.js'
import {facesOf,face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {arc,area,at,DARK,EARTH,FACADE,frame,grow,IRON,LEAVES,middle,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WATER,WOOD,within} from './kit.js'

// What Grevenburg and Mont Royal share: the bend of the Moselle at Traben-Trarbach with measured heights, and the French fortress
// on it, so that each of the two sees the other three kilometres away. Heights and works come from scripts/castle_traben.py.
const LEVEL={grevenburg:236,montroyal:286},WATERS=101.2
const numbers=text=>{const raw=atob(text),out=[];for(let i=0;i<raw.length;){let z=0,s=0,b;do{b=raw.charCodeAt(i++);z|=(b&127)<<s;s+=7}while(b>127);out.push(z&1?-(z+1)/2:z/2)}return out}
const grids={}
/** Heights above the sea on a grid of the data, held at its rim. */
const grid=name=>grids[name]||=(()=>{
  const [x0,z0,step,wide,text]=heights[name],all=numbers(text),n=all.length/wide
  for(let j=0;j<n;j++)for(let i=0;i<wide;i++)all[j*wide+i]+=i?all[j*wide+i-1]:j?all[(j-1)*wide]:0
  return {x0,z0,x1:x0+(wide-1)*step,z1:z0+(n-1)*step,at(x,z){
    const u=Math.max(0,Math.min(wide-1.001,(x-x0)/step)),v=Math.max(0,Math.min(n-1.001,(z-z0)/step)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>all[q*wide+p]
    return ((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)/10
  }}
})()
/** 1 well inside a grid, 0 at its rim and beyond. */
const share=(g,x,z,soft)=>Math.max(0,Math.min(1,Math.min(x-g.x0,g.x1-x,z-g.z0,g.z1-z)/soft))
/** The land around a castle without the trees and roofs of the satellite survey; near: metres that it keeps from its own survey. */
export const valleyOf=(id,near=0)=>(x,z,natural)=>{
  const [dx,dz]=id==='montroyal'?plan.offset:[0,0],g=grid('wide'),d=Math.max(Math.abs(x),Math.abs(z)),k=share(g,x+dx,z+dz,260)*Math.max(0,Math.min(1,near?(d-near*.8)/(near*.2):1))
  return k?natural*(1-k)+(g.at(x+dx,z+dz)-LEVEL[id])*k:natural
}
/** The whole bend of the river. */
export const moselle=(k,id,lid,ink='#546a62')=>{const [dx,dz]=id==='montroyal'?plan.offset:[0,0];k.using({ink,kind:WATER,loose:true},()=>{for(const [y,rings] of plan.rivers)lid(rings.map(r=>r.map(([x,z])=>[x-dx,z-dz])),y-LEVEL[id])})}
export const waterOf=id=>WATERS-LEVEL[id]

/* ---- Mont Royal ---- */
const OUT=plan.out,FULL=4.6,DEEP=-6.8
const toEdge=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,(ax+ex*t-x)**2+(az+ez*t-z)**2)}return Math.sqrt(d)}
/** The plateau as it was before the fortress, above the level of Mont Royal. */
export const plateau=(x,z)=>grid('old').at(x,z)-LEVEL.montroyal
/** The ground at Mont Royal in 1697 (or that of today with its ditches and heaps of rubble); the works themselves are bodies on it. */
export function fortLand(x,z,natural,old){
  const g=grid('fort'),k=share(g,x,z,60),today=k?natural*(1-k)+(g.at(x,z)-LEVEL.montroyal)*k:natural
  if(!old||x<-420||x>370||z<-700||z>580)return today
  const S=plateau(x,z),d=toEdge(OUT,x,z)
  if(within(OUT,x,z))return within(plan.works.town,x,z)&&toEdge(plan.works.town,x,z)>13?S:d>6?S-9:S-.1
  const w=Math.max(0,Math.min(1,(today-S+11)/5)),slope=S+2+(today-S-2)*Math.min(1,d/38)
  return Math.max(today,S+2-d*1.1,w*slope+(1-w)*today)
}
const story=(name,text)=>({item:{name,text}})
const STONE='#8f8472',TRIM='#b8a78c',GRASS='#66763f',WALK='#9c8c6b',COURT='#a39b86',SLATES=['#4a4e57','#555963','#43474f'],WALLS=['#ddd3bf','#cfc0a2','#e4ddcc','#c9b595','#d6c8ae']
const GROUND=[[GRASS,LEAVES],['#8b7c60',RUBBLE],[WALK,EARTH],[COURT,PAVING]]
let tops
const surfaces=()=>tops||=(()=>{const all=numbers(surface),out=[];let i=0;while(i<all.length)out.push(Array.from({length:all[i++]},()=>{const kind=all[i++];return [kind,Array.from({length:all[i++]},()=>{const p=[0,0,0];return Array.from({length:all[i++]},()=>{for(let j=0;j<3;j++)p[j]+=all[i++];return p.map(v=>v/10)})})]}));return out})()

/**
 * Mont Royal in 1697, after the French plan. ground: the land it stands in; shift: where it lies in the model of another castle [x, z, y];
 * far: from afar, without windows, people and small parts.
 */
export function fortress(k,ground,p,{shift:[dx,dz,dy]=[0,0,0],far=false}={}){
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES[0],metal:'#3e4247'}),{block,arch,loose}=m,R=roofer(k,m,{ink:SLATES[0],edge:'#a89a80'}),u=(o,draw)=>k.using(o,draw)
  const T=r=>r.map(([x,z,...more])=>[x+dx,z+dz,...more]),S=(x,z)=>plateau(x-dx,z-dz)+dy,chance=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},P=([x,z],h)=>[x,S(x,z)+h,z]
  const names=Object.keys(plan.works),works=names.map(n=>T(plan.works[n])),lower=n=>n==='town'||n==='north'||n==='south'?0:1.6
  const lid=(rings,h)=>k.lid(rings[0],h,rings.slice(1))
  /* Walls, ramparts and ditches */
  const said={town:['Main wall','Hauptwall'],north:['Northern hornwork','Nördliches Hornwerk'],south:['Southern hornwork','Südliches Hornwerk'],moonNorth:['Northern ravelin','Nördlicher Ravelin'],east:['Eastern lunette','Östliche Lünette'],moonWest:['South-western ravelin','Südwestlicher Ravelin'],moonEast:['South-eastern ravelin','Südöstlicher Ravelin'],moonSouth:['Ravelin of the hornwork','Ravelin des Hornwerks']}
  const what={town:['An irregular pentagon with bastions whose ears cover the guns in the flanks. A wall of slate holds the earth of the rampart, which swallowed cannon balls.','Ein unregelmäßiges Fünfeck mit Bastionen, deren Ohren die Geschütze in den Flanken decken. Eine Mauer aus Schiefer hält die Erde des Walls, die Kanonenkugeln schluckte.'],
    north:['Two half bastions close the narrow neck of the plateau towards the north. Behind them lay a second place for troops and stores.','Zwei halbe Bastionen sperren den schmalen Hals der Hochfläche nach Norden. Dahinter lag ein zweiter Platz für Truppen und Vorräte.'],
    south:['The hornwork stands before the longest front, where the plateau is wide and an attack was most likely.','Das Hornwerk steht vor der längsten Front, wo die Hochfläche breit ist und ein Angriff am ehesten drohte.']},moon=['A work of its own in the ditch. It covers the bridge and the wall behind it, and lies lower, so that the main wall can fire over it.','Ein eigenes Werk im Graben. Es deckt die Brücke und die Mauer dahinter und liegt tiefer, damit der Hauptwall darüber hinweg schießen kann.']
  names.forEach((n,w)=>{
    const ring=works[w],N=ring.length,base=grow(ring,.9),gorge=plan.gorge[n],top=FULL-lower(n),onGorge=q=>gorge.some(i=>{const a=ring[i],b=ring[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/l<.2&&(q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1])>-.3*l&&(q[0]-b[0])*(a[0]-b[0])+(q[1]-b[1])*(a[1]-b[1])>-.3*l})
    u(story(said[n],what[n]||moon),()=>{
      u({ink:STONE,kind:RUBBLE},()=>ring.forEach((a,i)=>{
        if(gorge.includes(i))return
        const j=(i+1)%N,b=ring[j];k.quad([base[j][0],P(b,DEEP-.6)[1],base[j][1]],[base[i][0],P(a,DEEP-.6)[1],base[i][1]],P(a,top),P(b,top))
      }))
      loose(TRIM,PLAIN,()=>ring.forEach((a,i)=>{
        const j=(i+1)%N,b=ring[j],h=ring[(i+N-1)%N];if(!gorge.includes(i))k.beam(P(a,top-.35),P(b,top-.35),.5,.34)
        // Squared stone at the sharp corners.
        const c=(a[0]-h[0])*(b[1]-a[1])-(a[1]-h[1])*(b[0]-a[0]),L=Math.hypot(a[0]-h[0],a[1]-h[1])*Math.hypot(b[0]-a[0],b[1]-a[1])
        if(!far&&c/L>.3&&!gorge.includes(i)&&!gorge.includes((i+N-1)%N))for(const [q,s] of [[b,1],[h,-1]]){const f=s>0?face(q,a):face(a,q),l=Math.min(1.3,f.long*.3);for(let y=DEEP+.4,e=0;y<top-1;y+=.62,e++){const w=e%2?l:l*.62,t=1-(y-DEEP+.6)/(top-DEEP+.6);s>0?block(f,f.long-w,f.long+.02,S(...a)+y,S(...a)+y+.58,.06+.9*t,-.2):block(f,-.02,w,S(...a)+y,S(...a)+y+.58,.06+.9*t,-.2)}}
      }))
      for(const [kind,rings] of surfaces()[w]){
        if(kind===3&&n==='town')continue
        const r=rings.map(T),known=new Map(r.flat().map(q=>[q[0]+','+q[1],q[2]])),h=(x,z)=>S(x,z)+known.get(x+','+z);u({ink:GROUND[kind][0],kind:GROUND[kind][1]},()=>lid(r.map(q=>q.map(c=>[c[0],c[1]])),h))
        u({ink:STONE,kind:RUBBLE},()=>{for(const q of r)q.forEach((a,i)=>{const b=q[(i+1)%q.length];if(!onGorge(a)||!onGorge(b)||Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return;const f=[P(a,DEEP-.6),P(b,DEEP-.6),P(b,b[2]),P(a,a[2])];k.quad(...f);k.quad(...[...f].reverse())})})
      }
      // Watch turrets on the outer corners.
      if(!far)ring.forEach((a,i)=>{
        if(gorge.includes(i)||gorge.includes((i+N-1)%N))return
        const h=ring[(i+N-1)%N],b=ring[(i+1)%N],l1=Math.hypot(a[0]-h[0],a[1]-h[1]),l2=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.min(l1,l2)<24)return
        const e=[(a[0]-h[0])/l1,(a[1]-h[1])/l1],g=[(b[0]-a[0])/l2,(b[1]-a[1])/l2];if(e[0]*g[1]-e[1]*g[0]<.6&&e[0]*g[0]+e[1]*g[1]>-.4)return
        if(e[0]*g[1]-e[1]*g[0]<.1)return
        const x=a[0]+(e[0]-g[0])*.25,z=a[1]+(e[1]-g[1])*.25,y=S(x,z)+top;u({ink:TRIM,kind:PLAIN},()=>{k.cone(x,z,.25,1.05,y-1.9,y-.4,12);k.cone(x,z,1.05,1,y-.4,y+2,12);k.cone(x,z,1.2,1.2,y+1.95,y+2.12,12);k.cone(x,z,1.15,.1,y+2.1,y+3.4,12)});loose('#2c2723',DARK,()=>{for(let s=0;s<6;s++){const t=s/6*6.28;k.beam([x+Math.sin(t)*1.02,y+.7,z+Math.cos(t)*1.02],[x+Math.sin(t)*1.02,y+1.4,z+Math.cos(t)*1.02],.16)}})
      })
    })
  })
  u(story(['Dry ditch','Trockener Graben'],['The ditches were cut into the slate of the hill, which gave the stone for the walls. Parts of them can still be seen in the wood.','Die Gräben wurden in den Schiefer des Berges gebrochen, der zugleich die Steine für die Mauern lieferte. Teile davon sind im Wald noch zu sehen.']),()=>{
    u({ink:'#7d7f52',kind:PLASTER},()=>{for(const a of plan.moat)lid(a.map(T),(x,z)=>S(x,z)+DEEP)})
    u({ink:'#857a69',kind:RUBBLE},()=>{for(const l of plan.scarp.map(T))for(let i=1;i<l.length;i++){const q=[P(l[i-1],DEEP-.5),P(l[i],DEEP-.5),P(l[i],.15),P(l[i-1],.15)];k.quad(...q);k.quad(...[...q].reverse())}})
    loose(TRIM,PLAIN,()=>{for(const l of plan.scarp.map(T))for(let i=1;i<l.length;i++)if(Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])>1)k.beam(P(l[i-1],.1),P(l[i],.1),.6,.24)})
    for(const l of plan.tenailles.map(T))for(let i=1;i<l.length;i++){const f=face(l[i-1],l[i]),r=rect(f.frame(f.long/2),f.long+3,6),c=S(...f.at(f.long/2));u({ink:STONE,kind:RUBBLE},()=>k.solid(r,c+DEEP-.5,c-2.2,{out:.5}));u({ink:GRASS,kind:LEAVES},()=>{k.solid(rect(f.frame(f.long/2),f.long+2.4,4.6),c-2.25,c-1.3)})}
  })
  u(story(['Covered way','Gedeckter Weg'],['A path outside the ditch, sheltered by its breastwork with palisades. From its rim the ground falls gently, so that an attacker stands without cover.','Ein Weg vor dem Graben, geschützt durch Brustwehr und Palisaden. Von seinem Rand fällt das Gelände sanft ab, so dass Angreifer ohne Deckung stehen.']),()=>{
    u({ink:'#918a63',kind:EARTH},()=>{for(const a of plan.way)lid(a.map(T),(x,z)=>S(x,z)+.15)})
    const ring=T(OUT),inner=grow(ring,-1.2),rim=grow(ring,2.5)
    u({ink:'#86795c',kind:EARTH},()=>ring.forEach((a,i)=>{const j=(i+1)%ring.length,b=ring[j];k.quad([inner[i][0],P(inner[i],.1)[1],inner[i][1]],[inner[j][0],P(inner[j],.1)[1],inner[j][1]],P(b,2.1),P(a,2.1))}))
    u({ink:GRASS,kind:LEAVES},()=>ring.forEach((a,i)=>{const j=(i+1)%ring.length,b=ring[j],q=([x,z])=>[x,Math.min(S(x,z)+1.9,ground(x,z)-.3),z];k.quad(q(rim[j]),q(rim[i]),P(a,2.1),P(b,2.1))}))
    if(!far)loose('#6e563b',WOOD,()=>ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length],f=face(a,b);for(let s=1;s<f.long-1;s+=.75){const c=f.at(s,.95),h=S(...c);k.quad([c[0]-f.d[0]*.13,h,c[1]-f.d[1]*.13],[c[0]+f.d[0]*.13,h,c[1]+f.d[1]*.13],[c[0]+f.d[0]*.02,h+2.35,c[1]+f.d[1]*.02],[c[0]-f.d[0]*.02,h+2.35,c[1]-f.d[1]*.02]);k.quad([c[0]+f.d[0]*.13,h,c[1]+f.d[1]*.13],[c[0]-f.d[0]*.13,h,c[1]-f.d[1]*.13],[c[0]-f.d[0]*.02,h+2.35,c[1]-f.d[1]*.02],[c[0]+f.d[0]*.02,h+2.35,c[1]+f.d[1]*.02])}}))
  })
  /* Houses */
  /** A house over four corners with a roof hipped by `hip` or with gables; dormers and chimneys every so many metres. */
  const house=(ring,floors,rise,{hip=0,dormers=0,chimneys=9,ink=WALLS[0],roof=SLATES[0],story:tall=3.15,over=.35,sill=0,every=2.9,trim}={})=>{
    ring=turned(ring);const l0=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]),l1=Math.hypot(ring[2][0]-ring[1][0],ring[2][1]-ring[1][1]);if(l1>l0)ring=[ring[1],ring[2],ring[3],ring[0]]
    const y=Math.min(...ring.map(q=>S(...q))),e=Math.max(...ring.map(q=>S(...q)))+sill+floors*tall+.25,fs=facesOf(ring),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],E=mid(ring[1],ring[2]),W=mid(ring[3],ring[0]),L=Math.hypot(E[0]-W[0],E[1]-W[1]),d=[(E[0]-W[0])/L,(E[1]-W[1])/L],h=Math.min(hip,L/2-.05),re=[E[0]-d[0]*h,E[1]-d[1]*h],rw=[W[0]+d[0]*h,W[1]+d[1]*h],half=Math.min(l0,l1)/2
    u({ink,kind:FACADE},()=>{for(const f of fs){const n=Math.max(1,Math.round(f.long/every)),[a,b]=[f.at(0),f.at(f.long)];k.quad([a[0],y-1.2,a[1]],[b[0],y-1.2,b[1]],[b[0],e,b[1]],[a[0],e,a[1]],[[0,-.35],[n,-.35],[n,floors],[0,floors]])}})
    if(!hip)u({ink,kind:PLASTER},()=>{for(const [a,b,c] of [[ring[1],ring[2],E],[ring[3],ring[0],W]])k.tri([a[0],e,a[1]],[b[0],e,b[1]],[c[0],e+rise,c[1]],[[0,0],[2*half,0],[half,rise]])})
    const o=grow(ring,over),low=e-over*rise/half,A=o.map(q=>[q[0],low,q[1]]),t=e+rise,X=hip?re:[E[0]+d[0]*over,E[1]+d[1]*over],Y=hip?rw:[W[0]-d[0]*over,W[1]-d[1]*over],a=[X[0],t,X[1]],b=[Y[0],t,Y[1]]
    u({ink:roof,kind:SLATE,loose:'roof'},()=>{k.quad(A[0],A[1],a,b);k.quad(A[2],A[3],b,a);if(hip){k.tri(A[1],A[2],a,[[0,0],[2*half,0],[half,rise]]);k.tri(A[3],A[0],b,[[0,0],[2*half,0],[half,rise]])}k.lid(o,low-.02,[],true)})
    if(far)return
    loose('#a99b82',PLAIN,()=>fs.forEach(f=>block(f,-.1,f.long+.1,e-.22,e+.02,.2)))
    if(trim)loose(trim,PLAIN,()=>fs.forEach(f=>{block(f,-.05,.55,y-.6,e,.06);block(f,f.long-.55,f.long+.05,y-.6,e,.06);if(floors>1)block(f,0,f.long,y+tall+.05,y+tall+.25,.08)}))
    if(chimneys)loose('#8f7663',PLASTER,()=>{const n=Math.max(1,Math.round((L-2*h)/chimneys));for(let i=0;i<n;i++){const s=h+(L-2*h)*(i+.5)/n,g=frame(W[0]+d[0]*s+d[1]*.7,W[1]+d[1]*s-d[0]*.7,Math.atan2(d[0],-d[1])*57.3);k.solid(rect(g,1.3,.75),t-1.5,t+1.1);k.solid(rect(g,1.5,.95),t+1.05,t+1.25)}})
    if(dormers)for(const f of [fs[0],fs[2]]){const n=Math.max(1,Math.round((f.long-2*h*.6)/dormers));for(let i=0;i<n;i++){const s=h*.6+(f.long-1.2*h)*(i+.5)/n,q=f.at(s,-half*.22);m.dormer(q[0],q[1],f.turn+90,e+rise*.22+.12,{w:1.15,h:1.25,deep:2.4,ink:'#d8cdb6',kind:PLASTER})}}
    return {fs,y,e}
  }
  const door=(f,s,y,{w=1.2,h=2.3,ink='#5c4632'}={})=>{loose(ink,WOOD,()=>block(f,s-w/2,s+w/2,y,y+h,.07));loose(TRIM,PLAIN,()=>{block(f,s-w/2-.2,s-w/2,y,y+h+.2,.1);block(f,s+w/2,s+w/2+.2,y,y+h+.2,.1);block(f,s-w/2-.3,s+w/2+.3,y+h,y+h+.25,.16)})}
  if(!far){
    // Paving of the streets, laid on the slope.
    const inner=T(surfaces()[0].filter(s=>s[0]===3).map(s=>s[1][0]).sort((a,b)=>b.length-a.length)[0].map(q=>[q[0],q[1]])),xs=inner.map(q=>q[0]),zs=inner.map(q=>q[1]),c=8,pave=(x,z,c)=>{const q=[[x,z+c],[x+c,z+c],[x+c,z],[x,z]],n=q.filter(v=>within(inner,...v)).length;if(n===4)k.quad(...q.map(v=>P(v,.12)));else if(c>1&&(n||c>4))for(const i of [0,c/2])for(const j of [0,c/2])pave(x+i,z+j,c/2)}
    u({ink:COURT,kind:PAVING},()=>{for(let x=Math.min(...xs);x<Math.max(...xs);x+=c)for(let z=Math.min(...zs);z<Math.max(...zs);z+=c)pave(x,z,c)})
  }
  u(story(['Houses of the town','Häuser der Stadt'],['Louis XIV wanted a town for traders and craftsmen here and offered about a hundred plots. How many houses were built is not known; they are drawn along the streets of the plan.','Ludwig XIV. wollte hier eine Stadt für Händler und Handwerker und ließ etwa hundert Bauplätze anbieten. Wie viele Häuser entstanden, ist unbekannt; gezeichnet sind sie entlang der Straßen des Plans.']),()=>plan.blocks.forEach((b,i)=>{
    const ring=turned(T(b)),yard=grow(ring,-9.6),small=Math.abs(area(ring))<900
    if(small)return house(ring,2,5.4,{hip:5,dormers:4,ink:WALLS[i%5],trim:TRIM})
    if(area(yard)<area(ring)*.25)loose('#7b8a4c',PLASTER,()=>k.lid(yard,(x,z)=>S(x,z)+.4))
    facesOf(ring).forEach((f,j)=>{
      if(f.long<14)return
      for(let s=0,n=0;s<f.long-9.4-6;n++){
        const w=6.6+chance(i*7+j,n)*3.6,to=Math.min(f.long-9.4,s+w),q=[f.at(s+.05),f.at(to-.05),f.at(to-.05,-8.6),f.at(s+.05,-8.6)]
        // About a hundred plots, the rest are gardens behind walls.
        if(chance(i*13+j,n+40)<.36){const g=house(q,chance(i,j*9+n)<.55?2:1,3.9+chance(n,i)*.8,{ink:WALLS[Math.floor(chance(j,n*3+i)*5)],roof:SLATES[Math.floor(chance(n,j+i*5)*3)],chimneys:30,dormers:chance(i+n,j)<.3?4:0});if(g)for(const h of g.fs)if(Math.abs(h.n[0]-f.n[0])+Math.abs(h.n[1]-f.n[1])<.1)door(h,h.long*(chance(n,j)<.5?.3:.7),S(...h.at(h.long/2))+.05)}
        else{const y=Math.min(S(...q[0]),S(...q[1]));u({ink:STONE,kind:RUBBLE},()=>k.solid(rect(f.frame((s+to)/2,-.25),to-s,.5),y-1,y+2.3))}
        s=to
      }
    })
    if(!far)for(let n=0;n<Math.abs(area(yard))/170;n++){const xs=yard.map(q=>q[0]),zs=yard.map(q=>q[1]),x=Math.min(...xs)+chance(n,i)*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+chance(i,n+3)*(Math.max(...zs)-Math.min(...zs));if(within(yard,x,z)&&toEdge(yard,x,z)>2)p.tree(x,z,{y:S(x,z)+.3,h:4+chance(n)*2.5,kind:'round'})}
  }))
  u(story(['Barracks','Kasernen'],['Long barracks stand along the ramparts, with a taller house for the officers at one end. The garrison had room for about 4,500 men.','Lange Kasernen stehen an den Wällen, an einem Ende jeweils ein höheres Haus für die Offiziere. Die Besatzung hatte Platz für etwa 4500 Mann.']),()=>{
    for(const r of plan.long.map(T)){const g=house(r,2,5.2,{hip:4,dormers:5.8,chimneys:11,ink:'#dccfb4',trim:TRIM});if(g)for(const f of g.fs)if(f.long>25)for(let s=8;s<f.long-4;s+=11.6)door(f,s,S(...f.at(s))+.05,{w:1.4,h:2.4})}
    for(const r of plan.ends.map(T)){const g=house(r,3,5.6,{hip:8,dormers:5,chimneys:7,ink:'#e2d8c2',trim:TRIM,roof:SLATES[2]});if(g)for(const f of g.fs)if(f.long>14)door(f,f.long/2,S(...f.at(f.long/2))+.05,{w:1.7,h:2.9})}
  })
  u(story(['Powder magazine','Pulvermagazin'],['Three magazines lay in the bastions, each with thick walls, a heavy vault and a wall of its own, far from the houses.','Drei Magazine lagen in den Bastionen, jedes mit dicken Mauern, schwerem Gewölbe und eigener Mauer, weitab der Häuser.']),()=>{for(const r of plan.powder.map(T)){
    const ring=turned(r),y=S(...middle(ring));k.using({ink:STONE,kind:RUBBLE},()=>k.solid(ring,y-1,y+3.4))
    const [a,b,c,d]=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1])>Math.hypot(ring[2][0]-ring[1][0],ring[2][1]-ring[1][1])?ring:[ring[1],ring[2],ring[3],ring[0]],f=face(a,b),w=Math.hypot(c[0]-b[0],c[1]-b[1]),g=f.frame(f.long/2,-w/2)
    u({ink:SLATES[1],kind:SLATE},()=>k.roof(g,f.long,w,y+3.4,w*.5,{over:.4,gable:{ink:STONE,kind:RUBBLE}}))
    if(!far)for(const q of [f,face(c,d)])for(let i=0;i<5;i++)u({ink:STONE,kind:RUBBLE},()=>block(q,.6+i*(q.long-2.2)/4,1.6+i*(q.long-2.2)/4,y-.6,y+2.9,.55,-.1,1.3))
    const wall=grow(ring,4.6);u({ink:STONE,kind:RUBBLE},()=>k.band([...wall],0,k.lengthOf(wall),-.3,.3,y-1.5,y+2.4))
  }})
  /* The church: its plan is known, its shape is not. */
  u(story(['Church','Kirche'],['The plan shows a church with a transept and a polygonal choir by the parade ground. What it looked like is not known, so it is drawn plain, like other garrison churches of the time.','Der Plan zeigt eine Kirche mit Querschiff und vieleckigem Chor am Paradeplatz. Ihr Aussehen ist nicht überliefert, sie ist daher schlicht gezeichnet, wie andere Garnisonkirchen der Zeit.']),()=>{
    const ring=turned(T(plan.church[0])),a=T([[1.2,-212.4]])[0],b=T([[58.6,-207.4]])[0],f=face(a,b),y=S(...f.at(28));
    u({ink:'#d9ceb8',kind:PLASTER},()=>k.solid(ring,y-2,y+10));u({ink:SLATES[0],kind:SLATE,loose:'roof'},()=>{k.roof(f.frame(24),49,23,y+10,9.5,{over:.45,gable:{ink:'#d9ceb8',kind:PLASTER}});const g=f.frame(37.5);k.roof({...g,...frame(g.x,g.z,g.turn+90)},37.5,13,y+10,7,{over:.45,gable:{ink:'#d9ceb8',kind:PLASTER}});})
    const e=f.at(48.6),tip=[e[0],y+19.5,e[1]],end=ring.filter(q=>(q[0]-a[0])*f.d[0]+(q[1]-a[1])*f.d[1]>43&&toEdge([q,q],e[0],e[1])<13).sort((p,q)=>Math.atan2(p[1]-e[1],p[0]-e[0])-Math.atan2(q[1]-e[1],q[0]-e[0]));u({ink:SLATES[0],kind:SLATE,loose:'roof'},()=>{for(let i=1;i<end.length;i++)R.up([[end[i-1][0],y+9.9,end[i-1][1]],[end[i][0],y+9.9,end[i][1]],tip],[f.at(30)[0],f.at(30)[1]])})
    const t=f.at(37.5);u({ink:'#6b6f76',kind:SLATE},()=>{k.cone(...t,1.9,1.9,y+17,y+22.5,8);k.cone(...t,2.3,1.2,y+22.4,y+23.8,8);k.cone(...t,1.2,.05,y+23.7,y+29,8)});m.finial(t[0],y+28.8,t[1],2)
    if(!far){for(const q of facesOf(ring))if(q.long>6){const n=Math.max(1,Math.round((q.long-2)/5.4));m.dress(q,[[y+3.4,Array.from({length:n},(_,i)=>(i+.5)*q.long/n),{n:1,w:1.5,h:4.6,kind:'round',over:false,sill:true,deep:0,frame:[TRIM,.24],bars:[2,5,'#cfc7b4']}]])}
      const w=facesOf(ring).filter(q=>q.long>15).sort((p,q)=>(p.n[0]*f.d[0]+p.n[1]*f.d[1])-(q.n[0]*f.d[0]+q.n[1]*f.d[1]))[0];door(w,w.long/2,y,{w:2.4,h:4.1});loose(TRIM,PLAIN,()=>{for(const s of [.3,.5,.5,.7])block(w,w.long*s-.3,w.long*s+.3,s===.5?y+4.2:y-.5,s===.5?y+4.6:y+9.6,.18);block(w,0,w.long,y+9.6,y+10,.3)})}
  })
  /* Gates and bridges */
  const bridge=([a,b])=>{const f=face(a,b),y=t=>S(...f.at(t))+.12,n=Math.max(1,Math.round(f.long/6));u({ink:STONE,kind:RUBBLE},()=>{for(let i=1;i<n;i++){const s=f.long*i/n,c=y(s);k.solid(rect(f.frame(s),1.1,4.2),c+DEEP-.4,c-.5)}});loose('#7b6144',WOOD,()=>{const [p0,p1]=[f.at(0),f.at(f.long)];k.beam([p0[0],y(0)-.25,p0[1]],[p1[0],y(f.long)-.25,p1[1]],4.6,.45);if(!far)for(const o of [-2.1,2.1]){for(const h of [.55,1.05]){const [u0,u1]=[f.at(0,o),f.at(f.long,o)];k.beam([u0[0],y(0)+h,u0[1]],[u1[0],y(f.long)+h,u1[1]],.12)}for(let s=.2;s<f.long;s+=2.2){const c=f.at(s,o);k.solid(rect(frame(...c),.14,.14),y(s)-.2,y(s)+1.15)}}})}
  u(story(['Bridge','Brücke'],['Wooden bridges on stone piers cross the ditch. In a siege they were taken down or shot to pieces from the wall behind them.','Holzbrücken auf Steinpfeilern überqueren den Graben. Bei einer Belagerung baute man sie ab oder zerschoss sie vom Wall dahinter.']),()=>plan.bridges.map(T).forEach(bridge))
  const gate=(name,text,[from,to],work,pair,wide=5.6)=>u(story(name,text),()=>{
    let best,near=1e9;const n=work.length;work.forEach((a,i)=>{const b=work[(i+1)%n],d=toEdge([a,b],...to);if(d<near){near=d;best=face(b,a)}})
    const f=best,s=(to[0]-f.at(0)[0])*f.d[0]+(to[1]-f.at(0)[1])*f.d[1],y=S(...f.at(s)),r=2
    u({ink:'#a59579',kind:PLASTER},()=>block(f,s-wide,s+wide,y+DEEP-.4,y+6.3,.95,-1.6))
    loose('#241f1b',DARK,()=>k.polygon([[-r,0],[r,0],...Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [Math.cos(a)*r,2.6+Math.sin(a)*r]})].map(([a,b])=>{const [x,z]=f.at(s+a,1.0);return [x,y+b+.1,z]})))
    loose(TRIM,PLAIN,()=>{arch(f,s,y+.1,y+2.7,r,.42,1.16,12);for(const o of [-1,1]){block(f,s+o*3.9-.55,s+o*3.9+.55,y-.4,y+5.3,1.3);block(f,s+o*3.9-.75,s+o*3.9+.75,y-.5,y+.3,1.42)}block(f,s-wide,s+wide,y+5.3,y+5.9,1.5);block(f,s-wide-.1,s+wide+.1,y+6.25,y+6.6,1.7,-1.7)
      const q=(a,b,o)=>{const [x,z]=f.at(s+a,o);return [x,y+b,z]};for(const o of [1.5])k.tri(q(-wide,6.6,o),q(wide,6.6,o),q(0,9,o),[[0,0],[9,0],[4.5,2.4]]);k.quad(q(-wide,6.6,1.5),q(0,9,1.5),q(0,9,-1.5),q(-wide,6.6,-1.5));k.quad(q(0,9,1.5),q(wide,6.6,1.5),q(wide,6.6,-1.5),q(0,9,-1.5));k.tri(q(wide,6.6,-1.5),q(-wide,6.6,-1.5),q(0,9,-1.5),[[0,0],[9,0],[4.5,2.4]])})
    // The arms of the king: a shield between palms under a crown.
    if(!far)loose('#cdbd98',PLAIN,()=>{const b=(u0,u1,v0,v1)=>block(f,s+u0,s+u1,y+v0,y+v1,1.7);b(-.55,.55,6.9,7.9);b(-.7,.7,7.95,8.15);b(-1.5,-.7,6.8,7.1);b(.7,1.5,6.8,7.1);b(-1.3,-.7,7.1,7.4);b(.7,1.3,7.1,7.4)})
    // The way in passes under the rampart and comes out between two guardhouses.
    const c=f.at(s,-21.2),g=face(f.at(s+4,-20.6),f.at(s-4,-20.6)),h=S(...c);u({ink:STONE,kind:RUBBLE},()=>block(g,0,8,h-1,h+4.9,.3,-5));loose('#241f1b',DARK,()=>k.polygon([[-r,0],[r,0],...Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [Math.cos(a)*r,2.4+Math.sin(a)*r]})].map(([a,b])=>{const [x,z]=g.at(4+a,.34);return [x,h+b+.15,z]})));loose(TRIM,PLAIN,()=>{arch(g,4,h+.1,h+2.5,r,.35,.45,10);block(g,-.2,8.2,h+4.9,h+5.2,.5,-.4)})
    for(const q of pair)house(q,2,3.6,{hip:3,chimneys:6,ink:'#dccfb4',trim:TRIM})
  })
  const B=plan.bridges.map(T),G=plan.gates.map(T)
  gate(['North gate','Nordtor'],['The gate of the northern hornwork faces the road to the lower Moselle. Its front is drawn after other gates of Vauban, as no picture of it is known.','Das Tor des nördlichen Hornwerks öffnet sich zur Straße an die untere Mosel. Seine Front ist nach anderen Toren Vaubans gezeichnet, da kein Bild davon bekannt ist.'],B[0],works[1],[G[0],G[1]])
  gate(['Inner gate','Inneres Tor'],['Who had passed the hornwork stood before a second ditch and the gate of the town itself.','Wer das Hornwerk passiert hatte, stand vor einem zweiten Graben und dem Tor der eigentlichen Stadt.'],B[1],works[0],[G[2],G[3]])
  gate(['South gate','Südtor'],['The main gate towards the camp and Traben. A ravelin lies before it, so that the road makes a bend and no shot can follow it.','Das Haupttor zum Lager und nach Traben. Davor liegt ein Ravelin, so dass die Straße einen Knick macht und kein Schuss ihr folgen kann.'],B[2],works[0],[G[4],G[5]])
  // Plain doors in the wall at the two bridges without a gate house.
  for(const [i,w] of [[4,0],[5,2]]){const to=B[i][1],ring=works[w];let best,near=1e9;ring.forEach((a,j)=>{const b=ring[(j+1)%ring.length],d=toEdge([a,b],...to);if(d<near){near=d;best=face(b,a)}});const f=best,s=(to[0]-f.at(0)[0])*f.d[0]+(to[1]-f.at(0)[1])*f.d[1],y=S(...f.at(s));u({ink:TRIM,kind:PLASTER},()=>block(f,s-2.4,s+2.4,y+DEEP-.4,y+4,.7,-1));loose('#241f1b',DARK,()=>k.polygon([[-1.2,0],[1.2,0],...Array.from({length:9},(_,j)=>{const a=j/8*Math.PI;return [Math.cos(a)*1.2,1.9+Math.sin(a)*1.2]})].map(([a,b])=>{const [x,z]=f.at(s+a,.74);return [x,y+b+.1,z]})))}
  /* Outside: redoubts, the camp, walls to the river */
  const Y=(x,z)=>ground(x,z),bank=(line,h,w,ink=GRASS)=>{const pts=[];for(let i=1;i<line.length;i++){const f=face(line[i-1],line[i]),n=Math.max(1,Math.round(f.long/14));for(let j=0;j<n;j++)pts.push(f.at(f.long*j/n))}pts.push(line.at(-1));u({ink,kind:LEAVES},()=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]);if(f.long<.1)continue;const v=(a,o,b)=>{const c=f.at(a?f.long:0,o),q=pts[i-1+a];return [c[0],Y(...q)+b,c[1]]};k.quad(v(0,w,-1),v(1,w,-1),v(1,.9,h),v(0,.9,h));k.quad(v(0,.9,h),v(1,.9,h),v(1,-.9,h),v(0,-.9,h));k.quad(v(0,-.9,h),v(1,-.9,h),v(1,-w,-1),v(0,-w,-1))}})}
  u(story(['Camp','Lager'],['South of the fortress an earthen wall enclosed a camp for 12,000 men and 3,000 horses, so that a whole army could winter under the guns of the fortress. The plan shows only its outline.','Südlich der Festung umschloss ein Erdwall ein Lager für 12.000 Mann und 3000 Pferde, damit ein ganzes Heer im Schutz der Festung überwintern konnte. Der Plan zeigt nur seinen Umriss.']),()=>{for(const l of plan.camp.map(T))bank(l,2.4,3.4)})
  bank(T(plan.path),1.8,2.6)
  u(story(['Redoubt','Redoute'],['Two small five-sided works watched the eastern slope down to the river.','Zwei kleine fünfeckige Werke bewachten den Osthang zum Fluss.']),()=>{for(const r of plan.redoubts.map(T)){const ring=turned(r),y=Math.min(...ring.map(q=>Y(...q)));u({ink:STONE,kind:RUBBLE},()=>k.solid(ring,y-3,y+5,{out:.8}));u({ink:GRASS,kind:LEAVES},()=>{k.solid(grow(ring,-.5),y+4.9,y+6.2,{holes:[grow(ring,-4.4)]})});u({ink:WALK,kind:EARTH},()=>k.lid(grow(ring,-4.3),y+5.05))}})
  u(story(['Wall to the river','Mauer zum Fluss'],['On both sides a wall ran down the steep slope to the Moselle and closed the bend of the river.','Auf beiden Seiten lief eine Mauer den steilen Hang zur Mosel hinab und riegelte die Flussschleife ab.']),()=>{for(const l of plan.walls.map(T)){const path=[];l.forEach((q,i)=>{if(!i)return path.push([...q,Y(...q)+3]);const f=face(l[i-1],q),n=Math.max(1,Math.round(f.long/9));for(let j=1;j<=n;j++){const c=f.at(f.long*j/n);path.push([...c,Y(...c)+3])}});R.rampart(path,Y,{thick:1.1,ink:STONE})}})
  u(story(['River redoubt','Moselredoute'],['Small vaulted works with a pointed roof stood along the bank, thirteen around the whole bend. A few men and guns in each kept boats away.','Kleine gewölbte Werke mit spitzem Dach standen am Ufer, dreizehn rund um die ganze Schleife. Wenige Männer und Geschütze hielten in jedem Boote fern.']),()=>{for(const r of plan.posts.map(T)){const ring=turned(r),y=Y(...middle(ring));u({ink:STONE,kind:RUBBLE},()=>k.solid(ring,y-2,y+5.5));R.peak(grow(ring,.5),middle(ring),[[0,y+5.4],[1,y+11]]);if(!far)for(const f of facesOf(ring))loose('#241f1b',DARK,()=>{for(const s of [.28,.72])block(f,f.long*s-.5,f.long*s+.5,y+2.4,y+3.3,.04)})}})
  if(far)return
  /* Guns on the bastions, guards and a flag */
  const gun=(x,z,turn)=>{const y=S(x,z)+FULL+.03,g=frame(x,z,turn),q=(a,b,h)=>{const c=at(g,a,b);return [c[0],y+h,c[1]]};loose('#6b4d31',WOOD,()=>{for(const o of [-.4,.4]){k.beam(q(-1.7,o*.8,.35),q(.7,o,.85),.14,.4);for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;k.beam(q(.35+Math.cos(a)*.62,o*1.9,.65+Math.sin(a)*.62),q(.35+Math.cos(b)*.62,o*1.9,.65+Math.sin(b)*.62),.1,.13)}}k.beam(q(.35,-.8,.65),q(.35,.8,.65),.12)});loose('#5d5a45',IRON,()=>{k.beam(q(-1,0,1.02),q(1,0,1.18),.34);k.beam(q(.9,0,1.17),q(2.2,0,1.27),.25)})}
  u(story(['Gun on the rampart','Geschütz auf dem Wall'],['Guns stood on the bastions to sweep the ground before the walls and the ditch in front of the next bastion.','Auf den Bastionen standen Geschütze, um das Vorfeld und den Graben vor der nächsten Bastion zu bestreichen.']),()=>names.slice(0,3).forEach((n,w)=>{const ring=works[w],N=ring.length;ring.forEach((a,i)=>{if(plan.gorge[n].includes(i))return;const f=face(ring[(i+1)%N],a);if(f.long<34)return;for(let s=14;s<f.long-13;s+=f.long>120?34:19){const c=f.at(s,-11.4);gun(...c,f.turn+90)}})}))
  const coats=['#6f7f9a','#8a8f98','#7a86a0'];for(const [x,z,n] of [[-30,-420,3],[-20,-330,5],[-70,-250,6],[-15,-180,8],[-60,-90,5],[-110,-5,3],[40,-40,4],[-45,-360,4]])for(let i=0;i<n;i++){const [a,b]=T([[x+chance(i,x)*12,z+chance(z,i)*9]])[0];p.person(a,b,chance(i,z)*360,{y:S(a,b)+.12,coat:coats[i%3],...i%3===0?{spear:true}:{}})}
}

/* ---- Grevenburg from afar ---- */
/** The castle above Trarbach as it is seen from Mont Royal. */
export function grevenburgFar(k){
  const [ox,oz]=plan.offset,dy=LEVEL.grevenburg-LEVEL.montroyal,at_=(x,z)=>[x-ox,z-oz],keep=frame(...at_(-1,-11.5),117.6),slate={ink:SLATES[0],kind:SLATE},stone={ink:'#b0a28b',kind:RUBBLE},pale={ink:'#dccfb6',kind:PLASTER}
  const item=text=>story(['Grevenburg','Grevenburg'],text),house=(f,l,w,y0,y1,top,hip)=>{k.using(pale,()=>k.solid(rect(f,l,w),y0+dy,y1+dy));k.using(slate,()=>k.roof(f,l,w,y1+dy,top-y1,{hip}))}
  const tower=([x,z],r,y0,y1,top,ink=stone)=>{k.using(ink,()=>k.solid(arc(x,z,r,0,360,12),y0+dy,y1+dy));k.using(slate,()=>k.cone(x,z,r+.4,.05,y1+dy,top+dy,12))}
  k.using({...item(['The castle of the counts of Sponheim above Trarbach, three kilometres away. It has a model of its own in this museum.','Die Burg der Grafen von Sponheim über Trarbach, drei Kilometer entfernt. Sie hat in diesem Museum ein eigenes Modell.']),span:[1350,1734]},()=>{
    house(keep,24,11.6,-14,16.4,26,4);house(frame(...at_(-16.7,-27.7),36.9),9.1,9.9,-16,8.4,15.4,0);house(frame(...at_(42.3,-4.8),138.4),19,13.5,-24,10.5,18,4)
    for(const [a,b] of [[-12,-5.8],[12,-5.8],[12,5.8],[-12,5.8]])tower(at(keep,a,b),3,-14,18.6,27,pale)
    tower(at_(20.6,20.9),4.4,-6,15,24);tower(at_(40.3,11.8),4.3,-14,14,23)
    k.using(stone,()=>k.solid(rect(frame(...at_(-14,6),145),41,8),-14+dy,4.2+dy))
  })
  k.using({...item(['One wall of the castle still stands above Trarbach, three kilometres away. It has a model of its own in this museum.','Eine Wand der Burg steht noch über Trarbach, drei Kilometer entfernt. Sie hat in diesem Museum ein eigenes Modell.']),span:[1735,1e4]},()=>k.using(stone,()=>k.solid(rect(frame(...at_(-20.2,-30.4),217),9.1,1.4),-15+dy,8.5+dy)))
}
