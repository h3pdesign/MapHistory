import {row,mirror,british,soviet} from './tanks.js'
import {vickers} from './moreTanks.js'
import {early,rhomboid,holt,frameBolts,lozenge,khaki} from './earlyTanks.js'

// Prototypes, unfinished and rare tanks of the First World War, armoured cars, and the tanks between the wars. Parts of their own are in early() of earlyTanks.js.
const french=['#8a8353','#566444','#7a5638'],feldgrau=['#8a8a68','#5c5f45','#7b5a42'],naval='#7d8482',up=[0,0,Math.PI/2],side=s=>[0,-s*Math.PI/2,0]
const circle=(x,y,r,n=40)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*2*Math.PI)*r,y+Math.sin(i/n*2*Math.PI)*r])

/** A tank whose tracks run round the whole side: line of the track, its place and width, and the hull between. */
function around(k,points,{z,wide,link=.2,bolts,drive,straps=[],n=22}){
  const line=k.curve(points),xs=line.map(p=>p[0]),ys=line.map(p=>p[1]),mx=(Math.max(...xs)+Math.min(...xs))/2,my=(Math.max(...ys)+Math.min(...ys))/2,face=z+wide*.45
  k.track(line,z,wide,{link,thick:.03,spud:.04});k.slab(line.map(([x,y])=>[mx+(x-mx)*.988,my+(y-my)*.955]),z,wide*.45,{gap:.17})
  frameBolts(k,line,...bolts,n,face,drive);for(const [x,a,b] of straps)k.strap([x,a],[x,b],face+.004)
  return {line,face}
}
/** The light tanks after the Renault FT. idler and wheel: [x,y,r], rollers: their places. */
function light(k,{z,wide,idler,wheel,rollers,r=.11,link=.15,upper=[],girder}){
  const {P,steel,box}=k,line=k.hull([...circle(idler[0],idler[1],idler[2]+.03),...circle(wheel[0],wheel[1],wheel[2]+.03),...rollers.flatMap(x=>circle(x,r+.06,r+.02,12)),...upper.flatMap(([x,y])=>circle(x,y,.08,12))])
  k.track(line,z,wide,{link,thick:.03,spud:.03})
  for(const s of mirror){
    k.wheel(idler[0],idler[1],s*z,idler[2],wide*.45,'bare');k.wheel(wheel[0],wheel[1],s*z,wheel[2],wide*.5,'sprocket')
    for(const x of rollers)k.turned([[-wide*.36,0],[-wide*.36,r*1.15],[-wide*.26,r*1.15],[-wide*.24,r],[wide*.24,r],[wide*.26,r*1.15],[wide*.36,r*1.15],[wide*.36,0]],steel,{centre:[x,r+.06,s*z],turn:side(s),n:18})
    for(const [x,y] of upper){k.turned([[-wide*.3,0],[-wide*.3,.075],[wide*.3,.075],[wide*.3,0]],steel,{centre:[x,y,s*z],turn:side(s),n:14});k.bar([x,y,s*(z-wide*.7)],[x,y,s*z],.025,P)}
    if(girder){const [x0,x1,y,h]=girder;box([(x0+x1)/2,y,s*(z+wide*.42)],[x1-x0,h,.03],P);k.studs([[x0+.05,y+h*.3,s*(z+wide*.42+.015)],[x1-.05,y+h*.3,s*(z+wide*.42+.015)]],side(s),{gap:.12});for(const x of row(x0+.12,x1-.12,Math.ceil(rollers.length/2)))k.bar([x,r+.06,s*(z+wide*.42)],[x,r+.06,s*(z+wide*.42+.03)],.035,steel,.035,10)}
  }
}
/** The chassis of an armoured car: frame, springs, wheels with spokes, mudguards and lamps. rear: 1 or 2 tyres on each side behind. */
function car(k,{front,back,r,z,w=.13,rear=1,guard=true,steps=true,style='spoke'}){
  const {box,bar,P,steel,iron,tube}=k,y=r
  for(const s of mirror){
    k.wheel(front,y,s*z,r,w,style);for(let i=0;i<rear;i++)k.wheel(back,y,s*(z+(i-(rear-1)*.5)*(w+.03)),r,w,style)
    box([(front+back)/2,y+.14,s*.42],[front-back+1.0,.12,.07],P)
    for(const x of [front,back])for(let i=0;i<4;i++)tube([[x-.46+i*.07,y+.1-i*.0,s*(z-.2)],[x,y-.05+i*.016,s*(z-.2)],[x+.46-i*.07,y+.1,s*(z-.2)]],[.012,.012,.012],steel,{n:4,steps:3})
    if(guard)for(const [x,a,b,wide] of [[front,.15,2.75,w+.12],[back,.35,2.9,(w+.03)*rear+.08]]){const l=Array.from({length:12},(_,i)=>{const q=a+(b-a)*i/11;return [x+Math.cos(q)*(r+.07),y+Math.sin(q)*(r+.07)]});k.loft([-.5,.5].map(q=>[...l,...l.toReversed().map(([u,v])=>[x+(u-x)*.965,y+(v-y)*.965])].map(([u,v])=>[u,v,s*(z+.01)+q*wide])),P)}
    if(steps)box([(front+back)/2,y-.02,s*(z-.02)],[front-back-r*2.3,.03,.26],P)
  }
  for(const x of [front,back])bar([x,y,-z],[x,y,z],.045,iron);k.ball([back,y,0],[.15,.15,.13],iron);bar([back,y,0],[front-.7,y+.1,0],.03,iron)
}
/** A round or many-sided turret with rivets, from a plan in a circle. */
const drum=(k,x,z,y0,y1,r,{n=28,top=.96}={})=>{k.turned([[0,r],[y1-y0-.05,r*top],[y1-y0,r*top-.06],[y1-y0,0]],k.P,{centre:[x,y0,z],turn:up,n});for(const h of [.06,y1-y0-.09])for(let i=0;i<22;i++){const a=i/11*Math.PI,q=r*(1-(1-top)*h/(y1-y0));k.stud([x+Math.cos(a)*q,y0+h,z+Math.sin(a)*q],.013,k.P,[0,-a,0])}}

