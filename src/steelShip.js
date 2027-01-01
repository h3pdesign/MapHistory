import {shipMount} from './shipMount.js'
import * as T from 'three'
import {common,shade,finish} from './seaLight.js'
import {shotDelay} from './firing.js'
import {steel as modern,gunTypes as modernGuns} from './steelClasses.js'
import {ironclads,ironGuns} from './ironclads.js'
import {pacific,pacificGuns} from './pacificClasses.js'
import {atlantic,atlanticGuns} from './atlanticClasses.js'
import {kriegsmarine,kriegsmarineGuns} from './kriegsmarineClasses.js'
import {capital,capitalLate,capitalGuns} from './capitalClasses.js'
import {russian,russianGuns} from './russianClasses.js'
import {refit} from './steelTowers.js'
import {germanTurrets} from './panzerschiffe.js'
import {japaneseTurrets} from './yamato.js'
import {hipperTurrets,hipperGuns} from './hipper.js'
import {usTurrets,usGuns} from './iowa.js'
import {isPlane,buildPlane,planeLength,enlarged} from './aircraft.js'
import {mountedAircraft} from './deckPlane.js'
import {markRuns,start,startFunnel} from './partMarks.js'

// Steel warships, built from the lists in steelClasses.js. The bow points to +x, starboard is +z, the water lies at y 0.
const rad=Math.PI/180,steel={...modern,...ironclads,...pacific,...atlantic,...kriegsmarine,...capital,...capitalLate,...russian},gunTypes={...modernGuns,...ironGuns,...pacificGuns,...atlanticGuns,...kriegsmarineGuns,...hipperGuns,...usGuns,...capitalGuns,...russianGuns}
refit(steel)
const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const mix=(a,b,k)=>a+(b-a)*k
const along=(list,f)=>{const i=Math.max(1,list.findIndex(p=>p[0]>=f)),[a,u]=list[i-1],[b,v]=list[i];return mix(u,v,Math.max(0,Math.min(1,(f-a)/(b-a))))}
export const isSteel=kind=>kind in steel
/** One class by its name, for others derived from it. */
export const classOf=kind=>steel[kind]
/** Adds classes that no battle has, see src/famousCraft.js and src/unbuiltClasses.js, with the measures of their guns. modern: their boats are motor boats. */
export const enrol=(list,guns={},modern=[])=>{Object.assign(steel,list);Object.assign(gunTypes,guns);for(const name of modern)late.add(steel[name])}
/** Builders of vessels that a class names in `draw`. Their files add themselves here and are loaded only where such a vessel is shown, see src/shipStage.js. */
export const craft={}
const late=new Set([pacific,atlantic,kriegsmarine,capitalLate].flatMap(list=>Object.keys(list).map(name=>steel[name]))) // ships of the Second World War
// Where the barrels of a turret lie beside each other, by their number
const abreast=[[0],[-1,1],[-1,0,1],[-1.15,-.38,.38,1.15]]
// French quadruples had two paired cradles. Gun axes in metres from
// NavWeaps, 380 mm Mle 1935 and 330 mm Mle 1931. Share with battle flashes.
const pairs={f38:[-3.425,-1.475,1.475,3.425],f33:[-2.96,-1.27,1.27,2.96]}
const axes=(type,barrels,w)=>pairs[type]||abreast[barrels-1].map(s=>s*w*(barrels>2?.29:.2))
// How far a barrel runs back in centimetres. From 500 on it is one of the lighter guns, which fire after the heavy ones.
const kickOf=(r,light)=>r<.05?0:Math.round(Math.min(1.1,r*2.6)*100)+(light?500:0)
// Broad gunhouse with clipped shoulders, slanted face and rangefinder hoods.
function frenchQuad(l,w,h){
  const edge=(front,back,b)=>[[front*l,b*w*.78],[.16*l,b*w],[-.34*l,b*w],[back*l,b*w*.74]]
  return [[[.12,edge(.46,-.54,.5)],[h*.46,edge(.435,-.54,.5)],[h,edge(.32,-.51,.47)]],[-l*.28,w*.51,l*.21,h*.56,1.25,1.65]]
}
const turretForms={f38:frenchQuad(14.8,13.4,3.8),f33:frenchQuad(13.4,12,3.6),...germanTurrets,...japaneseTurrets,...hipperTurrets,...usTurrets}
/** Every mounting that trains: x, height, z, bearing and type. Guns of a battery stand in both sides. */
function mounts(c){
  if(c.mounts)return c.mounts
  const x=f=>(.5-f)*c.L,list=c.guns.map(([f,z,h,d,type])=>({x:x(f),y:h,z,dir:d,type}))
  for(const [f,h,d,type] of c.single||[])list.push({x:x(f),y:h,z:0,dir:d,type})
  if(c.battery)for(const [a,b,n,h,type] of c.battery)for(let i=0;i<n;i++)for(const side of [1,-1]){
    const f=n>1?a+(b-a)*i/(n-1):a
    list.push({x:x(f),y:h,z:side*(hull(c).half(f,Math.max(h,1))-(type[0]==='c'?1.5:1.4)),dir:side*(type[0]==='c'?80:90),type,battery:true})
  }
  return list
}
/** How far ahead of its middle the face of a turret of its own form stands at a height. */
const faceAt=(layers,h)=>{const i=Math.max(1,layers.findIndex(l=>l[0]>=h)),[a,p]=layers[i-1],[b,q]=layers[i];return mix(p[0][0],q[0][0],(h-a)/(b-a))}
/** Foot and roof of a turret that has no form of its own, like turretForms: sloping face and roof on German turrets, upright walls and a flat roof on British ones. */
export function plainTurret(l,w,h,german){
  const front=l*.46,back=-l*.54,cut=w*.24,low=[[front,w*.36],[front-cut,w/2],[back+cut,w/2],[back,w*.3]],lean=german?[.62,.08,.08,-.12]:[.3,0,0,0]
  return [[.15,low],[h,low.map(([a,b],i)=>[a-h*lean[i],b*(german?.88:.97)])]]
}
// Shared by the rendered turret and its inspection test.
const drumFoot=(y,top,deck)=>Math.min(y-1,top-.6,deck-.6)
const drumRadius=width=>width*.52
function hull(c){
  const {L,B}=c
  const top=f=>{let h=c.deck[0][1];for(const [from,y] of c.deck)if(f>=from)h=y;return h}
  // The forecastle rises a little towards the bow.
  // Or the line of the deck from a photograph: [place, above or below the height of the deck]
  const sheer=f=>c.sheer?along(c.sheer,f):c.rise?c.rise[0]*Math.max(0,1-f/.35)**2+c.rise[1]*Math.max(0,(f-.7)/.3)**2:c.small?1.1*Math.max(0,1-f/.27)**2:1.1*Math.max(0,1-f/.3)**2
  function half(f,y){
    const wet=smooth(4,-3,y),entry=c.small||L/B>9?.42:.36
    const bow=f<entry?1-(1-f/entry)**mix(2.5,1.75,wet):1
    const k=Math.max(0,(f-.7)/.3),aft=Math.sqrt(Math.max(0,1-k**mix(3.4,2.2,wet)))
    const under=y<0?1-.3*(y/-8)**2:1
    const usual=B/2*bow*aft*under
    if(!c.lines)return Math.max(.12,usual)
    // Half breadths from a plan, [place, at the deck, at the water]
    const i=Math.max(1,c.lines.findIndex(p=>p[0]>=f)),[a,d,w]=c.lines[i-1],[b,e,v]=c.lines[i]||c.lines.at(-1),q=b>a?Math.max(0,Math.min(1,(f-a)/(b-a))):0
    return Math.max(.12,mix(mix(w,v,q),mix(d,e,q),smooth(0,top(f),y))*under)
  }
  // The stem of the time ran forward under water.
  const stem=y=>c.clipper?-c.clipper*Math.max(0,Math.min(1,1-y/c.deck[0][1])):c.small?-.02*L*smooth(5,0,y)*.4:y<3?(c.ram>1?c.ram*2:c.ram?1.9:.9)*smooth(3,-3,y):0
  const point=(f,y,side)=>[(.5-f)*L+(f<.06?stem(y)*(1-f/.06):0)+(f>.94&&y<1?(f-.94)/.06*Math.min(1,(1-y)/7)*L*.045:0),y+(y>1?sheer(f)*Math.min(1,(y-1)/(Math.max(1.6,Math.min(6,top(f)))-1)):0),side*half(f,y)]
  return {top,sheer,half,point}
}

