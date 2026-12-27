import {tint,mix,PAINT,DECK,WINDOWS,CLOTH,WOOD,METAL} from './modelKit.js'
import {namedAll} from './partMarks.js'

// Fittings of the steamers in src/linerModels.js: boats and davits, ventilators, winches, hatches, funnels, anchors, people.
// Sizes are metres. `s` is the side of the ship, 1 to starboard and -1 to port.
export const white='#f4f1e8',black='#1b1d20',buff='#d9a95c',red='#b9331f',teak='#8a5530',gilt='#d8ad4a',deckWood=tint('#b98f5c')
export const iron=tint('#3d4145'),glass=[.028,.04,.052],rope=[.045,.034,.024],wire=[.3,.29,.27],railing=[.6,.58,.53]
const turn=2*Math.PI

export function partsOf(kit){
  const painted=(colour,draw,kind=PAINT)=>kit.using({kind,colour:typeof colour==='string'?tint(colour):colour},draw)
  const metal=(draw,colour=iron)=>painted(colour,draw,METAL),brass=draw=>painted('#c79a3a',draw,METAL)
  /** A ring or hoop lying flat. */
  const hoop=(x,y,z,a,b,r,n=16)=>kit.bar(Array.from({length:n+1},(_,i)=>[x+a*Math.cos(i/n*turn),y,z+b*Math.sin(i/n*turn)]),r,4)
  /** Ventilator with a round mouth. way: 1 forward, -1 aft. */
  function cowl(x,y,z,r,h,{colour=white,mouth='#a5331f',way=1}={}){
    const bend=r*1.5,at=(grow,from)=>(u,v)=>{
      const t=mix(from,1,v),a=t*Math.PI/2,w=u*turn,q=r*grow*(1+.75*t*t),up=q*Math.cos(w),side=q*Math.sin(w)
      return [x+way*(bend*(1-Math.cos(a))-up*Math.cos(a)+(t===1?0:0)),y+h+bend*Math.sin(a)+up*Math.sin(a),z+side]
    }
    painted(colour,()=>{kit.tube(x,z,r,r,y,y+h,{n:10,lid:false});kit.sheet(12,5,at(1,0));kit.tube(x,z,r*1.18,r*1.18,y,y+r*.35,{n:10})})
    painted(mouth,()=>{kit.sheet(12,3,at(.93,.35));kit.face(Array.from({length:10},(_,i)=>{const w=i/10*turn;return [x+way*bend*.62,y+h+bend*.72+r*1.05*Math.cos(w),z+r*1.05*Math.sin(w)]}),null,[way,0,0])})
  }
  /** Low ventilator with a cap. */
  const mushroom=(x,y,z,r,h=r*2.4,colour=white)=>painted(colour,()=>{kit.tube(x,z,r*.6,r*.6,y,y+h,{n:8,lid:false});kit.tube(x,z,r,r,y+h,y+h+r*.45,{n:10,taper:.55})})
  /** Bollards in a pair along the ship. */
  const bollards=(x,y,z,r)=>metal(()=>{kit.box(x,y,z,r*7,r*.4,r*2.6);for(const d of [-1,1]){kit.tube(x+d*r*2,z,r*.8,r*.8,y,y+r*3.2,{n:8});kit.tube(x+d*r*2,z,r,r,y+r*2.8,y+r*3.3,{n:8})}})
  const capstan=(x,y,z,r)=>{metal(()=>{kit.tube(x,z,r*1.25,r*1.25,y,y+r*.3,{n:12});kit.tube(x,z,r,r,y+r*.3,y+r*1.7,{n:12,taper:.68,lid:false});kit.tube(x,z,r*.68,r*.68,y+r*1.7,y+r*2.1,{n:12,taper:1.45})});brass(()=>kit.tube(x,z,r*.5,r*.5,y+r*2.1,y+r*2.2,{n:10}))}
  /** Steam winch for the derricks. */
  const winch=(x,y,z,k=1)=>metal(()=>{kit.box(x,y,z,1.9*k,.2*k,1.8*k);for(const s of [1,-1]){kit.box(x,y+.2*k,z+s*.62*k,1.5*k,.8*k,.12*k,{cut:.2*k});kit.spar([x+.7*k,y+.55*k,z+s*.75*k],[x-.6*k,y+.4*k,z+s*.75*k],.16*k,.12*k,6);kit.spar([x-.1*k,y+.75*k,z+s*.68*k],[x-.1*k,y+.75*k,z+s*1.25*k],.2*k,.3*k,8)}kit.spar([x-.1*k,y+.75*k,z-.6*k],[x-.1*k,y+.75*k,z+.6*k],.34*k,.34*k,10)})
  /** Cargo hatch under its tarpaulin, with battens and wedges. */
  function hatch(x,y,l,w){
    painted('#7d6b4d',()=>kit.box(x,y,0,l,.75,w));painted('#8b8468',()=>kit.box(x,y+.75,0,l+.08,.1,w+.08))
    painted('#5a5444',()=>{for(let i=1;i<6;i++)kit.box(x-l/2+l*i/6,y+.85,0,.07,.03,w);for(const s of [1,-1]){kit.box(x,y+.42,s*(w/2+.05),l,.1,.05);kit.box(x+s*(l/2+.05),y+.42,0,.05,.1,w)}})
  }
  /** Skylight with sloping panes. */
  function skylight(x,y,l,w,h=1.1,colour=white){
    painted(colour,()=>{kit.box(x,y,0,l,h*.45,w);for(const e of [1,-1])kit.face([[x+e*l/2,y+h*.45,-w/2],[x+e*l/2,y+h*.45,w/2],[x+e*l/2,y+h,0]],null,[e,0,0]);kit.box(x,y+h-.06,0,l+.1,.1,.22)})
    metal(()=>{for(const s of [1,-1])kit.face([[x-l/2,y+h*.45,s*w/2],[x+l/2,y+h*.45,s*w/2],[x+l/2,y+h,0],[x-l/2,y+h,0]],null,[0,1,s])},glass)
    painted(colour,()=>{const n=Math.max(2,Math.round(l/.9));for(let i=0;i<=n;i++)for(const s of [1,-1])kit.spar([x-l/2+l*i/n,y+h*.47,s*w/2],[x-l/2+l*i/n,y+h+.02,0],.045,.045,4)})
  }
  /** Oval or round glass dome over a stairway. */
  const dome=(x,y,a,b,h)=>{painted(white,()=>kit.tube(x,0,a*1.08,b*1.08,y,y+.5,{n:20}));metal(()=>kit.sheet(20,4,(u,v)=>[x+a*Math.cos(u*turn)*Math.cos(v*1.5),y+.5+h*Math.sin(v*1.5),b*Math.sin(u*turn)*Math.cos(v*1.5)]),[.1,.13,.15]);painted(white,()=>{for(let i=0;i<10;i++){const w=i/10*turn;kit.bar([0,.5,1].map(v=>[x+a*Math.cos(w)*Math.cos(v*1.5)*1.01,y+.5+h*Math.sin(v*1.5)*1.01,b*Math.sin(w)*Math.cos(v*1.5)*1.01]),.05,4)}})}
  const bench=(x,y,z,l=1.8,s=1)=>painted(teak,()=>{kit.box(x,y+.4,z,l,.06,.45);kit.box(x,y+.46,z-s*.22,l,.42,.05);for(const d of [-.4,.4])kit.box(x+d*l,y,z,.06,.4,.4)},WOOD)
  const deckChair=(x,y,z,s)=>painted('#a87545',()=>{kit.face([[x-.25,y+.32,z],[x+.25,y+.32,z],[x+.25,y+.3,z+s*.95],[x-.25,y+.3,z+s*.95]],null,[0,1,0]);kit.face([[x-.25,y+.32,z],[x+.25,y+.32,z],[x+.25,y+.95,z-s*.45],[x-.25,y+.95,z-s*.45]],null,[0,1,s]);kit.box(x,y,z+s*.7,.5,.3,.05);kit.box(x,y,z-s*.1,.5,.3,.05)})
  const coats=['#26303f','#4a3a2c','#7a2f2a','#d9d0bb','#51606b','#2b2b2e','#6f6a4a'],hats=['#1f1f22','#cdbb92','#3a2d22','#f0ead8']
  /** A small figure as a measure. crew: dark blue with a white cap. */
  function person(x,y,z,k=0,crew){
    painted(crew?'#1d2b44':coats[k%7],()=>{kit.tube(x,z,.15,.21,y+.02,y+1.42,{taper:.85,n:6})});painted('#c1865c',()=>kit.tube(x,z,.1,.1,y+1.42,y+1.66,{n:6}));painted(crew?'#f4f1e8':hats[k%4],()=>kit.tube(x,z,.15,.15,y+1.62,y+1.76,{n:6,taper:.75}))
  }
  /** Life ring on a rail. */
  const ring=(x,y,z)=>painted('#e9e4d6',()=>kit.bar(Array.from({length:11},(_,i)=>[x+.33*Math.cos(i/10*turn),y+.33*Math.sin(i/10*turn),z]),.08,5))
  /** A ship's boat under its cover. */
  function boat(x,y,z,l,{colour=white,cover='#d5c9ad',motor}={}){
    const w=l*.3,h=l*.13,at=(u,v)=>{const q=u*2-1,f=Math.sqrt(Math.max(0,1-Math.abs(q)**2.5)),g=v*Math.PI;return [x+q*l/2*(1-.05*Math.sin(g)),y+h*(1+.32*q*q)-Math.sin(g)**.8*h*(.35+.65*f)*(f?1:0),z-Math.cos(g)*w/2*f]}
    painted(colour,()=>kit.sheet(12,8,at))
    if(motor)painted(cover,()=>kit.sheet(10,5,(u,v)=>{const a=at(.03+u*.94,0),b=at(.03+u*.94,1);return [a[0],a[1]+Math.sin(v*Math.PI)*h*.62*Math.sin(Math.PI*Math.min(1,.12+u*.8))**.4,mix(a[2],b[2],v)]}))
    else painted(cover,()=>kit.sheet(10,4,(u,v)=>{const a=at(.02+u*.96,0),b=at(.02+u*.96,1);return [a[0],a[1]+.02+Math.sin(v*Math.PI)*h*.3,mix(a[2],b[2],v)]}))
    painted(teak,()=>{for(const v of [0,1])kit.bar(Array.from({length:9},(_,i)=>at(.01+i/8*.98,v)),.055,4)})
    for(const v of [.12,.88])for(let i=1;i<9;i++)kit.line(at(i/10,v),at((i+1)/10,v),[.35,.33,.28])
  }
  /** Boat with davits: radial (curved iron bars), welin (quadrants of 1910) or gravity (tracks of the 1930s). y: deck, edge: side of the deck. */
  function lifeboat(x,y,s,edge,l,kind,look={}){
    const arm=look.arm||'#e9e2d0'
    if(kind==='slung'){ // under the deck above
      const z=s*(edge-l*.1),look2={cover:'#d2622c',...look};boat(x,y+1.05,z,l,{motor:true,...look2});painted(arm,()=>{for(const d of [-.4,.4]){kit.box(x+d*l,y+3.6,z-s*l*.08,.35,.3,l*.42);kit.spar([x+d*l,y+3.6,z],[x+d*l,y+1.9,z],.07,.07,4)}})
    }else if(kind==='gravity'){
      const z=s*(edge-l*.16),up=y+2.7;boat(x,up,z,l,{motor:true,...look})
      painted(arm,()=>{for(const d of [-.31,.31]){kit.bar([[x+d*l,y,z-s*l*.3],[x+d*l,up-.25,z-s*l*.2],[x+d*l,up-.35,z+s*l*.02],[x+d*l,y+1.5,z+s*l*.15]],.13,4);kit.bar([[x+d*l,up-.3,z-s*l*.21],[x+d*l,up+l*.17,z-s*l*.17],[x+d*l,up+l*.25,z-s*.1]],.15,4);kit.spar([x+d*l,y,z+s*l*.14],[x+d*l,y+1.6,z+s*l*.14],.09,.09,4)}})
    }else if(kind==='welin'){
      const z=s*(edge-l*.17);boat(x,y+.62,z,l,look)
      painted(arm,()=>{for(const d of [-.4,.4]){kit.box(x+d*l,y,z,.35,.5,l*.3,{cut:.05});kit.bar([[x+d*l,y+.5,z-s*l*.12],[x+d*l,y+1.7,z-s*l*.17],[x+d*l,y+2.7,z-s*l*.1],[x+d*l,y+3,z]],t=>.17-.07*t,5);kit.face(Array.from({length:7},(_,i)=>{const a=i/6*Math.PI*.55;return [x+d*l+.1,y+.4+.75*Math.sin(a),z-s*(l*.16-.75*Math.cos(a))]}),null,[1,0,0])}})
      for(const d of [-.4,.4])kit.line([x+d*l,y+3,z],[x+d*l*.9,y+1.9,z],rope)
    }else{
      const z=s*(edge-l*.1);boat(x,y+.85,z,l,look)
      painted(arm,()=>{for(const d of [-.36,.36])kit.bar([[x+d*l,y-.1,z+s*l*.1],[x+d*l,y+1.8,z+s*l*.1],[x+d*l,y+2.7,z+s*l*.075],[x+d*l*.98,y+3.1,z+s*l*.01]],t=>.1-.03*t,5);for(const d of [-.25,.25])kit.box(x+d*l,y,z,.16,.75,l*.2)})
      for(const d of [-.36,.36]){kit.line([x+d*l*.98,y+3.1,z+s*l*.01],[x+d*l*.95,y+2.15,z],rope);kit.line([x+d*l*.98,y+3.1,z+s*l*.01],[x+d*l*1.35,y+.4,z+s*l*.1],rope)}
      kit.line([x-.36*l,y+3.05,z+s*l*.02],[x+.36*l,y+3.05,z+s*l*.02],rope)
    }
  }
  /** Girder davits of 1914: two lattice arms that swing over the side, with six boats stacked below. */
  function gantry(x,y,s,edge){
    const z=s*(edge-1.6);for(const d of [-1,1]){const u=x+d*6.2;lattice([u,y,z],[u,y+9.5,z-s*3],.75,.13,7);lattice([u,y+9.5,z-s*3],[u,y+13,z+s*1.2],.6,.12,4);painted(white,()=>kit.box(u,y,z,2.6,.7,2.6,{cut:.3}));kit.line([u,y+13,z+s*1.2],[u-d*2,y+4.4,z-s*2.6],wire)}
    painted(white,()=>kit.spar([x-6.2,y+9.5,z-s*3],[x+6.2,y+9.5,z-s*3],.16,.16,6));for(let i=0;i<2;i++)for(let k=0;k<3;k++)boat(x,y+.9+k*1.35,z-s*(2.4+i*3),9.2,{cover:k===2?'#d5c9ad':white})
  }
  /** Anchor in its pipe: without a stock, or an old one with a stock that hangs from the cathead. */
  function anchor([x,y,z],s,r,old){
    metal(()=>{
      if(old){kit.spar([x,y+r*3,z+s*r*.6],[x-r*.3,y-r*4,z+s*r*.6],r*.35,r*.42,6);kit.bar([-1,-.7,0,.7,1].map(q=>[x-r*.3+q*r*2.4,y-r*4+q*q*r*1.5,z+s*r*.6]),t=>r*(.3+.15*Math.sin(t*Math.PI)),5)}
      else{kit.ball(x,y+r*.4,z,r*1.5,r*1.3,r*.45,10);kit.box(x,y-r*3,z+s*r*.35,r*.8,r*3.2,r*.6);kit.box(x,y-r*3.6,z+s*r*.4,r*3.1,r*.95,r*.95,{cut:r*.2});for(const d of [1,-1])kit.spar([x+d*r*1.35,y-r*3.2,z+s*r*.55],[x+d*r*1.75,y-r*.9,z+s*r*.4],r*.42,r*.1,5)}
    })
    if(old)painted('#5b3a22',()=>kit.spar([x-r*2.4,y+r*2.4,z+s*r*.6],[x+r*2.4,y+r*2.4,z+s*r*.6],r*.4,r*.4,6),WOOD)
  }
  /** Lattice between two places, for masts, cranes and booms. */
  function lattice(a,b,w,r,n=8,colour=white){painted(colour,()=>{const p=(t,i,j)=>a.map((v,k)=>mix(v,b[k],t)+(k===0?i*w*(1-.5*t):k===2?j*w*(1-.5*t):0)),corners=[[1,1],[1,-1],[-1,-1],[-1,1]];corners.forEach(([i,j],c)=>{const [k,l]=corners[(c+1)%4];kit.spar(p(0,i,j),p(1,i,j),r,r*.8,4);for(let q=0;q<n;q++)kit.spar(p(q/n,...(q%2?[i,j]:[k,l])),p((q+1)/n,...(q%2?[k,l]:[i,j])),r*.55,r*.55,3)})})}
  /** Electric cargo crane. */
  function crane(x,y,z,reach,way=1){painted(white,()=>{kit.tube(x,z,.75,.75,y,y+1.6,{n:10});kit.box(x-way*.4,y+1.6,z,1.9,1.5,1.4,{cut:.2})});for(const d of [-.35,.35])painted(white,()=>kit.spar([x+way*.5,y+2,z+d],[x+way*reach,y+reach*.75,z],.11,.08,4));kit.line([x-way*.6,y+3.1,z],[x+way*reach,y+reach*.75,z],wire);kit.line([x+way*reach,y+reach*.75,z],[x+way*reach,y+1.4,z],wire)}
  /** Shrouds with ratlines from [x,y,z] feet to a head. */
  function shrouds(feet,head,step=.75){
    for(const f of feet)kit.line(f,head,rope)
    const n=Math.min(26,Math.round((head[1]-feet[0][1])/step));for(let i=1;i<n;i++){const at=f=>f.map((v,j)=>mix(v,head[j],i/n));kit.line(at(feet[0]),at(feet.at(-1)),rope)}
    painted('#3a2a1c',()=>{for(const f of feet)kit.spar(f,f.map((v,j)=>mix(v,head[j],.8/(head[1]-f[1]))),.09,.09,5)})
  }
  /** Rail with stanchions along places [x,y,z]; high is the height of its top. */
  function rail(points,{high=1.05,colour=railing,rows=3,step=2}={}){
    for(let i=0;i<points.length-1;i++){
      const a=points[i],b=points[i+1],far=Math.hypot(...a.map((v,j)=>b[j]-v)),n=Math.max(1,Math.round(far/step))
      for(let r=1;r<=rows;r++){const h=high*r/rows;kit.line([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],colour)}
      for(let k=0;k<n;k++){const p=a.map((v,j)=>mix(v,b[j],k/n));kit.line(p,[p[0],p[1]+high,p[2]],colour)}
    }
  }
  return namedAll({cowl:'cowl mushroom',bollard:'bollards',capstan:'capstan winch',hatch:'hatch',skylight:'skylight dome',seat:'bench deckChair',crew:'person',buoy:'ring',boat:'boat lifeboat',anchor:'anchor',crane:'crane gantry',rigging:'shrouds',rail:'rail'},{painted,metal,brass,hoop,cowl,mushroom,bollards,capstan,winch,hatch,skylight,dome,bench,deckChair,person,ring,boat,lifeboat,anchor,lattice,crane,gantry,shrouds,rail})
}

