import {F,front,spot} from './timber.js'
import {roofer} from './roofs.js'
import {arc,DARK,outline,PLAIN,PLASTER,SLATE as slateKind,TILES} from './kit.js'

// Walls, windows, roofs and gables of the Renaissance that several German castles share.
/** m: what carpenter() gives; wall, trim, tile, slate: the usual colours; pale: colours of frames that carry white bars; under: how far a wall reaches into the ground. */
export function scrollwork(k,m,ground,{wall:WHITE='#ebe6da',trim:OCHRE='#d9bd80',tile:TILE='#b15d42',slate:SLATE='#4d525a',pale=[],roofs={}}={}){
  const {pane,loose,block,arch}=m,R=roofer(k,m,{ink:SLATE,...roofs}),{up}=R
  const u=(o,draw)=>k.using(o,draw),item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z],sides=ring=>ring.map((q,i)=>F(q,ring[(i+1)%ring.length]))
  const low=f=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.4))))-1.6
  const wall=(f,y1,ops=[],{ink=WHITE,kind=PLASTER,y0=low(f)}={})=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  const roof=(list,ink=TILE)=>u({ink,kind:ink===TILE?TILES:slateKind,loose:'roof'},()=>list.forEach(q=>q.length===4?(up([q[0],q[1],q[2]]),up([q[0],q[2],q[3]])):up(q)))
  /** The same windows in every place of a grid. */
  const light=o=>pale.includes(o?.ink)?['#e8e4d8']:[],grid=(f,us,ys,w,h,{bars=[2,4],...o}={})=>ys.flatMap(y=>us.flatMap(c=>pane(f,c,y,w,h,{bars:[...bars,...light(o)],...o})))
  const some=(f,list,o)=>list.flatMap(([c,y,w=1,h=1.3,n=1])=>pane(f,c,y,w,h,{bars:[2,3,...light(o)],n,...o})),even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
  const quoins=(f,y0,y1,at=[0,1],ink=OCHRE,s=.62)=>loose(ink,PLAIN,()=>{for(const e of at)for(let y=y0,i=0;y<y1-.3;y+=s,i++){const w=i%2?.8:.5;e?block(f,f.long-w,f.long+.03,y,y+s,.04):block(f,-.03,w,y,y+s,.04)}})
  const eaves=(f,y,{ink='#c9b58c',a=0,b=f.long,h=.35}={})=>loose(ink,PLAIN,()=>{block(f,a-.05,b+.05,y-h,y-.12,.14);block(f,a-.1,b+.1,y-.12,y+.04,.26)})
  const band=(f,y,ink,h=.22,o=.1,a=0,b=f.long)=>loose(ink,PLAIN,()=>block(f,a,b,y,y+h,o))
  /** A window under a pointed or round arch with a moulded frame. */
  const gothic=(f,c,y,w,h,{kind='pointed',ink=OCHRE,back='pane',deep=.4,rim=.26}={})=>{const big=outline(kind,w+rim*2,h+rim),ring=outline(kind,w,h),e=ring.length,q=(r,o)=>spot(f,c+r[0],o,y+r[1]);loose(ink,PLAIN,()=>{for(let i=1;i<e;i++){const j=(i+1)%e;k.quad(q(big[i],.06),q(big[j],.06),q(ring[j],.06),q(ring[i],.06));k.quad(q(big[j],.06),q(big[i],.06),q(big[i],0),q(big[j],0))}if(back==='pane'){block(f,c-.03,c+.03,y,y+h-w*.4,-.2,-.27);for(let v=y+.7;v<y+h-w*.5;v+=.7)block(f,c-w/2,c+w/2,v,v+.05,-.2,-.26)}});return [[f.at(c),y,kind,w,h,deep,back]]}
  const hole=(f,c,y,r,ink=OCHRE)=>{loose(ink,PLAIN,()=>arch(f,c,y,y,r,.14,.06,12,0,360));loose('#2b2a2a',DARK,()=>k.polygon(Array.from({length:12},(_,i)=>spot(f,c+Math.cos(i/12*6.283)*r,.02,y+Math.sin(i/12*6.283)*r))))}
  /** An eyebrow dormer: y its sill on a slope from the eaves e to the ridge t over run metres. */
  const brow=(f,c,y,[e,t,run],w=1.5,h=.85,ink=TILE)=>{const o=v=>.3-(v-e)/(t-e)*run,n=8,H=s=>h*Math.cos(s*Math.PI/2)**2,q=(s,d)=>{const v=y+H(s);return d?spot(f,c+s*w,o(v+.06),v+.06):spot(f,c+s*w,o(y)+.12,v)}
    loose('#2f2b29',DARK,()=>k.polygon([...[-.62,-.4,-.2,0,.2,.4,.62].map(s=>spot(f,c+s*w,o(y)+.02,y+H(s)-.05)),spot(f,c+.62*w,o(y)+.02,y+.02),spot(f,c-.62*w,o(y)+.02,y+.02)].reverse()))
    loose('#ded6c4',PLAIN,()=>{block(f.part(0,f.long,o(y)),c-.3,c+.3,y+.1,y+.14,.06);k.beam(spot(f,c,o(y)+.05,y),spot(f,c,o(y)+.05,y+h*.9),.05,.04)})
    u({ink,kind:TILES,loose:true},()=>{for(let i=0;i<n;i++){const a=-1+2*i/n,b=a+2/n;up([q(a),q(b),q(b,1),q(a,1)])}})}
  /** A small box dormer with a lean roof. */
  const box=(f,c,y,[e,t,run],w=.8,h=.8,ink=TILE)=>{const o=v=>.2-(v-e)/(t-e)*run;loose('#3a3431',DARK,()=>block(f.part(0,f.long,o(y)),c-w/2,c+w/2,y,y+h,.12,-.6));roof([[spot(f,c-w/2-.15,o(y)+.35,y+h),spot(f,c+w/2+.15,o(y)+.35,y+h),spot(f,c+w/2+.15,o(y+h+.5),y+h+.5),spot(f,c-w/2-.15,o(y+h+.5),y+h+.5)]],ink)}
  const stack=(x,z,y0,y1,s=.5,turn=20,ink='#a9634b')=>{u({ink,kind:PLASTER,loose:'roof'},()=>k.solid(arc(x,z,s,turn,turn+360,4).reverse(),y0,y1));loose('#6b625a',PLAIN,()=>k.solid(arc(x,z,s*1.2,turn,turn+360,4).reverse(),y1,y1+.12))}
  /** A gable wall between its shoulders with a coping, seen from both sides. */
  const gable=(f,[a,ya],[c,yc],[b,yb],ops=[],{ink=WHITE,trim='#d8d0bf',base=Math.min(ya,yb),w=.42,back=true,out=0}={})=>{const ring=[[a,base],[b,base],[b,yb],[c,yc],[a,ya]].filter((q,i,r)=>{const o=r.at(i-1);return q[0]!==o[0]||q[1]!==o[1]});u({ink,kind:PLASTER},()=>{front(k,f,ring,ops,out);if(back)front(k,F(f.at(f.long,-.45),f.at(0,-.45)),ring.map(([v,y])=>[f.long-v,y]).reverse(),[])});loose(trim,PLAIN,()=>{k.beam(spot(f,a-.05,-.2+out,ya+.02),spot(f,c,-.2+out,yc+.05),w+.2,.18);k.beam(spot(f,c,-.2+out,yc+.05),spot(f,b+.05,-.2+out,yb+.02),w+.2,.18)})}
  const obelisk=(f,c,y,h=1.2,o=-.2,ink=OCHRE)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c,o),t=f.turn??0;k.solid(arc(x,z,.27,45,405,4).reverse(),y,y+.3);k.cone(x,z,.2,.04,y+.3,y+h,4)})
  const ball=(f,c,y,o=-.2,ink=OCHRE)=>loose(ink,PLAIN,()=>{const [x,z]=f.at(c,o);k.cone(x,z,.13,.13,y,y+.25,6);k.cone(x,z,.14,.3,y+.25,y+.45,8);k.cone(x,z,.3,.12,y+.45,y+.78,8)})
  /** A Renaissance gable: storeys [half width, foot, top] with cornices, pilasters and scrolls, and a pediment on top. */
  const tiers=(f,c,list,{ink=WHITE,trim=OCHRE,ops=[],thick=.55,peak=1.4,round=false,ends=obelisk,posts=true}={})=>{
    list.forEach(([w,y0,y1],i)=>{u({ink,kind:PLASTER},()=>k.solid([f.at(c-w),f.at(c+w),f.at(c+w,-thick),f.at(c-w,-thick)],y0,y1,{openings:ops.filter(q=>q[1]>=y0&&q[1]<y1)}))
      loose(trim,PLAIN,()=>{block(f,c-w-.18,c+w+.18,y1-.24,y1,.2,-thick-.1);block(f,c-w-.06,c+w+.06,y1-.4,y1-.24,.1);if(posts)for(const s of [-1,1])block(f,c+s*(w-.2)-.2,c+s*(w-.2)+.2,y0,y1-.24,.07)})
      const n=list[i+1];if(!n)return;const g=w-n[0],h=Math.min(n[2]-n[1],g*1.25);ends(f,c-w+.15,y1);ends(f,c+w-.15,y1)
      if(g>.7)for(const s of [-1,1]){const e=[[n[0],n[1]],[w-.35,n[1]],...[0,1,2,3,4].map(j=>{const t=j/4*Math.PI/2;return [n[0]+(g-.35)*(1-Math.sin(t)),n[1]+h*(1-Math.cos(t))*.95+.12]})],q=(o,r)=>r.map(([v,y])=>spot(f,c+s*v,o,y));loose(ink,PLASTER,()=>{k.polygon(s>0?q(-.08,e):q(-.08,e).reverse());k.polygon(s>0?q(-.36,e).reverse():q(-.36,e))});loose(trim,PLAIN,()=>{for(let j=2;j<e.length-1;j++)k.beam(spot(f,c+s*e[j][0],-.22,e[j][1]),spot(f,c+s*e[j+1][0],-.22,e[j+1][1]),.4,.16)})}
    })
    const [w,,y]=list.at(-1),r=round?Array.from({length:11},(_,i)=>[Math.cos(i*Math.PI/10)*w,y+Math.sin(i*Math.PI/10)*peak]):[[w,y],[0,y+peak],[-w,y]],q=o=>r.map(([v,h])=>spot(f,c+v,o,h));u({ink,kind:PLASTER},()=>{k.polygon(q(0));k.polygon(q(-thick).reverse())});loose(trim,PLAIN,()=>{for(let i=1;i<r.length;i++)k.beam(spot(f,c+r[i-1][0],-thick/2,r[i-1][1]),spot(f,c+r[i][0],-thick/2,r[i][1]),thick+.24,.2)});ends(f,c,y+peak,1.3)
  }
  return {...R,u,item,P,sides,low,wall,roof,grid,some,even,quoins,eaves,band,gothic,hole,brow,box,stack,gable,obelisk,ball,tiers}
}
