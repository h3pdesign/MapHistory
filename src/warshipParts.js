import {tint,mix,DECK,WOOD,METAL} from './modelKit.js'
import {rope} from './linerParts.js'
import {start} from './partMarks.js'

// What a warship of 1860 to 1890 has beyond a steamer: guns behind ports, turrets, a ram, hammocks along the rail.
// src/linerModels.js calls arm() when a form names one of these words. docs/ships.md explains them, "Ironclads and steam warships".
const gunmetal=tint('#2c2e31'),hollow=[.004,.004,.005],oak='#7d5530',canvas='#d8d0b8'
const list=text=>text?String(text).split(',').map(q=>q.split(':').map((v,i)=>i&&!isNaN(v)?Number(v):v)):[]

export function arm({kit,parts,L,B,px,at,deck,rim,edge,wide,roof,place,rail,o}){
  const {painted,metal,brass}=parts,guns=[],moved=[],size=Math.min(1,.45+L*.006)
  /** Draws a part that runs back when its gun fires. */
  const recoils=(home,draw)=>{const from=kit.vertex([0,0,0],[0,1,0]);draw();moved.push([from,kit.vertex([0,0,0],[0,1,0]),home])}
  /** A gun along a line: a is the breech, way points to the muzzle, l is its length and r the bore. */
  function barrel(a,way,l,r){
    const p=k=>a.map((v,j)=>v+way[j]*l*k),turn=[[0,.75],[.05,2.1],[.12,2.45],[.4,2.2],[.5,1.75],[.9,1.35],[.95,1.65],[1,1.5]]
    metal(()=>turn.slice(1).forEach(([k,q],i)=>kit.spar(p(turn[i][0]),p(k),r*turn[i][1],r*q,12)),gunmetal)
    metal(()=>kit.spar(p(.99),p(1.004),r,r,10),hollow)
    return p(1)
  }
  /** A gun on a wooden or iron carriage. y is the deck; way 1 points to starboard, -1 to port. */
  function carriage(x,y,z,side,cal,wheel=true){
    const l=Math.max(1.6,cal*17),h=.5+cal*2.4
    painted(o.carriage||oak,()=>{for(const s of [1,-1])kit.box(x+s*cal*2.2,y+.16,z,cal*1.3,h*.8,l*.52);kit.box(x,y+.2,z,cal*5,h*.32,l*.5)},WOOD)
    if(wheel)metal(()=>{for(const s of [1,-1])for(const d of [.2,-.2])kit.spar([x+s*cal*2.9,y+.18,z+d*l],[x+s*cal*3.8,y+.18,z+d*l],.18,.18,8)},gunmetal)
    const a=[x,y+h,z-side*l*.42],m=barrel(a,[0,.03,side],l,cal);guns.push({at:m,way:[0,.03,side],cal,home:[x,y,z]})
  }
  // An armoured box with sloping sides on a low hull: from-to : height : slope : guns ahead : guns astern
  start('casemate')
  const box=list(o.casemate)[0],inside=s=>box&&s>=box.a&&s<=box.b
  if(box){
    const [span,h,lean,ahead=0,astern=0]=box;[box.a,box.b]=span.split('-').map(q=>Number(q)/100)
    const a=px(box.a*100),b=px(box.b*100),low=deck((a+b)/2),n=24,w=x=>wide(x)*.99,xs=Array.from({length:n+1},(_,i)=>mix(a,b,i/n)),q=(x,side,v)=>[x+(x===a?1:x===b?-1:0)*lean*v,low+h*v,side*Math.max(.3,w(x)-lean*v)]
    box.at=(s,y,side,out=0)=>{const x=px(s*100),v=(y-low)/h;return [x,y,side*(w(x)-lean*v+out)]}
    painted(o.house||'#34373a',()=>{
      for(const side of [1,-1])for(let i=0;i<n;i++)kit.face([q(xs[i],side,0),q(xs[i+1],side,0),q(xs[i+1],side,1),q(xs[i],side,1)],null,[0,lean,side*h])
      for(const [x,way] of [[a,-1],[b,1]])kit.face([q(x,1,0),q(x,-1,0),q(x,-1,1),q(x,1,1)],null,[way*h,lean,0])
      // The seams of the plates and their bolts
      for(const side of [1,-1])for(let i=0;i<=n;i+=1)kit.spar(q(xs[i],side,.02),q(xs[i],side,.98),.05,.05,4)
      for(const x of [a,b])for(let k=-4;k<5;k++){const e=q(x,1,.02),f=q(x,1,.98);kit.spar([e[0],e[1],e[2]*k/4.2],[f[0],f[1],f[2]*k/4.2],.05,.05,4)}
    })
    painted(tint('#a08a62'),()=>{for(let i=0;i<n;i++){const [c,d]=[q(xs[i],1,1),q(xs[i+1],1,1)];kit.face([c,d,[d[0],d[1],-d[2]],[c[0],c[1],-c[2]]],null,[0,1,0])}},DECK)
    start('cannon')
    // Guns through the end walls
    for(const [x,way,count] of [[b,1,ahead],[a,-1,astern]])for(let i=0;i<count;i++){
      const v=.42,z=count>1?mix(-.55,.55,i/(count-1))*w(x):0,e=q(x,1,v),cal=.1,on=(k,y,c)=>[e[0]+k*way-(y/h*lean)*way,e[1]+y,z+c]
      metal(()=>kit.face([on(.04,-.55,-.6),on(.04,-.55,.6),on(.04,.55,.6),on(.04,.55,-.6)],null,[way*h,lean,0]),hollow)
      const home=on(0,0,0);recoils(home,()=>{const m=barrel(on(-1,0,0),[way,.03,0],2,cal);guns.push({at:m,way:[way,.03,0],cal,home})})
    }
  }
  // Rows of guns: from-to : number on each side : height over the water : bore. Above the deck they stand in the open.
  for(const [span,n,y,cal=.1] of list(o.guns)){
    const [a,b]=span.split('-').map(q=>Number(q)/100)
    for(let i=0;i<n;i++)for(const side of [1,-1]){
      start('cannon',{bore:cal*100})
      const s=n>1?mix(a,b,i/(n-1)):(a+b)/2,x=px(s*100),open=!inside(s)&&y>rim(s)-.45,floor=open?deck(x):y-(.5+cal*2.4)
      if(open){const z=side*(wide(x)-Math.max(1.6,cal*17)*.3);recoils([x,floor,z],()=>carriage(x,floor,z,side,cal));for(const d of [-1,1])kit.line([x+d*cal*2,floor+.6,z],[x+d*1.1,floor+.7,side*(wide(x)-.05)],rope);continue}
      const wall=inside(s)?box.at:place,p=wall(s,y,side),w=.42+cal*2.2,h=.44+cal*2,q=(dx,dy,out)=>{return wall(s+dx/L,y+dy,side,out)}
      metal(()=>kit.face([q(-w,-h,.03),q(w,-h,.03),q(w,h,.03),q(-w,h,.03)],null,[0,0,side]),hollow)
      painted(o.lid||'#7a2f22',()=>{const hinge=h+.08;kit.prism([q(-w,hinge,0),q(w,hinge,0),q(w,hinge,1.5*h),q(-w,hinge,1.5*h)].map(v=>[v[0],v[2]]),[q(-w,hinge,0),q(w,hinge,0),q(w,hinge,1.5*h),q(-w,hinge,1.5*h)].map(v=>[v[0],v[2]]),p[1]+hinge,p[1]+hinge+.09)})
      const l=1.1+cal*7,home=[p[0],y,p[2]];recoils(home,()=>{const m=barrel([p[0],y,p[2]-side*l*.45],[0,.03,side],l,cal);guns.push({at:m,way:[0,.03,side],cal,home})})
    }
  }
  // Guns on pivots in the middle line, or on both sides if an offset is given: place : bore : bearing : offset
  for(const [p,cal=.1,way=0,off=0] of list(o.pivots))for(const s of off?[1,-1]:[1]){
    start('cannon',{bore:cal*100})
    const x=px(Number(p)),y=roof(x),a=way*Math.PI/180*s,c=Math.cos(a),d=Math.sin(a),l=cal*19,h=.7+cal*3,z=off*s,on=(u,v,w)=>[x+u*c-w*d,v,z+u*d+w*c]
    metal(()=>{kit.bar(Array.from({length:25},(_,i)=>[x+l*.45*Math.cos(i/12*Math.PI),y+.05,z+l*.45*Math.sin(i/12*Math.PI)]),.06,4);kit.tube(x,z,.3,.3,y,y+.4,{n:10})},gunmetal)
    painted(oak,()=>{for(const q of [1,-1]){kit.spar(on(-l*.42,y+.42,q*cal*2),on(l*.42,y+.3,q*cal*2),.16,.16,4);kit.spar(on(-l*.2,y+.55,q*cal*2.1),on(l*.05,y+h-.05,q*cal*2.1),.15,.13,4);kit.spar(on(l*.22,y+.45,q*cal*2.1),on(l*.05,y+h-.05,q*cal*2.1),.15,.13,4)}},WOOD)
    const m=barrel(on(-l*.42,y+h,0),[c,.04,d],l,cal);guns.push({at:m,way:[c,.04,d],cal,home:[x,y,z]})
  }
  // Turrets that turn, after Coles or Ericsson: place : radius : height : bore : bearing : guns : offset : height of the foot
  for(const [p,r,h,cal,way=0,n=2,off=0,foot] of list(o.turrets)){
    start('turret',{bore:cal*100})
    const x=px(Number(p)),y=foot??roof(x),a=way*Math.PI/180,c=Math.cos(a),d=Math.sin(a),on=(u,v,w)=>[x+u*c-w*d,v,off+u*d+w*c],colour=o.turret||o.hull
    painted('#3a3c3f',()=>kit.tube(x,off,r+.3,r+.3,y,y+.22,{n:36}))
    painted(colour,()=>{kit.tube(x,off,r,r,y+.2,y+h,{n:40,lid:false});kit.tube(x,off,r+.05,r+.05,y+h-.16,y+h,{n:40,lid:false})})
    painted('#8d8a80',()=>kit.face(kit.ring(x,off,r-.05,r-.05,40).map(([u,v])=>[u,y+h-.05,v]),null,[0,1,0]))
    metal(()=>{for(let i=-4;i<5;i++){const v=i*r*.21,w=Math.sqrt(r*r*.9-v*v);kit.spar(on(-w,y+h-.02,v),on(w,y+h-.02,v),.05,.05,4)}for(let i=0;i<26;i++){const w=i/26*2*Math.PI;for(const k of [.3,.62,.9])kit.ball(x+r*1.003*Math.cos(w),y+h*k,off+r*1.003*Math.sin(w),.055,.055,.055,4)}},gunmetal)
    painted(colour,()=>{kit.tube(...on(-r*.2,0,0).filter((_,i)=>i!==1),.7,.7,y+h-.05,y+h+.85,{n:16});for(const s of [1,-1]){const q=on(r*.25,0,s*r*.55);kit.box(q[0],y+h-.04,q[2],.8,.16,.7)}})
    rail(Array.from({length:17},(_,i)=>{const w=i/16*2*Math.PI;return [x+(r-.15)*Math.cos(w),y+h,off+(r-.15)*Math.sin(w)]}),{high:.8,rows:2})
    for(const s of n>1?[1,-1]:[0]){
      const v=s*r*.36,u=Math.sqrt(r*r-v*v),gy=y+.2+h*.42,hole=e=>Array.from({length:14},(_,i)=>{const t=i/14*2*Math.PI,w=v+Math.cos(t)*cal*2.1;return on(Math.sqrt(r*r-w*w)+e,gy+Math.sin(t)*cal*2.9,w)})
      metal(()=>kit.face(hole(.03),null,[c,0,d]),hollow)
      const m=barrel(on(u-cal*8,gy,v),[c,.03,d],cal*19,cal);guns.push({at:m,way:[c,.03,d],cal,home:[x,y,off+s]})
    }
  }
  // Armoured conning towers: place : radius : height
  for(const [p,r=1.4,h=2.4] of list(o.towers)){const x=px(Number(p)),y=roof(x);painted(o.house||'#e9e2d0',()=>{kit.tube(x,0,r,r*1.15,y,y+h,{n:24});kit.tube(x,0,r+.15,r*1.15+.15,y+h,y+h+.14,{n:24})});metal(()=>kit.tube(x,0,r+.02,r*1.15+.02,y+h*.72,y+h*.8,{n:24,lid:false}),hollow)}
  // Bridges across the ship, open on posts, with the wheel and compass
  for(const [p,h=2.4,l=1.8] of list(o.catwalks)){
    const x=px(Number(p)),y=roof(x)+h,w=wide(x)*.98;painted('#efe9da',()=>{kit.box(x,y,0,l,.12,w*2,{lidKind:DECK,lidColour:tint('#b98f5c')});for(const s of [1,-1])for(const k of [.35,.92])for(const e of [.8,-.8])kit.spar([x+e*l/2,deck(x),s*w*k],[x+e*l/2,y,s*w*k],.07,.07,5)})
    for(const e of [1,-1])rail([[x+e*l/2,y+.12,-w],[x+e*l/2,y+.12,w]]);brass(()=>{kit.tube(x+.3,0,.16,.2,y+.12,y+1.1,{n:8});kit.ball(x+.3,y+1.2,0,.2,.2,.2,8)});for(const z of [-w*.55,w*.3])parts.person(x-.2,y+.12,z,0,true)
  }
  // A light deck above the turrets: from-to : height : breadth
  for(const [span,h,w] of list(o.flying)){
    const [a,b]=span.split('-').map(q=>px(Number(q))),y=deck((a+b)/2)+h;painted('#efe9da',()=>{kit.box((a+b)/2,y,0,b-a,.14,w,{lidKind:DECK,lidColour:tint('#b98f5c')});for(let x=a+1;x<b;x+=5)for(const s of [1,-1])kit.spar([x,deck(x),s*w*.44],[x,y,s*w*.44],.08,.08,5)})
    for(const s of [1,-1])rail([[a,y+.14,s*w/2],[b,y+.14,s*w/2]]);for(const x of [a,b])rail([[x,y+.14,-w/2],[x,y+.14,w/2]])
  }
  // Rolled hammocks in their nettings along the bulwark: from-to
  for(const [span] of list(o.hammocks))for(const side of [1,-1]){
    const [a,b]=span.split('-').map(q=>Number(q)/100),n=Math.round((b-a)*L/1.1);if(n<2)continue
    painted(o.hull,()=>kit.sheet(40,1,(u,v)=>{const s=mix(a,b,u),p=place(s,rim(s),side,-.04);return [p[0],p[1]+v*1.05,p[2]]}));painted('#e9e2d0',()=>kit.sheet(40,1,(u,v)=>{const s=mix(a,b,u),p=place(s,rim(s),side,-.12);return [p[0],p[1]+v*1.05,p[2]]}))
    painted(canvas,()=>kit.bar(Array.from({length:n*2+1},(_,i)=>{const s=mix(a,b,i/n/2),p=place(s,rim(s),side,-.22);return [p[0],p[1]+1.12,p[2]]}),t=>.24+.05*Math.abs(Math.sin(t*n*Math.PI)),6))
  }
  // A ram that runs out under the water, seen where it breaks the surface
  if(o.ram){const r=Number(o.ram);painted(o.foot,()=>{kit.bar(Array.from({length:9},(_,i)=>[L/2-L*.05+(L*.05+r)*i/8,-.75-.1*i/8+.55*Math.sin(i/8*Math.PI*.5),0]),t=>(1.05-.75*t)*Math.min(1,B*.07),10)})}
  // The captain's gallery: windows across the stern
  if(o.gallery)painted('#e9dfc4',()=>{const y=rim(.01)*.72;for(const s of [1,-1])for(const k of [.012,.032]){const p=k=>place(k,y,s,.05);const q=p(k);kit.box(q[0],q[1]-.6,q[2],1.25,1.3,.08)}})
  return {guns,recoil(mesh,T){
    if(!moved.length)return
    const home=new Float32Array(mesh.attributes.position.count*3);for(const [a,b,h] of moved)for(let i=a;i<=b;i++)home.set(h,i*3)
    mesh.setAttribute('aHome',new T.Float32BufferAttribute(home,3))
  }}
}
