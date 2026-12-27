import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {roofer} from './roofs.js'
import {battler} from './battlements.js'
import {arc,CLOTH,frame,grow,IRON,PLAIN,PLASTER,RUBBLE,SLATE,WOOD} from './kit.js'

// Houses, round towers, gables and shutters that the castles on the upper Rhine share. Rings run as on a map against the clock.
export function builder(k,ground,{stone='#a59a86',trim='#cfc6b4',roof='#77594a',timber='#6b4a36',white='#e9e4d8',shutter=['#9c2f33','#efeae0'],bar='#4a443c',edge=roof}={}){
  const m=carpenter(k,{stone,trim,roof,beam:timber,shutter,bar}),{loose,block,pane}=m,R=roofer(k,m,{ink:roof,edge,metal:'#5a5d5c'}),B=battler(k,m,R,{stone,ground})
  const u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z]
  const low=(f,deep=1.6)=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.4))))-deep,sides=ring=>ring.map((p,i)=>F(p,ring[(i+1)%ring.length]))
  /** A wall from the ground, or from y0, up to y1; top: its upper edge from right to left instead of a level one. */
  const wall=(f,y1,ops=[],{ink=white,kind=PLASTER,y0=low(f),top=[[f.long,y1],[0,y1]]}={})=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],...top],ops))
  /** Windows in a row: places u, or [u, options]. */
  const row=(f,us,y,w=.9,h=1.5,o)=>us.flatMap(c=>Array.isArray(c)?pane(f,c[0],y,w,h,{...o,...c[1]}):pane(f,c,y,w,h,o))
  /**
   * A house over a ring with a ridge [[x, z], [x, z], height]. eaves: a height, or one for each corner. gables: {edge: 'plain' | 'steps' | metres cut off the top by a small hip};
   * own: the end of the ridge (0 or 1) each corner runs to; ops: {edge: f => openings}; bare: edges without a wall; skins: {edge: [ink, kind]}.
   */
  function house(ring,eaves,[a,b,top],{gables={},own,ops={},over=.4,ink=white,kind=PLASTER,skins={},bare=[],y0,roofInk=roof,steps=[.75,.62],cope=trim}={}){
    const n=ring.length,E=i=>typeof eaves==='number'?eaves:eaves[(i+n)%n],T=[a,b],far=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),to=own??ring.map(p=>far(p,a)<far(p,b)?0:1),fs=sides(ring),ends={}
    // Where the ridge meets each gable, along the face, and how far inside.
    for(const i of Object.keys(gables).map(Number)){const f=fs[i],t=T[to[i]],s=T[1-to[i]],d=[t[0]-s[0],t[1]-s[1]],den=d[0]*f.n[0]+d[1]*f.n[1],o=f.at(0),g=Math.abs(den)<1e-6?0:((o[0]-t[0])*f.n[0]+(o[1]-t[1])*f.n[1])/den,p=[t[0]+d[0]*g,t[1]+d[1]*g];ends[to[i]]={f,i,at:p,u:(p[0]-o[0])*f.d[0]+(p[1]-o[1])*f.d[1],cut:typeof gables[i]==='number'?gables[i]:0}}
    const outer=grow(ring,over),lie=(p,q,t)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return Math.abs((t[0]-p[0])*(q[1]-p[1])-(t[1]-p[1])*(q[0]-p[0]))/l||1}
    // Eaves hang lower where the roof stands out.
    const drop=i=>{const j=(i+1)%n;return over*(top-E(i))/Math.max(1.2,lie(ring[i],ring[j],T[to[i]]))}
    const eave=i=>{const g=gables[i]!==undefined?(i+n-1)%n:i;return P(outer[i],E(i)-Math.min(.6,drop(g)))}
    const tip=t=>{const e=ends[t];if(!e)return [P(T[t],top)];const q=e.f.at(e.u,over*.8);return [P(q,top)]}
    const cutAt=(e,s)=>{// a corner of the small hip: on the slope towards side s, `cut` metres below the ridge
      const L=e.f.long,c=s>0?e.f.long:0,y=s>0?E(e.i+1):E(e.i),t=e.cut/(top-y),q=e.f.at(e.u+(c-e.u)*t,over*.8);return P(q,top-e.cut)}
    const back=e=>{const d=[T[1-to[e.i]][0]-e.at[0],T[1-to[e.i]][1]-e.at[1]],l=Math.hypot(...d);return P([e.at[0]+d[0]/l*e.cut*.8,e.at[1]+d[1]/l*e.cut*.8],top)}
    const mid=[0,1].map(i=>ring.reduce((s,p)=>s+p[i]/n,0)),lay=w=>R.up(w,mid),slab=w=>{lay(w);k.polygon(w.map(([x,y,z])=>[x,y-.16,z]).slice().reverse())}
    u({ink:roofInk,kind:SLATE},()=>{
      for(let i=0;i<n;i++){
        const j=(i+1)%n;if(gables[i]!==undefined)continue
        const p=eave(i),q=eave(j),A=to[i],C=to[j],end=(t,s)=>{const e=ends[t];return e&&e.cut?[cutAt(e,s),back(e)]:tip(t)}
        // From the eaves up along the end of q, along the ridge, and down along the end of p.
        slab(A===C?[p,q,...tip(A)]:[p,q,...end(C,-1),...end(A,1).reverse()])
      }
      for(const e of Object.values(ends))if(e.cut)slab([cutAt(e,-1),cutAt(e,1),back(e)])
    })
    loose(roofInk,PLAIN,()=>{const c=t=>{const e=ends[t];return e?e.cut?back(e):tip(t)[0]:P(T[t],top)};k.beam(c(0).map((v,i)=>i===1?v+.03:v),c(1).map((v,i)=>i===1?v+.03:v),.26,.16)})
    fs.forEach((f,i)=>{
      if(bare.includes(i))return
      const [s,t]=skins[i]||[ink,kind],L=f.long,y=E(i),z=E(i+1),e=ends[to[i]],o={ink:s,kind:t,...y0!==undefined?{y0}:{}},list=ops[i]?ops[i](f):[]
      if(gables[i]===undefined)return wall(f,y,list,{...o,top:[[L,z],[0,y]]})
      if(gables[i]!=='steps')return wall(f,y,list,{...o,top:e.cut?[[L,z],[e.u+(L-e.u)*e.cut/(top-z),top-e.cut-.05],[e.u-e.u*e.cut/(top-y),top-e.cut-.05],[0,y]]:[[L,z],[e.u,top-.05],[0,y]]})
      // A stepped gable stands higher than the roof, with a coping on each step.
      const [high]=steps,edgeOf=(from,at,y0)=>{const c=Math.max(2,Math.round((top-y0)/high)),q=[];for(let s=0;s<c;s++){const a=from+(at-from)*s/c;q.push([a,y0+(top-y0)*(s+1)/c+.25])}return q},l=edgeOf(0,e.u,y),r=edgeOf(L,e.u,z),line=[]
      r.forEach(([a,h],s)=>{line.push([a,s?r[s-1][1]:z],[a,h])});l.slice().reverse().forEach(([a,h],s,q)=>{line.push([a,h],[a,q[s+1]?q[s+1][1]:y])})
      wall(f,y,list,{...o,top:line.filter((p,s)=>!s||Math.hypot(p[0]-line[s-1][0],p[1]-line[s-1][1])>.01)});const g=F(f.at(L,-.45),f.at(0,-.45))
      u({ink:s,kind:t},()=>front(k,g,[[0,Math.min(y,z)-.3],[L,Math.min(y,z)-.3],...line.map(([a,h])=>[L-a,h]).reverse()]))
      u({ink:s,kind:t},()=>line.forEach(([a,h],s)=>{const w=line[s+1];if(w){const p=(v,b,o)=>spot(f,v,o,b);k.quad(p(a,h,0),p(a,h,-.45),p(w[0],w[1],-.45),p(w[0],w[1],0))}}))
      loose(cope,PLAIN,()=>{for(const [q,at] of [[l,e.u],[r,e.u]])q.forEach(([a,h],s)=>{const b=s+1<q.length?q[s+1][0]:at;block(f,Math.min(a,b)-.08,Math.max(a,b)+.08,h,h+.12,.12,-.57)})})
    })
    return fs
  }
  /** Two shutters with a white cross of rough branches, or plain ones; f: any face, u: the middle of the window. */
  const cross=(f,u,y,w,h,{both=true,wide=.62}={})=>{for(const s of both?[-1,1]:[both===false?1:-1]){const c=u+s*(w/2+wide/2+.12);loose(shutter[0],PLAIN,()=>block(f,c-wide/2,c+wide/2,y-.05,y+h+.05,.1,.02));loose(shutter[1],PLAIN,()=>{for(const e of [-1,1])k.beam(spot(f,c-e*wide*.36,.12,y+.06),spot(f,c+e*wide*.36,.12,y+h-.06),.14,.04)})}}
  /** Shutters with white chevrons on red. */
  const chevron=(f,u,y,w,h,wide=w*.52)=>{for(const s of [-1,1]){const a=u+s*(w/2+wide/2+.08);loose(shutter[0],PLAIN,()=>block(f,a-wide/2,a+wide/2,y,y+h,.08,.01));loose(shutter[1],PLAIN,()=>{const p=(q,v)=>spot(f,q,.095,v),t=h*.24,b=y+h*.36;k.quad(p(a-wide/2,b),p(a,b+t*.8),p(a,b+t*1.8),p(a-wide/2,b+t));k.quad(p(a,b+t*.8),p(a+wide/2,b),p(a+wide/2,b+t),p(a,b+t*1.8))})}}
  /** A chimney with a small roof of its own. */
  const stack=(x,z,turn,y0,y1,l=.9,w=.65,ink=white)=>{const g=frame(x,z,turn);u({ink,kind:PLASTER},()=>k.box(g,l,w,y0,y1-.45));loose('#4c453e',PLAIN,()=>k.box(g,l*.8,w*.8,y1-.46,y1-.2));loose(ink,PLAIN,()=>{for(const s of [-1,1])k.box({...g,x:x+g.ux*s*l*.42,z:z+g.uz*s*l*.42},l*.16,w,y1-.46,y1-.18)});u({ink:roof,kind:SLATE,loose:true},()=>k.roof(g,l+.12,w+.12,y1-.2,.4,{over:.08}))}
  /** The surface between two circles of different middles, radii and heights, seen from above or outside. */
  const annulus=([a,b,r0,y0],[c,d,r1,y1],{ink=stone,kind=RUBBLE,from=0,to=360,n=48,inside=false}={})=>u({ink,kind},()=>{const q=(x,z,r,y,i)=>{const t=(from+(to-from)*i/n)/57.2958;return [x+Math.sin(t)*r,y,z-Math.cos(t)*r]};for(let i=0;i<n;i++){const w=[q(a,b,r0,y0,i+1),q(a,b,r0,y0,i),q(c,d,r1,y1,i),q(c,d,r1,y1,i+1)];k.polygon(inside?w.reverse():w)}})
  /** A weathered fence of upright boards along a round or straight path, from y0 to y1, with gaps [bearing or place]. */
  const flags=(x,z,y,h,inks,turn=60,l=1.6,drop=1.5)=>{loose('#d8d6cf',IRON,()=>k.cone(x,z,.06,.04,y,y+h,6));const g=frame(x,z,turn);inks.forEach((ink,i)=>loose(ink,CLOTH,()=>k.plate(g,[[.05,y+h-.1-i*drop/inks.length],[l,y+h-.55-i*drop/inks.length],[l*.96,y+h-.55-(i+1)*drop/inks.length],[.05,y+h-.1-(i+1)*drop/inks.length]],[],.03)))}
  return {m,R,B,u,item,P,low,sides,wall,row,house,cross,chevron,stack,annulus,flags,pane,loose,block,side,drum,F,spot,front,arc,frame,grow}
}
export {IRON,PLAIN,PLASTER,RUBBLE,SLATE,WOOD}

