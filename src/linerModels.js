import {modelKit,tint,mix,smooth,PAINT,DECK,WINDOWS,CLOTH,WOOD,METAL} from './modelKit.js'

// Ocean liners for the ships register, each built from her own length, beam, funnels, masts and houses. The words of a
// form stand in data/liners.txt and are explained in docs/ships.md. Places along the ship count from 0 at the stern to
// 100 at the bow.
const black='#1b1d20',white='#f4f1e8',buff='#d9a95c',yellow='#e0a53a',red='#b9331f',deckWood=tint('#b98f5c'),iron=tint('#3d4145'),rope=[.045,.034,.024]
/** Funnels of the shipping companies: colour, share of the black top (or its colour), and bands [from, to, colour] in parts of the height. */
const funnelsOf={
  black:{colour:black},cunard:{colour:'#c9472a',top:.2,bands:[[.38,.395,black],[.56,.575,black]]},whitestar:{colour:'#cf9d57',top:.2},buff:{colour:buff},buffblack:{colour:buff,top:.2},yellow:{colour:yellow},
  inman:{colour:black,bands:[[.62,.78,white]]},hapag:{colour:yellow,top:.24,bands:[[.76,.82,white],[.82,.88,red]]},cgt:{colour:'#c03524',top:.22},hal:{colour:yellow,bands:[[.55,.62,'#2f7a4a'],[.62,.72,white],[.72,.79,'#2f7a4a']]},
  hamburgsud:{colour:white,top:.24,cap:red},italia:{colour:white,top:.22,cap:red,bands:[[.7,.78,'#2f7a4a']]},unioncastle:{colour:'#c4402a',top:.2},usl:{colour:red,top:.2,cap:'#27406e',bands:[[.68,.8,white]]},nyk:{colour:black,bands:[[.5,.56,red],[.56,.62,white],[.62,.68,red]]},
  swedish:{colour:yellow,disc:'#2b5fa3'},poland:{colour:'#e2c58c',top:.12,bands:[[.55,.75,red]]},anchor:{colour:black,bands:[[.55,.72,white]]},white:{colour:white},whiteblack:{colour:white,top:.18}
}
/** Ensigns as rectangles [left, bottom, right, top, colour] in parts of the flag. */
const rows=(...c)=>c.map((q,i)=>[0,1-(i+1)/c.length,1,1-i/c.length,q]),columns=(...c)=>c.map((q,i)=>[i/c.length,0,(i+1)/c.length,1,q]),cross=(field,line,edge)=>[[0,0,1,1,field],...edge?[[0,.36,1,.64,edge],[.28,0,.48,1,edge]]:[],[0,.42,1,.58,line],[.33,0,.43,1,line]]
const jack=[[0,.5,.5,1,'#28407c'],[0,.69,.5,.81,white],[.2,.5,.3,1,white],[0,.72,.5,.78,'#c8202f'],[.225,.5,.275,1,'#c8202f']]
const flags={britain:[[0,0,1,1,'#b81f2d'],...jack],blue:[[0,0,1,1,'#28407c'],...jack],france:columns('#28407c',white,'#c8202f'),italy1861:[...columns('#2f7a4a',white,'#c8202f'),[.44,.36,.56,.64,'#28407c']],italy:columns('#2f7a4a',white,'#c8202f'),germany:rows('#17181a',white,'#c8202f'),netherlands:rows('#b3202c',white,'#28407c'),usa:[...rows(...Array.from({length:13},(_,i)=>i%2?white:'#b22234')),[0,.46,.42,1,'#2c3e6b']],sweden:cross('#1f5f9e','#f0c12c'),poland:rows(white,'#c8202f')}
const usual={bow:'straight',stern:'counter',hull:black,foot:'#8c2f25',free:0,rake:.08,oval:.62,front:3,livery:'black',tiers:'30-70:1',masts:'',funnels:'50',boats:'',cowls:0}

