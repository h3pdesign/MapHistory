import {frame,at,rect,arc,PLAIN,ASHLAR,WOOD,CLOTH,IRON,LEAVES,RUBBLE,DARK} from './kit.js'
import {kindOf} from '../trees.js'

// What stands, walks and grows around the castles. Everything here is loose: it is left out where the castle is cut open.
/** kit: the kit of kit.js; ground(x,z) gives the height of the land. */
export function props(k,ground){
  const loose=(next,draw)=>k.using({loose:true,...next},draw),{roll}=k
  /** A person of about 1.75 m. look: colour of the clothes, of the cloak, what the person carries. */
  function person(x,z,turn=roll()*360,{y=ground(x,z),coat='#7a6a52',cloak,cross,spear,shield,bow,helmet,size=1,skin='#c39a78'}={}){
    if(k.folk){k.folk.push({x,y,z,turn,coat,skin,span:k.span});return}
    const f=frame(x,z,turn),h=1.74*size,p=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,y+q*h,v]}
    loose({ink:'#4a3b2c',kind:CLOTH},()=>{for(const s of [-.06,.06])k.beam(p(0,s*h,0),p(0,s*h,.46),.13*size,.15*size)})
    loose({ink:coat,kind:CLOTH},()=>{k.cone(...at(f,0,0),.24*size,.17*size,y+.28*h,y+.62*h,8);k.cone(...at(f,0,0),.17*size,.2*size,y+.62*h,y+.82*h,8);for(const s of [-1,1])k.beam(p(0,s*.2*size,.8),p(.14*size,s*.25*size,.5),.1*size)})
    if(cloak)loose({ink:cloak,kind:CLOTH},()=>{const q=[[-.12,-.24,.83],[-.12,.24,.83],[-.34,.36,.1],[-.34,-.36,.1]].map(([a,b,c])=>p(a*size,b*size,c));k.quad(...q);k.quad(...[...q].reverse())})
    if(cross)loose({ink:'#f4efe2',kind:PLAIN},()=>{for(const [a,b] of [[[-.19,0,.74],[-.27,0,.45]],[[-.205,-.13,.63],[-.205,.13,.63]]])k.beam(p(...a),p(...b),.06)})
    loose({ink:helmet?'#8e9396':skin,kind:helmet?IRON:PLAIN},()=>{const c=at(f,.01,0);k.cone(...c,.05*size,.1*size,y+.82*h,y+.88*h,8);k.cone(...c,.1*size,.095*size,y+.88*h,y+.95*h,8);k.cone(...c,.095*size,helmet?.02:.05*size,y+.95*h,y+1.005*h,8)})
    if(spear)loose({ink:'#6d5233',kind:WOOD},()=>{k.beam(p(.24,.3,0),p(.2,.3,1.45),.045);k.using({ink:'#a9adad',kind:IRON},()=>k.cone(...at(f,.2,.3),.05,0,y+1.44*h,y+1.6*h,5))})
    if(shield)loose({ink:shield,kind:PLAIN},()=>{const q=[[.2,-.42,.76],[.26,-.16,.76],[.26,-.2,.44],[.24,-.3,.32],[.2,-.4,.46]].map(v=>p(...v));k.polygon(q);k.polygon([...q].reverse())})
    if(bow)loose({ink:'#5b4227',kind:WOOD},()=>{k.beam(p(.2,-.05,.72),p(.85,-.05,.74),.06);k.beam(p(.74,-.38,.74),p(.74,.28,.74),.045)})
  }
  function horse(x,z,turn=roll()*360,{y=ground(x,z),ink=['#6b4a2f','#3d2c20','#8a6b48','#b8ab98'][Math.floor(roll()*4)],saddle}={}){
    const f=frame(x,z,turn),p=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,y+q,v]}
    loose({ink,kind:CLOTH},()=>{
      k.beam(p(-.75,0,1.22),p(.7,0,1.25),.5,.62);k.beam(p(.6,0,1.4),p(1.12,0,1.95),.24,.42);k.beam(p(1.02,0,1.98),p(1.55,0,1.68),.2,.26)
      for(const [a,b] of [[-.62,.15],[-.62,-.15],[.58,.15],[.58,-.15]])k.beam(p(a,b,0),p(a*.97,b,1.05),.12,.16)
      k.beam(p(-.78,0,1.45),p(-1.02,0,.65),.1,.14)
    })
    if(saddle)loose({ink:saddle,kind:CLOTH},()=>k.beam(p(-.35,0,1.36),p(.25,0,1.38),.58,.5))
  }
  /** A round tree, a cypress, a fir or a bush; crown and spruce are plainer ones for woods. */
  function tree(x,z,{y=ground(x,z)-.2,h=5+roll()*4,kind='round',ink=['#5d6d3a','#6b7a42','#55683c','#74804a'][Math.floor(roll()*4)]}={}){
    const n=6,used={cypress:0,fir:0,spruce:0,bush:5,crown:1}[kind]??11
    // The website draws them with src/trees.js. The simple forms below are for Apple TV and for tests.
    if(k.plant({x,y,z,h:h*({cypress:1.15,bush:.72}[kind]??1),kind:kindOf(kind,x,z,h),ink},used))return
    if(['round','cypress','fir'].includes(kind))loose({ink:'#5d4a35',kind:WOOD},()=>k.cone(x,z,h*.035+.04,h*.02+.02,y,y+h*.5,5))
    loose({ink,kind:LEAVES},()=>{
      if(kind==='cypress'){k.cone(x,z,h*.05,h*.12,y+h*.08,y+h*.3,7);k.cone(x,z,h*.12,0,y+h*.3,y+h*1.15,7,{under:false});return}
      if(kind==='fir'){for(let i=0;i<4;i++)k.cone(x,z,h*(.21-i*.043),h*.015,y+h*(.16+i*.2),y+h*(.46+i*.19),7);return}
      if(kind==='spruce'){for(let i=0;i<3;i++)k.cone(x,z,h*(.2-i*.05),h*.01,y+h*(.08+i*.24),y+h*(.45+i*.27),6,{under:false});return}
      if(kind==='crown'){const r=h*(.22+roll()*.09),q=y+h*.5;k.cone(x,z,r*.7,r,q-h*.32,q,n,{under:false});k.cone(x,z,r,r*.62,q,q+h*.27,n,{under:false});k.cone(x,z,r*.62,0,q+h*.27,q+h*.42,n,{under:false});return}
      const blobs=kind==='bush'?2:4
      for(let i=0;i<blobs;i++){
        const a=roll()*6.3,d=h*(kind==='bush'?.25:.17)*(i?1:0),r=h*(kind==='bush'?.4:.24)*(.75+roll()*.45),cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d,cy=y+h*(kind==='bush'?.22:.62)+(i?(roll()-.3)*h*.2:0)
        k.cone(cx,cz,r*.6,r,cy-r*.75,cy-r*.05,n,{under:false});k.cone(cx,cz,r,r*.72,cy-r*.05,cy+r*.45,n,{under:false});k.cone(cx,cz,r*.72,0,cy+r*.45,cy+r*.85,n,{under:false})
      }
    })
  }
  function rock(x,z,r=.6+roll()*1.4,ink='#b7ab90'){
    const y=ground(x,z),n=6,low=arc(x,z,r,0,360,n).map(([a,b])=>[a+(roll()-.5)*r*.6,b+(roll()-.5)*r*.6]),t=roll()*.5+.4
    loose({ink,kind:PLAIN},()=>{k.solid(low.map(([a,b])=>[x+(a-x)*.62,z+(b-z)*.62]),y-r*.4,y+r*t,{out:r*.38,under:false})})
  }
  /** A banner on a pole. paint: colour of the cloth, mark: 'cross', 'lion' or none. */
  function banner(x,z,y,{h=7,wide=3,high=1.9,ink='#1d1b1b',mark,markInk='#f4efe2',turn=70}={}){
    const f=frame(x,z,turn)
    loose({ink:'#6d5233',kind:WOOD},()=>k.cone(x,z,.09,.05,y,y+h,6))
    const wave=u=>Math.sin(u*2.6)*.16*u,p=(u,v,o=0)=>{const [a,b]=at(f,u,wave(u)+o);return [a,y+h-.15-v-u*.07,b]}
    const cloth=(u0,u1,v0,v1,o)=>{for(let i=0;i<6;i++){const a=u0+(u1-u0)*i/6,b=u0+(u1-u0)*(i+1)/6,q=[p(a,v1,o),p(b,v1,o),p(b,v0,o),p(a,v0,o)];k.quad(...q);k.quad(...[...q].reverse())}}
    loose({ink,kind:CLOTH},()=>cloth(0,wide,0,high,0))
    if(mark==='cross')loose({ink:markInk,kind:CLOTH},()=>{for(const o of [.025,-.025]){cloth(0,wide,high*.42,high*.58,o);cloth(wide*.3,wide*.3+high*.16,0,high,o)}})
    if(mark==='disc')loose({ink:markInk,kind:CLOTH},()=>{for(const o of [.025,-.025])cloth(wide*.32,wide*.62,high*.28,high*.72,o)})
  }
  /** A round or a ridge tent. */
  function tent(x,z,{r=2.6,h=3.6,ink='#e3d6b8',trim='#a5533c',turn=roll()*360,ridge=false,pole}={}){
    const y=ground(x,z)-.15
    if(ridge){const f=frame(x,z,turn);loose({ink,kind:CLOTH},()=>k.roof(f,r*2.2,r*1.5,y+.2,h*.62,{over:0,gable:{ink,kind:CLOTH}}));return}
    loose({ink,kind:CLOTH},()=>{k.cone(x,z,r,r*.97,y,y+h*.42,12);k.cone(x,z,r*1.1,0,y+h*.42,y+h,12)})
    loose({ink:trim,kind:CLOTH},()=>k.cone(x,z,r*1.115,r*1.03,y+h*.38,y+h*.46,12,{under:false}))
    if(pole)banner(x,z,y+h-.3,{h:2.4,wide:1.3,high:.7,ink:pole})
  }
  /** A counterweight engine, its sling arm along the frame. arm: 0 cocked, 1 let go. */
  function trebuchet(x,z,turn,{size=1,arm=.1}={}){
    const y=ground(x,z),f=frame(x,z,turn),p=(a,b,q)=>{const [u,v]=at(f,a*size,b*size);return [u,y+q*size,v]}
    loose({ink:'#80613c',kind:WOOD},()=>{
      for(const s of [-1.5,1.5]){k.beam(p(-4.5,s,.25),p(4.5,s,.25),.4*size);k.beam(p(-3.2,s,.3),p(0,s,7),.36*size);k.beam(p(3.2,s,.3),p(0,s,7),.36*size);k.beam(p(-1.9,s,3.2),p(1.9,s,3.2),.24*size);k.beam(p(0,s,.3),p(0,s,7),.26*size)}
      for(const a of [-4,-1.4,1.4,4])k.beam(p(a,-1.9,.25),p(a,1.9,.25),.34*size)
      k.beam(p(0,-1.9,7.1),p(0,1.9,7.1),.34*size)
      const t=-.62+arm*2,c=Math.cos(t),s=Math.sin(t),e=d=>[-d*c,0,7.1+d*s]
      k.beam(p(...e(9.5)),p(...e(-2.8)),.38*size);k.beam(p(...e(-2.7)),p(e(-2.7)[0],0,e(-2.7)[2]-1.6),.16*size)
      const [u,,q]=e(-2.7);k.beam(p(u,-1,q-2.9),p(u,1,q-2.9),1.9*size,2.4*size)
    })
    loose({ink:'#a99d86',kind:RUBBLE},()=>{for(let i=0;i<9;i++){const [u,v]=at(f,(3+(i%3)*.75)*size,(3.2+Math.floor(i/3)*.7)*size),b=ground(u,v);k.cone(u,v,.18,.33,b,b+.26,7);k.cone(u,v,.33,.12,b+.26,b+.58,7)}})
  }
  /** A shed of posts with a sloping roof against a wall, from a to b, `deep` metres to the right of that line. */
  function lean([ax,az],[bx,bz],deep,y,low=2.4,high=3.6,{ink='#a9643f',kind=3,every=3.4}={}){
    const l=Math.hypot(bx-ax,bz-az),f=frame((ax+bx)/2,(az+bz)/2,Math.atan2(bx-ax,-(bz-az))*180/Math.PI),p=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,q,v]},n=Math.max(1,Math.round(l/every))
    loose({ink:'#6f5335',kind:WOOD},()=>{for(let i=0;i<=n;i++){const a=-l/2+l*i/n;k.beam(p(a,deep-.2,y),p(a,deep-.2,y+low),.22);k.beam(p(a,0,y+high-.12),p(a,deep+.3,y+low-.1),.16)}k.beam(p(-l/2,deep-.2,y+low),p(l/2,deep-.2,y+low),.2)})
    loose({ink,kind},()=>{const s=Math.hypot(deep+.4,high-low),q=[p(-l/2-.2,deep+.4,y+low-.05),p(l/2+.2,deep+.4,y+low-.05),p(l/2+.2,0,y+high),p(-l/2-.2,0,y+high)];k.quad(...q,[[0,0],[l,0],[l,s],[0,s]]);const u=q.map(([a,b,c])=>[a,b-.14,c]).reverse();k.quad(...u)})
  }
  function barrel(x,z,y=ground(x,z)){loose({ink:'#7d5a36',kind:WOOD},()=>{k.cone(x,z,.27,.35,y,y+.42,10);k.cone(x,z,.35,.27,y+.42,y+.86,10)});loose({ink:'#4b4b4b',kind:IRON},()=>{for(const h of [.2,.64])k.cone(x,z,.335,.34,y+h,y+h+.05,10,{under:false})})}
  function well(x,z,y=ground(x,z)){
    k.solid(arc(x,z,1.1,0,360,16),y-.2,y+.85);loose({ink:'#20262a',kind:DARK},()=>k.lid(arc(x,z,.8,0,360,16),y+.86))
    loose({ink:'#6d5233',kind:WOOD},()=>{for(const s of [-1.05,1.05])k.beam([x+s,y,z],[x+s,y+2.6,z],.16);k.beam([x-1.2,y+2.3,z],[x+1.2,y+2.3,z],.18);k.beam([x,y+1.3,z],[x,y+2.3,z],.03)})
  }
  function cart(x,z,turn=roll()*360,y=ground(x,z)){
    const f=frame(x,z,turn),p=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,y+q,v]}
    loose({ink:'#83623d',kind:WOOD},()=>{k.beam(p(-1.2,0,.85),p(1.2,0,.85),1.2,.1);for(const s of [-.6,.6]){k.beam(p(-1.2,s,1.1),p(1.2,s,1.1),.07,.45);k.beam(p(1.2,s*.7,.85),p(3,s*.7,.6),.08);const n=12;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;k.beam(p(Math.cos(a)*.6,s*1.2,.6+Math.sin(a)*.6),p(Math.cos(b)*.6,s*1.2,.6+Math.sin(b)*.6),.08);if(i%2)k.beam(p(0,s*1.2,.6),p(Math.cos(a)*.6,s*1.2,.6+Math.sin(a)*.6),.05)}}})
  }
  /** Poles, ledgers and boards along a wall from a to b, `deep` metres to the right of that line. */
  function scaffold([ax,az],[bx,bz],y0,y1,deep=1.5){
    const l=Math.hypot(bx-ax,bz-az),f=frame((ax+bx)/2,(az+bz)/2,Math.atan2(bx-ax,-(bz-az))*180/Math.PI),p=(a,b,q)=>{const [u,v]=at(f,a,b);return [u,q,v]},n=Math.max(1,Math.round(l/2.6))
    loose({ink:'#8f7047',kind:WOOD},()=>{
      for(let i=0;i<=n;i++){const a=-l/2+l*i/n;k.beam(p(a,deep,y0),p(a,deep,y1+1.1),.13)}
      for(let y=y0+2;y<=y1;y+=2){k.beam(p(-l/2-.3,deep,y),p(l/2+.3,deep,y),.11);for(let i=0;i<=n;i++){const a=-l/2+l*i/n;k.beam(p(a,-.1,y),p(a,deep+.2,y),.1)}k.beam(p(-l/2,deep*.55,y+.09),p(l/2,deep*.55,y+.09),deep*.8,.06)}
    })
  }
  /** A crane with a treadwheel, at the height y. */
  function crane(x,z,y,turn=0,size=1){
    const f=frame(x,z,turn),p=(a,b,q)=>{const [u,v]=at(f,a*size,b*size);return [u,y+q*size,v]}
    loose({ink:'#84663f',kind:WOOD},()=>{
      for(const s of [-1,1]){k.beam(p(-2,s,.15),p(2,s,.15),.24);k.beam(p(-1.6,s,.2),p(0,s,3.4),.2);k.beam(p(1.6,s,.2),p(0,s,3.4),.2)}
      k.beam(p(0,0,0),p(0,0,6),.3);k.beam(p(-1.6,0,5),p(4.4,0,7.4),.24);k.beam(p(0,0,3.6),p(2.6,0,6.6),.18)
      const n=14;for(const s of [-.55,.55])for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;k.beam(p(-1.1+Math.cos(a)*1.7,s,2+Math.sin(a)*1.7),p(-1.1+Math.cos(b)*1.7,s,2+Math.sin(b)*1.7),.13);if(i%2)k.beam(p(-1.1,s,2),p(-1.1+Math.cos(a)*1.7,s,2+Math.sin(a)*1.7),.08)}
      for(let i=0;i<n;i++){const a=i/n*6.283;k.beam(p(-1.1+Math.cos(a)*1.7,-.55,2+Math.sin(a)*1.7),p(-1.1+Math.cos(a)*1.7,.55,2+Math.sin(a)*1.7),.3,.05)}
      k.beam(p(4.4,0,7.4),p(4.4,0,1.6),.05)
    })
    loose({ink:'#b9ad95',kind:PLAIN},()=>k.beam(p(4.4,-.5,1.2),p(4.4,.5,1.2),.8,.7))
  }
  /** Blocks ready for the masons. */
  function blocks(x,z,n=12,y=ground(x,z),ink='#b9ad95'){const f=frame(x,z,roll()*360);for(let i=0;i<n;i++)loose({ink,kind:PLAIN},()=>{const c=at(f,(i%4)*.95+roll()*.1,Math.floor(i/4)%2*.8);k.solid(rect(frame(...c,f.turn+roll()*8),.82,.6),y+Math.floor(i/8)*.44-.02,y+Math.floor(i/8)*.44+.42)})}
  function boat(x,z,y,turn=0,{long=6,sail}={}){
    const f=frame(x,z,turn),ring=s=>[[-.5,-.12],[-.3,-.2],[.15,-.2],[.5,0],[.15,.2],[-.3,.2],[-.5,.12]].map(([a,b])=>at(f,a*long*s,b*long*s))
    loose({ink:'#5e4730',kind:WOOD},()=>k.solid(ring(1),y-.3,y+long*.09,{out:-long*.05}));loose({ink:'#3a2b1d',kind:WOOD},()=>k.lid(ring(.86),y+long*.092))
    if(sail)loose({ink:'#6d5233',kind:WOOD},()=>{const [u,v]=at(f,.06*long,0);k.beam([u,y,v],[u,y+long*.95,v],.14);k.using({ink:sail,kind:CLOTH},()=>{const c=[[-.27,.3],[.27,.3],[.3,.88],[-.3,.88]].map(([b,h])=>{const [p,q]=at(f,.06*long+(h<.5?.35:0),b*long);return [p,y+h*long,q]});k.quad(...c);k.quad(...[...c].reverse())})})
  }
  return {scaffold,crane,blocks,boat,person,horse,tree,rock,banner,tent,trebuchet,lean,barrel,well,cart,loose}
}
