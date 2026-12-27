// Draws the great nuclear carriers of the United States for the model on its stand, from the lists in src/navies/superCarriers.js: hull with bays and sponsons, angled deck with catapults, wires
// and markings, lifts that hang outside the hull, island, masts, radars, weapons, aircraft and the crew in its coloured shirts. Loaded only where such a model is shown.
// Metres; +x points to the bow, starboard is +z, the water lies at y 0. In the lists s counts from the fore end of the flight deck aft and z from the middle to starboard; way is a bearing in degrees.
import {craft} from './steelShip.js'
import {craftFittings,darkTone,blackTone,rail} from './craftFittings.js'
import {start} from './partMarks.js'
import {parts} from './missileShip.js'
import {figures,outfit} from './shipOutfit.js'
const mix=(a,b,k)=>a+(b-a)*k,clamp=v=>Math.max(0,Math.min(1,v)),range=(n,make)=>Array.from({length:n},(_,i)=>make(i)),rad=Math.PI/180
const read=(list,s)=>{const i=Math.max(1,list.findIndex(q=>q[0]>=s)),b=list.at(-1)[0]<s?list.length-1:i,[a,u]=list[b-1],[z,v]=list[b];return mix(u,v,clamp((s-a)/(z-a||1)))}
const white=[.62,.62,.59],yellow=[.62,.42,.03],red=[.42,.03,.025],pale=[.5,.51,.5],glass=[.018,.026,.032],skin=[.26,.285,.305],belly=[.36,.38,.39]
/** Colours of the shirts: yellow directs, green looks after catapults and wires, brown the aircraft, purple fuels, red arms and puts out fires, blue moves, white is safety and medicine. */
const shirts=[[.55,.4,.02],[.06,.26,.06],[.2,.1,.04],[.22,.05,.28],[.42,.03,.03],[.04,.09,.32],[.55,.55,.53]]

// Fins of the aircraft that lead a squadron
const tails=[[.03,.032,.036],[.36,.03,.03],[.05,.1,.3],[.45,.33,.03]]

