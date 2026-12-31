import {crafts} from './hesse.js'
import {arc,frame,GLASS,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {chance,ruins} from './ruin.js'
import {surveyed} from './survey.js'
import {F,spot} from './timber.js'

// Burg Münzenberg, drawn by hand on the survey of Hesse. Lines of walls are the outlines of the land register, their broken tops were read off the
// surface model; windows after photographs and three aerial views that were solved as cameras. Level 0 is 220 m, the court lies at 17.
const BASALT='#8b847b',BASALT2='#8f877d',PALE='#a3947e',RED='#98867a',SAND='#cbb084',YELLOW=['#c9a66d','#bd9a68','#d3b688','#b48f62','#c7ad86']
// Walls: thickness and, along the middle, x, z and height of the top; 0: two metres above the ground.
const WALLS={west:[1.8,[-48,2.4,20.3,-51,1.8,19.7,-53.9,1.2,20.3,-56.9,0.6,19.9,-59.9,0,19.7,-62.8,-0.6,20.3,-65.8,-1.1,19.3,-68.7,-1.7,19.6,-71.7,-2.3,18.9,-74.7,-2.9,18.9,-77.6,-3.5,18.9,-80.6,-4.1,18.9,-83.6,-3.4,19.8,-85.3,-1,18.9,-85.6,3,19.2,-84.2,5.3,19.1,-82.8,7.6,18.9,-81.3,10,19.4,-79.9,12.3,19,-78.5,14.6,20,-76.8,17.4,19.3,-75,20.1,19.7,-73.3,22.9,19.9,-71.6,25.6,20.1,-69,27.1,19.3,-66.5,28.5,19.1,-63.9,29.9,18.9,-61.4,31.4,19.2]],
bossed:[1.8,[-61.2,31.4,25.4,-59.2,32.3,26.6,-57.3,33.2,26.7,-55.4,34.1,26.7,-53.4,35,26.7,-51.5,35.9,26.7,-49.5,36.8,26.5,-47.5,37.7,26.7,-45.6,38.6,26.9,-43.4,39.6,27.1,-41.3,40.6,27.1,-39.1,41.6,27,-37,42.6,27.1,-34.8,43.6,27.1,-32.5,44.3,27.1,-30.3,45,27.1,-28,45.7,27.1,-25.8,46.2,26.7,-23.6,46.6,27.1,-21.4,47,27.1,-19.2,47.5,25.4]],
bossed2:[1.8,[-19.2,47.5,23.5,-17,48,23.2,-14.7,48.5,23.2,-12.5,49,23.8,-10.3,49.6,24.1,-8,50.1,24.2,-5.8,50.6,24.2,-3.1,50.5,24.2,-0.4,50.4,24.2,2.3,50.3,24.1,5,50.2,24.1,7.7,50.1,24.2,10.4,50,24,12.9,49.3,24.2,15.5,48.7,24.2,18,48,24.2,20.2,46.9,24.2,22.5,45.8,24.2,24.1,43.4,24.2,25.6,41,24.2,26.3,39,24.2,26.9,37,24.2,27.6,35,23.2,28.1,33,24.1,28.6,31,24]],
ledge:[2.4,[-60.6,33,18.8,-57.8,34.5,18.8,-54.9,36.1,18.8,-52.1,37.6,18.8,-49.2,39.2,18.8,-46.4,40.7,18.7,-43.8,41.9,18.8,-41.2,43,18.8,-38.6,44.2,18.8,-36,45.4,18.1,-33,46.3,18.8,-30,47.3,18.8,-27,48.2,18.8,-24,48.7,18.8,-21,49.2,18.6,-18,49.7,17.6,-15,50.4,17.6,-12,51,18.8,-9,51.7,18.5,-6,52.4,18.8,-3.2,52.3,18.7,-0.5,52.1,18.8,2.3,52,18.8,5.1,51.9,18.8,7.8,51.7,18.8,10.6,51.6,18.8,13.4,50.9,18.8,16.3,50.2,18.8,19.1,49.5,18.8,22,48.8,18.8,24.4,46.7,18.8,26.8,44.6,18.7,27.9,41.4,18.8,29.1,38.2,18.8,30.2,35,18.8,30,31,18.8]],
north:[1.7,[-28.4,6.4,22.6,-25.8,7,22.2,-23.2,7.5,22.2,-20.6,8.1,22.2,-18.1,8.7,22.2,-15.5,9.3,22.8,-12.9,9.8,21.4,-10.3,10.4,22.5,-7.8,11.2,22.2,-5.3,12,21.6,-2.8,12.9,22.2,-0.2,13.7,21.8,2.3,14.5,21.4,4.8,15.3,21.9,6.9,16.1,21.4,9,17,21.4]],
north2:[1.9,[9,17,21,10.7,17.8,21.9,12.4,18.6,24.2,14.2,19.3,24.6,15.9,20.1,24.6,17.6,20.9,22.9,19.8,21.9,24.6,22,23,24.6,23.2,24.7,22.9,24.4,26.3,19.5,25.6,28,19.2]],
falkN:[1.5,[-47.6,2.5,27.9,-46,2.8,27.9,-44.4,3.1,27.9,-42.8,3.5,27.9,-41.2,3.8,27.5,-39.6,4.1,27.9,-38,4.5,27.9,-36.4,4.8,23.9,-34.8,5.1,27.9,-33.2,5.4,27.9,-31.6,5.8,24,-30,6.1,22.4,-28.4,6.4,22.6]],
falkS:[1.5,[-49,11.8,27.6,-46,12.4,27.8,-43.4,12.8,27.4,-42.4,13,25.8,-41,13.2,22,-40,13.4,19.8,-38.4,13.7,18.2,-37,14,18]],
falkL:[1.4,[-37,14,18.2,-35.2,14.3,18.3,-33.5,14.6,18.2,-31.8,14.9,18,-30,15.2,18.2,-28.2,15.6,17.8,-26.4,16,18.5,-24.6,16.5,19,-22.8,16.9,17.8,-21,17.3,18.3,-19,17.8,17.8,-17,18.3,18.1,-15.1,18.9,17.9,-13.1,19.4,17.8,-11.1,19.9,19,-9.1,20.4,19,-7.3,21,18.5,-5.5,21.6,17.9,-3.8,22.2,19,-2,22.8,19]],
falkM:[1.1,[-28.6,7,20.9,-28.9,8.5,19.2,-29.2,10,19.1,-29.4,11.6,18.8,-29.7,13.1,18.7,-30,14.6,18.2]],
falkE:[1.2,[8.2,17.6,20,7.6,19.1,19.4,6.9,20.6,19.7,6.3,22,18.6,5.6,23.5,19.8,5,25,20]],
palasW:[1.4,[-56.8,23,18,-57.4,24.3,18,-58,25.7,20.1,-58.6,27,18.4,-59.2,28.3,19.7,-59.8,29.7,20.6,-60.4,31,19.8]],
palasL:[1.4,[-57.2,22.9,18,-55.8,23.5,19.7,-54.4,24.1,19.8,-53,24.7,18,-51.6,25.2,18.2,-50.2,25.8,18.4,-48.8,26.4,18,-47.4,27,20.1,-46,27.6,20.2,-44.7,28.1,19.5,-43.4,28.7,19.6]],
gateE:[1.2,[-20.3,39.4,25.1,-20.8,40.6,23.4,-21.2,41.7,20.4,-21.6,42.9,20.4,-22.1,44.1,20.4,-22.6,45.2,22.5,-23,46.4,26.6]],
gateW:[1.3,[-29.2,35.6,27.1,-29.6,36.7,27.2,-29.9,37.8,26.2,-30.2,38.8,22.2,-30.6,39.9,21,-30.9,41,20.8,-31.3,42.1,20.8,-31.6,43.1,22.6,-32,44.2,27.2]],
garden:[0.9,[-15.9,38.2,19.6,-13.4,38.5,20,-10.8,38.9,20.8,-8.3,39.2,20.4,-5.8,39.6,20.4,-3.2,39.9,21,-0.7,40.3,20.5,1.9,40.6,21,4.4,41,20.3,6.9,41.3,21,9.5,41.7,21,12,42,21]],
gardenW:[1,[-16.4,39,19.8,-17.2,42,21.6,-18.4,46.4,23.6]],
outN:[1,[-122,-18.6,0,-90,-24.3,0,-70.8,-27.6,0]],
outN2:[1,[-65,-27.6,0,-56,-26,0,-43,-23,0,-31,-19.5,0]],
outN3:[1,[-26.8,-18.9,0,-14,-14.5,0,0,-10,0,13,-6,0,27,-1.5,0,38.4,2.8,0]],
outE:[1,[42.4,4.8,0,46,9,0,48,18,0,48.8,27,0,48,37,0,46.5,43,0,44,48,0,40.7,52.2,0]],
outW:[1,[-122,-18.6,0,-119.6,-13.4,0,-115,-7.4,0]],
link:[1,[-102,1.6,11,-98.7,2.1,11,-95.3,2.6,11,-92,3.1,12.9,-89.3,3,14.2,-86.6,3,17]],
westS:[1,[-106.4,5,9.8,-105.6,9,9.8,-104.2,13,9.8,-102.4,13.8,9.8,-99.6,13.2,9.8,-96.7,15.8,9.8,-93.9,18.4,11.6,-91,21,11.6,-88.1,23.5,9.9,-85.2,26.1,9.8,-82.4,28.7,9.9,-79.5,31.3,11.6,-76.1,33.4,11.6,-72.6,35.5,11.4,-69.2,37.6,11.2,-65.8,39.6,11.5,-62.3,41.7,9.8,-58.9,43.8,11.4,-55.4,45.9,11.6,-52,48,10.2]],
bent:[1.4,[-25.6,49.6,16.5,-25.8,52.4,17,-24.6,54.8,16.9,-22,55.8,15,-19,56.8,14.1,-16,57.8,13.8,-13,58.8,13.1,-10,59.8,12.8,-7,60.8,12.5,-4,61.8,12.2,-1.8,62.9,12.2,0.4,64,16.8]],
bent2:[1.4,[0.6,65,14.2,3,66,14,5.3,68.2,14,7.5,70.4,14.1,9.8,72.6,14.1,10.8,74.6,13.8]],
inner:[0.9,[5.4,53,18,5.4,54.7,16.9,5.4,56.3,16.5,5.4,58,15.4,6.4,59.7,11.2,7.4,61.4,11.2]],
ramp:[0.9,[26,47.5,16,27.1,49.1,16,28.1,50.6,14.9,29.2,52.2,11.3,30.2,53.8,11.2,31.3,55.3,11.7,32.4,56.9,11.6,33.4,58.4,12,34.5,60,11.9]],
south:[1.3,[-34.3,80,8.6,-20,80.4,8.4,9.6,81.4,8.2]],
descent:[1.5,[-26,51.8,14,-28.6,59,12,-30.6,65.6,11,-34.2,80,8.8,-40,98,4.6,-45,114,2]],
bastion:[1.6,[16,77.4,13.8,19.6,75.8,13.7,23.1,74.3,13.2,26.7,72.7,13.4,30.3,71.1,13.7,33.9,69.5,13.3,37.4,68,13.2,41,66.4,13.4]],
stub:[1,[-38,55,10.6,-34.6,58.6,10.6]]}
const OWN=[[-125,-21],[-72,-35],[-62,-34],[-60,-29.6],[-32,-25],[-24,-22],[4,-13.4],[40,-2],[46,0],[54,20],[53,45],[53,66],[20,85],[-32,85],[-42,120],[-50,120],[-36,84],[-38,66],[-60,50],[-112,22],[-126,0]]
const COURT=[[-80.4,-3.6],[-47.6,3],[-28.4,6.8],[-10.3,10.9],[4.8,15.8],[9,17.5],[17.6,21.4],[24,26],[27.4,31],[25.4,40],[22,45],[17.6,47.4],[10.4,49.4],[-5.8,50],[-28,45],[-45.6,38],[-61.4,30.8],[-71.2,25],[-78,14.4],[-84.8,3],[-83.4,-2]]
const HALL=[[-48,3.4],[-28.8,7.2],[-30,14.4],[-49,11.2]],PALAS=[[-56.4,24],[-29,35.4],[-31.8,44],[-45.6,38],[-60,31]]
const FRONT=F([-28.7,34.8],[-57,22.8]),CHAPEL=F([-20.5,38.9],[-29,36]),SOUTH=F([-45.6,38.6],[-34.8,43.6]),SOUTHW=F([-61.2,31.4],[-45.6,38.6]),SOUTHC=F([-34.8,43.6],[-28,45.7]),NORTH=F([-47.6,2.5],[-28.4,6.4]),GABLE=F([-47.7,2.1],[-49.3,12.5]),GATE=F([.2,65.6],[2.8,60]),OUTER=F([43.4,57.6],[38.6,54.2]),PASS=[[-21.4,49.4],[-24.6,37]]
const PASSAGE=(()=>{const f=F(...PASS);return [f.at(-2,1.9),f.at(f.long+.4,1.9),f.at(f.long+.4,-1.9),f.at(-2,-1.9)]})()
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t))
/** Both sides of a wall along a line, thick metres wide, as one ring. Places in a straight row are left out. */
function strip(line,thick){
  const p=line.filter((q,i)=>{if(!i||i===line.length-1)return true;const [a,b]=[line[i-1],line[i+1]],u=[q[0]-a[0],q[1]-a[1]],v=[b[0]-q[0],b[1]-q[1]];return Math.abs(u[0]*v[1]-u[1]*v[0])>.09*Math.hypot(...u)*Math.hypot(...v)})
  const n=p.map((q,i)=>{const e=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,(a[0]-b[0])/l]},a=i?e(p[i-1],q):e(q,p[1]),b=i<p.length-1?e(q,p[i+1]):a,k=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/k*thick/2,(a[1]+b[1])/k*thick/2]})
  return [...p.map((q,i)=>[q[0]+n[i][0],q[1]+n[i][1]]),...p.map((q,i)=>[q[0]-n[i][0],q[1]-n[i][1]]).reverse()]
}

