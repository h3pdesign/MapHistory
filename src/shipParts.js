import * as T from 'three'
import {mix,smooth,tint,PAINT,DECK,CLOTH,WOOD,METAL,REED} from './modelKit.js'
import {namedAll} from './partMarks.js'

// The small work of the fine ship models: guns on their carriages, shrouds with deadeyes, tops, yards, sails, boats, windows,
// anchors and men. src/warshipModel.js, src/oaredModel.js and src/voyageModels.js put it where a ship needs it. The bow points to +x,
// starboard is +z. All measures are metres; `u` is one metre for men and gear where a hull is drawn at another scale.
export const unit=a=>{const l=Math.hypot(...a)||1;return a.map(q=>q/l)},between=(a,b,k)=>a.map((q,i)=>mix(q,b[i],k)),range=(n,f)=>Array.from({length:n},(_,i)=>f(i)),far=(a,b)=>Math.hypot(...a.map((q,i)=>q-b[i]))
export const iron=[.022,.023,.026],rope=[.03,.024,.018],hemp=[.16,.115,.06],dark=[.012,.011,.01],glass=[.018,.028,.04]
export const gold=tint('#c9983a'),pine=tint('#b58a50'),oak=tint('#7c5530'),planks=tint('#b3946a'),tar=tint('#26211d'),hammock=tint('#b9ad8c'),fresh=tint('#a9824a'),brass=tint('#c79a3a'),bronze=tint('#8a6a34'),black='#1f1c1a',canvasWhite=tint('#efe3c6')

/** Sailcloth on a sheet of 2048 by 1024: on the left with reef bands and points, on the right plain. */
export function sailPaint(){
  const canvas=Object.assign(document.createElement('canvas'),{width:2048,height:1024}),c=canvas.getContext('2d')
  c.fillStyle='#fff';c.fillRect(0,0,2048,1024)
  let seed=5;const random=()=>(seed=seed*16807%2147483647)/2147483647
  for(const x of [0,1024]){
    for(let i=0;i<30;i++){const w=1024/30;c.fillStyle=`rgba(120,92,50,${(random()*.13).toFixed(3)})`;c.fillRect(x+i*w,0,w,1024);c.fillStyle='rgba(70,50,20,.3)';c.fillRect(x+i*w,0,2,1024)}
    for(let i=0;i<40;i++){const a=x+60+random()*900,b=60+random()*900,r=20+random()*90,g=c.createRadialGradient(a,b,2,a,b,r);g.addColorStop(0,`rgba(110,84,44,${(random()*.09).toFixed(3)})`);g.addColorStop(1,'rgba(110,84,44,0)');c.fillStyle=g;c.save();c.beginPath();c.rect(x,0,1024,1024);c.clip();c.fillRect(a-r,b-r,2*r,2*r);c.restore()}
    c.fillStyle='rgba(70,50,20,.2)';for(const y of [0,1008])c.fillRect(x,y,1024,16);for(const e of [0,1012])c.fillRect(x+e,0,12,1024)
    if(!x)for(const y of [110,205,300]){c.fillStyle='rgba(90,66,30,.2)';c.fillRect(0,y,1024,20);c.fillStyle='rgba(70,48,20,.75)';for(let i=0;i<60;i++)c.fillRect(i*17+8,y+4,2.4,34)}
  }
  return canvas
}
const field=x=>(u,v)=>[(x+4+u*1016)/2048,1-(4+v*1016)/1024]
export const REEFED=field(0),SAIL=field(1024)