// detail: 0 far, 1 middle, 2 near, 3 the model on its stand, with the parts of src/steelFittings.js that shipStage.js hands over as fittings.
function build(c,detail,fittings,name){
  const {L,B}=c,{top,sheer,half,point}=hull(c),X=f=>(.5-f)*L,deckAt=f=>top(f)+sheer(f)
  const pos=[],nor=[],uv=[],col=[],kind=[],turn=[],index=[],rope=[],ropeCol=[],marks=markRuns()
  start()
  // kind: 0 paint, 1 side, 2 deck, 3 windows, 4 bare metal, 5 the colour given
  const grey=c.german?[.33,.345,.35]:[.165,.18,.19],hullGrey=c.german?[.235,.25,.26]:[.145,.16,.17],dark=[.05,.052,.055]
  // Colours of a class: grey for all above the deck, hull, funnel and deck; band [from, to, colour] is a stripe along the side.
  const paint={grey,hull:hullGrey,funnel:c.paint?.grey||grey,deck:[.27,.2,.125],...c.paint},band=c.paint?.band
  // over moves what is drawn to the side, for the island of a carrier.
  let pen={kind:0,colour:paint.grey,mount:[0,0,9,0],over:0,kick:0}
  const using=(next,draw)=>{const old=pen;pen={...pen,...next};draw();pen=old}
  function vertex(p,n,t=[0,0]){
    marks.note(pos.length/3)
    pos.push(p[0],p[1],p[2]+pen.over);nor.push(...n);uv.push(...t);col.push(...pen.colour);kind.push(pen.kind);turn.push(...pen.mount.slice(0,3),pen.mount[3]+pen.kick*10)
    return pos.length/3-1
  }
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
  const mean=list=>[0,1,2].map(i=>list.reduce((s,p)=>s+p[i],0)/list.length)
  function face(points,tex,out){
    let n=unit(cross(sub(points[1],points[0]),sub(points.at(-1),points[0])))
    if(out&&n.reduce((s,v,i)=>s+v*out[i],0)<0)n=n.map(v=>-v)
    const k=points.map((p,i)=>vertex(p,n,tex?.[i]||[p[0],p[2]]))
    for(let i=1;i<k.length-1;i++)index.push(k[0],k[i],k[i+1])
  }
  // A block between two outlines of the same number of points [x,z], from y0 to y1.
  function prism(low,high,y0,y1,{lid=true,lidKind}={}){
    const a=low.map(([x,z])=>[x,y0,z]),b=high.map(([x,z])=>[x,y1,z]),m=mean([...a,...b]);let run=0
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,mid=mean([a[i],a[j],b[i],b[j]]),wide=Math.hypot(a[j][0]-a[i][0],a[j][2]-a[i][2])
      face([a[i],a[j],b[j],b[i]],[[run,0],[run+wide,0],[run+wide,y1-y0],[run,y1-y0]],[mid[0]-m[0],0,mid[2]-m[2]]);run+=wide
    }
    if(lid)using(lidKind===undefined?{}:{kind:lidKind},()=>face(b,null,[0,1,0]))
  }
  const rect=(x,z,l,w,cut=0)=>cut?[[x+l/2-cut,z-w/2],[x+l/2,z-w/2+cut],[x+l/2,z+w/2-cut],[x+l/2-cut,z+w/2],[x-l/2+cut,z+w/2],[x-l/2,z+w/2-cut],[x-l/2,z-w/2+cut],[x-l/2+cut,z-w/2]]:[[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]]
  const box=(x,y,z,l,h,w,cut=0,more)=>prism(rect(x,z,l,w,cut),rect(x,z,l,w,cut),y,y+h,more)
  const ring=(x,z,a,b,n)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*2*Math.PI),z+b*Math.sin(i/n*2*Math.PI)])
  const round=[8,14,24,32][Math.floor(detail)]
  // An upright tube with smooth sides: half length a, half width b.
  function tube(x,z,a,b,y0,y1,{lid=true,taper=1,n=round,lean=0,slope=0}={}){
    const first=pos.length/3
    for(let i=0;i<=n;i++){const w=i/n*2*Math.PI,s=Math.cos(w),t=Math.sin(w),q=unit([s*b,0,t*a]);vertex([x+a*s,y0,z+b*t],q,[w*a,0]);vertex([x+a*s*taper+lean,y1+slope*s,z+b*t*taper],q,[w*a,y1-y0])}
    for(let i=0;i<n;i++){const k=first+i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}
    if(lid)face(ring(x+lean,z,a*taper,b*taper,n).map(([u,v],i)=>[u,y1+slope*Math.cos(i/n*2*Math.PI),v]),null,[0,1,0])
  }
  function spar(a,b,r0,r1=r0,sides=[3,5,8,10][Math.floor(detail)]){
    const axis=unit(sub(b,a)),s=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),t=cross(axis,s),first=pos.length/3
    for(const [p,r] of [[a,r0],[b,r1]])for(let i=0;i<=sides;i++){const w=i/sides*Math.PI*2,n=s.map((v,k)=>v*Math.cos(w)+t[k]*Math.sin(w));vertex(p.map((v,k)=>v+n[k]*r),n)}
    for(let i=0;i<sides;i++){const k=first+i,m=k+sides+1;index.push(k,m,k+1,k+1,m,m+1)}
  }
  const line=(a,b,colour=dark)=>{rope.push(a[0],a[1],a[2]+pen.over,b[0],b[1],b[2]+pen.over);ropeCol.push(...colour,...colour)}
  // Ships of the 1860s have forms of their own, see src/ironclads.js.
  const onStand=detail>2.5||detail===2&&!!fittings?.near
  if(c.draw){(craft[c.draw]||c.draw)({using,onStand,tint:colour=>{pen.colour=colour},vertex,index,face,prism,box,ring,tube,spar,line},c,detail);return made()}

  // The app for Apple TV shows level 2 on its stands and adds the flag, see scripts/tv-sea.mjs.
  if(detail===2)fittings?.near?.({using,vertex,index,face,prism,box,ring,tube,spar,line},c,name)
  const fit=detail>2.5&&fittings({using,vertex,index,face,prism,box,ring,tube,spar,line,count:()=>pos.length/3,reach:t=>gunTypes[t][0]*.62},c,{L,B,top,deckAt,half,point,X,paint,dark,late:late.has(c)})
  // Destroyers and smaller craft have a finer model for the stand and a medium one for level 2.5, see src/smallCraft.js.
  if(detail>2&&craft.fine?.[name]){
    const kinds=mounts(c).filter(m=>m.type!=='pt'),heavy=Math.max(...kinds.map(m=>gunTypes[m.type][5]))*.6
    craft.fine[name]({using,tint:colour=>{pen.colour=colour},vertex,index,face,prism,box,ring,tube,spar,line,count:()=>pos.length/3,reach:t=>gunTypes[t][0]*.62},c,{L,B,top,deckAt,half,point,X,paint,dark,late:late.has(c)},
      kinds.map(m=>{const dims=gunTypes[m.type];return {...m,y:m.y+sheer(.5-m.x/L),dims,kick:kickOf(dims[5],m.battery||dims[5]<heavy)}}),detail>2.5)
    return made()
  }

  start('hull')
  // Hull and decks
  const stations=[],n=[18,34,64,80][detail]
  for(let i=0;i<=n;i++){const k=i/n;stations.push(k<.5?k*k*.6+k*.7:1-((1-k)**2*.6+(1-k)*.7))}
  for(const [from] of c.deck)if(from)stations.push(from-.0004,from+.0004)
  stations.sort((a,b)=>a-b)
  const rows=detail>1?[-8,-5,-3,-1.4,0,1.2,2.4,3.6,4.8,6,7.2,8.4,9.6,11.2]:detail?[-6,-2,0,2.5,5,7.5,11.2]:[-3,0,4,11.2]
  const draught=c.small?.36:B<16?.66:1
  rows.forEach((y,i)=>{if(y<0)rows[i]=y*draught})
  if(band)rows.push(band[0]-.02,band[0]+.02,band[1]-.02,band[1]+.02)
  if(c.deck[0][1]>11.2)rows.push(c.deck[0][1])
  rows.sort((a,b)=>a-b)
  for(const side of [1,-1])using({kind:1,colour:paint.hull},()=>{
    const first=pos.length/3,w=stations.length
    for(const y0 of rows)for(const f of stations){
      const y=Math.min(y0,top(f)),e=.004,q=Math.min(.994,Math.max(.006,f))
      const a=point(q-e,y,side),b=point(q+e,y,side),d=point(q,y-.4,side),g=point(q,y+.4,side)
      if(band)pen.colour=y0>band[0]&&y0<band[1]?band[2]:paint.hull
      vertex(point(f,y,side),unit(cross(sub(b,a),sub(g,d)).map(v=>v*side)),[f*L,y])
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){
      if(rows[j]>=Math.min(top(stations[i]),top(stations[i+1])))continue
      const a=first+j*w+i,b=a+w
      index.push(a,b,a+1,a+1,b,b+1)
    }
  })
  // A cut-off stern needs an end face between its last pair of stations.
  if(c.lines?.at(-1)[1]>1)using({colour:paint.hull},()=>{
    for(let i=1;i<rows.length&&rows[i-1]<top(1);i++){
      const lo=rows[i-1],hi=Math.min(rows[i],top(1))
      face([point(1,lo,-1),point(1,lo,1),point(1,hi,1),point(1,hi,-1)],null,[-1,0,0])
    }
  })
  start('deck')
  using({kind:2,colour:paint.deck},()=>{
    for(let i=0;i<stations.length-1;i++){
      const f=stations[i],g=stations[i+1],y=deckAt(f),h=deckAt(g),a=point(f,top(f),1),b=point(g,top(g),1)
      if(top(f)!==top(g)){using({kind:0},()=>face([[X(f),h,a[2]],[X(f),y,a[2]],[X(f),y,-a[2]],[X(f),h,-a[2]]],null,[-1,0,0]));const low=Math.min(y,h);face([[X(f),low,a[2]],[X(g),low,b[2]],[X(g),low,-b[2]],[X(f),low,-a[2]]],null,[0,1,0]);continue}
      face([a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]]],null,[0,1,0])
    }
  })
  start('anchor')
  // Capstans, anchors, chains, breakwater and hatches
  const fore=deckAt(.08)
  if(detail){
    if(!fit)using({colour:dark},()=>{
      for(const z of [1.5,-1.5])if(!c.small){tube(X(.085),z,.75,.75,deckAt(.085),deckAt(.085)+1,{n:10});spar([X(.082),deckAt(.082)+.2,z],[X(.02),deckAt(.02)+.2,z*.55],.16)}
      for(const side of [1,-1]){const p=point(.028,top(.028)-1.8,side);spar(p,[p[0]-2.6,p[1]-1.2,p[2]+side*.5],.24);spar([p[0]-2.9,p[1]-.3,p[2]+side*.5],[p[0]-2,p[1]-2,p[2]+side*.35],.2)}
    })
    start('breakwater')
    const [tip,end]=c.breakwater||[.118,.135]
    if(!c.small)for(const side of [1,-1])face([[X(end),deckAt(end),side*half(end,8)*.92],[X(tip),deckAt(tip),0],[X(tip),deckAt(tip)+.9,0],[X(end),deckAt(end)+.9,side*half(end,8)*.92]],null,[1,0,0])
    start('hatch')
    if(!fit)using({colour:[.3,.29,.26]},()=>{for(const f of [.1,.15,.89,.925])if(!c.small)box(X(f),deckAt(f),0,1.8,.4,1.4)})
  }
  start('deck')
  // Guard rails and boat booms with the rolled torpedo nets
  if(fit){fit.deck(stations);if(!c.small){start('hull');fit.sides()}}else if(detail>1){
    const edge=stations.filter(f=>f>.004&&f<.996)
    for(const side of [1,-1])for(let i=0;i<edge.length-1;i++){
      const f=edge[i],g=edge[i+1],a=point(f,top(f),side),b=point(g,top(g),side)
      if(top(f)!==top(g))continue
      a[2]-=side*.15;b[2]-=side*.15
      for(const up of [.45,.95])line([a[0],a[1]+up,a[2]],[b[0],b[1]+up,b[2]],[.2,.21,.22])
      const posts=Math.max(1,Math.round((a[0]-b[0])/2))
      for(let k=0;k<posts;k++){const p=a.map((v,j)=>mix(v,b[j],k/posts));line(p,[p[0],p[1]+.95,p[2]],[.2,.21,.22])}
    }
  }
  start('nets')
  if(detail&&c.nets)using({colour:dark},()=>{
    const from=.17,to=.83,count=11
    for(const side of [1,-1]){
      for(let i=0;i<count;i++){const f=from+(to-from)*i/count,g=f+(to-from)/count,a=point(f,1.8,side),b=point(g,top(g)-1.1,side);a[2]+=side*.2;b[2]+=side*.2;spar(a,b,.14,.1,4)}
      using({colour:[.17,.175,.17]},()=>{for(let i=0;i<26;i++){const f=from+(to-from)*i/26,g=from+(to-from)*(i+1)/26,low=Math.min(top(f),top(g))-.45,a=point(f,low,side),b=point(g,low,side);a[2]+=side*.35;b[2]+=side*.35;spar(a,b,.42,.42,6)}})
    }
  })

  start('house')
  // Superstructure, conning tower and bridge
  if(c.flight)pen.over=c.island||0
  for(const [a,b,w,y,h] of c.houses||[]){
    const l=(b-a)*L,x=X((a+b)/2)
    box(x,y+sheer((a+b)/2),0,l,h,w,Math.min(w*.28,l*.2),{lidKind:2})
    if(fit&&!c.small&&h>1.4&&l>3)fit.house(x,y+sheer((a+b)/2),l,w,h,Math.min(w*.28,l*.2))
    else if(detail>1)for(const z of [1,-1]){
      const top=y+h+.95;line([x-l/2+1,top,z*w/2],[x+l/2-1,top,z*w/2],[.2,.21,.22])
      for(let k=-l/2+1;k<l/2;k+=2)line([x+k,y+h,z*w/2],[x+k,top,z*w/2],[.2,.21,.22])
      using({colour:dark},()=>{for(let k=-l/2+3;k<l/2-2;k+=6.5)box(x+k,y+.2,z*(w/2+.03),.9,1.9,.08)})
    }
  }
  // Houses with outlines from a plan: height, how high, half breadth along the ship from the stern. Round directors: place, off the centre line, height, radius.
  // open: a bulwark round a deck, glass: windows. Rails, round windows and doors come by themselves.
  const plain=[.2,.21,.22],roof=c.paint?.roof||paint.deck
  let stage=0
  for(const [y,h,edge,how] of c.forms||[]){
    // On the stand every second platform of a tower is a floor with a rail, stays below it and a lookout on each side, instead of a bulwark. walls: they are all of steel, as on American ships since 1941.
    if(fit&&how==='open'&&!c.german&&!c.walls&&stage++%2){fit.stage(edge.map(([f,w])=>[X(f),w]),y,h,roof);continue}
    for(let i=0;i<edge.length;i++){
    const [f,w]=edge[i],[g,v]=edge[i+1]||[f,0],x=X(f),x2=X(g),up=y+h
    for(const s of [1,-1])if(i<edge.length-1){const l=Math.hypot(x2-x,v-w);if(l>.01){
      const out=x2-x>.01?[w-v,0,s*(x2-x)]:[Math.sign(w-v),0,0],wall=[[x,y,s*w],[x2,y,s*v],[x2,up,s*v],[x,up,s*w]]
      // the panes of kind 3 lie between 1.25 and 2.05 m, a low room shows them in its middle
      const low=how==='glass'?Math.max(0,1.65-h/2):0;using(how==='glass'?{kind:3}:{},()=>face(wall,[[0,low],[l,low],[l,low+h],[0,low+h]],out))
      if(detail>1&&how!=='open')line([x,up+.95,s*w],[x2,up+.95,s*v],plain)
      if(detail>1){
        const at=(q,b,z)=>[x+(x2-x)*q,b,s*(w+(v-w)*q)+s*z]
        if(how!=='open')for(let q=0;q<l;q+=2)line(at(q/l,up,0),at(q/l,up+.95,0),plain)
        if(!how&&h>1.9&&x2-x>.6*l)for(let q=1.1;q<l-.5;q+=2.2){
          const door=Math.round(q/2.2)%5===2,mid=y+Math.min(1.55,h*.62),r=c.small?.13:.15
          if(fit){
            const o=Math.hypot(out[0],out[2])||1,p=at(q/l,y,0),normal=[out[0]/o,out[2]/o]
            using({colour:paint.grey},()=>door?fit.door(p[0],y+.1,p[2],normal,Math.min(1.75,h-.4)):fit.scuttle(p[0],mid,p[2],normal,r))
          }else if(door){
            const point=(d,k)=>at((q+d)/l,y+k,.03),high=Math.min(2,h-.08)
            using({colour:dark},()=>face([point(-.33,.25),point(.33,.25),point(.33,high),point(-.33,high)],null,out))
          }else using({kind:7,colour:[.012,.02,.028]},()=>face(ring(q,mid,r,r,8).map(([u,v])=>at(u/l,v,.03)),null,out))
        }
      }
    }}
    const lid=how==='open'?y+.12:up
    if(x2-x>.01)using({kind:2,colour:roof},()=>face([[x,lid,w],[x2,lid,v],[x2,lid,-v],[x,lid,-w]],null,[0,1,0]))
    if(w>.01&&(!i||i===edge.length-1))face([[x,y,w],[x,up,w],[x,up,-w],[x,y,-w]],null,[i?1:-1,0,0])
    }
  }
  start('director')
  for(const [f,z,y,r] of c.balls||[])for(let i=0;i<8;i++){const a=(i/8-.5)*Math.PI,b=((i+1)/8-.5)*Math.PI;tube(X(f),z,r*Math.cos(a)+.01,r*Math.cos(a)+.01,y+r*Math.sin(a),y+r*Math.sin(b),{lid:false,taper:(r*Math.cos(b)+.01)/(r*Math.cos(a)+.01)})}
  // Range-finders under round roofs: place, foot, height, length of each arm
  for(const [f,y,h,arm,z=0,r=1.45] of c.finders||[])for(const q of z?[z,-z]:[0]){tube(X(f),q,r,r,y,y+h);if(detail)spar([X(f),y+h*.55,q-arm],[X(f),y+h*.55,q+arm],r*.34,r*.34,8)}
  start('house')
  // Round and oval parts upright: place, off the centre line, foot, top, half length, half breadth, how: dark, open for a tub, or how far the top leans aft
  for(const [f,z,y0,y1,a,b,how,lone] of c.drums||[])for(const q of z&&!lone?[z,-z]:[z])using(how==='dark'?{colour:dark}:{},()=>{tube(X(f),q,a,b,y0,y1,{lid:how!=='open',lean:how>0?-how:0});if(how==='open')using({colour:roof},()=>tube(X(f),q,a*.99,b*.99,y0,y0+.1));if(how==='dark')using({colour:[.01,.01,.01]},()=>face(ring(X(f),q,a*.86,b*.86,round).map(([u,v])=>[u,y1+.02,v]),null,[0,1,0]))})
  start('mast')
  // Struts, booms and yards between two points [place, off the centre line, height], on both sides if they stand off the middle
  if(detail)for(const [a,b,r0,r1=r0,lone] of c.struts||[])for(const s of !lone&&(a[1]||b[1])?[1,-1]:[1])spar([X(a[0]),a[2],s*a[1]],[X(b[0]),b[2],s*b[1]],r0,r1)
  if(detail)for(const [f,z,y,l,w=l*.14] of c.craft||[]){
    if(fit){fit.boat(X(f),y,z,l,w*2,l>8.5?'motor':l>7?'launch':'cutter');fit.chocks(X(f),y,z,l,w*2);continue}
    start('boat')
    const x=X(f),shape=(k,m,q)=>[[x+l*.48*k,z],[x+l*.2,z+w*m],[x-l*.44*k,z+w*q],[x-l*.44*k,z-w*q],[x+l*.2,z-w*m]]
    using({colour:[.2,.21,.215]},()=>prism(shape(.8,.55,.45),shape(1,1,.8),y,y+l*.13,{lidKind:5}))
    if(l>8.5)using({colour:[.27,.2,.11]},()=>box(x-l*.05,y+l*.13,z,l*.4,.75,w*1.1,.3))
    for(const d of [.27,-.27])spar([x+d*l,y-.55,z-w*.6],[x+d*l,y-.55,z+w*.6],.16,.16,4)
  }
  // The detailed stand, or level 2 packed for Apple TV. Ordinary battle views keep the small flying silhouettes.
  const mount=onStand&&mountedAircraft({using,tint:colour=>{pen.colour=colour},vertex,index})
  if(detail)for(const [name,f,z0,y,turn=0] of [...c.plane?[[c.plane[0],c.plane[1],0,c.plane[2],c.plane[3]]]:[],...c.aircraft||[]]){
    const s=Math.sin(turn*rad),d=Math.cos(turn*rad)
    if(!mount||!mount(name,X(f),y,z0,turn)){
      if(!isPlane(name))continue
      start('aircraft')
      // Aircraft on their catapults: kind, place, off the centre line, height of the floats, bearing
      const {mesh}=buildPlane(name,detail),[p,n,k]=['position','normal','aColour'].map(a=>mesh.getAttribute(a)),first=pos.length/3,by=1/enlarged
      using({kind:5},()=>{for(let i=0;i<p.count;i++){const x=p.getX(i)*by,z=p.getZ(i)*by;pen.colour=[k.getX(i),k.getY(i),k.getZ(i)];vertex([X(f)+x*d-z*s,y+p.getY(i)*by,z0+x*s+z*d],[n.getX(i)*d-n.getZ(i)*s,n.getY(i),n.getX(i)*s+n.getZ(i)*d])}})
      for(const i of mesh.index.array)index.push(first+i)
      mesh.dispose()
    }
    if(c.turntable)continue
    start('catapult')
    if(mount)using({colour:dark},()=>{
      // Shoes under the float span the two rails of the sledge.
      for(const u of [-.6,1.2])spar([X(f)+u*d+.72*s,y-.12,z0+u*s-.72*d],[X(f)+u*d-.72*s,y-.12,z0+u*s+.72*d],.15,.15,4)
    })
    using({colour:dark},()=>{for(const q of [.55,-.55])spar([X(f)-7*d-q*s,y-.25,z0-7*s+q*d],[X(f)+7*d-q*s,y-.25,z0+7*s+q*d],.14,.14,4);tube(X(f),z0,.8,.8,y-1.6,y-.3,{n:10})})
  }
  start('searchlight')
  if(detail)for(const [f,z,y] of c.lamps||[])if(fit)fit.lamp(X(f),y-.6,z,f<.5?.4*Math.sign(z):Math.PI-.4*Math.sign(z),.72,false);else{spar([X(f),y-.9,z],[X(f),y+.6,z],.22);using({colour:[.3,.31,.31]},()=>spar([X(f)-.6,y+1.2,z],[X(f)+.5,y+1.2,z],.75,.75,10))}
  start('catapult')
  // French quarterdeck: a long, low hangar with its doors facing the
  // launch rails. Richelieu carried staggered tracks, Dunkerque a single one.
  if(c.aviation){
    const [aft,length,width,rails,crane]=c.aviation,x=X(aft),floor=top(aft),roof=floor+7.25
    start('hangar')
    box(x+length/2,floor,0,length,roof-floor,width,.55)
    box(x+length/2,roof,0,length+.3,.18,width+.3,.5)
    if(detail)for(const side of [-1,1]){
      const z=side*width*.5
      for(let d=1.1;d<length-.5;d+=3.1)box(x+d,roof-3.6,z,.11,3.6,.18)
      for(const h of [.12,.94])line([x+.6,roof+h,z],[x+length-.6,roof+h,z])
      for(let d=.6;d<length-.5;d+=1.55)line([x+d,roof+.1,z],[x+d,roof+.94,z])
      using({colour:dark},()=>{for(const d of [2.4,5.5])box(x+d,roof-3.35,z,.88,1.87,.08)})
    }
    if(detail)using({colour:dark},()=>{
      box(x-.04,floor+.19,0,.1,6.65,width-1.6)
      for(let i=0;i<14;i++)line([x-.11,floor+.4+i*.46,1-width/2],[x-.11,floor+.4+i*.46,width/2-1],paint.grey)
    })
    start('catapult')
    for(const [f,z] of rails){
      const u=X(f),base=deckAt(f),y=base+1.45
      tube(u,z,1.45,1.12,base,y)
      box(u,y,z,18,.24,1.42)
      if(detail)using({colour:dark},()=>{
        for(const side of [-.61,.61]){
          spar([u-9,y+1,z+side],[u+9,y+1,z+side],.085)
          for(let j=0;j<16;j++)spar([u-9+j*1.125,y+.22+.78*(j%2),z+side],[u-9+(j+1)*1.125,y+1-.78*(j%2),z+side],.055)
        }
      })
    }
    start('crane')
    const pivot=X(crane),base=deckAt(crane),reach=rails.length===1?-12:15
    tube(pivot,0,1.27,.85,base,base+6.6)
    for(const s of [-1,1]){
      spar([pivot,base+3,s*.75],[pivot+reach,base+10,s*.25],.21,.1)
      line([pivot,base+6.6,s*.55],[pivot+reach,base+10,s*.25])
    }
    line([pivot+reach,base+10,0],[pivot+reach,base+6,0])
  }
  // A catapult that turns on a round foot: place, foot, top of its beam, which is 12 m long, and how far that reaches ahead. The aeroplane stands on a sledge with two cross-bars.
  if(detail&&c.turntable){
    const [f,foot,top,ahead=0]=c.turntable,at=X(f),x=at+ahead,low=top-.85
    if(low-foot>1)tube(at,0,2,2,foot,low-.4,{n:20});using({colour:dark},()=>tube(at,0,2.3,2.3,low-.4,low-.2,{n:20}));box(at,low-.2,0,2.4,.2,6,.4)
    for(const z of [.55,-.55]){for(const y of [low+.1,top-.12])spar([x-6,y,z],[x+6,y,z],.1,.1,6);if(detail>1)for(let i=0;i<10;i++)spar([x-6+i*1.2,i%2?top-.12:low+.1,z],[x-4.8+i*1.2,i%2?low+.1:top-.12,z],.055,.055,4)}
    using({colour:dark},()=>{box(x,top-.12,0,12,.1,.7);for(const e of [6,-6])box(x+e,low,0,.2,.85,1.3);const p=X(c.plane[1]);for(const a of [1.7,-.4])spar([p+a,top+.02,-1.75],[p+a,top+.02,1.75],.09,.09,6)})
  }
  if(detail&&c.catapult){const [f,y]=c.catapult;using({colour:dark},()=>box(X(f),y,0,1.2,.9,B*.8))}
  start('bridge')
  pen={...pen,over:c.island||0}
  const [bf,by,levels]=c.bridge||[c.funnels[0]?.[0]??.4,0,0],small=c.small?.5:L<150?.72:1
  const wings=[]
  if(c.bridge){
    let y=by
    if(!c.small&&!c.flight)tube(X(bf)+4.2*small,0,2.6*small,2.6*small,y-3.2,y+1.6) // conning tower
    for(let k=0;k<levels;k++){
      const w=(11.5-2.2*k)*small,l=(7-1.1*k)*small
      wings.push([X(bf)-k*.7,y+2.5*Math.max(.8,small)+.18,l+1.6,c.flight?w*.8:Math.min(B*.92,w+(k?1.5:5*small)),w])
      using({kind:3},()=>box(X(bf)-k*.7,y,0,l,2.5*Math.max(.8,small),w,l*.22))
      using({kind:2,colour:c.paint?.flight?paint.deck:[.25,.19,.12]},()=>box(X(bf)-k*.7,y+2.5*Math.max(.8,small),0,l+1.6,.18,c.flight?w*.8:Math.min(B*.92,w+(k?1.5:5*small)),1))
      y+=2.5*Math.max(.8,small)+.18
    }
    if(detail&&levels){
      using({colour:[.3,.3,.28]},()=>box(X(bf)-levels*.6,y,0,4.4*small,1.05,6.4*small,.8,{lid:false})) // canvas round the upper bridge
      if(fit&&levels)fit.bridge(wings,[X(bf)-levels*.6,y,6.4*small]);else box(X(bf)-levels*.6,y,0,1.2,1.5,1.2);if(detail>1){spar([X(bf)-1,y,0],[X(bf)-1,y+2.2,0],.14);using({colour:dark},()=>{spar([X(bf)-1,y+2.2,-1.8*small],[X(bf)-1,y+2.2,1.8*small],.22)})}
    }
    start('searchlight')
    // Searchlights on the wings of the bridge
    if(detail&&!c.small&&!c.flight)for(const z of [1,-1])for(const [x,h] of [[X(bf)-1.5,by+2.7],[X(c.funnels.at(-1)[0])-5.5,c.funnels.at(-1)[3]*.55]]){if(fit){fit.lamp(x,h-.1,z*4.4*small,h>by+3?Math.PI-.5*z:.35*z);if(h>by+3)spar([x,top(.6)+1,z*4.4*small],[x,h-.2,z*4.4*small],.28);continue}using({colour:[.3,.31,.31]},()=>spar([x-.6,h+1.2,z*4.4*small],[x+.5,h+1.2,z*4.4*small],.75,.75,10));spar([x,h-(h>by+3?h-top(.6)-3:0),z*4.4*small],[x,h+.7,z*4.4*small],.22)}
  }

  start('house')
  // Funnels with casing, cap, steam pipes and stays
  // rake: how far the top stands behind the foot
  for(const [f,l,w,high,over=0,rake=0] of c.funnels){
    startFunnel(X(f)+rake,high,(c.island||0)+over,l/2)
    pen.over=(c.island||0)+over;pen.colour=paint.funnel
    if(high<top(f))continue // trunked over the side, see the flight deck
    const x=X(f),y0=top(f)-.5,casing=top(f)+3.6*(c.small?.5:1)
    if(!c.small&&!c.drums)box(x,y0,0,l+2.6,casing-y0,w+2.4,1.2)
    tube(x+rake,0,l/2,w/2,casing-.5,high,{lid:false,n:round+4,lean:-rake})
    using({colour:dark},()=>{tube(x,0,l/2+.12,w/2+.12,high-1.5,high+.1,{lid:false,n:round+4});face(ring(x,0,l/2-.15,w/2-.15,round).map(([u,v])=>[u,high-.8,v]),null,[0,1,0])})
    if(detail){
      if(c.german&&!c.small&&!c.drums)tube(x,0,l/2+.35,w/2+.35,casing-.4,mix(casing,high,.55),{lid:false,n:round+4})
      if(fit)fit.funnel(x,l,w,casing,high,rake);else for(const s of [1,-1])spar([x+rake+s*(l/2+.35),casing,0],[x+s*(l/2+.35),high+(c.german?-1:1.2),0],.2)
      if(detail>1){if(!rake)for(const y of [.35,.7])tube(x,0,l/2+.09,w/2+.09,mix(casing,high,y),mix(casing,high,y)+.2,{lid:false,n:round+4});if(!c.flight)for(const s of [1,-1])for(const z of [1,-1])line([x+s*l*.35,high-2.4,z*w*.45],[x+s*(l*.5+3),top(f)+.3,z*(w*.5+4)])}
    }
  }
  start('funnel')
  // Caps with a slanting mouth: place, half length, half breadth, foot, middle of the mouth, how much its fore edge stands above that
  for(const [f,a,b,y0,y1,slope] of c.caps||[]){
    tube(X(f),0,a,b,y0,y0+1.1,{lid:false});tube(X(f),0,a,b,y0+1.1,y1,{lid:false,taper:.8,lean:-.3,slope})
    using({colour:dark},()=>{tube(X(f)-.3,0,a*.8,b*.8,y1-.1,y1+.25,{lid:false,slope});tube(X(f)-.3,0,a*.76,b*.76,y1-.5,y1+.1,{slope})})
  }
  pen={...pen,over:c.island||0,colour:paint.grey}
  start('cowl')
  // Ventilators between the funnels
  if(detail&&!c.flight&&!c.drums)for(const [f,l,w] of c.funnels)for(const s of [1,-1])for(const z of [1,-1]){const x=X(f)+s*(l/2+2.4*small),y=top(f),h=c.small?1.4:5.4;if(fit){fit.cowl(x,y,z*(w*.5+.9),h,.42*small,.2*z);continue}spar([x,y,z*(w*.5+.9)],[x,y+h,z*(w*.5+.9)],.42*small,.42*small);spar([x,y+h,z*(w*.5+.9)],[x+.9*small,y+h+.55,z*(w*.5+.9)],.5*small,.85*small)}

  start('mast')
  // The mast of a ship that steams and sails: yards with furled sails, shrouds and stays. plat is the height of the lower mast.
  function rigged(x,y,high,plat,i){
    const wood=[.3,.2,.09],canvas=[.55,.5,.4],r=c.small?.2:.42
    using({colour:wood},()=>{
      spar([x,y,0],[x-.4,plat+2,0],r,r*.8);spar([x-.2,plat,0],[x-.8,mix(plat,high,.62),0],r*.62,r*.45);spar([x-.6,mix(plat,high,.58),0],[x-1.1,high,0],r*.4,r*.18)
      if(c.small||detail)box(x-.3,plat,0,B*.12,.2,B*.2)
    })
    ;[[.94,1],[1.5,.74],[1.95,.5]].forEach(([k,w])=>{
      const h=k<1?plat*k:Math.min(high*.93,mix(plat,high,(k-1)/1.05)),half=B*.86*w
      using({colour:dark},()=>spar([x+.5,h,-half],[x+.5,h,half],r*.42,r*.42,4))
      using({colour:canvas},()=>spar([x+.6,h+r*.7,-half*.92],[x+.6,h+r*.7,half*.92],r*.75,r*.75))
      if(detail)for(const z of [1,-1])line([x+.5,h,z*half],[x-.4,Math.min(high,h+half*.45),0])
    })
    if(!detail)return
    for(const z of [1,-1]){
      const edge=half(.5-x/L,8)*.98,feet=[2,.6,-.8,-2.2,-3.6].map(d=>[x+d*(c.small?.6:1),deckAt(.5-x/L)+.8,z*edge])
      for(const p of feet)line(p,[x-.3,plat,z*.6])
      if(detail>1)for(let k=1;k<9;k++){const a=feet[0].map((v,j)=>mix(v,[x-.3,plat,z*.6][j],k/9)),b=feet[4].map((v,j)=>mix(v,[x-.3,plat,z*.6][j],k/9));line(a,b)}
      line([x-5,deckAt(.5-x/L)+.8,z*edge],[x-.8,mix(plat,high,.6),0]);line([x-6,deckAt(.5-x/L)+.8,z*edge],[x-1.1,high,0])
    }
    if(!i){for(const [h,out] of [[plat,.3],[mix(plat,high,.6),.75],[high*.98,1]])line([x-.5,h,0],[L/2+L*.13*out,deckAt(.01)+1.5+L*.05*out,0])}
    else line([x-.5,plat,0],[X(c.masts[i-1][0]),deckAt(c.masts[i-1][0])+1,0])
  }
  if(c.old&&c.masts[0][2]==='r')using({colour:[.3,.2,.09]},()=>spar([L/2-5,deckAt(.02)+.6,0],[L/2+L*.13,deckAt(.02)+1.5+L*.05,0],.5,.2))
  // Masts
  const tips=[]
  c.masts.forEach(([f,high,type,plat],i)=>{
    start('mast')
    const x=X(f),y=c.flight?c.flight.high:top(f),r=c.small?.16:L<150?.3:.46,lower=plat||high*.62
    tips.push([x-(high-y)*.02,high,0])
    if(type==='n')return // drawn with struts
    if(type==='r')return rigged(x,y,high,plat,i)
    spar([x,y,0],[x,lower,0],type==='h'?1.3:r*1.15,type==='h'?1.1:r)
    spar([x-.1,lower-.5,0],[x-(high-y)*.02,high,0],r*.55,r*.2)
    if(type==='t'||type==='f'||type==='s')for(const z of [1,-1]){const up=type==='s'?mix(y,lower,.5):lower-1,back=(type==='f'?1:-1)*(type==='s'?5:9.5)*L/185;spar([x+back,y,z*B*(type==='s'?.12:.2)],[x,up,z*.5],r*(type==='s'?.5:.85),r*.7)}
    if(plat){
      const w=type==='t'||type==='f'||type==='s'?5.4:c.german?3.4:3.6
      if(type==='h'){for(const h of [.62,1]){const at=mix(y,lower,h);tube(x,0,2.5,2.5,at-.4,at+1.3);using({kind:3},()=>tube(x,0,2.1,2.1,at+1.3,at+2.4))}}
      else{
        box(x,lower-.4,0,w*.9,.25,w,.7);using({kind:0},()=>box(x,lower-.15,0,w*.8,1.35,w*.9,.7,{lid:false}));using({kind:3},()=>box(x+.2,lower+1.2,0,w*.62,.9,w*.72,.6))
        if(fit)fit.masthead(x,lower,w)
        if(type!=='p'&&L>150){tube(x+.2,0,1.5,1.5,lower-4.4,lower-2.4);spar([x+.4,lower-2,-1.9],[x+.4,lower-2,1.9],.16)} // director tower below the top
      }
    }
    const cross=mix(lower,high,.42),wide=B*(c.small?.3:.27)
    if(fit&&type!=='n')fit.mast(x,y,lower,high,r,cross,wide,i||!c.bridge?undefined:by+2.7,X(bf))
    if(detail){
      using({colour:dark},()=>{spar([x,cross,-wide],[x,cross,wide],.13,.13,4);if(!c.small)spar([x,mix(lower,high,.75),-wide*.55],[x,mix(lower,high,.75),wide*.55],.1,.1,4)
        if(c.german&&!c.small)spar([x-.5,high*.9,0],[x-6.5,high*.98,0],.12,.07,4)})
      for(const z of [1,-1]){
        if(!c.flight&&!c.drums)for(const dx of [-3.5,-1.2,1.2])line([x+dx*small-1,deckAt(f),z*Math.min(B*.42,half(f,8)*.92)],[x,lower-.5,z*.4])
        if(!c.drums)line([x,cross,z*wide],[x-3,by,z*wide*.7])
        if(detail>1&&!c.flight&&!c.drums){line([x,cross,z*wide*.6],[x-2,by,z*wide*.5]);line([x-6,deckAt(f),z*B*.3],[x,mix(lower,high,.75),0])}
      }
      if(!c.flight)line([x,mix(lower,high,.8),0],i?[X(.985),deckAt(.98)+1,0]:[X(.01),deckAt(.01)+1,0])
    }
  })
  start('mast')
  // Wireless aerials between the mastheads
  if(detail&&tips.length>1&&!c.old)for(const z of detail>1?[-2.2,-.8,.8,2.2]:[-1.5,1.5]){const k=B/27;line([tips[0][0],tips[0][1]-1.5,z*k],[tips[1][0],tips[1][1]-1.5,z*k],[.12,.12,.12])}
  if(!c.flight)using({colour:[.4,.36,.28]},()=>{spar([X(.992),deckAt(.99),0],[X(1.006),deckAt(.99)+(c.small?3.5:7),0],.09);spar([X(.008),deckAt(.01),0],[X(.004),deckAt(.01)+(c.small?2.6:5),0],.08)})

  pen={...pen,over:0}
  start('hull')
  // Turrets and guns. Everything of a mounting turns about its centre in the shader, and the barrels can run back.
  const heaviest=Math.max(...mounts(c).map(m=>gunTypes[m.type][5]))
  for(const m of mounts(c)){
    start(m.type==='pt'?'tubes':m.type[0]==='c'?'casemate':gunTypes[m.type][0]>=5?'turret':'gun',m.type==='pt'?{}:shipMount(m.type,gunTypes[m.type]))
    const [l,w,h,barrels,reach,r]=gunTypes[m.type],kick=kickOf(r,m.battery||r<heaviest*.6),big=l>5.5,cased=m.type[0]==='c',y=m.y+sheer(.5-m.x/L)
    if(!detail&&l<4)continue
    // The barbette, a fixed drum below the turret
    if(fit&&cased&&m.type!=='cm'){const s=Math.sign(m.z);tube(m.x,m.z,1.35,1.35,y+.15,y+2.15);using({colour:dark},()=>box(m.x,y+1,m.z+s*1.32,.7,.7,.12))}
    if(l>=5){const f=.5-m.x/L,foot=drumFoot(y,top(f),deckAt(f)),radius=drumRadius(w);tube(m.x,m.z,radius,radius,foot,y);if(fit)fit.drum(m.x,m.z,radius,Math.max(foot,deckAt(f)),y)}
    else if(fit&&c.flight&&m.y>c.flight.high+.3)tube(m.x,m.z,w*.55,w*.6,c.flight.high,y)
    else if(!cased&&!c.flight){const base=deckAt(.5-m.x/L);if(y-base>.5)tube(m.x,m.z,w*.55,w*.55,base,y,{n:10})}
    using({mount:[m.x,m.z,m.dir*rad,gunTypes[m.type][6]*rad]},()=>{
      // Drawn as if looking ahead; the shader turns it to its bearing.
      const x=m.x,z=m.z
      const own=turretForms[m.type]
      if(own){
        // Outlines [how far ahead of the middle, half breadth] at each height, after a plan
        const [layers,hood]=own,whole=edge=>[...edge.map(([a,b])=>[x+a,z+b]),...edge.toReversed().map(([a,b])=>[x+a,z-b])]
        for(let i=1;i<layers.length;i++)prism(whole(layers[i-1][1]),whole(layers[i][1]),y+layers[i-1][0],y+layers[i][0],{lid:i===layers.length-1})
        if(hood&&detail)for(const s of [1,-1])box(x+hood[0],y+hood[3],z+s*hood[1],hood[2],hood[4],hood[5],.35)
        if(detail>1){const [up,edge]=layers.at(-1);for(const s of [1,-1])box(x+mix(edge[0][0],edge.at(-1)[0],.35),y+up,z+s*edge[0][1]*.55,1,.35,1,.2)}
      }else if(l>=5){
        const back=-l*.54,[low,high]=plainTurret(l,w,h,c.german).map(([,edge])=>[...edge.map(([a,b])=>[x+a,z+b]),...edge.toReversed().map(([a,b])=>[x+a,z-b])])
        prism(low,high,y+.15,y+h)
        if(detail&&big){
          for(const s of c.german?[0]:[-1,0,1])box(x-l*.05+(s?0:l*.12),y+h,z+s*w*.33,1.5,.55,1.2,.3) // sighting hoods
          using({colour:dark},()=>spar([x+back+1.6,y+h+.25,z-w*.42],[x+back+1.6,y+h+.25,z+w*.42],.32,.32,8)) // range-finder
          if(detail>1)box(x+back+.7,y+h,z,1.1,.35,1.1)
        }
      }else if(fit&&!cased){if(l>1.5&&barrels<3&&r>.1)fit.shielded(x,y,z,l,w,h,barrels);else fit.light(x,y,z,l,w,h,barrels,reach,r)
      }else if(detail){
        const s=w/2;prism([[x+l*.45,z-s*.7],[x+l*.45,z+s*.7],[x-l*.35,z+s],[x-l*.35,z-s]],[[x+l*.32,z-s*.6],[x+l*.32,z+s*.6],[x-l*.35,z+s*.95],[x-l*.35,z-s*.95]],y+.5,y+h)
        using({colour:dark},()=>tube(x,z,.5,.5,y,y+1,{n:8}))
      }
      if(fit&&(own||l>=5))fit.turret(x,y,z,l,w,h,own,(own?own[0]:plainTurret(l,w,h,c.german)))
      if(fit&&l<5&&!cased&&!(l>1.5&&barrels<3&&r>.1))return
      // The guns come out of the face of the turret, also where a plan sets it farther back. The muzzles stay where they are.
      const from=l<5?l*.42:Math.min(l*.42,faceAt(own?own[0]:plainTurret(l,w,h,c.german),h*.52)+.1),long=reach+l*.42-from,gy=y+h*.52,rise=reach*.07
      using({kick},()=>{for(const lateral of axes(m.type,barrels,w)){
        const gz=z+lateral
        if(fit){if(big)fit.bag(x+from-.2,gy,gz,r);else if(l<5&&!cased)fit.breech(x+from-.4,gy,gz,l,r);fit.barrel(x+from-(l<5?.4:.1),gy,gz,long+(l<5?.4:.1),rise,r,big);continue}
        using({colour:big?[.05,.05,.052]:paint.grey},()=>spar([x+from-.6,gy,gz],[x+from+.9,gy+.06,gz],r*1.7,r*1.5))
        spar([x+from,gy,gz],[x+from+long*.5,gy+rise*.5,gz],r*1.15,r*.9);spar([x+from+long*.5,gy+rise*.5,gz],[x+from+long,gy+rise,gz],r*.85,r*.62)
        if(detail>1&&big)using({colour:dark},()=>spar([x+from+long-.1,gy+rise,gz],[x+from+long+.03,gy+rise,gz],r*.42,r*.42))
      }})
    })
  }
  start('casemate')
  // Embrasures of a battery in the hull
  if(detail&&c.battery)using({colour:dark},()=>{for(const m of mounts(c).filter(m=>m.type[0]==='c')){const s=Math.sign(m.z),y=m.y+sheer(.5-m.x/L),p=point(.5-m.x/L,m.y+1,s);const a=m.type==='cm'?.65:fit?1.75:2.6,b=m.type==='cm'?1.3:2.3;if(fit&&m.type!=='cm')using({colour:paint.hull},()=>{for(const [u,v,g,h] of [[p[0]+a+.1,y-.1,.2,b+.2],[p[0]-a-.1,y-.1,.2,b+.2],[p[0],y+b,a*2,.2],[p[0],y-.16,a*2,.2]])box(u,v,p[2],g,h,.3)});face([[p[0]+a,y,p[2]+s*.04],[p[0]-a,y,p[2]+s*.04],[p[0]-a,y+b,p[2]+s*.04],[p[0]+a,y+b,p[2]+s*.04]],null,[0,0,s])}})

  start('boat')
  // Boats, davits, cranes and torpedo tubes
  if(detail&&c.boats){
    const [a,b,y]=c.boats,count=Math.max(1,Math.round((b-a)*L/11)),long=c.small?5.5:Math.min(12,(b-a)*L/count)
    for(let i=0;i<count;i++)for(const s of [1,-1]){
      const x=X(a+(b-a)*(i+.5)/count),z=s*Math.min(B*.32,half(a,8)*.8)*(c.small?.95:1),w=c.small?.8:1.55
      if(fit){const how=c.small?'whaler':[late.has(c)?'motor':'steam','launch','cutter','cutter'][i%4];fit.boat(x,y,z,long*(how==='cutter'?.84:1),w*2,how);if(c.small||how==='cutter')fit.davits(x,z,deckAt(a+(b-a)*(i+.5)/count),y,long*.84,s,w+.35);else{fit.chocks(x,y,z,long,w*2);for(const d of [.24,-.24]){const u=x+d*long,foot=top(a);box(u,y-.55,z,.3,.22,w*2.4);for(const q of [-1,1])spar([u,foot,z+q*w],[u,y-.5,z+q*w],.09,.09,6)}}continue}
      using({colour:i%2?[.24,.25,.25]:[.16,.17,.18]},()=>prism([[x+long*.36,z],[x+long*.15,z+w*.55],[x-long*.36,z+w*.45],[x-long*.36,z-w*.45],[x+long*.15,z-w*.55]],[[x+long*.48,z],[x+long*.2,z+w],[x-long*.44,z+w*.8],[x-long*.44,z-w*.8],[x+long*.2,z-w]],y,y+1.5,{lidKind:5}))
      if(!c.small&&i===0)using({colour:[.25,.2,.12]},()=>tube(x-1,z,.8,.7,y+1.5,y+2.6,{n:8}))
      if(detail>1)for(const dx of [.3,-.3])spar([x+dx*long,y-1.5,z+s*w*.9],[x+dx*long,y+2.6,z+s*w*.5],.1,.1,4)
      spar([x,y-3,z],[x,y,z],.25,.25,4)
    }
  }
  start('crane')
  // The crane for aircraft at the stern of Japanese ships
  if(detail&&c.aftCrane){const x=X(c.aftCrane),y=deckAt(c.aftCrane);tube(x,0,.9,.7,y,y+4.5);for(const z of [.6,-.6]){spar([x+1,y+1.2,z],[x+13,y+7.4,z*.4],.16,.1,4);spar([x,y+4.5,z*.5],[x+13,y+7.6,z*.3],.09,.07,4)}for(let k=0;k<6;k++)line([x+1+k*2,y+1.2+k*1.03,.6-k*.06],[x+2+k*2,y+4.7+k*.5,0]);line([x+13,y+7.4,0],[x+13,y+3,0])}
  for(const [f,side] of c.cranes||[]){
    const x=X(f)
    if(!detail)continue
    // German cranes were bent like a goose neck; British ships used a derrick at the mast.
    if(c.german){const z=side*B*.3,base=top(f);let was=[x,base,z];tube(x,z,.7,.7,base,base+5);for(let k=1;k<=6;k++){const w=k/6*Math.PI*.62,p=[x-9*Math.sin(w)*.75,base+5+8.5*Math.sin(w*.8),z+side*(1-Math.cos(w))*4.5];spar(k===1?[x,base+5,z]:was,p,.42-.03*k);was=p}line(was,[was[0],was[1]-4,was[2]])}
    else if(f>.9){tube(x,0,.7,.6,top(f),top(f)+3.2,{n:12});const g=[x-10,top(f)+7.4,side*3];spar([x,top(f)+3,0],g,.3,.16,6);line([x,top(f)+3.4,0],g);line(g,[g[0],g[1]-3.4,g[2]])} // for the aircraft at the stern
    else{spar([x,top(f)+3,0],[x-15,top(f)+13,0],.32,.18);line([x-15,top(f)+13,0],[X(c.masts[0][0]),c.masts[0][3]-3,0])}
  }
  start('tubes')
  // Torpedo tubes on both sides of the deck: place, off the centre line, angle, how many (four if not told)
  for(const [f,z,turn,many=4] of c.tubes4||[])for(const s of [1,-1]){const y=deckAt(f),a=turn*rad;using({colour:[.24,.25,.25]},()=>{tube(X(f),s*z,1.1,1.1,y,y+.6,{n:10});if(detail)for(const q of many===3?[-.7,0,.7]:[-1.05,-.35,.35,1.05])spar([X(f)-4.4,y+1,s*(z-4.4*Math.sin(a))+q],[X(f)+4.4,y+1,s*(z+4.4*Math.sin(a))+q],.29,.29,8)})}
  if(c.tubes)for(const f of c.tubes){const y=deckAt(f)+.5;using({colour:[.24,.25,.25]},()=>{tube(X(f),0,.9,.9,deckAt(f),y,{n:10});for(const z of [-.45,.45])spar([X(f)+3.1,y+.4,z],[X(f)-3.1,y+.4,z],.33,.33)})}
  start('paddle')
  // Paddle boxes at the sides
  if(c.paddles){const [f,l,high]=c.paddles,x=X(f);for(const s of [1,-1]){const z=s*(half(f,3)+1.6),arc=Array.from({length:13},(_,i)=>[x+l/2*Math.cos(i/12*Math.PI),1+(high-1)*Math.sin(i/12*Math.PI)])
    using({colour:paint.hull},()=>{for(const side of [1,-1])face(arc.map(([u,v])=>[u,v,z+side*1.6]),null,[0,0,side]);for(let i=0;i<12;i++)face([[...arc[i],z-1.6],[...arc[i+1],z-1.6],[...arc[i+1],z+1.6],[...arc[i],z+1.6]],null,[0,1,0])})}}
  start('flightdeck')
  // Flight deck of a carrier on her hangar: from, to, height, width. us draws dashes, otherwise the red disc of Japan.
  if(c.flight){
    const {from,to,high,wide,us,hangar=[from+.1,to-.06],trunks=[],lifts=[]}=c.flight,a=X(from),b=X(to),w=wide/2,shape=[[a,-w*.72],[a,w*.72],[a-14,w],[b+10,w],[b,w*.86],[b,-w*.86],[b+10,-w],[a-14,-w]]
    using({colour:paint.hull},()=>prism(shape,shape,high-1.1,high,{lid:false}))
    using({kind:2,colour:paint.flight||[.3,.25,.17]},()=>face(shape.map(([x,z])=>[x,high,z]),null,[0,1,0]))
    using({colour:dark},()=>face(shape.map(([x,z])=>[x,high-1.1,z]),null,[0,-1,0]))
    box((X(hangar[0])+X(hangar[1]))/2,Math.min(top(.3),top(.7))-.4,0,X(hangar[0])-X(hangar[1]),high-1.1-Math.min(top(.3),top(.7))+.4,Math.min(B*.92,wide*.94),2)
    for(const f of [from+.02,from+.055,to-.02,to-.045])for(const s of [1,-1])if(f>0&&f<1)spar([X(f),top(f)-.5,s*Math.min(half(f,8),w)*.8],[X(f),high-1,s*w*.7],.4)
    const mark=(points,colour)=>using({kind:5,colour},()=>face(points.map(([x,z])=>[x,high+.05,z]),null,[0,1,0]))
    for(const f of lifts)mark(rect(X(f),0,14,13),(paint.flight||[.3,.25,.17]).map(v=>v*.72))
    if(us)for(let x=a-12;x>b+12;x-=9)mark(rect(x,0,5,.5),[.5,.5,.48])
    else{for(const z of [-w*.8,w*.8])mark(rect((a+b)/2,z,(a-b)*.86,.35),[.55,.54,.5]);mark(ring(a-L*.09,0,w*.62,w*.62,28),[.55,.54,.5]);using({kind:5,colour:[.42,.035,.03]},()=>face(ring(a-L*.09,0,w*.56,w*.56,28).map(([x,z])=>[x,high+.09,z]),null,[0,1,0]))}
    start('gun')
    // Gun platforms beside the deck on brackets: place, off the centre line, height of the floor, radius
    for(const [f,z,y,r] of c.tubs||[]){
      const s=Math.sign(z),x=X(f),in2=s*Math.min(half(f,Math.min(y,top(f))),w)*.96,edge=[[x+r,z],...Array.from({length:detail>1?9:4},(_,i,n=detail>1?8:3)=>[x+r*Math.cos(i/n*Math.PI),z+s*r*Math.sin(i/n*Math.PI)]),[x-r,z]],floor=[[x+r*1.15,in2],...edge,[x-r*1.15,in2]]
      prism(floor,floor,y-.35,y);using({kind:0,colour:dark},()=>face(floor.map(([a,b])=>[a,y-.35,b]),null,[0,-1,0]))
      for(let i=0;i<edge.length-1;i++){const [a,b]=edge[i],[a2,b2]=edge[i+1];if(Math.hypot(a2-a,b2-b)>.01)face([[a,y,b],[a2,y,b2],[a2,y+1.05,b2],[a,y+1.05,b]],null,[(a+a2)/2-x,0,(b+b2)/2-z])}
      if(detail)for(const d of [.7,-.7])spar([x+d*r,y-.3,z+s*r*.6],[x+d*r,y-2.2-r*.5,in2],.16,.16,4)
    }
    start('hangar')
    // Doors along the sides of the hangar, some rolled up
    if(detail&&c.doors){
      const foot=Math.min(top(.3),top(.7))+.3,tall=high-2-foot,q=Math.min(B*.92,wide*.94)/2+.05,[from2,to2]=c.doors,many=Math.round((to2-from2)*L/12)
      for(const s of [1,-1])for(let i=0;i<many;i++){
        const x=X(from2+(i+.5)/many*(to2-from2)),open=(i*7+(s>0?2:0))%5<2
        using({colour:open?[.022,.025,.03]:paint.grey.map(v=>v*.72)},()=>box(x,foot,s*q,9,tall,.12))
        if(detail>1)using({colour:paint.grey},()=>{for(const d of [4.8,-4.8])box(x+d,foot-.3,s*(q+.1),.4,tall+.7,.35);if(!open)for(let k=1;k<6;k++)box(x,foot+tall*k/6,s*(q+.07),9,.07,.06)})
      }
    }
    // Funnels bent down over the side
    for(const [f,l,z] of trunks)startFunnel(X(f),high-7.5,z+Math.sign(z)*3+pen.over,l/2),using({colour:paint.funnel},()=>{let was=[X(f),high-3.4,z-Math.sign(z)*4];for(const [out,down] of [[1.5,-3.2],[5,-4.4],[7,-7.5]]){const p=[X(f),high+down,z-Math.sign(z)*4+Math.sign(z)*out];spar(was,p,l/2);was=p}})
    start('flightdeck')
    if(fit)fit.flightDeck()
    else if(detail)for(const s of [1,-1])for(let f=from+.1;f<to-.06;f+=detail>1?.03:.09)line([X(f),high-1.2,s*(w+.9)],[X(f+.028),high-1.2,s*(w+.9)],[.2,.21,.22])
    // Aircraft ranged aft for a strike, and one on its way to the bow.
    const wing=c.flight.wing
    if(mount&&wing?.length){
      const many=Math.min(14,Math.floor((a-b)*.42/6.4))
      for(let i=0;i<many;i++)mount(wing[Math.floor(i/many*wing.length)],b+15+(many-1-i)*6.4,high+.05,(i%2?1:-1)*wide*.235)
      mount(wing[0],mix(b,a,.74),high+.05,0)
      start('flightdeck')
    }
  }
  start('deck')
  // Men on the bridge and the quarterdeck
  if(detail>1&&!c.flight){
    let seed=23;const coats=[[.02,.025,.05],[.03,.04,.075],[.5,.5,.48]],random=()=>(seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<(c.small?14:26);i++){
      const f=i<8?bf:i<16?.3+random()*.3:.9+random()*.07,y=i<8?by+levels*2.68*Math.max(.8,small):deckAt(f),x=X(f)+(random()-.5)*(i<8?2.4:1),z=(random()-.5)*(i<8?4:half(f,6)*1.7)
      if(fit){if(i<8)fit.man(x,y,z,random()*2-1,coats[i%3]);continue}
      using({kind:5,colour:[.035,.045,.075]},()=>box(x,y,z,.3,1.45,.42));using({kind:5,colour:[.5,.36,.28]},()=>box(x,y+1.45,z,.2,.25,.2))
    }
  }

  return made()
  function made(){
  // Wind every triangle to match its normals.
  for(let i=0;i<index.length;i+=3){
    const p=k=>pos.slice(3*index[i+k],3*index[i+k]+3),f=cross(sub(p(1),p(0)),sub(p(2),p(0)));let same=0
    for(let k=0;k<3;k++)for(let j=0;j<3;j++)same+=f[j]*nor[3*index[i+k]+j]
    if(same<0)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
  }
  const bytes=list=>new Uint8Array(list.map(v=>Math.round(Math.max(0,Math.min(1,v))*255)))
  const mesh=new T.BufferGeometry(),lines=rope.length?new T.BufferGeometry():null
  for(const [name,array,size,norm] of [['position',new Float32Array(pos),3],['normal',new Float32Array(nor),3],['uv',new Float32Array(uv),2],['aColour',bytes(col),3,true],['aKind',new Uint8Array(kind),1],['aMount',new Float32Array(turn),4]])mesh.setAttribute(name,new T.BufferAttribute(array,size,!!norm))
  mesh.setIndex(index);mesh.userData.marks=marks.list;start()
  if(lines){lines.setAttribute('position',new T.BufferAttribute(new Float32Array(rope),3));lines.setAttribute('aColour',new T.BufferAttribute(bytes(ropeCol),3,true))}
  return {mesh,lines}
  }
}

