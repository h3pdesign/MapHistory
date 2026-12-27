import {caps} from './caps.js'
import {face,facesOf,mason} from './facade.js'
import {fronts} from './fronts.js'
import {ASHLAR,BRICK,CLOTH,DARK,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/kamianets.js'
import {edge,gap} from './wards.js'

// Places are [metres to the east, metres to the north] of 48.6735 N, 26.562 E. Level 0 is the road at the bridge gate, 176 m above the sea.
// The outlines come from OpenStreetMap. Heights, windows and roofs were measured in ten photographs from all sides, whose cameras were
// solved together with the plan.
const R=([u,v])=>[u,-v],town=townOf(around)
const STONE='#c3b9a4',WARM='#cfc2a6',GREY='#b0a895',DUSK='#a59d8b',COPE='#b9b19f',BAND='#bf8468',LIP='#ddd5c3',WHITE='#ece7da',SHINGLE='#716a61',DARKER='#6c655b',OAK='#6d543d',HOLE='#4c463c',ROAD='#8f8a83'
/** The rock with the castle, its edge above the canyon, and the ground on it: [east, north, height]. */
const SPUR=[[-230,-42],[-190,-34],[-158,-44],[-120,-36],[-66,-15],[-35,-14],[-12,-25],[10,-43],[16,-55],[28,-68],[44,-82],[58,-92.5],[86,-89.5],[99,-93.5],[109,-100],[121.5,-100],[134,-90],[141,-76],[160,-54],[180,-40.5],[200,-31],[212,-22],[216,-6],[198,-1.4],[174,1.2],[149,10],[124,20.6],[70,57.6],[58,65],[46,66],[28,76],[12,100],[-6,130],[-30,164],[-80,210],[-140,264]].map(R)
const TOP=[[-20,14,-6.8],[-10,10,-6],[-14,38,-4],[-2,38,-3.6],[3,6,-5],[11,-8,-4.8],[12,-20,-4.6],[28,-27,-1.6],[45,-44,-1.8],[36,-46,-5],[36,-60,-9],[44,-72,-11.5],[52,-86,-12.6],[70,-90,-12],[95,-91,-8.6],[121,-99,-6.6],[134,-86,-3.6],[145,-68,-1],[-30,0,-6],[-20,-10,-8],[0,-22,-7.4],[20,-36,-6],[26,-54,-9],[25,38,-3.4],[43,43,-2.6],[20,46,-3],[30,60,-2.6],[55,50,-2.4],[70,38,-2.2],[90,20,-2.2],[101,13,-2],[138,-4,-1.1],[60,58,-2],[100,32,-1.4],[130,13,-.6],[150,2,-.3],[165,-5,-.3],[175,-7,-.1],[197,-14,0],[160,-32,2.7],[153,-37,3.8],[153,-46,3.6],[172,-34,2],[185,-24,.8],[196,-20,.2],[168,-19,.2],[160,-29,2.2],[212,-14,0],[163,-46,1.5],[185,-36,-.6],[202,-28,-2],
  [-35,47,4],[-32,28,-1],[-45,24,2],[-62,33,11],[-55,4,2],[-45,-8,-3],[-60,60,18],[-40,72,14],[-24,84,10],[-14,66,3],[2,72,0],[8,58,-2.4],[4,47,-3],[-20,47,-2],[28,68,-2.4],[-6,104,2],[-20,128,4],[-34,108,12],[-46,134,13],[-34,152,6],[-84,0,15],[-62,92,21],[-60,120,20],[-92,60,23],[-110,110,24],[-120,40,20],[-140,0,16],[-150,80,23],[-120,170,22],[-80,176,17]]
const COURT=[[.4,14.5],[7.3,4.9],[17.1,-8.8],[24,-17],[30.9,-23.1],[45.3,-32.3],[58.3,-41.8],[72.2,-49.1],[88.6,-52.4],[106.6,-60.5],[122.2,-65.2],[142.5,-65.8],[146.4,-47.1],[151,-24.8],[148.2,-15.4],[137.2,-9.7],[131.9,-20.8],[125.7,-18.1],[93.8,0],[86.3,4.6],[45.5,29],[34.3,27.5],[17.2,18.6]].map(R)
const FLOOR=[[147,-36,4],[140,-36,4.6],[142,-26,4.6],[142,-55,4.4],[128,-32,6.2],[118,-34,7],[118,-50,7.6],[95,-44,8.2],[100,-26,8],[80,-30,8.6],[60,-10,8.8],[40,-10,9.2],[20,5,9.6],[60,-30,9],[36,14,9.2]]
const LEDGE=[[137.2,-9.7],[100.1,7.8],[94.2,12.1],[87.8,13.8],[67.2,33.3],[54.6,45.3],[43.7,39.7],[42.4,34],[45.5,29],[63.7,17.5],[86.3,4.6],[93.8,0],[125.7,-18.1],[131.9,-20.8]].map(R),STEP=[[134,-10,6.2],[100,5,5.9],[80,18,5.4],[55,40,4],[60,24,5.3],[48,34,4.6],[118,-8,6.3]]
const GARDEN=[[58.3,-41.8],[42.1,-61.6],[57.1,-86.8],[60.6,-88.6],[87.6,-85],[121.1,-96.7],[141.3,-68.8],[122.2,-65.2],[106.6,-60.5],[88.6,-52.4],[72.2,-49.1]].map(R),LAWN=[[58,-46,3],[47,-62,0],[59,-84,-2.4],[88,-82,-1.8],[120,-92,-2.6],[136,-72,1],[90,-60,2.6],[110,-66,1.8],[75,-55,3]]
/** The Smotrych comes from the north, runs around the old town and meets its tributary south of the castle: [east, north, surface]. */
const NORTH=[[222,1137,-24],[79,998,-24.5],[35,926,-25],[17,861,-25],[14,695,-25.5],[-1,547,-26],[41,238,-27],[67,155,-27],[106,99,-27.5],[156,57,-28],[221,29,-28],[279,24,-28.5],[339,34,-29],[415,64,-29],[453,89,-29],[508,149,-29],[550,232,-29],[578,373,-29],[591,545,-29.5],[656,784,-30],[770,870,-30]]
const SOUTH=[[1127,426,-31],[1135,122,-31.5],[1160,-16,-32],[1141,-173,-32],[1062,-432,-32.5],[1003,-535,-33],[948,-589,-33],[836,-606,-33],[767,-576,-33.5],[692,-507,-33.5],[616,-403,-34],[519,-206,-35],[468,-120,-35.5],[434,-81,-35.5],[373,-72,-35.5],[275,-93,-36],[228,-113,-36],[199,-147,-36.5],[194,-206,-36.5],[165,-256,-36.5],[164,-308,-37],[145,-364,-37],[183,-455,-37.5],[213,-580,-37.5],[242,-660,-38],[269,-852,-38],[324,-952,-38.5],[363,-1108,-39]]
const BROOK=[[-349,-96,-12],[-343,-69,-13],[-294,-49,-14],[-244,-45,-16],[-195,-62,-18],[-157,-88,-19],[-118,-104,-20],[-69,-109,-21],[-54,-101,-22],[-46,-75,-24],[-38,-72,-24.4],[-8,-79,-26],[39,-118,-29],[131,-139,-33.6],[160,-172,-36],[194,-206,-36.6]]
const RIVERS=[[NORTH,8],[SOUTH,9],[BROOK,2.6]].map(([p,w])=>[p.map(([u,v,y])=>[u,-v,y]),w])
/** The foot of the rock, where photographs show it. */
const LOW=[[-40,-40,-20],[0,-60,-22],[30,-90,-25],[58,-104,-26.5],[90,-102,-27],[121,-112,-28],[146,-90,-28],[170,-62,-29],[200,-44,-29],[222,-28,-28],[240,-60,-31],[180,-120,-33],[100,-125,-30],[226,-4,-22],[215,10,-24],[180,18,-22],[150,30,-20],[124,42,-18],[100,58,-18],[84,76,-18],[60,78,-14],[44,90,-16],[30,110,-18],[20,140,-20],[120,72,-24],[-4,170,-16]]
const soft=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const lay=(list,u,v)=>{let s=0,w=0;for(const [a,b,h] of list){const d=((u-a)**2+(v-b)**2+4)**-1.6;s+=d;w+=d*h}return w/s}
/** 0 outside of a ring, 1 inside; between them from a to b metres behind its line. */
const share=(ring,x,z,a,b)=>soft(a,b,edge(ring,x,z)*(within(ring,x,z)?1:-1))
/** Distance to the nearest river, less half its width, and its surface there. */
function river(x,z){
  let best=1e9,y=0
  for(const [line,w] of RIVERS)for(let i=0;i<line.length-1;i++){
    const a=line[i],b=line[i+1];if(Math.min(a[0],b[0])-60>x||Math.max(a[0],b[0])+60<x||Math.min(a[1],b[1])-60>z||Math.max(a[1],b[1])+60<z)continue
    const d=gap(x,z,a,b)-w;if(d<best){best=d;const l=(b[0]-a[0])**2+(b[1]-a[1])**2;y=a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l))}
  }
  return [best,y]
}
function land(x,z,natural){
  const u=x,v=-z,[wet,level]=river(x,z);let y=natural
  if(wet<46)y=Math.max(level+1.2,natural)
  const own=1-soft(150,235,Math.hypot(u-60,v+5))
  if(own){
    const rock=share(SPUR,x,z,-6.5-30*soft(-52,-14,-u)*soft(-20,20,z),1);let h=rock<1?lay(LOW,u,v):0
    if(rock){
      let t=lay(TOP,u,v);const c=share(COURT,x,z,.3,2.6),l=share(LEDGE,x,z,.2,1.8),g=share(GARDEN,x,z,.3,2.4)
      if(c)t+=(lay(FLOOR,u,v)-t)*c;if(l)t+=(lay(STEP,u,v)-t)*l;if(g)t+=(lay(LAWN,u,v)-t)*g
      h+=(t-h)*rock
    }
    y=h*own+y*(1-own)
  }
  if(wet<30)y=Math.min(y,wet<0?level-1.4:Math.max(level-1.4+Math.min(wet,3)*.9,y))
  if(wet>=0&&wet<14&&y>level+1.3)y=level+1.3+(y-level-1.3)*soft(2,14,wet)
  return y
}
const story=(name,text)=>({item:{name,text}})