export function shipParts(kit,{u=1}={}){
  const {using,face,sheet,spar,bar,ball,box,tube,line}=kit,guns=[],recoils=[]
  const paint=(colour,draw,kind=PAINT)=>using({kind,colour:typeof colour==='string'?tint(colour):colour},draw)
  const cord=(a,b,r=.035*u)=>paint(rope,()=>spar(a,b,r,r,4)),pull=(a,b)=>line(a,b,hemp)
  /** A rope that hangs through a little. */
  const slack=(a,b,sag=.05,colour=hemp,n=8)=>{const l=far(a,b),at=k=>{const p=between(a,b,k);p[1]-=4*sag*l*k*(1-k);return p};for(let i=0;i<n;i++)line(at(i/n),at((i+1)/n),colour)}

  /** A gun. p is the middle of its port in the side, way the direction it points to, long the length of the barrel, cal its bore. */
  function cannon(p,way,{long=2.8*u,cal=.14*u,carriage=true,metal=iron,wood=tint('#8f4526'),out=.42,run=true,truck}={}){
    const [dx,,dz]=unit([way[0],0,way[2]]),r=cal*1.55,first=kit.index.length,at=(d,up=0,side=0)=>[p[0]+dx*(d-long*(1-out))-dz*side,p[1]+up+(way[1]||0)*d,p[2]+dz*(d-long*(1-out))+dx*side]
    const shape=[[-.08,.3],[-.055,.42],[-.03,.24],[0,.92],[.02,1],[.05,.93],[.28,.86],[.29,.94],[.31,.8],[.5,.72],[.51,.8],[.53,.68],[.88,.5],[.95,.64],[1,.58]]
    paint(metal,()=>{
      bar(shape.map(([d])=>at(d*long)),k=>shape[Math.round(k*(shape.length-1))][1]*r,10)
      spar(at(.42*long,0,-r*1.2),at(.42*long,0,r*1.2),r*.3,r*.3,7)
    },METAL)
    paint([.002,.002,.002],()=>{const e=long*1.003,q=cal*.56;face(range(10,i=>{const w=i/10*2*Math.PI;return at(e,Math.sin(w)*q,Math.cos(w)*q)}),null,[dx,0,dz])})
    if(carriage)paint(wood,()=>{
      const floor=-r*2.15,slab=(d0,d1,s,h0,h1)=>{const q=[[d0,h0],[d1,h0],[d1,h1],[d0,h1]],t=r*.24;for(const e of [-1,1])face(q.map(([d,h])=>at(d,h,s+e*t)),null,[-dz*e,0,dx*e]);face([at(d0,h1,s-t),at(d1,h1,s-t),at(d1,h1,s+t),at(d0,h1,s+t)],null,[0,1,0]);for(const [d,o] of [[d0,-1],[d1,1]])face([at(d,h0,s-t),at(d,h1,s-t),at(d,h1,s+t),at(d,h0,s+t)],null,[dx*o,0,dz*o])}
      // Two stepped cheeks, the bed between them, axles and four trucks
      for(const s of [-1,1])for(const [a,b,h] of [[-.04,.1,-1.05],[.1,.24,-.65],[.24,.38,-.3],[.38,.56,.05]])slab(a*long,b*long,s*r*1.12,floor+r*.55,h*r)
      face([at(-.04*long,floor+r*.75,-r),at(.54*long,floor+r*.75,-r),at(.54*long,floor+r*.75,r),at(-.04*long,floor+r*.75,r)],null,[0,1,0])
      const w=truck||r*.62;for(const d of [.04,.47]){spar(at(d*long,floor+w*.4,-r*1.7),at(d*long,floor+w*.4,r*1.7),r*.22,r*.22,6);for(const s of [-1,1])paint(oak,()=>spar(at(d*long,floor+w*.4,s*r*1.42),at(d*long,floor+w*.4,s*r*1.78),w,w,12))}
      paint(fresh,()=>spar(at(-.02*long,-r*1.05,0),at(.2*long,-r*.86,0),r*.3,r*.22,4)) // the quoin
    })
    if(run)recoils.push([first,kit.index.length,p])
    guns.push({at:at(long*1.02),way:[dx,(way[1]||0)+.03,dz],cal,home:p})
  }
  /** A small gun on a fork in the rail. */
  function swivel(p,side){paint(bronze,()=>{bar([[p[0],p[1]+.32*u,p[2]-side*.5*u],[p[0],p[1]+.33*u,p[2]-side*.3*u],[p[0],p[1]+.36*u,p[2]+side*.55*u],[p[0],p[1]+.37*u,p[2]+side*.6*u]],k=>u*(k<.1?.03:.075-.03*k),7)},METAL);paint(iron,()=>spar([p[0],p[1]-.1*u,p[2]],[p[0],p[1]+.28*u,p[2]],.03*u,.03*u,5))}

  /** A man, h metres tall. style 'boxes' of nothing: legs, coat, arms, head and hat. arm lifts one arm, sit bends him on a bench. */
  function figure(x,y,z,{h=1.7*u,coat='#23304f',legs='#d8cfb8',hat='#1b1a19',belt,face:skin='#c58f68',dir=1,arm,sit,skirt,hold}={}){
    const k=h/5.6
    if(sit){y-=1.5*k;paint(legs,()=>{for(const s of [1,-1])bar([[x,y+2.5*k,z+s*.3*k],[x+dir*1.5*k,y+2.5*k,z+s*.36*k],[x+dir*1.6*k,y+1*k,z+s*.36*k]],.27*k,5)})}
    else paint(legs,()=>{for(const s of [1,-1])spar([x,y,z+s*.32*k],[x,y+2.6*k,z+s*.26*k],.26*k,.3*k,5)})
    paint(coat,()=>{tube(x,z,.42*k,.62*k,y+2.4*k,y+4.6*k,{n:8,taper:.86});if(skirt)tube(x,z,.62*k,.78*k,y+1.5*k,y+3*k,{n:8,taper:.7});for(const s of [1,-1])bar(hold?[[x,y+4.4*k,z+s*.55*k],[x+dir*.8*k,y+3.6*k,z+s*.62*k],[x+dir*1.6*k,y+3.5*k,z+s*.3*k]]:arm&&s>0?[[x,y+4.4*k,z+s*.55*k],[x+dir*.9*k,y+4.3*k,z+s*.7*k],[x+dir*1.7*k,y+4.8*k,z+s*.6*k]]:[[x,y+4.4*k,z+s*.55*k],[x+dir*.1*k,y+3.4*k,z+s*.85*k],[x+dir*.4*k,y+2.7*k,z+s*.7*k]],.2*k,5)})
    if(belt)paint(belt,()=>{for(const s of [1,-1])bar([[x+dir*.44*k,y+4.4*k,z+s*.4*k],[x+dir*.5*k,y+3.5*k,z],[x+dir*.44*k,y+2.8*k,z-s*.36*k]],.07*k,4)})
    paint(skin,()=>ball(x,y+5.05*k,z,.34*k,.42*k,.33*k,8))
    if(hat==='bicorne')paint(black,()=>{ball(x,y+5.5*k,z,.38*k,.3*k,.75*k,8);ball(x,y+5.72*k,z,.2*k,.28*k,.42*k,6)})
    else if(hat==='tricorne')paint(black,()=>{ball(x,y+5.45*k,z,.36*k,.3*k,.36*k,8);bar([[x+dir*.8*k,y+5.5*k,z],[x-dir*.4*k,y+5.55*k,z+.62*k],[x-dir*.4*k,y+5.55*k,z-.62*k],[x+dir*.8*k,y+5.5*k,z]],.14*k,5)})
    else if(hat==='helmet')paint(brass,()=>ball(x,y+5.25*k,z,.4*k,.42*k,.4*k,8),METAL)
    else if(hat==='turban')paint('#efe9da',()=>ball(x,y+5.4*k,z,.44*k,.3*k,.44*k,8))
    else if(hat==='cone')paint('#17171a',()=>tube(x,z,.72*k,.72*k,y+5.2*k,y+5.85*k,{n:12,taper:.08}))
    else if(hat==='cap')paint('#8a2f22',()=>ball(x,y+5.32*k,z,.37*k,.3*k,.37*k,8))
    else if(hat)paint(hat,()=>{tube(x,z,.36*k,.36*k,y+5.32*k,y+5.85*k,{n:8});tube(x,z,.6*k,.6*k,y+5.3*k,y+5.38*k,{n:9})})
  }

  /** An open boat on its keel. */
  function boat(x,y,z,l,w,{colour='#e4dcc6',strakes=black,inside='#8a6a42',oars=0,seats=6}={}){
    const d=w*.42,at=(a,v)=>{const s=a*2-1,round=Math.sqrt(Math.max(0,1-Math.abs(s<0?s*.93:s)**(s<0?5:2.6))),b=(v-.5)*Math.PI,p=Math.sign(Math.sin(b))*Math.abs(Math.sin(b))**.75;return [x+s*l/2,y+d*(1-Math.cos(b))+d*.22*s*s,z+w/2*round*p]}
    paint(colour,()=>sheet(18,12,at));paint(inside,()=>sheet(16,8,(a,v)=>{const p=at(mix(.03,.97,a),mix(.08,.92,v));return [p[0],p[1]+l*.0055,p[2]+(z-p[2])*.04]}))
    paint(strakes,()=>{for(const v of [0,1])bar(range(17,i=>at(i/16,v)),l*.0048,5);for(const v of [.16,.84])bar(range(17,i=>at(i/16,v)),l*.003,4);bar(range(17,i=>at(i/16,.5)),l*.0045,5)})
    paint(fresh,()=>{for(let i=1;i<=seats;i++){const a=at(.1+i*.8/(seats+1),.06),b=at(.1+i*.8/(seats+1),.94);box(a[0],a[1]-d*.16,z,l*.024,l*.004,Math.abs(a[2]-b[2]))}for(let i=1;i<12;i++)for(const s of [0,1])bar(range(5,j=>{const p=at(i/12,s?mix(.95,.55,j/4):mix(.05,.45,j/4));return [p[0],p[1]+l*.009,p[2]+(z-p[2])*.05]}),l*.0022,4)})
    if(oars)paint(pine,()=>{for(let i=0;i<oars;i++){const q=z+(i-(oars-1)/2)*w*.036;spar([x-l*.36,y+d*1.05,q],[x+l*.3,y+d*1.07,q],l*.0036,l*.003,5);spar([x+l*.3,y+d*1.07,q],[x+l*.38,y+d*1.08,q],l*.004,l*.009,5)}})
  }

  /** A hatch with a grating or a ladder. */
  function hatch(x,y,z,l,w,kind='grate'){
    const t=.14*u,h=.26*u
    paint(oak,()=>{for(const s of [1,-1]){box(x,y,z+s*w/2,l+t*2,h,t);box(x+s*l/2,y,z,t,h,w)}});paint(dark,()=>face([[x-l/2,y+.04*u,z-w/2],[x+l/2,y+.04*u,z-w/2],[x+l/2,y+.04*u,z+w/2],[x-l/2,y+.04*u,z+w/2]],null,[0,1,0]))
    if(kind==='ladder')paint(fresh,()=>{for(let i=0;i<5;i++)box(x-l*.38+i*l*.19,y+h*.8-i*.05*u,z,l*.13,.04*u,w*.8)})
    else paint(fresh,()=>{const n=Math.max(4,Math.round(l/(.23*u))),m=Math.max(4,Math.round(w/(.23*u)));for(let i=0;i<=n;i++)box(x-l/2+l*i/n,y+h*.8,z,.07*u,.06*u,w);for(let i=0;i<=m;i++)box(x,y+h*.84,z-w/2+w*i/m,l,.06*u,.07*u)})
  }
  function ladder(a,b,w=.8*u,n=9){paint(fresh,()=>{for(const s of [-1,1])spar([a[0],a[1],a[2]+s*w/2],[b[0],b[1],b[2]+s*w/2],.055*u,.055*u,4);for(let i=1;i<n;i++)box(mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)-.02*u,mix(a[2],b[2],i/n),.23*u,.04*u,w)})}
  /** A rail with posts from a to b, turned balusters where fine. */
  function railing(a,b,{h=.95*u,n=Math.max(2,Math.round(far(a,b)/(.8*u))),colour=black,mid=true,baluster}={}){
    const at=(k,up)=>{const p=between(a,b,k);p[1]+=up;return p}
    paint(colour,()=>{spar(at(0,h),at(1,h),.06*u,.06*u,6);for(let i=0;i<=n;i++)baluster?bar(range(5,j=>at(i/n,h*j/4)),k=>u*(.026+.03*Math.sin(k*Math.PI)**2),5):spar(at(i/n,0),at(i/n,h),.04*u,.04*u,5)});if(mid&&!baluster)line(at(0,h*.52),at(1,h*.52),hemp)
  }
  function wheel(x,y,z=0,{double,r=.62*u}={}){
    const c=y+r*1.55;paint(tint('#5e3a1f'),()=>{for(const d of double?[-r*.45,r*.45]:[0]){bar(range(25,i=>[x+d,c+r*Math.cos(i/12*Math.PI),z+r*Math.sin(i/12*Math.PI)]),r*.085,6);bar(range(17,i=>[x+d,c+r*.35*Math.cos(i/8*Math.PI),z+r*.35*Math.sin(i/8*Math.PI)]),r*.06,5);for(let i=0;i<5;i++){const a=i*Math.PI/5,p=Math.cos(a)*r*1.38,q=Math.sin(a)*r*1.38;spar([x+d,c+p,z+q],[x+d,c-p,z-q],r*.05,r*.05,5)}}
      spar([x-r*.85,c,z],[x+r*.85,c,z],r*.2,r*.2,10);for(const d of [-.82,.82])box(x+d*r,y,z,r*.18,r*1.55,r*.5)})
    paint(brass,()=>ball(x+r*.88,c,z,r*.09,r*.12,r*.12,8),METAL)
  }
  function binnacle(x,y,z=0){paint(oak,()=>box(x,y,z,.5*u,1.1*u,1.25*u));paint(glass,()=>{for(const s of [-.36,.36])box(x-.26*u,y+.68*u,z+s*u,.03*u,.26*u,.32*u)},METAL);paint(brass,()=>tube(x,z,.08*u,.08*u,y+1.1*u,y+1.35*u,{n:8,taper:.5}),METAL)}
  function capstan(x,y,z=0,{bars=true}={}){
    paint(oak,()=>{tube(x,z,.32*u,.32*u,y,y+.85*u,{n:12,taper:.78});tube(x,z,.52*u,.52*u,y+.85*u,y+1.12*u,{n:16});for(let i=0;i<6;i++){const a=i/6*2*Math.PI;spar([x+.42*u*Math.cos(a),y+.02*u,z+.42*u*Math.sin(a)],[x+.27*u*Math.cos(a),y+.82*u,z+.27*u*Math.sin(a)],.06*u,.05*u,4)}})
    if(bars)paint(fresh,()=>{for(let i=0;i<8;i++){const a=i/8*2*Math.PI;spar([x+.45*u*Math.cos(a),y+.99*u,z+.45*u*Math.sin(a)],[x+2.1*u*Math.cos(a),y+.99*u,z+2.1*u*Math.sin(a)],.05*u,.038*u,5)}})
  }
  function windlass(x,y,w,r=.24*u){paint(oak,()=>{spar([x,y+.55*u,-w/2],[x,y+.55*u,w/2],r,r,8);for(const s of [-1,1])box(x,y,s*w*.36,.3*u,1.05*u,.16*u);for(let i=0;i<5;i++){const a=i*1.3;spar([x,y+.55*u,(i-2)*w*.16],[x+Math.cos(a)*.9*u,y+.55*u+Math.abs(Math.sin(a))*.9*u,(i-2)*w*.16],.04*u,.035*u,5)}});paint(hemp,()=>{for(const s of [-1,1])for(let i=0;i<4;i++)spar([x,y+.55*u,s*(w*.2+i*.09*u)],[x,y+.55*u,s*(w*.2+(i+.9)*.09*u)],r*1.22,r*1.22,10)})}
  function belfry(x,y,z=0,colour='#8a5c36'){paint(colour,()=>{for(const s of [-.42,.42])box(x,y,z+s*u,.16*u,1.6*u,.14*u);box(x,y+1.6*u,z,.42*u,.1*u,1.2*u);tube(x,z,.2*u,.5*u,y+1.7*u,y+1.95*u,{n:10,taper:.4})});bell(x,y+1.5*u,z)}
  function bell(x,y,z=0,r=.22*u){paint(brass,()=>{tube(x,z,r,r,y-r*1.7,y-r*1.3,{n:14,taper:.72,lid:false});tube(x,z,r*.72,r*.72,y-r*1.3,y-r*.3,{n:14,taper:.6});spar([x,y-r*.4,z],[x,y,z],r*.12,r*.12,5)},METAL)}
  function chimney(x,y,z=0,h=1.5*u){paint(iron,()=>{box(x,y,z,.62*u,.45*u,.62*u);tube(x,z,.17*u,.17*u,y+.45*u,y+h,{n:12});spar([x,y+h-.05*u,z],[x+.5*u,y+h+.12*u,z],.17*u,.2*u,12)})}
  function skylight(x,y,z,l,w){paint(oak,()=>{box(x,y,z,l,.45*u,w);box(x,y+.45*u,z,l,.4*u,.08*u)});paint(glass,()=>{const n=Math.max(2,Math.round(l/(.45*u)));for(const s of [1,-1])for(let i=0;i<n;i++){const a=x-l/2+l*(i+.12)/n,b=x-l/2+l*(i+.88)/n;face([[a,y+.47*u,z+s*w*.48],[b,y+.47*u,z+s*w*.48],[b,y+.83*u,z+s*.06*u],[a,y+.83*u,z+s*.06*u]],null,[0,1,s])}},METAL)}
  function barrel(x,y,z,r=.3*u,lying){const h=r*2.5,p=k=>lying?[x-h/2+h*k,y+r,z]:[x,y+h*k,z];paint(tint('#8a6238'),()=>{bar(range(7,i=>p(i/6)),k=>r*(.8+.2*Math.sin(k*Math.PI)),12);if(!lying)face(kit.ring(x,z,r*.76,r*.76,12).map(([a,b])=>[a,y+h*.99,b]),null,[0,1,0])});paint(iron,()=>{for(const k of [.12,.3,.7,.88])spar(p(k-.02),p(k+.02),r*(.83+.2*Math.sin(k*Math.PI)),undefined,12)})}
  const coil=(x,y,z,r=.28*u,colour=hemp)=>paint(colour,()=>{for(let j=0;j<3;j++)bar(range(13,i=>{const a=i/6*Math.PI;return [x+Math.cos(a)*r*(1-j*.08),y+.04*u+j*.06*u,z+Math.sin(a)*r*(1-j*.08)]}),.035*u,4)})
  const chest=(x,y,z,l=1*u,w=.55*u,h=.5*u,colour='#7a5230')=>{paint(colour,()=>{box(x,y,z,l,h,w);box(x,y+h,z,l*1.05,h*.14,w*1.08)});paint(iron,()=>{for(const d of [-.32,.32])box(x+d*l,y,z,.05*u,h*1.02,w*1.02,{lid:false})})}
  /** A lantern at the stern: glazed sides between gilded bars, roof and finial. */
  function lantern(x,y,z,r=.35*u,foot){
    paint(gold,()=>{for(let i=0;i<8;i++){const a=i/8*2*Math.PI,c=Math.cos(a),s=Math.sin(a);spar([x+c*r*.72,y,z+s*r*.72],[x+c*r,y+r*2,z+s*r],r*.07,r*.07,4)}
      tube(x,z,r*.5,r*.5,y-r*.55,y,{n:8,taper:1.5});tube(x,z,r*1.12,r*1.12,y+r*2,y+r*2.18,{n:8});tube(x,z,r*1.05,r*1.05,y+r*2.18,y+r*2.8,{n:8,taper:.35});ball(x,y+r*3.05,z,r*.2,r*.3,r*.2,8);if(foot)bar([foot,[mix(foot[0],x,.75),mix(foot[1],y,.35),mix(foot[2],z,.75)],[x,y-r*.5,z]],r*.13,5)},METAL)
    paint(tint('#e8d9a0'),()=>tube(x,z,r*.68,r*.68,y,y+r*2,{n:8,taper:1.39,lid:false}),METAL)
  }
  /** An anchor. ring and crown are places, side says to which side its wooden stock and arms lie. */
  function anchor(ring,crown,{stock=true,side=1,flat}={}){
    const l=far(ring,crown),r=l*.026,d=unit(ring.map((q,i)=>q-crown[i])),n=flat||unit([d[1],-d[0],0]),out=[0,0,side]
    const at=(a,b,c=0)=>crown.map((q,i)=>q+d[i]*a*l+n[i]*b*l+out[i]*c*l)
    paint(iron,()=>{spar(ring,crown,r*.8,r*1.25,8);bar(range(13,i=>{const k=i/6-1;return at(k*k*.2,k*.34)}),k=>r*(1.3-1.5*Math.abs(k-.5)),7)
      for(const s of [1,-1]){const p=[at(.1,s*.27,-.075),at(.25,s*.35,0),at(.1,s*.27,.075),at(.06,s*.2,0)];face(p,null,d);face(p.map((q,i)=>q.map((v,j)=>v-d[j]*r*.5)),null,d.map(v=>-v))}
      bar(range(13,i=>{const w=i/12*2*Math.PI;return at(1.055+.055*Math.cos(w),.055*Math.sin(w))}),r*.36,5)})
    if(stock)paint(oak,()=>{for(const s of [1,-1])spar(at(.94,0,0),at(.94,0,s*.46),r*1.6,r*.85,4)});if(stock)paint(iron,()=>{for(const s of [-.3,-.12,.12,.3])spar(at(.94,0,s-.01),at(.94,0,s+.01),r*1.62,undefined,4)})
  }

  /* ---- rigging ---- */
  const deadeye=(p,r=.13*u)=>paint(tar,()=>ball(...p,r,r*1.05,r*.6,8)),block=(p,r=.12*u)=>paint(tar,()=>ball(...p,r*.7,r*1.2,r*.55,7))
  /** Two deadeyes with their lanyard and the shroud above them. Gives back where the shroud begins. */
  function setUp(foot,head,r=.04*u){
    const l=far(foot,head),a=between(foot,head,.15*u/l),b=between(foot,head,1.15*u/l)
    deadeye(a,.13*u);deadeye(b,.13*u);for(const d of [-.07*u,0,.07*u])line([a[0]+d,a[1],a[2]],[b[0]+d,b[1],b[2]],hemp);cord(b,head,r)
    return b
  }
  /** Ratlines across a row of shrouds that meet at a head. */
  function ratlines(feet,head,{to=.94,gap=.42*u}={}){
    const low=Math.max(...feet.map(p=>p[1])),n=Math.floor(((head[1]-low)*to)/gap),at=(p,h)=>between(p,head,Math.max(0,(h-p[1])/(head[1]-p[1])))
    for(let i=1;i<n;i++)for(let j=0;j<feet.length-1;j++)line(at(feet[j],low+i*gap),at(feet[j+1],low+i*gap),hemp)
  }
  /** The platform of a mast at height y, half breadth w. round for the baskets of older ships. */
  function top(x,y,w,{round=false,rail=true,colour=black,deck='#6a5436',r=.3*u}={}){
    paint(colour,()=>{
      if(round){
        const ring=(q,h)=>kit.ring(x,0,q,q,24).map(([a,b])=>[a,y+h,b]);tube(x,0,w*.62,w*.62,y-.28*u,y,{n:24,taper:1.3,lid:false});face(ring(w*.81,0),null,[0,1,0]);face(ring(w*.62,-.28*u),null,[0,-1,0])
        for(const [h,q] of [[0,.82],[.45*u,.9],[.9*u,1]])bar(range(25,i=>{const a=i/12*Math.PI;return [x+Math.cos(a)*w*q,y+h,Math.sin(a)*w*q]}),.045*u,5);for(let i=0;i<16;i++){const a=i/8*Math.PI;spar([x+Math.cos(a)*w*.82,y,Math.sin(a)*w*.82],[x+Math.cos(a)*w,y+.9*u,Math.sin(a)*w],.035*u,.03*u,4)}
      }else{
        const o=[[-.62,-1],[.35,-1],[.72,-.62],[.86,0],[.72,.62],[.35,1],[-.62,1]].map(([a,b])=>[x+a*w,b*w]),i=o.map(([a,b])=>[x+(a-x)*.94,b*.94])
        kit.prism(i,o,y,y+.16*u,{lidColour:tint(deck)});face(i.map(([a,b])=>[a,y,b]),null,[0,-1,0])
        if(rail){spar([x-w*.6,y+1.1*u,-w*.95],[x-w*.6,y+1.1*u,w*.95],.05*u,.05*u,6);for(let j=0;j<=6;j++)spar([x-w*.6,y+.15*u,mix(-w*.95,w*.95,j/6)],[x-w*.6,y+1.1*u,mix(-w*.95,w*.95,j/6)],.032*u,.032*u,4);for(const h of [.4,.7])line([x-w*.6,y+h*u,-w*.95],[x-w*.6,y+h*u,w*.95],hemp)}
      }
      for(const s of [1,-1]){box(x,y-.3*u,s*r*1.5,w*1.35,.27*u,.17*u);box(x+s*r*1.7,y-.12*u,0,.16*u,.13*u,w*1.8);box(x,y-1.1*u,s*r*1.15,r*2,.85*u,.2*u)}
    })
  }
  const TURN=.24
  const off=(o,a,b,up=0,turn=TURN)=>[o[0]+Math.cos(turn)*a-Math.sin(turn)*b,o[1]+up,o[2]+Math.sin(turn)*a+Math.cos(turn)*b]
  /** A yard across the mast at o, half length l. Gives back what sails and ropes need of it. */
  function yard(o,l,r,{colour=black,horses=true,booms,turn=TURN,bands}={}){
    const tip=(s,k=1)=>off(o,0,s*l*k,0,turn)
    paint(colour,()=>{for(const s of [1,-1]){spar(tip(s,0),tip(s,.45),r,r*.9,9);spar(tip(s,.45),tip(s,1),r*.9,r*.42,9)}});paint(tar,()=>spar(off(o,-r*3,0,0,turn),off(o,-.02*u,0,0,turn),r*.8,r*.8,8))
    if(bands)paint(iron,()=>{for(const k of [.2,.4,.6,.8])for(const s of [1,-1])spar(tip(s,k-.004),tip(s,k+.004),r*1.02,undefined,9)})
    if(horses)for(const s of [1,-1]){const n=5,p=range(n+1,j=>{const q=tip(s,.1+j*.17);q[1]-=(j%n?.85:.12)*u*Math.min(1,l/(4*u));return q});for(let j=0;j<n;j++){pull(p[j],p[j+1]);if(j)pull(p[j],tip(s,.1+j*.17))}}
    if(booms)for(const s of [1,-1]){paint(pine,()=>spar(off(o,r+.14*u,s*l*.42,0,turn),off(o,r+.14*u,s*l*1.28,0,turn),r*.45,r*.3,7));paint(iron,()=>{for(const q of [.62,.97])spar(off(o,0,s*l*q,0,turn),off(o,r+.16*u,s*l*q,0,turn),.035*u,.035*u,5)})}
    return {o,l,r,tip,turn}
  }
  /** A square sail between two yards, or from a yard to a height where its corners are held. a and b are half widths. */
  function squareSail(up,{down,low,a=up.l*.9,b=a,belly=.17,map=SAIL,colour=canvasWhite,arch=.075,bowlines}={}){
    const high=up.o[1]-up.r,bottom=down?down.o[1]+down.r+.12*u:low,h=high-bottom,x0=up.o[0]+up.r*.6,x1=down?down.o[0]+down.r*.4:x0,t=up.turn
    const at=(q,v)=>{const k=2*q-1,round=1-k*k,p=off([mix(x0,x1,v),0,up.o[2]],belly*h*Math.sin(Math.PI*Math.min(1,.08+.88*v))*(1-.62*k*k)*(1+.12*k),-k*mix(a,b,v)*(1-.03*Math.sin(Math.PI*v)),0,t);p[1]=high-h*v+round*h*arch*v*v;return p}
    using({kind:CLOTH,colour},()=>sheet(18,16,at,map))
    paint(hemp,()=>{bar(range(17,j=>at(j/16,1)),.032*u,4);for(const q of [0,1])bar(range(13,j=>at(q,j/12)),.028*u,4)})
    // Robands along the yard, buntlines down the front
    for(let j=0;j<=14;j++){const p=at(j/14,.004);line([p[0],p[1],p[2]],[up.o[0]+(p[0]-x0),up.o[1]+up.r,p[2]],hemp)}
    for(const q of [.3,.7])for(let j=0;j<8;j++){const p=at(q,j/8),n=at(q,(j+1)/8);pull([p[0]+.04*u,p[1],p[2]],[n[0]+.04*u,n[1],n[2]])}
    if(down)for(const s of [1,-1])pull(at(s>0?0:1,1),off(down.o,0,s*down.l*.95,0,t))
    if(bowlines)for(const s of [0,1]){const lead=bowlines(s?-1:1),joint=between(at(s,.61),lead,.2);for(const v of [.55,.68])pull(at(s,v),joint);pull(joint,lead)}
    return {at,feet:[at(0,1),at(1,1)]}
  }
  /** A course hauled up to its yard, as before a fight. */
  function hauledUp(up,{colour=canvasWhite,deep=1}={}){
    const {o,l,r,turn}=up,hang=q=>u*deep*(1.4+1.04*Math.abs(Math.sin(q*Math.PI*4))+.9*Math.exp(-(((Math.abs(2*q-1)-.52)/.12)**2)))
    using({kind:CLOTH,colour},()=>sheet(56,8,(q,v)=>{const p=off(o,r+.06*u+Math.sin(Math.PI*v)*u*deep*(.46+.2*Math.abs(Math.sin(q*Math.PI*8))),-(2*q-1)*l*.92,0,turn);p[1]=o[1]-r*.7-hang(q)*Math.sin(v*1.45);return p},(q,v)=>SAIL(q,v*.2)))
    paint(hemp,()=>bar(range(57,j=>{const q=j/56,p=off(o,r+.12*u,-(2*q-1)*l*.92,0,turn);p[1]=o[1]-r*.7-hang(q)*.99;return p}),.04*u,4))
    for(const q of [.15,.35,.65,.85]){const p=off(o,r+.4*u*deep,-(2*q-1)*l*.92,0,turn);pull([p[0],o[1]-r*.7-hang(q)*.9,p[2]],[o[0]+(p[0]-o[0])*.9,o[1]+r,p[2]])}
  }
  /** A sail rolled up on its yard, held by gaskets. */
  function furled(up,{colour=canvasWhite,thick=.3*u}={}){
    const {o,l,r,turn}=up
    using({kind:CLOTH,colour},()=>bar(range(33,i=>{const k=i/16-1,p=off(o,r*.4,k*l*.9,0,turn);p[1]+=r+thick*.45*(1-.5*Math.abs(k));return p}),k=>thick*(1-.62*Math.abs(2*k-1)**1.5)*(.92+.08*Math.sin(k*70)),8))
    paint(hemp,()=>{for(let i=-5;i<=5;i++){const p=off(o,r*.4,i/5.6*l*.9,0,turn),q=thick*(1-.62*Math.abs(i/5.6)**1.5);p[1]+=r+thick*.45*(1-.5*Math.abs(i/5.6));spar(off(p,0,-.03*u,0,turn),off(p,0,.03*u,0,turn),q*1.04,undefined,8)}})
  }
  /** A sail between four corners: head and foot of its fore edge, then of the after edge. The cloth swells to starboard and ahead. */
  function cloth([a,b,c,d],{colour=canvasWhite,map=SAIL,belly=.09,hoops,cut=.02}={}){
    const size=Math.max(far(a,b),far(b,d)),at=(q,v)=>{const p=between(between(a,b,v),between(c,d,v),q),w=size*belly*Math.sin(Math.PI*Math.min(1,q*.94+.02))*Math.sin(Math.PI*(.06+.84*v));return [p[0]+w*.35*(q>0),p[1]-(q>0?size*cut*Math.sin(Math.PI*q)*v:0),p[2]+w*(q>0)]}
    using({kind:CLOTH,colour},()=>sheet(16,16,at,(q,v)=>map(1-q,v)))
    paint(hemp,()=>{bar(range(17,j=>at(j/16,1)),.032*u,4);bar(range(17,j=>at(1,j/16)),.03*u,4);bar(range(13,j=>at(j/12,0)),.028*u,4)})
    if(hoops)for(let i=0;i<hoops;i++){const p=at(0,(i+.5)/hoops);paint(fresh,()=>bar(range(9,j=>{const w=j/4*Math.PI;return [p[0]+.32*u+.34*u*Math.cos(w),p[1],.34*u*Math.sin(w)]}),.028*u,3))}
    return at
  }

  /* ---- stern, windows and carving ---- */
  /** Sash windows on a wall W(u,y,out), from a to b along it. size is one pane bar. */
  function windows(W,a,b,y0,y1,n,out,{frame='#e6d6ae',wall='#bd8a3a',pillars=gold,panes=[3,4],arched,lights}={}){
    const at=(q,y,o)=>W(mix(a,b,q),mix(y0,y1,y),o),h=y1-y0,t=h*.014,bit=(u0,u1,v0,v1,o,colour)=>paint(colour,()=>sheet(1,1,(q,v)=>at(mix(u0,u1,q),mix(v0,v1,v),o)))
    paint(wall,()=>sheet(n*4,1,(q,v)=>at(q,v,h*.012)))
    const wide=far(at(0,.5,0),at(1,.5,0))||1,dw=h*.022/wide
    for(let i=0;i<n;i++){
      const u0=(i+.15)/n,u1=(i+.85)/n,w=u1-u0,v1=.88
      paint(lights?tint('#c9a24a'):glass,()=>sheet(4,1,(q,v)=>at(mix(u0,u1,q),mix(.1,v1,v),h*.03)),METAL)
      for(let j=0;j<=panes[0];j++){const e=j%panes[0]?1:2;bit(u0+w*j/panes[0]-dw*e/2,u0+w*j/panes[0]+dw*e/2,.1,v1,h*.055,frame)}
      for(let j=0;j<=panes[1];j++){const e=(j%panes[1]?.011:.022);paint(frame,()=>sheet(3,1,(q,v)=>at(mix(u0,u1,q),.1+(v1-.1)*j/panes[1]+(v-.5)*2*e,h*.052)))}
      if(arched)paint(gold,()=>bar(range(9,j=>at(mix(u0-dw,u1+dw,j/8),v1+.02+.09*Math.sin(j/8*Math.PI),h*.07)),t*1.6,5))
    }
    if(pillars)for(let i=0;i<=n;i++){const q=Math.min(.995,Math.max(.005,i/n));paint(pillars,()=>{bar(range(6,j=>at(q,j/5,h*.05)),k=>t*(2.4+1.2*Math.sin(k*9)),6);for(const v of [.04,.96]){const p=at(q,v,h*.06);ball(...p,t*3.4,t*2.4,t*3.8,6)}})}
    for(const v of [-.03,1.03])paint(gold,()=>bar(range(17,i=>at(i/16,v,h*.05)),t*2.4,6))
  }
  /** Carved leaves along a line of places, curling to one side and the other. */
  function leaves(at,n,size,colour=gold,z=.35){paint(colour,()=>{bar(range(n*2+1,i=>at(i/(n*2))),size*.18,5);for(let i=0;i<n;i++){const p=at((i+.5)/n),up=i%2?1:-1;ball(p[0],p[1]+up*size*.42,p[2],size*z,size*.5,size*z*1.2,6);const q=at(Math.min(1,(i+.8)/n));ball(q[0],q[1]+up*size*.7,q[2],size*z*.7,size*.24,size*z*.8,5)}})}
  /** A lion as figurehead, rampant on the end of the head: x, y the place of its paws, k its height. */
  function lion(x,y,k,colour=gold,z=0){
    const at=(a,b,c=0)=>[x+a*k,y+b*k,z+c*k]
    paint(colour,()=>{
      bar([at(-.55,.12),at(-.2,.24),at(.08,.42),at(.24,.62)],q=>k*(.13+.07*Math.sin(q*Math.PI)),10)
      for(const s of [1,-1]){bar([at(-.45,.18,s*.1),at(-.32,0,s*.15),at(-.5,-.1,s*.15),at(-.34,-.13,s*.15)],k*.055,6);bar([at(.16,.5,s*.12),at(.34,.4,s*.16),at(.38,.24,s*.15),at(.5,.24,s*.15)],q=>k*(.065-.02*q),6)}
      bar([at(-.58,.12),at(-.78,.2),at(-.8,.42),at(-.66,.5),at(-.6,.42)],q=>k*(.028+.03*(q>.8?1:0)),6)
    })
    paint(tint('#b8842c'),()=>{ball(...at(.2,.72),k*.2,k*.24,k*.21,10);for(let i=0;i<14;i++){const a=i/14*2*Math.PI;ball(...at(.2+.05*Math.cos(a*3),.7+.2*Math.sin(a),.2*Math.cos(a)),k*.09,k*.09,k*.09,6)}ball(...at(.06,.5),k*.17,k*.2,k*.18,8)})
    paint(colour,()=>{ball(...at(.36,.78),k*.13,k*.13,k*.12,8);ball(...at(.48,.73),k*.075,k*.06,k*.075,7);for(const s of [1,-1])ball(...at(.28,.92,s*.1),k*.04,k*.05,k*.035,5)})
    paint([.01,.008,.006],()=>{for(const s of [1,-1])ball(...at(.47,.82,s*.055),k*.016,k*.018,k*.016,5);box(...at(.52,.68),k*.05,k*.02,k*.09)})
    paint(gold,()=>{tube(x+.24*k,z,k*.11,k*.11,y+.96*k,y+1.03*k,{n:12,taper:1.15});for(let i=0;i<7;i++){const a=i/7*2*Math.PI;ball(x+(.24+.12*Math.cos(a))*k,y+1.07*k,z+.12*k*Math.sin(a),k*.022,k*.04,k*.022,5)}},METAL)
  }
  /** A carved warrior or goddess as figurehead, k metres high. */
  function bust(x,y,k,{robe='#e9e3d2',cloak='#2c4f8a',helmet=true}={}){
    paint(robe,()=>{bar([[x-.3*k,y-.05*k,0],[x-.02*k,y+.18*k,0],[x+.1*k,y+.42*k,0],[x+.1*k,y+.62*k,0]],q=>k*(.2-.05*Math.sin(q*3)),12);ball(x+.13*k,y+.56*k,0,k*.15,k*.13,k*.2,10);for(const s of [1,-1])bar([[x+.08*k,y+.62*k,s*.19*k],[x+.02*k,y+.44*k,s*.27*k],[x+.2*k,y+.34*k,s*.2*k]],k*.05,6)})
    paint(cloak,()=>{bar([[x-.36*k,y+.05*k,0],[x-.12*k,y+.34*k,0],[x-.04*k,y+.62*k,0]],q=>k*(.21-.06*q),10)});paint('#d3a27c',()=>{spar([x+.1*k,y+.64*k,0],[x+.13*k,y+.76*k,0],k*.06,k*.055,8);ball(x+.15*k,y+.84*k,0,k*.09,k*.115,k*.085,10);ball(x+.24*k,y+.83*k,0,k*.02,k*.025,k*.016,5)})
    if(helmet)paint(gold,()=>{ball(x+.13*k,y+.9*k,0,k*.11,k*.1,k*.1,10);bar([[x+.24*k,y+.97*k,0],[x+.13*k,y+1.05*k,0],[x-.02*k,y+1*k,0],[x-.06*k,y+.84*k,0]],k*.035,6)},METAL);else paint('#5d3a1e',()=>ball(x+.11*k,y+.89*k,0,k*.11,k*.1,k*.1,9))
    paint(gold,()=>{bar(range(13,i=>[x-.42*k+i*.035*k,y-.08*k+Math.sin(i*.9)*.05*k,.17*k*(i%2?1:.9)]),k*.035,5);bar(range(13,i=>[x-.42*k+i*.035*k,y-.08*k+Math.sin(i*.9)*.05*k,-.17*k*(i%2?1:.9)]),k*.035,5);ball(x-.08*k,y+.02*k,0,k*.24,k*.09,k*.2,9);for(const s of [1,-1])ball(x+.1*k,y+.66*k,s*.2*k,k*.06,k*.045,k*.06,6)})
  }

  /** Rolled hammocks in their netting along a rail: at(k) gives the places from 0 to 1. */
  function hammocks(at,long){
    const n=Math.max(4,Math.round(long/(.37*u)))
    for(let i=0;i<n;i++){const p=at((i+.5)/n),t=.9+.12*Math.sin(i*12.9);using({kind:REED,colour:hammock.map(q=>q*t)},()=>tube(p[0],p[2],.17*u,.19*u,p[1],p[1]+(.72+.04*Math.sin(i*7.7))*u,{n:7,taper:.86}))}
    const m=Math.max(2,Math.round(long/(1.8*u)));for(const s of [-.25*u,.25*u]){paint(iron,()=>{for(let i=0;i<=m;i++){const p=at(i/m);spar([p[0],p[1]-.2*u,p[2]+s*.8],[p[0],p[1]+.74*u,p[2]+s],.026*u,.02*u,4)}});for(const h of [.22,.46,.72])for(let i=0;i<m;i++){const p=at(i/m),q=at((i+1)/m);line([p[0],p[1]+h*u,p[2]+s],[q[0],q[1]+h*u,q[2]+s],hemp)}}
  }
  /** Adds to a finished mesh what the shader needs to run the guns in. */
  function recoil(mesh){
    const home=new Float32Array(mesh.getAttribute('position').count*3),index=mesh.index.array
    for(const [from,to,at] of recoils)for(let i=from;i<to;i++)home.set(at,index[i]*3)
    mesh.setAttribute('aHome',new T.Float32BufferAttribute(home,3))
  }
  return namedAll({cannon:'cannon swivel',crew:'figure',boat:'boat',hatch:'hatch',ladder:'ladder',rail:'railing',helm:'wheel binnacle',capstan:'capstan windlass',bell:'belfry bell',funnel:'chimney',skylight:'skylight',cargo:'barrel chest',rope:'coil',lantern:'lantern',anchor:'anchor',rigging:'deadeye block setUp ratlines',mast:'top yard',sail:'squareSail hauledUp furled',windows:'windows',figurehead:'leaves lion bust',hammocks:'hammocks'},{paint,cord,pull,slack,cannon,swivel,figure,boat,hatch,ladder,railing,wheel,binnacle,capstan,windlass,belfry,bell,chimney,skylight,barrel,coil,chest,lantern,anchor,deadeye,block,setUp,ratlines,top,off,TURN,yard,squareSail,hauledUp,furled,cloth,windows,leaves,lion,bust,hammocks,recoil,guns,recoils})
}
export {mix,smooth,tint,PAINT,DECK,CLOTH,WOOD,METAL,REED}
