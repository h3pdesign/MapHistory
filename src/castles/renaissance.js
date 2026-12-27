import {arc,frame,GLASS,PLAIN} from './kit.js'
import {face,side} from './facade.js'

// Parts of the Dutch Renaissance that Christian IV built with: red brick with bands of sandstone, stone cross windows under low pediments,
// scroll gables with spikes, eight-sided towers with bell-shaped copper roofs and open lanterns. m is the mason of facade.js, n nordic.js.
// turn: the bearing a castle's own north looks to; the sides of its eight-sided towers count from there, clockwise.
export function renaissance(k,m,n,{stone='#c3b292',brick='#a87462',roof='#8cbca9',dark='#33373a',turn=0}={}){
  const {loose,block,ledge,arch,rows,balustrade}=m
  const span=(from,to,every)=>{const c=Math.max(1,Math.round((to-from)/every));return Array.from({length:c+1},(_,i)=>from+(to-from)*i/c)}
  /** Stone windows with mullions, a lights across and b up: places [middle] or [middle, wide, high, a, b]. Gives the openings. */
  function cross(f,y,list,{w=1.9,h=2.55,n:a=3,m:b=2,hat=true,back='pane',sill=true,edge=.15,bar=.12}={}){
    return list.flatMap(q=>{
      const [u,W=w,H=h,A=a,B=b]=Array.isArray(q)?q:[q],l=u-W/2,r=u+W/2
      loose(stone,PLAIN,()=>{
        block(f,l-edge,l,y,y+H,.05);block(f,r,r+edge,y,y+H,.05);block(f,l-edge-.06,r+edge+.06,y+H,y+H+edge,.07)
        if(sill)block(f,l-edge-.1,r+edge+.1,y-.16,y,.12)
        for(let i=1;i<A;i++)block(f,l+W*i/A-bar/2,l+W*i/A+bar/2,y,y+H,-.06,-.24)
        for(let i=1;i<B;i++){const v=y+H*i/B+(B===2?H*.04:0);block(f,l,r,v-bar/2,v+bar/2,-.05,-.24)}
      })
      if(hat)peaked(f,u,y+H+edge,W+edge*2+.3)
      return [[f.at(u),y,'rect',W,H,.26,back]]
    })
  }
  /** A low pediment. */
  function peaked(f,u,y,w,rise=w*.17,out=.17){loose(stone,PLAIN,()=>{
    n.sheet(f,[[u-w/2,y],[u+w/2,y],[u,y+rise]],.06)
    for(const s of [-1,1]){
      const a=[u+s*w/2,y+.02],b=[u,y+rise+.05],under=[[a[0],a[1]-.12],[u,b[1]-.15]],top=[n.at(f,...a,out),n.at(f,...b,out),n.at(f,...b,-.02),n.at(f,...a,-.02)],front=[n.at(f,...under[0],out),n.at(f,...under[1],out),n.at(f,...b,out),n.at(f,...a,out)]
      for(const q of [top,front])k.quad(...s<0?q:[...q].reverse())
    }
  })}
  /** Flat bands of stone along a brick wall at the heights ys; they stop at the openings of that wall. */
  function bands(f,u0,u1,ys,open=[],{h=.17,out=.025,room=.2}={}){
    const o=f.at(0),holes=open.flatMap(([p,y,,w,H])=>{if(!Array.isArray(p))return[];const x=p[0]-o[0],z=p[1]-o[1],u=x*f.d[0]+z*f.d[1];return Math.abs(x*f.n[0]+z*f.n[1])<.6&&u>-1&&u<f.long+1?[[u-w/2-room,u+w/2+room,y-.1,y+H+.1]]:[]}).sort((a,b)=>a[0]-b[0])
    loose(stone,PLAIN,()=>{for(const y of ys){
      let from=u0
      const piece=(a,b)=>{if(b-a>.12)k.quad(n.at(f,a,y,out),n.at(f,b,y,out),n.at(f,b,y+h,out),n.at(f,a,y+h,out))}
      for(const [a,b,c,d] of holes)if(c<y+h&&d>y&&b>from){if(a>from)piece(from,Math.min(a,u1));from=Math.max(from,b);if(from>=u1)break}
      if(from<u1)piece(from,u1)
    }})
  }
  /** A gable of scrolls: half its outline [[metres from its middle, height]] from the foot up. Curls and spikes: [[metres from the middle, height, size]]. */
  function scrolled(f,u,half,{thick=.55,ink=brick,curls=[],spikes=[],belts=[],cap=.45,tip=1,over=.14}={}){
    const top=half.at(-1)
    k.using({ink},()=>k.plate(f.frame(u,-thick/2+.06),[...half,...half.map(([a,y])=>[-a,y]).reverse()],[],thick))
    loose(stone,PLAIN,()=>{
      for(const s of [-1,1])for(let i=0;i<half.length-1;i++){const [a,y]=half[i],[b,v]=half[i+1];if(i===0&&Math.abs(a-b)<.01)continue;k.beam(n.at(f,u+s*a,y+.03,-thick/2+.09),n.at(f,u+s*b,v+.03,-thick/2+.09),thick+over,.2)}
      for(const [y,a] of belts)ledge(f,u-a,u+a,y,.16,.14)
      for(const [a,y,r] of curls)for(const s of [-1,1]){arch(f,u+s*a,y,y,r*.55,r*.45,.16,8,0,360)}
      const [x,z]=f.at(u,-thick/2+.06),g=f.frame(u,-thick/2+.06)
      if(cap){k.using({ink},()=>k.box(g,cap*2+.1,thick+.1,top[1],top[1]+.75*tip));k.box(g,cap*2+.4,thick+.4,top[1]+.75*tip,top[1]+.95*tip)}
      if(!cap)k.cone(x,z,.2,.02,top[1],top[1]+tip,6)
      for(const [a,y,h] of spikes)for(const s of a?[-1,1]:[1]){const [p,q]=f.at(u+s*a,-thick/2+.06);k.cone(p,q,.09,.16,y,y+.2,6);k.cone(p,q,.16,.02,y+.2,y+h,6)}
    })
  }
  /** A dormer of brick over the eaves with its own scroll gable and a copper roof that runs back into the main one. */
  function dormer(f,u,{eaves,slope,w=4.9,top=eaves+3.1,out=.04,wide=[-.24,.24],size=[.75,1.25,1,1],ink=brick,cover=roof,balcony=false}){
    const g=f.part(u-w/2,u+w/2,out),a=w/2,deep=(top-eaves)/slope+.7,rise=a*1.15,long=(top+rise-eaves)/slope+.2,list=balcony?[[w/2,.85,1.5,1,1]]:wide.map(q=>[w/2+q*w,...size])
    const open=cross(g,eaves+(balcony?.25:1),list,{hat:false,sill:false})
    k.using({ink},()=>k.solid([g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)],eaves-.3,top,{openings:open,under:false}))
    bands(g,0,w,[eaves+.55,eaves+1.55,eaves+2.45],open);m.quoins(g,0,eaves+.1,top-.1,{ink:stone,w:.42,h:.34,out:.04});m.quoins(g,w,eaves+.1,top-.1,{ink:stone,w:.42,h:.34,out:.04})
    k.using({ink:cover,kind:PLAIN},()=>k.roof(frame(...g.at(a,-long/2-.3),f.turn+90),long,w-.15,top,rise,{over:.1}))
    scrolled(g,a,[[a,top],[a*1.03,top+.55],[a*.94,top+.85],[a*.8,top+1.05],[a*.74,top+1.6],[a*.68,top+2.05],[a*.52,top+2.5],[a*.37,top+2.75],[a*.35,top+3.3],[a*.2,top+3.6]],{thick:.4,ink,curls:[[a*.86,top+.42,.26],[a*.6,top+1.85,.2]],spikes:[[a*.97,top+.6,1],[0,top+4.05,1.1]],belts:[[top-.12,a],[top+2.5,a*.45]],cap:.3,tip:.5,over:.1})
    lit(g,a,top+.35,.95,1.45)
  }
  /** A round-headed window on a gable, without an opening. */
  function lit(f,u,y,w,h){loose(dark,GLASS,()=>n.sheet(f,[[u-w/2,y],[u+w/2,y],...Array.from({length:7},(_,i)=>[u+Math.cos(i/6*Math.PI)*w/2,y+h-w/2+Math.sin(i/6*Math.PI)*w/2])],.09));loose(stone,PLAIN,()=>{arch(f,u,y,y+h-w/2,w/2,.14,.14,6);block(f,u-w/2-.2,u+w/2+.2,y-.14,y,.16);block(f,u-.035,u+.035,y,y+h,.12)})}
  /** Small copper windows on a roof: places [along, height over the eaves]. */
  function hatches(f,{eaves,slope},list,ink=roof){for(const [u,up] of list){
    const o=-up/slope,y=eaves+up,g=f.part(u-.4,u+.4,o+.3),c=f.frame(u,o-.25)
    loose(ink,PLAIN,()=>{k.solid([g.at(0),g.at(.8),g.at(.8,-1),g.at(0,-1)],y-.4,y+.75,{under:false});const q=[[-.55,.5],[.55,.5],[.55,-.7],[-.55,-.7]].map(([a,b])=>{const [x,z]=f.at(u+a,o-.25+b);return [x,y+.72,z]}),t=[c.x,y+1.2,c.z];for(let i=0;i<4;i++)k.polygon([q[i],q[(i+1)%4],t])})
    loose(dark,GLASS,()=>n.sheet(g,[[.12,y-.05],[.68,y-.05],[.68,y+.6],[.12,y+.6]],.02))
  }}
  /** A tall chimney of brick with stone rims. */
  function stack(x,z,y0,y1,{l=1.2,w=.85,ink=brick,along=0}={}){const g=frame(x,z,turn+90+along);k.using({ink},()=>k.box(g,l,w,y0,y1));loose(stone,PLAIN,()=>{k.box(g,l+.24,w+.24,y1-.25,y1);k.box(g,l+.12,w+.12,y1-1.1,y1-.95)})}
  /* ---- Eight-sided towers ---- */
  const ring=(x,z,r)=>arc(x,z,r,22.5+turn,382.5+turn,8),eight=(x,z,r,i)=>side(x,z,r*Math.cos(Math.PI/8),i*45+turn,2*r*Math.sin(Math.PI/8))
  /** list: [[side, [[sill, options of rows]]]] */
  function oct(x,z,r,y0,y1,list=[],o={}){const open=list.flatMap(([i,own])=>{const f=eight(x,z,r,i);return own.flatMap(([y,q])=>rows(f,[[y,q.at||[f.long/2],{n:1,over:false,sill:false,deep:.3,kind:'rect',frame:[stone,.13],...q}]]))});k.solid(ring(x,z,r),y0,y1,{openings:open,under:false,...o});return open}
  const turned=(x,z,list,o={})=>n.turned(x,z,list,{n:8,turn:22.5+turn,ink:roof,...o})
  const belt=(x,z,r,y,h=.28,out=.16,ink=stone)=>turned(x,z,[[r,y-out],[r+out,y],[r+out,y+h],[r,y+h+out*.6]],{ink})
  /** Bands and corner stones on the sides `sides` of an eight-sided body. */
  function dressed(x,z,r,ys,open,sides,{y0,y1,corner=.55}={}){for(const i of sides){const f=eight(x,z,r,i);bands(f,0,f.long,ys,open);if(corner)for(const u of [0,f.long])m.quoins(f,u,y0,y1,{ink:stone,w:corner,h:.48,out:.04})}}
  function gallery(x,z,r,y,own){
    loose(stone,PLAIN,()=>{turned(x,z,[[r-.8,y-1],[r-.4,y-.55],[r,y-.3],[r,y],[.2,y+.02]],{ink:stone});for(let i=0;i<8;i++){const f=eight(x,z,r-.78,i);for(const u of span(.15,f.long-.15,1))block(f,u-.11,u+.11,y-1,y-.28,.7,-.05,.05)}})
    for(let i=0;i<8;i++){const f=eight(x,z,r-.12,i);balustrade(f,0,f.long,y,{h:1.1,every:9,step:.4,ink:stone,...own})}
  }
  /** Eight posts under arches; core: how thick what stands inside is. */
  const lantern=(x,z,r,y0,y1,{ink=roof,w=.24,core=0,rail=true}={})=>{loose(ink,PLAIN,()=>{for(const [a,b] of ring(x,z,r))k.beam([a,y0,b],[a,y1,b],w);for(let i=0;i<8;i++){const f=eight(x,z,r,i),h=f.long/2-w*.5;arch(f,f.long/2,y1-h-.12,y1-h-.12,h,.14,.03,6);if(rail)k.beam(n.at(f,0,y0+(y1-y0)*.26),n.at(f,f.long,y0+(y1-y0)*.26),.07)}});if(core)turned(x,z,[[core,y0],[core,y1]],{ink:dark})}
  return {span,cross,peaked,bands,scrolled,dormer,lit,hatches,stack,ring,eight,oct,turned,belt,dressed,gallery,lantern}
}