// The barrels run back. uShot: seconds since the first gun fired, seconds until the lighter ones begin, where the first stands, seconds for each metre to the next.
const recoil=`
    int kick=int(aMount.w*.1);
    if(kick>0){
      float s=uShot.x-shotDelay(vec3(aMount.x,0.,0.),uShot)-(kick>=500?uShot.y:0.);
      p.x-=float(kick>=500?kick-500:kick)*.01*smoothstep(0.,.08,s)*(1.-smoothstep(.16,1.5,s));
    }`
const vertexShader=(lines,shot)=>`
${lines?'':'attribute vec4 aMount;attribute float aKind;'}
attribute vec3 aColour;
attribute vec4 iPlace,iTurn,iState; // place and half shown; attitude; bearing of the target, how far the guns are trained, damage, how much of her is still missing
uniform mat4 uView;
varying vec3 vWorld,vNormal2,vColour,vBody;
varying vec2 vUv2;
flat varying vec3 vWhat; // kind, damage, half shown
flat varying float vShow;
${common}
${shot?shotDelay:''}
vec3 spin(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
  vec3 p=position;
  #ifdef LINES
  vec3 n=vec3(0.,1.,0.);float kind=0.;vUv2=vec2(0.);
  #else
  vec3 n=normal;float kind=aKind;vUv2=uv;
  if(aMount.z<8.){${shot&&!lines?recoil:''}
    float want=mod(iState.x-aMount.z+9.42478,6.28319)-3.14159,reach=mod(aMount.w,10.); // the tens hold how far the barrel can run back
    float a=aMount.z+clamp(want,-reach,reach)*(1.-smoothstep(reach+.1,reach+.5,abs(want)))*iState.y;
    float c=cos(a),s=sin(a);
    p.xz-=aMount.xy;p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z)+aMount.xy;n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);
  }
  #endif
  vBody=p;vWhat=vec3(kind,iState.z,iPlace.w);vShow=iState.w;
  vNormal2=spin(n,iTurn);
  vWorld=spin(p,iTurn)+iPlace.xyz;
  vColour=aColour;
  gl_Position=uView*vec4(vWorld,1.);
}`
const cut='if(abs(vWhat.z)>.5&&vBody.x*vWhat.z<4.*sin(vBody.y*1.3)*sin(vBody.z*.7))discard;'
const fragmentShader=`
varying vec3 vWorld,vNormal2,vColour,vBody;
varying vec2 vUv2;
flat varying vec3 vWhat;
flat varying float vShow;
uniform float uLength,uTop;
uniform vec4 uDeckBreaks,uScuttles;
${common}${shade}
void main(){
  ${cut}
  if(vShow<-.004&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>1.+vShow)discard;
  int kind=int(vWhat.x+.5);float damage=vWhat.y;
  vec3 c=vColour,n=normalize(vNormal2),view=normalize(uEye-vWorld);
  if(!gl_FrontFacing)n=-n;
  vec2 q=vUv2,w=max(fwidth(q),vec2(.004));
  vec4 grain=texture2D(uNoise,vBody.xy*vec2(.03,.05)+vBody.z*.04);
  float gloss=.3;
  if(kind==1){
    // Plates, scuttles, rust, and the boot-topping at the waterline
    float seam=max((1.-smoothstep(.02,.05+w.y,abs(fract(q.y/2.1)-.5)*2.1))*(1.-smoothstep(.25,.7,w.y)),(1.-smoothstep(.02,.05+w.x,abs(fract(q.x/7.3+floor(q.y/2.1)*.5)-.5)*7.3))*(1.-smoothstep(.25,.7,w.x)));
    c*=1.-.16*seam;
    // Hull UVs are metres before sheer. Use the local deck, leave breaks and
    // gun batteries clear, and omit the lower row on low-freeboard sections.
    float radius=uScuttles.x,pitch=uScuttles.y,px=max(w.x,w.y);
    if(radius>0. && px<radius*2.){
      float x=(floor(q.x/pitch)+.5)*pitch;
      float deck=x<uDeckBreaks.x?uTop:(x<uDeckBreaks.z?uDeckBreaks.y:uDeckBreaks.w);
      float upper=deck*.65,lower=deck*.35;
      float y=upper-lower>1.6 && q.y<deck*.5?lower:upper;
      float gap=min(abs(x-uDeckBreaks.x),abs(x-uDeckBreaks.z));
      if(x>uLength*.09 && x<uLength*.93 && gap>.5 && (x<uScuttles.z || x>uScuttles.w) && y>1.15 && deck-y>.45){
        vec2 p=vec2(q.x-x,q.y-y);
        float d=length(p),aa=px*.55,fade=1.-smoothstep(radius*.5,radius*2.,px);
        float rim=1.-smoothstep(radius+.022-aa,radius+.022+aa,d);
        float pane=1.-smoothstep(radius-aa,radius+aa,d);
        c=mix(c,c*(1.1+.45*p.y/radius),rim*fade);
        c=mix(c,vec3(.012,.02,.028)+.025*max(0.,p.y/radius),pane*fade);
        gloss=mix(gloss,.6,pane*fade);
      }
    }
    c=mix(c,vec3(.2,.1,.05),smoothstep(.66,.95,texture2D(uNoise,q*vec2(.09,.006)).w)*.3*smoothstep(uTop,0.,q.y));
    c=mix(c,vec3(.02,.021,.022),1.-smoothstep(.75,.85+w.y,q.y));
    c=mix(c,vec3(.17,.035,.025),1.-smoothstep(-.9,-.75,q.y));
    c*=.86+.28*grain.z;
    c*=mix(.72,1.,smoothstep(.6,2.2,q.y));
  }else if(kind==2){
    vec2 r=vBody.xz,f=max(fwidth(r),vec2(.004));
    float plank=1.-smoothstep(.012,.03+f.y,abs(fract(r.y/.24)-.5)*.24);
    c*=(.72+.5*texture2D(uNoise,r*vec2(.03,.5)).z)*(1.-.4*plank*(1.-smoothstep(.05,.16,f.y)));
    gloss=.12;
  }else if(kind==3){
    float pane=clamp((.42-abs(fract(q.x/1.15)-.5)*1.15)/w.x+.5,0.,1.)*clamp((q.y-1.25)/w.y+.5,0.,1.)*clamp((2.05-q.y)/w.y+.5,0.,1.);
    vec3 r=reflect(-view,n);
    c=mix(c*(.9+.2*grain.z),vec3(.015)+.18*skyColour(vec3(r.x,abs(r.y),r.z)),pane*step(abs(n.y),.5));
  }else if(kind==7){
    // Recessed glass in the deckhouses, not the riveted armour of kind 6.
    vec3 r=reflect(-view,n);
    c+=.12*skyColour(vec3(r.x,abs(r.y),r.z));
    gloss=.65;
  }else if(kind==0)c*=.88+.24*grain.z;
  else if(kind==6){
    // Rolled iron: one plate is one step of the pattern, with bolts along its edges. Shot leaves dents and bright scars.
    vec2 g=abs(fract(q)-.5),b=vec2(abs(fract(q.x)-.5),abs(fract(q.y*6.)-.5));
    float seam=max(smoothstep(.5-.03-w.x,.5-.01,g.x)*(1.-smoothstep(.2,.6,w.x)),smoothstep(.5-.03-w.y,.5-.01,g.y)*(1.-smoothstep(.2,.6,w.y)));
    float bolt=(1.-smoothstep(.04,.07+w.x,abs(b.x-.36)))*(1.-smoothstep(.1,.16+w.y*6.,b.y))*(1.-smoothstep(.08,.25,max(w.x,w.y*4.)));
    vec4 hit=texture2D(uNoise,vBody.xy*.031+vBody.z*.037);
    c*=(.8+.35*grain.z)*(1.-.5*seam)*(1.+.5*bolt);
    c=mix(c,vec3(.17,.075,.03),smoothstep(.6,.95,texture2D(uNoise,vBody.xz*.05+vBody.y*.21).w)*.35);
    c=mix(c,vec3(.3,.29,.28)*(.6+.6*hit.x),smoothstep(.965-.1*damage,.99-.1*damage,hit.w)*step(.02,damage)*.7);
    gloss=.55;
  }
  // Shell holes and scorched paint
  if(kind<4){
    vec4 hit=texture2D(uNoise,vBody.xy*.028+vBody.z*.031+uLength*.017);
    c=mix(c,vec3(.03,.027,.025),smoothstep(.86-.3*damage,.98-.22*damage,hit.z)*.85*step(.02,damage));
    c=mix(c,vec3(.004),smoothstep(.96-.13*damage,.985-.13*damage,hit.w)*step(.02,damage));
  }
  if(!gl_FrontFacing&&abs(vWhat.z)>.5)c=vec3(.03,.026,.024);
  float lit=sunlit(vWorld+n*.18),d=max(dot(n,uSun),0.);
  vec3 ambient=mix(uHorizon*vec3(.22,.26,.27),uZenith*.45+uHorizon*.47,n.y*.5+.5);
  vec3 colour=c*(uSunColour*d*lit+ambient+flashAt(vWorld)*vec3(1.2,.7,.3));
  colour+=uSunColour*pow(max(dot(n,normalize(uSun+view)),0.),38.)*gloss*lit*.1;
  #ifdef LINES
  colour=c*(uSunColour*.4+uHorizon*.5);
  #endif
  float thick=1.;
  #ifdef LINES
  thick=clamp(260.*gl_FragCoord.w,.12,1.); // a line is never thinner than a point of the screen, so far away it covers only part of it
  #endif
  gl_FragColor=vec4(inHaze(colour,vWorld),thick);
  ${finish}
}`

