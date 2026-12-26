// The submarines of the German navy, 1935 to 1945. Hull, casing, tower and guns of the type VII C are measured on the general plan of U 570, as
// redrawn by the David Taylor Model Basin in 1942 (uboatarchive.net). The type XXI follows photographs of U 3008 taken by the US Navy in 1946.
// The type IX is measured on the boat's plans in the sketch book of the type IX C/40, the type X B on the plans of the Germaniawerft of 1941 (both
// uboatarchive.net). The other types carry these hulls to their own length, beam and draught. Their guns follow the recognition silhouettes of the
// US Navy, 1944, those of the type XIV British reports on U 459 and U 464. p counts along the boat from the stern (0) to the bow (1), heights from the water, half breadths in metres.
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
  const {using,box,tube,face,spar,line,vertex,index,prism}=kit,{L,B,deep}=c,n=[24,60,110][detail],X=p=>(p-.5)*L,form=c.form,wide=B/6.2,depth=deep/4.74,round=form.round
  const top=p=>along(form.top,p)*c.high/along(form.top,.55),deck=p=>along(form.deck,p)*c.broad
  // Skins given by a place for u and v
  function skin(nu,nv,place){
    const e=.002,first=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,a=place(Math.min(1,u+e),v),b=place(Math.max(0,u-e),v),p=place(u,Math.min(1,v+e)),q=place(u,Math.max(0,v-e)),s=a.map((w,k)=>w-b[k]),t=p.map((w,k)=>w-q[k])
      const m=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...m)||1,o=place(u,v);first.push(vertex(o,m.map(w=>w/l),[o[0],o[1]]))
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
    using({kind:0,colour:grey},()=>skin(n,[6,12,18][detail],(u,v)=>shell(s>0?u:1-u,v*cut,s)))
    using({kind:0,colour:below},()=>skin(n,[5,10,15][detail],(u,v)=>shell(s>0?u:1-u,cut+v*(1-cut),s)))
  }
  using({kind:2,colour:round?[.17,.18,.185]:[.15,.135,.11]},()=>{for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,a=[X(p),top(p),deck(p)],b=[X(q),top(q),deck(q)];face([a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],null,[0,1,0])}})
  // Flooding slots: from, to, step and length in metres, how far down the side
  if(detail)using({colour:black},()=>{for(const [from,to,step,long,down,high=.16] of c.slots)for(const s of [1,-1])for(let x=X(from);x<X(to);x+=step){
    const p=x/L+.5,q=(x+long)/L+.5,v=down/8,a=shell(p,v,s),b=shell(q,v,s),out=s*.025;if(a[1]<.12)continue
    face([[a[0],a[1]+high/2,a[2]+out],[b[0],b[1]+high/2,b[2]+out],[b[0],b[1]-high/2,b[2]+out*1.6],[a[0],a[1]-high/2,a[2]+out*1.6]],null,[0,0,s])
  }})
  // Rudders, hydroplanes and screws under the water
  using({kind:0,colour:below},()=>{
    const stern=X(.067),y=-2.6*depth,w=round&&c.one?.1:B*.21
    const plate=(x,l,z0,z1,h)=>{for(const s of [1,-1])prism([[x+l,s*z0],[x+l*.7,s*z1],[x-l*.6,s*z1],[x-l*.6,s*z0]],[[x+l,s*z0],[x+l*.7,s*z1],[x-l*.6,s*z1],[x-l*.6,s*z0]],h-.06,h+.1)}
    plate(stern,1,.2,c.fins||B*.35,-2.1*depth);plate(X(c.planes||.87),1.4,.4,B*.4,round?-.3:-2.6*depth)
    for(const s of c.one?[1]:[1,-1]){const z=c.one?0:s*w;box(stern-.6,-3.2*depth,z,1.4,2*depth,.16);spar([X(.16),y,z*.7],[stern+.8,y,z],.13)
      using({colour:[.42,.31,.12]},()=>{for(let k=0;k<3;k++){const a=k/3*2*Math.PI+.4,r=.78;face([[stern+.7,y,z],[stern+.86,y+Math.cos(a-.28)*r,z+Math.sin(a-.28)*r],[stern+.6,y+Math.cos(a+.28)*r,z+Math.sin(a+.28)*r]],null,[1,0,0])}})}
  })
  const gun=(x,y,turn,reach,twin,shield)=>{const d=Math.sign(turn);using({kind:0,colour:[.13,.137,.142]},()=>{tube(x,0,.2,.2,y,y+.75,{n:8});for(const z of twin?[.13,-.13]:[0])spar([x-d*.5,y+.95,z],[x+d*reach,y+1.05,z],.055,.035,6);if(shield)box(x+d*.25,y+.6,0,.1,.75,1.1)})}
  const front=X(c.front),y=top(c.front-.05)-.05
  if(round)sail();else tower()
  function sail(){
    const [l,w,h]=c.tower,s0=c.step?[[0,2.9/3.75],[.15,2.95/3.75],[.185,.98],[.5,1],[.6,.94],[.75,.68],[.9,.28],[1,.04]]:[[0,.72],[.06,.9],[.2,1],[.45,1],[.65,.8],[.85,.4],[1,.05]]
    const breadth=[[0,.06],[.02,.42],[.06,.7],[.14,.92],[.3,1],[.45,.99],[.6,.86],[.8,.55],[1,.06]],high=u=>along(s0,u)*h,half=u=>along(breadth,u)*w/2
    const cross=(u,v)=>{const a=half(u),b=high(u),list=[[1,0],[1,.55],[.95,.82],[.78,.95],[.4,1],[0,1.01]],q=v*5,i=Math.min(4,Math.floor(q));return [mix(list[i][0],list[i+1][0],q-i)*a,mix(list[i][1],list[i+1][1],q-i)*b]}
    using({kind:0,colour:grey},()=>{for(const s of [1,-1])skin([20,40,70][detail],[5,10,15][detail],(u,v)=>{const q=s>0?1-u:u,[z,a]=cross(q,1-v);return [front-q*l,y+a,s*z]})})
    if(!detail)return
    using({colour:black},()=>{
      for(const u of c.step?[.23,.32,.42]:[.3])tube(front-u*l,0,.34,.3,y+high(u)-.02,y+high(u)*1.01+.03,{n:12})
      const slit=(u0,u1,h0,h1)=>{for(const s of [1,-1]){const at=(u,k)=>{const [z,a]=cross(u,k);return [front-u*l,y+a,s*(z+.03)]};face([at(u0,h1),at(u1,h1),at(u1,h0),at(u0,h0)],null,[0,0,s])}}
      if(c.step){slit(.2,.34,.43,.385);slit(.13,.17,.19,.03);slit(.5,.55,.19,.03)}else slit(.1,.2,.4,.33)
    })
    if(c.step)for(const [u,d] of [[.08,1],[.62,-1]])using({kind:0,colour:[.13,.137,.142]},()=>{const x=front-u*l,f=y+high(u)-.25;tube(x,0,.82,.82,f,f+.42,{n:18});tube(x,0,.82,.82,f+.42,f+.62,{n:18,taper:.7});for(const z of [.2,-.2])spar([x+d*.5,f+.38,z],[x+d*1.9,f+.5,z],.05,.035,6)})
    using({colour:[.2,.21,.215]},()=>{const a=front-l*(c.step?.34:.4),t=y+h*.95;spar([a,t,0],[a,t+2.6,0],.1);spar([a-.9,y+h*.4,0],[a-.9,t+1.7,0],.09);spar([a-.05,t+2.6,0],[a+.12,t+2.6,0],.12);if(c.step){spar([a-1.8,y+h*.4,.3],[a-1.8,t+1.5,.3],.17);tube(a-1.8,.3,.3,.24,t+1.45,t+1.85,{n:10})}})
  }
  function tower(){
    const k=c.wide||1,garden=c.garden
    // Outline of the fairing: metres behind its front, half breadth
    const upper=[[0,.12],[.2,.45],[.6,.78],[1.2,.98],[2.2,1.08],[3.3,1]].map(([a,b])=>[a*k,b*k]),low=garden?[...upper,[4.4*k,.75*k],[5.2*k,.5*k],[6.4*k,.45*k]]:[...upper.slice(0,-1),[3*k,.75*k],[3.4*k,.3*k]]
    const lap=(list,by=0,grow=0)=>[...list.map(([a,b])=>[front-a+by*Math.max(0,1-a/1.5),b+grow]),...list.toReversed().map(([a,b])=>[front-a+by*Math.max(0,1-a/1.5),-b-grow])]
    const floor=y+1.85*(c.tall||1),rim=floor+1.5,bridge=garden?upper:low
    const wall=(list,y0,y1,lean=0)=>{const a=lap(list),b=lap(list,lean);for(let i=0;i<a.length;i++){const j=(i+1)%a.length,p=a[i],q=a[j],u=b[i],v=b[j],m=[q[1]-p[1],0,-(q[0]-p[0])],s=m[2]*((p[1]+q[1])/2)+m[0]*((p[0]+q[0])/2-front+1.6)<0?-1:1;face([[p[0],y0,p[1]],[q[0],y0,q[1]],[v[0],y1,v[1]],[u[0],y1,u[1]]],null,m.map(w=>w*s))}}
    using({kind:0,colour:grey},()=>{
      wall(low,y-.1,floor);wall(bridge,floor,rim,.3*k)
      if(detail){prism(lap(low,0,.1),lap(low,0,.13),floor-.12,floor,{lidKind:2});prism(lap(bridge,.32*k,.02),lap(bridge,.4*k,.13),rim-.1,rim,{lid:false})}else prism(lap(low),lap(low),floor-.1,floor)
    })
    using({colour:black},()=>face(lap(bridge).map(([x,z])=>[x,floor+.05,z*.94]),null,[0,1,0]))
    // Platforms for the light guns: how far behind the front, half length, half breadth, how much lower, guns
    for(const [back,a,b,down,guns] of garden||[]){
      const x=front-back,f=floor-down,round=Array.from({length:21},(_,i)=>i/20*2*Math.PI)
      using({kind:0,colour:grey},()=>{tube(x,0,a,b,f-.12,f,{n:20,lidKind:2});if(down)if(c.solid)tube(x,0,a*.95,b*.62,y-.1,f-.1,{n:20});else for(const s of [.5,-.5])spar([x+a*s,y-.1,0],[x+a*s,f-.1,0],.14)})
      if(detail)for(let i=0;i<20;i++){const p=(r,t,up)=>[x+Math.cos(t)*a*r,f+up,Math.sin(t)*b*r],s=round[i],t=round[i+1];if(Math.cos(s)>.75&&Math.cos(t)>.75)continue
        spar(p(1.28,s,1.05),p(1.28,t,1.05),.035,.035,4);line(p(1.12,s,.5),p(1.12,t,.5),grey);if(i%2===0)spar(p(1,s,0),p(1.28,s,1.05),.03,.03,4)}
      if(guns==='twins')for(const z of [.85,-.85])using({kind:0,colour:[.13,.137,.142]},()=>{tube(x,z,.2,.2,f,f+.8,{n:8});for(const q of [.12,-.12])spar([x+.5,f+.98,z+q],[x-1.5,f+1.12,z+q],.05,.03,6);if(detail)box(x-.25,f+.65,z,.08,.7,.8)})
      else if(guns==='quad')using({kind:0,colour:[.13,.137,.142]},()=>{tube(x,0,.35,.35,f,f+.7,{n:10});for(const [q,u] of [[.3,.85],[-.3,.85],[.3,1.15],[-.3,1.15]])spar([x+.5,f+u,q],[x-1.4,f+u+.12,q],.045,.03,6);if(detail)box(x-.3,f+.55,0,.08,1,1.5)})
      else gun(x,f,-1,guns==='c37'?2.1:1.4,0,guns==='c37')
    }
    using({colour:[.2,.21,.215]},()=>{const a=front-2.6*k,b=front-.75*k;spar([a,floor,0],[a,rim+1.5,0],.11);spar([a-.02,rim+1.5,0],[a+.2,rim+1.5,0],.11);spar([b,floor,0],[b,rim+.55,0],.1)
      if(detail)for(let i=0;i<12;i++){const s=i/6*Math.PI,t=(i+1)/6*Math.PI,x=front-1.3*k,r=.42;spar([x+r*Math.cos(s),rim+.55+r*Math.sin(s),.35],[x+r*Math.cos(t),rim+.55+r*Math.sin(t),.35],.03,.03,4)}})
    if(detail){
      // Jumping wires, and the saw against nets on its frame at the bow
      const peak=c.saw?[X(.937),top(.937)+1.2,0]:[X(.985),top(.985)+.1,0],aft=garden?garden.at(-1)[0]+garden.at(-1)[1]:3*k
      line([front-.4*k,rim,0],peak);for(const s of [1,-1])line([front-Math.min(aft,3.2*k),rim-.3,s*.9*k],[X(.055),top(.055)+.15,s*deck(.055)*.7])
      if(c.saw)using({kind:0,colour:grey},()=>{spar(peak,[X(.982),top(.982)+.05,0],.07);for(const s of [1,-1])spar(peak,[X(.9),top(.9),s*.35],.05);spar(peak,[X(.934),top(.934),0],.05);using({colour:black},()=>{for(let i=1;i<9;i++){const q=i/9,x=mix(peak[0],X(.982),q),u=mix(peak[1],top(.982),q);face([[x-.12,u+.05,0],[x,u+.26,0],[x+.12,u+.02,0]],null,[0,0,1])}})})
    }
  }
  if(c.points.ensign){const [a,b]=c.points.ensign;using({colour:grey},()=>spar([a,b-2.75,0],[a,b+.6,0],.035,.03,5))}
  // Guns on deck: place, length of the barrel, 1 forward or -1 aft
  // Drawn as if they pointed ahead; the shader of src/steelShip.js turns them.
  for(const [p,reach,back] of c.guns||[]){const d=1,x=X(p),f=top(p);using({kind:0,colour:[.13,.137,.142],mount:[x,0,back?Math.PI:0,2.5]},()=>{tube(x,0,.62,.62,f-.05,f+.12,{n:14});tube(x,0,.36,.3,f,f+.85,{n:12});box(x-d*.1,f+.8,0,1.25,.42,.5,.12);using({kick:reach>3?45:20},()=>{spar([x+d*.4,f+1.05,0],[x+d*reach*.55,f+1.09,0],.14,.11);spar([x+d*reach*.55,f+1.09,0],[x+d*reach,f+1.14,0],.09,.07)});spar([x-d*1,f+1.02,0],[x+d*.4,f+1.05,0],.17);if(detail)for(const s of [1,-1]){spar([x,f+.95,s*.3],[x-d*.75,f+.75,s*.62],.05);tube(x-d*.3,s*.55,.12,.12,f+.9,f+1.1,{n:8})}})}
  // Mine shafts under round lids, those before the tower in a raised casing
  if(c.casing){const [from,to,w,h]=c.casing,a=X(from),b=X(to),low=(x,z)=>[x,top(x/L+.5)-.05,z],up=(x,z)=>[x,top(x/L+.5)+h,z];using({kind:0,colour:grey},()=>{for(const s of [1,-1])face([low(a,s*w),low(b,s*w),up(b-.4,s*w*.9),up(a+1.6,s*w*.9)],null,[0,0,s]);face([low(a,-w),low(a,w),up(a+1.6,w*.9),up(a+1.6,-w*.9)],null,[-.3,1,0]);face([low(b,-w),low(b,w),up(b-.4,w*.9),up(b-.4,-w*.9)],null,[1,0,0]);face([up(a+1.6,-w*.9),up(a+1.6,w*.9),up(b-.4,w*.9),up(b-.4,-w*.9)],null,[0,1,0])})}
  if(detail)using({colour:[.09,.095,.1]},()=>{for(const [from,to,count,out] of c.shafts||[])for(let i=0;i<count;i++)for(const s of out?[1,-1]:[1]){const p=mix(from,to,count>1?i/(count-1):0);tube(X(p),s*out*deck(p),.5,.5,top(p)-.02+(out?0:c.casing?.[3]||0),top(p)+.05+(out?0:c.casing?.[3]||0),{n:14})}})
  if(!detail)return
  // Hatches, bollards, anchor, and the staff at the stern
  using({colour:[.09,.09,.085]},()=>{if(!round)for(const p of [.16,.3,.715,.79])box(X(p),top(p)-.03,0,1.5,.08,.8,.1)})
  using({colour:black},()=>{for(const p of [.075,.2,.9])for(const s of [1,-1])for(const d of [0,.55])spar([X(p)+d,top(p),s*deck(p)*.72],[X(p)+d,top(p)+.3,s*deck(p)*.72],.08,.08,6);if(!c.small2){const a=shell(.945,.12,1);box(a[0],a[1]-.35,a[2]+.05,1.1,.6,.12)}})
  using({kind:0,colour:grey},()=>spar([X(.058),top(.058),0],[X(.058)-.5,top(.058)+2,0],.04,.03))
  if(c.snorkel)using({colour:[.12,.125,.13]},()=>{spar([front+.8,top(.62)+.16,deck(.6)*.55],[front+7.6,top(.7)+.16,deck(.7)*.5],.16);tube(front+7.7,deck(.7)*.5,.24,.22,top(.7),top(.7)+.5,{n:10})})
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