function more(k,ground,p,data){
  const {m,block,loose,frieze}=crafts(k,ground,{stone:BASALT,trim:SAND,roof:'#55565a',clad:'#55565a',bar:'#3b3836'}),{wall,line,breast}=ruins(k,ground),paint=(ink,draw,kind=RUBBLE)=>k.using({ink,kind},draw)
  /** One of the walls above, from its ground to its broken top. */
  const old=(name,o={})=>{const [thick,t]=WALLS[name],path=[],tops=[];for(let i=0;i<t.length;i+=3){path.push([t[i],t[i+1]]);tops.push([t[i],t[i+1],t[i+2]||ground(t[i],t[i+1])+2.1])}wall(strip(path,thick),tops,{rag:.28,step:.9,seed:thick*7+t.length,...o});return path}
  const hole=(f,u,y,w,h,kind='rect',back)=>[...f.at(u),y,w,h,kind,...back?[back]:[]]
  /** Round-headed lights side by side over small columns of sandstone: the holes, and what stands between them. */
  function arcade(f,us,y,w,h,{deep=1.4,frame=true,double=-1}={}){
    loose(SAND,PLAIN,()=>{
      for(let i=1;i<us.length;i++){const u=(us[i-1]+us[i])/2,half=(us[i]-us[i-1]-w)/2,[x,z]=f.at(u,.02),r=i===double?.17:.1,t=y+h-w/2;k.cone(x,z,r*1.9,r*1.9,y,y+.12,8);k.cone(x,z,r*1.7,r,y+.12,y+.26,8);k.cone(x,z,r,r*.88,y+.26,t-.36,8);k.cone(x,z,r*.88,r*1.7,t-.36,t-.12,8);block(f,u-half-.01,u+half+.01,y,t+.06,.03,-deep-.03);block(f,u-half-.05,u+half+.05,t-.12,t+.06,.12,-.02)}
      for(const u of us)m.arch(f,u,y+h-w/2-.01,y+h-w/2,w/2,.15,.05,9)
      if(frame){const a=us[0]-w/2-.34,b=us.at(-1)+w/2+.34,t=y+h+.34;for(const [u0,u1,y0,y1] of [[a-.16,a+.04,y-.1,t],[b-.04,b+.16,y-.1,t],[a-.16,b+.16,t,t+.2],[a-.16,b+.16,y-.28,y-.06]])block(f,u0,u1,y0,y1,.13,-.05)}
    })
    return us.map(u=>hole(f,u,y,w,h,'round'))
  }
  /** Rusticated blocks of yellow sandstone before a face, from the heights low to high. */
  function boss(f,low,high,free=[]){
    const row=.52,inks=YELLOW.map(()=>[]);for(let y=17.6;y<27;y+=row)for(let u=0,j=0;u<f.long-.2;j++){
      const l=Math.min(f.long-u,.85+.75*Math.abs(chance(y+j,f.at(0)[0]+j,3))),c=u+l/2,on=y>low(c)&&y+row<high(c)+.35*chance(Math.round(c/1.4),y,4)&&!free.some(([a,b,s,t])=>u<b&&u+l>a&&y<t&&y+row>s)
      if(on&&chance(c,y,9)>-.93)inks[Math.floor((chance(c,y,1)+1)*inks.length/2.001)].push([u+.015,u+l-.015,y+.015,y+row-.015,.1+.06*chance(c,y,7)]);u+=l
    }
    inks.forEach((list,i)=>loose(YELLOW[i],PLAIN,()=>{for(const [a,b,c,d,o] of list){const e=.08,q=[[a,c],[b,c],[b,d],[a,d]].map(([u,y])=>spot(f,u,.01,y)),r=[[a+e,c+e],[b-e,c+e],[b-e,d-e],[a+e,d-e]].map(([u,y])=>spot(f,u,o,y));k.quad(...r);for(let j=0;j<4;j++){const t=(j+1)%4;k.quad(q[j],q[t],r[t],r[j])}}}))
  }
  const quoins=(f,u,y0,y1,s=1)=>{for(let y=y0,i=0;y<y1-.2;y+=.48,i++){const l=i%2?.95:.55;loose(YELLOW[(i*3)%YELLOW.length],PLAIN,()=>block(f,s>0?u:u-l,s>0?u+l:u,y+.02,Math.min(y1,y+.46),.05,-.05))}}
  /** A round tower with a hollow inside. */
  const ringed=(x,z,r,inner,top,o={})=>wall(arc(x,z,r,0,360,o.n||28),top,{rag:.3,step:.9,inner:[arc(x,z,inner,0,360,20)],...o})
  const part=(name,text,draw)=>k.using({item:{name,text}},draw)

  /* ---- The ring wall of the core ---- */
  part(['Ring wall','Ringmauer'],['The south side was meant to be seen: above a base of black basalt stands a wall of yellow sandstone with rough, raised blocks, the fashion of Staufer castles. It follows the oval of the hill for about 120 metres.','Die Südseite sollte gesehen werden: Über einem Sockel aus schwarzem Basalt steht eine Mauer aus gelbem Sandstein mit rauen Buckelquadern, wie es an staufischen Burgen Mode war. Sie folgt dem Oval des Berges auf etwa 120 Metern.'],()=>{
    const arches=[...[.95,2,3.05].map(u=>[u,0]),...[4.55,5.6,6.65,7.7].map(u=>[u,1])].map(([u])=>u+.4)
    paint(BASALT,()=>{
      old('west',{rag:.5});old('ledge',{rag:.12,step:1.6,windows:[[-21.4,49.6,13.4,3.4,4,'round']]});old('north',{rag:.5});old('north2',{rag:.6});for(const [x,z] of [[-47.6,43],[-39.6,46.2],[-9.6,53.4]])wall(rect(frame(x,z,20),1.4,1.6),17.2,{rag:.3})
    })
    paint(PALE,()=>{
      old('bossed',{rag:.3,step:.8,foot:12.6,windows:[...arcade(SOUTH,arches.slice(0,3),23.2,.76,1.75,{deep:1.8,frame:false}),...arcade(SOUTH,arches.slice(3),23.2,.76,1.75,{deep:1.8,frame:false}),hole(SOUTHW,3,22.6,.45,1.3),hole(SOUTHW,3.8,22.6,.45,1.3),hole(SOUTHW,9.3,22.2,.45,1.3),hole(SOUTHW,10.1,22.2,.45,1.3),hole(SOUTHW,2,18.4,.6,1.5),hole(SOUTHC,4,24.2,.55,1.5,'round'),hole(SOUTHC,1.6,24.2,.55,1.5,'round'),[-21.6,47,13.4,3.2,3.9,'round'],[-25.4,46.3,24,.7,1.9,'round'],[-22.6,46.9,24,.7,1.9,'round'],[-31.4,44.6,19.6,.7,.9]]})
      const path=old('bossed2',{rag:.18,step:1.2,foot:13.4,windows:[[-15.6,48.4,19.4,1.1,1.5],[2.6,50.3,18.9,.6,.6]]});breast(path,23.3,{thick:.75,high:1.9,low:.45,wide:3.3,gap:1.2,rag:.18})
    })
    const edge=(a,b)=>{const f=F(a,b);return F(f.at(0,.92),f.at(f.long,.92))}
    boss(edge([-61.2,31.4],[-45.6,38.6]),()=>18.4,()=>26,[[2.6,4.2,22.4,24.1],[8.9,10.5,22,23.7],[1.6,2.4,18.2,20.1]]);boss(edge([-45.6,38.6],[-34.8,43.6]),()=>18.2,()=>26,[[.8,8.6,23,25.2]]);boss(edge([-34.8,43.6],[-28,45.7]),()=>18.2,()=>26,[[1.2,4.4,24,25.9],[2.8,4,19.4,20.7]]);boss(edge([-28,45.7],[-24.4,46.5]),()=>18.4,()=>23.4)
    for(const [a,b] of [[[-19.2,47.5],[-5.8,50.6]],[[-5.8,50.6],[10.4,50]],[[10.4,50],[18,48]],[[18,48],[22.5,45.8]],[[22.5,45.8],[25.6,41]],[[25.6,41],[27.6,35]]])boss(edge(a,b),()=>18.5,()=>22.9,a[0]===-19.2?[[2.9,4.5,19.2,21]]:[])
  })

  /* ---- The two keeps ---- */
  part(['East keep','Ostturm'],['The older of the two round keeps, 13 metres thick and today about 29 metres high. Its entrance lies eight and a half metres above the court. Around 1250 it was raised after a fire. Visitors climb to the platform.','Der ältere der beiden runden Bergfriede, 13 Meter dick und heute etwa 29 Meter hoch. Sein Eingang liegt achteinhalb Meter über dem Hof. Um 1250 wurde er nach einem Brand erhöht. Besucher steigen auf die Plattform.'],()=>{
    const x=18,z=39.8,ring=arc(x,z,6,0,360,40),open=(a,y,w,h,kind='round',back='dark')=>[x+Math.sin(a/57.3)*6,z-Math.cos(a/57.3)*6,y,w,h,kind,back,.9]
    paint(BASALT2,()=>{wall(ring,46.1,{rag:0,windows:[open(196,41,1.15,1.7),open(118,40.8,1.15,1.7),open(310,25.6,1,2.1),open(16,33,.4,1.1,'rect'),open(240,31,.4,1.1,'rect'),open(80,30,.4,1,'rect'),open(155,44.6,.4,.6,'rect'),open(215,44.8,.4,.6,'rect'),open(260,44.6,.4,.6,'rect')]});wall(arc(x,z,6,0,360,40),47,{rag:0,foot:46,inner:[arc(x,z,5.3,0,360,40)]})})
    loose('#5b5855',PLAIN,()=>{for(let i=0;i<9;i++){const a=i*40/57.3+.3,f=frame(x+Math.sin(a)*6.1,z-Math.cos(a)*6.1,i*40+17);k.solid(rect(f,.3,.9),42.8,43.2)}});loose('#9a978f',PAVING,()=>k.lid(arc(x,z,5.4,0,360,32),46.15));loose('#77746e',PLAIN,()=>k.solid(arc(x,z,6.12,0,360,40),46.95,47.1,{holes:[arc(x,z,5.24,0,360,40)]}))
    // The glazed cage over the stairs, and the flag.
    loose('#73838a',GLASS,()=>{k.cone(x+.3,z,1.75,1.75,46.15,47.7,12);k.cone(x+.3,z,1.8,.1,47.7,48.5,12)});loose('#3d4043',PLAIN,()=>{for(let i=0;i<12;i++){const a=i*30/57.3,c=[x+.3+Math.sin(a)*1.8,z-Math.cos(a)*1.8];k.beam([c[0],46.1,c[1]],[c[0],47.75,c[1]],.06,.06);k.beam([c[0],47.72,c[1]],[x+.3,48.55,z],.06,.06)}k.cone(13.6,37.6,.05,.03,46.1,53,6)});loose('#eceae4',PLAIN,()=>block(F([13.6,37.6],[15.2,37.9]),.03,1.5,52.1,52.9,.01,-.02));loose('#b8322f',PLAIN,()=>block(F([13.6,37.6],[15.2,37.9]),.03,1.5,51.3,52.1,.01,-.02))
  })
  part(['West keep','Westturm'],['The second keep went up about 1290, when the castle was already shared between several families. It tapers slightly, its top is broken, and its entrance lies ten metres above the ground.','Der zweite Bergfried entstand um 1290, als sich schon mehrere Familien die Burg teilten. Er verjüngt sich leicht, seine Krone ist gebrochen, und sein Eingang liegt zehn Meter über dem Boden.'],()=>{
    const x=-66,z=13.7,open=(a,y,w,h,kind='rect',back='dark')=>[x+Math.sin(a/57.3)*6.4,z-Math.cos(a/57.3)*6.4,y,w,h,kind,back,1]
    paint(BASALT2,()=>wall(arc(x,z,6.4,0,360,36),[[-72.4,13.7,40],[-66,7.3,41.2],[-59.6,13.7,38.6],[-66,20.1,40.6],[-61.5,18.2,41.4],[-70.6,18.2,41.6],[-70.4,9.2,39.6]],{rag:.55,step:1,inner:[arc(x,z,4.2,0,360,24)],windows:[open(80,27,1,1.9,'round'),open(160,24.4,.8,1.7),open(132,36.8,.7,1.1),open(100,33,.6,1),open(205,34.6,.45,1.1),open(300,30,.4,1.1),open(20,35,.45,1)]}))
    paint(PALE,()=>k.solid(arc(x,z,4.3,0,360,24),16.8,17.3,{under:false}))
  })

  /* ---- Romanesque palas ---- */
  part(['Romanesque palas','Romanischer Palas'],['The living hall of the lords of Münzenberg, built between about 1156 and 1180. Its windows are among the finest of a Romanesque castle: round arches on small columns, framed by carved bands of zigzag and rolls.','Das Wohngebäude der Herren von Münzenberg, gebaut zwischen etwa 1156 und 1180. Seine Fenster gehören zu den schönsten einer romanischen Burg: Rundbögen auf kleinen Säulen, gerahmt von gemeißelten Bändern aus Zickzack und Rundstäben.'],()=>{
    const f=FRONT,top=(x,z)=>{const u=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];return u<12.9?27.5:u<15.3?24.5:mix(24.3,19,(u-15.3)/2.4)}
    paint(BASALT,()=>{
      wall([f.at(0),f.at(18.4),f.at(18.4,-1.4),f.at(0,-1.4)].reverse(),top,{rag:.2,step:.6,windows:[...arcade(f,[1.6,2.7],25,.8,1.75),...arcade(f,[7.45,8.5,9.55,10.6],25,.8,1.75,{double:2}),...arcade(f,[1.55,2.65],20.7,.8,1.9),...arcade(f,[7.15,8.25],20.7,.8,1.9),hole(f,10.4,19.7,1.25,3.1,'pointed'),hole(f,6.7,17,1.95,2.3,'segment'),hole(f,2.3,18,.28,.75),hole(f,11.5,18,.25,.7),hole(f,4.6,18.3,.25,.6)]})
      old('palasL',{rag:.5});old('palasW',{rag:.5})
    })
    quoins(f,0,17,27.3);loose(SAND,PLAIN,()=>{m.arch(f,10.4,19.7,22.4,.68,.3,.1,10);for(const u of [5.5,7.9])block(f,u-.22,u+.22,17,19.1,.08,-.05);m.arch(f,6.7,19.5,19.52,.72,.26,.04,10);block(f,5.5,7.9,19.1,19.45,.09,-.05);block(f,12.7,13,24.6,27.2,.25,-1.3)})
    // Holes of the beams that once carried the upper floor, on the inside of the south wall.
    loose('#35302c',PLAIN,()=>{const g=F(SOUTH.at(SOUTH.long,-.95),SOUTH.at(0,-.95));for(let i=0;i<9;i++)block(g,1.2+i*1.15,1.5+i*1.15,21.4,21.75,.03,-.02)})
    paint('#8c8f5e',()=>k.lid(PALAS,16.75),PAVING)
  })
  part(['Gate and chapel','Tor und Kapelle'],['The way into the castle led through a vaulted passage beneath the chapel, so that everyone who entered passed under the altar. The chapel was rebuilt about 1500, when the Romanesque walls got pointed windows.','Der Weg in die Burg führte durch einen gewölbten Gang unter der Kapelle, so dass jeder Eintretende unter dem Altar hindurchging. Um 1500 wurde die Kapelle umgebaut, und die romanischen Mauern erhielten Spitzbogenfenster.'],()=>{
    const f=CHAPEL;paint(RED,()=>{
      wall([f.at(0),f.at(f.long),f.at(f.long,-1.2),f.at(0,-1.2)].reverse(),(x,z)=>{const u=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];return mix(25.2,27.4,(u-1)/3)},{rag:.35,step:.7,foot:13,windows:[hole(f,4.3,13.2,3.2,7.5,'round'),hole(f,5.9,22,.5,2.7,'pointed'),hole(f,6.6,22,.5,2.7,'pointed'),hole(f,3,25,.42,1.15,'pointed'),hole(f,3.6,24.8,.42,1.5,'pointed'),hole(f,4.2,25,.42,1.15,'pointed'),hole(f,1,21.6,.45,2.2,'pointed'),hole(f,1.65,21.6,.45,2.2,'pointed')]})
      old('gateE',{rag:.4,foot:12.6});old('gateW',{rag:.4,foot:13,windows:[[-30.2,38.6,17,.9,2,'round']]})
    })
    paint(BASALT,()=>{for(const [a,b] of [[1.4,2.5],[6.1,8]])for(let i=0;i<8;i++)block(f,a,b,16.4+i*.55,16.95+i*.55,1.15-i*.13,-.05)})
    loose(SAND,PLAIN,()=>{m.arch(f,4.3,17,19.1,1.62,.34,.06,14);for(const [u,y,h] of [[5.9,22,2.7],[6.6,22,2.7],[1,21.6,2.2],[1.65,21.6,2.2]]){block(f,u-.33,u-.25,y,y+h-.45,.06,-.1);block(f,u+.25,u+.33,y,y+h-.45,.06,-.1)}block(f,5.45,7.05,24.75,24.95,.1,-.05)});quoins(f,f.long,17,21,-1)
    // The passage below.
    const g=F(...PASS);paint(BASALT,()=>{for(const o of [1.95,-1.95]){const [a,b]=[g.at(1.6,o),g.at(g.long-1,o)];line(a,b,.5,21.1,{rag:0,foot:12.6})}k.solid([g.at(1.4,2.2),g.at(g.long-1,2.2),g.at(g.long-1,-2.2),g.at(1.4,-2.2)],20.9,21.4)})
  })
  part(['Chimney','Schornstein'],['A lone chimney is all that stands to full height of a building east of the gate.','Ein einzelner Schornstein ist alles, was von einem Bau östlich des Tores noch in voller Höhe steht.'],()=>{
    paint(PALE,()=>{wall(rect(frame(-8.6,48.6,14),1.5,1.2),24.4,{rag:.1,foot:16.4});wall(rect(frame(-8.6,48.6,14),1.15,1),32.2,{rag:.08,foot:24.2,inner:[rect(frame(-8.6,48.6,14),.6,.5)]});old('garden',{rag:.3,windows:[[-3,40,17.8,.9,1.9,'round']]});old('gardenW',{rag:.4,windows:[[-17.3,42.4,17.6,.9,1.9,'round']]})});loose(SAND,PLAIN,()=>k.solid(rect(frame(-8.6,48.6,14),1.3,1.15),30.6,30.8,{holes:[rect(frame(-8.6,48.6,14),1.1,.96)]}))
  })

  /* ---- Falkenstein building ---- */
  part(['Falkenstein building','Falkensteiner Bau'],['The Gothic hall of the counts of Falkenstein, who inherited most of the castle in 1255, was built about 1290. In the top storey pairs and groups of pointed lights stand in wide niches; the gable carries its chimney on the point.','Der gotische Palas der Grafen von Falkenstein, die 1255 den größten Teil der Burg erbten, entstand um 1290. Im obersten Geschoss sitzen Paare und Gruppen spitzbogiger Fenster in breiten Nischen; der Giebel trägt auf seiner Spitze den Schornstein.'],()=>{
    const f=NORTH,I=F(f.at(0,1.15),f.at(f.long,1.15)),top=(x,z)=>{const u=(x-f.at(0)[0])*f.d[0]+(z-f.at(0)[1])*f.d[1];return u<17?27.6:mix(27.4,22.4,(u-17)/2.4)},thin=(us,y,w,h,kind='pointed')=>us.map(u=>hole(f,u,y,w,h,kind))
    paint(BASALT2,()=>{
      wall([f.at(0,.15),f.at(f.long,.15),f.at(f.long,-.35),f.at(0,-.35)].reverse(),top,{rag:.18,step:.6,windows:[...thin([4.7],23.2,.45,1.6),...thin([7.2,7.95],23.1,.48,1.75),...thin([10.4,11.1,11.8],23.1,.48,1.75),...thin([13.9,14.6,15.3],23.1,.48,1.75),...thin([18],23.1,.45,1.5),...thin([5.9,10.2,15.2],19.6,.7,1.1,'rect'),...thin([12.2],19.6,.3,1.2,'rect'),...thin([5,7.4,16.9],15.5,.5,.8,'rect'),...thin([12.2],15.4,1.2,1.4,'segment')]})
      wall([f.at(0,1.15),f.at(f.long,1.15),f.at(f.long,.15),f.at(0,.15)].reverse(),top,{rag:.18,step:.6,windows:[...thin([4.7],22.8,1.1,2.2,'rect'),...thin([7.6,11.1,14.6],22.7,2.6,2.7,'segment'),...thin([18],22.8,1.1,2,'rect'),...thin([5.9,10.2],19.3,1.6,1.7,'rect'),...thin([12.2],19.3,.8,2.1,'rect'),...thin([15.2],19.3,1.1,1.6,'rect'),...thin([5],15.2,1.8,1,'rect'),...thin([7.4],15,1.4,1.8,'segment'),...thin([12.2],14.6,2.3,2.4,'segment'),...thin([16.9],15.2,1.1,1.5,'segment')]})
      const g=GABLE,peak=(x,z)=>{const u=(x-g.at(0)[0])*g.d[0]+(z-g.at(0)[1])*g.d[1];return 33.2-Math.abs(u-5.2)*1.12},w=(u,y,a,b,kind)=>hole(g,u,y,a,b,kind)
      wall([g.at(0),g.at(g.long),g.at(g.long,-1.2),g.at(0,-1.2)].reverse(),peak,{rag:.14,step:.55,windows:[w(3.6,24.2,.4,.6),w(6.6,24.2,.4,.6),w(2,17,1.3,1.4),w(5.2,14.6,1.1,1.6,'round')]})
      wall(rect(frame(...g.at(5.2,-.65),8),1.1,1.15),35.2,{rag:.3,step:.5,foot:32,inner:[rect(frame(...g.at(5.2,-.65),8),.5,.5)]});const G=F(g.at(g.long,-1.2),g.at(0,-1.2)),c=G.long-5.2;for(let i=0;i<4;i++)block(G,c-.35-i*.06,c+.35+i*.06,23.4+i*.35,23.8+i*.35,.15+i*.14,-.05);block(G,c-.55,c+.55,24.8,32.6,.6,-.1)
      old('falkS',{rag:.45,step:.6,windows:[[-48,12,17,1,1.9,'round'],[-46.35,12.35,20.5,.42,1.7,'pointed'],[-45.75,12.45,20.5,.42,1.7,'pointed'],[-46.35,12.35,24.1,.42,1.8,'pointed'],[-45.75,12.45,24.1,.42,1.8,'pointed']]});old('falkM',{rag:.4});old('falkL',{rag:.45});old('falkE',{rag:.4})
    })
    loose('#35302c',PLAIN,()=>{for(let i=0;i<13;i++)for(const [y,o] of [[21.9,0],[18.3,.5]])block(I,2.4+i*1.25+o,2.68+i*1.25+o,y,y+.32,.02,-.05)})
    loose('#a98e78',PLAIN,()=>{for(const u of [7.6,11.1,14.6]){const c=u;for(const s of [-1.42,1.42])block(I,c+s-.14,c+s+.14,22.7,24.9,.02,-.3)}})
    loose('#8a5a48',PLAIN,()=>{const h=F([-47,12.75],[-44,13.2]);block(h,1.2,2.2,17.4,19.6,.04,-.1)})
    // The cellar before it, with its iron gate.
    paint(BASALT,()=>{wall([[-38.2,14.6],[-38.9,18.4],[-34,19.2],[-33.2,15.3]],[[-38.4,18,17.4],[-34,19,18.2],[-33.4,15.4,18.6],[-38,14.8,18.4]],{rag:.4,windows:[[-38.6,16.8,15.6,2.1,1.7,'segment','dark',.7]]})});paint('#7f8a55',()=>k.lid(HALL,14.2),PAVING)
  })

  /* ---- Outworks ---- */
  part(['Outer walls and bulwark','Zwinger und Bollwerk'],['About 1500, when guns had made the old walls useless, the south-east side got strong round towers and a wall with openings for cannon. The road runs between them to the inner gate, always under fire from above.','Um 1500, als Geschütze die alten Mauern wertlos gemacht hatten, erhielt die Südostseite starke Rundtürme und eine Mauer mit Scharten für Kanonen. Der Weg läuft dazwischen zum inneren Tor, immer von oben beschossen.'],()=>{
    const shots=(x,z,r,list)=>list.map(([a,y])=>[x+Math.sin(a/57.3)*r,z-Math.cos(a/57.3)*r,y,.8,.5,'rect','dark',1.1])
    paint(BASALT,()=>{
      for(const n of ['outN','outN2','outN3','outE','outW','link','westS','stub'])old(n,{rag:.35,step:1.5});old('south',{rag:.3,step:1.5});old('descent',{rag:.45,step:1.5})
      for(const [x,z,r,i,h] of [[-67.8,-29.8,3.4,2.4,4.2],[-28.6,-20.8,2.5,1.5,4],[40.7,2.6,2.6,1.6,4.2]])ringed(x,z,r,i,ground(x,z)+h,{rag:.4,n:20})
      ringed(-109.4,-2,7.5,5.3,11,{rag:.6,windows:shots(-109.4,-2,7.5,[[160,6],[230,6],[290,5]])});wall(arc(-110,-10.6,2.9,-108,108,12),10.6,{rag:.4});ringed(-32.2,63.2,3.3,2.2,12.8,{rag:.6,n:13,windows:shots(-32.2,63.2,3.3,[[200,9.4],[250,9.6]])})
    })
    paint(RED,()=>{
      old('bent',{rag:.18,windows:[[-14,58.6,11.2,.4,.9,'rect','dark'],[-7.6,60.6,10.6,.4,.9,'rect','dark'],[-2.4,62.4,10.6,.5,1.1,'rect']]});old('bent2',{rag:.2,windows:[[5,67.6,11.4,.5,1],[8,70.6,11.2,.5,1]]});old('inner',{rag:.3,windows:[[5.8,59.4,12.6,.5,.9]]});old('ramp',{rag:.3})
      const f=F([16.3,78.1],[41.4,67.1]);old('bastion',{rag:.15,windows:[2.6,8.4,15.2,21.6].map(u=>[...f.at(u),8.8,1,.55,'rect','dark',1])})
      ringed(13,78.9,4.5,3,15.4,{rag:.35,n:24,windows:shots(13,78.9,4.5,[[120,9.4],[175,9.2],[215,9.4],[150,12.4],[200,12.2]])});ringed(45.7,60.2,4.7,3.6,13.8,{rag:.2,n:24,windows:shots(45.7,60.2,4.7,[[60,8],[105,6.6],[150,8.4],[195,6.6]])})
      const g=GATE;wall([g.at(-.2),g.at(g.long),g.at(g.long,-1.3),g.at(-.2,-1.3)].reverse(),18.8,{rag:.2,step:.7,windows:[hole(g,3.1,ground(...g.at(3.1))-.1,2.8,3.7,'pointed'),hole(g,1.5,16.9,.85,1.1),hole(g,3.1,16.8,.35,.35),hole(g,4.7,16.9,.8,.9)]})
      const o=OUTER;wall([o.at(0),o.at(o.long),o.at(o.long,-1.1),o.at(0,-1.1)].reverse(),12.7,{rag:.2,step:.7,windows:[hole(o,2.9,ground(...o.at(2.9,.6))-.1,2.8,3.3,'round'),hole(o,1.2,10.6,.45,.8),hole(o,2.7,10.4,.7,.35)]})
      wall([[34.2,64.6],[41.6,61.2],[43,64.4],[35.4,67.8]],12.6,{rag:.05,windows:[[36.6,63.5,9.2,1,2,'rect','door',.3],[39.6,62.1,9.8,1.1,1,'rect','glass',.3]]})
    })
    frieze(GATE,0,GATE.long,16.2,{out:.3,step:.55,high:.5,ink:'#a48c72'});loose('#b08a6c',PLAIN,()=>m.arch(GATE,3.1,ground(...GATE.at(3.1)),ground(...GATE.at(3.1))+2.2,1.42,.3,.07,12))
    loose('#4d4038',WOOD,()=>{const o=OUTER,y=ground(...o.at(2.9,.6));for(const [a,b] of [[1.5,2.4],[3.3,4.3]])block(o,a,b,y,y+2.5,-.35,-.45);block(o,2.4,3.3,y+2.05,y+3,-.35,-.45)});loose('#6c675f',PLAIN,()=>{const y=ground(...OUTER.at(2.9,.6));for(let i=0;i<9;i++){const a=(10+i*20)/57.3,u=2.9-Math.cos(a)*1.55,v=y+1.85+Math.sin(a)*1.5;block(OUTER,u-.2,u+.2,v-.14,v+.16,.06,-.05)}})
    loose('#5b6164',SLATE,()=>{k.solid([[33.9,64.6],[41.7,61],[43.3,64.6],[35.3,68.1]],12.6,12.9);k.cone(45.7,60.2,3.7,.2,13.3,14.6,16)});paint('#b9b6ae',()=>k.solid([[28.8,24.6],[32,24],[34,28.4],[30.8,30]],6,13.6,{under:false}),PLAIN)
  })
  part(['Lime tree','Linde'],['An old lime tree shades the court.','Eine alte Linde beschattet den Hof.'],()=>p.tree(-1,30.6,{y:17,h:16.2,kind:'round',ink:'#4c6632'}))
  for(const [x,z] of [[-40,22],[-37,24],[-20,30],[-12,24],[8,30],[-52,18],[33,63],[20,72],[52,54]])p.person(x,z,k.roll()*360,{coat:['#4f6a86','#9a5a45','#6d7a4a','#c9a96a'][Math.floor(k.roll()*4)],y:ground(x,z)})
}

