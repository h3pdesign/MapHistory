import {arc,at,CLOTH,DARK,EARTH,frame,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,THATCH,within,WOOD} from './kit.js'
import {chance} from './ruin.js'

// Parts of Maya cities: stepped pyramids with their stairs, temples with roof combs, masks of gods, stelae, palaces, ball courts, houses
// under palm leaves, and the forest that took them back. In all of them the front looks along the frame: f=frame(x,z,bearing of the front).
/** Paint and stone. body: walls and terraces, trim: mouldings, comb: roof comb, stair, floor, deep: grooves and ground of reliefs, kind of their surface. */
export const LOOKS={
  red:{body:'#a23f2c',trim:'#b5523a',comb:'#e3d8bf',stair:'#d9cbb0',floor:'#ddd2ba',deep:'#7f2b20',high:'#e0bf72',skin:'#b4553d',feather:'#3f7f62',kind:PLASTER},
  cream:{body:'#dfd3b8',trim:'#c9563c',comb:'#e6dcc4',stair:'#e2d7bf',floor:'#ddd2ba',deep:'#a5432f',high:'#d9b265',skin:'#b4553d',feather:'#3f7f62',kind:PLASTER},
  today:{body:'#a4a197',trim:'#b2aea4',comb:'#a39d8d',stair:'#bbb5a5',floor:'#aaa58f',deep:'#7f7a6d',high:'#a8a292',skin:'#aaa494',feather:'#a19b8b',kind:RUBBLE},
  lost:{body:'#8d8a76',trim:'#989480',comb:'#98927f',stair:'#8a8a6c',floor:'#7d8058',deep:'#66634f',high:'#928c79',skin:'#938d7a',feather:'#8a8470',kind:RUBBLE}
}
const soft=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export {soft}
/** Distance to a ring, negative inside. */
export const outside=(ring,x,z)=>{
  let d=1e9
  for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}
  return within(ring,x,z)?-d:d
}