const slots=['iPlace','iTurn','iState']
/** The model that turns on its stand (level 3) or the medium one of a small craft (2.5), as geometry. Nothing if there is none. */
export const fineSteel=(name,detail,fittings)=>detail>2.5||craft.fine?.[name]?build(steel[name],detail,fittings,name):{}
/** Has the finer models built by a worker, one after the other. done(name and level, mesh, lines) */
function fineBuilder(done){
  const revive=g=>{
    if(!g)return null
    const made=new T.BufferGeometry()
    for(const [name,array,size,norm] of g.parts)made.setAttribute(name,new T.BufferAttribute(array,size,norm))
    if(g.index)made.setIndex(new T.BufferAttribute(g.index,1))
    return made
  }
  let worker=null
  try{worker=new Worker(new URL('./fineShipWorker.js',import.meta.url),{type:'module'});worker.onmessage=({data:[key,mesh,lines]})=>done(key,revive(mesh),revive(lines));worker.onerror=()=>{worker=null}}catch{}
  return {ask:(...what)=>worker?.postMessage(what),end:()=>worker?.terminate()}
}
// Generic sides only. Use the range of radii and pitches in smallCraftPlans;
// the detailed hulls with measured scuttles retain their own geometry.
function hullDetails(c){
  const [,[a,h]=[2,0],[b,k]=[2,0]]=c?.deck||[],L=c?.L||1
  let fore=L,aft=0
  for(const [from,to,,height] of c?.battery||[])if(height<=c.deck[0][1]+.5){
    fore=Math.min(fore,Math.min(from,to)*L-1)
    aft=Math.max(aft,Math.max(from,to)*L+1)
  }
  const radius=!c||c.old||c.draw?0:c.small?.13:.15
  return {uDeckBreaks:{value:new T.Vector4(a*L,h,b*L,k)},uScuttles:{value:new T.Vector4(radius,c?.small?2.7:3.4,fore,aft)}}
}
/** All steel ships of a scene: two draws for each class and level of detail. */
export function steelYard(scene,light,most,view,shadowView,shot,fittings){
  const kits=new Map(),fine=new Map()
  let builder
  function kit(name,detail){
    if(detail===2.5&&!craft.fine?.[name]&&!fine.get(name+detail))detail=2 // only small craft have a medium version
    const key=name+detail
    if(kits.has(key))return kits.get(key)
    const c=steel[name],air=isPlane(name),{mesh,lines}=air?buildPlane(name,detail):fine.get(key)||build(c,detail,fittings,name)
    const uniforms={...light.uniforms,uLength:{value:air?planeLength(name):c.L},uTop:{value:air||c.old?40:c.deck[0][1]},...hullDetails(air?null:c)}
    const store=Object.fromEntries(slots.map(s=>[s,new T.InstancedBufferAttribute(new Float32Array(most*8),4).setUsage(T.DynamicDrawUsage)]))
    const part=(geometry,Kind,line)=>{
      const g=new T.InstancedBufferGeometry()
      for(const [k,a] of Object.entries(geometry.attributes))g.setAttribute(k,a)
      g.setIndex(geometry.index);g.userData=geometry.userData
      for(const s of slots)g.setAttribute(s,store[s])
      g.instanceCount=0
      const o=new Kind(g,new T.ShaderMaterial({defines:line?{LINES:1}:{},uniforms:{...uniforms,...shot&&{uShot:shot},uView:view},vertexShader:vertexShader(line,shot),fragmentShader,side:T.DoubleSide,alphaToCoverage:line}))
      o.frustumCulled=false
      scene.add(o)
      return o
    }
    const made={store,hull:part(mesh,T.Mesh,false),rope:lines&&(detail||air)&&part(lines,T.LineSegments,true),count:0}
    if(detail){
      const {uShadow,uShadowFrom,...rest}=uniforms
      made.cast=new T.Mesh(made.hull.geometry,new T.ShaderMaterial({uniforms:{...rest,uView:shadowView},vertexShader:vertexShader(false),side:T.DoubleSide,
        fragmentShader:`varying vec3 vBody;flat varying vec3 vWhat;void main(){${cut}gl_FragColor=vec4(1.);}`}))
      made.cast.frustumCulled=false
    }
    kits.set(key,made)
    return made
  }
  return {
    /** Is the finer model of a class there, level 3 or 2.5? The first question has it built, and only the last few are kept. */
    refined(name,detail){
      if(!steel[name])return false
      const key=name+detail
      if(!fine.has(key)){
        fine.set(key,null)
        builder??=fineBuilder((key,mesh,lines)=>{if(fine.has(key))fine.set(key,mesh&&{mesh,lines})})
        builder.ask(key,name,detail)
        const made=[...fine].filter(([,made])=>made)
        if(made.length>6){
          const old=made[0][0],k=kits.get(old)
          fine.delete(old);kits.delete(old)
          if(k)for(const o of [k.hull,k.rope,k.cast])if(o){scene.remove(o);o.geometry.dispose();o.material.dispose()}
        }
      }
      const made=fine.get(key)
      if(made){fine.delete(key);fine.set(key,made)}
      return !!made
    },
    begin(){for(const k of kits.values())k.count=0},
    /** half: 0 the whole ship, 1 only her fore part, -1 only her after part. aim: bearing of the target from the bow in radians, trained 0 to 1. show: below 1 only so many of her points are drawn, while one model takes the place of another. */
    add(name,detail,{x,y,z,q,half=0,aim=0,trained=0,damage=0,show=1}){
      const k=kit(name,detail),i=k.count++
      k.store.iPlace.setXYZW(i,x,y,z,half);k.store.iTurn.setXYZW(i,q.x,q.y,q.z,q.w);k.store.iState.setXYZW(i,aim,trained,damage,show-1)
    },
    end(){
      for(const k of kits.values()){
        for(const o of [k.hull,k.rope])if(o){o.geometry.instanceCount=k.count;o.visible=k.count>0}
        if(k.count)for(const s of slots){k.store[s].clearUpdateRanges();k.store[s].addUpdateRange(0,k.count*4);k.store[s].needsUpdate=true}
      }
    },
    casters:()=>[...kits.values()].filter(k=>k.cast&&k.count).map(k=>k.cast),
    dispose(){builder?.end();for(const k of kits.values())for(const o of [k.hull,k.rope,k.cast])if(o){o.geometry.dispose();o.material.dispose()}}
  }
}