/** Fuselage from rings [along, height of the middle, half breadth, half height, squareness]. */
function loft({vertex,index},at,rings,n){
  const point=([f,y,w,h,q=2],i)=>{const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return [f,y+Math.sign(s)*Math.abs(s)**(2/q)*h,Math.sign(c)*Math.abs(c)**(2/q)*w]},first=[]
  const o=at(0,0,0),turn=(f,h,z)=>at(f,h,z).map((v,k)=>v-o[k])
  for(const r of rings)for(let i=0;i<=n;i++){const p=point(r,i),a=i/n*2*Math.PI,d=[0,Math.sin(a)*r[2],Math.cos(a)*r[3]],l=Math.hypot(...d)||1;first.push(vertex(at(...p),turn(0,d[1]/l,d[2]/l)))}
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=first[j*(n+1)+i],b=first[j*(n+1)+i+1],c=first[(j+1)*(n+1)+i],d=first[(j+1)*(n+1)+i+1];index.push(a,b,c,b,d,c)}
}
// Aircraft in metres: f ahead of the middle, y above the deck, z to the right. wing and tail are outlines [f, z] of the right half, fold [z of the hinge, 1 up or 0 swept].
const aircraft={
  hornet:{rings:[[8.8,1.9,.03,.03],[8,1.95,.34,.32],[6.6,2.05,.56,.55],[5,2.15,.66,.72],[3,2.15,.8,.8,2.4],[1,2.05,1.25,.78,3],[-2,2.05,1.4,.76,3],[-5,2.05,1.35,.66,3],[-7,2.05,1.15,.56,2.6]],canopy:[[6.2,2.6,.1,.1],[5.4,2.85,.42,.46],[4.2,2.95,.46,.52],[2.6,2.85,.38,.42],[1.2,2.65,.1,.1]],
    root:[[5,.62],[2.4,1.6],[1.4,2.1],[1.4,.8]],wing:[[1.4,1.2],[-.3,6.8],[-2.2,6.8],[-3.2,1.2]],fold:[4.6,1],tail:[[-4.6,1.1],[-6.4,3.6],[-8,3.6],[-7.4,1]],fins:[[[-3.2,2.5],[-5.2,5],[-6.7,5],[-6.2,2.5]],1.35,.42],nozzles:[[-7.8,.62,.52]],wheels:[[4.6,0],[-1.4,1.55]],stores:[[-1.4,3.5,4.6,.28],[-1.2,6.95,2.9,.07]]},
  tomcat:{rings:[[9.4,2.05,.03,.03],[8.4,2.1,.38,.36],[6.8,2.25,.62,.62],[4.6,2.4,.78,.86],[2.6,2.4,.8,.86],[0,2.4,.7,.66],[-4,2.35,.6,.44],[-7.4,2.35,.5,.2]],canopy:[[7,2.75,.1,.1],[6,3.1,.46,.5],[4.4,3.25,.5,.56],[2.6,3.1,.4,.42],[1,2.9,.1,.1]],
    root:[[3.6,.8],[.6,2.7],[-4.6,2.7],[-4.6,.4]],wing:[[.6,2.5],[-3.4,5.4],[-5.4,5.6],[-5.2,2.3]],tail:[[-5,1.7],[-7.2,4.6],[-8.6,4.6],[-8.6,1.7]],fins:[[[-4.4,2.7],[-6.6,5],[-8,5],[-7.8,2.7]],1.55,.1],engines:[1.5,1.95,.66,.66,3,-7.8],nozzles:[[-8.9,1.5,.58]],wheels:[[5.4,0],[-1.6,2.4]],stores:[[0,0,3.8,.18]]},
  lightning:{rings:[[7.8,2,.04,.03],[7,2.05,.42,.36,2.4],[5.6,2.15,.72,.66,2.4],[3.6,2.2,1.05,.86,2.6],[1,2.2,1.6,.86,3],[-2,2.15,1.65,.78,3],[-5,2.1,1.1,.68,2.6],[-6.4,2.1,.8,.62]],canopy:[[5.7,2.7,.1,.1],[4.7,3.02,.5,.46],[3.4,3.1,.52,.5],[1.8,2.95,.2,.2]],
    root:[[4.4,.9],[1.8,1.7],[1.8,.9]],wing:[[2,1.4],[-1.6,6.5],[-3.2,6.5],[-3.8,1.4]],fold:[4.4,1],tail:[[-3.8,1.2],[-6,3.9],[-7.6,3.9],[-7.4,1.2]],fins:[[[-2.6,2.7],[-5,4.7],[-6.7,4.7],[-6,2.7]],1.4,.5],nozzles:[[-7.3,0,.62]],wheels:[[4,0],[-1.2,1.7]]},
  prowler:{rings:[[9,2.3,.12,.12],[8.2,2.35,.62,.6],[6.6,2.5,.95,1],[4,2.55,1.05,1.05],[1,2.4,.95,.95],[-3,2.35,.7,.7],[-7,2.45,.4,.42],[-8.8,2.6,.1,.12]],canopy:[[7.2,3.1,.1,.1],[6.2,3.5,.72,.5],[4.4,3.6,.76,.52],[2.2,3.4,.5,.4],[1,3.2,.1,.1]],
    wing:[[1.8,.8],[-1,7.4],[-2.6,7.4],[-2.4,.8]],fold:[3.9,1],tail:[[-5.4,.4],[-7,3.1],[-8.2,3.1],[-7.8,.4]],fins:[[[-4,3],[-6.6,4.9],[-8.4,4.9],[-8.4,2.8]],0,0],pod:[-7.4,5,1.6,.28],engines:[1,1.95,.55,.5,3.4,-1.8],wheels:[[5.2,0],[-.8,1.7]],stores:[[-.3,2.7,3.8,.24]]},
  phantom:{rings:[[9.2,2.1,.03,.03],[8.4,2.1,.42,.4],[6.6,2.25,.72,.68],[4,2.35,1.1,.8,2.6],[1,2.3,1.35,.8,3],[-3,2.25,1.2,.72,3],[-5.2,2.4,.75,.6],[-8.8,2.75,.14,.16]],canopy:[[6.8,2.8,.1,.1],[5.8,3.05,.42,.42],[4,3.1,.44,.44],[2,2.95,.3,.3],[.8,2.8,.1,.1]],
    wing:[[1.8,1.2],[-3.6,5.9],[-5,5.9],[-4.6,1.2]],wingHigh:1.75,fold:[4.2,1],tail:[[-6,.3],[-8.2,2.7],[-9.2,2.7],[-8.4,.3]],tailHigh:2.6,fins:[[[-4.4,2.7],[-7.6,5],[-9,5],[-8.8,2.8]],0,0],nozzles:[[-5.6,.62,.52]],wheels:[[5,0],[-1.6,2.6]],stores:[[-.6,0,5,.4]]},
  skyhawk:{rings:[[6.2,2.05,.05,.05],[5.4,2.1,.4,.4],[3.8,2.25,.66,.72],[1.6,2.3,.82,.82],[-1.4,2.25,.72,.7],[-4,2.35,.48,.46],[-5.4,2.4,.34,.34]],canopy:[[4.4,2.8,.1,.1],[3.6,3.05,.36,.36],[2.2,3.1,.38,.36],[1.2,2.95,.1,.1]],
    wing:[[1.6,.6],[-1.9,4.2],[-2.9,4.2],[-3.1,.6]],wingHigh:1.7,tail:[[-3.8,.2],[-5.6,1.75],[-6.3,1.75],[-5.4,.2]],tailHigh:3,fins:[[[-2.4,2.8],[-5,4.9],[-6.1,4.9],[-5.3,2.6]],0,0],nozzles:[[-5.6,0,.34]],wheels:[[3.6,0],[-.4,1.2]],stores:[[-.2,1.9,4,.26]]},
  hawkeye:{rings:[[8.4,2.3,.15,.15],[7.8,2.35,.72,.74],[6.4,2.5,1.05,1.1],[3,2.6,1.1,1.2],[-2,2.6,1.05,1.15],[-6,2.9,.62,.68],[-8.6,3.2,.15,.2]],canopy:[[7.6,2.9,.1,.1],[7,3.1,.66,.36],[6.2,3.3,.7,.36],[5.2,3.4,.2,.2]],wing:[[1.8,1],[1.3,12.2],[-.2,12.2],[-1,1]],wingHigh:3.75,fold:[4.4,0],tail:[[-6.6,.3],[-6.9,4],[-8.2,4],[-8.4,.3]],tailHigh:3.5,
    fins:[[[-6.8,3],[-7.4,5],[-8.6,5],[-8.4,2.6]],3.9,0],engines:[3.5,3.3,.52,.62,3.6,-2.4],props:[3.7,3.5,3.3,2.05],dome:[-1.6,5.5,3.65],wheels:[[6.6,0],[-.2,3.4]]}
}
/** Drawing of one aircraft: place and bearing, spread or folded wings. */
function plane(kit,fit,name,x,y,z,way,{spread,fine,tail,tone=skin}={}){
  const {using,face,spar,box}=kit,{turned}=fit,a=way*rad,cos=Math.cos(a),sin=Math.sin(a),d=aircraft[name],at=(f,h,q)=>[x+f*cos-q*sin,y+h,z+f*sin+q*cos]
  const paint=(colour,draw)=>using({kind:0,colour},draw),wingY=d.wingHigh||2.15,flat=(points,h)=>{for(const s of [1,-1])face(points.map(([f,q])=>at(f,h,q*s)),null,[0,1,0])}
  start('aircraft')
  paint(tone,()=>{
    loft(kit,at,d.rings,fine?12:8)
    if(d.root)flat(d.root,wingY)
    const [hinge,up]=d.fold||[99],outer=d.wing[1][1],cut=clamp((hinge-d.wing[0][1])/(outer-d.wing[0][1])),fore=mix(d.wing[0][0],d.wing[1][0],cut),aft=mix(d.wing[3][0],d.wing[2][0],cut)
    if(spread||!d.fold)flat(d.wing,wingY)
    else{
      flat([d.wing[0],[fore,hinge],[aft,hinge],d.wing[3]],wingY)
      const reach=outer-hinge
      for(const s of [1,-1])if(up)face([at(fore,wingY,s*hinge),at(d.wing[1][0],wingY+reach*.97,s*(hinge-reach*.12)),at(d.wing[2][0],wingY+reach*.97,s*(hinge-reach*.12)),at(aft,wingY,s*hinge)],null,[0,0,s])
      else face([at(fore,wingY+.5,s*hinge),at(fore,wingY-1.4,s*(hinge+.2)),at(fore-reach,wingY-1,s*(hinge-.8)),at(fore-reach,wingY+.6,s*(hinge-1)) ],null,[0,0,s])
    }
    flat(d.tail,d.tailHigh||2.1)
  });paint(tail||tone,()=>{
    for(const [shape,q,lean] of [d.fins])for(const s of q?[1,-1]:[1]){const low=shape[0][1],p=([f,h])=>at(f,h,s*(q+(h-low)*lean));face(shape.map(p),null,[0,0,s])}
    if(name==='hawkeye')for(const q of [1.5,-1.5,-3.9]){const shape=d.fins[0];face(shape.map(([f,h])=>at(f,h,q)),null,[0,0,1])}
    if(d.pod)turned(at(d.pod[0]-d.pod[2],d.pod[1],0),at(d.pod[0]+d.pod[2],d.pod[1],0),[[0,.05],[.2,d.pod[3]],[.8,d.pod[3]],[1,.05]],8)
    if(d.engines){const [q,h,w,t,f0,f1]=d.engines;for(const s of [1,-1])loft(kit,(f,u,v)=>at(f,u,v+s*q),[[f0,h,w*.94,t*.94,3],[f0-1,h,w,t,3],[mix(f0,f1,.6),h,w,t,2.6],[f1,h,w*.8,t*.8]],fine?10:7)}
  })
  if(fine&&!d.dome)paint([.16,.175,.19],()=>loft(kit,at,d.rings.slice(0,2).map(([f,h,w,t,q])=>[f+.02,h,w*1.02,t*1.02,q]),12))
  if(d.dome){paint(pale,()=>{const [f,h,r]=d.dome;turned(at(f,h-.4,0),at(f,h+.4,0),[[0,r*.5],[.3,r*.94],[.5,r],[.7,r*.94],[1,r*.4]],fine?26:14)});paint(tone,()=>{for(const q of [.7,-.7])spar(at(d.dome[0]-.6,3.6,q),at(d.dome[0],d.dome[1]-.2,q*.4),.12,.1,5)})}
  // Engine intakes and nozzles, glass, wheels, tanks and rockets
  paint(blackTone,()=>{
    for(const [f,q,r] of d.nozzles||[])for(const s of q?[1,-1]:[1])turned(at(f+1.1,2.05,s*q),at(f,2.05,s*q),[[0,r],[.7,r*.92],[1,r*.74],[1.001,.02]],fine?12:7)
    if(name==='hornet')for(const s of [1,-1])face([at(2.6,1.45,s*.75),at(2.2,1.45,s*1.42),at(2.2,2,s*1.42),at(2.6,2,s*.75)],null,[1,0,0])
    for(const [f,q] of d.wheels)for(const s of q?[1,-1]:[1])turned(at(f,.36,s*q-.14),at(f,.36,s*q+.14),[[0,.05],[.001,.34],[.999,.34],[1,.05]],fine?10:6)
  })
  paint(pale,()=>{for(const [f,q] of d.wheels)for(const s of q?[1,-1]:[1])spar(at(f,.4,s*q),at(f+.1,1.9,s*q*.92),.09,.13,5)})
  using({kind:6,colour:glass},()=>loft(kit,at,d.canopy,fine?8:6))
  if(fine){
    paint(belly,()=>{for(const [f,q,l,r] of d.stores||[])if(q<4||spread)for(const s of q?[1,-1]:[1])turned(at(f-l/2,1.42+(q>6?.72:0),s*q),at(f+l/2,1.42+(q>6?.72:0),s*q),[[0,r*.4],[.15,r],[.75,r],[1,.02]],7)})
    if(d.props){const [f,q,h,r]=d.props;for(const s of [1,-1]){paint(pale,()=>turned(at(f-.3,h,s*q),at(f+.5,h,s*q),[[0,.3],[.5,.26],[1,.02]],8));paint(blackTone,()=>{for(let i=0;i<8;i++){const w=i/8*2*Math.PI,b=(t,v)=>at(f,h+Math.cos(w)*t-Math.sin(w)*v,s*q+Math.sin(w)*t+Math.cos(w)*v);face([b(.25,.08),b(r,.16),b(r,-.12),b(.25,-.08)],null,[1,0,0])}})}}
  }
}
/** Seahawk helicopter with its rotor folded aft or spread. */
function seahawk(kit,fit,x,y,z,way,{spread,fine}={}){
  const {using,face,spar}=kit,{turned}=fit,a=way*rad,cos=Math.cos(a),sin=Math.sin(a),at=(f,h,q)=>[x+f*cos-q*sin,y+h,z+f*sin+q*cos],paint=(colour,draw)=>using({kind:0,colour},draw),tone=[.3,.33,.35]
  start('helicopter')
  paint(tone,()=>{
    loft(kit,at,[[4.9,1.35,.1,.1],[4.4,1.45,.7,.55,2.6],[3.2,1.6,1.1,.95,3],[0,1.6,1.15,1,3],[-1.6,1.75,1,.86,3],[-3.4,2.1,.48,.5],[-8.4,2.4,.26,.3],[-9.6,2.7,.1,.2]],fine?12:8)
    loft(kit,at,[[2,2.8,.3,.2],[1.2,3,.95,.42,3],[-1.4,3,.85,.4,3],[-2.6,2.7,.2,.2]],fine?10:7)
    face([at(-7.8,2.5,0),at(-9.6,4.6,0),at(-10.3,4.6,0),at(-9.4,2.5,0)],null,[0,0,1])
    face([at(-8.4,2.4,2.1),at(-9.3,2.4,2.1),at(-9.3,2.4,-2.1),at(-8.4,2.4,-2.1)],null,[0,1,0])
    spar(at(.2,3.3,0),at(.2,3.9,0),.28,.2,7)
    for(const s of [1,-1])spar(at(1.4,1.1,s*.9),at(1.5,.5,s*1.35),.1,.09,5)
  })
  paint(blackTone,()=>{
    for(const s of [1,-1])turned(at(1.5,.38,s*1.25),at(1.5,.38,s*1.5),[[0,.05],[.001,.37],[.999,.37],[1,.05]],9);turned(at(-5.4,.32,-.1),at(-5.4,.32,.1),[[0,.05],[.001,.3],[.999,.3],[1,.05]],8);spar(at(-5.4,.4,0),at(-5.2,2,0),.07,.07,5)
    for(let i=0;i<4;i++){const w=spread?(i+.5)*Math.PI/2:Math.PI+(i-1.5)*.1,b=(t,v)=>at(.2+Math.cos(w)*t-Math.sin(w)*v,3.9-(t/8)**2*(spread?.3:.5),Math.sin(w)*t+Math.cos(w)*v);face([b(.3,.18),b(4,.24),b(4,-.24),b(.3,-.18)],null,[0,1,0]);face([b(4,.24),b(8.1,.24),b(8.1,-.24),b(4,-.24)],null,[0,1,0])}
    for(let i=0;i<4;i++){const w=i*Math.PI/2+.4;spar(at(-9.9,4.4,.35),at(-9.9+Math.cos(w)*1.6,4.4+Math.sin(w)*1.6,.35),.09,.07,4)}
  })
  using({kind:6,colour:glass},()=>loft(kit,at,[[4.62,1.75,.3,.1],[4.1,1.98,.82,.42,3],[3.2,2.15,1.04,.42,3],[2.9,2.2,.9,.3,3]],fine?8:6))
}