/** k: the kit of kit.js; G(x, z): the ground. */
export function maya(k,G){
  const {solid,beam,cone,quad,roll}=k,box=(f,a,b,l,w,y0,y1,o)=>solid(rect(frame(...at(f,a,b),f.turn),l,w),y0,y1,o)
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const spot=f=>(a,b,y)=>{const [x,z]=at(f,a,b);return [x,y,z]}
  /** Broken edges: every corner of a ring moved a little, less where the corners are small. */
  const rough=(r,w,c=4,s=0)=>w?r.map(([x,z],j)=>{const m=Math.min(w,c?c*.1:w);return [x+chance(x,z,s+j)*m,z+chance(z,x,s+j)*m]}):r
  /** A flat bar in relief from a to b, w wide, standing out d metres before a wall that looks along f. */
  function strip(f,a,b,w,d){
    const n=[f.ux,0,f.uz],u=b.map((v,i)=>v-a[i]),l=Math.hypot(...u)||1,s=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]].map(v=>v/l*w/2),q=(p,i,j)=>p.map((v,e)=>v+s[e]*i+n[e]*d*j),v=[q(a,1,1),q(a,-1,1),q(b,-1,1),q(b,1,1)]
    quad(...v);quad(q(a,1,0),v[0],v[3],q(b,1,0));quad(v[1],q(a,-1,0),q(b,-1,0),v[2])
  }
  /** The outline of a terrace from a0 behind to a1 in front, b to both sides. corner: 'step' cut back in a square, 'round' or 'plain'. */
  function plan(f,a0,a1,b,c=0,corner='step'){
    if(!c||corner==='plain')return [[a0,-b],[a1,-b],[a1,b],[a0,b]].map(p=>at(f,...p))
    const q=corner==='round'?[0,30,60,90].map(t=>[1-Math.cos(t/57.3),1-Math.sin(t/57.3)]):[[0,1],[.42,1],[.42,.42],[1,.42],[1,0]].map(([u,v])=>[u,v])
    const side=(sa,sb,turn)=>{const p=q.map(([u,v])=>[(sa>0?a1:a0)-sa*u*c,sb*(b-v*c)]);return turn?p.reverse():p}
    return [...side(1,1),...side(-1,1,true),...side(-1,-1),...side(1,-1,true)].map(p=>at(f,...p))
  }
  /**
   * A pyramid of n terraces, each a sloping wall with a heavier apron above it. base and top: [behind, front, half the width] along the frame.
   * worn: how much its edges are broken, from 0 to 1; share: the part of a terrace below the apron.
   */
  function pyramid(f,{base,top,y0,y1,n,c=3,corner='step',look=LOOKS.red,apron=.34,share=.46,worn=0,lift=()=>1,sink=3}){
    const heights=Array.from({length:n},(_,i)=>lift(i)),all=heights.reduce((a,b)=>a+b)
    let y=y0
    heights.forEach((h,i)=>{
      const t=n>1?i/(n-1):0,m=(p,q)=>p+(q-p)*t,[a0,a1,b]=base.map((v,j)=>m(v,top[j])),up=y+(y1-y0)*h/all,mid=y+(up-y)*share,e=apron
      const ring=(d,s)=>{const r=plan(f,a0+d,a1-d,b-d,c*(1-t*.35),corner);return rough(r,worn,corner==='plain'?0:c*(1-t*.35),s)}
      paint(look.body,look.kind,()=>{
        solid(ring(e*1.5,1),(i?y-.3:y0-sink),mid,{out:(mid-y)*.18,top:[look.floor,look.kind]})
        k.using({ink:look.trim},()=>solid(ring(e*.4,2),mid-.02,up,{out:e*.5,top:[look.floor,look.kind]}))
      })
      y=up
    })
  }
  /** Real steps from [a0, y0] in front up to [a1, y1], w wide, as one body. ramps: a smooth cheek on both sides of this width. */
  function stair(f,a0,y0,a1,y1,w,{rise=.36,look=LOOKS.red,ramps=0,b=0,sink=2,back=1.2,worn=0}={}){
    const n=Math.max(2,Math.round((y1-y0)/rise)),run=(a0-a1)/n,up=(y1-y0)/n,edge=[[a0,y0-sink]],g=frame(...at(f,0,b),f.turn)
    for(let i=0;i<n;i++)edge.push([a0-run*i,y0+up*(i+1)+(worn?chance(i,a0)*worn:0)],[a0-run*(i+1),y0+up*(i+1)+(worn?chance(i,a0)*worn:0)])
    edge.push([a1-back,y1],[a1-back,y0-sink])
    paint(look.stair,look.kind,()=>k.plate(g,edge,[],w))
    if(ramps)paint(look.body,look.kind,()=>{const r=[[a1-back,y0-sink],[a0+.5,y0-sink],[a0+.5,y0+.7],[a1,y1+.45],[a1-back,y1+.45]];for(const s of [-1,1])k.plate(frame(...at(g,0,s*(w+ramps)/2),f.turn),r,[],ramps)})
  }
  /** A spiral scroll in relief, as on roof combs and wall friezes. s: 1 turns to the right, -1 to the left. */
  function scroll(f,p,u,v,r,s,w,d=.14){for(let i=0,n=9;i<n;i++){const c=t=>{const e=t/n*5.6,q=r*(1-t/n*.78);return p(u+s*Math.sin(e)*q,v+Math.cos(e)*q)};strip(f,c(i),c(i+1+.12),w,d)}}
  /** A ruler on a throne under a head-dress of long feathers, in relief before a wall at a. h: his height with the head-dress. */
  function ruler(f,a,b,y,h,look){
    const p=(u,v)=>spot(f)(a,b+u*h,y+v*h),bar=(q,r,w,d)=>strip(f,p(...q),p(...r),w*h,d*h),lump=(u,v0,v1,w,d)=>box(f,a,b+u*h,d*h*2,w*h,y+v0*h,y+v1*h)
    loose(look.feather,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<7;i++){const e=.12+i*.27;bar([s*Math.sin(e)*.08,.72+Math.cos(e)*.07],[s*Math.sin(e)*(.36+i*.012),.7+Math.cos(e)*(.33-i*.012)],.052,.05)}})
    loose(look.skin,PLAIN,()=>{lump(0,.2,.5,.2,.07);lump(0,.52,.68,.13,.09);for(const s of [-1,1]){bar([s*.04,.21],[s*.25,.17],.09,.11);bar([s*.25,.17],[s*.03,.13],.08,.12);bar([s*.12,.47],[s*.2,.32],.065,.09);bar([s*.2,.32],[s*.05,.3],.055,.12)}})
    loose(look.high,PLAIN,()=>{lump(0,0,.1,.62,.1);lump(0,.4,.46,.24,.09);lump(0,.68,.74,.18,.11);lump(0,.74,.84,.12,.1);for(const s of [-1,1])lump(s*.1,.55,.63,.055,.1)})
    loose(look.deep,PLAIN,()=>{lump(0,.1,.13,.54,.12);lump(0,.84,.9,.17,.08)})
  }
  /** The great mask of a god: square eyes, broad nose, teeth, ear discs on both sides and a band over the brow. w wide, h high, standing before a. */
  function mask(f,a,b,y,w,h,look){
    const part=(u0,u1,v0,v1,d,o)=>box(f,a+d*w/2-.1,b+(u0+u1)/2*w,d*w+.2,(u1-u0)*w,y+v0*h,y+v1*h,o),both=(u0,u1,v0,v1,d)=>{part(u0,u1,v0,v1,d);part(-u1,-u0,v0,v1,d)}
    loose(look.body,look.kind,()=>part(-.5,.5,0,1,.03))
    loose(look.skin,PLAIN,()=>{part(-.23,.23,.1,.72,.1,{out:.04*w});part(-.055,.055,.3,.62,.2,{out:.02*w});part(-.09,.09,.28,.38,.19);both(.1,.2,.2,.34,.15);both(.27,.47,.2,.7,.07)})
    loose(look.high,PLAIN,()=>{part(-.25,.25,.72,.8,.14);part(-.17,.17,.12,.2,.15);both(.31,.43,.34,.56,.11);for(const u of [-.18,-.06,.06,.18])part(u-.035,u+.035,.8,.92,.12);both(.29,.45,.76,.9,.08)})
    loose(look.deep,PLAIN,()=>{both(.075,.2,.44,.56,.125);part(-.13,.13,.2,.245,.14);both(.345,.395,.41,.49,.13);part(-.3,.3,.64,.68,.125)})
    loose(look.comb,PLAIN,()=>{both(.1,.16,.46,.54,.14);for(const u of [-.08,0,.08])part(u-.025,u+.025,.165,.21,.155)})
  }
  /** A comb of n steps on a roof, its back at a0 and its front at a1, [w, height] of each step. art: how it is adorned, 'ruler', 'bands' or nothing. */
  function comb(f,a0,a1,y,steps,look,{art='ruler',holes=false,b=0,worn=0}={}){
    let v=y-.1
    const g=frame(...at(f,0,b),f.turn),p=(a,u)=>(s,t)=>spot(g)(a,s+u,t)
    steps.forEach(([w,h],i)=>{
      const d=(a1-a0)*(1-i*.16),q=(a0+a1)/2-(i?.1:0),tall=h-.45,front=q+d/2
      paint(look.comb,look.kind,()=>{const r=rect(frame(...at(g,q,0),f.turn),d,w),own=rough(r,worn,0);solid(own,v,v+tall,{out:.18});k.using({ink:look.trim},()=>box(g,q,0,d+.36,w+.36,v+tall-.02,v+h))})
      if(art){
        const mid=v+.35,hi=tall-.6
        if(art==='ruler'&&i===0)ruler(g,front+.1,0,mid,Math.min(hi+h*.55,w*.8),look)
        loose(i%2?look.feather:look.deep,PLAIN,()=>{for(const s of [-1,1]){const n=Math.max(1,Math.round(w*.24/(hi*.42)));for(let j=0;j<n;j++){const u=s*(w/2-hi*.3-j*hi*.62);if(Math.abs(u)<(art==='ruler'?hi*.55:.2))continue;for(const e of [0,1])scroll(g,p(front+.02,0),u,mid+hi*(.27+e*.46),hi*.2,e?s:-s,hi*.07)}}})
        loose(look.high,PLAIN,()=>{for(const s of [-1,1])beam(p(front+.03,0)(s*(w/2-.16),v+.2),p(front+.03,0)(s*(w/2-.16),v+tall),.2,.2);if(i)for(let j=-1;j<=1;j++)box(g,front,j*w*.16,.3,w*.1,mid+hi*.2,mid+hi*.7)})
      }
      if(holes)loose('#2a251d',DARK,()=>{const n=Math.floor(w/1.7);for(const e of [-1,1])for(let j=0;j<n;j++)box(g,q+e*(d/2+.09),(j-(n-1)/2)*1.7,.04,.55,v+tall*.35,v+tall*.7)})
      v+=h
    })
    return v
  }
  /**
   * A temple on its platform: narrow rooms under corbelled vaults one behind the other, a sloping upper zone, mouldings. a0 to a1 deep, w wide,
   * doors: number of its doors. Returns the height of its roof.
   */
  function shrine(f,a0,a1,w,y,{doors=1,door=2.1,rooms=3,wall=3.4,upper=3,look=LOOKS.red,plinth=.5,panels=3,open=2.4,c=.8,worn=0}={}){
    const mid=(a0+a1)/2,d=a1-a0,g=frame(...at(f,mid,0),f.turn),ring=(o,e=c)=>{const r=plan(g,-d/2-o,d/2+o,w/2+o,e);return rough(r,worn,e)},y1=y+plinth+wall,y2=y1+upper,gap=w/(doors+.35)
    paint(look.trim,look.kind,()=>solid(ring(.35),y-.3,y+plinth,{out:.12,top:[look.floor,look.kind]}))
    const holes=Array.from({length:doors},(_,i)=>[at(g,d/2,(i-(doors-1)/2)*gap),y+plinth+.06,'rect',door,Math.min(2.6,wall-.5),open,'dark'])
    paint(look.body,look.kind,()=>{
      solid(ring(0),y+plinth-.02,y1,{openings:holes})
      k.using({ink:look.trim},()=>{solid(ring(.26),y1-.02,y1+.34,{out:-.12});solid(ring(-.05),y2-.36,y2,{out:-.14,top:[look.floor,look.kind]})})
      solid(ring(-.75),y1+.3,y2-.34,{out:.62})
    })
    // Rooms, seen only where the temple is cut open.
    const deep=d/rooms
    k.using({ink:look===LOOKS.red||look===LOOKS.cream?'#e0d5bc':'#a29c8b',kind:PLASTER},()=>{for(let i=0;i<rooms;i++)k.vault(frame(...at(g,d/2-deep*(i+.5),0),f.turn+90),w-2.4-i*.5,Math.min(1.7,deep-1),y+plinth+.02,y+plinth+wall*.72,y+plinth+wall+upper*.62,{floor:[look.floor,PLASTER]})})
    if(panels){
      const v=y1+.55,h=upper-1.15,p=(s,t)=>spot(g)(d/2-.1,s,t)
      for(let i=0;i<panels;i++){const b=(i-(panels-1)/2)*(w-1.6)/panels;if(h>1.2&&(i===(panels-1)/2||panels>3))mask(g,d/2-.45,b,v,Math.min(h*1.7,(w-2)/panels),h,look);else loose(look.high,PLAIN,()=>{for(const s of [-1,1])scroll(g,p,b+s*h*.34,v+h*.5,h*.36,s,h*.13,.3)})}
    }
    return y2
  }
  /**
   * A palace: a long range of rooms with a row of doors in front, `deep` and `long` metres. levels: storeys, each set back; backs: doors behind as well.
   */
  function palace(f,deep,long,y,{doors=Math.max(1,Math.round(long/4)),levels=1,look=LOOKS.cream,wall=2.7,upper=2.1,plinth=.7,backs=false,open=1.6,panels=true,steps=true,worn=0,sink=1.5,top=0}={}){
    let v=y,L=long,D=deep
    for(let s=0;s<levels;s++){
      const g=f,ring=o=>{const r=rect(g,D+2*o,L+2*o);return rough(r,worn,0)},gap=L/doors,w=Math.min(1.7,gap*.42),y0=v+(s?.25:plinth),y1=y0+wall,y2=y1+upper
      paint(look.trim,look.kind,()=>solid(ring(s?.3:.9),v-(s?.2:sink),y0,{out:s?.05:.25,top:[look.floor,look.kind]}))
      if(steps&&!s)stair(f,D/2+.9+plinth*1.1,y,D/2+.9,y0,Math.min(L*.6,9),{look,rise:.3,sink:.6,back:.5})
      const holes=[];for(let i=0;i<doors;i++){const b=(i-(doors-1)/2)*gap;holes.push([at(g,D/2,b),y0+.05,'rect',w,2.05,open,'dark']);if(backs)holes.push([at(g,-D/2,b),y0+.05,'rect',w,2.05,open,'dark'])}
      paint(look.body,look.kind,()=>{solid(ring(0),y0-.02,y1,{openings:holes});solid(ring(-.55),y1+.2,y2-.25,{out:.45});k.using({ink:look.trim},()=>{solid(ring(.2),y1-.02,y1+.24,{out:-.08});solid(ring(-.12),y2-.27,y2,{out:-.1,top:[look.floor,look.kind]})})})
      if(panels){const p=(u,t)=>spot(g)(D/2-.22,u,t),h=upper-.75;for(let i=0;i<doors;i++){const b=(i-(doors-1)/2)*gap;loose(i%2?look.high:look.deep,PLAIN,()=>{if(i%2)for(const e of [-1,1])scroll(g,p,b+e*h*.42,y1+.3+h/2,h*.38,e,h*.15,.26);else{box(g,D/2-.3,b,.5,h*1.1,y1+.4,y1+.4+h*.8);box(g,D/2-.2,b,.5,h*.6,y1+.5,y1+.4+h*.65)}})}}
      v=y2;L-=long*(top||.24);D-=deep*.3
    }
    return v
  }
  /** Half a ball court: a low bench, a sloping bank and an upright wall along b, the alley in front. l long. */
  function court(f,d,l,h,y,{look=LOOKS.cream}={}){
    const edge=[[-d/2,y-1],[d/2,y-1],[d/2,y+.55],[d*.38,y+.55],[-d*.02,y+h*.55],[-d*.02,y+h],[-d*.42,y+h],[-d/2,y+h*.4]]
    paint(look.body,look.kind,()=>k.plate(f,edge,[],l));paint(look.trim,look.kind,()=>box(f,-d*.2,0,d*.46,l+.3,y+h-.02,y+h+.25))
    loose(look.high,PLAIN,()=>{for(const b of [-l*.38,0,l*.38])cone(...at(f,d*.1,b),.32,.32,y+h*.36,y+h*.48,10)})
  }
  /** A carved stone slab, its front along the frame; with an altar before it. */
  function stela(x,z,turn,h=2.6,{y=G(x,z),look=LOOKS.red,altar=true,lean=0}={}){
    const f=frame(x,z,turn),w=h*.36,t=h*.13,stone=look.kind===PLASTER?'#b4513a':'#9d988a',face=look.kind===PLASTER?'#d8b88a':'#8a8578'
    k.using({loose:true},()=>{
      paint(stone,PLAIN,()=>k.plate(frame(x,z,turn+90),[[-w/2,y-.4],[w/2,y-.4],[w/2,y+h*.86],[w*.28,y+h*.97],[0,y+h],[-w*.28,y+h*.97],[-w/2,y+h*.86]].map(([u,v])=>[u+(v-y)*lean,v]),[],t))
      paint(face,PLAIN,()=>{const p=(u,v)=>spot(f)(t/2,u*h+(v*h)*-lean,y+v*h);strip(f,p(0,.12),p(0,.55),w*.4,.1);strip(f,p(0,.58),p(0,.7),w*.3,.14);for(const s of [-1,1]){strip(f,p(s*.05,.05),p(s*.045,.2),w*.18,.1);strip(f,p(s*.07,.52),p(s*.12,.36),w*.13,.1);strip(f,p(s*.02,.72),p(s*.13,.86),w*.16,.08);strip(f,p(s*.15,.08),p(s*.15,.8),w*.05,.07)}strip(f,p(0,.72),p(0,.92),w*.3,.08)})
      if(altar){const [a,b]=at(f,h*.75,0),v=G(a,b);paint(stone,PLAIN,()=>cone(a,b,h*.24,h*.24,v-.2,v+h*.16,14));paint(face,PLAIN,()=>cone(a,b,h*.17,h*.15,v+h*.16,v+h*.18,12))}
    })
  }
  /** A house of poles and clay under palm leaves, on a low platform. */
  function hut(x,z,turn,l=8,w=4.6,{platform=.45,i=x,thatch}={}){
    const f=frame(x,z,turn),y=Math.max(...rect(f,l,w).map(p=>G(...p)))+platform*.3,s=spot(f),c=Math.abs(chance(x,z))
    k.using({loose:true},()=>{
      paint('#d3c7ad',PLASTER,()=>solid(rect(f,l+2.2,w+2.4),y-1.6,y+platform,{under:false}))
      paint(['#c7b28b','#b39a72','#d5c6a6'][Math.floor(c*2.99)],c>.5?PLASTER:WOOD,()=>solid(rect(f,l,w),y+platform-.05,y+platform+2,{under:false,over:false}))
      paint('#1c1712',DARK,()=>quad(...[[.55,.05],[-.55,.05],[-.55,1.75],[.55,1.75]].map(([a,h])=>s(a,w/2+.03,y+platform+h))))
      paint(thatch||['#a58d5f','#94805a','#b39d6c'][Math.floor(Math.abs(chance(z,x))*2.99)],THATCH,()=>k.roof(f,l,w,y+platform+1.9,w*.72,{over:.7,hip:w*.62}))
    })
  }
  /** A royal palm or cohune: a trunk and drooping leaves. */
  function palm(x,z,h=9,y=G(x,z)){
    const n=9;loose('#8b7f6a',WOOD,()=>cone(x,z,.19,.13,y-.3,y+h*.8,5,{under:false,over:false}))
    loose(['#5f7a3a','#6c8441','#557036'][Math.floor(Math.abs(chance(x,z))*2.99)],LEAVES,()=>{for(let i=0;i<n;i++){
      const e=i/n*6.283+x,u=Math.sin(e),v=-Math.cos(e),l=h*.36*(1+.2*chance(x,i)),p=(t,o,q)=>[x+u*l*t-v*o,y+h*(.8+q),z+v*l*t+u*o],a=p(0,.1,0),b=p(0,-.1,0),c=p(.5,.5,.11),d=p(.5,-.5,.11),t=p(1.05,0,-.03-.03*(i%3))
      quad(a,c,d,b);quad(b,d,c,a);k.tri(c,t,d,[[0,0],[1,0],[1,1]]);k.tri(d,t,c,[[0,0],[1,0],[1,1]])
    }})
  }
  /** A building lost in the forest: a heap of rubble with earth on it. a, b: half its length and width. */
  function mound(f,a,b,y,h,{ink='#5f6c3b',kind=EARTH,rows=6,tip=.3,n=18,seed=1,bushes=16}={}){
    const out=[]
    for(let j=0;j<=rows;j++){const t=j/rows,r=1-(1-tip)*t**1.15;out.push(Array.from({length:n},(_,i)=>{const e=i/n*6.283,sq=1/Math.max(Math.abs(Math.sin(e)),Math.abs(Math.cos(e)))**.55,q=r*sq*(1+.1*chance(i,j,seed)+.08*chance(i,2,seed)),[x,z]=at(f,Math.cos(e)*a*q,Math.sin(e)*b*q);return [x,y-(j?0:2)+h*t+(j&&j<rows?h*.045*chance(i,j,seed+4):0),z]}))}
    loose(ink,kind,()=>k.sweep(out))
    if(k.trees)for(let i=0;i<bushes;i++){const j=1+i%rows,p=out[j][(i*7)%n],q=.2+Math.abs(chance(i,seed,3))*.8;k.plant({x:f.x+(p[0]-f.x)*q,y:out[Math.min(rows,j)][0][1]-1.2+(1-q)*1.5,z:f.z+(p[2]-f.z)*q,h:2+Math.abs(chance(seed,i))*4,kind:'bush',ink:['#5d7438','#6c8441','#4e6630'][i%3]})}
  }
  /** A road of white plaster on a low bank between parapets. */
  function way(line,w,{lift=.5,ink='#e3d9c1',kind=PLASTER,edge=.5,edgeInk='#d2c6ab',every=14,bank=2.4,y=G}={}){
    const pts=[];for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],m=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/every);for(let j=i>1?1:0;j<=m;j++)pts.push([a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m])}
    const side=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),level=pts.map(([x,z],i)=>Math.max(y(x,z),y(x+side[i][0]*w/2,z+side[i][1]*w/2),y(x-side[i][0]*w/2,z-side[i][1]*w/2))+lift)
    const q=(i,o,h)=>[pts[i][0]+side[i][0]*o,h===undefined?level[i]:h===null?level[i]-lift-bank:level[i]+h,pts[i][1]+side[i][1]*o],e=w/2
    let s=0
    for(let i=1;i<pts.length;i++){
      const t=s+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]),strip=(a,b,ink_,kind_)=>loose(ink_,kind_,()=>quad(q(i-1,...a),q(i,...a),q(i,...b),q(i-1,...b),[[0,s],[0,t],[w,t],[w,s]]))
      strip([e],[-e],ink,kind)
      if(edge){for(const d of [-1,1]){const go=(a,b)=>d>0?strip(a,b,edgeInk,kind):strip(b,a,edgeInk,kind);go([e*d+d*2.2,null],[e*d+d*.7,edge]);go([e*d+d*.7,edge],[e*d,edge]);go([e*d,edge],[e*d,-.05])}}
      s=t
    }
  }
  /** A floor of plaster or grass over a ring, laid on the ground in squares of `step` metres. y: its height, else `lift` over the ground. */
  function floor(ring,{ink='#e8dfc9',kind=PLASTER,lift=.14,y}={}){loose(ink,kind,()=>y===undefined?k.lid(ring,(x,z)=>G(x,z)+lift):k.lid(ring,y))}
  /**
   * The roof of the forest from above, as a hilly sheet of leaves. area: [x0, z0, x1, z1]; free(x, z): metres to the next clearing, negative inside;
   * top(x, z): its height; size: of its pieces. At the clearings a curtain of leaves hangs down.
   */
  function canopy([x0,z0,x1,z1],size,free,top,{inks=['#3f5a2a','#46622d','#4b6830'],hem=5}={}){
    const nx=Math.ceil((x1-x0)/size),nz=Math.ceil((z1-z0)/size),at_=(i,j)=>{const x=x0+(i+.5+(i&&i<nx?chance(i,j,1)*.36:0))*size,z=z0+(j+.5+(j&&j<nz?chance(i,j,2)*.36:0))*size;return [x,z]}
    const list=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const [x,z]=at_(i,j),d=free(x,z);list.push(d>0?[x,top(x,z)-7*(1-soft(0,26,d))+chance(x,z,3)*size*.3*soft(0,30,d)+chance(Math.floor(i/3),Math.floor(j/3),5)*1.6,z]:null)}
    const get=(i,j)=>list[j*(nx+1)+i],normal=(i,j)=>{const p=get(i,j),a=get(Math.max(0,i-1),j)||p,b=get(Math.min(nx,i+1),j)||p,c=get(i,Math.max(0,j-1))||p,d=get(i,Math.min(nz,j+1))||p,x=-(b[1]-a[1])/(2*size),z=-(d[1]-c[1])/(2*size),l=Math.hypot(x,1,z);return [x/l,1/l,z/l]}
    k.using({kind:LEAVES,loose:true},()=>{
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
        const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],p=c.map(q=>get(...q))
        k.using({ink:inks[Math.floor(Math.abs(chance(i,j,7))*inks.length*.999)]},()=>{
          const have=c.filter((_,n)=>p[n]);if(have.length>=3){const v=have.map(q=>get(...q)),m=have.map(q=>normal(...q)),t=v.map(q=>[q[0],q[2]]);k.tri(v[0],v[1],v[2],[t[0],t[1],t[2]],[m[0],m[1],m[2]]);if(v[3])k.tri(v[0],v[2],v[3],[t[0],t[2],t[3]],[m[0],m[2],m[3]])}
          if(have.length>1&&have.length<4)for(let n=0;n<4;n++){const a=p[n],b=p[(n+1)%4],m=(n+2)%4;if(a&&b&&(!p[m]||!p[(n+3)%4])){const lo=q=>[q[0]+chance(q[0],q[2])*2,q[1]-hem,q[2]+chance(q[2],q[0])*2],w=[a,b,lo(b),lo(a)];quad(...w);quad(...[...w].reverse())}}
        })
      }
    })
  }
  /** A tree of the rain forest. Where trees are not drawn by src/trees.js, two plain cones stand for it. */
  function jungle(x,z,y,h,ink){
    if(k.plant({x,y,z,h,kind:['beech','linden','oak'][Math.floor(Math.abs(chance(x,z,9))*2.99)],ink}))return
    const r=h*.27;loose(ink,LEAVES,()=>{cone(x,z,r*.45,r,y+h*.3,y+h*.62,6,{under:false,over:false});cone(x,z,r,0,y+h*.62,y+h,6,{under:false})})
  }
  /** The head of a feathered serpent with open jaws, looking along f from the place a, b. s: its height. */
  function serpent(f,a,b,y,s,look){
    const g=frame(...at(f,a,b),f.turn),part=(u,v,l,w,y0,y1,o)=>box(g,u*s,v*s,l*s,w*s,y+y0*s,y+y1*s,o)
    loose(look.skin,PLAIN,()=>{part(.3,0,1.3,.62,0,.24,{out:.03*s});part(.1,0,.75,.66,.2,.86,{out:.05*s});part(.72,0,.75,.56,.58,.86,{out:.09*s});part(1.02,0,.3,.42,.78,1)})
    loose(look.high,PLAIN,()=>{for(const v of [-.36,.36]){part(.2,v,.22,.09,.6,.8);part(-.12,v,.4,.08,.24,.92)}part(.9,0,.3,.2,.24,.32)})
    loose(look.comb,PLAIN,()=>{for(const v of [-.2,.2]){part(.98,v,.09,.09,.36,.6);part(.8,v,.08,.09,.24,.42)}})
  }
  /** A column in the form of a feathered serpent: the head on the ground, the tail bent up over the lintel. */
  function serpentColumn(f,a,b,y,h,look,w=.8){
    serpent(f,a+w*.3,b,y,w*1.15,look);paint(look.body,look.kind,()=>box(f,a-w*.2,b,w,w,y,y+h));paint(look.trim,look.kind,()=>{box(f,a+w*.35,b,w*2.1,w,y+h-.02,y+h+w*.7);box(f,a+w*1.1,b,w*.6,w*.9,y+h+w*.65,y+h+w*1.7)})
  }
  /** A reclining figure with a bowl on its belly, before the door of a temple. */
  function chacmool(f,a,b,y,look){
    const p=(u,v,h)=>spot(f)(a+h,b+u,y+v);loose(look.body,PLAIN,()=>{box(f,a,b,.8,1.6,y,y+.16);beam(p(-.6,.35,0),p(.25,.4,0),.5,.34);for(const s of [-1,1]){beam(p(.2,.4,s*.15),p(.55,.85,s*.15),.2);beam(p(.55,.85,s*.15),p(.72,.16,s*.15),.2);beam(p(-.5,.5,s*.28),p(-.35,.16,s*.32),.14)}beam(p(-.55,.4,0),p(-.62,.8,0),.24,.24)});loose(look.skin,PLAIN,()=>box(f,a+.08,b-.62,.34,.34,y+.78,y+1.14));loose(look.high,PLAIN,()=>cone(...at(f,a,b-.05),.2,.24,y+.58,y+.68,8))
  }
  /** Rows of columns: rows stand da apart along the frame, cols db apart across it. roof: with beams, a vaulted roof and battlements, else as a ruin with some broken. */
  function columns(f,rows,cols,da,db,y,h,{look=LOOKS.red,roof=true,round=true,r=.42}={}){
    const l=(rows-1)*da,w=(cols-1)*db
    loose(look.body,look.kind,()=>{for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const p=at(f,-l/2+i*da,-w/2+j*db),t=roof?1:Math.abs(chance(...p))<.3?.35+Math.abs(chance(p[1],p[0]))*.4:1;if(round)cone(...p,r,r,y-.2,y+h*t,8,{under:false});else solid(rect(frame(...p,f.turn),r*1.75,r*1.75),y-.2,y+h*t,{under:false});if(t===1)k.using({ink:look.trim},()=>solid(rect(frame(...p,f.turn),r*2.4,r*2.4),y+h,y+h+.32))}})
    if(!roof)return
    const v=y+h+.3
    paint(look.trim,look.kind,()=>box(f,0,0,l+2.2,w+2.2,v,v+.4));paint(look.body,look.kind,()=>box(f,0,0,l+1.5,w+1.5,v+.38,v+1.7,{top:[look.floor,look.kind]}));paint(look.comb,look.kind,()=>box(f,0,0,l+2,w+2,v+1.68,v+2,{top:[look.floor,look.kind]}))
    merlons(f,l+1.8,w+1.8,v+2,look)
  }
  /** Carved battlements along the rim of a flat roof. */
  function merlons(f,l,w,y,look,step=2.6,h=.9){loose(look.high,PLAIN,()=>{for(const [g,len] of [[frame(...at(f,l/2,0),f.turn),w],[frame(...at(f,-l/2,0),f.turn+180),w],[frame(...at(f,0,w/2),f.turn+90),l],[frame(...at(f,0,-w/2),f.turn-90),l]]){const n=Math.max(2,Math.round(len/step));for(let i=0;i<n;i++){const b=(i+.5)*len/n-len/2;box(g,0,b,.24,h*.8,y-.05,y+h*.5);box(g,0,b,.24,h*.45,y+h*.45,y+h)}}})}
  /** The mask of the rain god as on buildings of the Puuc, with its long hooked nose. */
  function rainmask(f,a,b,y,w,h,look){
    const part=(u,v0,v1,wide,d)=>box(f,a+d*w/2-.05,b+u*w,d*w+.1,wide*w,y+v0*h,y+v1*h)
    loose(look.skin,PLAIN,()=>{part(0,0,.16,.9,.1);part(0,.86,1,.96,.12);for(const s of [-1,1]){part(s*.24,.42,.78,.26,.1);part(s*.44,.2,.84,.1,.14)}})
    loose(look.high,PLAIN,()=>{for(const s of [-1,1])part(s*.24,.52,.68,.12,.17);for(const u of [-.24,-.08,.08,.24])part(u,.16,.32,.07,.12)})
    loose(look.trim,PLAIN,()=>{const p=spot(f);beam(p(a,b,y+.55*h),p(a+.42*w,b,y+.42*h),.13*w);beam(p(a+.42*w,b,y+.42*h),p(a+.6*w,b,y+.6*h),.11*w);beam(p(a+.6*w,b,y+.6*h),p(a+.5*w,b,y+.72*h),.09*w)})
  }
  /**
   * The forest of today over an area: its roof as a sheet of leaves and, on the website, every tree. free as in canopy; W(x, z): the ground, h: height
   * of the trees, step: their distance, rim: metres over which the sheet comes down to the land beyond, count: trees at the clearings where the website does not draw.
   */
  function woods(area,free,W,{h=20,step=15,size=12,rim=0,count=600,inks=['#4a672f','#567335','#3f5a2a','#66833f','#527038']}={}){
    const [x0,z0,x1,z1]=area,away=(x,z)=>Math.max(x0-x,x-x1,z0-z,z-z1),web=!!k.trees
    canopy(area,size,free,(x,z)=>W(x,z)+h*(web?.74:.98)*(rim?soft(rim,-20,away(x,z)):1),{hem:h*.25})
    if(web)for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step){const a=x+chance(x,z,1)*step*.45,b=z+chance(x,z,2)*step*.45,c=Math.abs(chance(x,z,4));if(free(a,b)>1&&away(a,b)<0)jungle(a,b,W(a,b)-.3,h*(.92+c*.42+(c>.93?.25:0)),inks[Math.floor(Math.abs(chance(x,z,5))*4.99)])}
    else for(let i=0,c=0;i<count*40&&c<count;i++){const x=x0+Math.abs(chance(i,81))*(x1-x0),z=z0+Math.abs(chance(i,82))*(z1-z0),d=free(x,z);if(d<1.5||d>16&&i%9)continue;c++;jungle(x,z,W(x,z)-.3,h*(1+Math.abs(chance(i,83))*.4),inks[i%5])}
  }
  /** A level floor of plaster over a ring that follows the ground H, in squares of `step` metres; own: how it is kept, see loose in kit.js. */
  function tiles(ring,ink,up=.12,step=12,kind=PLASTER,H=G,own=true){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),cut=(r,v,side,e)=>r.flatMap((p,i)=>{const q=r[(i+1)%r.length],a=(p[e]-v)*side,b=(q[e]-v)*side,t=a/(a-b);return [...a>=0?[p]:[],...a*b<0?[p.map((u,j)=>j===e?v:u+(q[j]-u)*t)]:[]]})
    k.using({ink,kind,loose:own},()=>{for(let x=Math.min(...xs);x<Math.max(...xs);x+=step)for(let z=Math.min(...zs);z<Math.max(...zs);z+=step){const r=cut(cut(cut(cut(ring,x,1,0),x+step,-1,0),z,1,1),z+step,-1,1);if(r.length>2)k.lid(r,(a,b)=>H(a,b)+up)}})
  }
  /** A person of the time: cotton, brown skin, noble ones with a cloak and long feathers. */
  function folk(person,x,z,turn,i,noble=false,y=G(x,z)+.16){
    const g=frame(x,z,turn);person(x,z,turn,{y,coat:['#efe6d2','#d8c39a','#a8452f','#e8dcc0','#4f7d6b','#efe6d2'][Math.abs(Math.round(i))%6],cloak:noble?'#c08a35':undefined,skin:'#8f5b3a',size:.92})
    if(noble)loose('#2f8262',CLOTH,()=>{for(let j=-3;j<=3;j++){const a=j*.32,p=(s,h)=>{const [u,v]=at(g,-.12-h*.18,Math.sin(a)*s);return [u,y+1.6+Math.cos(a)*s,v]};beam(p(.05,0),p(.75,1),.11,.03)}})
  }
  return {serpent,serpentColumn,chacmool,columns,merlons,rainmask,woods,tiles,folk,strip,jungle,plan,pyramid,stair,ruler,mask,comb,shrine,palace,court,stela,hut,palm,mound,way,floor,canopy,scroll,box:(f,a,b,l,w,y0,y1,o)=>box(f,a,b,l,w,y0,y1,o),paint,loose,spot,arc,CLOTH,PAVING,roll}
}
