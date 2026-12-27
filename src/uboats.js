// The submarines of the German navy, 1935 to 1945. Hull, casing, tower and guns of the type VII C are measured on the general plan of U 570, as
// redrawn by the David Taylor Model Basin in 1942 (uboatarchive.net). The type XXI follows photographs of U 3008 taken by the US Navy in 1946.
// The type IX is measured on the boat's plans in the sketch book of the type IX C/40, the type X B on the plans of the Germaniawerft of 1941 (both
// uboatarchive.net). The other types carry these hulls to their own length, beam and draught. Their guns follow the recognition silhouettes of the
// US Navy, 1944, those of the type XIV British reports on U 459 and U 464. p counts along the boat from the stern (0) to the bow (1), heights from the water, half breadths in metres.
import {craftFittings,smoothed,blackTone,darkTone,rail,steelTone} from './craftFittings.js'
const grey=[.145,.155,.16],below=[.07,.074,.078],black=[.03,.032,.034],mix=(a,b,k)=>a+(b-a)*k
const along=(list,p)=>{const i=Math.max(1,list.findIndex(q=>q[0]>=p)),[a,u]=list[i-1],[b,v]=list[i];return mix(u,v,Math.max(0,Math.min(1,(p-a)/(b-a))))}
const seven={
  top:[[0,.3],[.055,.66],[.12,.86],[.18,1.02],[.26,1.08],[.6,1.12],[.72,1.2],[.8,1.4],[.9,1.6],[.985,1.68],[1,1.35]],
  deck:[[0,.02],[.015,.35],[.045,.7],[.12,1],[.24,1.08],[.36,1.25],[.43,1.42],[.48,1.7],[.55,1.85],[.61,1.85],[.66,1.35],[.72,1],[.82,.75],[.9,.6],[.96,.35],[1,.03]],
  hull:[[0,.05],[.045,.95],[.1,1.35],[.258,2.05],[.3,2.5],[.36,2.85],[.43,3.05],[.5,3.1],[.6,3.07],[.67,2.8],[.75,2.05],[.8,1.75],[.9,1.2],[.955,.7],[1,.05]],
  tanks:[[0,0],[.25,0],[.31,1],[.69,1],[.76,0],[1,0]],
  foot:[[0,-.85],[.05,-1],[.13,-2.3],[.2,-3.4],[.3,-4.2],[.35,-4.74],[.75,-4.7],[.85,-4.2],[.93,-2.9],[.965,-1.4],[.985,0],[1,.9]]
}
// Type I A: an outer hull all round, with a broad flat deck that narrows before the tower
const first={...seven,
  top:[[0,.35],[.06,.75],[.15,1.1],[.3,1.35],[.65,1.42],[.8,1.65],[.92,2],[.985,2.15],[1,1.8]],
  deck:[[0,.02],[.015,.45],[.05,.95],[.12,1.4],[.24,1.85],[.36,2.1],[.6,2.15],[.68,1.75],[.76,1.25],[.85,.9],[.93,.6],[.97,.35],[1,.03]],
  hull:[[0,.05],[.045,1.1],[.12,1.9],[.22,2.6],[.32,3.02],[.42,3.1],[.62,3.1],[.72,2.8],[.82,2.1],[.9,1.4],[.955,.8],[1,.05]],
  tanks:[[0,0],[.08,0],[.2,1],[.76,1],[.9,0],[1,0]]}
// Type IX: the side runs without a step from the edge of the deck to the outer hull
const nine={flush:1,tanks:first.tanks,
  top:[[0,.5],[.063,.86],[.12,1.05],[.2,1.15],[.3,1.2],[.6,1.22],[.68,1.28],[.79,1.5],[.88,1.75],[.985,2],[.997,1.7],[1,1.4]],
  deck:[[0,.02],[.015,.3],[.06,.9],[.105,1.28],[.17,1.6],[.242,1.87],[.372,2.2],[.496,2.34],[.64,2.22],[.757,1.98],[.861,1.52],[.93,.95],[.97,.48],[1,.04]],
  hull:[[0,.05],[.036,.65],[.063,1.02],[.105,1.5],[.197,2.1],[.242,2.3],[.3,2.6],[.372,2.85],[.474,3.05],[.53,3.05],[.6,2.75],[.682,2.3],[.757,2],[.861,1.4],[.93,.93],[.97,.5],[1,.04]],
  foot:[[0,-.45],[.045,-.65],[.07,-1.5],[.09,-3.1],[.22,-3.2],[.255,-3.8],[.28,-4.74],[.755,-4.74],[.793,-3.5],[.93,-3.2],[.95,-2.6],[.965,-1.9],[.983,-.2],[1,1.2]]
}
// Type X B: longer body, broadest behind the tower
const ten={...nine,
  top:[[0,.8],[.01,.9],[.1,1.28],[.25,1.48],[.5,1.6],[.85,1.72],[.985,1.9],[.997,1.6],[1,1.3]],
  hull:[[0,.05],[.043,.88],[.093,1.42],[.139,1.79],[.23,2.4],[.287,2.67],[.339,2.87],[.42,3.05],[.498,3.1],[.578,3.05],[.631,2.9],[.689,2.6],[.746,2.17],[.798,1.79],[.855,1.33],[.893,.98],[.93,.63],[.963,.3],[1,.04]]
}
const sleek={round:1,
  top:[[0,-.3],[.04,.25],[.12,.75],[.25,1.25],[.4,1.5],[.7,1.55],[.9,1.8],[.985,1.95],[1,1.5]],
  deck:[[0,.02],[.05,.25],[.2,.7],[.35,1.1],[.6,1.15],[.8,.85],[.93,.5],[.985,.25],[1,.03]],
  hull:[[0,.1],[.05,.75],[.15,1.7],[.28,2.6],[.4,3.1],[.65,3.1],[.78,2.75],[.88,2],[.95,1.15],[.985,.5],[1,.05]],
  tanks:[[0,1],[1,1]],foot:[[0,-1.6],[.1,-2.6],[.2,-3.9],[.3,-4.6],[.36,-4.74],[.8,-4.74],[.9,-4.2],[.96,-3],[.99,-1.4],[1,0]]}