craft.nuclear=(kit,c,detail)=>{
  const {using,box,tube,face,spar,line,vertex,index,prism}=kit,fit=craftFittings(kit),{turned,ball,railing,man,anchor}=fit,{L,B,high,main,paint}=c,fine=detail>2,near=detail>1
  const X=s=>L/2-s,steel=(draw,colour=paint.grey)=>using({kind:0,colour},draw),shade=(k,colour=paint.grey)=>colour.map(v=>v*k),edge=(s,side)=>side>0?read(c.star,s):-read(c.port,s)
  const gallery=high-3.3,wet=.7,stemRake=c.rake||13,sternAt=L-(c.back||7)
  let seed=Math.round(c.number*977)+13;const random=()=>(seed=seed*16807%2147483647)/2147483647
  const liftAt=(s,side)=>c.lifts.find(l=>l.side===side&&s>l.from&&s<l.to)

  // Hull: fine at the water, flared at the bow, upright along the hangar; sponsons swell out below the edge of the deck.
  start('hull')
  const water=s=>{const p=s/L;return B/2*(p<.42?1-(1-p/.42)**2.1:1)*(p>.74?1-.36*((p-.74)/.26)**2:1)},side0=s=>{const p=s/L;return B/2*(p<.3?1-(1-p/.3)**2.7:1)*(p>.8?1-.12*((p-.8)/.2)**2:1)}
  const top=s=>s<34?Math.min(1,.2+.8*(s/34)**.62):1
  const half=(s,y,side)=>{
    const e=Math.max(.4,Math.abs(edge(s,side))-1.7)*(s<34?top(s):1),low=mix(water(s),side0(s),clamp(y/main)**1.2);if(y<=main*.8)return Math.max(.08,low)
    const from=main*.8,k=clamp((y-from)/(gallery-from)),a=mix(water(s),side0(s),clamp(.8)**1.2);return Math.max(.08,mix(a,Math.max(e,s<34?.4:a*.98),e<a?k**.6:k**1.25))
  }
  const along=(s,y)=>{const k=clamp(y/gallery);return s+(s<60?(1-s/60)**1.6*stemRake*(1-k)**1.25:0)-(s>L-40?((s-L+40)/40)**2*((L-sternAt)+3.2*(1-k)):0)}
  const cuts=[...new Set([...range((fine?120:near?80:40)+1,i=>{const k=i/(fine?120:near?80:40);return L*(k<.5?k*k*.5+k*.75:1-((1-k)**2*.5+(1-k)*.75))}),...c.star.map(q=>q[0]),...c.port.map(q=>q[0])])].filter(s=>s>=0&&s<=L).sort((a,b)=>a-b)
  const rows=[0,wet-.001,wet,wet+.5,wet+.501,main*.4,main*.8,...range(fine?8:4,i=>mix(main*.8,gallery,(i+1)/(fine?8:4))),high-1.15]
  const worn=(s,y)=>y<wet?[.15,.035,.03]:y<wet+.5?[.02,.021,.022]:paint.hull.map(v=>v*(.95+.05*Math.sin(s*.31+y)*Math.sin(s*.13)))
  for(const side of [1,-1])using({kind:0,colour:paint.hull},()=>{
    const at=(s,y)=>[X(along(s,y)),y,side*half(s,y,side)],first=[],e=.6
    for(const y of rows)for(const s of cuts){const a=at(Math.max(0,s-e),y),b=at(Math.min(L,s+e),y),d=at(s,Math.max(0,y-.3)),u=at(s,Math.min(high-1.15,y+.3)),v=b.map((g,k)=>g-a[k]),w=u.map((g,k)=>g-d[k]),r=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]],l=(Math.hypot(...r)||1)*(r[2]*side<0?-1:1);kit.tint(worn(s,y));first.push(vertex(at(s,y),r.map(g=>g/l),[s,y]))}
    const w=cuts.length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){const a=first[j*w+i],b=a+1,d=a+w,f=d+1;index.push(a,b,d,b,f,d)}
    // The underside of the deck between the hull and its edge
    for(let i=1;i<w;i++){const s=cuts[i-1],q=cuts[i],y=high-1.15;kit.tint(shade(.5));face([[X(s),y,side*half(s,y,side)],[X(q),y,side*half(q,y,side)],[X(q),y,edge(q,side)],[X(s),y,edge(s,side)]],null,[0,-1,0])}
  })
  // Seams of the plates
  if(fine)for(const side of [1,-1])for(let i=1,n=34;i<n;i++){const s=L*i/n;for(let j=2;j<rows.length-1;j++){const y=rows[j],v=rows[j+1],p=(q,h)=>[X(along(q,h)),h,side*(half(q,h,side)+.03)];using({kind:0,colour:shade(.86,paint.hull)},()=>face([p(s-.05,y),p(s+.05,y),p(s+.05,v),p(s-.05,v)],null,[0,0,side]))}}
  // Transom, with the open bay for running engines and the fantail
  steel(()=>{const n=rows.length;for(let i=1;i<n;i++){const y=rows[i-1],v=rows[i],a=along(L,y),b=along(L,v);kit.tint(worn(L,(y+v)/2));face([[X(a),y,half(L,y,1)],[X(b),v,half(L,v,1)],[X(b),v,-half(L,v,-1)],[X(a),y,-half(L,y,-1)]],null,[-1,0,0])}},paint.hull)
  if(detail){const y=main-1.6,x=X(along(L,main+2));steel(()=>box(x-.02,y,0,.5,6.4,22,.1),[.02,.022,.024]);steel(()=>{for(const z of [-7,0,7])box(x-.1,y,z,.7,6.4,.6);box(x-1.4,y-.3,0,3.4,.3,23)});steel(()=>box(x-1.2,y,-5,1.8,1.5,3,.2),[.45,.4,.1]);if(fine)railing([[x-3,y,-11.4],[x-3,y,11.4]],{step:2,r:.03})
    // Lights that guide pilots to the middle of the landing deck, on a drop line below the ramp
    steel(()=>box(X(L)-.2,high-9.4,c.strip.aft,.3,8.2,.8),shade(1.2));if(fine)using({kind:5,colour:red},()=>{for(let i=0;i<7;i++)box(X(L)-.42,high-9+i*1.15,c.strip.aft,.12,.35,.35)})}

  // Flight deck
  start('flightdeck')
  const plate=(s,q,z0,z1,y0,y1,colour)=>using({kind:0,colour},()=>face([[X(s),y0,z0],[X(q),y1,z0],[X(q),y1,z1],[X(s),y0,z1]],null,[0,1,0]))
  const ramp=s=>s>L-3.2?-1.5*((s-L+3.2)/3.2)**2:0,deckAt=s=>high+ramp(s)
  const stations=[...new Set([...cuts,L-2.4,L-1.6,L-.8,...c.lifts.flatMap(l=>[l.from,l.to])])].sort((a,b)=>a-b)
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1],q=stations[i],a=deckAt(s),b=deckAt(q),m=(s+q)/2,k=.94+.06*Math.sin(m*.21)*Math.sin(m*.07)
    using({kind:0,colour:shade(k,paint.deck)},()=>face([[X(s),a,edge(s,1)],[X(q),b,edge(q,1)],[X(q),b,edge(q,-1)],[X(s),a,edge(s,-1)]],null,[0,1,0]))
    steel(()=>{for(const side of [1,-1])face([[X(s),a,edge(s,side)],[X(q),b,edge(q,side)],[X(q),b-1.15,edge(q,side)],[X(s),a-1.15,edge(s,side)]],null,[0,0,side])},shade(.85))
  }
  steel(()=>{for(const [s,d] of [[0,1],[L,-1]]){const y=deckAt(s);face([[X(s),y,edge(s,1)],[X(s),y,edge(s,-1)],[X(s),y-1.15,edge(s,-1)],[X(s),y-1.15,edge(s,1)]],null,[d,0,0])}},shade(.9))
  // Lines painted on the deck: from [s, z] to [s, z], breadth, colour, length of a dash and of the gap
  const stroke=(s,z,q,w,b=.6,colour=white,dash,gap=dash,lift=.06)=>using({kind:5,colour},()=>{
    const l=Math.hypot(q-s,w-z),n=dash?Math.max(1,Math.round((l+gap)/(dash+gap))):Math.max(1,Math.ceil(l/40)),ox=(w-z)/l*b/2,oz=(q-s)/l*b/2
    const at=(k,e)=>{const r=mix(s,q,k);return [X(r)+e*ox,deckAt(r)+lift,mix(z,w,k)+e*oz]}
    for(let i=0;i<n;i++){const g=dash?i*(dash+gap)/l:i/n,h=dash?Math.min(1,g+dash/l):(i+1)/n;face([at(g,1),at(h,1),at(h,-1),at(g,-1)],null,[0,1,0])}
  })
  const frame=(points,b,colour,dash,gap)=>points.forEach(([s,z],i)=>{const [q,w]=points[(i+1)%points.length];stroke(s,z,q,w,b,colour,dash,gap)})
  // The landing strip lies askew: its middle runs through strip.aft at the stern and slope to port for each metre ahead
  const {aft,slope,from,wide}=c.strip,mid=s=>aft-(L-s)*slope,leads=(s,z)=>{const e=z<0?edge(s,-1):edge(s,1);return z>e-0&&z<0||z>=0&&z<e}
  const runs=(off,b,colour,dash,gap)=>{let s=from;while(s<L-60&&!leads(s,mid(s)+off))s+=1;stroke(s+.8,mid(s+.8)+off,L-3.4,mid(L-3.4)+off,b,colour,dash,gap)}
  // Rubber of the wheels
  stroke(L-20,mid(L-20),c.wires.at(-1)-70,mid(c.wires.at(-1)-70),7,shade(.72,paint.deck),0,0,.03);stroke(L-16,mid(L-16),L-120,mid(L-120),13,shade(.84,paint.deck),0,0,.02)
  runs(0,.5,yellow,11,11);{let s=from;while(!leads(s,mid(s)))s+=1;stroke(s+12,mid(s+12),L-3.4,mid(L-3.4),.5,white,11,11)}
  for(const e of [1,-1]){runs(e*wide/2,.75);runs(e*(wide/2+2.6),.35);let s=L-16;while(s>from+6&&leads(s,mid(s)+e*(wide/2+2.6))){stroke(s,mid(s)+e*(wide/2+1.3),s-3.2,mid(s-3.2)+e*(wide/2+1.3),2.4);s-=34}}
  runs(wide/2+5.4,.3,red,1.6,1.2);runs(wide/2+5.1,.3,white,1.6,1.2)
  // Catapults: slot, track and the tie plates beside it; behind each the deflector, raised where an aircraft waits
  for(const [s,z,q,w,ds,dz,dl,dw,raised] of c.cats){
    start('catapult')
    stroke(s,z,q,w,1.7,shade(.62,paint.deck));stroke(s,z,q,w,.5,[.4,.41,.4],0,0,.07);stroke(s,z,q,w,.12,blackTone,0,0,.08);if(fine)for(const e of [1.25,-1.25])stroke(s,z+e,q,w+e,.28,[.36,.36,.35],.3,2.6)
    const turn=Math.atan2(w-z,q-s)
    if(c.horns&&s<8)steel(()=>{const a=s+1,b=-c.horns;for(const e of [1.5,-1.5])spar([X(a),high-.6,z+e],[X(b),high-1.5,z+e*.8],.22,.16,6);for(let i=0;i<=7;i++){const k=i/7,x=X(mix(a,b,k)),y=high-.6-.9*k;spar([x,y,z-mix(1.5,1.2,k)],[x,y,z+mix(1.5,1.2,k)],.08,.08,4)}})
    const o=(f,e)=>[ds+f*Math.cos(turn)-e*Math.sin(turn),dz+f*Math.sin(turn)+e*Math.cos(turn)],[a,b,d,e]=[o(-dl/2,-dw/2),o(-dl/2,dw/2),o(dl/2,dw/2),o(dl/2,-dw/2)]
    if(raised){steel(()=>{const n=5;for(let i=0;i<n;i++){const u=i/n+.012,v=(i+1)/n-.012,g=(p,q2,k)=>[mix(p[0],q2[0],k),mix(p[1],q2[1],k)],l0=g(a,b,u),l1=g(a,b,v),h0=g(d,e,1-u),h1=g(d,e,1-v),tilt=.64,H=dl*.76,hi=(p,q2)=>[X(mix(p[0],q2[0],tilt)),high+H,mix(p[1],q2[1],tilt)];face([[X(l0[0]),high+.05,l0[1]],[X(l1[0]),high+.05,l1[1]],hi(l1,h1),hi(l0,h0)],null,[1,0,0]);const m=[mix(l0[0],l1[0],.5),mix(l0[1],l1[1],.5)],t=[mix(h0[0],h1[0],.5),mix(h0[1],h1[1],.5)];spar([X(t[0]),high,t[1]],[X(mix(m[0],t[0],tilt*.7)),high+H*.7,mix(m[1],t[1],tilt*.7)],.14,.12,5)}},shade(.95));using({kind:5,colour:blackTone},()=>face([a,b,d,e].map(([p,q2])=>[X(p),high+.05,q2]),null,[0,1,0]))}
    else{using({kind:5,colour:shade(1.9,paint.deck)},()=>face([a,b,d,e].map(([p,q2])=>[X(p),high+.06,q2]),null,[0,1,0]));if(fine)for(let i=1;i<5;i++)stroke(mix(a[0],b[0],i/5),mix(a[1],b[1],i/5),mix(e[0],d[0],i/5),mix(e[1],d[1],i/5),.1,darkTone,0,0,.08)}
    frame([a,b,d,e],.22,yellow)
  }
  start('flightdeck')
  // Wires across the strip with their sheaves, lying in a slight bow
  for(const s of c.wires){const h=wide/2+4.6,n=8;for(let i=0;i<n;i++){const g=k=>{const e=mix(-h,h,k);return [X(s-e*slope+(1-(2*k-1)**2)*-1),high+.16,mid(s)+e]};line(g(i/n),g((i+1)/n),blackTone);if(near&&i%2)steel(()=>{const p=g(i/n);box(p[0],high,p[2],1,.1,.12)},darkTone)}if(near)steel(()=>{for(const e of [-h,h])tube(X(s-e*slope),mid(s)+e,.55,.55,high,high+.35,{n:10})},white)}
  // Number at the bow, to be read from ahead, and the Roman six on the strip side
  const digits=(text,s,z,h,b,colour,way)=>{const cos=Math.cos(way),sin=Math.sin(way);[...text].forEach((sign,i)=>{for(const run of figures[sign]||[])for(let k=1;k<run.length;k++){const p=([u,v])=>{const a=(u*.9+(i-(text.length-1)/2)*.95-.27)*h,d=(v-.5)*h;return [s-(a*sin+d*cos),z+a*cos-d*sin]},[g,e]=[p(run[k-1]),p(run[k])];stroke(g[0],g[1],e[0],e[1],b,colour)}})}
  digits(String(c.number),...c.sign||[11.5,2.4],9,.8,white,Math.PI)
  // Hatches of the weapon lifts, landing spots and the row for parking
  for(const [s,z,l=5.4,w=3.4,way=0] of c.hatches||[]){const cos=Math.cos(way*rad),sin=Math.sin(way*rad),o=(a,b)=>[s+a*cos-b*sin,z+a*sin+b*cos];frame([o(-l/2,-w/2),o(-l/2,w/2),o(l/2,w/2),o(l/2,-w/2)],.22,white);frame([o(-l/2+.5,-w/2+.5),o(-l/2+.5,w/2-.5),o(l/2-.5,w/2-.5),o(l/2-.5,-w/2+.5)],.14,yellow)}
  for(const s of c.spots||[]){const z=mid(s)-wide/2-1;if(z-6<edge(s,-1))continue;stroke(s-5,z-4,s+5,z-4,.3);stroke(s,z-9,s,z+1,.3)}

  // Lifts outside the hull: platform, rails and brackets; behind them the open bay of the hangar
  c.lifts.forEach(l=>{
    start('lift')
    const {side,from:a,to:b,out,down}=l,m=(a+b)/2,inner=edge(m,side),y=down?main-1.2:high,w=Math.abs(out-inner),z=(inner+out)/2,doorZ=side*(half(m,main+2,side)+.05)
    using({kind:0,colour:shade(.97,paint.deck)},()=>box(X(m),y-1,z,b-a-.3,1,w-.15))
    frameAt(a+.2,b-.2,inner+side*.2,out-side*.2,y);steel(()=>{for(const s of [a+3,m-4,m+4,b-3]){spar([X(s),y-1,out-side*1],[X(s),y-4.6,inner+side*.4],.3,.3,6);spar([X(s),y-1.2,inner+side*.4],[X(s),y-5,inner+side*.4],.34,.34,6)}spar([X(a+3),y-1.3,out-side*1],[X(b-3),y-1.3,out-side*1],.28,.28,6);spar([X(a+3),y-4.6,inner+side*.4],[X(b-3),y-4.6,inner+side*.4],.2,.2,6);for(const s of [m-4,m+4])box(X(s),main-2.2,inner+side*.25,1,high-main+1,.6)},shade(.8))
    start('hangar')
    steel(()=>box(X(m),main-1.2,doorZ-side*.3,b-a-3,7.7,.8,.1),[.012,.014,.016]);steel(()=>{box(X(m),main+6.5,doorZ,b-a-2,.6,.9);for(const s of [a+1.5,b-1.5])box(X(s),main-1.2,doorZ,.9,8,.9)})
    if(fine){steel(()=>{for(let i=0;i<4;i++)box(X(mix(a+4,b-4,i/3)),main+5,doorZ+side*.12,2.4,.18,.1)},[.6,.56,.4]);if(!down)railing([[X(a+.3),y,out-side*.25],[X(b-.3),y,out-side*.25]],{step:2.6,heights:[.5,1],r:.025})}
  })
  function frameAt(a,b,z0,z1,y){using({kind:5,colour:yellow},()=>{const w=.28,p=(s,z)=>[X(s),y+.06,z];for(const [s,q,u,v] of [[a,b,z0,z0+Math.sign(z1-z0)*w],[a,b,z1,z1-Math.sign(z1-z0)*w],[a,a+w,z0,z1],[b-w,b,z0,z1]])face([p(s,u),p(q,u),p(q,v),p(s,v)],null,[0,1,0])})}

  // Platforms below the deck at the quarters and bow: [s0, s1, inner z, outer z, height]
  start('sponson')
  for(const [a,b,z0,z1,y,cut=3] of c.platforms||[]){const o=Math.sign(z1-z0),low=[[X(a+cut),z0],[X(b-cut*.4),z0],[X(b-cut*.4),mix(z0,z1,.4)],[X(a+cut),mix(z0,z1,.4)]],up=[[X(a),z0],[X(b),z0],[X(b),z1],[X(a),z1]]
    steel(()=>{prism(low,up,y-5,y-.6);box(X((a+b)/2),y-.6,(z0+z1)/2,b-a,.6,Math.abs(z1-z0))},paint.hull);using({kind:0,colour:shade(1.15,paint.deck)},()=>box(X((a+b)/2),y,(z0+z1)/2,b-a-.4,.05,Math.abs(z1-z0)-.4))
    if(fine){const q=[[X(a+.2),y,z1-o*.2],[X(b-.2),y,z1-o*.2],[X(b-.2),y,z0]];railing([[X(a+.2),y,z0],...q],{step:2,heights:[.5,1],r:.024})}
  }
  // Close defence: [kind, s, z, floor, bearing]
  for(const [type,s,z,y,way] of c.defence||[]){
    const a=way*rad,cos=Math.cos(a),sin=Math.sin(a),at=(f,h,q)=>[X(s)+f*cos-q*sin,y+h,z+f*sin+q*cos],block=(f0,f1,w,h0,h1)=>{const p=(f,q)=>{const [x,,v]=at(f,0,q);return [x,v]};prism([p(f1,-w/2),p(f1,w/2),p(f0,w/2),p(f0,-w/2)],[p(f1,-w/2),p(f1,w/2),p(f0,w/2),p(f0,-w/2)],y+h0,y+h1)}
    if(type==='phalanx'){
      start('gun',{cm:2,barrels:6})
      using({mount:[X(s),z,a,150*rad]},()=>{steel(()=>{turned(at(0,0,0),at(0,.9,0),[[0,1.2],[.3,1.15],[.31,.9],[1,.9]],16);for(const q of [1,-1])block(-.7,.6,.35,.9,2.2);block(-.9,.4,1.5,.9,1.6);turned(at(-1,1.15,0),at(.2,1.3,0),[[0,.4],[1,.42]],12)});using({kind:0,colour:pale},()=>{tube(...[X(s),z],.62,.62,y+1.9,y+3.5,{n:16});ball(at(0,3.5,0),.62,14,1)});using({kick:25+500},()=>steel(()=>turned(at(.2,1.62,0),at(2.2,1.78,0),[[0,.24],[.5,.2],[.52,.13],[1,.12]],10),darkTone))})
    }else{
      start('missiles')
      // 21 missiles in a drum box or eight in a box of two by four
      const ram=type==='ram';steel(()=>{turned(at(0,0,0),at(0,1.2,0),[[0,1.1],[.4,.8],[1,.7]],14);for(const q of [1,-1])spar(at(0,1,q*1.35),at(0,2.4,q*1.35),.3,.26,6);const w=ram?1.25:1.4,l=ram?1.5:2,h=ram?1.15:.95,m=2.4,t=.22;const p=(f,u,q)=>at(f*Math.cos(t)-u*Math.sin(t),m+f*Math.sin(t)+u*Math.cos(t),q)
        for(const [o,r] of [[[[l,-h],[l,h],[-l,h],[-l,-h]],0]])for(const q of [1,-1])face(o.map(([f,u])=>p(f,u,q*w)),null,[0,0,q]);face([p(l,h,w),p(l,h,-w),p(-l,h,-w),p(-l,h,w)],null,[0,1,0]);face([p(l,-h,w),p(l,-h,-w),p(-l,-h,-w),p(-l,-h,w)],null,[0,-1,0]);for(const f of [l,-l])face([p(f,-h,w),p(f,h,w),p(f,h,-w),p(f,-h,-w)],null,[f*cos,0,f*sin])
        const cells=ram?range(21,i=>[Math.floor(i/5)*.48-.94+(i%5%2?.06:0),(i%5-2)*.46]):range(8,i=>[(Math.floor(i/4)-.5)*.9,(i%4-1.5)*.66]);using({kind:0,colour:ram?blackTone:shade(1.5)},()=>{for(const [u,q] of cells){const r=ram?.17:.27;face(range(ram?7:4,i=>{const g=(i+(ram?0:.5))/(ram?7:4)*2*Math.PI;return p(l+.02,u+Math.sin(g)*r*(ram?1:1.35),q+Math.cos(g)*r)}),null,[cos,0,sin])}})},shade(1.35))
    }
  }

  // The parts that all ships of the time share: houses, masts, radars, boats
  start('house')
  parts(kit,{...c,mounts:[],men:[]},detail);if(fine)outfit(kit,{...c,mounts:[]})
  // Galleries round the storeys of the island: [s, z, length, breadth, height], each a plate with its rail on brackets
  start('house')
  for(const [s,z,l,w,y] of c.stages||[]){const x=X(s),o=[[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]];steel(()=>{prism(o,o,y-.14,y);if(near)for(let i=0,n=Math.round(l/3);i<=n;i++)for(const e of [1,-1])spar([x-l/2+l*i/n,y-.1,z+e*w/2],[x-l/2+l*i/n,y-1,z+e*(w/2-.9)],.06,.06,4)},shade(.9));if(fine)railing([...o,o[0]].map(([a,b])=>[a,y,b]),{step:1.6,heights:[.5,1],r:.022})}
  // Turning radars: a square plate of slots or a bowl of ribs, [kind, s, z, foot, breadth, height, bearing]
  start('radar')
  for(const [kind,s,z,y,w,h,way] of c.scanners||[]){
    const a=way*rad,cos=Math.cos(a),sin=Math.sin(a),at=(f,u,q)=>[X(s)+f*cos-q*sin,y+u,z+f*sin+q*cos],foot=1.5
    steel(()=>{turned(at(0,0,0),at(0,foot,0),[[0,.95],[.3,.8],[.35,.55],[1,.5]],14);box(X(s),y+foot-.2,z,1.3,.9,1.3,.2)})
    if(kind==='plate'){const p=(u,q,o=0)=>at(.55+o-u*.12,foot+.2+u*h,q*w/2);steel(()=>{for(const o of [0,-.5])face([p(0,-1,o),p(0,1,o),p(1,1,o),p(1,-1,o)],null,[cos,0,sin]);face([p(1,-1),p(1,1),p(1,1,-.5),p(1,-1,-.5)],null,[0,1,0]);for(const q of [1,-1])face([p(0,q),p(1,q),p(1,q,-.5),p(0,q,-.5)],null,[-sin*q,0,cos*q])},shade(1.3));if(near)steel(()=>{for(let i=1;i<22;i++)spar(p(i/22,-.97,.03),p(i/22,.97,.03),.035,.035,4)},shade(.7));steel(()=>{for(const q of [.6,-.6])spar(at(-.4,foot,q*w/2),p(.7,q,-.5),.1,.08,5)})}
    else{const n=fine?18:10,m=6,p=(i,j)=>{const q=i/n*2-1,u=j/m,wide=Math.sqrt(1-Math.abs(u*2-1)**3*.36);return at(.7+q*q*w*.13+(u-.4)**2*h*.3-(u-.5)*h*.24,foot+.3+u*h,q*w/2*wide)}
      steel(()=>{for(let i=0;i<=n;i++)for(let j=0;j<m;j++)spar(p(i,j),p(i,j+1),.045,.045,4);for(let j=0;j<=m;j++)for(let i=0;i<n;i++)spar(p(i,j),p(i+1,j),j%m?.04:.08,j%m?.04:.08,4);for(const q of [n*.25,n*.5,n*.75])spar(at(0,foot,0),p(Math.round(q),2),.12,.08,5);spar(at(.4,foot,0),at(w*.52,foot+h*.2,0),.12,.09,6);const [x,v,u]=at(w*.52,foot+h*.2,0);box(x,v-.2,u,.6,.9,1.5,.1)},shade(1.15))}
  }
  // Bands of windows [s, z, length, breadth, foot, height, lean], big panes under a cap
  start('bridge')
  for(const [s,z,l,w,y,h=1.15] of c.glazing||[]){
    using({kind:0,colour:glass},()=>box(X(s),y,z,l+.08,h,w+.08));steel(()=>{const n=Math.round(l/1.5),m=Math.round(w/1.5);for(let i=0;i<=n;i++)for(const e of [1,-1])box(X(s)-l/2+l*i/n,y-.05,z+e*w/2,.16,h+.1,.2);for(let i=0;i<=m;i++)for(const e of [1,-1])box(X(s)+e*l/2,y-.05,z-w/2+w*i/m,.2,h+.1,.16)})
  }
  // Flat radars on the walls: [s, z, height, breadth, bearing]
  start('radar')
  for(const [s,z,y,h,w,way,colour,corner=.24] of c.faces||[]){const a=way*rad,cos=Math.cos(a),sin=Math.sin(a),p=(q,u,o=.12)=>[X(s)+cos*o-q*sin,y+u,z+sin*o+q*cos],r=w*corner,ring8=k=>[[-w/2+r,0],[w/2-r,0],[w/2,r],[w/2,h-r],[w/2-r,h],[-w/2+r,h],[-w/2,h-r],[-w/2,r]].map(([q,u])=>p(q*k,h/2+(u-h/2)*k,.12+(1-k)));steel(()=>face(ring8(1),null,[cos,0,sin]),shade(.7));steel(()=>face(ring8(.9),null,[cos,0,sin]),colour||shade(1.25))}
  // Number on both sides of the island: [s, z of the wall, foot, height]
  if(detail)for(const [s,z,side,y,h] of c.badges||[])[...String(c.number)].forEach((sign,i)=>{for(const [colour,o,sh] of [[blackTone,.06,.06],[white,.12,0]])using({kind:5,colour},()=>{for(const run of figures[sign]||[])for(let k=1;k<run.length;k++){
    const [a,b]=[run[k-1],run[k]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l*.07,(b[1]-a[1])/l*.07],at=([g,v])=>[X(s)+side*(g+(i-String(c.number).length/2)*.95+.18+sh)*h,y+(v-sh)*h,z+side*o]
    face([[a[0]-u[0]-u[1],a[1]-u[1]+u[0]],[a[0]-u[0]+u[1],a[1]-u[1]-u[0]],[b[0]+u[0]+u[1],b[1]+u[1]-u[0]],[b[0]+u[0]-u[1],b[1]+u[1]+u[0]]].map(at),null,[0,0,side])}})})

  // Flag and its staff
  start('mast');{const [x,y,z]=c.points.ensign,h=c.points.flag;using({kind:0,colour:rail},()=>spar([x+.02,c.points.foot,z],[x+.02,y+h/2+.3,z],.07,.05,6))}

  // Aircraft
  for(const [i,[name,s,z,way,spread,low]] of c.wing.entries()){if(!near&&i%2)continue;const y=low??high+.06;name==='seahawk'?seahawk(kit,fit,X(s),y,z,way,{spread,fine}):plane(kit,fit,name,X(s),y,z,way,{spread,fine,tail:i%7===3&&name!=='hawkeye'?tails[(i/7|0)%tails.length]:undefined})}
  if(!near)return

  // Walks below the edge of the deck, rafts in their white drums, whip aerials turned out, nets
  start('gallery')
  for(const side of [1,-1]){
    let run=[];const end=()=>{if(run.length>1){const y=high-1.5;for(let i=1;i<run.length;i++){const [a,b]=[run[i-1],run[i]];steel(()=>{face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y,b[1]+side*1.5],[a[0],y,a[1]+side*1.5]],null,[0,1,0]);face([[a[0],y,a[1]+side*1.5],[b[0],y,b[1]+side*1.5],[b[0],y-.5,b[1]+side*1.5],[a[0],y-.5,a[1]+side*1.5]],null,[0,0,side])},shade(.8))}if(fine)railing(run.map(([x,z])=>[x,y,z+side*1.45]),{step:3,heights:[.5,1],r:.022})}run=[]}
    for(const s of stations){if(s<3||s>L-4||liftAt(s,side)||liftAt(s+.05,side)||liftAt(s-.05,side)){end();continue}run.push([X(s),edge(s,side)])}end()
    if(!fine)continue
    for(const [a,b] of c.rafts?.[side>0?'star':'port']||[])for(let s=a;s<b;s+=2.1)using({kind:0,colour:[.6,.6,.57]},()=>{const z=edge(s,side)+side*2.1,y=high-1.75;turned([X(s)-.85,y,z],[X(s)+.85,y,z],[[0,.12],[.06,.36],[.94,.36],[1,.12]],8)})
    for(const s of c.whips?.[side>0?'star':'port']||[]){const z=edge(s,side)+side*1.2;steel(()=>{box(X(s),high-1.7,z,.7,.7,.7);spar([X(s),high-1.2,z],[X(s),high-.4,z+side*8.5],.1,.03,5)},pale)}
    for(let s=20;s<L-20;s+=17)if(!liftAt(s,side))steel(()=>box(X(s+random()*6),high-1.5,edge(s,side)+side*.3,1.6,1,.5),shade(.7+random()*.5))
  }
  // The optical landing aid at the port edge: lens, row of green lights, and the platform of the landing officers
  if(c.lens){start('bridge');const [s,z]=[c.lens,edge(c.lens,-1)-1.6];steel(()=>{box(X(s),high-2,z,3,.4,3);box(X(s),high-1.6,z,.8,3.2,1.2)},shade(.9));using({kind:5,colour:[.9,.5,.05]},()=>{for(let i=0;i<5;i++)box(X(s)-.44,high-1.4+i*.56,z,.06,.4,.6)});using({kind:5,colour:[.05,.6,.16]},()=>{for(let i=0;i<10;i++)box(X(s)-.44,high+.15,z+(i<5?-1.2-i*.5:1.2+(i-5)*.5),.06,.22,.3)});steel(()=>box(X(s)-.2,high,z,.2,.5,7.4),darkTone)}
  if(c.officers&&fine){const s=c.officers,z=edge(s,-1)+1;steel(()=>box(X(s)+1.4,high,z,.12,1.7,3.4),darkTone);for(let i=0;i<5;i++)man([X(s)-i%2,high+.05,z-1.4+i*.7],Math.PI+(random()-.5)*.6,{coat:shirts[6],cap:shirts[6],pose:i===1?'glasses':'stand'})}
  if(fine)for(const side of [1,-1])anchor([X(along(20,main*.9)),main*.9,side*(half(20,main*.9,side)+.35)],2.3)
  // Vehicles: tractors, the fire crane, the forklift, carts with bombs
  start('tug')
  const cart=(s,z,way,l,h,w,colour,more)=>{const a=way*rad,o=(f,q)=>[X(s)+f*Math.cos(a)-q*Math.sin(a),z+f*Math.sin(a)+q*Math.cos(a)],r=(f0,f1,q)=>[o(f1,-q),o(f1,q),o(f0,q),o(f0,-q)];steel(()=>prism(r(-l/2,l/2,w/2),r(-l/2,l/2,w/2),high+.35,high+h),colour);steel(()=>{for(const f of [-l*.32,l*.32])for(const q of [w/2,-w/2]){const [x,v]=o(f,q);turned([x+Math.sin(a)*.15,high+.36,v-Math.cos(a)*.15],[x-Math.sin(a)*.15,high+.36,v+Math.cos(a)*.15],[[0,.05],[.001,.36],[.999,.36],[1,.05]],fine?9:6)}},blackTone);more?.(o,r)}
  for(const [s,z,way] of c.tugs||[])cart(s,z,way,3.6,1.05,1.7,[.6,.6,.57],(o,r)=>{steel(()=>prism(r(-.9,.1,.4),r(-.9,-.2,.4),high+1.05,high+1.5),darkTone);if(fine){const [x,v]=o(-.5,0);man([x,high+1,v],way*rad,{coat:shirts[5],cap:shirts[5]})}})
  for(const [s,z,way] of c.cranes2||[])cart(s,z,way,8.4,1.9,3.2,yellow,(o,r)=>{steel(()=>prism(r(-3.6,-.6,1.2),r(-3.4,-.9,1),high+1.9,high+3.8),yellow);using({kind:0,colour:glass},()=>prism(r(1,2.8,1),r(1.2,2.5,.9),high+1.9,high+3.3));steel(()=>{const [a,b]=o(-2.4,0),[d,e]=o(8.6,0),[g,u]=o(-2.4,.9);spar([a,high+3.6,b],[d,high+7.4,e],.42,.24,6);spar([g,high+3.8,u],[a,high+6.4,b],.14,.1,5);spar([a,high+6.4,b],[d,high+7.4,e],.05,.05,4);line([d,high+7.4,e],[d,high+3.6,e],blackTone)},yellow)})
  for(const [s,z,way,n=4] of c.carts||[])cart(s,z,way,3,.6,1.3,[.45,.4,.1],o=>using({kind:0,colour:[.1,.13,.07]},()=>{for(let i=0;i<n;i++){const q=(i%2-.5)*.6,h=high+.85+(i>>1)*.42,[x,v]=o(-1.1,q),[e,u]=o(1.2,q);turned([x,h,v],[e,h,u],[[0,.1],[.2,.19],[.75,.19],[1,.02]],7)}}))
  if(!fine)return
  // The crew: groups at the aircraft and lines along the deck
  start('crew')
  const taken=c.wing.filter(q=>q[5]===undefined).map(([,s,z])=>[s,z]),free=(s,z)=>taken.every(([a,b])=>Math.hypot(a-s,b-z)>7.6)&&!(c.solid||[]).some(([a,b,u,v])=>s>a&&s<b&&z>u&&z<v)&&!c.lifts.some(l=>l.down&&s>l.from-1&&s<l.to+1&&(l.side>0?z>edge(s,1)-1:z<edge(s,-1)+1))
  for(let i=0,n=0;i<900&&n<(c.crew||42);i++){const s=12+random()*(L-30),z=mix(edge(s,-1)+2,edge(s,1)-2,random()),[a,b,q,w]=c.cats[0],off=s<q+4?Math.abs(z-mix(b,w,(s-a)/(q-a))):9;if(off<5||!free(s,z)||Math.abs(z-mid(s))<wide/2+1&&s>from&&random()<.85)continue;const coat=shirts[Math.floor(random()*7)];man([X(s),high+.05,z],random()*6.3,{coat,cap:coat});n++}
  for(const [s,z,y,way=0,pose='stand'] of c.watch||[])man([X(s),y,z],way*rad,{pose})
}