function build(k,ground){
  const m=mason(k,{stone:STONE,trim:LIP,roof:SHINGLE,metal:'#4b4a48'}),{block,loose,cupola}=m,{cap,gallery}=caps(k,m),{P,on,ccw,plate}=fronts(k,m,cap,{rim:LIP,roof:SHINGLE}),p=props(k,ground),{roll}=k
  const ring=r=>ccw(r.map(R)),F=(a,b)=>face(R(a),R(b)),V=(u,v,y)=>[u,y,-v],ROUGH={ink:STONE,kind:RUBBLE},LIME={ink:WHITE,kind:PLASTER}
  const body=(r,y0,y1,openings=[],{ink=STONE,kind=RUBBLE,...o}={})=>k.using({ink,kind},()=>k.solid(ring(r),y0,y1,{openings,under:false,...o}))
  /** A regular ring around a place, and the place on it at a bearing in degrees. */
  const round=(u,v,r,n=24,turn=0)=>Array.from({length:n},(_,i)=>{const a=((i+.5)*360/n+turn)/57.2958;return [u+Math.sin(a)*r,v+Math.cos(a)*r]}),spot=(u,v,r,b)=>R([u+Math.sin(b/57.2958)*r,v+Math.cos(b/57.2958)*r])
  const low=(r,by=2.5)=>Math.min(...r.map(q=>ground(...R(q))))-by
  /** Openings on a round wall: [bearing, foot, width, height, kind]. */
  const eyes=(u,v,r,list)=>list.map(([b,y,w,h,kind='rect'])=>[spot(u,v,r,b),y,kind,w,h,.55,'dark'])
  /** Openings on a face: [from its left end, foot, width, height, kind]. */
  const holes=(f,list)=>list.map(([u,y,w,h,kind='rect'])=>[f.at(u),y,kind,w,h,.6,'dark'])
  /** A rough wall: [east, north, top] along its outer face, the outside on the right hand, corners mitred; rag: how far its top is broken. */
  function wall(path,{t=1.7,deep=2.5,ink=STONE,cope=COPE,rag=0,foot,every=7,loops,loose:apart=false}={}){
    const q=path.map(([u,v])=>R([u,v])),f=q.slice(1).map((b,i)=>face(q[i],b)),mitre=i=>{const a=f[Math.max(0,i-1)].n,b=f[Math.min(f.length-1,i)].n,d=t/Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);return [q[i][0]-(a[0]+b[0])*d,q[i][1]-(a[1]+b[1])*d]},back=q.map((_,i)=>mitre(i)),mix=(a,b,s)=>a.map((c,j)=>c+(b[j]-c)*s)
    f.forEach((g,i)=>{
      const n=Math.max(1,Math.round(g.long/(rag?1.4:every))),jag=Array.from({length:n+1},()=>rag?(roll()-.5)*rag:0),cut=j=>{const s=j/n,o=mix(q[i],q[i+1],s),e=mix(back[i],back[i+1],s),y=path[i][2]+(path[i+1][2]-path[i][2])*s+(j&&j<n?jag[j]:0),b=foot??Math.min(ground(...o),ground(...e),ground(...g.at(s*g.long,1.2)))-deep;return [[o[0],b,o[1]],[o[0],y,o[1]],[e[0],y,e[1]],[e[0],b,e[1]]]}
      k.using({ink,kind:RUBBLE,loose:apart},()=>{for(let j=0;j<n;j++){const a=cut(j),b=cut(j+1);k.quad(a[0],b[0],b[1],a[1]);k.quad(a[1],b[1],b[2],a[2]);k.quad(b[3],a[3],a[2],b[2]);if(!j&&!i)k.quad(a[3],a[0],a[1],a[2]);if(j===n-1&&i===f.length-1)k.quad(b[0],b[3],b[2],b[1])}})
      const top=s=>path[i][2]+(path[i+1][2]-path[i][2])*s/g.long
      if(cope&&!rag)loose(cope,RUBBLE,()=>{for(let j=0;j<n;j++){const a=g.long*j/n,b=g.long*(j+1)/n,c=(s,o,h)=>P(g,s,top(s)+h,o);k.quad(c(a,.14,-.05),c(b,.14,-.05),c(b,.14,.16),c(a,.14,.16));k.quad(c(a,.14,.16),c(b,.14,.16),c(b,-t*.5,.42),c(a,-t*.5,.42));k.quad(c(a,-t*.5,.42),c(b,-t*.5,.42),c(b,-t-.12,.1),c(a,-t-.12,.1));k.quad(c(b,-t-.12,-.05),c(a,-t-.12,-.05),c(a,-t-.12,.1),c(b,-t-.12,.1))}})
      if(loops)loose(HOLE,DARK,()=>{const c=Math.max(1,Math.round(g.long/loops[0]));for(let j=0;j<c;j++){const u=(j+.5)*g.long/c,y=top(u)-loops[1];plate(g,u-loops[2]/2,u+loops[2]/2,y,y+loops[3],.03)}})
    })
  }
  /** A pyramid over a ring. */
  const tent=(r,y,[u,v,top],{over=.6,ink=SHINGLE}={})=>{const q=ring(r);cap(q.map((a,i)=>[on(a,y),on(q[(i+1)%q.length],y),[u,-v,top]]),y-.12,{ink,over,skirt:{ink:DARKER,kind:WOOD}})}
  /** A weather vane with the sun of Podolia. */
  const vane=(u,v,y,turn,h=3.6)=>loose('#4b4a48',PLAIN,()=>{const [x,z]=R([u,v]),a=turn/57.3,d=[Math.sin(a),-Math.cos(a)],q=(s,e)=>[x+d[0]*s,y+e,z+d[1]*s];k.cone(x,z,.16,.05,y-.6,y+.5,7);k.cone(x,z,.05,.035,y+.5,y+h,6);k.cone(x,z,.05,.16,y+.62,y+.76,8);k.cone(x,z,.16,.05,y+.76,y+.92,8);const flag=[[.08,h*.56],[1.1,h*.56],[1.7,h*.62],[2.1,h*.6],[1.6,h*.76],[1.1,h*.8],[.08,h*.8]].map(c=>q(...c));k.polygon(flag);k.polygon([...flag].reverse());k.beam(q(0,h*.62),q(-1.3,h*.52),.05);k.beam(q(-1.25,h*.5),q(-1.45,h*.52),.16);for(let i=0;i<4;i++){const b=i*.785;k.beam(q(Math.cos(b)*.3,h+Math.sin(b)*.3),q(-Math.cos(b)*.3,h-Math.sin(b)*.3),.06)}})
  /**
   * A tower with a crown of brick on small arches and a steep roof of shingles. radii: shaft, crown, eaves; heights: foot of the crown,
   * eaves, tip; rings: mouldings around the shaft; list: windows of the shaft; first: bearing of a window of the crown.
   */
  function pointed(u,v,[r,c,e],[y1,y2,top],{rings=[],list=[],n=12,first=0,foot,turn=60,flare}={}){
    const [x,z]=R([u,v]),shaft=round(u,v,r),head=round(u,v,c,n*2,first+180/n-90/n),y0=foot??low(round(u,v,r+1))
    body(shaft,y0,y1+.2,eyes(u,v,r,list),{ink:WARM})
    if(flare)k.using({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,flare[0],flare[1],y0,flare[2],24,{under:false}))
    loose(LIP,PLAIN,()=>{for(const y of rings)k.band(ring(shaft),0,k.lengthOf(ring(shaft)),-.05,.13,y-.12,y+.12)
      k.corbels(ring(shaft),y1+.02,{out:c-r,high:.75,wide:.2,every:.62})})
    const band=y2-y1
    body(head,y1,y2,Array.from({length:n},(_,i)=>[spot(u,v,c,first+i*360/n),y1+band*.3,'round',.72,band*.5,.45,'dark']),{ink:BAND,kind:BRICK,under:true})
    loose(LIP,PLAIN,()=>{const q=ring(head);k.band(q,0,k.lengthOf(q),-.05,.12,y1-.02,y1+.16);k.band(q,0,k.lengthOf(q),-.05,.2,y2-.34,y2-.02)})
    const h=top-y2,line=[[1,-.02],[.74,.09],[.575,.26],[.4,.49],[.2,.75],[.015,1]].map(([a,b])=>[a*e,y2+b*h])
    k.using({ink:DARKER,kind:SLATE},()=>k.solid(ring(round(u,v,e*.56,12)),y2-.3,y2+h*.24,{under:false}));k.using({ink:DARKER,kind:SLATE},()=>k.cone(x,z,e*.54,.02,y2+h*.2,top-.3,12))
    cupola(x,z,line,{n:16,turn:0,ink:SHINGLE});loose(DARKER,WOOD,()=>k.lid(ring(round(u,v,e-.05,16)),y2-.06,[],true));vane(u,v,top,turn)
  }

  /* ---- Towers ---- */
  k.using(story(['Rozhanka Tower','Rozhanka-Turm'],['An inscription dates its completion to 1505. Bishop Krzesław of Kurozwęki paid for it.','Eine Inschrift nennt 1505 als Jahr der Vollendung. Bischof Krzesław von Kurozwęki bezahlte sie.']),()=>
    pointed(42.4,34.1,[4.7,5.25,5.85],[18.3,22.5,38.3],{rings:[10.1],first:64,turn:70,list:[[124,15.5,.7,1.3],[123,11.6,.7,1.2],[62,11.7,.7,1.1],[80,7.4,.35,.6],[350,14.5,.6,1.1],[20,6.5,.35,.6]]}))
  k.using(story(['Lanckoroński Tower','Lanckoroński-Turm'],['It stands in the middle of the northern wall and is named after the commander Stanisław Lanckoroński. It has three floors.','Er steht in der Mitte der Nordmauer und heißt nach dem Hauptmann Stanisław Lanckoroński. Er hat drei Geschosse.']),()=>
    pointed(91.8,4.6,[4.85,5.25,5.75],[20.3,24.4,38.8],{rings:[11.4],first:60,turn:250,list:[[114,17.1,.85,1.5],[114,13.2,.85,1.5],[113,9.1,.8,1.3],[42,8.6,.5,.8],[52,14.6,.3,.5],[20,17,.6,1.1],[330,13.4,.7,1.2]]}))
  k.using(story(['Tęczyński Tower','Tęczyński-Turm'],['It is named after Jan Tęczyński, who helped to plan the walls. The tower was begun around 1400 and changed in the late 15th century.','Er heißt nach Jan Tęczyński, der die Mauern mit plante. Der Turm wurde um 1400 begonnen und im späten 15. Jahrhundert umgebaut.']),()=>{
    pointed(46.2,-36.6,[3.85,4.35,4.75],[16.5,20.2,31.6],{rings:[8.7],first:205,n:10,turn:60,flare:[6.3,4.7,3.4],list:[[196,10.6,.55,.9],[186,4.8,.5,.8],[222,12.6,.45,.7]]})
    body(round(46.2,-36.6,4.45),low(round(46.2,-36.6,5.4)),8.4,[],{ink:STONE})})
  k.using(story(['Łaski Tower, the White Tower','Łaski-Turm, der Weiße Turm'],['Built in the 15th century and renewed after 1500 with money of the primate Jan Łaski. Towards the court it is still white.','Im 15. Jahrhundert gebaut und nach 1500 mit Geld des Primas Jan Łaski erneuert. Zum Hof hin ist er noch weiß.']),()=>{
    const [u,v]=[19.4,-14.2],r=6.35,q=round(u,v,r,28),[x,z]=R([u,v])
    body(q,low(q),21.3,eyes(u,v,r,[[322,18.2,.6,1],[322,14.2,.9,1.7],[199,16.3,.8,1],[20,15.4,.8,1],[160,17,.5,.7],[230,17.8,.4,.6],[262,9,.5,.8]]),{ink:'#d6ccb6'})
    // The plaster towards the court is left where nobody could shoot at it.
    k.using({...LIME,loose:true},()=>{for(const [i,f] of facesOf(ring(q)).entries()){const b=(f.turn+450)%360,c=Math.abs((b-10+540)%360-180);if(c<88)plate(f,0,f.long+.01,c<40?9:c<70?13+i%3*.8:17+i%2,21.2,.03)}})
    loose(LIP,PLAIN,()=>k.band(ring(q),0,k.lengthOf(ring(q)),-.05,.12,11.4,11.65))
    k.using(ROUGH,()=>{for(const [b,w,o] of [[205,3,2.2],[178,3.4,2.8],[232,3.2,1.8],[262,2.4,1.4]]){const [a,c]=spot(u,v,r-.6,b),f=m&&face([a-Math.cos(b/57.3)*-w/2,c-Math.sin(b/57.3)*-w/2],[a+Math.cos(b/57.3)*-w/2,c+Math.sin(b/57.3)*-w/2]);block(f,0,w,-8,-.4+b%3*.7,.7,-.5,o)}})
    tent(q,21.3,[u,v,26],{over:.75});loose('#4b4a48',PLAIN,()=>k.cone(x,z,.1,.03,25.7,26.8,6))})
  k.using(story(['Kovpak Tower','Kowpak-Turm'],['The low tower was restored in the early 16th century with money of bishop Jakub Buczacki. Kovpak means a cap.','Der niedrige Turm wurde im frühen 16. Jahrhundert mit Geld des Bischofs Jakub Buczacki erneuert. Kowpak heißt Kappe.']),()=>{
    const [u,v]=[91.7,-54.8],q=round(u,v,3.75,10);body(q,low(q),19,eyes(u,v,3.7,[[54,17,.7,.9,'round'],[126,17,.7,.9,'round'],[198,17,.7,.9,'round'],[306,17,.7,.9,'round'],[200,12.4,.6,.8]]));body(round(u,v,4.2,12),low(q),10.2,[],{ink:GREY})
    loose(LIP,PLAIN,()=>k.band(ring(q),0,k.lengthOf(ring(q)),-.05,.1,15.5,15.7));tent(q,19,[u,v,22.4],{over:.45})})
  k.using(story(['Pope’s Tower, or Karmaliuk Tower','Papstturm oder Karmaljuk-Turm'],['The strongest tower of the southern wall was finished in the early 16th century with money of Pope Julius II. The peasant rebel Ustym Karmaliuk was a prisoner here and escaped in the night of 12 March 1823.','Der stärkste Turm der Südmauer wurde im frühen 16. Jahrhundert mit Geld von Papst Julius II. vollendet. Der Bauernrebell Ustym Karmaljuk saß hier gefangen und entkam in der Nacht zum 13. März 1823.']),()=>{
    const [u,v]=[127.8,-63.9],q=round(u,v,5.6,12),a=round(u,v,7,12),[x,z]=R([u,v])
    body(a,low(a),17.2,eyes(u,v,6.8,[[105,15,.8,1.2],[75,14.8,.8,1.2],[195,12,.6,.8],[165,9,.6,.8]]));body(q,16,25.5,eyes(u,v,5.4,[[105,21.9,.6,.8],[75,21.9,.6,.8],[15,21.5,.6,.8],[195,21.9,.6,.8],[255,21.9,.6,.8],[165,18.4,.5,.7],[345,18.6,.5,.7]]),{ink:WARM})
    // The broken top of the lower wall, and the stump that still leans against the tower.
    k.using(ROUGH,()=>{for(const [i,f] of facesOf(ring(a)).entries())for(let s=0;s<f.long-.2;s+=1.2)block(f,s,Math.min(f.long,s+1.2),17,17.3+roll()*.9*(1+i%3*.3),0,-1.3)
      k.solid(ring([[56,5.2],[56,6.9],[81,7],[106,6.9],[106,5.2]].map(([b,r])=>[u+Math.sin(b/57.3)*r,v+Math.cos(b/57.3)*r])),16.6,23,{under:false});for(const [b,h] of [[63,23.8],[78,23.4],[93,22.9]]){const w=[[b-7,5.3],[b-7,6.8],[b+7,6.8],[b+7,5.3]];k.solid(ring(w.map(([b,r])=>[u+Math.sin(b/57.3)*r,v+Math.cos(b/57.3)*r])),22.8,h,{under:false})}})
    tent(q,25.5,[u,v,30.5],{over:.55});loose('#4b4a48',PLAIN,()=>k.cone(x,z,.1,.03,30.2,31.1,6))
    const c=round(u+5.6,v+4.4,1.6,8);body(c,8,17.4,eyes(u+5.6,v+4.4,1.5,[[90,15.4,.4,.8]]));tent(c,17.4,[u+5.6,v+4.4,18.6],{over:.25})})
  k.using(story(['Day Tower','Tagesturm'],['The oldest tower of the castle, with walls from the 12th and 13th centuries. The starosta had a chapel of Saint Michael made in it in 1575.','Der älteste Turm der Burg mit Mauern aus dem 12. und 13. Jahrhundert. 1575 ließ der Starost darin eine Kapelle des heiligen Michael einrichten.']),()=>{
    const D=[[7.3,4.9],[19.2,16.8],[17.2,18.6],[8.6,26.4],[.3,18.2],[.3,14.8]],f=F([.3,14.8],[7.3,4.9]),g=F([8.6,26.4],[.3,18.2]),h=F([19.2,16.8],[17.2,18.6])
    body(D,low(D,2),21.6,[...holes(f,[[8.6,7.3,.9,1.5,'round'],[3.5,17.4,.5,.8],[6,12.6,.4,.6]]),...holes(g,[[7,16.8,.45,.8]]),...holes(F([17.2,18.6],[8.6,26.4]),[[5,14,1,2,'round'],[8,18.4,.6,1]]),...holes(F([7.3,4.9],[19.2,16.8]),[[5,12,1,2,'round'],[11,16.4,.7,1.2],[13,10,1.1,2.1,'round']])],{ink:WARM})
    k.using({ink:WARM,kind:RUBBLE},()=>{for(const e of facesOf(ring(D)))for(let s=0;s<e.long-.2;s+=1.5)block(e,s,Math.min(e.long,s+1.5),21.4,21.8+roll()*.55,0,-1.5)})
    loose('#75803f',LEAVES,()=>{k.lid(ring([[7.4,7],[17,16.8],[8.6,24.2],[2,17.8],[2,15.4]]),21.75);for(let i=0;i<16;i++){const [x,z]=R([5+roll()*9,12+roll()*9]),e=.6+roll()*.7;if(within(ring(D),x,z))k.cone(x,z,e,.15,21.6,21.9+e,6)}})})
  k.using(story(['New West Tower','Neuer Westturm'],['Job Pretfes built it in 1542 for the artillery. A part of its wall fell on 1 August 2011. The tower has been rebuilt since and has a cone of shingles again.','Hiob Pretfes baute ihn 1542 für die Artillerie. Am 1. August 2011 stürzte ein Teil seiner Mauer ein. Seither wurde der Turm wieder aufgebaut und trägt wieder einen Kegel aus Schindeln.']),()=>{
    const [u,v]=[-6.4,24.5],r=10.6,q=round(u,v,r,36),[x,z]=R([u,v])
    body(q,-9.5,14.5,eyes(u,v,r,[[310,10.8,1.3,.95,'round'],[281,10.6,1.7,1.1,'round'],[238,10.8,1.2,1,'round'],[205,10.7,1.3,1,'round'],[345,10.8,1.4,1,'round'],[25,11,1.5,1.1,'round'],[312,4.6,.6,1.1],[280,4.3,.6,.9],[232,5,.35,1.5],[260,.4,1.5,2.9,'round'],[25,4.6,1.5,1.3,'round'],[352,7.4,.5,.8],[200,4,.6,1]]),{ink:'#c6bda9'})
    // Notches for guns under the eaves, with slits between them.
    loose(HOLE,DARK,()=>{for(const [i,f] of facesOf(ring(q)).entries())i%3?plate(f,.8,1,12.6,13.9,.03):plate(f,.2,1.6,12.5,13.9,.03)})
    loose('#b3aa96',PLAIN,()=>k.band(ring(q),0,k.lengthOf(ring(q)),-.05,.1,12.1,12.3))
    k.using({ink:DARKER,kind:SLATE},()=>k.cone(x,z,r+.2,.05,14.4,23.6,36));cupola(x,z,[[r+1.05,14],[r*.72,17.3],[r*.36,21],[.05,24.2]],{n:36,turn:5,ink:SHINGLE});loose(DARKER,WOOD,()=>{k.lid(ring(round(u,v,r+1,36)),13.98,[],true);k.cone(x,z,.13,.08,24,26.6,6)})})
  k.using(story(['New East Tower','Neuer Ostturm'],['Job Pretfes built it between 1541 and 1545 beside the gate. Inside it a well goes about 36 metres down through the rock to the water. Its shaft is about five metres wide.','Hiob Pretfes baute ihn zwischen 1541 und 1545 neben dem Tor. In seinem Inneren führt ein Brunnen etwa 36 Meter durch den Fels bis zum Wasser. Sein Schacht ist rund fünf Meter breit.']),()=>{
    const E=[[147.9,-14.9],[149.2,-19],[151,-24.8],[161.1,-27],[169.4,-15.2],[159.6,-7.8]],S=F([161.1,-27],[169.4,-15.2]),N=F([169.4,-15.2],[159.6,-7.8]),W=F([159.6,-7.8],[147.9,-14.9]),G=F([151,-24.8],[161.1,-27])
    body(E,low(E),9.9,[...holes(S,[[9.7,7.7,.65,1.3],[7.3,4.75,1.5,.95,'round'],[9.2,.75,1.5,1,'round']]),...holes(N,[[7.7,7.7,.7,1.6],[6,4.85,1.5,.95,'round']]),[N.at(8.2),-.5,'rect',.95,2.1,.35,'door'],...holes(W,[[7,5,1.5,1],[4,7.8,.6,1.2]]),...holes(G,[[5,7.7,.6,1.2],[4,5.2,1.2,.9]])],{ink:WARM})
    loose(LIP,ASHLAR,()=>{for(const [f,u,y,w] of [[S,7.3,5.75,1.55],[N,6,5.8,1.55],[W,7,6,1.5]])block(f,u-w/2-.2,u+w/2+.2,y,y+.24,.05)})
    tent(E,9.9,[156.8,-17.1,14.9],{over:.75,ink:'#77706a'})})
  k.using(story(['Commandant’s Tower and turrets','Kommandantenturm und Wachttürmchen'],['Small round towers sit on the northern wall. The one with the brick crown stands towards the town.','Kleine runde Türme sitzen auf der Nordmauer. Der mit der Krone aus Ziegeln steht zur Stadt hin.']),()=>{
    {const [u,v]=[65.7,16],q=round(u,v,1.55,14),[x,z]=R([u,v]);body(q,14.6,18.4,eyes(u,v,1.5,[[30,17,.3,.7],[340,17,.3,.7],[210,15.6,.6,1.7]]),{ink:WARM});k.using({ink:WARM,kind:RUBBLE},()=>k.cone(x,z,.5,1.5,13.6,14.7,14));tent(q,18.4,[u,v,19.9],{over:.3})}
    {const [u,v]=[116.4,-13.9],q=round(u,v,1.4,14),c=round(u,v,1.8,14),[x,z]=R([u,v]);body(q,14.2,19.6,eyes(u,v,1.4,[[70,17.4,.3,.75],[115,17.4,.3,.75],[210,15.4,.6,1.7]]),{ink:WARM});k.using({ink:WARM,kind:RUBBLE},()=>k.cone(x,z,.4,1.36,13.2,14.3,14));loose(LIP,PLAIN,()=>k.corbels(ring(q),19.45,{out:.4,high:.5,wide:.16,every:.5}));body(c,19.4,21,eyes(u,v,1.75,[[13,19.85,.42,.75,'round'],[90,19.85,.42,.75,'round'],[167,19.85,.42,.75,'round'],[244,19.85,.42,.75,'round'],[300,19.85,.42,.75,'round']]),{ink:BAND,kind:BRICK,under:true});tent(c,21,[u,v,22.3],{over:.32})}})

  /* ---- Walls ---- */
  const LOOPS=[3.3,1.45,.34,.46]
  k.using(story(['Northern wall and casemate curtain','Nordmauer und Kasemattenkurtine'],['The inner wall still shows its loopholes under the coping. Below it a second wall with a broad terrace guards the road.','Die innere Mauer zeigt noch ihre Schießscharten unter der Abdeckung. Darunter schützt eine zweite Mauer mit breiter Terrasse die Straße.']),()=>{
    wall([[126.6,-18.4,16.6],[124.4,-17.4,17],[114.9,-12.2,17.1],[97,-2,16.1]],{loops:LOOPS});wall([[97,-2,16.1],[93.6,0,18.2]],{cope:COPE});wall([[87,5,15.9],[68,15.8,15.3],[63.8,18.2,15.2],[50,27,15.1]],{loops:LOOPS});wall([[50,27,15.1],[45.6,29.8,18.7]])
    loose(HOLE,DARK,()=>{for(const [a,b,list] of [[[124.4,-17.4],[97,-2],[[4,8.2],[9,7.8],[15,8.4],[21,8]]],[[87,5],[50,27],[[7,8],[14,7.6],[22,8.2],[29,7.7],[36,8.1]]]])for(const [u,y] of list)plate(F(a,b),u-.25,u+.25,y,y+.45,.03)})
    wall([[137.4,-9.4,6.6],[100.3,8.2,5.9],[94.4,12.6,5.7],[88.1,14.3,5.5],[67.6,33.8,5.2],[54.7,45.9,4],[43.4,40.2,3.8]],{t:2.2,ink:DUSK})
    // The block between the curtain and the New East Tower.
    body([[137.2,-9.7],[132,-20.8],[143.6,-25.8],[151,-24.8],[149.2,-19],[147.9,-14.9]],-3.5,5.4,[],{ink:GREY});wall([[151.2,-13,5.6],[137.2,-9.4,5.8]],{t:1.1,ink:GREY})
    wall([[131.9,-20.9,8.6],[126,-18,16.4]],{t:1.2,cope:null,rag:.8})
    loose('#8d9092',PLAIN,()=>{const line=[[131,-7.6,6.35],[100.4,6.6,5.95],[94,11.4,5.7]];for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.4),q=(s,h)=>V(a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s+h);for(const h of [.55,1.05])k.beam(q(0,h),q(1,h),.05);for(let j=0;j<=n;j++)k.beam(q(j/n,-.2),q(j/n,1.05),.06)}})})
  k.using(story(['Southern wall with wooden galleries','Südmauer mit Holzgalerien'],['Behind the breastwork a covered gallery of wood runs from tower to tower, as in the 16th century.','Hinter der Brustwehr läuft wie im 16. Jahrhundert ein gedeckter Gang aus Holz von Turm zu Turm.']),()=>{
    const S1=[[24.7,-18.2,13.2],[31.2,-25.6,13.2],[35.2,-28.7,13.2],[43.2,-33.4,13.2]],S2=[[49.8,-38.4,13.5],[58.5,-43.3,13.8],[72.4,-50.8,14.2],[88.2,-54.2,14.4]]
    for(const [s,floor] of [[S1,11.3],[S2,12]]){
      wall(s,{cope:null,ink:WARM,t:1.5});s.slice(1).forEach((b,i)=>{
        const a=s[i],f=F(a,b),n=Math.max(1,Math.round(f.long/3.1)),y=u=>a[2]+(b[2]-a[2])*u/f.long,c=(u,h,o)=>P(f,u,y(u)+h,o)
        loose(HOLE,DARK,()=>{for(let j=0;j<n;j++){const u=(j+.5)*f.long/n;plate(f,u-.38,u+.38,y(u)-.95,y(u)-.02,.03)}})
        k.using({ink:SHINGLE,kind:SLATE,loose:'roof'},()=>{const l=f.long+.25,o=-.25;k.quad(c(o,.05,.45),c(l,.05,.45),c(l,1.75,-1.3),c(o,1.75,-1.3));k.quad(c(l,.5,-3.7),c(o,.5,-3.7),c(o,1.75,-1.3),c(l,1.75,-1.3));k.quad(c(l,-.05,.45),c(o,-.05,.45),c(o,1.6,-1.3),c(l,1.6,-1.3));k.quad(c(o,.4,-3.7),c(l,.4,-3.7),c(l,1.6,-1.3),c(o,1.6,-1.3))})
        const q=f.part(0,f.long,-3.4),path=[q.at(f.long),q.at(0)];gallery(path,floor,y(f.long/2)+.5,1.95,{ink:OAK,high:1})})}
    // The sloping foot of the wall between the towers.
    k.using(ROUGH,()=>{for(const [a,b,y] of [[[25,-18.6],[31.3,-25.7],4.2],[[31.3,-25.7],[35.2,-28.8],4.6],[[35.2,-28.8],[42.6,-33.2],4.4],[[50.2,-38.6],[57.4,-42.8],4.2]]){const f=F(a,b);block(f,-.4,f.long+.4,low([a,b],2),y,.06,-.2,1.9)}})
    wall([[95.4,-56,14],[106.4,-61.4,13.4],[117.2,-65,13.6],[121.6,-66.6,14]],{cope:null,rag:.7,ink:GREY})
    k.stairs([...R([53,-34.5]),ground(...R([53,-34.5]))],[...R([60,-38.8]),12],1.1,{solidTo:undefined})})
  k.using(story(['Ruined wall of the old palace','Ruine der alten Wohnmauer'],['Between the Łaski Tower and the Day Tower stood houses against the wall. Their windows and niches are left.','Zwischen dem Łaski-Turm und dem Tagesturm lehnten Häuser an der Mauer. Fenster und Nischen sind geblieben.']),()=>{
    const f=F([7,5.3],[16,-7.8]),line=[[7,5.3,15],[8.8,2.7,14.7],[10.3,.5,13],[11.6,-1.4,12.6],[13.4,-4,14.4],[14.6,-5.8,13.6],[16,-7.8,14.6]]
    wall(line,{t:2.2,rag:.9,cope:null,ink:WARM});loose(HOLE,DARK,()=>{for(const [u,y,w,h] of [[2.9,9.4,.8,3.4],[6.6,8.6,.5,.8],[8.6,10,.9,1.7],[11.6,9,.6,2.6],[13.4,5.4,.5,.7],[4.6,6.2,.5,.6],[10.4,5.2,.4,.6]])plate(f,u-w/2,u+w/2,y,y+h,.04)})
    k.using({ink:STONE,kind:RUBBLE},()=>{block(f,-1,f.long+2,-8,-3.2,.5,-.3,1.4);block(f,9.4,f.long+1,-4,7.6,.55,-.2,.7)})
    // The broad bastion between Rozhanka and the western towers.
    const B=[[8.6,26.4],[21.2,33.4],[37.8,37.6],[42.4,34.1],[36.6,28.6],[34.3,27.5],[26.7,25.6],[17.2,18.6]];body(B,low(B,2),12.9,holes(F([21.2,33.4],[8.6,26.4]),[[6,3,1.4,1.2],[10,8.4,.5,.8]]),{ink:DUSK});const e=[[37.6,37],[21.5,32.9],[9.6,26.2]]
    loose('#77805a',PLAIN,()=>k.lid(ring([[17.2,19.6],[10,25.8],[21.5,32.4],[37,36.4],[37.4,31],[34,28.2],[26.4,26.4]]),13));wall(e.map(q=>[...q,13.4]),{t:.6,foot:12.7,cope:null})
    loose('#8d9092',PLAIN,()=>{for(let i=1;i<3;i++){const [a,b]=[e[i-1],e[i]],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.2),q=(s,h)=>V(a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s-.3,13.4+h);k.beam(q(0,1),q(1,1),.05);for(let j=0;j<=n;j++)k.beam(q(j/n,0),q(j/n,1),.06)}})})
  k.using(story(['Gate and eastern wall','Tor und Ostmauer'],['The road from the bridge enters the court here. Above the arch one reads “Old Castle” today.','Hier führt die Straße von der Brücke in den Hof. Über dem Bogen steht heute „Altes Schloss“.']),()=>{
    const f=F([146.4,-47.1],[151,-24.8]),a=f.at(0,-1.8),b=f.at(f.long,-1.8),g=2.6
    // The gate wall is a body of its own, so that one looks through the arch.
    k.using({ink:WARM,kind:RUBBLE},()=>{const c=13.25,w=3.1,part=(u0,u1,y0,y1)=>k.solid([f.at(u0),f.at(u1),f.at(u1,-1.8),f.at(u0,-1.8)],y0,y1,{under:false});part(-.2,c-w/2,0,10.35);part(c+w/2,f.long,0,9.9);part(c-w/2-.05,c+w/2+.05,8.1,10.1)
      for(const o of [0,-1.8])k.using({loose:true},()=>{const p=(u,y)=>P(f,c+u,y,o),s=6.55,r=w/2;for(let i=0;i<10;i++){const t=i/10*Math.PI,e=(i+1)/10*Math.PI,q=[p(Math.cos(e)*r,s+Math.sin(e)*r),p(Math.cos(t)*r,s+Math.sin(t)*r),p(Math.cos(t)*r,8.15),p(Math.cos(e)*r,8.15)];k.quad(...o?q.reverse():q)}})
      k.using({loose:true},()=>{const s=6.55,r=w/2;for(let i=0;i<10;i++){const t=i/10*Math.PI,e=(i+1)/10*Math.PI;k.quad(P(f,c+Math.cos(t)*r,s+Math.sin(t)*r,0),P(f,c+Math.cos(e)*r,s+Math.sin(e)*r,0),P(f,c+Math.cos(e)*r,s+Math.sin(e)*r,-1.8),P(f,c+Math.cos(t)*r,s+Math.sin(t)*r,-1.8))}})})
    loose(LIP,ASHLAR,()=>{m.arch(f,13.25,3.9,6.55,1.55,.42,.1,12);block(f,11.4,15.1,8.75,9,.3)});loose('#8a3b2c',WOOD,()=>block(f,11.7,14.8,8.4,8.75,.14))
    loose('#7a5a3a',WOOD,()=>{for(const [u,s] of [[11.75,1],[14.75,-1]]){const q=(o,y)=>P(f,u+s*.08,y,-1.8-o);const d=[q(0,4),q(1.5,4),q(1.5,6.9),q(0,7.8)];k.polygon(d);k.polygon([...d].reverse())}})
    loose(COPE,RUBBLE,()=>{block(f,-.2,11.5,10.3,10.6,.12,-1.9);block(f,15,f.long,9.85,10.15,.12,-1.9);block(f,11.5,15,10.05,10.3,.12,-1.9)})
    loose(HOLE,DARK,()=>{for(const [u,y,w,h] of [[4,5.6,1.1,.8],[16.4,6,.6,.7],[8,7.6,.35,.5]])plate(f,u-w/2,u+w/2,y,y+h,.03)})
    // Down to the corner below the Pope's Tower, with a sloping foot.
    wall([[142.6,-66.2,10.9],[145.3,-53.8,10.6],[146.4,-47.1,10.35]],{t:1.8,ink:WARM});const h=F([142.6,-66.2],[145.6,-52]);k.using(ROUGH,()=>block(h,-.6,h.long,-4,6.4,.08,-.3,2.5));wall([[133.6,-66,11.6],[142.6,-66.2,10.9]],{t:1.5,ink:GREY})
    // Outworks along the edge of the rock.
    wall([[146.5,-47.2,5.6],[149,-51.6,5.7],[162.8,-44.6,5.4],[180,-36.4,5],[187.6,-32.2,4.2],[193,-29.4,2.6],[199.4,-26,1.2]],{t:1.4,rag:.35,cope:null,loose:true});wall([[199.4,-26,1.2],[198.6,-18.2,1.1]],{t:.7,loose:true})
    wall([[198.6,-9.6,1.2],[197.8,-3.4,1.4],[174,-.2,2.4],[170.4,-1.4,2.3],[148.5,8.4,1.7],[135,15,1.2],[123.3,18.9,1],[69,56.4,.7],[57.6,63.6,.8]],{t:.8,ink:GREY,loose:true})})
  k.using(story(['Lower southern courtyard','Unterer Südhof'],['A bastion with embrasures for guns, built out over the canyon and renewed in the 18th century by Christian Dahlke.','Eine Bastion mit Geschützscharten, über der Schlucht vorgebaut und im 18. Jahrhundert von Christian Dahlke erneuert.']),()=>{
    const Q=[[57.6,-42.4,5.6],[54,-47,4.4],[49,-53.2,1.8],[42.1,-61.8,1.3],[57,-87.2,-.9],[60.6,-89,-.9],[87.6,-85.4,-.1],[121.2,-97.2,-1.5],[128,-88,-.6],[134,-79.6,3.6],[141.5,-69,10]],keep=[]
    wall(Q,{t:1.6,rag:.25,cope:null,deep:4})
    const row=(a,b,list,y)=>{const f=F(a,b);for(const u of list)loose(HOLE,DARK,()=>{plate(f,u-.55,u+.55,y,y+.75,.04)});loose(COPE,RUBBLE,()=>{for(const u of list)block(f,u-.8,u+.8,y+.75,y+1,.07)});return f}
    row([42.1,-61.8],[57,-87.2],[7,13.5,19.4,26],-2.8);row([60.6,-89],[87.6,-85.4],[4,9.5,15,20.5],-2.6);row([87.6,-85.4],[121.2,-97.2],[5,12.5,20,28.5],-2.8);row([54,-47],[42.1,-61.8],[3,7.4,11.6,16],-.5)
    loose(COPE,RUBBLE,()=>{for(const [a,b,y] of [[[42.1,-61.8],[57,-87.2],-5],[[60.6,-89],[87.6,-85.4],-4.6],[[87.6,-85.4],[121.2,-97.2],-4.6]]){const f=F(a,b);block(f,0,f.long,y,y+.25,.14)}})})

  /* ---- Houses in the court ---- */
  k.using(story(['Houses in the court','Häuser im Hof'],['Low white houses lean against the walls. They hold the museum and rooms for visitors.','Niedrige weiße Häuser lehnen an den Mauern. In ihnen sind das Museum und Räume für Besucher.']),()=>{
    /** A house against a wall: its front from a to b, how deep, floor, eaves, height of the roof at the wall; windows [place, foot, wide, high, back]. */
    const lean=(a,b,deep,y0,y1,top,list,{ink=WHITE}={})=>{const f=F(a,b),q=[f.at(0),f.at(f.long),f.at(f.long,-deep),f.at(0,-deep)];k.using({ink,kind:PLASTER},()=>k.solid(q,y0-1.5,y1,{under:false,openings:list.map(([u,y,w,h,back='pane'])=>[f.at(u),y0+y,'rect',w,h,.25,back])}))
      cap([[on(q[0],y1),on(q[1],y1),on(q[2],top),on(q[3],top)]],y1-.1,{ink:'#8b867c',over:.5,skirt:{ink,kind:PLASTER}});return f}
    const court=lean([119.2,-55],[95.6,-47.2],7.6,8,11.9,15.2,[[2.2,1.4,.55,.7],[4.6,1.4,.55,.7],[8,1.4,.6,.75],[10.6,1.4,.6,.75],[14.4,.9,.8,1.5],[16.6,.1,.95,2.1,'door'],[18.6,.9,.8,1.5],[21.6,1.4,.6,.75]])
    loose(COPE,RUBBLE,()=>{for(const u of [-.3,court.long+.05])k.quad(P(court,u,12.1,.1),P(court,u+.35,12.1,.1),P(court,u+.35,15.6,-7.6),P(court,u,15.6,-7.6))})
    const museum=lean([87.6,-9.6],[120,-28],8.4,7.4,11.8,13.9,[[3,1,.9,1.6],[6.2,1,.9,1.6],[9.4,1,.9,1.6],[12.6,.1,1.2,2.4,'door'],[15.8,1,.9,1.6],[19,1,.9,1.6],[22.2,1,.9,1.6],[25.4,1,.9,1.6],[28.6,.1,1.1,2.3,'door'],[33,1,.9,1.6]])
    lean([40,18.6],[80.6,-5],9.4,8.8,11.9,14.6,Array.from({length:13},(_,i)=>i%4===2?[2.4+i*3.5,.1,1.1,2.2,'door']:[2.4+i*3.5,1,.85,1.4]))
    lean([145.2,-52.6],[133,-49.6],10.6,5,10.6,14.6,[[3,1.6,.7,1],[6.5,.1,1.2,2.2,'door'],[10,1.6,.7,1]],{ink:'#cfc3ab'})
    loose('#a2453a',WOOD,()=>{const f=F([120,-28],[124,-20]);block(f,2.6,3.8,7.6,9.9,.06)})
  })

  /* ---- Bridge, roads, river, New Castle ---- */
  const inks=['#5d7a3c','#69843f','#74904a','#557039','#7f9150']
  k.using(story(['Castle Bridge','Burgbrücke'],['The road to the old town crosses the neck of the canyon on a high bridge. Its arches have been walled up, so it looks like a dam of stone.','Auf einer hohen Brücke überquert die Straße zur Altstadt den Hals der Schlucht. Ihre Bögen sind zugemauert, darum wirkt sie wie ein Damm aus Stein.']),()=>{
    const path=[[197,-14,.1],[206,-14,.2],[217,-13,.4],[227,-12,.6],[242,-9,.9],[263,-4,1.3],[284,0,1.8],[301,2,2.2],[319,4,2.6],[334,5,2.9],[352,5.2,3.2],[372,5.6,3.5],[390,6,3.9],[408,6.6,4.4],[428,7,5]],w=3.7,at=path.map(([u,v],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),q=(i,s,y)=>V(path[i][0]+at[i][0]*s,path[i][1]+at[i][1]*s,path[i][2]+y)
    for(let i=1;i<path.length;i++){const foot=s=>Math.min(...[i-1,i].map(j=>ground(path[j][0]+at[j][0]*s,-path[j][1]-at[j][1]*s)))-3
      k.using({ink:'#aba08a',kind:RUBBLE,loose:true},()=>{for(const s of [-1,1]){const g=foot(s*(w+1.6)),a=q(i-1,s*w,-.2),b=q(i,s*w,-.2),o=j=>{const d=(path[j][2]-g)*.07;const e=V(path[j][0]+at[j][0]*s*(w+d),path[j][1]+at[j][1]*s*(w+d),g);return e};s<0?k.quad(o(i-1),o(i),b,a):k.quad(o(i),o(i-1),a,b)}})
      loose('#99938a',PAVING,()=>k.quad(q(i-1,-w-.5,.12),q(i,-w-.5,.12),q(i,w+.5,.12),q(i-1,w+.5,.12)));loose('#8a857d',PAVING,()=>k.quad(q(i-1,-2.7,.16),q(i,-2.7,.16),q(i,2.7,.16),q(i-1,2.7,.16)))
      loose('#a9a294',PLAIN,()=>{for(const s of [-1,1]){const e=s*(w+.5),a=[q(i-1,e,-.3),q(i,e,-.3),q(i,e,.12),q(i-1,e,.12)];k.quad(...s<0?a:a.reverse())}})
      if(i<11)loose('#a7adb0',PLAIN,()=>{const n=Math.max(1,Math.round(Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])/2.4));for(const s of [-1,1]){const p=(t,h)=>q(i-1,s*(w+.4),h).map((c,j)=>c+(q(i,s*(w+.4),h)[j]-c)*t);for(const h of [.5,.85,1.2])k.beam(p(0,h),p(1,h),.05);for(let j=0;j<n;j++)k.beam(p(j/n,.1),p(j/n,1.25),.07)}})
      else k.using({ink:STONE,kind:RUBBLE,loose:true},()=>{for(const s of [-1,1]){const o=(j,e,h)=>q(j,s*(w+e),h),r=[o(i-1,.1,-1),o(i,.1,-1),o(i,.1,1),o(i-1,.1,1)],l=[o(i-1,.7,-1),o(i,.7,-1),o(i,.7,1),o(i-1,.7,1)];k.quad(...s<0?[...r].reverse():r);k.quad(...s<0?l:[...l].reverse());s<0?k.quad(l[3],l[2],r[2],r[3]):k.quad(r[3],r[2],l[2],l[3])}})
    }
    for(const i of [2,4,6,8,10,12])for(const s of [-1,1])loose('#3f4143',PLAIN,()=>{const [x,y,z]=q(i,s*(w+.2),0);k.cone(x,z,.1,.05,y,y+4,6);k.cone(x,z,.12,.26,y+4,y+4.6,6);k.cone(x,z,.3,.03,y+4.6,y+4.95,6)})
  })
  const spread=(ink,pts,w,up=.17,kind=PAVING)=>k.using({ink,kind,loose:true},()=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],c=Math.ceil(l/3);for(let j=0;j<c;j++){const e=.2*w/l,q=(t0,s)=>{const t=t0*(1+2*e)-e,u=a[0]+(b[0]-a[0])*t+n[0]*s,v=a[1]+(b[1]-a[1])*t+n[1]*s;return [u,ground(u,-v)+up,-v]};k.quad(q(j/c,1),q(j/c,-1),q((j+1)/c,-1),q((j+1)/c,1))}}})
  spread(ROAD,[[199,-14],[173,-8],[146,1],[121,9],[104,18],[79,35],[62,47],[51,55],[28,67],[18,75],[9,87],[-4,109],[-18,132],[-30,152]],7)
  spread('#9b958a',[[197,-15],[186,-21],[163,-35.6],[149,-36],[128,-34]],5);spread('#a9a294',[[128,-34],[100,-27],[70,-6],[46,9],[30,18]],3.4)
  spread('#b3a78f',[[28,67],[25,63],[3,46],[-6,44.5],[-22,45],[-28,42],[-35,31],[-33,12],[-22,2],[-9,-8],[-7,-12],[-18,-17],[-32,-21],[-46,-29]],3,.14,CLOTH);spread('#b3a78f',[[3,46],[-10,50],[-36,56],[-52,57],[-66,66],[-78,83]],2.6,.14,CLOTH);spread('#b3a78f',[[-9,-9],[8,-28],[26,-42],[38,-58]],1.6,.14,CLOTH)
  // The hill of the New Castle: a revetment beside the road, and the casemates.
  k.using(story(['New Castle','Neues Schloss'],['A hornwork of earth and stone protects the only side where the castle can be reached over flat land. Teofil Szemberg built it between 1617 and 1621.','Ein Hornwerk aus Erde und Stein schützt die einzige Seite, an der die Burg über ebenes Land erreichbar ist. Teofil Szemberg baute es von 1617 bis 1621.']),()=>{
    wall([[-39,53,9],[-24,56,8.6],[-6,62,7.6],[3,73,6.6],[-3,90,7.2],[-14,108,8.4],[-30,130,10]].reverse(),{t:1.6,rag:.5,ink:DUSK,cope:null,loose:true})
    const f=F([-131,72],[-107,113]),g=ground(...f.at(f.long/2,2)),n=8;k.using({ink:GREY,kind:RUBBLE},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-9),f.at(0,-9)],g-4,g+4.6,{under:false,openings:Array.from({length:n},(_,i)=>[f.at((i+.5)*f.long/n),g+.3,'round',2.6,3.3,1.4,'dark'])}));loose('#7b8a4c',PLAIN,()=>k.lid(ccw([f.at(-.2,.2),f.at(f.long+.2,.2),f.at(f.long+.2,-9.2),f.at(-.2,-9.2)]),g+4.75))})
  k.using({...story(['Smotrych','Smotrytsch'],['The river cut a loop into the limestone around the old town, a canyon about 40 metres deep.','Der Fluss hat eine Schleife in den Kalkstein um die Altstadt geschnitten, eine etwa 40 Meter tiefe Schlucht.']),ink:'#5f6b58',kind:WATER,loose:true},()=>{for(const [line,w] of RIVERS){
    const side=(i,s)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=(w+2)*s;return [line[i][0]-(b[1]-a[1])/l*e,line[i][2],line[i][1]+(b[0]-a[0])/l*e]}
    for(let i=1;i<line.length;i++)k.quad(side(i-1,1),side(i,1),side(i,-1),side(i-1,-1))}})
  k.using(story(['Water Tower','Wasserturm'],['A round tower of the early 16th century below the castle at the river, joined to it by a wall.','Ein runder Turm des frühen 16. Jahrhunderts unterhalb der Burg am Fluss, durch eine Mauer mit ihr verbunden.']),()=>{
    const [u,v]=[90,67.7],q=round(u,v,5.4,20),y=ground(...R([u,v]));body(q,y-4,y+9,eyes(u,v,5.4,[[60,y+5,.8,1.2],[120,y+5,.8,1.2],[10,y+5.5,.7,1],[180,y+2,1.2,2.2,'round']]),{ink:GREY});k.using(ROUGH,()=>{for(const f of facesOf(ring(q)))block(f,0,f.long,y+8.8,y+9.2+roll()*1.3,0,-1.2)})
    wall([[69,56.4,-1],[77.5,65.5,ground(77.5,-65.5)+4],[80.5,62.5,ground(80.5,-62.5)+4],[85,65.3,y+5]],{t:1.1,rag:.5,cope:null,ink:GREY})})

  /* ---- Rock, trees, town ---- */
  // Bare limestone in layers along the edge of the canyon: the ground itself is too smooth for a cliff.
  k.using(story(['Limestone cliff','Kalksteinwand'],['The castle stands on layers of limestone from a warm sea of the Silurian period.','Die Burg steht auf Kalksteinschichten aus einem warmen Meer der Silurzeit.']),()=>{
    const edge_=[[36,-76],[44,-83],[58,-93.5],[72,-92],[86,-90.5],[99,-94.5],[109,-101],[121.5,-101],[134,-91],[141,-77],[160,-55],[180,-41.5],[200,-32],[212,-22],[216,-15]],line=[]
    for(let i=1;i<edge_.length;i++){const [a,b]=[edge_[i-1],edge_[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/2.6));for(let j=0;j<n;j++)line.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
    const out=line.map((q,i)=>{const a=line[Math.max(0,i-2)],b=line[Math.min(line.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}),noise=(i,j)=>{const s=Math.sin(i*12.99+j*78.23)*43758.55;return s-Math.floor(s)}
    const steps=[0,.1,.22,.36,.5,.63,.76,.88,1],rows=line.map(([u,v],i)=>{
      // Each layer lies far enough out that the ground stays behind it.
      const [a,b]=out[i],top=ground(u-a*1.6,-(v-b*1.6))+.2,foot=Math.min(top-3,ground(u+a*9,-(v+b*9))-1),crack=noise(i>>1,9)>.72?-.9:0;let e=-1.2
      return steps.map((t,j)=>{const y=top+(foot-top)*t+(j&&j<8?(noise(i>>1,j+4)-.5)*.7:0);if(j){e=Math.max(e-.5,.9+t*3+(noise(i,j)-.5)*1.3+(j%2?.5:-.3)+crack);while(e<11&&ground(u+a*e,-(v+b*e))>y-1.5)e+=.4}return V(u+a*e,v+b*e,j===8?Math.min(y,ground(u+a*e,-(v+b*e))-1.5):y)})})
    const tones=['#aca28c','#988e79','#b8ae98','#8c836f','#a49a83'],grass=['#7d8550','#858a58','#737c49']
    for(let i=1;i<rows.length;i++)for(let j=1;j<steps.length;j++)k.using({ink:j<4?grass[Math.floor(noise(i,j)*3)]:tones[Math.floor(noise(i>>2,j)*5)],kind:PLAIN,loose:true},()=>{const [a,b,c,d]=[rows[i-1][j],rows[i][j],rows[i][j-1],rows[i-1][j-1]];noise(i,j+20)>.5?(k.polygon([a,b,c]),k.polygon([a,c,d])):(k.polygon([a,b,d]),k.polygon([b,c,d]))})
    loose('#6f8246',LEAVES,()=>{for(let i=2;i<rows.length-2;i+=.5){const n=Math.floor(i),[x,y,z]=rows[n][Math.floor(noise(i,5)**2.4*8)],e=.7+noise(i,6)*1.4;k.cone(x,z,e,e*.35,y-.5,y+e*1.1,6)}})})
  const clear=(x,z)=>within(SPUR,x,z)||edge(SPUR,x,z)<13&&x>30||x>192&&x<436&&z>-20&&z<24||river(x,z)[0]<3
  k.using(story(['Old town','Altstadt'],['The old town lies on a rock that the river almost encloses. The houses follow the map of today.','Die Altstadt liegt auf einem Felsen, den der Fluss fast umschließt. Die Häuser folgen der heutigen Karte.']),()=>drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-60,clear,street:'#8d887f',ground:'#8d9462',walls:['#e6decb','#d9cdb2','#e9e5da','#cdbfa3','#d7c8b0','#c9b7a0'],roofs:[['#8f5f4c',SLATE],['#7d7a74',SLATE],['#94523d',SLATE],['#6d6a64',SLATE]],flat:[['#8f8a83',SLATE],['#75706a',SLATE],['#8a5c4a',SLATE]],tree:(x,z,o)=>p.tree(x,z,{...o,ink:inks[Math.floor(roll()*5)]})}))
  const tree=(u,v,h,kind='round')=>p.tree(u,-v,{y:ground(u,-v)-.2,h,kind,ink:kind==='fir'?'#3f5638':inks[Math.floor(roll()*5)]})
  for(const [u,v,h,kind] of [[64,-10,21,'fir'],[47,1,12,'fir'],[108,-41,9],[101,-36,10],[92,-37,9],[116,-37,7],[70,-34,7],[52,-20,6],[31,3,6],[137,-33,5],[84,-78,4],[104,-86,4],[70,-72,3.5],[122,-82,4],[-27,-24,8],[-38,-18,7],[14,-36,4],[6,-32,5],[33,64,6],[40,60,5],[158,14,7],[140,21,8],[112,32,8],[96,43,9],[82,53,8],[60,68,7]])tree(u,v,h,kind)
  // Woods on the slopes of the canyon.
  for(let i=0,c=0;i<16000&&c<1000;i++){const a=roll()*6.283,d=70+roll()**1.7*600,x=60+Math.cos(a)*d,z=Math.sin(a)*d,s=Math.hypot(ground(x+4,z)-ground(x-4,z),ground(x,z+4)-ground(x,z-4))/8,w=river(x,z)[0];if(clear(x,z)||edge(SPUR,x,z)<(z>0?9:4)||w<4||w>20&&x<60&&z>20&&d<190||x>190&&x<450&&Math.abs(z)<26||s<(w<40?.1:.22)&&roll()<.9||town.houses.some(({rings:[r]})=>Math.hypot(r[0][0]-x,r[0][1]-z)<11))continue;c++;p.tree(x,z,{y:ground(x,z)-.3,h:6+roll()*7,kind:d<200?'round':'crown',ink:inks[i%5]})}
  loose('#6f8246',LEAVES,()=>{for(let i=0;i<260;i++){const u=-150+roll()*330,v=-60+roll()*190,x=u,z=-v;if(!within(SPUR,x,z)||within(COURT,x,z)||within(GARDEN,x,z)||within(LEDGE,x,z)||Math.hypot(u+6,v-24)<14||u>48&&v>-40||Math.hypot(u+12,v-46)<4)continue;const e=.4+roll()*.9,y=ground(x,z);k.cone(x,z,e,e*.3,y-.2,y+e*1.1,5)}})
  // Bushes cover the slopes above the river.
  loose('#61763c',LEAVES,()=>{for(let i=0,c=0;i<9000&&c<1100;i++){const u=-120+roll()*370,v=-190+roll()*330,z=-v;if(clear(u,z)||edge(SPUR,u,z)<(z>0&&u>30?14:2.5)||river(u,z)[0]<2||Math.hypot(ground(u+3,z)-ground(u-3,z),ground(u,z+3)-ground(u,z-3))/6<.24||u>190&&Math.abs(z)<24)continue;c++;const e=.8+roll()*1.8,y=ground(u,z);k.cone(u,z,e,e*.35,y-.7,y+e*1.1,6)}})
  // The hut of the ticket office, cars and people.
  {const c=round(153.5,-46.6,1.5,6),y=ground(153.5,46.6);body(c,y-.5,y+2.5,[],{ink:'#6d4334',kind:WOOD});tent(c,y+2.5,[153.5,-46.6,y+4],{over:.45})}
  const car=(u,v,turn,ink)=>loose(ink,PLAIN,()=>{const y=ground(u,-v)+.25,a=turn/57.3,d=[Math.sin(a),Math.cos(a)],q=(s,e)=>[u+d[0]*s-d[1]*e,v+d[1]*s+d[0]*e];k.solid(ring([q(-2.1,-.85),q(2.1,-.85),q(2.1,.85),q(-2.1,.85)]),y,y+.75);k.using({ink:'#39424a',kind:PLAIN},()=>k.solid(ring([q(-1.5,-.75),q(.9,-.75),q(.9,.75),q(-1.5,.75)]),y+.75,y+1.25));k.solid(ring([q(-1.4,-.7),q(.7,-.7),q(.7,.7),q(-1.4,.7)]),y+1.2,y+1.32)})
  for(const [u,v,t,c] of [[128,-2,118,'#d9dadb'],[122,.8,118,'#8f1f1f'],[116,3.6,118,'#2f3b4a'],[107,7.8,118,'#e6e6e4'],[98,13.6,122,'#7d8790'],[84,20,135,'#c9ccce'],[74,30,135,'#3c4146']])car(u,v,t,c)
  for(const [u,v] of [[150,-36],[152,-37.4],[157,-35],[166,-33],[173,-28],[182,-23],[140,-35],[132,-31],[122,-33],[110,-29],[98,-24],[88,-18],[75,-12],[70,-18],[56,-2],[44,6],[34,12],[66,-28],[80,-40],[-8,46],[-30,38],[-33,10],[18,-34],[90,-70],[112,-78],[86,14],[110,-1],[64,30]])p.person(u,-v,undefined,{y:ground(u,-v)+.15})
  for(const [u,v,y] of [[214,-10.6,.5],[226,-15,.75],[245,-5.6,1.1],[268,-6,1.5],[290,3,2.1],[322,1.6,2.8],[346,8,3.2],[366,3,3.5]])p.person(u,-v,undefined,{y:y+.12})
}