function submarine(kit,c,detail){
  const {using,box,tube,face,spar,line,vertex,index,prism}=kit,fit=craftFittings(kit),{L,B,deep}=c,n=[24,60,230][detail],X=p=>(p-.5)*L,form=c.form,wide=B/6.2,depth=deep/4.74,round=form.round
  const top=p=>along(form.top,p)*c.high/along(form.top,.55),deck=p=>along(form.deck,p)*c.broad
  // Rust that runs down below the slots, a wet dark band at the water and faded paint above, the same each time
  const noise=(x,s)=>{const f=k=>{const v=Math.sin(k*127.1+s*311.7)*43758.5;return v-Math.floor(v)},i=Math.floor(x),q=x-i;return mix(f(i),f(i+1),q*q*(3-2*q))}
  const worn=(base,[x,y,z],t)=>{
    const s=z<0?3:7,down=Math.max(0,t-y),fade=.93+.12*noise(x*.23,s)+.05*noise(x*1.7,s+1),streak=Math.max(0,noise(x*2.9,s+2)-.62)*2.2*Math.min(1,down*3)*Math.max(0,1-down/1.5),wet=Math.max(0,1-Math.max(0,y-.12)/.3)
    const c=base.map(v=>v*fade*(1-.45*wet)),rust=[.17,.1,.06],k=streak*.38;return c.map((v,i)=>mix(v,rust[i]*(1-.3*wet),k))
  }
  // Skins given by a place for u and v
  function skin(nu,nv,place,tone){
    const e=.002,first=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,a=place(Math.min(1,u+e),v),b=place(Math.max(0,u-e),v),p=place(u,Math.min(1,v+e)),q=place(u,Math.max(0,v-e)),s=a.map((w,k)=>w-b[k]),t=p.map((w,k)=>w-q[k])
      const m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...m)||1,o=place(u,v);if(tone)kit.tint(tone(o,u));first.push(vertex(o,m.map(w=>w/l),[o[0],o[1]]))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;index.push(first[a],first[b],first[a+1],first[a+1],first[b],first[b+1])}
  }
  const flush=form.flush
  // One side of a cross-section from the edge of the deck to the keel: [half breadth, height]
  const side=p=>{
    const t=top(p),d=deck(p),h=along(form.hull,p)*wide,k=along(form.tanks,p),foot=along(form.foot,p)*depth,low=Math.max(.02,-foot/deep),ledge=(round?.62:.36)*Math.min(1,Math.max(.2,t)/1.1)
    const out=Math.min(d*1.08+.16,Math.max(d,h)),list=round?[[d,t],[mix(d,h,.5),t*.78],[mix(d,h,.8),t*.42],[h*.95,0]]:flush?[[d,t],[mix(d,h,.25),t*.6],[mix(d,h,.48),t*.25],[mix(d,h,.6),0]]:[[d,t],[out,ledge],[mix(out,h*.72,k),mix(ledge*.7,ledge*.92,k)],[mix(out*1.1,h*.95,k),0]]
    return [...list,[flush?mix(d,h,.92):h,-.8*depth*low],[h*(flush?1:round?.95:.82),-2.1*depth*low],[h*.55,-3.6*depth*low],[Math.min(.4,h*.4),-4.25*depth*low],[Math.min(.35,h*.35),-deep*low]].map(([w,y])=>[w,Math.min(t,Math.max(y,foot))])
  }
  const shell=(p,v,s)=>{const list=side(p),q=v*(list.length-1),i=Math.min(list.length-2,Math.floor(q)),a=list[i],b=list[i+1];return [X(p),mix(a[1],b[1],q-i),s*mix(a[0],b[0],q-i)]}
  const cut=3/8
  for(const s of [1,-1]){
    using({kind:0,colour:grey},()=>skin(n,[6,12,18][detail],(u,v)=>shell(s>0?u:1-u,v*cut,s),detail>1&&(o=>worn(grey,o,top(o[0]/L+.5)))))
    using({kind:0,colour:below},()=>skin(n,[5,10,15][detail],(u,v)=>shell(s>0?u:1-u,cut+v*(1-cut),s)))
  }
  // The deck: planks between steel margins, plates at both ends
  const edge=detail?.13:0,strip=(p,q,a0,a1,b0,b1,up=0)=>face([[X(p),top(p)+up,a0],[X(q),top(q)+up,b0],[X(q),top(q)+up,b1],[X(p),top(p)+up,a1]],null,[0,1,0])
  for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,a=deck(p),b=deck(q),plated=p<.05||q>.955||a<.3,m=plated?0:edge
    if(!plated)using({kind:2,colour:round?[.155,.162,.166]:[.115,.1,.082]},()=>strip(p,q,a-m,m-a,b-m,m-b))
    if(m||plated)using({kind:0,colour:[.115,.122,.126]},()=>plated?strip(p,q,a,-a,b,-b):[1,-1].forEach(s=>strip(p,q,s*a,s*(a-m),s*b,s*(b-m))))}
  if(detail>1){
    // Seams of the plates on casing and tanks, and joints across the deck
    const seam=grey.map(v=>v*.3),along=(v,from,to)=>{for(const s of [1,-1]){let was;for(let i=0;i<=90;i++){const a=shell(mix(from,to,i/90),v,s);a[2]+=s*.012;a[1]<.05?was=null:(was&&line(was,a,seam),was=a)}}}
    along(round?.2:.115,.05,.95);along(.29,round?.12:.27,round?.88:.73)
    for(let x=X(.07);x<X(.95);x+=round?3.1:4.2)for(const s of [1,-1]){let was;for(let i=0;i<=8;i++){const a=shell(x/L+.5,i/8*cut,s);a[2]+=s*.012;if(a[1]<.05)break;was&&line(was,a,seam);was=a}}
    for(let x=X(.09);x<X(.94);x+=2.1){const p=x/L+.5,d=deck(p)-edge;if(Math.abs(p-c.front+.05)>.09)line([x,top(p)+.012,d],[x,top(p)+.012,-d],[.05,.045,.04])}
  }
  // Flooding slots: from, to, step and length in metres, how far down the side
  if(detail)using({colour:black},()=>{for(const [from,to,step,long,down,high=.16] of c.slots)for(const s of [1,-1])for(let x=X(from);x<X(to);x+=step){
    const p=x/L+.5,q=(x+long)/L+.5,v=down/8,a=shell(p,v,s);if(a[1]<.12)continue
    // The slot lies in the skin: its upper and lower edge follow the side.
    const by=high*.05/Math.max(.02,shell(p,Math.max(0,v-.05),s)[1]-shell(p,v+.05,s)[1]),at=(e,w)=>{const o=shell(e,Math.max(0,v+w*by),s);o[2]+=s*.018;o[1]+=.008;return o},low=[at(p,1),at(q,1)]
    face([at(p,-1),at(q,-1),low[1],low[0]],null,[0,.1,s]);if(detail>1)line(...low.map(o=>[o[0],o[1]-.01,o[2]+s*.008]),[.09,.095,.1])
  }})
  // Rudders, hydroplanes and screws under the water
  using({kind:0,colour:below},()=>{
    const stern=X(.067),y=-2.6*depth,w=round&&c.one?.1:B*.21
    const plate=(x,l,z0,z1,h)=>{for(const s of [1,-1])prism([[x+l,s*z0],[x+l*.7,s*z1],[x-l*.6,s*z1],[x-l*.6,s*z0]],[[x+l,s*z0],[x+l*.7,s*z1],[x-l*.6,s*z1],[x-l*.6,s*z0]],h-.06,h+.1)}
    plate(stern,1,.2,c.fins||B*.35,-2.1*depth);plate(X(c.planes||.87),1.4,.4,B*.4,round?-.3:-2.6*depth)
    for(const s of c.one?[1]:[1,-1]){const z=c.one?0:s*w;box(stern-.6,-3.2*depth,z,1.4,2*depth,.16);spar([X(.16),y,z*.7],[stern+.8,y,z],.13)
      using({colour:[.42,.31,.12]},()=>{for(let k=0;k<3;k++){const a=k/3*2*Math.PI+.4,r=.78;face([[stern+.7,y,z],[stern+.86,y+Math.cos(a-.28)*r,z+Math.sin(a-.28)*r],[stern+.6,y+Math.cos(a+.28)*r,z+Math.sin(a+.28)*r]],null,[1,0,0])}})}
  })
  const AFT=Math.PI,sea=[.2,.17,.115]
  const front=X(c.front),y=top(c.front-.05)-.05
  if(round)sail();else tower()
  function sail(){
    const [l,w,h]=c.tower,w0=w/2.8,s0=c.step?[[0,2.9/3.75],[.15,2.95/3.75],[.185,.98],[.5,1],[.6,.94],[.75,.68],[.9,.28],[1,.04]]:[[0,.72],[.06,.9],[.2,1],[.45,1],[.65,.8],[.85,.4],[1,.05]]
    const breadth=[[0,0],[.004,.2],[.02,.42],[.06,.7],[.14,.92],[.3,1],[.45,.99],[.6,.86],[.8,.55],[1,.06]],high=u=>along(s0,u)*h,half=u=>along(breadth,u)*w/2
    const cross=(u,v)=>{const a=half(u),b=high(u),list=[[1,0],[1,.55],[.95,.82],[.78,.95],[.4,1],[0,1.01]],q=v*5,i=Math.min(4,Math.floor(q));return [mix(list[i][0],list[i+1][0],q-i)*a,mix(list[i][1],list[i+1][1],q-i)*b]}
    using({kind:0,colour:grey},()=>{for(const s of [1,-1])skin([20,40,70][detail],[5,10,15][detail],(u,v)=>{const q=s>0?1-u:u,[z,a]=cross(q,1-v);return [front-q*l,y+a,s*z]},detail>1&&(o=>worn(grey,[o[0],o[1]-y+.45,o[2]],h+.5)))})
    if(!detail)return
    using({colour:black},()=>{
      for(const u of c.step?[.23,.32,.42]:[.3])tube(front-u*l,0,.34,.3,y+high(u)-.02,y+high(u)*1.01+.03,{n:12})
      const slit=(u0,u1,h0,h1)=>{for(const s of [1,-1]){const at=(u,k)=>{const [z,a]=cross(u,k);return [front-u*l,y+a,s*(z+.03)]};face([at(u0,h1),at(u1,h1),at(u1,h0),at(u0,h0)],null,[0,0,s])}}
      if(c.step){slit(.2,.34,.43,.385);slit(.13,.17,.19,.03);slit(.5,.55,.19,.03)}else slit(.1,.2,.4,.33)
    })
    const roof=u=>[front-u*l,y+high(u)],seam=grey.map(v=>v*.3)
    if(c.step)for(const [u,d] of [[.08,1],[.62,-1]]){
      // The turrets with two 2 cm guns: a drum, a rounded roof with sighting hood, slots for the barrels
      const [x,f]=[roof(u)[0],roof(u)[1]-.25];fit.steel(()=>{fit.turned([x,f,0],[x,f+.78,0],[[0,.86],[.5,.86],[.54,.83],[.8,.66],[.95,.36],[1,.01]],26);box(x+d*.16,f+.6,0,.5,.3,.36,.1);for(const z of [.24,-.24]){box(x+d*.62,f+.36,z,.42,.2,.16,.03);fit.turned([x+d*.6,f+.46,z],[x+d*1.95,f+.56,z],[[0,.045],[.5,.032],[.86,.024],[.87,.04],[1,.045]],8)}})
      using({colour:blackTone},()=>box(x+d*.4,f+.72,0,.03,.1,.24))
    }
    const at=(u,k,s,out=.02)=>{const [z,a]=cross(u,k);return [front-u*l,y+a,s*(z+out)]}
    for(const s of [1,-1]){for(const k of [.3,.6])for(let i=0;i<14;i++)line(at(.03+i*.065,k,s),at(.03+(i+1)*.065,k,s),seam);for(let u=.1;u<.95;u+=.13)for(let i=0;i<4;i++)line(at(u,i*.2,s),at(u,i*.2+.2,s),seam)
      // Hand rail and rungs on the side
      fit.steel(()=>{fit.pipe(Array.from({length:14},(_,i)=>at(.08+i*.06,.38,s,.09)),.022,5);for(let i=0;i<14;i+=2)spar(at(.08+i*.06,.38,s,0),at(.08+i*.06,.38,s,.09),.015,.015,4)},rail)
      for(let k=.08;k<.85;k+=.11){const a=at(c.step?.445:.44,k,s,.07),b=[a[0]-.34,a[1],a[2]];fit.steel(()=>{spar(a,b,.016,.016,4);for(const p of [a,b])spar([p[0],p[1],p[2]-s*.12],p,.012,.012,3)},rail)}
      using({kind:5,colour:s>0?[.02,.2,.06]:[.4,.02,.015]},()=>{const p=at(.1,.72,s,0);fit.ball(p,.055,8)})}
    // Open bridges with their screens, and men on watch
    for(const u of c.step?[.23,.32,.42]:[.3]){const [x,f]=roof(u);fit.steel(()=>{tube(x,0,.43,.38,f-.05,f+.07,{lid:false,n:18});tube(x,0,.37,.32,f-.05,f+.07,{lid:false,n:18})},grey)
      using({kind:4,colour:[.2,.23,.24]},()=>{for(let i=-3;i<3;i++){const p=w=>[x+.42*Math.cos(w*.33),f+.06,.38*Math.sin(w*.33)],a=p(i),b=p(i+1);face([a,b,[b[0]-.05,b[1]+.24,b[2]],[a[0]-.05,a[1]+.24,a[2]]],null,[1,0,0])}})}
    if(c.step){fit.man([roof(.23)[0]-.05,roof(.23)[1]-1.05,0],.25,{pose:'glasses',cap:[.5,.49,.45]});fit.man([roof(.42)[0],roof(.42)[1]-1.05,0],2.7,{pose:'glasses'})}else fit.man([roof(.3)[0]-.05,roof(.3)[1]-1.05,0],.2,{pose:'glasses',cap:[.5,.49,.45]})
    // Periscopes, direction finder, snorkel with its head, and the radar mast of the XXI
    const a=front-l*(c.step?.34:.4),t=y+h*.95
    fit.steel(()=>{
      fit.turned([a,t-.2,0],[a,t+2.6,0],[[0,.17],[.12,.16],[.13,.11],[.7,.1],[.71,.075],[.93,.07],[.94,.085],[1,.05]],12);fit.turned([a-.9,y+h*.4,0],[a-.9,t+1.7,0],[[0,.13],[.55,.13],[.56,.085],[.9,.06],[.91,.05],[1,.03]],12)
      if(c.step){
        const p=a-1.8,q=.3;fit.turned([p,y+h*.4,q],[p,t+1.5,q],[[0,.2],[1,.17]],14);fit.turned([p,t+1.45,q],[p,t+2,q],[[0,.17],[.1,.3],[.45,.31],[.6,.25],[.62,.18],[.9,.17],[1,.02]],16);fit.turned([p-.05,t+1.55,q],[p-.62,t+1.35,q],[[0,.12],[1,.1]],9)
        const r=front-l*.55,w=y+high(.55);fit.turned([r,w-.1,-.25],[r,w+1.5,-.25],[[0,.09],[1,.06]],9);for(const k of [0,1,2,3])spar([r-.45,w+.75+k*.24,-.25],[r+.45,w+.75+k*.24,-.25],.016,.016,4);for(const d of [-.45,.45])spar([r+d,w+.75,-.25],[r+d,w+1.47,-.25],.016,.016,4)
      }
      const o=front-l*(c.step?.27:.5),w=y+high(c.step?.27:.5);spar([o,w-.1,.4*w0],[o,w+.45,.4*w0],.05,.05,8);fit.hoop([o,w+.78,.4*w0],[.31,0,0],[0,.33,0],.024,20,5);fit.hoop([o,w+.78,.4*w0],[0,0,.31],[0,.33,0],.024,20,5)
    })
    using({colour:blackTone},()=>{for(const [x,q] of [[a,t+2.5],[a-.9,t+1.62]])box(x+.06,q-.06,0,.05,.09,.05)})
  }
  function tower(){
    const k=c.wide||1,garden=c.garden
    // Outline of the fairing: metres behind its front, half breadth
    const upper=[[0,.12],[.2,.45],[.6,.78],[1.2,.98],[2.2,1.08],[3.3,1]].map(([a,b])=>[a*k,b*k]),low=garden?[...upper,[4.4*k,.75*k],[5.2*k,.5*k],[6.4*k,.45*k]]:[...upper.slice(0,-1),[3*k,.75*k],[3.4*k,.3*k]]
    const lap=(list,by=0,grow=0)=>[...list.map(([a,b])=>[front-a+by*Math.max(0,1-a/1.5),b+grow]),...list.toReversed().map(([a,b])=>[front-a+by*Math.max(0,1-a/1.5),-b-grow])]
    const floor=y+1.85*(c.tall||1),rim=floor+1.5,bridge=garden?upper:low
    const fine=detail>1?5:1,lean=([x])=>Math.max(0,1-(front-x)/1.5),loop=list=>{const l=smoothed(list,fine);return [...l.map(([a,b])=>[front-a,Math.max(.02,b)]),...l.toReversed().map(([a,b])=>[front-a,-Math.max(.02,b)])]},body=loop(low),top0=loop(bridge),low0=smoothed(low,fine),bridge0=smoothed(bridge,fine)
    // The spray and wind deflectors stand out where the plates turn; the bridge is lined with laths.
    fit.steel(()=>{
      fit.swept(body,[[.05,y-.12],[.05,y+.06],[0,y+.08],[0,floor-.16],[.12,floor-.04],[.13,floor],[0,floor+.01]])
      fit.swept(top0,[[0,floor],[0,rim-.13,.27*k],[.1,rim-.04,.36*k],[.13,rim,.4*k],[-.03,rim+.01,.31*k]],lean)
    },grey)
    if(!garden)using({kind:2,colour:sea},()=>face(body.map(([x,z])=>[x,floor+.01,z]),null,[0,1,0]))
    fit.steel(()=>fit.swept(top0,[[-.03,rim+.01,.31*k],[-.075,rim-.03,.28*k],[-.075,floor+.03]],lean),[.12,.082,.045])
    using({kind:2,colour:sea},()=>face(top0.map(([x,z])=>[x,floor+.05,z*.95]),null,[0,1,0]))
    if(detail>1){
      const half=(list,a)=>along(list===low?low0:bridge0,a)
      for(let i=1;i<top0.length-1;i+=1){const [x,z]=top0[i];line([x-.07*lean([x])*k+(lean([x])?-.03:0),floor+.06,z*.915],[x+.28*k*lean([x])-(lean([x])?.06:0),rim-.03,z*.915],[.05,.033,.018])}
      // The base for the compass at the foot of the fore side, seams, hand rails and rungs, side lights in their recesses
      fit.steel(()=>{fit.turned([front+.12,y-.1,0],[front+.12,y+.95*k,0],[[0,.42*k],[.7,.36*k],[.93,.2*k],[1,.02]],16)},grey)
      const seam=grey.map(v=>v*.3);for(const s of [1,-1]){
        for(const a of [.5,1.3,2.2,3,...garden?[3.9,4.8,5.6]:[]]){const z=s*(half(low,a*k)+.012);line([front-a*k,y+.08,z],[front-a*k,floor-.16,z],seam)}
        const run=Array.from({length:9},(_,i)=>{const a=(.7+i*.36)*k;return [front-a,y+1.05,s*(half(low,a)+.09)]});fit.steel(()=>{fit.pipe(run,.02,5);for(let i=0;i<9;i+=2)spar(run[i],[run[i][0],run[i][1],run[i][2]-s*.09],.013,.013,4)},rail)
        const a=(garden?4:2.4)*k;for(let q=.3;q<(garden?1.8:2.9)*(c.tall||1);q+=.29)fit.steel(()=>{const p=[front-a+.17,y+q,s*(half(low,a-.17)+.1)],o=[front-a-.17,y+q,s*(half(low,a+.17)+.1)];spar(p,o,.015,.015,4);for(const e of [p,o])spar(e,[e[0],e[1],e[2]-s*.1],.012,.012,3)},rail)
        const g=[front-.95*k,floor+.55,s*(half(bridge,.95*k)+.06)];using({colour:blackTone},()=>box(g[0],g[1]-.14,g[2]-s*.05,.34,.28,.09,.03));using({kind:5,colour:s>0?[.02,.22,.07]:[.45,.02,.015]},()=>fit.ball([g[0],g[1],g[2]+s*.01],.07,8))
        if(garden){const v=[front-3.5*k,floor-.35,s*(half(low,3.5*k)+.02)];using({colour:blackTone},()=>{for(let q=0;q<4;q++)box(v[0],v[1]-q*.13,v[2],.5,.06,.03)})}
      }
      // Aiming column with its glasses, compass, voice pipe, hatch and the watch
      const u=front-.95*k;fit.steel(()=>{fit.turned([u,floor,0],[u,floor+1.3,0],[[0,.17],[.06,.1],[.85,.075],[.86,.12],[1,.12]],12);fit.turned([front-.5*k,floor,-.3*k],[front-.5*k,floor+1.05,-.3*k],[[0,.1],[.7,.08],[.75,.15],[1,.13]],10);fit.pipe([[front-.5*k,floor,.35*k],[front-.5*k,floor+1.1,.35*k],[front-.64*k,floor+1.2,.35*k]],.035,6)})
      using({colour:darkTone},()=>{for(const z of [.05,-.05])fit.turned([u-.2,floor+1.4,z],[u+.22,floor+1.4,z],[[0,.03],[.5,.035],[.6,.05],[1,.055]],8)})
      fit.hatch([front-1.75*k,floor+.05,0],.62,.6,.12,false)
      const crew=garden?[[1.15,.55,.5],[1.35,-.6,-.75],[2.5,.66,2.3],[2.7,-.62,-2.4]]:[[1.1,.42,.4],[2.1,-.4,-2.2]];crew.forEach(([a,z,way],i)=>fit.man([front-a*k,floor+.04,z*k],way,{pose:i===1?'stand':'glasses',cap:i===1?[.52,.51,.47]:undefined}))
    }
    // Platforms for the light guns: how far behind the front, half length, half breadth, how much lower, guns
    for(const [back,a,b,down,guns] of garden||[]){
      const x=front-back,f=floor-down,n=detail>1?28:16,open=.76
      const disc=Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*2*Math.PI),b*Math.sin(i/n*2*Math.PI)])
      fit.steel(()=>{fit.swept(disc,[[-.02,f-.13],[.03,f-.12],[.03,f],[0,f+.01]]);face(disc.map(([x,z])=>[x,f-.13,z]),null,[0,-1,0]);if(down)if(c.solid)tube(x,0,a*.95,b*.62,y-.1,f-.1,{n:20});else for(const s of [.5,-.5])fit.turned([x+a*s,y-.1,0],[x+a*s,f-.1,0],[[0,.16],[.1,.13],[.9,.13],[1,.2]],10)},grey)
      using({kind:2,colour:sea},()=>face(disc.map(([x,z])=>[x,f+.012,z]),null,[0,1,0]))
      if(!detail)continue
      for(const s of [.6,-.6])for(const q of [1,-1])if(!down)fit.steel(()=>spar([x+a*s,f-.1,q*b*.8],[x+a*s*.8,f-.75,q*Math.min(b*.45,half0(back))],.03,.03,5),grey)
      // The railing leans outward, open towards the bridge. Life buoys hang on it.
      const arc=Array.from({length:23},(_,i)=>Math.acos(open)+(2*Math.PI-2*Math.acos(open))*i/22),p=(r,t,up)=>[x+Math.cos(t)*(a+r),f+up,Math.sin(t)*(b+r)]
      fit.steel(()=>{for(const [h,r] of [[1.05,.022],[.7,.013],[.36,.013]])fit.pipe(arc.map(t=>p(.26*h/1.05,t,h)),r,h>1?6:4);for(let i=0;i<23;i+=2)spar(p(0,arc[i],0),p(.26,arc[i],1.05),.02,.016,5)},rail)
      if(back===garden[0][0])for(const q of [1,-1]){const t=Math.PI-q*1.05,o=p(.2,t,.66);fit.buoy(o,[Math.cos(t)*.75,Math.sin(t)],.31)}
      const later=guns==='twins'||guns==='quad'||guns==='c37'
      if(guns==='twins')for(const z of [.85,-.85])fit.gun20([x,f,z],AFT-Math.sign(z)*.15,{barrels:2,lift:.2,shield:true})
      else if(guns==='quad')fit.gun20([x,f,0],AFT,{barrels:4,lift:.2,shield:true})
      else if(guns==='c37')fit.gun37([x-.1,f,0],AFT)
      else fit.gun20([x,f,0],AFT,{lift:.16})
      if(detail>1&&later)fit.man([x+a*.55,f,b*.45],2.6,{pose:'stand'})
      // Ready boxes for the shells
      if(detail>1)fit.steel(()=>{for(const q of later?[1,-1]:[1])box(x+a*.35,f,q*b*.72,.5,.42,.3,.04)},[.12,.128,.133])
    }
    function half0(a){return along(low,Math.min(a,low.at(-1)[0]))}
    const a=front-2.6*k,b=front-1.75*k
    fit.steel(()=>{
      fit.turned([a,floor-.1,0],[a,rim+1.5,0],[[0,.25],[.5,.23],[.52,.16],[.78,.15],[.79,.085],[.94,.075],[.95,.09],[1,.045]],14);fit.turned([a+.62,floor-.1,0],[a+.62,rim+.85,0],[[0,.2],[.62,.18],[.64,.11],[.8,.1],[.81,.05],[1,.028]],12)
      if(detail){const o=[front-1.35*k,rim,.72*k],r=.36;spar([o[0],floor,o[2]],[o[0],rim+.18,o[2]],.055,.05,8);fit.hoop([o[0],rim+.18+r,o[2]],[r,0,0],[0,r,0],.028,22,6)}
    })
    using({colour:blackTone},()=>box(a+.07,rim+1.36,0,.04,.1,.06))
    if(detail){
      // Jumping wires with their insulators, and the saw against nets on its frame at the bow
      const peak=c.saw?[X(.937),top(.937)+1.2,0]:[X(.985),top(.985)+.1,0],stern=garden?garden.at(-1)[0]+garden.at(-1)[1]:3*k,wire=(p,q)=>{line(p,q);if(detail>1){const l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);using({colour:[.05,.06,.05]},()=>{for(const d of [1.6,2.05,l-1.4])fit.turned(p.map((v,j)=>mix(v,q[j],d/l)),p.map((v,j)=>mix(v,q[j],(d+.24)/l)),[[0,.012],[.25,.055],[.75,.055],[1,.012]],7)})}}
      wire([front-.4*k+.3*k,rim,0],peak);for(const s of [1,-1])wire([front-Math.min(stern,3.2*k),rim-.3,s*.9*k],[X(.055),top(.055)+.15,s*deck(.055)*.7])
      if(c.saw)fit.steel(()=>{spar(peak,[X(.982),top(.982)+.05,0],.06);for(const s of [1,-1])spar(peak,[X(.9),top(.9),s*.35],.045);spar(peak,[X(.934),top(.934),0],.045);using({colour:darkTone},()=>{for(let i=1;i<14;i++){const q=i/14,x=mix(peak[0],X(.982),q),u=mix(peak[1],top(.982),q);face([[x-.11,u+.05,0],[x,u+.24,0],[x+.11,u+.02,0]],null,[0,0,1])}})},grey)
    }
  }
  if(c.points.ensign){const [a,b]=c.points.ensign;using({colour:grey},()=>spar([a,b-2.75,0],[a,b+.6,0],.035,.03,5))}
  // Guns on deck: place, length of the barrel, 1 forward or -1 aft
  // Drawn as if they pointed ahead; the shader of src/steelShip.js turns them.
  for(const [p,reach,back] of c.guns||[]){const x=X(p),f=top(p);using({mount:[x,0,back?Math.PI:0,2.5]},()=>fit.deckGun([x,f,0],reach,draw=>using({kick:reach>3?45:20},draw),{big:reach>4.4}))}
  // Mine shafts under round lids, those before the tower in a raised casing
  if(c.casing){const [from,to,w,h]=c.casing,a=X(from),b=X(to),low=(x,z)=>[x,top(x/L+.5)-.05,z],up=(x,z)=>[x,top(x/L+.5)+h,z];using({kind:0,colour:grey},()=>{for(const s of [1,-1])face([low(a,s*w),low(b,s*w),up(b-.4,s*w*.9),up(a+1.6,s*w*.9)],null,[0,0,s]);face([low(a,-w),low(a,w),up(a+1.6,w*.9),up(a+1.6,-w*.9)],null,[-.3,1,0]);face([low(b,-w),low(b,w),up(b-.4,w*.9),up(b-.4,-w*.9)],null,[1,0,0]);face([up(a+1.6,-w*.9),up(a+1.6,w*.9),up(b-.4,w*.9),up(b-.4,-w*.9)],null,[0,1,0])})}
  if(detail)using({colour:[.09,.095,.1]},()=>{for(const [from,to,count,out] of c.shafts||[])for(let i=0;i<count;i++)for(const s of out?[1,-1]:[1]){const p=mix(from,to,count>1?i/(count-1):0);tube(X(p),s*out*deck(p),.5,.5,top(p)-.02+(out?0:c.casing?.[3]||0),top(p)+.05+(out?0:c.casing?.[3]||0),{n:14})}})
  if(!detail)return
  // Hatches, lids over the torpedoes in the deck, bollards, chocks, anchor, mooring gear and the staff at the stern
  const clear=p=>!(c.guns||[]).some(([g])=>Math.abs(X(p)-X(g))<1.6)&&!(c.shafts||[]).some(([a,b])=>p>a-.02&&p<b+.02)&&(X(p)>front+1||X(p)<front-(round?c.tower[0]:garden0()))
  function garden0(){return c.garden?c.garden.at(-1)[0]+c.garden.at(-1)[1]+.8:4.4}
  for(const p of [.17,.3,.715,.79])if(clear(p))fit.lid([X(p),top(p),0],1.6,Math.min(.95,deck(p)*1.3),round?[.12,.127,.13]:undefined)
  if(detail>1){
    for(const [p,l,w,z] of [[.24,2.3,.7,0],[.76,2.6,.7,0],[.66,.7,.5,.4],[.345,.7,.5,-.4],[.84,.8,.5,0],[.13,.8,.5,0]])if(clear(p)&&Math.abs(z)+w/2<deck(p))fit.lid([X(p),top(p),z],l,w,round?[.12,.127,.13]:undefined)
    // Capstan and a mushroom ventilator, the towing eye and the listening gear on the fore deck
    using({kind:0,colour:darkTone},()=>{const p=.905,x=X(p),f=top(p);fit.turned([x,f,0],[x,f+.42,0],[[0,.24],[.1,.2],[.3,.13],[.65,.12],[.85,.2],[1,.18]],14);face([[x+.3,f+.02,.3],[x+.3,f+.02,-.3],[x-.3,f+.02,-.3],[x-.3,f+.02,.3]],null,[0,1,0]);const e=X(.992),h=top(.99);fit.hoop([e,h+.13,0],[.13,0,0],[0,.13,0],.03,14,5)})
    if(!round&&!c.small2)fit.steel(()=>{const x=X(.872),f=top(.872);fit.turned([x,f,0],[x,f+.55,0],[[0,.2],[.1,.12],[1,.1]],10);spar([x,f+.6,-.42],[x,f+.6,.42],.085,.085,10)})
    // A low rail beside the tower on both sides
    if(!round&&c.garden)for(const s of [1,-1]){const list=[];for(let x=front-1;x>front-6.5;x-=1.1){const p=x/L+.5;list.push([x,top(p),s*(deck(p)-.1)])}fit.railing(list,{heights:[.45,.9],step:2.2})}
  }
  for(const p of [.075,.2,.86])for(const s of [1,-1])fit.bollards([X(p),top(p),s*deck(p)*.68],Math.min(1,deck(p)));for(const p of [.055,.15,.955])for(const s of [1,-1])fit.chock([X(p),top(p),s*(deck(p)-.08)],.8)
  if(!c.small2){const a=shell(.945,.12,1);using({colour:blackTone},()=>box(a[0],a[1]-.42,a[2]-.04,1.15,.78,.1,.12));fit.anchor([a[0]+.1,a[1]+.02,a[2]+.04],.62)}
  fit.steel(()=>spar([X(.058),top(.058),0],[X(.058)-.5,top(.058)+2,0],.035,.022,6),rail);using({kind:5,colour:[.5,.5,.45]},()=>fit.ball([X(.045),top(.045)+.1,0],.06,7))
  if(c.snorkel)fit.steel(()=>{
    // The mast lies in its cradle along the port side of the deck, hinged beside the tower.
    const a=[front+.6,top(.62)+.24,-deck(.6)*.62],b=[front+7.6,top(.7)+.24,-deck(.7)*.58];fit.turned(a,b,[[0,.19],[.98,.17],[1,.14]],12);fit.turned([b[0]-.15,b[1],b[2]],[b[0]+.55,b[1],b[2]],[[0,.18],[.1,.27],[.6,.28],[.8,.2],[1,.03]],14);fit.ball([a[0],a[1],a[2]],.27,10);spar([a[0]-.05,a[1]-.3,a[2]-.24],[a[0]-.05,a[1]-.3,a[2]+.24],.12,.12,8)
    for(const q of [.3,.62,.9]){const p=a.map((v,j)=>mix(v,b[j],q));box(p[0],p[1]-.3,p[2],.12,.26,.5,.03);fit.hoop(p,[0,.19,0],[0,0,.19],.025,14,4)}
  })
}
const boat=(L,B,deep,high,front,more)=>{
  const c={draw:submarine,small:1,L,B,deep,high,front,form:seven,broad:1,slots:[[.08,.93,.62,.34,.55]],deck:[[0,high]],mounts:[],...more},x=(front-.5)*L,tall=c.form.round?c.tower[2]:1.5+1.85*(c.tall||1),top=high+tall,back=c.garden?c.garden.at(-1)[0]+c.garden.at(-1)[1]*1.25:3.4*(c.wide||1)
  // The hull has its own half breadths of the deck, the name `deck` belongs to the ships
  c.points={height:top+2,deck:high,keel:deep,small:true,german:true,low:true,masts:[[x-1,top+1.6],[x-2,top+1],[x-2,top+1]],flag:1,ensign:c.form.round?[-.445*L,2.65]:[x-back,top+1.45-(c.garden?.at(-1)[3]||0)],staff:[-.445*L,high+1.6],jack:[[x,top],[x,top]],funnels:[]}
  // The deck guns for steelGuns: 10.5 cm, 8.8 cm and 3.7 cm, told by their length
  c.decks=(c.guns||[]).map(([p,reach,back])=>({x:(p-.5)*L,z:0,dir:back?Math.PI:0,reach:2.5,cal:reach>4.5?.105:reach>3?.088:.037,light:false,mouths:[[reach,along(c.form.top,p)*high/along(c.form.top,.55)+1.14,0]]}))
  return c
}
const garden=(r=1.25,at=5.2)=>[[at,r,r,0,'c20']],flak=(k=1)=>[[6.3*k,2.1*k,1.75*k,0,'twins'],[9.7*k,1.6*k,1.5*k,.75,'c37']],steps=[[5.1,1.8,1.85,0,'twins'],[8.5,1.6,1.6,.85,'c37']]
const small={slots:[[.12,.9,.55,.3,.55]]},ocean={form:nine,wide:1.1,tall:1.1,slots:[[.07,.95,.95,.7,.6],[.8,.94,.95,.6,.28]]}
export const boats={
  uia:boat(72.4,6.2,4.3,1.3,.56,{...ocean,form:first,tall:1,wide:1.05,garden:garden(1.35,5.6),guns:[[.655,4.6]],saw:1}),
  uii:boat(40.9,4.1,3.8,1,.545,{...small,broad:.85,wide:.86}),uiib:boat(42.7,4.1,3.9,1,.545,{...small,broad:.85,wide:.86}),uiic:boat(43.9,4.1,3.8,1,.545,{...small,broad:.85,wide:.86}),uiid:boat(44,4.9,3.9,1,.545,{...small,broad:.85,wide:.86}),
  uviia:boat(64.5,5.9,4.4,1.1,.565,{garden:garden(),guns:[[.62,3.9]],saw:1}),uviib:boat(66.5,6.2,4.7,1.1,.565,{garden:garden(),guns:[[.615,3.9]],saw:1}),uviic:boat(67.1,6.2,4.7,1.1,.565,{garden:garden(),guns:[[.615,3.9]],saw:1}),
  uviic41:boat(67.1,6.2,4.7,1.1,.565,{garden:flak(),snorkel:1}),uviid:boat(76.9,6.4,5,1.15,.6,{garden:garden(),guns:[[.645,3.9]],shafts:[[.36,.48,5,0]],slots:[[.08,.93,.62,.34,.55]]}),uviif:boat(77.6,7.3,4.9,1.15,.59,{garden:flak()}),
  uix:boat(76.6,6.5,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]],saw:1}),uixb:boat(76.5,6.8,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]],saw:1}),
  uixc:boat(76.8,6.8,4.7,1.25,.535,{...ocean,garden:garden(1.5,5.6),guns:[[.609,4.9],[.4,2.6,-1]]}),uixc40:boat(76.8,6.9,4.7,1.25,.535,{...ocean,garden:steps,solid:1,snorkel:1}),
  uixd:boat(87.6,7.5,5.4,1.35,.53,{...ocean,garden:steps,solid:1,guns:[[.595,4.9]]}),uxb:boat(89.8,9.2,4.7,1.6,.567,{...ocean,form:ten,broad:1.25,wide:1.15,garden:garden(1.6,6.2),guns:[[.627,4.9],[.403,2.6,-1]],casing:[.704,.837,.95,.4],shafts:[[.749,.827,6,0],[.352,.389,3,.75],[.418,.4535,3,.75],[.54,.577,3,.75],[.602,.644,3,.75]]}),
  uxiv:boat(67.1,9.4,6.5,1.25,.535,{...ocean,broad:1.08,garden:garden(1.6,5.6),guns:[[.615,2.6],[.39,2.6,-1]]}),
  uxvii:boat(39,4.5,4.3,.8,.6,{form:sleek,broad:.55,one:1,tower:[5,1.4,2],slots:[[.35,.7,1.6,.9,.9,.12]]}),uxviib:boat(41.5,4.5,4.3,.8,.6,{form:sleek,broad:.55,one:1,tower:[5,1.4,2],slots:[[.35,.7,1.6,.9,.9,.12]]}),
  uxxi:boat(76.7,6.6,6.2,1.52,.555,{form:sleek,step:1,fins:3.3,planes:.75,tower:[13,2.8,3.9],slots:[[.3,.62,2.1,1.7,1.35,.14],[.72,.75,4,2,1.3,.18],[.755,.8,9,3.4,.7,.34],[.21,.24,.5,.3,1.5,.14]]}),uxxiii:boat(34.7,3,3.7,.8,.58,{form:sleek,broad:.6,one:1,tower:[4.8,1.3,2.2],slots:[[.35,.65,1.5,.9,1,.12]]})
}