/** Canvas for the side of a hull and, on its lower quarter, the letters of her name. */
export function sideSheet(){const c=document.createElement('canvas');c.width=4096;c.height=1024;return c}
export const HULL=.75 // share of the sheet that the side takes; the names lie in the rest

/** Ensigns, painted on the right half of the cloth. */
const rows=(...c)=>(g,w,h)=>c.forEach((q,i)=>{g.fillStyle=q;g.fillRect(0,h*i/c.length,w,h/c.length+1)}),columns=(...c)=>(g,w,h)=>c.forEach((q,i)=>{g.fillStyle=q;g.fillRect(w*i/c.length,0,w/c.length+1,h)})
const cross=(field,line,edge)=>(g,w,h)=>{g.fillStyle=field;g.fillRect(0,0,w,h);for(const [q,k] of edge?[[edge,.28],[line,.16]]:[[line,.18]]){g.fillStyle=q;g.fillRect(0,h*(.5-k/2),w,h*k);g.fillRect(w*.38-h*k/2,0,h*k,h)}}
const british=field=>(g,w,h)=>{
  const a=w/2,b=h/2,line=(x,y,u,v,k,q)=>{g.strokeStyle=q;g.lineWidth=k;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  g.fillStyle='#28407c';g.fillRect(0,0,a,b)
  for(const [k,q] of [[b*.2,'#fff'],[b*.075,'#c8202f']]){line(0,0,a,b,k,q);line(0,b,a,0,k,q)}
  for(const [k,q] of [[b*.33,'#fff'],[b*.2,'#c8202f']]){line(a/2,0,a/2,b,k,q);line(0,b/2,a,b/2,k,q)}
  g.fillStyle=field;g.fillRect(a,0,a,h);g.fillRect(0,b,a+1,b)
}
const stripes=(stars,n)=>(g,w,h)=>{rows(...Array.from({length:13},(_,i)=>i%2?'#fff':'#b22234'))(g,w,h);g.fillStyle='#2c3e6b';g.fillRect(0,0,w*.42,h*7/13);g.fillStyle='#fff';for(let j=0;j<n;j++)for(let i=0;i<stars;i++)g.fillRect(w*.42*(i+.6)/(stars+.2)-3,h*7/13*(j+.6)/(n+.2)-3,6,6)}
export const ensigns={
  britain:british('#b81f2d'),blue:british('#28407c'),france:columns('#28407c','#fff','#c8202f'),italy:columns('#2f7a4a','#fff','#c8202f'),italy1861:(g,w,h)=>{columns('#2f7a4a','#fff','#c8202f')(g,w,h);g.fillStyle='#28407c';g.fillRect(w*.42,h*.3,w*.16,h*.4);g.fillStyle='#c8202f';g.fillRect(w*.44,h*.33,w*.12,h*.32);g.fillStyle='#fff';g.fillRect(w*.485,h*.33,w*.03,h*.32);g.fillRect(w*.44,h*.45,w*.12,h*.07)},
  germany:rows('#17181a','#fff','#c8202f'),federal:rows('#17181a','#c8202f','#f2c230'),netherlands:rows('#b3202c','#fff','#28407c'),usa:stripes(8,6),sweden:cross('#1f5f9e','#f0c12c'),poland:rows('#fff','#c8202f'),denmark:cross('#c8202f','#fff'),norway:cross('#c8202f','#28407c','#fff'),
  austria:(g,w,h)=>{rows('#c8202f','#fff','#c8202f')(g,w,h);g.fillStyle='#d8ad4a';g.fillRect(w*.36,h*.16,w*.22,h*.1);g.fillRect(w*.35,h*.26,w*.24,h*.48);for(const [i,q] of ['#c8202f','#fff','#c8202f'].entries()){g.fillStyle=q;g.fillRect(w*.38,h*(.3+i*.135),w*.18,h*.135)}},
  prussia:(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#17181a';g.fillRect(w*.08,h*.12,w*.16,h*.07);g.fillRect(w*.135,h*.04,w*.05,h*.23);g.beginPath();g.ellipse(w*.5,h*.52,w*.06,h*.2,0,0,7);g.fill();for(const s of [-1,1]){g.beginPath();g.moveTo(w*.5,h*.4);g.lineTo(w*(.5+s*.2),h*.26);g.lineTo(w*(.5+s*.17),h*.62);g.lineTo(w*.5,h*.6);g.closePath();g.fill()}g.fillStyle='#d8ad4a';g.fillRect(w*.47,h*.24,w*.06,h*.06)},
  union:stripes(7,5),ottoman:(g,w,h)=>{g.fillStyle='#c8202f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(w*.42,h/2,h*.26,0,turn);g.fill();g.fillStyle='#c8202f';g.beginPath();g.arc(w*.48,h/2,h*.21,0,turn);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w*.62,h/2,h*.09,0,turn);g.fill()},
  peru:columns('#c8202f','#fff','#c8202f'),chile:(g,w,h)=>{rows('#fff','#c8202f')(g,w,h);g.fillStyle='#28407c';g.fillRect(0,0,w*.36,h/2);g.fillStyle='#fff';g.beginPath();g.arc(w*.18,h/4,h*.1,0,turn);g.fill()},
  china:(g,w,h)=>{g.fillStyle='#e8bd3a';g.fillRect(0,0,w,h);g.lineCap='round';g.strokeStyle='#2c5fa0';for(let i=0;i<60;i++){const k=i/59,x=w*(.86-.62*k),y=h*(.5+.24*Math.sin(k*9));g.lineWidth=h*(.03+.06*Math.sin(Math.PI*Math.min(1,k*1.15)));g.beginPath();g.moveTo(x,y);g.lineTo(x-w*.011,h*(.5+.24*Math.sin((i+1)/59*9)));g.stroke()}g.fillStyle='#2c5fa0';for(const [x,y] of [[.7,.74],[.55,.2],[.44,.72],[.33,.3]])g.fillRect(w*x,h*y,w*.05,h*.08);g.fillStyle='#c8202f';g.beginPath();g.arc(w*.13,h*.2,h*.08,0,turn);g.fill()},
  confederate:(g,w,h)=>{rows('#c8202f','#fff','#c8202f')(g,w,h);g.fillStyle='#28407c';g.fillRect(0,0,w*.4,h*2/3);g.fillStyle='#fff';for(let i=0;i<11;i++){g.beginPath();g.arc(w*.2+Math.cos(i/11*turn)*h*.2,h/3+Math.sin(i/11*turn)*h*.2,h*.032,0,turn);g.fill()}},
  zionist:(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#2b62b5';g.fillRect(0,h*.1,w,h*.16);g.fillRect(0,h*.74,w,h*.16);g.strokeStyle='#2b62b5';g.lineWidth=h*.03;for(const e of [1,-1]){g.beginPath();for(let i=0;i<3;i++)g.lineTo(w/2+h*.17*Math.sin(i/3*turn),h/2-e*h*.17*Math.cos(i/3*turn));g.closePath();g.stroke()}},
  white:(g,w,h)=>{british('#fff')(g,w,h);g.fillStyle='#c8202f';g.fillRect(w*.47,0,w*.06,h);g.fillRect(0,h*.47,w,h*.06)},navy1871:(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#17181a';for(const [a,b] of [[.09,.02],[.04,.012]]){g.fillStyle='#17181a';g.fillRect(0,h*(.5-a/2),w,h*a);g.fillRect(w*(.4-a/2),0,w*a,h)}g.beginPath();g.arc(w*.4,h/2,h*.17,0,turn);g.fillStyle='#fff';g.fill();g.fillStyle='#17181a';g.fillRect(w*.34,h*.42,w*.12,h*.16);for(const [i,q] of ['#17181a','#fff','#c8202f'].entries()){g.fillStyle=q;g.fillRect(0,h*.15*i,w*.35,h*.15)}g.fillStyle='#17181a';g.fillRect(w*.15,h*.06,w*.05,h*.33);g.fillRect(w*.09,h*.19,w*.17,h*.07)},
  andrew:(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='#2b4b9b';g.lineWidth=h*.14;for(const e of [0,1]){g.beginPath();g.moveTo(0,h*e);g.lineTo(w,h*(1-e));g.stroke()}},
  russia:(g,w,h)=>rows('#fff','#28407c','#c8202f')(g,w,h),japan:(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#b9202f';g.beginPath();g.arc(w/2,h/2,h*.3,0,turn);g.fill()},
  egypt:(g,w,h)=>{g.fillStyle='#b3242b';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(w*.42,h/2,h*.26,0,turn);g.fill();g.fillStyle='#b3242b';g.beginPath();g.arc(w*.47,h/2,h*.21,0,turn);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w*.56,h/2,h*.07,0,turn);g.fill()}
}
/** Sailcloth with seams and reefs on the left, the ensign on the right. */
export function clothSheet(flag){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1024,512)
  g.fillStyle='#00000022';for(let i=1;i<16;i++)g.fillRect(i*32,0,1.6,512)
  g.fillStyle='#0000002c';for(const y of [0,110,200,500])g.fillRect(0,y,512,y&&y<500?2.4:12)
  g.fillStyle='#5b472f99';for(const y of [110,200])for(let i=0;i<32;i++)g.fillRect(i*16+7,y,2,17)
  if(ensigns[flag]){g.save();g.translate(512,0);ensigns[flag](g,512,512);g.restore()}
  return canvas
}
export const SAIL=(u,v)=>[.004+.492*u,.99-.98*v],ENSIGN=(u,v)=>[.504+.492*u,.99-.98*v]
export {PAINT,DECK,WINDOWS,CLOTH,WOOD,METAL}