// Only registered mountings, in the same frame and units as the steel hull.
export function mountStudy(kind){
  const c=steel[kind]
  if(!c||!c.guns||!c.deck||isPlane(kind))return {}
  const {top,sheer,half}=hull(c)
  return {mounts:mounts(c).filter(m=>gunTypes[m.type]).map(m=>{
    const f=.5-m.x/c.L,dims=gunTypes[m.type],y=m.y+sheer(f),mount={...m,y,carrier:!!c.flight,...shipMount(m.type,dims)}
    // Smaller AA nests and casemates can stand on separate sponsons.
    if(dims[0]>=5&&!c.flight){
      const base=top(f),deck=base+sheer(f)
      mount.drum={foot:drumFoot(y,base,deck),radius:drumRadius(dims[1]),deck,half:half(f,base)}
    }
    return mount
  })}
}

/** Every gun that src/firing.js can fire: the middle of its mounting, where its mouths lie when it points ahead, its bearing, how far it turns, and whether it is one of the lighter guns. */
export function steelGuns(name){
  const c=steel[name]
  if(isPlane(name)||!c)return []
  if(c.decks)return c.decks
  // Torpedo tubes stand among the guns of the small boats.
  const all=mounts(c).filter(m=>m.type!=='pt'),lift=c.mounts?()=>0:hull(c).sheer,heaviest=Math.max(...all.map(m=>gunTypes[m.type][5]))
  return all.flatMap(m=>{
    const [l,w,h,barrels,out,r,arc]=gunTypes[m.type],light=!!m.battery||r<heaviest*.6
    return r<.05&&light?[]:[{x:m.x,z:m.z,dir:m.dir*rad,reach:arc*rad,cal:r*.8,light,mouths:axes(m.type,barrels,w).map(z=>[l*.42+out,m.y+lift(.5-m.x/c.L)+h*.52+out*.07,z])}]
  })
}
/** Points on a steel ship in metres, for flags, guns, smoke and labels. ensign is the middle of the flag at the hoist, flag its height. */
export function steelPoints(name){
  const c=steel[name],barrels=list=>list.map(m=>({x:m.x,y:m.y+gunTypes[m.type][2]*.55,z:m.z,dir:m.dir*rad,reach:gunTypes[m.type][6]*rad,out:gunTypes[m.type][0]*.42+gunTypes[m.type][4],size:gunTypes[m.type][5]*2}))
  const flag=Math.min(4.6,Math.max(.9,c.L*.026))
  if(c.points)return {flag,...c.points,length:c.L,beam:c.B,guns:barrels(c.mounts)}
  const {top}=hull(c),X=f=>(.5-f)*c.L,main=mounts(c).filter(m=>!m.battery||c.guns.length===0),fore=c.masts[0]||[.62,(c.flight?.high||0)+9],aft=c.masts.at(-1)||fore,side=c.masts.length?c.island||0:c.B*.6
  const heavy=main.filter(m=>c.guns.length?gunTypes[m.type][0]>5.5:true)
  // Small ships fly the ensign on the staff at the stern, German ships at the gaff of the after mast, others at that mast.
  const pole=3.4-flag/2,[mast,peak]=aft
  const ensign=c.small?[X(.992+.014*pole/3.5),top(.99)+pole,0]:!c.masts.length?[X(mast)-3,mix(peak,top(mast),.35),side]:c.german?[X(mast)-6.4,peak*.98-flag/2-.1,side]:[X(mast)-.25-(peak-top(mast))*.007,mix(peak,top(mast),.35),side]
  return {length:c.L,beam:c.B,flag,height:fore[1]*.72,deck:c.flight?.high||top(.5),small:!!c.small,german:!!c.german,
    masts:[fore,aft,aft].map(([f,h])=>[X(f),h]),ensign,staff:[X(1.004),top(.99)+(c.small?3:6)],jack:[[X(fore[0]),fore[1]*.8,side],[X(aft[0]),aft[1]*.8,side]],
    funnels:c.funnels.map(([f,l,w,h,over=0])=>[X(f),h,Math.max(l,w),side+over]),...c.flight&&{flight:[X(c.flight.from),X(c.flight.to),c.flight.high,c.flight.wide]},
    guns:barrels(heavy.length?heavy:main)}
}
/** Length and beam in metres of a class, null for ships of wood. */
export const steelSize=name=>steel[name]?[steel[name].L,steel[name].B]:null