const spots=text=>text?String(text).split(',').map(q=>{const [place,...more]=q.split(':');return [place,...more.map(Number)]}):[]

/** Builds the liner from length and beam in metres and the words of her form. Gives back the same as voyageModel in voyageModels.js. */
export function linerModel([L,B],form){
  const o={...usual,...form},kit=modelKit(),free=Number(o.free)||1.6+L*.034,sheer=Number(o.sheer??L*.0085),px=p=>(p/100-.5)*L
  const painted=(colour,draw,kind=PAINT)=>kit.using({kind,colour:tint(colour)},draw)
  // The hull
  const clipper=o.bow==='clipper',cruiser=o.stern!=='counter',over=L*(cruiser?.014:.042),rake=L*({straight:.002,clipper:.05,raked:.028,sharp:.045}[o.bow])
  const top=s=>free+sheer*(s>.5?((s-.5)*2)**2.2:.55*((.5-s)*2)**2.2)
  const x0=v=>-L/2+over*(cruiser?(v>.45?(v-.45)*.6:(.45-v)*1.6):(1-v)**1.3),x1=v=>L/2-rake*(clipper?(1-v)**1.7:1-v)
  const half=(s,v)=>{
    const entry=mix(.34,L>230?.25:.2,v),run=cruiser?mix(.24,.16,v):mix(.3,.11,v),t=Math.min(1,(1-s)/entry),r=Math.min(1,s/run)
    return B/2*(1-(1-t)**mix(1.7,2.3,v))**mix(1.05,.85,v)*(1-(1-r)**2)**mix(cruiser?.62:1.1,.5,v)
  }
  const place=(s,y,side,out=0)=>{const v=Math.max(0,Math.min(1,y/top(s)));return [mix(x0(v),x1(v),s),y,side*(half(s,v)+out)]}
  const at=x=>Math.max(0,Math.min(1,(x+L/2)/L)),level=x=>top(at(x)),wide=x=>half(at(x),1)
  const strake=(low,high,colour,out=0,a=0,b=1)=>painted(colour,()=>{for(const side of [1,-1])kit.sheet(Math.round(72*(b-a))+6,colour===o.hull?8:1,(u,v)=>{const s=mix(a,b,u);return place(s,mix(low(s),high(s),v),side,out)})})
  const foot=free*.1,skirt=o.white?s=>top(s)-Number(o.white):top
  strake(()=>-.4,()=>foot,o.foot,.02);strake(()=>foot*.9,skirt,o.hull);if(o.white)strake(skirt,top,white)
  if(o.line)strake(s=>top(s)*.985-.45,s=>top(s)*.985,o.line,.05)
  if(o.belt)strake(()=>foot*1,()=>foot+Math.max(.35,free*.05),o.belt,.05)
  if(o.ribbon){const [colour,y]=o.ribbon.split(':');strake(s=>top(s)*y-.35,s=>top(s)*y+.35,colour,.05)}
  kit.using({kind:DECK,colour:deckWood},()=>kit.sheet(80,2,(u,v)=>{const [x,,z]=place(u,top(u),1);return [x,top(u)-.02,mix(-z,z,v)]}))
  // Raised ends: forecastle and poop
  const ends=[];for(const [from,to] of [[Number(o.fore||100)/100,1],[0,Number(o.poop||0)/100]])if(to>from){
    const h=Number(o.rise)||2.4,color=o.ends||o.hull;ends.push([from,to,h])
    painted(color,()=>{for(const side of [1,-1])kit.sheet(16,1,(u,v)=>{const s=mix(from,to,u),[x,y,z]=place(s,top(s),side);return [x,y+h*v,z]});const s=from?from:to,[x,y,z]=place(s,top(s),1);kit.face([[x,y,z],[x,y,-z],[x,y+h,-z],[x,y+h,z]])})
    kit.using({kind:DECK,colour:deckWood},()=>kit.sheet(16,2,(u,v)=>{const s=mix(from,to,u),[x,y,z]=place(s,top(s),1);return [x,y+h,mix(-z,z,v)]}))
  }
  const deck=x=>level(x)+(ends.find(([a,b])=>at(x)>=a&&at(x)<=b)?.[2]||0)
  // Portholes
  const ports=Number(o.ports??Math.max(1,Math.min(5,Math.floor((o.white?free-o.white:free)/2.7))))
  kit.using({kind:METAL,colour:[.03,.04,.05]},()=>{for(let r=0;r<ports;r++)for(let q=6;q<95;q+=290/L){const s=q/100,y=skirt(s)-1.5-r*2.6;if(y>foot+.7)for(const side of [1,-1]){const p=place(s,y,side);kit.spar(p,[p[0],p[1],p[2]+side*.06],.2,.2,6)}}})
  if(o.white)kit.using({kind:METAL,colour:[.03,.04,.05]},()=>{for(let q=8;q<93;q+=290/L)for(const side of [1,-1]){const p=place(q/100,top(q/100)-1.2,side);kit.spar(p,[p[0],p[1],p[2]+side*.06],.24,.24,6)}})
  // Houses: from-to : storeys : width in parts of the beam : roundness of the fore end in metres
  const tops=[]
  for(const [span,storeys=1,width=.86,front=Number(o.front)] of spots(o.tiers)){
    const [a,b]=span.split('-').map(px),under=tops.findLast(t=>t.a<=(a+b)/2&&t.b>=(a+b)/2),lift=under?under.y:Math.min(deck(a),deck(b),deck((a+b)/2)),up=storeys*2.6+(under?0:Math.max(deck(a),deck(b))-lift)
    const outline=(more,out)=>{
      const back=Math.min(front*.6,(b-a)*.2),nose=Math.min(front*1.6,(b-a)*.4),us=[...Array.from({length:8},(_,i)=>i/8*back),...Array.from({length:14},(_,i)=>mix(back,b-a-nose,i/13)),...Array.from({length:8},(_,i)=>b-a-nose+nose*Math.sin((i+1)/8*Math.PI/2))]
      const z=d=>{const n=d>b-a-nose?Math.sqrt(Math.max(0,1-((d-(b-a-nose))/nose)**2)):1,k=d<back?Math.sqrt(1-(1-d/back)**2):1,round=Math.max(n,front>5?0:.72),tail=Math.max(k,front>5?.35:.8);return Math.min(B/2*width*round*tail+out,wide(a+d)*(width>.97?1.002:.985)*(width>.97?1:round*tail)+(width>.97?.05:0)+out*.5)}
      const row=us.map(d=>[a-more+d*(b-a+2*more)/(b-a),z(d)]);return [...row,...row.toReversed().map(([x,w])=>[x,-w])]
    }
    const walls=outline(0,0),eaves=outline(.4,Math.min(.8,B*.03))
    for(let i=0;i<storeys;i++){const y=lift+up*i/storeys,z=lift+up*(i+1)/storeys;kit.using({kind:WINDOWS,colour:tint(o.house||white)},()=>kit.prism(walls,walls,!i&&!under?x=>Math.min(deck(x)-.1,z-1):y,z,{lid:false}));painted('#efe9da',()=>kit.prism(eaves,eaves,z-.12,z+.04,{lidKind:DECK,lidColour:deckWood}))}
    const y=lift+up+.04;tops.push({a,b,y,w:B*width});rail(a,b,y,x=>Math.min(B*width/2+.3,wide(x)+.1))
  }
  const roof=x=>tops.findLast(t=>t.a<=x&&t.b>=x)?.y??deck(x)
  function rail(a,b,y,z){const n=Math.max(2,Math.round((b-a)/4)),grey=[.6,.58,.53];for(const s of [1,-1])for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),h=typeof y==='function'?y:()=>y;for(const e of [.5,1.05])kit.line([p,h(p)+e,s*z(p)],[q,h(q)+e,s*z(q)],grey);kit.line([p,h(p),s*z(p)],[p,h(p)+1.05,s*z(p)],grey)}}
  rail(-L*.488,L*.47,deck,x=>wide(x)-.15)
  // The bridge with its wings
  const last=tops.at(-1)
  if(last&&o.bridge!=='none'){const x=o.bridge?px(Number(o.bridge)):last.b-L*.018,y=roof(x-1),l=Math.max(4,L*.026),w=Math.min(last.w*.8,B*.62);kit.using({kind:WINDOWS,colour:tint(o.house||white)},()=>kit.box(x-l*.3,y,0,l,2.5,w,{cut:.7}));painted(white,()=>{kit.box(x-l*.3,y+2.5,0,l+.8,.16,w+.8);kit.box(x,y-.06,0,2.6,.16,B*1.02);for(const s of [1,-1]){kit.box(x+1.2,y,s*B*.36,.12,1.1,B*.3);kit.box(x,y,s*B*.5,2.2,2.2,1.6)}})}
  // Funnels: place : height over the deck : length
  const spec=funnelsOf[o.livery]||funnelsOf.black,tall=Number(o.tall)||L*.075,thick=Number(o.thick)||L*.024
  let height=0
  for(const [p,h=tall,l=thick] of spots(o.funnels)){
    const x=px(Number(p)),y=roof(x)-.3,lean=h*Number(o.rake),half2=l/2,side=Number(o.aside||0)
    for(const z of side?[side,-side]:[0]){
      const ring=(a,b,colour,grow=1)=>painted(colour,()=>kit.tube(x-lean*a,z,half2*grow,half2*Number(o.oval)*grow,y+h*a,y+h*b,{lean:-lean*(b-a),n:28,lid:false}))
      const cut=spec.top?1-spec.top:1;ring(0,cut,spec.colour);if(cut<1)ring(cut,1,spec.cap||black,1.004);for(const [a,b,c] of spec.bands||[])ring(a,b,c,1.012)
      ring(.985,1.004,spec.cap||(spec.top?black:spec.colour),1.03);painted('#0c0c0d',()=>kit.tube(x-lean,z,half2*.93,half2*Number(o.oval)*.93,y+h*.9,y+h*.985,{n:24}))
      if(spec.disc)painted(spec.disc,()=>{for(const s of [1,-1])kit.spar([x-lean*.6,y+h*.6,z+s*half2*Number(o.oval)*.96],[x-lean*.6,y+h*.6,z+s*(half2*Number(o.oval)+.12)],l*.2,l*.2,20)})
      if(o.cap==='fins')painted(black,()=>{for(const s of [1,-1])kit.face([[x-lean-half2*1.1,y+h*.93,s*half2*.4],[x-lean+half2*.7,y+h*.99,s*half2*.4],[x-lean+half2*.1,y+h*1.02,s*B*.42],[x-lean-half2*1.3,y+h*.97,s*B*.42]])})
      if(o.cap==='lattice'){painted(white,()=>{for(let i=0;i<14;i++){const w=i/14*2*Math.PI,u=half2*1.5*Math.cos(w),v=half2*Number(o.oval)*1.5*Math.sin(w);kit.spar([x+u,y,z+v],[x+u-lean,y+h*.93,z+v],.16)}for(let j=1;j<7;j++)kit.bar(Array.from({length:25},(_,i)=>[x-lean*j/7+half2*1.5*Math.cos(i/12*Math.PI),y+h*.93*j/7,z+half2*Number(o.oval)*1.5*Math.sin(i/12*Math.PI)]),.13,5)});painted(red,()=>kit.tube(x-lean*.95,z,half2*2.1,half2*Number(o.oval)*2.1,y+h*.93,y+h*.99,{n:28}))}
    }
    height=Math.max(height,y+h)
    if(h>8)for(const s of [1,-1])for(const [d,e] of [[.95,1],[.95,-1]]){const a=[x-lean*.95+e*half2*.6,y+h*d,s*half2*Number(o.oval)*.8],q=x+e*(half2+h*.3);kit.line(a,[q,roof(q),s*B*.33],rope)}
  }
  // Ventilators with their red mouths, as every steamer carried them until about 1930
  for(let i=0;i<Number(o.cowls);i++){const t=tops.at(-1)||{a:-L*.2,b:L*.2,w:B*.6},x=mix(t.a+L*.02,t.b-L*.06,(i+.5)/o.cowls);if(spots(o.funnels).some(([p])=>Math.abs(px(Number(p))-x)<thick*.75))continue
    for(const s of [1,-1]){const r=Math.min(1,.35+L*.0021),y=roof(x)-.1,z=s*t.w*.26;painted(white,()=>{kit.tube(x,z,r*.6,r*.6,y,y+r*3,{n:10,lid:false});kit.ball(x+r*.3,y+r*3.3,z,r,r*.95,r*.95,10)});painted('#a5331f',()=>kit.spar([x+r*1.05,y+r*3.35,z],[x+r*1.3,y+r*3.4,z],r*.72,r*.72,12))}}
  // Boats in their davits: number on each side : house they stand on, counted from 1
  for(const [n,on=tops.length,from=0,to=100] of spots(o.boats)){
    const t=tops[on-1]||{a:px(25),b:px(75),y:free,w:B*.9},count=Number(n),a=from?px(from):t.a+L*.01,b=to<100?px(to):t.b-L*.035,l=Math.min(9.2,(b-a)/count*.82)
    for(const s of [1,-1])for(let i=0;i<count;i++){const x=mix(a,b,(i+.5)/count),y=t.y+1.1,z=s*(Math.min(t.w/2,wide(x))-.1)
      painted(o.boat||white,()=>kit.sheet(10,5,(u,v)=>{const w=u*2-1,f=(1-w*w)**.6,g=v*Math.PI;return [x+w*l/2,y+.75+.35*w*w-Math.sin(g)*1.15*f**.4*(f?1:0),z-Math.cos(g)*l*.15*f]}));painted('#d5c9ad',()=>kit.sheet(10,2,(u,v)=>{const w=u*2-1,f=(1-w*w)**.6;return [x+w*l/2,y+.78+.35*w*w+.3*f*Math.sin(v*Math.PI),z+(v*2-1)*l*.15*f]}))
      painted('#e9e2d0',()=>{for(const d of [-.34,.34])kit.bar([[x+d*l,t.y,z-s*l*.2],[x+d*l,t.y+2.2,z-s*l*.17],[x+d*l,t.y+3,z-s*.1]],.11,5)})}
  }
  // Masts: place and rig (p pole, y yards with furled sails, q square sails, f fore-and-aft sail) : height over the water
  const heads=[],high=Number(o.mast)||L*.19+8
  spots(o.masts).forEach(([word,h=high],i)=>{
    const [,p,rig]=/^([\d.]+)(\D*)$/.exec(word),x=px(Number(p)),y=roof(x)-.2,r=.12+L*.0014,lean=h*.045,on=(k,z=0)=>[x-lean*k,y+(h-y)*k,z];height=Math.max(height,h)
    painted(o.spars||(L>150&&free>9?buff:'#a97a43'),()=>{
      kit.spar(on(0),on(1),r,r*.4,10)
      if(rig==='p'||!rig)if(o.derricks!=='0')for(const d of [1,-1])for(const s of [1,-1])kit.spar([x+d*.5,y+1.4,s*.6],[x+d*L*.045,y+h*.13,s*B*.16],r*.5,r*.35)
      if(rig==='y'||rig==='q')for(const [k,w] of [[.46,.95],[.68,.75],[.87,.52]])kit.spar(on(k,-B*w).map((v,j)=>j?v:v+.4),on(k,B*w).map((v,j)=>j?v:v+.4),r*.42)
      if(rig==='f'||rig==='y'||rig==='q'){kit.spar([x-.4,y+3.1,0],[x-L*.1,y+3.7,0],r*.45);kit.spar(on(.6),[x-L*.075,y+(h-y)*.72,0],r*.38)}
    })
    kit.using({kind:CLOTH,colour:tint('#efe6cf')},()=>{
      if(rig==='q')for(const [a,b,w0,w1] of [[.14,.45,.9,.93],[.47,.67,.92,.74],[.69,.86,.73,.5]])kit.sheet(10,6,(u,v)=>{const k=mix(a,b,v),w=mix(w0,w1,v)*B*(u*2-1),q=on(k);return [q[0]+.6+(h*.055)*Math.sin(v*Math.PI)*(1-(u*2-1)**2*.6),q[1],w]},(u,v)=>[u,v])
      if(rig==='f'||rig==='q')kit.sheet(8,6,(u,v)=>{const a=[x-.3-L*.097*u,y+3.4+.5*u],b=[x-lean*.6-L*.07*u,mix(y+(h-y)*.59,y+(h-y)*.7,u)];return [mix(a[0],b[0],v),mix(a[1],b[1],v),Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*B*.1]},(u,v)=>[u,v])
      if(rig==='y')for(const [k,w] of [[.46,.9],[.68,.7],[.87,.48]])kit.spar(on(k+.008,-B*w).map((v,j)=>j?v:v+.4),on(k+.008,B*w).map((v,j)=>j?v:v+.4),r*.62,r*.62,8)
    })
    for(const s of [1,-1])for(const d of [0,1,2,3]){const q=x-(d+.4)*L*.007;kit.line(on(rig&&rig!=='p'?.62:.86),[q,deck(q)+.6,s*(wide(q)-.1)],rope)}
    heads.push(on(.97))
  })
  const wires=heads.toSorted((a,b)=>a[0]-b[0]);wires.slice(1).forEach((q,i)=>{for(const z of L>150?[-.7,.7]:[0])kit.line([wires[i][0],wires[i][1],z],[q[0],q[1],z],[.3,.29,.27])})
  const tip=[x1(1),deck(L*.499)+.3,0]
  if(clipper){const out=[tip[0]+L*.055,tip[1]+L*.018,0];painted('#a97a43',()=>kit.spar([tip[0]-L*.02,tip[1]-L*.004,0],out,.16+L*.0012,.1+L*.0005,8));painted('#d8ad4a',()=>kit.ball(tip[0]-L*.002,tip[1]-1.4,0,1.1,.9,.35,8));if(wires.length)for(const e of [1,.72])kit.line([wires.at(-1)[0]+.2,wires.at(-1)[1]*e,0],[mix(tip[0],out[0],e),mix(tip[1],out[1],e),0],rope)}
  else if(wires.length)kit.line(wires.at(-1),tip,rope)
  if(wires.length)kit.line(wires[0],[-L/2+.4,deck(-L*.498)+.4,0],rope)
  // Paddle wheels: place : radius
  for(const [p,r=L*.068] of spots(o.wheels))for(const s of [1,-1]){
    const x=px(Number(p)),z0=wide(x)-.1,w=B*.27,arc=Array.from({length:21},(_,i)=>[x+r*1.12*Math.cos(i/20*Math.PI),r*.42+r*.84*Math.sin(i/20*Math.PI)])
    painted(o.box||black,()=>{for(let i=0;i<20;i++)kit.face([[...arc[i],s*z0],[...arc[i+1],s*z0],[...arc[i+1],s*(z0+w)],[...arc[i],s*(z0+w)]],null,[Math.cos((i+.5)/20*Math.PI),Math.sin((i+.5)/20*Math.PI),0]);kit.face(arc.map(([u,v])=>[u,v,s*(z0+w)]),null,[0,0,s])})
    painted('#d8ad4a',()=>{kit.bar(arc.map(([u,v])=>[u,v,s*(z0+w+.02)]),.12,6);for(let i=1;i<10;i++){const a=i/10*Math.PI;kit.spar([x+r*.3*Math.cos(a),r*.5+r*.22*Math.sin(a),s*(z0+w+.05)],[x+r*Math.cos(a),r*.45+r*.72*Math.sin(a),s*(z0+w+.05)],.07,.13,5)}})
    painted('#8a6a44',()=>{kit.box(x,r*.36,s*(z0+w*.5),r*3,.25,w*1.05);for(let i=0;i<7;i++){const a=(i-3)*.23;kit.box(x+r*1.02*Math.sin(a),r*.72-r*Math.cos(a)*.86,s*(z0+w*.5),.16,r*.2,w*.86)}});painted(o.foot,()=>kit.bar(Array.from({length:17},(_,i)=>[x+r*.98*Math.cos((i/16-1)*Math.PI),r*.5+r*.86*Math.sin((i/16-1)*Math.PI),s*(z0+w*.92)]),.1,5))
  }
  // Hatches, bollards and anchors
  for(const q of [80,86,20,13]){const x=px(q);if(L<70||tops.some(t=>x>t.a-L*.025&&x<t.b+L*.025))continue;painted('#8a7a5e',()=>kit.box(x,deck(x)-.1,0,L*.026,.8,B*.24))}
  kit.using({kind:METAL,colour:iron},()=>{for(const s of [1,-1]){const p=place(.955,skirt(.955)*.72,s,.1),r=.25+L*.0012;kit.box(p[0],p[1]-r*3,p[2],r,r*3,r*.7);kit.box(p[0],p[1]-r*3.3,p[2],r*3,r*.7,r*.7);kit.tube(px(93),s*B*.08,.3+L*.001,.3+L*.001,deck(px(93)),deck(px(93))+.7+L*.002,{n:10})}})
  // Pool and pipes of later ships
  for(const [p,l=9] of spots(o.pools)){const x=px(Number(p)),y=roof(x);painted(white,()=>kit.box(x,y,0,l+1.6,.5,B*.3));painted('#3f9fb8',()=>kit.box(x,y+.45,0,l,.1,B*.24))}
  if(o.flag!=='none'){const x=-L/2+.5,y=deck(-L*.498),h=2.6+L*.024,w=2+L*.017,flag=flags[o.flag]||flags.britain;painted(white,()=>kit.spar([x,y,0],[x-h*.2,y+h,0],.08+L*.0002));flag.forEach(([a,b,c,d,colour],i)=>painted(colour,()=>kit.sheet(6,1,(u,v)=>{const q=mix(a,c,u),e=mix(b,d,v);return [x-h*.2-.1-q*w,y+h*.97-(1-e)*w*.62-q*w*.12,(i+1)*.012*Math.sign(1)+Math.sin(q*5)*w*.06]})));if(flag.length>3)flag.forEach(([a,b,c,d,colour],i)=>painted(colour,()=>kit.sheet(6,1,(u,v)=>{const q=mix(a,c,u),e=mix(b,d,v);return [x-h*.2-.1-q*w,y+h*.97-(1-e)*w*.62-q*w*.12,-(i+1)*.012+Math.sin(q*5)*w*.06]})))}
  const cloth=document.createElement('canvas'),side=document.createElement('canvas');cloth.width=cloth.height=side.width=side.height=64
  const c=cloth.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#e6decb';for(let x=0;x<64;x+=8)c.fillRect(x,0,1,64)
  return {...kit.made(),side,cloth,length:L,beam:B,wide:o.wheels?B*1.6:0,height}
}