/** What ruins need besides the broken walls (`B.ruin`) of a builder. frame: colour of the dressed stone around their openings. */
export function broken({F,u:use,loose,block,B:{lump}},{frame,ink}={}){
  /** What still stands above a broken wall along [x, z, top]: pieces [part, from, to, height]. */
  const teeth=(path,list,thick)=>use({kind:RUBBLE,...ink&&{ink}},()=>{for(const [i,a,b,h] of list){const f=F(path[i],path[i+1]),y=u=>path[i][2]+(path[i+1][2]-path[i][2])*u/f.long;lump(f,a,b,Math.min(y(a),y(b))-.6,y((a+b)/2)+h,0,-thick)}})
  /** Dressed stone around an opening of the wall from a to b, on both of its sides; bars: upright ones, cross: 1 for a level one. */
  const framed=(a,b,u,y,w,h,thick,{bars=0,cross=0}={})=>loose(frame,PLAIN,()=>{
    const f=F(a,b),L=f.long,both=(p,q,y0,y1,out)=>{block(f,p,q,y0,y1,out);block(F(b,a),L-q,L-p,y0,y1,thick+out,thick)}
    for(const s of [-1,1])both(u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y-.15,y+h+.15,.05)
    both(u-w/2-.2,u+w/2+.2,y+h,y+h+.2,.06);both(u-w/2-.25,u+w/2+.25,y-.2,y,.09)
    for(let i=1;i<=bars;i++){const v=u-w/2+w*i/(bars+1);block(f,v-.06,v+.06,y,y+h,-thick*.4,-thick*.4-.12)}
    if(cross)block(f,u-w/2,u+w/2,y+h*.62-.06,y+h*.62+.06,-thick*.4,-thick*.4-.12)
  })
  return {teeth,framed}
}

/** The strip of land in front of a high wall, from `inside` to `outside` metres off its line, no higher than y: else the slope of the terrain model bulges through the wall. */
export const strip=(path,inside,outside,y)=>{const off=(p,i,d)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [p[0]-(b[1]-a[1])/l*d,p[1]+(b[0]-a[0])/l*d]};return [[...path.map((p,i)=>off(p,i,-inside)),...path.map((p,i)=>off(p,i,outside)).reverse()],(x,z,natural)=>Math.min(natural,y)]}