export const earlyTanks2={
  'little-willie':{joint:'rivet',tread:'plate',paint:'#6b6f60',draw(base){
    const k=early(base),{box,bar,P,steel,flap}=k,{face}=around(k,[[-2.45,.14],[-1.2,.06],[1.2,.06],[2.35,.16],[2.78,.5],[2.75,.86],[2.35,1.02],[0,1.05],[-2.2,1.02],[-2.68,.84],[-2.72,.48]],{z:1.12,wide:.5,bolts:[-2.3,2.3],drive:[-2.3,.58,.26],straps:[[-1.2,.25,.95],[.2,.25,.95],[1.5,.25,.95]]})
    // The high box of boiler plate, with a ring where the turret was to stand
    k.shell([[2.62,[[.6,.84],[2.36,.84],[2.4,.82]]],[.9,[[.5,.86],[2.36,.86],[2.4,.84]]],[-.9,[[.5,.86],[2.36,.86],[2.4,.84]]],[-2.65,[[.6,.84],[2.36,.84],[2.4,.82]]]])
    for(const s of mirror){box([0,1.12,s*(face-.06)],[4.6,.03,.42],P);for(const x of [-1.75,0,1.75])k.strap([x,1.18],[x,2.32],.865,[s]);flap([1.35,2.02,s*.87],[.3,.16],s);k.hook(2.66,.8,s*.55)}
    for(const s of mirror)flap([2.625,2.02,s*.4],[.46,.24]);k.door([-2.655,1.45,0],[.72,1.15],'back');k.turned([[0,.7],[.05,.7],[.05,.62],[0,.62]],P,{centre:[.2,2.4,0],turn:up,n:36});k.turned([[0,.62],[.02,.6],[.02,0]],P,{centre:[.2,2.4,0],turn:up,n:36});k.exhaust(-1.8,2.46,.35,1.1,.07);k.louvre([-1.6,2.405,-.3],[1.0,.5],'top',6)
    for(const s of mirror){k.wheel(-4.35,.7,s*.62,.7,.1,'bare');bar([-4.35,.7,s*.5],[-2.6,.85,s*.42],.05,P);k.spring(-3.4,.82,1.25,s*.42,.05,5);bar([-3.4,1.25,s*.42],[-2.62,1.45,s*.42],.03,steel)}bar([-4.35,.7,-.72],[-4.35,.7,.72],.05,steel);box([-3.5,.78,0],[.12,.12,.9],P)
  }},
  'gun-carrier':{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{box,bar,P,iron,steel,wood,flap}=k,{face}=around(k,[[-3.9,.18],[-2.2,.06],[1.6,.06],[2.9,.22],[3.75,.74],[4.05,1.22],[3.9,1.56],[3.4,1.7],[1.4,1.6],[-1.5,1.42],[-3.6,1.22],[-4.12,.95],[-4.18,.52]],{z:.94,wide:.52,bolts:[-3.6,2.8],drive:[-3.6,.72,.32],n:28,straps:[[-2.4,.25,1.2],[-.9,.25,1.3],[.7,.25,1.42],[2.2,.32,1.52]]})
    // Low hull with a cab for the driver on the left track and one for the brakesman on the right, the bed for the gun between them
    k.body([[-4.0,.55],[-3.7,.4],[2.4,.4],[3.0,.8],[2.9,.95],[-.2,.95],[-.4,1.35],[-3.9,1.2]],.69);for(const s of mirror){k.body([[1.75,1.55],[2.9,1.6],[2.86,2.24],[2.76,2.3],[1.85,2.3],[1.75,2.22]],.3,P,s*.94);flap([2.88,2.06,s*.94],[.4,.18]);flap([2.3,2.04,s*1.245],[.34,.16],s);k.hatch(2.3,2.3,s*.94,.18)}
    k.body([[-3.8,1.2],[-.5,1.34],[-.5,1.95],[-.62,2.05],[-3.3,1.9],[-3.8,1.7]],.95);for(const s of mirror){k.strap([-2.2,1.25],[-2.2,1.92],.955,[s]);k.door([-1.2,1.62,s*.953],[.5,.5],s);k.louvre([-2.95,1.55,s*.953],[.8,.36],s,5)}k.exhaust(-2.0,2.08,.0,1.5,.09)
    // The 60-pounder rides on its carriage, wheels off and hung on the sides
    k.gun([.05,1.62,0],3.7,.105,{look:iron,tilt:0,collar:.35,taper:.72});box([.35,1.45,0],[1.7,.14,.34],P);k.at([.55,1.86,0],[],()=>k.turned([[-.9,0],[-.9,.1],[.9,.1],[.9,0]],P));k.shield([.0,1.62,0],[.36,.4,.36]);for(const s of mirror){box([.6,1.18,s*.42],[2.3,.42,.05],P);k.wheel(-.05,1.42,s*(face+.14),.72,.2,'bare');bar([-.05,1.42,s*(face-.1)],[-.05,1.42,s*(face+.24)],.06,steel)}
    bar([-4.3,.8,-.62],[-4.3,.8,.62],.05,steel);k.hook(3.05,.82,.4);k.hook(3.05,.82,-.4);k.equip({tools:[[-2.6,1.98,.4,1.57]],cable:[[[2.6,1.0,.5],[1.4,1.0,.6],[.4,1.0,.55]]],boxes:[[1.5,1.08,0,.6,.24,.5]]})
  }},
  mark8:{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{box,P,flap,ballGun,drumGun,tower,studs,door}=k,z=1.05,{face}=around(k,[[-4.1,.16],[-2.0,.06],[1.7,.06],[3.1,.24],[4.2,.95],[4.95,1.75],[5.18,2.2],[4.98,2.5],[4.4,2.6],[2.2,2.55],[-.6,2.36],[-3.4,2.0],[-4.75,1.62],[-5.12,1.2],[-5.05,.68],[-4.7,.32]],{z,wide:.66,link:.24,bolts:[-4.2,3.5],drive:[-4.5,1.0,.4],n:32,straps:[[-3.4,.3,1.85],[-2.2,.25,2.0],[1.55,.25,2.4],[2.7,.3,2.45],[3.8,.85,2.45]]})
    k.body([[-4.5,.8],[-4.1,.45],[3.0,.45],[3.9,1.1],[3.85,1.6],[3.3,2.15],[-3.9,2.0],[-4.5,1.6]],.74)
    // The long raised deck with its lookout, machine guns all round
    k.shell([[2.95,[[1.9,1.02],[2.5,1.02],[2.76,.9]]],[-1.45,[[1.9,1.02],[2.5,1.02],[2.76,.9]]],[-1.7,[[1.9,.95],[2.46,.95],[2.62,.8]]]]);tower([[2.0,.3],[1.7,.62],[-.1,.62],[-.4,.3]],2.74,3.12,P,{top:.92})
    for(const s of mirror){flap([1.98,2.95,s*.16],[.26,.16]);for(const x of [.1,.85,1.6])flap([x,2.95,s*.6],[.4,.15],s);flap([2.955,2.3,s*.18],[.3,.18]);ballGun([2.96,2.26,s*.66],'x',{r:.12,long:.5,jacket:.045});ballGun([-.9,2.26,s*1.02],s,{r:.12,long:.5,jacket:.045})}ballGun([-1.7,2.26,0],'back',{r:.12,long:.5,jacket:.045});k.hatch(.8,3.12,0,.28)
    for(const s of mirror){tower([[1.25,.02],[1.15,.42],[-.55,.46],[-.95,.05]],.95,1.9,P,{top:1,z:s*face});drumGun([1.0,1.42,s*(face+.16)],.4,.84,{long:1.05,yaw:.08,s});flap([.1,1.62,s*(face+.44)],[.28,.16],s);door([-1.5,1.42,s*face],[.6,.95],s);k.louvre([-3.0,1.5,s*(face+.004)],[.8,.5],s,6);k.exhaust(-2.9,2.24,s*.42,1.6,.09);k.hook(3.95,1.2,s*.5)}
    k.louvre([-3.0,2.08,0],[1.1,.5],'top',7);k.equip({cable:[[[-1.9,2.12,.6],[-2.8,2.06,.68],[-3.8,1.98,.55]]]})
  }},
  mark9:{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{P,flap,ballGun,door,louvre}=k,{face}=around(k,[[-3.9,.16],[-2.0,.06],[1.8,.06],[3.1,.24],[4.1,.92],[4.72,1.62],[4.86,2.02],[4.68,2.3],[4.1,2.4],[1.8,2.4],[-1.0,2.36],[-3.6,2.2],[-4.55,1.85],[-4.85,1.4],[-4.82,.85],[-4.5,.38]],{z:1.0,wide:.52,bolts:[-4.0,3.4],drive:[-4.3,1.1,.38],n:30,straps:[[-3.3,.28,2.1],[-.1,.25,2.28],[2.95,.3,2.3]]})
    k.body([[-4.4,.85],[-4.0,.45],[2.9,.45],[3.8,1.1],[3.9,1.7],[3.6,2.26],[-3.6,2.2],[-4.4,1.9]],.75);k.body([[2.5,2.2],[3.7,2.2],[3.66,2.56],[3.55,2.64],[2.58,2.64],[2.5,2.56]],.68)
    for(const s of mirror){flap([3.69,2.42,s*.38],[.42,.22]);flap([3.1,2.44,s*.68],[.34,.16],s);for(const x of [-1.85,1.45]){k.turned([[0,.5],[.02,.5],[.02,0]],P,{centre:[x,1.42,s*face],turn:side(s),n:30});door([x,1.36,s*(face+.01)],[.62,1.12],s)}for(const x of [-2.75,-.95,.55,2.35])flap([x,1.72,s*face],[.22,.14],s);k.hook(3.95,1.35,s*.5)}
    ballGun([3.7,2.36,0],'x',{r:.09,long:.45});ballGun([-4.4,1.6,0],'back',{r:.09,long:.45});louvre([-.6,2.31,0],[1.6,.7],'top',9);for(const x of [-2.6,1.4])k.hatch(x,2.26,0,.3);k.exhaust(-1.9,2.34,.5,1.8,.08)
    for(const s of mirror){k.box([-.4,2.62,s*.7],[6.0,.05,.05],P);for(const x of [-3.2,-1.2,.8,2.4])k.bar([x,2.3,s*.7],[x,2.62,s*.7],.02,P)}
  }},
  'medium-b':{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{box,P,flap,ballGun,tower,louvre,door}=k,{face}=around(k,[[-2.8,.16],[-1.4,.06],[1.2,.06],[2.2,.22],[3.0,.8],[3.42,1.3],[3.45,1.62],[3.2,1.86],[2.6,1.92],[.6,1.86],[-1.6,1.62],[-3.0,1.35],[-3.42,1.0],[-3.4,.58]],{z:1.08,wide:.53,link:.18,bolts:[-2.9,2.4],drive:[-2.95,.8,.32],straps:[[-2.1,.25,1.5],[1.75,.25,1.8]]})
    k.body([[-3.1,.7],[-2.8,.42],[2.0,.42],[2.75,1.0],[2.7,1.5],[2.4,1.72],[-3.0,1.42]],.82);tower([[2.05,.55],[1.85,.8],[-.55,.8],[-.75,.55]],1.62,2.42,P,{top:.98});k.body([[-.4,2.4],[1.7,2.4],[1.6,2.58],[-.3,2.58]],.62)
    flap([2.05,2.16,-.22],[.36,.2]);ballGun([2.05,2.05,.22],'x',{r:.13});for(const s of mirror){ballGun([1.1,2.05,s*.795],s,{r:.13});ballGun([.05,2.05,s*.795],s,{r:.13});door([-.2,1.2,s*face],[.55,.72],s);box([-.2,1.72,s*(face-.03)],[.9,.05,.24],P);k.hook(2.85,1.1,s*.45)}ballGun([-.74,2.05,0],'back',{r:.13});k.hatch(.7,2.58,0,.26)
    louvre([-1.7,1.66,0],[1.4,1.0],'top',9,.12);for(const s of mirror)k.exhaust(-1.6,1.82,s*.7,1.2,.06)
  }},
  'medium-c':{joint:'rivet',tread:'plate',paint:khaki,draw(base){
    const k=early(base),{box,P,flap,ballGun,louvre,door}=k,{face}=around(k,[[-3.3,.16],[-1.6,.06],[1.4,.06],[2.6,.24],[3.4,.86],[3.9,1.42],[3.96,1.76],[3.7,2.02],[3.0,2.08],[.7,2.02],[-2.0,1.76],[-3.5,1.45],[-3.95,1.08],[-3.92,.6]],{z:1.01,wide:.52,link:.19,bolts:[-3.4,2.8],drive:[-3.45,.85,.34],n:26,straps:[[-2.5,.25,1.62],[-.9,.25,1.8],[2.1,.25,1.95]]})
    k.body([[-3.6,.75],[-3.2,.42],[2.3,.42],[3.15,1.05],[3.15,1.5],[2.7,1.95],[-.8,1.98],[-3.5,1.6]],.75)
    // High cab in front, the commander's round lookout above it
    k.shell([[2.6,[[1.85,.8],[2.42,.8],[2.52,.72]]],[-.45,[[1.85,.8],[2.42,.8],[2.52,.72]]]]);k.cupola(.9,2.52,0,.42,.38);flap([2.605,2.22,-.24],[.36,.2]);ballGun([2.605,2.12,.24],'x',{r:.13});for(const s of mirror){for(const x of [1.75,.3])ballGun([x,2.16,s*.8],s,{r:.13});flap([1.05,2.26,s*.8],[.3,.14],s);door([.2,1.25,s*face],[.55,.78],s);k.hook(3.2,1.15,s*.45)}ballGun([-.45,2.18,0],'back',{r:.13})
    louvre([-1.9,1.85,0],[1.7,1.0],'top',10,.12);for(const s of mirror)k.exhaust(-1.9,1.98,s*.62,1.5,.07);box([-3.72,1.15,0],[.3,.55,1.2],P)
  }},
  skeleton:{joint:'rivet',tread:'plate',paint:'#5d6247',draw(base){
    const k=early(base),{box,bar,P,iron,flap,steel}=k,line=k.curve([[-3.1,.14],[-1.5,.06],[1.2,.06],[2.4,.22],[3.35,.95],[3.78,1.55],[3.75,1.9],[3.4,2.1],[2.6,2.12],[.4,1.98],[-2.0,1.66],[-3.3,1.38],[-3.72,1.0],[-3.65,.5]])
    k.track(line,1.13,.3,{link:.18,thick:.03,spud:.035})
    // Nothing but iron pipes join the two tracks
    for(const s of mirror){
      for(const [q,z] of [[.965,1.02],[.965,1.24]]){const l=line.filter((_,i)=>i%3===0).map(([x,y])=>[x*q,1.09+(y-1.09)*.9]);l.forEach((p,i)=>bar([...p,s*z],[...l[(i+1)%l.length],s*z],.035,P,.035,8))}
      for(const x of row(-3.0,2.4,18)){const y=.06+Math.max(0,x-1.2)**2*.3;k.turned([[-.1,0],[-.1,.075],[.1,.075],[.1,0]],steel,{centre:[x,y+.12,s*1.13],turn:side(s),n:12})}
      k.wheel(-3.25,.88,s*1.13,.38,.16,'sprocket');k.wheel(3.2,1.62,s*1.13,.34,.16,'bare')
      const up1=[[-2.6,1.42],[-1.2,1.72],[.6,1.92],[2.3,2.0]];for(const [x,y] of up1){bar([x,.24,s*1.02],[x,y,s*1.02],.03,P,.03,8);bar([x+.7,.24,s*1.02],[x,y,s*1.02],.022,P,.022,8)}
    }
    for(const [x,y] of [[-3.0,.5],[-2.6,1.42],[-1.4,.3],[-1.2,1.72],[.6,1.92],[1.3,.3],[2.3,2.0],[2.9,.95]])bar([x,y,-1.02],[x,y,1.02],.04,P,.04,10)
    for(const s of mirror){bar([-2.6,1.42,s*.62],[2.3,2.0,s*.62],.035,P);bar([-1.4,.3,s*.62],[1.3,.3,s*.62],.035,P);bar([-2.6,1.42,s*1.02],[-1.2,1.72,-s*1.02],.022,P)}
    // The small armoured box for two men, two engines and one gun
    k.shell([[1.35,[[.5,.55],[1.75,.6],[1.95,.5]]],[-1.35,[[.5,.55],[1.75,.6],[1.95,.5]]]]);drum(k,.55,0,1.95,2.72,.48);k.turned([[0,.3],[.12,.28],[.16,0]],P,{centre:[.55,2.72,0],turn:up,n:26});k.ballGun([1.0,2.38,0],'x',{r:.12,long:.5,jacket:.045});flap([1.36,1.55,0],[.5,.22]);for(const s of mirror){k.louvre([-.7,1.25,s*.58],[.8,.6],s,7);k.door([.55,1.15,s*.58],[.5,.8],s);k.exhaust(-1.0,2.0,s*.35,.8,.05)}
  }},
  ford3ton:{joint:'rivet',tread:'plate',paint:'#5d6247',draw(base){
    const k=early(base),{box,bar,P,flap}=k
    light(k,{z:.66,wide:.26,idler:[1.28,.62,.36],wheel:[-1.4,.6,.36],rollers:row(-.95,.75,6),r:.12,girder:[-1.05,.86,.34,.16],upper:[[0,.98]]})
    k.shell([[1.55,[[.62,.3],[.8,.3],[.86,.26]]],[1.02,[[.36,.42],[.9,.42],[1.02,.4]]],[.86,[[.34,.45],[1.32,.45],[1.38,.42]]],[-.25,[[.34,.45],[1.32,.45],[1.38,.42]]],[-.5,[[.34,.45],[1.16,.45],[1.24,.42]]],[-1.75,[[.6,.42],[.92,.42],[1.0,.36]]]])
    k.ballGun([.96,1.16,-.2],'x',{r:.11,long:.45,jacket:.04});flap([.9,1.22,.2],[.3,.16]);for(const s of mirror){k.cupola(.32,1.36,s*.22,.17,.2);flap([.35,1.18,s*.45],[.24,.12],s);k.louvre([-.95,.95,s*.44],[.6,.24],s,5);bar([-1.6,.75,s*.25],[-2.3,.35,s*.25],.03,P);k.hook(1.58,.7,s*.16)}k.loft([[-2.05,.36],[-2.35,.28],[-2.5,.36]].map(([x,y])=>[[x,y,-.36],[x,y+.02,-.36],[x,y+.02,.36],[x,y,.36]]),P)
    k.door([-.02,1.385,0],[.5,.5],'top');k.louvre([-1.1,1.12,0],[.7,.5],'top',6,.18);k.exhaust(-1.0,1.24,.36,.8,.05);k.equip({tools:[[-.4,1.1,-.62,1.57]]})
  }},
  'holt-electric':{joint:'rivet',tread:'plate',paint:'#5d6247',draw(base){
    const k=early(base),{box,P,iron,flap,ballGun,tower}=k
    holt(k,{z:1.0,wide:.42,front:[1.95,.6,.38],rear:[-1.95,.6,.38],rollers:row(-1.35,1.35,10),r:.1,y:.18,link:.2,girder:[[-1.5,-.55],[-.45,.45],[.55,1.5]]})
    k.shell([[2.5,[[.95,.6],[1.3,.66],[1.5,.6]]],[1.85,[[.55,.74],[1.55,.8],[2.3,.66]]],[-1.9,[[.55,.74],[1.55,.8],[2.3,.66]]],[-2.5,[[.9,.66],[1.55,.72],[1.9,.6]]]])
    k.shield([2.42,1.22,0],[.3,.42,.5]);k.gun([2.5,1.22,0],.5,.06,{look:iron,tilt:0,collar:.4});for(const s of mirror){tower([[.55,.02],[.4,.5],[-.4,.5],[-.55,.02]],1.18,1.98,P,{top:.98,z:s*.78});ballGun([.12,1.62,s*1.265],s,{r:.12,long:.5,jacket:.045});flap([-.22,1.72,s*1.27],[.2,.12],s);flap([2.0,2.02,s*.36],[.34,.16],'x',.75);k.louvre([-1.4,1.42,s*.79],[.8,.4],s,6);k.hook(2.5,1.02,s*.4)}
    k.door([-2.45,1.4,0],[.7,.8],'back',-.2);k.hatch(.7,2.3,0,.3);k.louvre([-1.1,2.305,0],[1.1,.8],'top',8);k.exhaust(-1.2,2.36,.45,1.0,.06)
  }},
  'tsar-tank':{joint:'rivet',tread:'plate',paint:'#6a6b5c',draw(base){
    const k=early(base),{box,bar,P,steel,iron,ballGun,tower,studs}=k,R=4.5,Z=3.7
    for(const s of mirror)k.at([0,R+.02,s*Z],side(s),()=>{
      k.turned([[-.26,R-.06],[-.26,R],[.26,R],[.26,R-.06],[.06,R-.1],[.06,R-.42],[-.06,R-.42],[-.06,R-.1]],P,{n:96});k.turned([[-.5,0],[-.5,.5],[-.42,.62],[.42,.62],[.5,.5],[.5,0]],P,{n:32})
      for(let i=0;i<48;i++){const a=i/24*Math.PI,b=a+(i%2?.42:-.42);bar([i%2?.34:-.34,Math.sin(b)*.58,Math.cos(b)*.58],[0,Math.sin(a)*(R-.4),Math.cos(a)*(R-.4)],.032,steel,.032,6)}
      for(let i=0;i<72;i++){const a=i/36*Math.PI;k.at([0,Math.sin(a)*R,Math.cos(a)*R],[Math.PI/2-a,0,0],()=>box([0,.02,0],[.56,.05,.07],iron))}
    })
    // The body between the wheels, an engine at each side that drove the rim with a wheel of rubber
    k.shell([[1.75,[[3.6,.9],[4.6,1.6],[5.6,1.2]]],[.6,[[3.0,1.7],[4.6,2.6],[6.2,1.9]]],[-1.2,[[3.0,1.7],[4.6,2.6],[6.2,1.9]]],[-2.3,[[3.4,.8],[4.6,1.3],[5.4,.9]]]],{gap:.28});bar([0,R,-Z],[0,R,Z],.26,P,.26,18)
    drum(k,-.2,0,6.2,7.3,1.35,{n:36});drum(k,-.2,0,7.3,8.1,.85,{n:32});k.turned([[0,.8],[.18,.6],[.26,.25],[.28,0]],P,{centre:[-.2,8.1,0],turn:up,n:30});drum(k,-.1,0,2.0,3.05,.85,{n:32})
    for(const s of mirror){k.at([.0,5.2,s*2.45],[],()=>{});ballGun([1.1,6.75,s*.4],'x',{r:.2,long:.75,jacket:.055});ballGun([.6,4.6,s*(Z+.52)],'x',{r:.2,long:.8,jacket:.055});box([.25,4.6,s*(Z+.62)],[.7,.8,.5],P);for(const e of [-.7,.0,.7])k.flap([e*.8,5.4,s*2.28],[.4,.2],s,0);k.wheel(-1.9,6.35,s*3.0,.42,.2,'disc');k.wheel(-1.9,6.35,s*3.3,.42,.2,'disc');bar([-1.9,6.35,s*1.6],[-1.9,6.35,s*3.35],.07,steel);box([-1.6,6.0,s*2.2],[1.1,.7,.9],P);k.exhaust(-1.6,6.42,s*2.4,.8,.08)}
    ballGun([.72,2.5,0],'x',{r:.18,long:.7,jacket:.055})
    // The long tail to its three small rollers, with ladders
    for(const s of mirror){bar([-1.8,4.7,s*.95],[-11.6,1.35,s*.35],.11,P);bar([-1.8,3.5,s*.8],[-11.6,.95,s*.35],.09,P);for(let i=0;i<9;i++){const f=i/9,g=(i+.5)/9,p=(q,a)=>[-1.8-9.8*q,a?4.7-3.35*q:3.5-2.55*q,s*(a?.95-.6*q:.8-.45*q)];bar(p(f,1),p(g,0),.035,P,.035,6);bar(p(g,0),p((i+1)/9,1),.035,P,.035,6)}}
    for(let i=0;i<10;i++){const f=i/10;bar([-1.8-9.8*f,4.7-3.35*f,-.95+.6*f],[-1.8-9.8*f,4.7-3.35*f,.95-.6*f],.035,P,.035,6)}
    for(const z of [-.62,0,.62])k.turned([[-.26,0],[-.26,.75],[.26,.75],[.26,0]].map(([a,b])=>[a,b]),P,{centre:[-12.1,.77,z],turn:side(1),n:36});bar([-12.1,.77,-1.0],[-12.1,.77,1.0],.08,steel);for(const s of mirror){box([-11.9,.9,s*.95],[.8,.14,.08],P);bar([-11.55,1.1,s*.35],[-12.0,.9,s*.95],.06,P)}
  }},
  lk2:{joint:'rivet',tread:'plate',paint:feldgrau,draw(base){
    const k=early(base),{box,P,iron,flap,dark,tower,door,louvre}=k,{face}=around(k,[[-2.0,.14],[-1.0,.06],[1.0,.06],[1.95,.2],[2.42,.56],[2.45,.86],[2.15,1.08],[1.3,1.14],[-1.2,1.1],[-2.15,1.0],[-2.48,.76],[-2.42,.38]],{z:.85,wide:.27,link:.14,bolts:[-1.9,1.9],n:20,drive:[-2.1,.62,.24]})
    for(const s of mirror){for(const x of row(-1.45,1.55,5)){k.loft([face,face+.012].map(z=>[[x-.22,.86],[x+.2,.92],[x+.14,.58],[x-.16,.52]].map(([a,b])=>[a,b,s*z])),dark);k.bar([x-.24,.87,s*(face+.012)],[x+.22,.93,s*(face+.012)],.014,P,.014,6)}box([0,1.2,s*.86],[4.4,.02,.3],P)}
    // Engine under a bonnet in front, the crew in the high box behind
    k.shell([[2.4,[[.6,.5],[1.3,.5],[1.42,.42]]],[.35,[[.42,.68],[1.42,.68],[1.6,.5]]],[-2.3,[[.42,.68],[1.0,.68],[1.1,.6]]]]);louvre([2.405,.98,0],[.8,.55],'x',6);for(const s of mirror){louvre([1.35,1.2,s*.605],[1.1,.24],s,7);k.exhaust(.3,1.32,s*.82,1.5,.05);k.hook(2.42,.7,s*.4)}
    tower([[.42,.52],[.3,.74],[-1.55,.74],[-1.8,.5]],1.05,2.28,P,{top:.94});tower([[-.2,.3],[-.35,.48],[-1.05,.48],[-1.2,.3]],2.28,2.49,P,{top:.9});flap([.4,2.02,-.3],[.34,.18]);k.shield([.42,1.72,.12],[.24,.44,.44]);k.gun([.5,1.72,.12],.95,.05,{look:iron,tilt:0,collar:.4});for(const s of mirror){door([-.95,1.55,s*.735],[.55,.8],s);flap([-.25,1.96,s*.71],[.28,.14],s);k.cross([-1.35,1.55,s*.735],.0001)}k.cross([-.35,1.5,.74],.18);k.cross([-.35,1.5,-.74],.18);k.hatch(-.7,2.49,0,.22);door([-1.76,1.6,0],[.6,.75],'back')
  }},
  a7vu:{joint:'rivet',tread:'plate',paint:feldgrau,draw(base){
    const k=early(base),{box,P,iron,flap,ballGun,drumGun,tower,louvre,door}=k,{face}=around(k,[[-3.3,.14],[-1.8,.06],[1.4,.06],[2.7,.22],[3.6,.86],[4.12,1.5],[4.12,1.95],[3.8,2.28],[3.0,2.36],[.6,2.3],[-2.2,2.06],[-3.6,1.78],[-4.1,1.38],[-4.1,.72]],{z:1.32,wide:.5,bolts:[-3.4,2.8],drive:[-3.55,1.0,.4],n:26,straps:[[-2.6,.25,1.95],[1.9,.25,2.22],[2.9,.5,2.24]]})
    k.shell([[3.35,[[1.0,1.06],[1.6,1.06],[1.95,1.06]]],[2.6,[[.45,1.06],[1.6,1.06],[2.5,.95]]],[-2.9,[[.45,1.06],[1.6,1.06],[2.26,.95]]],[-3.7,[[.85,1.06],[1.5,1.06],[1.8,1.0]]]])
    tower([[1.5,.6],[1.4,.72],[-.3,.72],[-.45,.6]],2.38,3.2,P,{top:.94});for(const s of mirror){flap([1.47,2.96,s*.32],[.4,.18]);for(const x of [.1,.95])flap([x,2.96,s*.7],[.4,.18],s);flap([-.42,2.96,s*.32],[.4,.18],'back');ballGun([3.02,2.18,s*.6],'x',{r:.12,long:.5,jacket:.05})}k.hatch(.5,3.2,0,.3)
    for(const s of mirror){tower([[1.15,.02],[1.0,.72],[-.85,.72],[-1.35,.05]],.85,1.85,P,{top:1,z:s*face});drumGun([.86,1.35,s*(face+.36)],.44,.9,{long:.95,yaw:.08,s});ballGun([-1.1,1.4,s*(face+.45)],s,{r:.11,long:.5,jacket:.05,yaw:s*.5});flap([.0,1.55,s*(face+.72)],[.28,.16],s);k.cross([-1.95,1.15,s*(face+.006)],.32);k.hook(3.4,1.15,s*.6);k.exhaust(-1.9,2.42,s*.6,1.6,.08)}
    louvre([-1.7,2.44,0],[1.6,.8],'top',10,.05);door([-3.72,1.35,0],[.7,.7],'back')
  }},
  'k-wagen':{joint:'rivet',tread:'plate',paint:feldgrau,draw(base){
    const k=early(base),{box,P,flap,ballGun,drumGun,louvre,door,strap}=k,{face}=around(k,[[-5.5,.2],[-3.4,.06],[3.0,.06],[4.7,.3],[5.9,1.05],[6.42,1.65],[6.42,2.15],[6.05,2.55],[5.2,2.68],[0,2.68],[-5.0,2.6],[-6.1,2.35],[-6.48,1.85],[-6.45,.95]],{z:1.55,wide:.78,link:.3,bolts:[-5.6,4.9],drive:[-5.75,1.3,.52],n:40,straps:row(-4.6,4.6,7).filter(x=>Math.abs(x)>2).map(x=>[x,.3,2.55])})
    k.shell([[5.6,[[1.2,1.15],[1.9,1.15],[2.2,1.1]]],[4.4,[[.5,1.15],[2.2,1.15],[2.85,1.05]]],[-5.2,[[.5,1.15],[2.2,1.15],[2.85,1.05]]],[-6.0,[[1.0,1.15],[1.9,1.15],[2.4,1.1]]]],{gap:.24})
    // Four sections could be taken apart for the railway: wide straps show the joints
    for(const x of [2.6,-.4,-3.0]){box([x,2.862,0],[.2,.02,2.1],P);for(const e of mirror)k.studs([[x+e*.07,2.872,-1.0],[x+e*.07,2.872,1.0]],up,{gap:.14})}
    for(const s of mirror){
      k.tower([[2.1,.05],[1.75,1.02],[-1.75,1.02],[-2.1,.05]],.75,2.35,P,{top:1,z:s*face});drumGun([1.5,1.55,s*(face+.55)],.5,1.3,{long:1.25,bore:.0385,yaw:.1,s});k.at([-1.5,0,0],[0,Math.PI,0],()=>drumGun([0,1.55,-s*(face+.55)],.5,1.3,{long:1.25,bore:.0385,yaw:.1,s:-s}))
      for(const x of [-.8,.8])strap([x,.8],[x,2.3],face+1.024,[s]);ballGun([0,1.55,s*(face+1.02)],s,{r:.14,long:.55,jacket:.05});flap([-.45,1.95,s*(face+1.02)],[.3,.16],s);flap([.45,1.95,s*(face+1.02)],[.3,.16],s);door([2.75,1.4,s*face],[.7,1.1],s);ballGun([5.15,2.32,s*.62],'x',{r:.14,long:.55,jacket:.05});flap([5.05,2.62,s*.62],[.34,.16],'x',.7);k.hook(5.7,1.4,s*.6);k.turned([[-1.0,0],[-1.0,.16],[-.95,.2],[.95,.2],[1.0,.16],[1.0,0]],k.rust,{centre:[-3.7,3.05,s*.55],n:20})
    }
    k.cupola(1.4,2.86,0,.5,.34);k.hatch(3.4,2.86,.5,.32);k.hatch(3.4,2.86,-.5,.32);louvre([-1.7,2.865,0],[1.7,1.5],'top',10);louvre([-4.6,2.865,0],[.8,1.5],'top',5);ballGun([-6.0,1.8,0],'back',{r:.14,long:.55,jacket:.05})
  }},
  char2c:{joint:'rivet',tread:'plate',paint:french,draw(base){
    const k=early(base),{box,P,iron,flap,ballGun,tower,louvre,door,strap}=k,{face}=around(k,[[-4.3,.18],[-2.4,.06],[2.2,.06],[3.6,.26],[4.6,1.0],[5.1,1.62],[5.08,2.02],[4.7,2.26],[3.8,2.3],[0,2.22],[-3.6,2.0],[-4.75,1.72],[-5.12,1.3],[-5.05,.65]],{z:1.12,wide:.7,link:.24,bolts:[-4.4,3.9],drive:[-4.5,1.0,.42],n:40})
    for(const s of mirror){for(const x of row(-3.6,3.2,8)){strap([x,.35],[x,1.98],face+.004,[s])}box([-.2,1.98,s*(face+.02)],[8.6,.06,.05],P);k.studs([[-3.9,.72,s*(face+.003)],[3.6,.72,s*(face+.003)]],side(s),{gap:.2})}
    k.shell([[4.35,[[1.1,.76],[1.7,.76],[1.9,.72]]],[3.6,[[.5,.76],[2.2,.8],[2.55,.72]]],[-3.6,[[.5,.76],[2.2,.8],[2.5,.72]]],[-4.9,[[1.0,.76],[1.6,.76],[1.8,.7]]]])
    // The big turret for the 75 mm gun, the lookout with its slotted drum, and the small turret at the back
    drum(k,1.75,0,2.5,3.45,1.02,{n:36,top:.9});k.shield([2.72,2.98,0],[.3,.5,.6]);k.gun([2.82,2.98,0],1.55,.058,{look:iron,tilt:0,collar:.4});drum(k,1.35,.0,3.45,3.85,.42,{n:28});k.turned([[0,.4],[.14,.34],[.2,0]],P,{centre:[1.35,3.85,0],turn:up,n:28});for(let i=0;i<10;i++){const a=i/5*Math.PI;box([1.35+Math.cos(a)*.41,3.68,Math.sin(a)*.41],[.02,.16,.03],k.dark,[0,-a,0])}
    drum(k,-3.05,0,2.44,3.05,.58,{n:30});ballGun([-3.62,2.76,0],'back',{r:.12,long:.5});k.cupola(-3.05,3.05,0,.26,.22);ballGun([4.0,2.12,0],'x',{r:.13,long:.5});flap([3.65,2.36,-.42],[.4,.2],'x',.5);for(const s of mirror){ballGun([2.95,2.32,s*.8],s,{r:.12,long:.5});flap([1.9,3.1,s*.97],[.24,.14],s);k.exhaust(-1.6,2.62,s*.55,2.2,.1);k.hook(4.4,1.4,s*.45);door([.4,2.36,s*.79],[.55,.28],s)}
    louvre([-.4,2.525,0],[1.3,.9],'top',8);louvre([-2.0,2.51,0],[1.0,.9],'top',6);door([-4.88,1.4,0],[.7,.6],'back')
  }},
  fiat2000:{joint:'rivet',tread:'plate',paint:['#76704f','#5c6141'],draw(base){
    const k=early(base),{box,P,iron,flap,ballGun,strap,door,louvre}=k
    holt(k,{z:1.12,wide:.45,front:[2.85,.72,.42],rear:[-2.85,.72,.42],rollers:row(-2.2,2.2,10),r:.17,y:.25,link:.2,girder:[[-2.4,-1.3],[-1.15,-.05],[.1,1.2],[1.3,2.4]]});for(const s of mirror)box([0,1.02,s*1.38],[5.6,.42,.03],P)
    k.shell([[3.68,[[1.2,1.3],[1.72,1.36],[2.0,1.3]]],[3.1,[[.62,1.36],[1.9,1.5],[2.95,1.16]]],[-3.1,[[.62,1.36],[1.9,1.5],[2.95,1.16]]],[-3.68,[[1.2,1.3],[1.72,1.36],[2.0,1.3]]]],{gap:.18})
    // A dome that turns, with a short 65 mm gun
    k.turned([[0,1.06],[.12,1.06],[.3,1.0],[.55,.82],[.76,.52],[.84,.22],[.85,0]],P,{centre:[.55,2.95,0],turn:up,n:40});for(let i=0;i<26;i++){const a=i/13*Math.PI;k.stud([.55+Math.cos(a)*1.06,3.0,Math.sin(a)*1.06],.017,P,[0,-a,0])}k.shield([1.5,3.24,0],[.26,.34,.36]);k.gun([1.58,3.24,0],.8,.046,{look:iron,tilt:0,collar:.4})
    const slope=.31;for(const s of mirror){for(const x of [-2.55,2.55])ballGun([x,2.2,s*1.41],s,{r:.15,long:.55,jacket:.05});ballGun([0,2.2,s*1.41],s,{r:.15,long:.55,jacket:.05});for(const x of [-1.3,1.3]){strap([x,.68],[x,1.84],1.46,[s]);flap([x,2.42,s*1.335],[.3,.16],s)}k.hook(3.7,1.45,s*.6);flap([3.32,2.5,s*.5],[.44,.22],'x',.5)}ballGun([-3.48,2.2,0],'back',{r:.15,long:.55,jacket:.05});door([1.95,1.4,1.45],[.7,1.05],1);door([-1.95,1.4,-1.45],[.7,1.05],-1);louvre([-2.0,2.955,0],[1.4,1.4],'top',9);for(const s of mirror)k.exhaust(-1.6,3.05,s*.85,1.6,.08)
  }},
  fiat3000:{joint:'rivet',tread:'plate',paint:['#6d6f4c','#59623f'],draw(base){
    const k=early(base),{box,bar,P,flap,tower,louvre,door}=k
    light(k,{z:.66,wide:.3,idler:[1.2,.78,.48],wheel:[-1.45,.62,.36],rollers:row(-1.05,.62,8),r:.1,girder:[-1.15,.72,.36,.2],upper:[[-.8,1.1],[-.35,1.15],[.1,1.2]]})
    k.shell([[1.55,[[.6,.32],[.84,.32],[.9,.28]]],[.94,[[.4,.46],[.98,.46],[1.1,.44]]],[.86,[[.38,.46],[1.42,.46],[1.5,.44]]],[-.45,[[.38,.5],[1.42,.5],[1.5,.48]]],[-1.6,[[.45,.48],[1.12,.48],[1.22,.44]]],[-1.8,[[.7,.44],[1.0,.44],[1.05,.4]]]])
    tower([[.62,.26],[.3,.56],[-.36,.56],[-.64,.26]],1.5,2.02,P,{top:.9});k.turned([[0,.2],[.08,.2],[.14,.12],[.16,0]],P,{centre:[-.05,2.02,0],turn:up,n:26});k.shield([.58,1.78,0],[.16,.26,.44]);for(const z of [-.08,.08])k.at([.62,1.78,z],[],()=>{bar([0,0,0],[.36,0,0],.03,k.iron,.03,12);bar([.36,0,0],[.56,0,0],.012,k.iron);k.muzzle([.56,0,0],.008,'mg')})
    for(const s of mirror){flap([.89,1.3,s*.2],[.3,.16]);door([1.25,.98,s*.18],[.3,.45],'x',1.2);louvre([-1.0,1.08,s*.495],[.55,.22],s,5);flap([0,1.82,s*.54],[.2,.08],s);bar([-1.7,.75,s*.3],[-2.25,.42,s*.3],.03,P);k.hook(1.58,.68,s*.2)}k.loft([[-2.0,.42],[-2.3,.33],[-2.48,.44]].map(([x,y])=>[[x,y,-.4],[x,y+.02,-.4],[x,y+.02,.4],[x,y,.4]]),P);k.exhaust(-1.1,1.34,-.5,.7,.075);louvre([-1.05,1.375,0],[.8,.6],'top',6,.23)
  }},
  t18:{joint:'rivet',tread:'plate',paint:[soviet,'#465231'],draw(base){
    const k=early(base),{box,bar,P,steel,flap,tower,louvre,star}=k
    light(k,{z:.73,wide:.3,idler:[1.38,.72,.32],wheel:[-1.5,.68,.33],rollers:row(-1.02,1.05,7),r:.13,link:.11,upper:[[-.85,1.02],[-.1,1.04],[.6,1.03]]})
    // Upright springs in their sleeves, one over each pair of rollers
    for(const s of mirror){for(const x of [-.85,-.15,.55]){bar([x,.44,s*.62],[x,.92,s*.62],.07,P,.07,16);box([x,.32,s*.73],[.5,.14,.26],P);k.stud([x,.32,s*.865],.03,steel,side(s))}bar([1.05,.3,s*.62],[.82,.8,s*.62],.05,P);box([0,1.2,s*.74],[3.7,.02,.32],P)}
    k.shell([[1.72,[[.62,.34],[.8,.34],[.86,.3]]],[1.05,[[.36,.42],[1.02,.44],[1.1,.42]]],[.78,[[.36,.44],[1.38,.5],[1.46,.48]]],[-.45,[[.36,.44],[1.38,.56],[1.46,.54]]],[-1.75,[[.45,.44],[1.2,.52],[1.26,.5]]]])
    tower([[.62,.32],[.32,.56],[-.36,.56],[-.66,.32]],1.46,1.94,P,{top:.94});k.turned([[0,.22],[.08,.22],[.13,.13],[.15,0]],P,{centre:[-.12,1.94,0],turn:up,n:26});box([-.74,1.7,0],[.24,.34,.7],P);k.shield([.5,1.7,.24],[.16,.28,.3]);k.gun([.56,1.7,.22],.55,.034,{look:k.iron,tilt:0,collar:.4});k.ballGun([.48,1.72,-.24],'x',{r:.09,long:.4,jacket:.03})
    flap([.94,1.28,0],[.5,.2],'x',.35);k.door([1.3,1.0,0],[.55,.45],'x',1.1);louvre([-1.15,1.375,0],[.9,.7],'top',7,.15);for(const s of mirror){flap([-.02,1.76,s*.545],[.22,.08],s);star([-.95,1.28,s*.555],.1,'#b3282d');k.lamp(1.5,1.02,s*.28,.07);bar([-1.7,.85,s*.3],[-2.35,.45,s*.3],.03,P);k.hook(1.74,.7,s*.2)}k.loft([[-2.1,.44],[-2.4,.35],[-2.6,.46]].map(([x,y])=>[[x,y,-.42],[x,y+.02,-.42],[x,y+.02,.42],[x,y,.42]]),P);k.exhaust(-1.3,1.36,-.62,.7,.06);k.equip({tools:[[-.9,1.23,.76,1.57]]})
  }},
  'vickers-medium':{joint:'rivet',tread:'plate',paint:british,draw(base){
    const k=early(base),{box,bar,P,iron,steel,flap,ballGun,louvre,door,strap}=k
    light(k,{z:1.12,wide:.34,idler:[2.15,.7,.3],wheel:[-2.1,.68,.3],rollers:row(-1.72,1.72,12),r:.11,link:.13,upper:[[-1.3,.98],[-.4,.99],[.5,.99],[1.4,.98]]});k.slab([[-1.95,.34],[1.95,.34],[2.1,.62],[1.95,.86],[-1.95,.86],[-2.1,.62]],1.3,.012,{gap:.14})
    for(const s of mirror){for(const x of row(-1.55,1.55,6)){box([x,.6,s*1.316],[.26,.34,.02],P);k.stud([x,.68,s*1.328],.025,steel,side(s));k.stud([x,.5,s*1.328],.025,steel,side(s))}box([0,1.08,s*1.12],[5.0,.022,.42],P);for(const [x,e] of [[2.6,-1],[-2.6,1]])box([x,1.02,s*1.12],[.26,.02,.42],P,[0,0,e*.5])}
    k.shell([[2.62,[[.7,.66],[1.1,.66],[1.25,.62]]],[2.2,[[.42,.8],[1.25,.84],[1.5,.78]]],[1.1,[[.38,.84],[1.3,.95],[1.62,.9]]],[1.0,[[.38,.84],[1.82,1.06],[1.94,1.0]]],[-2.35,[[.38,.84],[1.82,1.06],[1.94,1.0]]],[-2.55,[[.7,.84],[1.7,1.04],[1.8,.98]]]])
    // Driver on the right beside the engine, his head under a small dome
    k.turned([[0,.3],[.3,.3],[.42,.24],[.48,0]],P,{centre:[1.4,1.55,.5],turn:up,n:30});flap([1.69,1.76,.5],[.3,.12]);louvre([1.8,1.6,-.3],[.7,.75],'top',7,-.1);k.exhaust(-.2,1.42,-1.12,2.8,.06)
    k.tower([[.92,.5],[.5,.94],[-.75,.94],[-1.05,.6]],1.94,2.4,P);k.tower([[.92,.5],[.5,.94],[-.75,.94],[-1.05,.6]],2.4,2.66,P,{top:.76});k.shield([.9,2.2,0],[.24,.36,.6]);k.gun([1.0,2.2,0],1.35,.036,{collar:.2,look:iron});ballGun([-.92,2.2,.4],'back',{r:.11,long:.4});for(const s of mirror){ballGun([-.35,1.55,s*1.03],s,{r:.12,long:.45,jacket:.045});flap([.3,2.26,s*.92],[.26,.1],s);door([-1.35,1.45,s*1.035],[.55,.72],s);strap([.45,1.12],[.45,1.8],1.03,[s]);k.lamp(2.5,1.42,s*.62,.1);k.hook(2.65,.85,s*.4)}k.cupola(-.15,2.66,0,.32,.24);door([-2.56,1.3,0],[.8,.75],'back')
    k.equip({tools:[[-1.9,1.1,1.14,1.57]],bins:[[1.7,1.2,1.12,.9,.2,.34],[1.7,1.2,-1.12,.9,.2,.34]],rolls:[[-2.68,1.95,0,1.6,.12]],cable:[[[2.0,1.12,1.24],[.6,1.11,1.26],[-.8,1.11,1.24]]],pots:[[.55,2.35,.86]]})
  }},
  vickers6ton:{joint:'rivet',paint:british,draw(k){
    vickers(k);const {P}=k
    for(const s of mirror){drum(k,.15,s*.5,1.48,2.02,.44,{n:32});k.at([.15,1.78,s*.5],[],()=>{k.shield([.42,0,0],[.12,.22,.24]);k.bar([.46,0,0],[.86,0,0],.045,k.iron,.045,16);k.bar([.86,0,0],[.98,0,0],.012,k.iron);k.muzzle([.98,0,0],.008,'mg');k.box([.44,.1,.17],[.02,.05,.1],k.dark)});k.hatch(.05,2.02,s*.5,.24,.04);k.lamp(1.75,1.1,s*.5,.09)}k.box([.62,1.62,0],[.3,.3,.3],P);k.slit(.78,1.66,0,.2)
    k.bar([-2.35,1.0,-.65],[-2.35,1.0,.65],.09,k.rust);k.equip({tow:[[2.25,.62,.55],[-2.25,.7,.55]],tools:[[1.4,1.12,1.03,1.5]],bins:[[-1.0,1.22,1.05,.7,.2,.26]],jack:[[-1.7,1.18,-1.05]],rolls:[[-1.1,1.45,0,1.3,.11]],cable:[[[-1.8,1.2,-1.02],[-.8,1.14,-1.1],[.5,1.14,-1.1],[1.6,1.14,-1.0]]]})
  }},
  independent:{joint:'rivet',paint:british,draw(base){
    const k=early(base),{box,P,iron,steel,flap,ballGun,louvre,door,strap,cast,round}=k
    light(k,{z:1.12,wide:.36,idler:[3.25,.82,.38],wheel:[-3.25,.78,.38],rollers:row(-2.45,2.45,8),r:.27,link:.14,upper:row(-2.2,2.2,5).map(x=>[x,1.16])});for(const s of mirror){box([0,.72,s*1.31],[5.6,.4,.025],P);k.studs([[-2.7,.86,s*1.324],[2.7,.86,s*1.324]],side(s));for(const x of row(-2.45,2.45,8))k.stud([x,.62,s*1.324],.04,steel,side(s));box([0,1.3,s*1.12],[7.2,.022,.42],P)}
    k.shell([[3.75,[[.9,.8],[1.2,.8],[1.3,.76]]],[3.1,[[.45,.85],[1.3,.9],[1.62,.86]]],[2.2,[[.42,.85],[1.4,1.0],[1.86,.96]]],[-3.4,[[.42,.85],[1.4,1.0],[1.7,.96]]],[-3.75,[[.8,.85],[1.4,.95],[1.55,.9]]]])
    // One gun turret in the middle, a small one for a machine gun at each corner
    k.tower([[1.0,.5],[.55,1.02],[-.7,1.02],[-1.1,.55]],1.84,2.5,P,{top:.88});k.shield([.96,2.18,0],[.24,.38,.6]);k.gun([1.05,2.18,0],1.4,.036,{collar:.2,look:iron});k.cupola(-.25,2.5,.38,.3,.22);k.cupola(-.35,2.5,-.42,.22,.14)
    for(const [x,y] of [[1.72,1.86],[-1.75,1.76]])for(const s of mirror){drum(k,x,s*.62,y,y+.44,.38,{n:28});k.turned([[0,.3],[.08,.24],[.1,0]],P,{centre:[x,y+.44,s*.62],turn:up,n:26});ballGun([x+(x>0?.36:-.36),y+.24,s*.62],x>0?'x':'back',{r:.1,long:.45,jacket:.045})}
    k.tower([[.3,.2],[.2,.28],[-.2,.28],[-.3,.2]].map(([x,z])=>[x+2.75,z]),1.7,2.02,P,{top:.9});flap([3.04,1.88,0],[.3,.14]);for(const s of mirror){door([2.55,1.0,s*.9],[.6,.5],s);louvre([-2.75,1.46,s*.985],[.8,.3],s,5);k.exhaust(-1.6,1.4,s*1.14,2.4,.08);k.hook(3.76,1.02,s*.45);k.lamp(3.4,1.6,s*.6,.1);strap([.9,1.42],[.9,1.8],.985,[s])}
    louvre([-2.75,1.76,0],[1.1,.7],'top',8);k.equip({tools:[[.6,1.33,1.12,1.57]],bins:[[1.9,1.42,1.12,.9,.2,.32],[1.9,1.42,-1.12,.9,.2,.32]],rolls:[[-1.35,2.1,0,1.5,.12]],masts:[[-.95,2.4,-.5]]})
  }},
  'carden-loyd':{joint:'rivet',paint:british,draw(base){
    const k=early(base),{box,bar,P,flap,steel}=k
    light(k,{z:.76,wide:.15,idler:[-1.0,.36,.19],wheel:[1.02,.42,.22],rollers:[-.6,-.22,.16,.54],r:.13,link:.05});for(const s of mirror){box([-.03,.32,s*.86],[1.45,.09,.03],P);box([0,.63,s*.76],[1.7,.05,.1],k.wood);for(const x of [-.41,.35])box([x,.26,s*.86],[.5,.05,.025],steel);bar([1.02,.42,-.7],[1.02,.42,.7],.06,P)}
    k.shell([[1.2,[[.38,.4],[.6,.42],[.66,.4]]],[.85,[[.26,.6],[.72,.62],[.8,.6]]],[-1.1,[[.26,.6],[.72,.62],[.78,.6]]],[-1.2,[[.4,.6],[.68,.62],[.72,.6]]]])
    // Open above: a wall of plates round the driver and the gunner, the engine between them
    for(const s of mirror){box([-.2,.98,s*.6],[1.3,.44,.014],P);k.studs([[-.8,.82,s*.608],[.4,.82,s*.608]],side(s),{gap:.1});k.studs([[-.8,1.15,s*.608],[.4,1.15,s*.608]],side(s),{gap:.1})}box([.45,.98,0],[.014,.44,1.2],P,[0,0,.12]);box([-.85,.98,0],[.014,.44,1.2],P);k.studs([[.43,1.12,-.55],[.43,1.12,.55]],[0,0,0],{gap:.1});flap([.45,1.08,-.32],[.3,.12],'x',.12);box([-.35,.86,0],[.8,.3,.34],P);k.louvre([-.35,1.015,0],[.6,.26],'top',5)
    k.at([.42,1.12,.28],[],()=>{bar([-.3,0,0],[.12,0,0],.045,k.iron);bar([.12,0,0],[.66,0,0],.052,k.iron,.052,16);bar([.66,0,0],[.76,0,0],.016,k.iron);k.muzzle([.76,0,0],.008,'mg');box([-.05,-.07,0],[.24,.06,.09],P)});for(const s of mirror){box([-.55,.86,s*.36],[.3,.08,.3],k.canvas);k.lamp(.9,.95,s*.4,.06);k.hook(1.2,.5,s*.25);k.equip({bins:[[-1.0,.88,s*.38,.24,.2,.4]]})}k.exhaust(-.2,.72,-.7,.9,.035)
  }},
  christie1931:{joint:'rivet',tread:'plate',paint:'#5d6247',draw(base){
    const k=early(base),{box,bar,P,iron,flap,ballGun,louvre}=k
    k.running({z:.97,wide:.26,ends:[[2.35,.62,.3],[-2.35,.62,.32]],road:[-1.62,-.68,.28,1.3],r:.41,y:.46,style:'disc',link:.24,sprocket:1})
    k.shell([[2.72,[[.66,.16],[.76,.16],[.82,.12]]],[1.35,[[.42,.55],[1.0,.7],[1.22,.6]]],[1.0,[[.38,.78],[1.12,.8],[1.45,.62]]],[-2.4,[[.38,.78],[1.12,.8],[1.4,.62]]],[-2.6,[[.6,.78],[1.02,.8],[1.2,.64]]]])
    for(const s of mirror){box([-.35,.72,s*.83],[4.0,.5,.02],P);box([-.1,1.08,s*.98],[4.9,.02,.3],P);k.studs([[-2.2,1.0,s*.842],[1.5,1.0,s*.842]],side(s));bar([2.35,.62,0],[2.35,.62,s*.95],.045,P);k.lamp(1.5,1.22,s*.55,.08);k.hook(2.45,.72,s*.3);k.exhaust(-2.1,1.2,s*.62,.7,.05)}
    flap([1.32,1.3,0],[.46,.18],'x',.4);k.door([1.75,1.08,0],[.62,.5],'x',1.2);drum(k,.35,0,1.43,2.0,.6,{n:36,top:.95});k.turned([[0,.52],[.1,.44],[.2,.22],[.22,0]],P,{centre:[.35,2.0,0],turn:up,n:32});k.shield([.92,1.74,.06],[.16,.3,.42]);k.gun([1.0,1.74,.0],1.25,.03,{collar:.12});k.mg([1.0,1.74,.17],.4)
    louvre([-1.4,1.43,0],[1.8,.9],'top',12);k.equip({tools:[[-1.3,1.11,.98,1.57]],bins:[[-1.9,1.2,-.98,.8,.2,.26]],cable:[[[1.6,1.12,-.98],[.4,1.11,-1.0],[-1.0,1.11,-.98]]]})
  }},
  'rolls-royce':{joint:'rivet',paint:naval,draw(base){
    const k=early(base),{box,bar,P,flap,door,louvre,studs,wood}=k
    car(k,{front:1.65,back:-1.55,r:.45,z:.72,w:.13,rear:2,style:'spoke'})
    // Bonnet with the armoured doors of the radiator, the driver's body, the flat bed behind
    k.shell([[2.22,[[.68,.36],[1.24,.36],[1.36,.24]]],[.98,[[.62,.44],[1.32,.46],[1.48,.32]]]]);for(const s of mirror){door([2.225,.98,s*.18],[.33,.52],'x');louvre([1.58,1.02,s*.415],[.9,.3],s,6)}
    k.shell([[1.0,[[.6,.5],[1.42,.52],[1.52,.44]]],[.62,[[.6,.62],[1.55,.64],[1.62,.6]]],[-1.02,[[.6,.62],[1.55,.64],[1.62,.6]]]]);flap([.8,1.6,-.24],[.42,.18],'x',.9);flap([.8,1.6,.24],[.42,.18],'x',.9);for(const s of mirror){door([.05,1.1,s*.635],[.55,.78],s);box([-1.65,.82,s*.56],[1.3,.36,.03],wood);box([-1.65,.7,s*.62],[1.25,.3,.24],wood)}box([-1.65,.66,0],[1.35,.05,1.15],wood);box([-2.28,.82,0],[.04,.36,1.15],wood)
    // The turret with its bevelled top and the water-cooled Vickers gun
    drum(k,-.25,0,1.62,2.08,.66,{n:40,top:1});k.turned([[0,.66],[.3,.42],[.32,0]],P,{centre:[-.25,2.06,0],turn:up,n:40});box([.4,1.84,0],[.06,.28,.26],P);k.at([.42,1.84,0],[],()=>{bar([0,0,0],[.52,0,0],.05,k.iron,.05,18);bar([.52,0,0],[.64,0,0],.02,k.iron);k.muzzle([.64,0,0],.008,'mg')});k.hatch(-.35,2.37,0,.24);for(const s of mirror){flap([-.25,1.9,s*.655],[.16,.06],s);k.lamp(2.05,1.05,s*.5,.11);bar([2.2,.55,s*.4],[2.4,.55,s*.4],.03,P)}
    k.wheel(-1.05,1.0,.86,.42,.12,'spoke');k.equip({cans:[[-1.35,.95,-.2],[-1.35,.95,.2]],bins:[[-1.95,.86,0,.4,.3,.9]],tools:[[-1.7,1.03,-.62]]})
  }},
  'lanchester-car':{joint:'rivet',paint:naval,draw(base){
    const k=early(base),{box,bar,P,flap,door,louvre}=k
    car(k,{front:1.62,back:-1.62,r:.45,z:.73,w:.13,rear:2,style:'spoke'})
    // The engine sat between the two men in front, so the nose is short and slopes
    k.shell([[2.2,[[.62,.42],[.92,.42],[1.0,.36]]],[1.3,[[.6,.5],[1.32,.56],[1.42,.5]]],[.75,[[.6,.62],[1.55,.64],[1.62,.6]]],[-1.0,[[.6,.62],[1.55,.64],[1.62,.6]]],[-1.15,[[.6,.62],[1.2,.62],[1.25,.58]]],[-2.3,[[.62,.62],[1.12,.62],[1.18,.58]]]]);for(const s of mirror){flap([1.0,1.53,s*.27],[.42,.2],'x',1.15);door([.1,1.1,s*.635],[.55,.8],s);louvre([1.75,.92,s*.47],[.6,.2],s,4);k.lamp(1.95,1.2,s*.42,.1);bar([2.15,.55,s*.4],[2.38,.55,s*.4],.03,P);k.strap([-1.6,.68],[-1.6,1.1],.624,[s])}louvre([1.78,1.24,0],[.6,.6],'top',5,-.48)
    k.turned([[0,.62],[.42,.5],[.46,.42],[.46,0]],P,{centre:[-.3,1.62,0],turn:up,n:40});for(let i=0;i<24;i++){const a=i/12*Math.PI;k.stud([-.3+Math.cos(a)*.605,1.68,Math.sin(a)*.605],.013,P,[0,-a,0])}box([.24,1.86,0],[.12,.26,.24],P);k.at([.3,1.86,0],[],()=>{bar([0,0,0],[.52,0,0],.05,k.iron,.05,18);bar([.52,0,0],[.64,0,0],.02,k.iron);k.muzzle([.64,0,0],.008,'mg')});k.hatch(-.38,2.08,0,.24)
    k.wheel(-.95,1.0,.86,.42,.12,'spoke');k.equip({bins:[[-1.75,1.28,0,.8,.2,.8]],rolls:[[-2.2,1.3,0,.9,.1]]})
  }},
  'austin-car':{joint:'rivet',paint:'#5f6b4c',draw(base){
    const k=early(base),{box,bar,P,flap,door,louvre}=k
    car(k,{front:1.55,back:-1.55,r:.48,z:.76,w:.14,rear:2,style:'spoke'})
    k.shell([[2.18,[[.7,.32],[1.4,.34],[1.48,.26]]],[.95,[[.62,.42],[1.42,.46],[1.56,.34]]]]);for(const s of mirror){door([2.185,1.08,s*.17],[.31,.62],'x');louvre([1.55,1.08,s*.4],[.9,.34],s,7);k.lamp(1.95,1.62,s*.0,.09)}
    k.shell([[.98,[[.6,.5],[1.5,.6],[1.62,.55]]],[.72,[[.6,.7],[1.62,.8],[1.95,.72]]],[-.1,[[.6,.7],[1.62,.86],[2.0,.76]]],[-1.6,[[.6,.7],[1.62,.86],[1.8,.76]]],[-2.35,[[.7,.55],[1.3,.62],[1.42,.52]]]]);for(const s of mirror){flap([.84,1.8,s*.34],[.4,.2],'x',.35);door([.3,1.14,s*.76],[.55,.85],s,0);flap([-1.0,1.72,s*.84],[.24,.12],s)}
    // Two turrets, set askew so that both guns could fire ahead
    for(const [x,s] of [[-.35,1],[-.95,-1]]){drum(k,x,s*.42,1.88,2.62,.42,{n:32,top:1});k.turned([[0,.42],[.14,.28],[.17,0]],P,{centre:[x,2.62,s*.42],turn:up,n:32});for(const e of mirror)box([x+.5,2.32,s*.42+e*.13],[.42,.34,.02],P);k.at([x+.4,2.32,s*.42],[],()=>{bar([0,0,0],[.6,0,0],.05,k.iron,.05,18);bar([.6,0,0],[.7,0,0],.02,k.iron);k.muzzle([.7,0,0],.008,'mg')});k.star([x-.0,2.25,s*.845],.1,'#b3282d')}
    flap([-2.0,1.52,0],[.4,.18],'back');k.equip({tools:[[-1.7,.9,.73]],bins:[[-2.45,.95,0,.2,.35,.7]]})
  }},
  ehrhardt:{joint:'rivet',paint:feldgrau,draw(base){
    const k=early(base),{box,bar,P,flap,door,louvre,ballGun}=k
    car(k,{front:1.7,back:-1.75,r:.5,z:.8,w:.16,rear:2,style:'disc'})
    k.shell([[2.42,[[.7,.34],[1.42,.36],[1.52,.28]]],[1.02,[[.64,.46],[1.52,.5],[1.66,.38]]]]);louvre([2.425,1.08,0],[.56,.62],'x',7);for(const s of mirror){louvre([1.72,1.12,s*.435],[1.0,.36],s,8);k.lamp(2.2,1.62,s*.3,.1)}
    k.shell([[1.05,[[.62,.6],[1.6,.66],[1.7,.6]]],[.8,[[.62,.8],[1.62,.86],[2.22,.72]]],[-2.1,[[.62,.8],[1.62,.86],[2.22,.72]]],[-2.4,[[.8,.74],[1.6,.8],[2.1,.68]]]]);for(const s of mirror){flap([.93,1.96,s*.34],[.42,.22],'x',.35);door([-.1,1.18,s*.835],[.62,.95],s,0);for(const x of [.4,-1.7])flap([x,1.92,s*.8],[.26,.14],s);ballGun([-1.0,1.78,s*.83],s,{r:.12,long:.5,jacket:.05});k.cross([-1.35,1.25,s*.842],.24)}
    drum(k,-.7,0,2.2,2.72,.64,{n:36,top:.94});k.turned([[0,.56],[.1,.42],[.13,0]],P,{centre:[-.7,2.72,0],turn:up,n:36});ballGun([-.1,2.46,0],'x',{r:.13,long:.5,jacket:.05});ballGun([-2.36,1.72,0],'back',{r:.12,long:.5,jacket:.05});k.hatch(-.8,2.85,0,.24);k.equip({tools:[[-1.75,1.02,.86]],masts:[]})
  }}
}