export const castle=surveyed({
  survey:170,office:'he',id:'muenzenberg',name:['Münzenberg Castle','Burg Münzenberg'],place:['Wetterau, Hesse','Wetterau, Hessen'],spot:[8.7768,50.4515],zero:220,sun:[205,44],soil:{uGrass:'#5d7440',uDry:'#7f8a55',uSoil:'#868557',uRock:'#8d8871',uTree:'#3a5230'},woods:[220,0],more,
  level:[[PASSAGE,(x,z)=>{const g=F(...PASS),[a,b]=g.at(0);return mix(13.5,17,((x-a)*g.d[0]+(z-b)*g.d[1]-1)/10)}],[HALL,14.1],[PALAS,16.7],[COURT,17.15]],clear:(x,z)=>within(COURT,x,z)||z>50&&x>-30&&within(OWN,x,z),
  look:{wall:['#e4dccb',PLASTER],trim:'#8a5f45',town:['#ece6d8','#e2d6bd','#efe9dd','#dcc9a8','#e6dcc8'],without:OWN,windows:{wide:1.05,high:1.4,every:3,story:3}},
  stages:[[1500,['Today','Heute'],['The ruin of today: two keeps, the broken halls and the bulwark, last changed about 1500.','Die heutige Ruine: zwei Bergfriede, die gebrochenen Palasbauten und das Bollwerk, zuletzt um 1500 verändert.']]],
  home:[[-17,15,30],152,24,158],
  sights:[
    [['South side with the raised blocks','Südseite mit den Buckelquadern'],[-24,18,44],196,10,74],[['Romanesque palas from the court','Romanischer Palas vom Hof'],[-37,21.8,31],24,6,19],[['Windows on columns','Fenster auf Säulen'],[-36.4,24,33],24,4,13],[['Gate below the chapel','Tor unter der Kapelle'],[-25,21,37],28,10,26],
    [['Falkenstein building','Falkensteiner Bau'],[-39,21,7],158,14,34],[['Bulwark and gates','Bollwerk und Tore'],[22,11,64],132,20,70],[['From the town','Von der Stadt'],[-22,16,14],352,10,130],[['Both keeps from the west','Beide Türme von Westen'],[-40,20,20],262,16,120],[['From above','Von oben'],[-24,14,24],180,62,150]],
  story:[
    ['Kuno von Hagen and Arnsburg, a trusted man of the Staufer kings, began the castle about the middle of the 12th century. By 1156 he called himself after it: “von Minzinberch”. The hill lies above the Wetterau, the rich plain between Frankfurt and Giessen, which the emperors wanted to hold.','Kuno von Hagen und Arnsburg, ein Vertrauter der staufischen Könige, begann die Burg um die Mitte des 12. Jahrhunderts. 1156 nannte er sich schon nach ihr: „von Minzinberch“. Der Berg liegt über der Wetterau, der reichen Ebene zwischen Frankfurt und Gießen, die die Kaiser halten wollten.'],
    ['Palas, chapel and ring wall stood by about 1180 to 1190. Then the male line of the family died out in 1255, and the castle passed to several heirs. The counts of Falkenstein got the greatest share and built the second keep and the Gothic hall about 1290.','Palas, Kapelle und Ringmauer standen um 1180 bis 1190. 1255 starb die Familie im Mannesstamm aus, und die Burg kam an mehrere Erben. Die Grafen von Falkenstein erhielten den größten Anteil und bauten um 1290 den zweiten Bergfried und den gotischen Palas.'],
    ['About 1500 a bulwark with round towers was added against guns. In the Thirty Years’ War the castle was shot to ruins. Since the 19th century the walls have been secured. Because of its two towers people call it the inkpot of the Wetterau.','Um 1500 kam ein Bollwerk mit Rundtürmen gegen Geschütze hinzu. Im Dreißigjährigen Krieg wurde die Burg zerschossen. Seit dem 19. Jahrhundert werden die Mauern gesichert. Wegen seiner zwei Türme nennt man es das Tintenfass der Wetterau.']],
  about:['The outlines of walls and towers and the heights of their broken tops come from the official survey of Hesse. Windows, arches and stonework were drawn by hand after photographs and aerial views, which were solved as cameras against the survey. Small columns are simplified; the backs of a few walls that no photograph shows are plain. The houses of the town have their real place and shape, but windows by rule.','Die Umrisse der Mauern und Türme und die Höhen ihrer gebrochenen Kronen stammen aus der amtlichen Vermessung Hessens. Fenster, Bögen und Mauerwerk sind von Hand nach Fotografien und Luftbildern gezeichnet, die als Kameras an die Vermessung angepasst wurden. Kleine Säulen sind vereinfacht, und wo kein Foto eine Wand von hinten zeigt, ist sie glatt. Die Häuser der Stadt haben ihren wahren Ort und ihre Form, Fenster aber nach Regeln.'],
  sources:[['Alle Burgen: Münzenberg (in German)','https://www.alleburgen.de/bd.php?id=14328']]
})
