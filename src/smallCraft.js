// Draws destroyers, torpedo boats, minesweepers and motor boats for the model on its stand, from the lists in src/smallCraftPlans.js.
// Loaded only where such a model is shown, see src/shipStage.js and, for the ships seen up close in the 3D battles, src/fineShipWorker.js. Metres; +x points to the bow.
import {craft} from './steelShip.js'
import {craftFittings,smoothed,darkTone,blackTone,brass,rail} from './craftFittings.js'
import {plans} from './smallCraftPlans.js'
import './navies/centralPlans.js'
import './navies/latinPlans.js'
import './navies/japanesePlans.js'
import './navies/americanPlans.js'
import {steelFittings} from './steelFittings.js'
import {start,startFunnel} from './partMarks.js'
const mix=(a,b,k)=>a+(b-a)*k,rad=Math.PI/180,range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),clamp=v=>Math.max(0,Math.min(1,v))
const read=(list,f)=>{const i=Math.max(1,list.findIndex(p=>p[0]>=f)),[a,u]=list[i-1],[b,v]=list[i];return mix(u,v,clamp((f-a)/(b-a||1)))}
const sides=z=>Array.isArray(z)?z:z>0?[z,-z]:[z]
const noise=(x,s)=>{const f=k=>{const v=Math.sin(k*127.1+s*311.7)*43758.5;return v-Math.floor(v)},i=Math.floor(x),q=x-i;return mix(f(i),f(i+1),q*q*(3-2*q))}

craft.fine=Object.fromEntries(Object.entries(plans).map(([name,plan])=>[name,(kit,c,ship,mounts,rich)=>draw(rich?kit:lighter(kit),c,ship,mounts,plan,rich)]))

/** The tools for the medium version: round parts with fewer sides, thin bars as lines. Bars of a gun that turns are left out, because lines stand still. */
function lighter(kit){
  const few=n=>Math.min(n??10,10),still={turning:false}
  return {...kit,still,spar:(a,b,r0,r1=r0,n=5)=>Math.max(r0,r1)<.075?still.turning||kit.line(a,b,[.1,.105,.11]):kit.spar(a,b,r0,r1,Math.min(n,5)),tube:(x,z,a,b,y0,y1,o={})=>kit.tube(x,z,a,b,y0,y1,{...o,n:few(o.n)})}
}