const spot=(u,y,v)=>[u,y,-v]
export const castle={
  id:'kamianets',name:['Kamianets-Podilskyi Castle','Burg Kamjanez-Podilskyj'],place:['Podolia, Ukraine','Podolien, Ukraine'],spot:[26.562,48.6735],zero:176,dem:'kamianets',usual:2025,seed:71,reach:190,farthest:2200,fade:[800,1080],
  field:[70,10,480,480],shade:[70,10,170],soil:{uGrass:'#718c45',uDry:'#929653',uSoil:'#97866a',uRock:'#aaa088',uTree:'#4d6a37'},sun:[150,36],air:['#7ba6d4','#dfe6e8'],
  stages:[[2025,['Today','Heute'],['The Old Castle on its rock with the bridge to the old town, as it stands today.','Die Alte Burg auf ihrem Felsen mit der Brücke zur Altstadt, wie sie heute steht.']]],
  home:[spot(85,8,-8),75,18,290],mini:{view:[spot(86,6,-20),75,28,400],foot:-14},
  sights:[
    [['From the town bridge','Von der Stadtbrücke'],spot(130,9,-24),88,6,190],[['Gate and New East Tower','Tor und Neuer Ostturm'],spot(154,6,-28),100,9,62],[['Pope’s Tower','Papstturm'],spot(128,14,-62),120,10,64],[['Rozhanka and Lanckoroński Tower','Rozhanka- und Lanckoroński-Turm'],spot(68,16,18),25,10,96],
    [['New West Tower','Neuer Westturm'],spot(6,8,18),285,12,86],[['White Tower from the south','Weißer Turm von Süden'],spot(30,8,-24),205,-2,82],[['Court with galleries','Hof mit Galerien'],spot(66,10,-24),20,34,74],[['Above the canyon','Über der Schlucht'],spot(100,-6,-80),165,14,150]],cuts:[],story:[
    ['The rock above the bend of the Smotrych was fortified in the 12th and 13th centuries. A document of Prince Yuriy Koriatovych names the town in 1374, when Podolia belonged to Lithuania. The Koriatovych princes had a castle of stone built.','Der Fels über der Schleife des Smotrytsch war schon im 12. und 13. Jahrhundert befestigt. Eine Urkunde des Fürsten Jurij Koriatowytsch nennt die Stadt 1374, als Podolien zu Litauen gehörte. Die Fürsten Koriatowytsch ließen eine Burg aus Stein bauen.'],
    ['From 1434 Podolia was a province of Poland, and the castle guarded it against Tatar raids. Bishops, nobles and Pope Julius II paid for towers that still bear their names. The master builder Job Pretfes added the two large gun towers and the well from 1541 to 1545.','Ab 1434 war Podolien eine Provinz Polens, und die Burg schützte sie vor den Zügen der Tataren. Bischöfe, Adlige und Papst Julius II. bezahlten Türme, die bis heute ihre Namen tragen. Der Baumeister Hiob Pretfes fügte von 1541 bis 1545 die beiden großen Geschütztürme und den Brunnen hinzu.'],
    ['In August 1672 the army of Sultan Mehmed IV besieged the town. After about two weeks it surrendered, and officers blew up the powder with themselves and hundreds of defenders. The Ottomans held Kamianets until the peace of Karlowitz in 1699.','Im August 1672 belagerte das Heer des Sultans Mehmed IV. die Stadt. Nach etwa zwei Wochen ergab sie sich, und Offiziere sprengten das Pulver und mit ihm sich selbst und Hunderte Verteidiger. Die Osmanen hielten Kamjanez bis zum Frieden von Karlowitz 1699.'],
    ['Under Russia, from 1793, the castle lost its military use in the early 19th century and became a prison. It has been a protected monument since 1928 and is a museum today.','Unter Russland, seit 1793, verlor die Burg im frühen 19. Jahrhundert ihre militärische Aufgabe und wurde Gefängnis. Seit 1928 ist sie ein geschütztes Denkmal, heute ist sie Museum.']],themes:[],
  about:['Heights, roofs, walls and windows were measured in ten photographs from all sides together with the plan of OpenStreetMap, to within about one metre. Six more photographs served for details. The houses in the court, the ground inside the walls, the Water Tower and the rock are partly drawn by eye. Rooms and the well are not shown. The houses of the town have real outlines, but their heights, roofs and windows follow a rule.','Höhen, Dächer, Mauern und Fenster wurden in zehn Fotografien von allen Seiten zusammen mit dem Plan von OpenStreetMap gemessen, auf etwa einen Meter genau. Sechs weitere Fotografien dienten für Einzelheiten. Die Häuser im Hof, der Boden innerhalb der Mauern, der Wasserturm und der Fels sind zum Teil mit dem Auge gezeichnet. Räume und der Brunnen sind nicht gezeigt. Die Häuser der Stadt haben echte Umrisse, ihre Höhen, Dächer und Fenster folgen aber einer Regel.'],
  sources:[['Tovtry: Kamianets-Podilskyi fortress','https://tovtry.com/en/ist_arh/m140.html'],['Andy Travel: Кам’янець-Подільський, Стара фортеця','https://andy-travel.com.ua/kamyanecka-fortecya'],['Zabytki: Кам’янець-Подільська фортеця','https://zabytki.in.ua/uk/52/kamenets-pidilska-fortecya'],['Ancient Origins: Kamianets-Podilskyi Castle','https://www.ancient-origins.net/ancient-places-europe/dramatic-history-kamianets-podilskyi-castle-ukraine-castle-prison-004521'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