function draw(kit,c,ship,mounts,s,rich){
  const {using,box,tube,ring,face,spar,line,prism,vertex,index}=kit,all=craftFittings(kit),none=()=>{}
  // The medium version has no crew, ladders, hoops or small fittings, and its rails are lines.
  const own=rich?all:{...all,man:none,ladder:none,hoop:none,bollards:none,buoy:none,hatch:none,ball:(at,r,n)=>all.ball(at,r,6),turned:(a,b,list,n=12)=>all.turned(a,b,list,Math.min(n,Math.max(...list.map(p=>p[1]))>.6?12:6)),
    railing:points=>{for(let i=1;i<points.length;i++)for(const h of [.5,1])line([points[i-1][0],points[i-1][1]+h,points[i-1][2]],[points[i][0],points[i][1]+h,points[i][2]],rail)}}
  const {turned,ball,pipe,hoop,swept,railing,ladder,man}=own,{L,B,X,top,deckAt,paint}=ship,{grey}=paint,boat=!!s.boat
  const shade=(k,colour=grey)=>colour.map(v=>v*k),seam=shade(.35,paint.hull),wood=s.deck==='wood'

  // Half breadths at the deck and at the water: from a plan, or the usual lines of such ships.
  const entry=s.entry||.45,stern=s.stern||.6
  const wide=(f,wet)=>{
    if(c.lines){const i=wet?2:1;return read(c.lines.map(p=>[p[0],p[i]]),f)}
    const bow=f<entry?1-(1-f/entry)**(wet?1.65:2.35):1,aft=f>.58?mix(1,wet?stern*.72:stern,((f-.58)/.42)**(wet?1.9:2.2)):1,end=f>.965&&!s.transom?Math.sqrt(Math.max(0,1-((f-.965)/.035)**2)):1
    return Math.max(.03,B/2*bow*aft*(wet?.97:1)*mix(.12,1,end))
  }
  const rake=s.rake??3,back=s.back??-1.2,shift=(f,k)=>-rake*(1-k)*Math.max(0,1-f/.14)**1.2-back*(1-k)*Math.max(0,(f-.93)/.07)
  /** A point of the side: place, share of the height between water (0) and deck (1). Below the water the hull draws in. */
  const skin=(f,k,side,out=0)=>{
    const t=deckAt(f),up=Math.max(0,k),flare=mix(1.7,1,clamp(f/.4)),knee=s.knuckle&&k>s.knuckle[0]?mix(1,s.knuckle[1],clamp((k-s.knuckle[0])/(1-s.knuckle[0]))*clamp((f-.02)*20)):1,z=k<0?wide(f,1)*(1+k*.28):mix(wide(f,1),wide(f,0),s.knuckle?clamp(up/s.knuckle[0])**.8:up**flare)*knee
    return [X(f)+shift(f,k),k<0?k*(s.deep||3):t*k,side*(z+out)]
  }
  const half=(f,y)=>{const t=deckAt(f);return Math.abs(skin(f,Math.min(1,y/t),1)[2])},point=(f,y,side)=>skin(f,Math.min(1,y>=top(f)-.01?1:y/deckAt(f)),side)
  const fit=steelFittings(kit,{...c,houses:[],forms:[...(s.houses||[]).filter(h=>!h[0]).map(([,y,edge])=>[0,y,outline(edge)]),...(s.taken||[]).map(e=>[0,1,outline(e)])],funnels:(s.funnels||[]).map(([f,l,w])=>[f,l*.6,w*.6]),tubes:(s.banks||[]).filter(b=>!b[2]).map(b=>b[0]),boats:undefined,masts:c.masts,breakwater:undefined},{...ship,half,point})

  start('hull')
  // The hull, plate by plate, with faded paint and rust below the scuppers
  const cuts=rich?120:44,stations=range(cuts+1,i=>{const k=i/cuts;return k<.5?k*k*.5+k*.75:1-((1-k)**2*.5+(1-k)*.75)});for(const [f] of c.deck)if(f)stations.push(f-.0002,f+.0002);stations.sort((a,b)=>a-b)
  const water=s.water||.55,rows=rich?[1,.94,.8,.65,.5,.35,.22]:[1,.6,.22]
  const worn=(base,f,y,t)=>{const x=f*L,down=Math.max(0,t-y),streak=Math.max(0,noise(x*1.6,5)-.66)*2*Math.min(1,down*2)*Math.max(0,1-down/2.4),q=.9+.1*noise(x*.13,3)+.08*noise(x*.9,4);return base.map((v,i)=>mix(v*q*(1-.25*Math.max(0,1-(y-water)/.7)),[.17,.1,.06][i],streak*.3*(s.clean?.3:1)))}
  for(const side of [1,-1])for(const part of [0,1])using({kind:0,colour:paint.hull},()=>{
    const list=part?[[water,0],[0,0],[-1,1]]:[...rows.map(k=>[k,2]),[water,0]],first=[]
    for(const [k,how] of list)for(const f of stations){
      const t=deckAt(f),v=how===2?mix(water/t,1,(k-.22)/.78):how?k:k/t,e=.0015,g=Math.min(1-e,Math.max(e,f)),a=skin(g-e,v,side),b=skin(g+e,v,side),p=skin(g,v-.04,side),q=skin(g,v+.04,side),u=b.map((w,i)=>w-a[i]),w=q.map((r,i)=>r-p[i]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=(Math.hypot(...m)||1)*(m[2]*side<0?-1:1)
      const o=skin(f,v,side);kit.tint(part?[.022,.023,.025]:worn(paint.hull,f,o[1],t));first.push(vertex(o,m.map(z=>z/l),[o[0],o[1]]))
    }
    const n=stations.length;for(let j=0;j<list.length-1;j++)for(let i=0;i<n-1;i++){const a=first[j*n+i],b=first[j*n+i+1],d=first[(j+1)*n+i],e=first[(j+1)*n+i+1];index.push(a,d,b,b,d,e)}
  })
  if(wide(1,0)>.2)using({kind:0,colour:paint.hull},()=>{const e=[...rows.map(k=>mix(water/deckAt(1),1,(k-.22)/.78)),0];for(let i=1;i<e.length;i++)face([skin(1,e[i-1],1),skin(1,e[i],1),skin(1,e[i],-1),skin(1,e[i-1],-1)],null,[-1,0,0])})
  const deckColour=s.deckColour||paint.deck
  start('deck')
  using({kind:wood?2:0,colour:deckColour},()=>{for(let i=0;i<stations.length-1;i++){
    const f=stations[i],g=stations[i+1],a=skin(f,1,1),b=skin(g,1,1),d=(skin(f,1,1)[2])*.03,e=b[2]*.03
    if(top(f)!==top(g)){using({kind:0,colour:grey},()=>{face([[a[0],b[1]-.05,a[2]],[a[0],a[1],a[2]],[a[0],a[1],-a[2]],[a[0],b[1]-.05,-a[2]]],null,[-1,0,0]);if(top(f)-top(g)>1.5)for(const z of [a[2]*.45,-a[2]*.45])using({colour:shade(.55)},()=>box(a[0]-.03,b[1]+.2,z,.06,1.6,.65))});continue}
    for(const q of [1,-1])face([[a[0],a[1],q*a[2]],[b[0],b[1],q*b[2]],[b[0],b[1]+e,0],[a[0],a[1]+d,0]],null,[0,1,0])
  }})
  start('hull')
  // Seams, scuttles, the bilge of the deck edge and numbers of the draught
  const run=(k,from,to)=>{for(const q of [1,-1]){let was;for(let i=0;i<=70;i++){const p=skin(mix(from,to,i/70),k,q,.012);was&&line(was,p,seam);was=p}}}
  if(!rich);else if(!s.wooden){run(.35,.02,.985);run(.68,.015,.985);for(let x=.03;x<.98;x+=5.2/L)for(const q of [1,-1]){let was;for(let i=0;i<=5;i++){const p=skin(x,mix(.14,1,i/5),q,.012);was&&line(was,p,seam);was=p}}}
  else for(const k of [.2,.4,.6,.8])run(k,.03,.99)
  for(const [from,to,step,k,r=.15] of rich&&s.scuttles||[])for(let f=from;f<=to;f+=step/L)for(const q of [1,-1]){
    const p=skin(f,k,q,.02),a=skin(f,k+.05,q,.02),t=[a[0]-p[0],a[1]-p[1],a[2]-p[2]],l=Math.hypot(...t),u=t.map(v=>v/l),b=skin(f+.002,k,q,.02),w=[b[0]-p[0],b[1]-p[1],b[2]-p[2]],m=Math.hypot(...w),h=w.map(v=>v/m),n=[u[1]*h[2]-u[2]*h[1],u[2]*h[0]-u[0]*h[2],u[0]*h[1]-u[1]*h[0]],o=n[2]*q<0?-1:1
    using({kind:4,colour:[.012,.016,.02]},()=>face(range(9,i=>{const e=i/9*2*Math.PI;return p.map((v,j)=>v+u[j]*r*Math.cos(e)+h[j]*r*Math.sin(e))}),null,[0,0,q]))
    using({kind:0,colour:shade(.75,paint.hull)},()=>hoop(p.map((v,j)=>v+n[j]*o*.01),u.map(v=>v*r),h.map(v=>v*r),.022,9,3))
  }
  if(s.rubbing)for(const k of s.rubbing)using({kind:0,colour:shade(.8,paint.hull)},()=>{for(const q of [1,-1])pipe(range(41,i=>skin(mix(.02,.99,i/40),k,q,.03)),.06,5)})
  start('deck')
  if(!boat&&rich)fit.deck(stations)
  else for(const [g,e] of boat||!c.deck[1]?[[s.rail?.[0]??.02,s.rail?.[1]??.98]]:[[.01,c.deck[1][0]-.001],[c.deck[1][0]+.001,.99]])for(const q of [1,-1])railing(range(s.rail?.[2]||22,i=>{const f=mix(g,e,i/((s.rail?.[2]||22)-1)),p=skin(f,1,q);return [p[0],p[1],p[2]-q*.12]}),{heights:[.4,.75],step:1.7,r:.014})
  // Wedge before the forward gun against the sea, and the propeller guards
  if(s.breaker){const [f,g]=s.breaker;for(const q of [1,-1])using({kind:0,colour:grey},()=>{const a=[X(f),deckAt(f),0],b=[X(g),deckAt(g),q*(half(g,9)-.5)];face([a,b,[b[0]-.2,b[1]+.55,b[2]],[a[0]-.25,a[1]+.75,0]],null,[1,0,0]);for(const k of [.3,.65]){const p=a.map((v,i)=>mix(v,b[i],k));spar([p[0]-.15,p[1]+.6,p[2]],[p[0]-.8,p[1],p[2]],.03,.03,4)}})}
  if(s.guard)for(const q of [1,-1])using({kind:0,colour:shade(.8,paint.hull)},()=>{const f=s.guard,a=skin(f-.018,.42,q),b=skin(f+.018,.42,q),z=q*(Math.abs(a[2])+1);pipe([a,[a[0]-.5,a[1],z],[b[0]+.5,b[1],z],b],.075,6);for(const e of [0,1])spar([X(f)+(e-.5)*1.6,a[1],z],skin(f+(e-.5)*.01,.75,q),.05,.05,5)})

  start('house')
  // Houses. Foot 0 stands on the deck; outlines run from bow to stern as [place, half breadth], or from, to and half breadth with cut corners.
  function outline(e){if(Array.isArray(e[0]))return e;const [a,b,w,cut=.5]=e,d=cut/L;return [[a,w-cut],[a+d,w],[b-d*.6,w],[b,w-cut*.6]]}
  const around=(e,round)=>{const list=round?smoothed(e,round===true?4:round):e;return [...list.map(([f,w])=>[X(f),w]),...list.toReversed().map(([f,w])=>[X(f),-w])].filter((p,i,a)=>{const q=a[(i+1)%a.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.01})}
  const cap=(loop,y,colour=deckColour,kind=wood?2:0)=>using({kind,colour},()=>{const n=loop.length/2;for(let i=0;i<Math.floor(n)-1;i++){const a=loop[i],b=loop[i+1],d=loop[loop.length-1-i],e=loop[loop.length-2-i];face([[a[0],y,a[1]],[b[0],y,b[1]],[e[0],y,e[1]],[d[0],y,d[1]]],null,[0,1,0])}})
  const fence=(loop,y,high)=>railing([...loop,loop[0]].map(([x,z])=>[x,y,z*.985]),{heights:high||[.35,.7,1.02],step:1.7,r:.016})
  const walls=(loop,y0,y1,colour=grey)=>using({kind:0,colour},()=>loop.forEach(([x,z],i)=>{
    const [u,v]=loop[(i+1)%loop.length],foot=x=>y0?y0:deckAt(clamp(.5-x/L))-.12,out=[z-v,0,u-x],mid=[(x+u)/2-X(.5),(z+v)/2],l=Math.hypot(out[0],out[2])||1,way=out[2]*Math.sign(mid[1]||1)<0||(Math.abs(mid[1])<.01&&out[0]*(mid[0]-(loop[0][0]+loop[Math.floor(loop.length/2)-1][0])/2)<0)?-1:1
    // Rounded fronts are lit smoothly.
    const n=i=>{const a=loop[(i+loop.length-1)%loop.length],b=loop[i%loop.length],d=loop[(i+1)%loop.length],p=[a[1]-b[1],b[0]-a[0]],q=[b[1]-d[1],d[0]-b[0]],lp=Math.hypot(...p)||1,lq=Math.hypot(...q)||1,cos=(p[0]*q[0]+p[1]*q[1])/lp/lq;return cos>.8?[p[0]/lp+q[0]/lq,p[1]/lp+q[1]/lq]:null},one=v=>{const m=v||[out[0],out[2]],k=Math.hypot(...m)||1;return [way*m[0]/k,0,way*m[1]/k]}
    const a=one(n(i)),b=one(n(i+1)),k=[vertex([x,foot(x),z],a,[0,0]),vertex([u,foot(u),v],b,[l,0]),vertex([u,y1,v],b,[l,1]),vertex([x,y1,z],a,[0,1])];index.push(k[0],k[1],k[2],k[0],k[2],k[3])
  }))
  /** Things along the walls: what, height, step in metres. */
  function along(loop,y0,y1,{ports=y1-y0>1.9||!y0,glass,doors=true}={}){
    if(!rich&&!glass)return
    let far=.8;loop.forEach(([x,z],i)=>{
      const [u,v]=loop[(i+1)%loop.length],l=Math.hypot(u-x,v-z);if(l<.01)return
      const t=[(u-x)/l,(v-z)/l],o0=[-t[1],t[0]],s1=o0[1]*((z+v)/2)<-.001||(Math.abs(z+v)<.02&&o0[0]*((x+u)/2-(loop[0][0]+loop[Math.floor(loop.length/2)-1][0])/2)<0)?-1:1,o=[o0[0]*s1,o0[1]*s1],at=(q,h,e=.025)=>[x+t[0]*q+o[0]*e,h,z+t[1]*q+o[1]*e]
      if(glass){const [h,high=.5,w=.55]=glass,n=Math.max(1,Math.floor(l/(w+.13)));if(l>.35&&o[0]>-.8)for(let j=0;j<n;j++){const m=(j+.5)*l/n,g=Math.min(w,l/n-.1)/2;using({kind:4,colour:[.02,.035,.045]},()=>face([at(m-g,h),at(m+g,h),at(m+g,h+high),at(m-g,h+high)],null,[o[0],0,o[1]]));using({kind:0,colour:shade(.6)},()=>pipe([at(m-g,h),at(m+g,h),at(m+g,h+high),at(m-g,h+high),at(m-g,h)],.018,3))}}
      else if(ports)for(;far<l-.4;far+=1.9){const base=y0||deckAt(clamp(.5-at(far,0)[0]/L)),door=doors&&Math.round((far+x)*.7)%4===2&&y1-base>1.7&&l>1.4
        if(door){using({kind:0,colour:shade(.72)},()=>face([at(far-.36,base+.25),at(far+.36,base+.25),at(far+.36,Math.min(y1-.1,base+1.95)),at(far-.36,Math.min(y1-.1,base+1.95))],null,[o[0],0,o[1]]));for(const h of [.5,1.6])spar(at(far-.36,base+h,.04),at(far-.2,base+h,.04),.025,.025,4)}
        else if(y1-base>1.6){const p=at(far,base+1.45);using({kind:4,colour:[.012,.016,.02]},()=>face(range(8,j=>{const w=j/8*2*Math.PI;return [p[0]+t[0]*.15*Math.cos(w),p[1]+.15*Math.sin(w),p[2]+t[1]*.15*Math.cos(w)]}),null,[o[0],0,o[1]]));using({kind:0,colour:shade(.75)},()=>hoop(p,[t[0]*.15,0,t[1]*.15],[0,.15,0],.02,8,3))}}
      far-=l;if(far<.4)far=.8
    })
  }
  for(const [y0,y1,edge,o={}] of s.houses||[]){
    const loop=around(outline(edge),o.round);walls(loop,y0,y1,o.colour);if(o.open){using({kind:0,colour:shade(.8)},()=>swept(loop,[[-.05,y0+.05],[-.05,y1],[.04,y1],[.04,y1-.07],[0,y1-.08]]));cap(loop,(y0||deckAt(.5))+.08)}else{using({kind:0,colour:grey},()=>swept(loop,[[0,y1-.09],[.06,y1-.08],[.06,y1]]));cap(loop.map(p=>p),y1,o.roof);if(o.rail!==0)fence(loop,y1)}
    if(!o.open)along(loop,y0,y1,o)
  }
  // Decks on struts: height, outline, what goes round it: rail, or the height of a bulwark or cloth
  for(const [y,edge,o={}] of s.slabs||[]){
    const loop=around(outline(edge),o.round);using({kind:0,colour:grey},()=>swept(loop,[[-.02,y-.16],[0,y-.15],[0,y]]));cap(loop,y);using({kind:0,colour:shade(.5)},()=>cap(loop,y-.16,shade(.5),0))
    if(o.wall){using({kind:0,colour:o.cloth?[.4,.39,.34]:grey},()=>swept(loop,[[0,y],[0,y+o.wall],[-.05,y+o.wall],[-.05,y]]));using({kind:0,colour:rail},()=>pipe([...loop,loop[0]].map(([x,z])=>[x,y+o.wall,z]),.03,5))}else if(o.rail!==0)fence(loop,y)
    for(const [f,z] of o.posts||[])for(const q of sides(z)){const base=o.foot||deckAt(f);using({kind:0,colour:grey},()=>{spar([X(f),base,q],[X(f),y-.1,q],.07,.07,7);spar([X(f),y-1,q],[X(f),y-.1,q*.72],.045,.045,5)})}
  }
  // Round tubs with a wall, and solid round trunks: place, off the middle, foot, top, radius
  for(const [f,z,y0,y1,r,o] of s.tubs||[])for(const q of sides(z)){const base=y0||deckAt(f),x=X(f);using({kind:0,colour:grey},()=>{if(o!==undefined&&o!==1)turned([x,o||deckAt(f),q],[x,base,q],[[0,r*.45],[.7,r*.45],[1,r*.95]],16);tube(x,q,r,r,base-.1,y1,{lid:false,n:26});tube(x,q,r-.05,r-.05,base,y1,{lid:false,n:26});hoop([x,y1,q],[r-.02,0,0],[0,0,r-.02],.035,26,4)});using({kind:0,colour:deckColour},()=>tube(x,q,r-.05,r-.05,base,base+.05,{n:26}))}
  for(const [f,z,y0,y1,r,taper=1,lean=0] of s.drums||[])for(const q of sides(z))using({kind:0,colour:grey},()=>tube(X(f),q,r,r,y0||deckAt(f)-.1,y1,{n:24,taper,lean}))
  for(const [a,b,r] of s.struts||[])for(const q of a[1]||b[1]?[1,-1]:[1])using({kind:0,colour:grey},()=>spar([X(a[0]),a[2]||deckAt(a[0]),q*a[1]],[X(b[0]),b[2],q*b[1]],r,r,7))

  // Funnels: place, length, breadth, foot, top, how far the top stands aft, style, how much the fore edge of the mouth is higher
  for(const [f,l,w,y0,y1,lean=0,how='plain',slope=0] of s.funnels||[]){
    startFunnel(X(f)-lean,y1,0,l/2)
    const x=X(f),n=rich?30:16,a=l/2,b=w/2,off=k=>x-lean*k,at=(y,g,t)=>{const k=(y-y0)/(y1-y0);return [off(k)+(a+g)*Math.cos(t),y+slope*Math.cos(t)*clamp((k-.55)/.45),(b+g)*Math.sin(t)]}
    const wall=(list,colour)=>using({kind:0,colour},()=>{for(let i=1;i<list.length;i++){const [y,g]=list[i-1],[h,e]=list[i],first=[];for(let j=0;j<=n;j++){const t=j/n*2*Math.PI,m=[b*Math.cos(t),0,a*Math.sin(t)],d=Math.hypot(...m),r=(g-e)/(Math.hypot(h-y,g-e)||1),v=m.map(v=>v/d*Math.sqrt(1-r*r*.98));v[1]=r*Math.sign(h-y||1);first.push(vertex(at(y,g,t),v,[t*a,y]),vertex(at(h,e,t),v,[t*a,h]))}for(let j=0;j<n;j++)index.push(first[2*j],first[2*j+1],first[2*j+2],first[2*j+2],first[2*j+1],first[2*j+3])}})
    const colour=paint.funnel||grey,h=y1-y0,black=s.top??1.1
    wall([[y0-.3,.16],[y0+.25,.16],[y0+.3,0],[y1-black,0]],colour);wall(how==='cap'?[[y1-black,0],[y1-.75,0],[y1-.7,.14],[y1-.15,.14],[y1,.05],[y1,-.08],[y1-1.2,-.1]]:how==='mantle'?[[y1-black,0],[y1-.9,0],[y1-.55,.3],[y1-.02,.24],[y1,.14],[y1-.3,-.05],[y1-1.2,-.1]]:[[y1-black,0],[y1-.14,0],[y1-.12,.06],[y1,.06],[y1,-.06],[y1-1.2,-.1]],how==='cap'||how==='mantle'||s.top?[.03,.031,.034]:shade(.35))
    using({kind:0,colour:blackTone},()=>face(range(n,j=>at(y1-1,-.08,j/n*2*Math.PI)),null,[0,1,0]))
    using({kind:0,colour:[.05,.05,.052]},()=>{for(const z of [-.5,0,.5]){const e=a*Math.sqrt(1-z*z)*.95;pipe(range(6,i=>{const q=mix(-1,1,i/5);return [off(1)+q*e,y1+slope*q+.04+.35*(1-q*q),z*b]}),.025,4)}for(const u of [-.55,0,.55]){const e=b*Math.sqrt(1-u*u)*.95;pipe(range(6,i=>{const q=mix(-1,1,i/5);return [off(1)+u*a,y1+slope*u+.04+.35*(1-q*q)*(1-u*u),q*e]}),.025,4)}})
    using({kind:0,colour:shade(.7,colour)},()=>{for(const k of [.35,.68]){const y=mix(y0,y1,k);pipe(range(n+1,j=>at(y,.09,j/n*2*Math.PI)),.028,4)}
      // Steam pipes before and behind, ladder and siren
      for(const [t,r] of [[.12,.1],[-.25,.08],[Math.PI-.15,.1]]){const p=range(5,i=>at(mix(y0,y1+.35,i/4),r+.06,t));pipe(p,r,8);turned(p[4],[p[4][0],p[4][1]+.28,p[4][2]],[[0,r*1.3],[1,r*1.45]],8)}
      for(let y=y0+.5;y<y1-.3;y+=.36){const p=at(y,.12,1.5),q=at(y,.12,1.64);spar(p,q,.018,.018,4)}})
    using({kind:4,colour:brass},()=>{const p=at(mix(y0,y1,.72),.3,.2);turned(p,[p[0],p[1]+.7,p[2]],[[0,.05],[.45,.05],[.5,.13],[.9,.13],[1,.03]],9)})
    for(const q of [1,-1])for(const t of [.8,2.35]){const p=at(y1-1.3,.05,q*t),g=clamp(.5-(p[0]+Math.sign(Math.cos(t))*2.4)/L);line(p,[p[0]+Math.sign(Math.cos(t))*2.4,y0+.1>deckAt(g)?y0:deckAt(g),q*Math.min(half(g,99)-.3,b+2.2)],shade(.4))}
  }

  /** A bank of torpedo tubes: place, off the middle, floor (0 the deck), bearing, how many, length. */
  for(const [f,z,y0,turn=0,many=3,long=7.6,o={}] of s.banks||[])for(const q of sides(z)){
    start('tubes')
    const x=X(f),y=(y0||deckAt(f))+.02,t=(q<0&&!Array.isArray(z)?-turn:turn)*rad,co=Math.cos(t),si=Math.sin(t),at=(a,h,d)=>[x+a*co-d*si,y+h,q+a*si+d*co],r=o.r||.3,gap=r*2.25,list=range(many,i=>(i-(many-1)/2)*gap),h=.95
    using({kind:0,colour:grey},()=>{
      turned([x,y,q],[x,y+.5,q],[[0,many*gap*.5+.25],[.3,many*gap*.5+.2],[.35,many*gap*.4],[1,many*gap*.38]],22)
      for(const a of [-long*.22,long*.2])for(const d of [list[0]-.1,list.at(-1)+.1])spar(at(a*.5,.4,d*.6),at(a,h-.2,d),.07,.07,6)
      for(const d of list){turned(at(-long*.5,h,d),at(long*.5,h,d),[[0,r*.75],[.012,r*1.08],[.05,r*1.08],[.052,r],[.3,r],[.302,r*1.07],[.32,r*1.07],[.322,r],[.6,r],[.602,r*1.07],[.62,r*1.07],[.622,r],[.975,r],[.98,r*1.08],[1,r*1.08]],14)}
      for(const a of [-long*.28,long*.12])box2(at(a,h+r*.9,0),.28,.1,many*gap+.05,t)
    })
    using({kind:0,colour:blackTone},()=>{for(const d of list){const p=at(long*.5+.01,h,d);face(range(rich?12:6,i=>{const w=i/(rich?12:6)*2*Math.PI;return [p[0]-si*r*.9*Math.cos(w),p[1]+r*.9*Math.sin(w),p[2]+co*r*.9*Math.cos(w)]}),null,[co,0,si])}})
    // The seat of the layer with sight and hand wheels, or a closed shield
    if(o.shield)using({kind:0,colour:grey},()=>{const a=o.shield===2?long*.02:-long*.12,e=many*gap*.5+.18,b=1.7;const p=[[b,-e],[b+.4,-e*.5],[b+.4,e*.5],[b,e],[-b,e],[-b,-e]].map(([u,v])=>{const w=at(a+u,0,v);return [w[0],w[2]]});prism(p,p.map(([u,v])=>[mix(u,at(a,0,0)[0],.08),mix(v,at(a,0,0)[2],.08)]),y+.75,y+2.25)})
    else{using({kind:0,colour:darkTone},()=>{box2(at(-long*.06,h+r+.12,0),.5,.06,.45,t);hoop(at(long*.02,h+r+.55,.3),[co*.17,0,si*.17],[0,.17,0],.018,12,4);turned(at(long*.05,h+r,0),at(long*.05,h+r+.75,0),[[0,.08],[.8,.06],[.82,.14],[1,.12]],8)});man(at(-long*.06,h+r-.24,0),t,{pose:'sit'})}
    if(o.tub)using({kind:0,colour:grey},()=>{const p=at(-long*.02,h+r,0);turned(p,[p[0],p[1]+1.45,p[2]],[[0,1],[.8,1],[.9,.8],[1,.15]],20)})
  }
  function box2([x,y,z],l,h,w,t){const a=Math.cos(t),b=Math.sin(t),e=[[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>[x+i*l/2*a-j*w/2*b,z+i*l/2*b+j*w/2*a]);prism(e,e,y,y+h)}

  /** A body drawn from its side view: points [ahead, up] round it, half breadth below and above. The rear can stay open. */
  function wedge(x,y,z,side,w0,w1,{open,colour=grey}={}){
    const ys=side.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),w=h=>mix(w0,w1,(h-lo)/(hi-lo)),mid=side.reduce((m,p)=>[m[0]+p[0]/side.length,m[1]+p[1]/side.length],[0,0])
    using({kind:0,colour},()=>{
      for(const q of [1,-1])face(side.map(([a,h])=>[x+a,y+h,z+q*w(h)]),null,[0,0,q])
      side.forEach(([a,h],i)=>{const [b,g]=side[(i+1)%side.length];if(open===i)return;const out=[g-h,-(b-a),0],m=[(a+b)/2-mid[0],(g+h)/2-mid[1]],k=out[0]*m[0]+out[1]*m[1]<0?-1:1;face([[x+a,y+h,z-w(h)],[x+b,y+g,z-w(g)],[x+b,y+g,z+w(g)],[x+a,y+h,z+w(h)]],null,[out[0]*k,out[1]*k,0])})
    })
  }
  const kinds={
    // [side view, half breadth below, above, rear open, how the barrel leaves: cloth or port]
    u5h:[[[1.9,.45],[2.05,1.2],[1.5,2.7],[-1.35,2.85],[-2,2.2],[-2,.3],[1.4,.3]],1.5,1.35],u52:[[[2.2,.45],[2.35,1.3],[1.5,3],[-1.9,3.05],[-2.6,2.4],[-2.6,.3],[1.9,.3]],2.15,1.95],
    j5:[[[1.7,.35],[2.15,1.1],[1.85,2],[1.1,2.5],[-2.1,2.6],[-2.6,2.2],[-2.6,.3]],1.9,1.6],j10:[[[2,.35],[2.3,1.2],[1.9,2.2],[1.1,2.7],[-2.2,2.8],[-2.8,2.3],[-2.8,.3]],2,1.7],
    z12:[[[1.45,.35],[1.5,1.2],[.95,2.25],[-1.3,2.3],[-1.6,.9],[-.6,.35]],1.45,1.2,3],z15:[[[1.6,.35],[1.7,1.3],[1.1,2.4],[-1.6,2.45],[-1.9,1],[-.6,.35]],1.6,1.35,3],z15t:[[[3,.35],[3.1,1],[2,2.4],[-2.7,2.5],[-3.2,1.8],[-3.2,.3]],2.3,1.9],t10:[[[1,.45],[1.1,1.15],[.7,2],[-.75,2.05],[-1,1],[-.3,.45]],1.1,.92,3],
    b47:[[[1.7,.35],[1.8,1.2],[1.35,2.1],[-1.1,2.15],[-1.5,1],[-.8,.35]],1.75,1.6,3],q4:[[[.55,.75],[.62,1.2],[.5,1.8],[-.35,1.85],[-.35,.95]],.85,.75,3],r76:[[[1.35,.1],[.75,1],[-1,1],[-1.4,.1]],1.05,.72,9],ru10:[[[.8,.6],[.9,1.2],[.6,1.95],[-.7,2],[-.8,.9]],1,.9,3]
  }
  for(const m of mounts){
    start('gun',{cm:m.dims[5]*73,barrels:m.dims[3]})
    const {x,z,y,dir,type,dims:[l,w,h,barrels,out,r,arc],kick}=m,shape=kinds[s.guns?.[type]||type],base=.3
    if(kit.still)kit.still.turning=true
    using({mount:[x,z,dir*rad,arc*rad]},()=>{
      if(type==='f2'||type==='q20')return own.gun20([x,y,z],0,{shield:true,barrels:1,lift:.05})
      if(type==='f37'||type==='r45')return own.gun37([x,y,z],0,true)
      const gy=y+h*.52,reach=l*.42+out,rise=out*.07,shifts=barrels>1?[-w*.2,w*.2]:[0]
      using({kind:0,colour:grey},()=>turned([x,y-.1,z],[x,y+.42,z],shape&&!shape[3]?[[0,w*.46],[.7,w*.45],[1,w*.4]]:[[0,w*.36],[.25,w*.34],[.3,w*.24],[1,w*.2]],24))
      if(shape){const [side,a,b,open]=shape;wedge(x,y,z,side,a,b,{open})
        const back=Math.min(...side.map(p=>p[0]))
        if(open===undefined){using({kind:0,colour:shade(.7)},()=>{for(const q of [1,-1]){const e=z+q*(a+b)/2;box(x+back*.45,y+.6,e,.7,1.35,.06+.1);for(let g=.5;g<h*.8;g+=.35)spar([x+back*.75,y+g,e+q*.1],[x+back*.75+.35,y+g,e+q*.1],.018,.018,4)}box(x+side[2][0]*.25,y+Math.max(...side.map(p=>p[1]))-.02,z+a*.5,.5,.28,.4,.1)});if(l>4.4)for(const q of [1,-1])spar([x+back*.62,y+h*.72,z+q*b*.9],[x+back*.62,y+h*.72,z+q*(a+.25)],.17,.15,10)}
        else{using({kind:4,colour:[.09,.09,.095]},()=>{for(const d of shifts){box(x-.85,gy-.28,z+d,.6,.5,.42,.05);spar([x-.4,gy-.28,z+d],[x+.9,gy-.25,z+d],.12,.12,8);using({colour:brass},()=>spar([x-.8,gy+.1,z+d+.22],[x-1,gy+.2,z+d+.34],.03,.02,5))}});using({kind:0,colour:darkTone},()=>{for(const q of [1,-1]){hoop([x-.25,y+1.05,z+q*a*.6],[.2,0,0],[0,.2,0],.02,12,4);box(x-.6,y+.5,z+q*a*.62,.4,.06,.36)}})}}
      else{using({kind:4,colour:[.09,.09,.095]},()=>{for(const d of shifts){box(x-.7,gy-.22,z+d,.5,.42,.36,.05);spar([x-.4,gy-.24,z+d],[x+.8,gy-.2,z+d],.09,.09,8)}});using({kind:0,colour:darkTone},()=>{for(const q of [1,-1]){hoop([x-.1,gy-.1,z+q*.45],[.17,0,0],[0,.17,0],.018,12,4);pipe([[x-.3,gy-.1,z+q*.25],[x-.9,gy,z+q*.4]],.03,5)}})}
      const from=shape?side0(shape[0],gy-y)-.15:.2
      using({kick},()=>{for(const d of shifts){using({kind:0,colour:grey},()=>{const p=k=>mix(from,reach,k);turned([x+from,gy+rise*from/reach,z+d],[x+reach,gy+rise,z+d],[[0,r*1.35],[.3,r*1.15],[.305,r*1],[.93,r*.68],[.95,r*.8],[.995,r*.78],[1,r*.5]],14)
        if(shape&&open0(shape))turned([x+from-.02,gy+rise*from/reach,z+d],[x+from+.5,gy+rise*.2,z+d],[[0,r*2.7],[.5,r*2.3],[1,r*1.3]],12)})
        using({kind:5,colour:[.004,.004,.004]},()=>face(range(9,i=>{const e=i/9*2*Math.PI;return [x+reach+.012,gy+rise+r*.46*Math.cos(e),z+d+r*.46*Math.sin(e)]}),null,[1,0,0]))}})
    })
    if(kit.still)kit.still.turning=false
  }
  function side0(side,h){let best=0;side.forEach(([a,u],i)=>{const [b,v]=side[(i+1)%side.length];if((u-h)*(v-h)<=0&&u!==v)best=Math.max(best,mix(a,b,(h-u)/(v-u)))});return best}
  function open0(shape){return shape[3]===undefined}

  // Light guns that do not fire: place, off the middle, floor, bearing, kind
  start('gun')
  for(const [f,z,y0,way,kind] of s.light||[])for(const q of sides(z)){
    const x=X(f),y=y0||deckAt(f),t=(q<0?-way:way)*rad
    if(kind==='40')bofors(x,y,q,t,2);else if(kind==='404')bofors(x,y,q,t,4);else if(kind==='37')own.gun37([x,y,q],t);else if(kind==='pom')bofors(x,y,q,t,4,1.3);else own.gun20([x,y,q],t,{shield:kind!=='bare',barrels:kind==='202'?2:kind==='203'?3:kind==='204'?4:1})
  }
  function bofors(x,y,z,t,n,long=2.3){
    const c0=Math.cos(t),s0=Math.sin(t),at=(a,h,d)=>[x+a*c0-d*s0,y+h,z+a*s0+d*c0],pairs=n===4?[.55,-.55]:[0]
    using({kind:0,colour:grey},()=>{turned([x,y,z],[x,y+.45,z],[[0,.95],[.2,.95],[.25,.75],[1,.6]],18);for(const e of pairs){box2(at(-.2,.55,e),1.5,.55,.62,t);for(const d of [.12,-.12]){turned(at(.4,1.15,e+d),at(.4+long,1.15+long*.12,e+d),[[0,.085],[.25,.08],[.27,.05],[.86,.036],[.87,.07],[1,.085]],9);box2(at(-.35,1.05,e+d),.5,.5,.16,t)}}
      for(const q of [1,-1]){const d=q*(n===4?1.3:.85);box2(at(-.35,.45,d),.8,.07,.5,t);box2(at(-.6,.52,d),.1,.5,.4,t);hoop(at(.05,.95,d),[c0*.16,0,s0*.16],[0,.16,0],.016,10,4)}
      const a=[at(.75,.45,.75+(n===4?.6:0)),at(.75,.45,-.75-(n===4?.6:0)),at(.55,1.5,-.7-(n===4?.6:0)),at(.55,1.5,.7+(n===4?.6:0))];face(a,null,[c0,0,s0])})
    for(const q of [1,-1])man(at(-.4,.06,q*(n===4?1.3:.85)),t,{pose:'sit',cap:[.09,.1,.1]})
  }
  start('charges')
  // Depth charges: racks at the stern with their drums, throwers at the sides with a stock of charges
  for(const [f,z,long=5.4,turn=0] of s.racks||[])for(const q of sides(z)){const x=X(f),y=deckAt(f);using({kind:0,colour:grey},()=>{for(const d of [.36,-.36]){spar([x-long*.5,y+.45,q+d],[x+long*.5,y+.8,q+d],.04,.04,5);spar([x-long*.5,y+1.05,q+d],[x+long*.5,y+1.4,q+d],.04,.04,5);for(let k=0;k<=4;k++){const u=mix(-.5,.5,k/4)*long;spar([x+u,y,q+d],[x+u,y+1.22+u/long*.35,q+d],.035,.035,4)}}})
    using({kind:0,colour:[.06,.064,.068]},()=>{for(let u=-long*.5+.3;u<long*.5-.2;u+=.52){const h=y+.8+u/long*.35;turned([x+u,h,q-.33],[x+u,h,q+.33],[[0,.2],[.03,.235],[.97,.235],[1,.2]],12)}})}
  for(const [f,z] of rich&&s.throwers||[])for(const q of sides(z)){const x=X(f),y=deckAt(f),o=Math.sign(q);using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+.35,q],[[0,.32],[.3,.3],[1,.2]],10);turned([x,y+.35,q],[x,y+.95,q+o*.5],[[0,.12],[.6,.11],[1,.13]],9)})
    using({kind:0,colour:[.06,.064,.068]},()=>{turned([x-.33,y+1.15,q+o*.62],[x+.33,y+1.15,q+o*.62],[[0,.2],[.03,.235],[.97,.235],[1,.2]],12);for(const u of [.75,1.25])for(const h of [.25,.74])turned([x+u-.02,y+h,q-o*.25-.33],[x+u-.02,y+h,q-o*.25+.33],[[0,.2],[.03,.235],[.97,.235],[1,.2]],10)})}
  start('mines')
  // Mines on their rails: from, to, off the middle
  for(const [a,b,z] of rich&&s.mines||[])for(const q of sides(z)){using({kind:0,colour:darkTone},()=>{for(const d of [.3,-.3])pipe(range(9,i=>{const f=mix(a,b,i/8);return [X(f),deckAt(f)+.05,q+d]}),.03,4)});for(let x=X(a)-.6;x>X(b)+.4;x-=1.25){const y=deckAt(.5-x/L);using({kind:0,colour:darkTone},()=>box(x,y+.08,q,.75,.3,.65,.05));using({kind:0,colour:[.04,.042,.045]},()=>{ball([x,y+.82,q],.44,12);for(let i=0;i<5;i++){const w=i/5*2*Math.PI;spar([x+.3*Math.cos(w),y+1.12,q+.3*Math.sin(w)],[x+.4*Math.cos(w),y+1.28,q+.4*Math.sin(w)],.03,.03,4)}})}}

  start('director')
  // Directors and range-finders: place, off the middle, floor, kind
  for(const [f,z,y,kind,way=0] of s.directors||[])for(const q of sides(z)){
    const x=X(f),t=way*rad,d=Math.cos(t)
    if(kind==='mk37'){using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+2.1,q],[[0,1.45],[1,1.45]],26)});wedge(x,y+2.1,q,[[1.35,.05],[1.6,.6],[1.6,1.4],[.9,2.15],[-1.45,2.15],[-1.45,.05]],1.45,1.4);using({kind:0,colour:grey},()=>spar([x+.1,y+3.5,q-2.3],[x+.1,y+3.5,q+2.3],.2,.2,12));if(s.radar)dish([x+.2,y+5.2,q],1.05)}
    else if(kind==='uk'){using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+.9,q],[[0,1],[1,.95]],18);box(x,y+.9,q,1.9,1.15,1.7,.4);spar([x-.2,y+1.55,q-1.5],[x-.2,y+1.55,q+1.5],.17,.17,10)})}
    else if(kind==='finder'){using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+1,q],[[0,.55],[.2,.5],[.25,.35],[1,.4]],14);box(x,y+.95,q,.9,.7,1.3,.2);spar([x,y+1.35,q-1.9],[x,y+1.35,q+1.9],.17,.17,12);for(const e of [1,-1])spar([x,y+1.35,q+e*1.75],[x,y+1.35,q+e*1.95],.22,.22,12)})}
    else if(kind==='jp'){using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+1.7,q],[[0,1.35],[.85,1.3],[1,1.1]],24);turned([x,y+1.7,q],[x,y+2.9,q],[[0,1],[.8,.95],[1,.5]],20);spar([x-.4,y+2.25,q-2],[x-.4,y+2.25,q+2],.19,.19,10)})}
    else if(kind==='tub'){using({kind:0,colour:grey},()=>{turned([x,y,q],[x,y+1.3,q],[[0,.12],[.6,.1],[.65,.22],[1,.2]],10);spar([x-.25*d,y+1.25,q],[x+.35*d,y+1.3,q],.12,.12,8)})}
    else if(kind==='compass'){using({kind:0,colour:darkTone},()=>turned([x,y,q],[x,y+.95,q],[[0,.2],[.06,.16],[.9,.13],[1,.2]],12));using({kind:4,colour:brass},()=>turned([x,y+.95,q],[x,y+1.25,q],[[0,.18],[.4,.18],[.8,.11],[1,.02]],12))}
  }
  function dish([x,y,z],r){using({kind:0,colour:grey},()=>{for(const e of [.35,-.35]){spar([x-.4,y-r-.3,z+e],[x-.1,y,z+e*.4],.04,.04,4);spar([x+.3,y-r-.3,z+e],[x-.1,y,z+e*.4],.04,.04,4)}})
    using({kind:0,colour:shade(.7)},()=>{for(let k=-3;k<=3;k++){const h=k/3.2;pipe(range(9,i=>{const u=mix(-1,1,i/8)*Math.sqrt(1-h*h);return [x+.15+.3*(u*u+h*h)*r,y+h*r+.25*(u*u+h*h),z+u*r]}),.018,3);pipe(range(9,i=>{const u=mix(-1,1,i/8)*Math.sqrt(1-h*h);return [x+.15+.3*(u*u+h*h)*r,y+u*r+.25*(u*u+h*h),z+h*r]}),.018,3)}})}

  start('mast')
  // Masts: place, foot, top, how far the top leans aft; legs [place, off the middle, foot, where they meet], yards [height, half length], tops [height, radius]
  for(const [f,y0,y1,lean=0,o={}] of s.masts||[]){
    const x=X(f),r=o.r||.17,at=y=>x-lean*(y-y0)/(y1-y0),base=y0||deckAt(f)-.1,tone=o.wood?[.3,.2,.1]:grey
    using({kind:0,colour:tone},()=>{const cut=o.cut||mix(base,y1,.62);turned([x,base,0],[at(cut),cut,0],[[0,r*1.1],[1,r*.9]],12);turned([at(cut)-.02,cut-.8,0],[at(y1),y1,0],[[0,r*.65],[1,r*.3]],9);if(o.cut)using({colour:darkTone},()=>{for(const h of [cut-.7,cut-.1])tube(at(h),0,r*1.25,r*1.25,h,h+.12,{n:12})})
      for(const [g,z,foot,meet] of o.legs||[])for(const q of sides(z))spar([X(g),foot||deckAt(g),q],[at(meet),meet,q*.05],r*.75,r*.55,9)
      for(const [h,w] of o.yards||[]){for(const q of [1,-1])turned([at(h)+r,h,0],[at(h)+r,h,q*w],[[0,.075],[1,.035]],7)}
      for(const [h,w] of o.tops||[]){tube(at(h)+.1,0,w,w,h-.08,h,{n:18});if(o.nest)tube(at(h)+.1,0,w,w,h,h+1.1,{n:18,lid:false});else railing(range(13,i=>[at(h)+.1+w*Math.cos(i/6*Math.PI),h,w*Math.sin(i/6*Math.PI)]),{heights:[.5,.95],step:1.4,r:.014})}})
    using({kind:0,colour:darkTone},()=>{for(let y=base+.4;y<mix(base,y1,.6);y+=.38)spar([at(y)-r-.1,y,.17],[at(y)-r-.1,y,-.17],.016,.016,4);const p=at(y1);turned([p,y1,0],[p,y1+2*r,0],[[0,.3*r],[.2,.8*r],[.7,.8*r],[1,.2*r]],8)})
    // Rigging: shrouds, halyards with blocks, a wire to the stern or the bow
    for(const q of [1,-1]){for(const d of o.shrouds||[-2.6,-1.2,1]){const g=clamp(.5-(x+d)/L);line([at(o.meet||mix(base,y1,.6)),o.meet||mix(base,y1,.6),q*.1],[x+d,deckAt(g),q*(half(g,99)-.25)],shade(.35))}
      for(const [h,w] of o.yards||[]){line([at(h),h,q*w],[at(h),mix(h,y1,.5),0],shade(.35));for(const k of [.45,.68,.9])line([at(h)+r,h,q*w*k],[at(h)-1.4,o.hoist||y0+2,q*Math.min(B*.32,1+k*w*.5)],[.35,.33,.28])}}
    if(o.radar==='us'){using({kind:0,colour:darkTone},()=>{const h=y1;for(const e of [-.8,-.27,.27,.8])pipe([[at(h)+.25,h-1.4,e],[at(h)+.25,h-.05,e]],.025,4);for(const g of [-1.4,-.95,-.5,-.05])pipe([[at(h)+.25,h+g,-.85],[at(h)+.25,h+g,.85]],.025,4);box(at(h-3.2)+.75,h-3.4,0,.9,.06,.7);turned([at(h-3.2)+.8,h-3.35,0],[at(h-3.2)+.8,h-2.95,0],[[0,.2],[1,.2]],10);box(at(h-3.2)+.8,h-2.95,0,.18,.42,1.15)})}
    if(o.radar==='uk')using({kind:0,colour:shade(.8)},()=>turned([at(y1),y1+.1,0],[at(y1),y1+1.4,0],[[0,.5],[.1,.62],[.8,.62],[1,.3]],16))
    if(o.radar==='jp')using({kind:0,colour:darkTone},()=>{const h=o.cut||mix(base,y1,.6),u=at(h)+.7;for(const e of [-.75,.75])spar([u,h-.2,e],[u,h+1.7,e],.04,.04,4);for(const g of [.1,.6,1.1,1.6])spar([u,h+g,-.85],[u,h+g,.85],.03,.03,4)})
  }
  // Aerials end at the leaning mast; two wires side by side hang on a short yard.
  const aloft=(f,y)=>{let x=X(f);for(const [g,y0,y1,lean=0] of s.masts||[]){const m=X(g)-lean*(y-y0)/(y1-y0);if(y<=y1+.5&&Math.abs(m-X(f))<Math.max(2,L*.03))x=m}return x}
  for(const [a,b,w=.5] of s.wires||[]){const ends=[a,b].map(([f,y])=>y?[aloft(f,y),y]:[X(f),deckAt(f)+.8]);if(w)[a,b].forEach(([,y],i)=>y&&using({kind:0,colour:darkTone},()=>spar([...ends[i],-w],[...ends[i],w],.035,.035,4)))
    for(const q of w?[w,-w]:[0])line([...ends[0],q],[...ends[1],q],[.1,.1,.1])}

  start('boat')
  // Boats under davits or in chocks, rafts, searchlights, ventilators, lockers
  for(const [f,z,y,l,how='whaler',hang=1] of s.boats||[])for(const q of sides(z)){fit.boat(X(f),y,q,l,l*.27,how);if(hang)fit.davits(X(f),q,deckAt(f),y,l*.95,Math.sign(q),l*.17);else fit.chocks(X(f),y,q,l,l*.27)}
  start('deck')
  for(const [f,z,y,l=2.6,w=1.3,wall=1] of rich&&s.rafts||[])for(const q of sides(z))fit.raft(X(f),y||deckAt(f)+.3,q,l,w,wall)
  for(const [f,z,y,r=.45,way=0] of s.lamps||[])for(const q of sides(z))fit.lamp(X(f),y,q,(q<0?-way:way)*rad,r,!!s.lampStage)
  for(const [f,z,y,h=1.4,r=.26] of rich&&s.cowls||[])for(const q of sides(z))fit.cowl(X(f),y||deckAt(f),q,boat?h*.8:h,boat?r*.65:r,0)
  for(const [f,z,y,l=1.4,w=.7,h=.9] of rich&&s.boxes||[])for(const q of sides(z)){using({kind:0,colour:grey},()=>box(X(f),y||deckAt(f),q,l,h,w,.06));using({kind:0,colour:shade(.6)},()=>box(X(f),(y||deckAt(f))+h-.12,q,l+.03,.04,w+.03,.06))}
  for(const [f,z,y0,y1,q0=1] of s.ladders||[])for(const q of sides(z))ladder([X(f),y0||deckAt(f),q],y1-(y0||deckAt(f)),[0,Math.sign(q)*q0])
  for(const [a,b] of rich&&s.stairs||[])for(const q of sides(a[1]))fit.stairs([X(a[0]),a[2]||deckAt(a[0]),q],[X(b[0]),b[2],Math.sign(q)*Math.abs(b[1])],.6)
  start('crane')
  // Cranes for torpedoes: place, off the middle, foot, height, length of the arm
  for(const [f,z,y,h,l] of s.cranes||[])for(const q of sides(z))using({kind:0,colour:grey},()=>{const x=X(f),b=y||deckAt(f);turned([x,b,q],[x,b+h,q],[[0,.2],[.1,.16],[1,.12]],10);turned([x-l*.25,b+h,q],[x+l*.75,b+h,q],[[0,.05],[.3,.12],[1,.05]],8)})
  start('sweep')
  // Kites and floats of the sweeping gear, winch and cable drums of a minesweeper, or the winch of others
  for(const [f,z,l=2.6] of rich&&s.floats||[])for(const q of sides(z)){const x=X(f),y=deckAt(f)+.5;using({kind:0,colour:s.floatColour||[.4,.1,.03]},()=>turned([x-l*.5,y,q],[x+l*.5,y,q],[[0,.02],[.08,.18],[.3,.29],[.7,.29],[.92,.18],[1,.03]],14));using({kind:0,colour:darkTone},()=>{for(const d of [-.25,.25])box(x+d*l,y-.5,q,.12,.35,.6);box(x-l*.45,y-.32,q,.3,.65,.04)})}
  for(const [f,z=0,r=.55,w=2] of s.winches||[])for(const q of sides(z))using({kind:0,colour:darkTone},()=>{const x=X(f),y=deckAt(f);box(x,y,q,1.5,.18,w+.6,.05);turned([x,y+.75,q-w/2],[x,y+.75,q+w/2],[[0,r],[.03,r],[.035,r*.55],[.48,r*.55],[.485,r],[.515,r],[.52,r*.55],[.965,r*.55],[.97,r],[1,r]],16);for(const e of [-1,1]){box(x,y+.15,q+e*(w/2+.18),.7,.75,.16);turned([x,y+.75,q+e*(w/2+.26)],[x,y+.75,q+e*(w/2+.6)],[[0,.16],[.5,.13],[1,.2]],10)}})
  start('tubes')
  // Torpedo tubes built into the bows of motor boats, or in the open along the deck: place, off the middle, height, bearing outwards, length
  for(const [f,z,y,out,l,r=.31,o={}] of s.tubes||[])for(const q of sides(z)){
    // A tube below the fore deck shows only its closed door, flush with the side.
    if(o.door){const g=f-l*.32/L,mid=y/deckAt(g),ringAt=(e,u,d)=>{const h=y+u*Math.sin(e);return skin(g+u*2.1*Math.cos(e)/L,Math.min(.97,h/deckAt(g)),q,d)}
      using({kind:0,colour:shade(.72,paint.hull)},()=>{for(let i=0;i<16;i++){const e=i/8*Math.PI,n=(i+1)/8*Math.PI;face([skin(g,mid,q,.03),ringAt(e,r,.03),ringAt(n,r,.03)],null,[0,0,q])}});pipe(range(17,i=>ringAt(i/8*Math.PI,r,.03)),.025,4);continue}
    const t=out*rad*Math.sign(q),a=[X(f)-l*.5*Math.cos(t),y,q-l*.5*Math.sin(t)],b=[X(f)+l*.5*Math.cos(t),y+(o.up||0),q+l*.5*Math.sin(t)]
    using({kind:0,colour:grey},()=>{turned(a,b,o.fish?[[0,.02],[.03,.1],[.12,.22],[.2,.262],[.88,.266],[.96,.2],[1,.03]]:[[0,r*.6],[.02,r*1.05],[.08,r*1.05],[.082,r],[.4,r],[.402,r*1.08],[.42,r*1.08],[.422,r],[.75,r],[.752,r*1.08],[.77,r*1.08],[.772,r],[.97,r],[.975,r*1.1],[1,r*1.1]],18);for(const k of [.2,.75]){const p=a.map((v,i)=>mix(v,b[i],k));box(p[0],deckAt(clamp(.5-p[0]/L)),p[2],.3,Math.max(.05,p[1]-deckAt(clamp(.5-p[0]/L))),r*2)}})
    if(!o.fish)using({kind:0,colour:o.door?shade(.8):blackTone},()=>ball([b[0],b[1],b[2]],r*.85,12,1));else using({kind:4,colour:brass},()=>{for(const w of [0,1,2,3]){const e=w*Math.PI/2+.8;face([[a[0]-.02,a[1],a[2]],[a[0]+.1,a[1]+.24*Math.cos(e),a[2]+.24*Math.sin(e)],[a[0]+.4,a[1]+.24*Math.cos(e),a[2]+.24*Math.sin(e)]],null,[0,Math.sin(e),Math.cos(e)])}})
  }
  start('crew')
  for(const [f,z,y,way=0,pose,cap] of rich&&s.men||[])for(const q of sides(z))man([X(f),y||deckAt(f),q],(q<0?-way:way)*rad,{pose,...cap&&{cap:[.5,.49,.45]}})
  start('gun')
  // Turrets with two heavy machine guns
  for(const [f,z,y,way] of s.twins||[])for(const q of sides(z)){const t=way*rad,x=X(f),u=Math.cos(t),v=Math.sin(t);using({kind:0,colour:darkTone},()=>{hoop([x,y+.08,q],[.5,0,0],[0,0,.5],.035,18,5);for(const d of [.12,-.12]){turned([x-.2*u-d*v,y+.32,q-.2*v+d*u],[x+1.35*u-d*v,y+.45,q+1.35*v+d*u],[[0,.06],[.4,.06],[.42,.04],[.8,.04],[.82,.02],[1,.02]],7);spar([x-d*v,y+.3,q+d*u],[x-.45*v*Math.sign(d),y+.05,q+.45*u*Math.sign(d)],.025,.025,4)}})}
  start('deck')
  for(const [f,z,y] of s.buoys||[])for(const q of sides(z))own.buoy([X(f),y,q],[0,Math.sign(q)],.34,false)
  if(boat){
    // Anchor on deck, bollards, chocks and hatches, exhausts at the side, staffs
    const f=.07,y=deckAt(f);using({kind:0,colour:darkTone},()=>{spar([X(f)+.7,y+.1,.35],[X(f)-.6,y+.1,.35],.04,.04,6);pipe([[X(f)+.45,y+.1,-.05],[X(f)+.7,y+.1,.35],[X(f)+.45,y+.1,.75]],.05,6);spar([X(f)-.6,y+.1,.05],[X(f)-.6,y+.1,.65],.03,.03,5)})
    own.bollards([X(.045),deckAt(.045),0],.7,0);for(const g of [.33,.62,.95])for(const q of [1,-1])own.bollards([X(g),deckAt(g),q*(half(g,99)-.32)],.6);for(const [g,z,l,w] of s.hatches||[])for(const q of sides(z))own.hatch([X(g),deckAt(g),q],l,w,.16,true)
    for(const [g,k] of s.exhausts||[])for(const q of [1,-1]){const p=skin(g,k,q);using({kind:0,colour:[.05,.045,.042]},()=>turned([p[0]+.1,p[1],p[2]-q*.1],[p[0]-.05,p[1]-.04,p[2]+q*.16],[[0,.15],[1,.15]],10));using({kind:0,colour:blackTone},()=>face(range(9,i=>{const w=i/9*2*Math.PI;return [p[0]-.05+.12*Math.cos(w),p[1]-.04+.12*Math.sin(w),p[2]+q*.165]}),null,[0,0,q]))}
  }
  start('flag')
  if(s.banner)all.banner(s.banner[0],[X(1.006),deckAt(.99)+3.35,0],s.banner[1])
  using({kind:0,colour:[.4,.36,.28]},()=>{const y=deckAt(.99);spar([X(.992),y,0],[X(1.006),y+3.4,0],.045,.03,6);if(!boat)spar([X(.006),deckAt(.01),0],[X(.002),deckAt(.01)+2.4,0],.04,.025,6)})
}
