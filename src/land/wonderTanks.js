import {row,mirror,german,grey} from './tanks.js'

// Vehicles of the German “Wunderwaffen” that were built once or twice, begun or only drawn, and the Goliath. Drawn as in tanks.js.
const up=[0,0,Math.PI/2]
/** The turret of the Maus: a front bent round a drum, a gun of 12.8 cm and one of 7.5 cm beside it. x is its middle, low and high its edges. */
function mouse(k,x,low,high,muzzle,{flat=false}={}){
  const {P,loft,box}=k,h=high-low,wide=y=>1.62-(y-low)/h*.42
  const side=flat?[[2.05,0],[1.45,1],[-1.75,1],[-2.05,0]]:[[1.62,0],[1.9,.16],[1.98,.36],[1.9,.58],[1.68,.8],[1.35,1],[-1.6,1],[-2.0,0]]
  k.body(side.map(([a,f])=>[x+a,low+f*h]),[[low,wide(low)],[high,wide(high)]])
  k.ring([x-.05,low-.02,0],1.62,.05,P,[Math.PI/2,0,0],56)
  const y=low+h*.42,front=x+(flat?1.75:1.86)
  k.shield([front+.1,y,.12],[.5,h*.62,1.75]);k.gun([front+.3,y,-.08],muzzle-front-.3,.105,{collar:.2,taper:.8});k.gun([front+.3,y,.62],1.35,.058,{collar:.3,taper:.85})
  k.hatch(x-.35,high,.55,.3);k.hatch(x-.35,high,-.55,.3)
  k.equip({scopes:[[x+.55,high,-.6],[x+.75,high,.35],[x-.9,high,.75]],eyes:[[x+1.1,high+.02,.95],[x+1.1,high+.02,-.95],[x-1.4,high+.02,.95],[x-1.4,high+.02,-.95]],vents:[[x+.25,high,0,.17],[x-1.2,high,0,.17]]})
  for(const s of mirror){k.turned([[0,.15],[.05,.14],[.06,.05],[.02,.03]],P,{centre:[x-.75,y+.08,s*(wide(y+.08)+.005)],turn:[0,-s*Math.PI/2,0],n:20});k.cross([x+.35,y+.12,s*(wide(y+.12)+.012)],.27,[-s*.3,0,0])}
  // Plate for the empty cases at the back
  k.turned([[0,.24],[.05,.23],[.06,0]],P,{centre:[x-1.83,y+.12,0],turn:[0,Math.PI,0],n:24});box([x-1.84,y+.46,0],[.12,.06,.3],P);loft([[-.03,.2],[.03,.2]].map(([z,w])=>[[x-1.92,y-.3,z-w],[x-1.92,y-.3,z+w],[x-1.99,y-.36,z+w],[x-1.99,y-.36,z-w]]),P)
}
export const wonderTanks={
  maus:{paint:german,draw(k){
    const {body,box,P}=k,z=1.27,wide=1.08
    k.running({z,wide,ends:[[3.72,1.0,.42],[-3.85,1.0,.42]],road:row(-3.05,2.95,12),r:.275,y:.36,overlap:true,link:.2,thick:.07,style:'steel'})
    // The hull hangs between the tracks and spreads over them, with thick side plates down to the wheels
    body([[-4.2,1.4],[-3.9,.56],[3.6,.56],[4.36,1.12],[3.9,1.45],[-4.2,1.45]],.72)
    body([[-4.52,1.75],[-4.3,1.42],[4.1,1.42],[4.52,1.62],[2.62,2.38],[-4.3,2.38]],1.835)
    for(const s of mirror){body([[-4.2,1.46],[-3.8,.62],[3.8,.62],[4.3,1.3],[4.12,1.46]],.05,P,s*1.785);for(const x of row(-3.4,3.4,7))k.stud([x,.95,s*1.835],.03,P,[0,-s*Math.PI/2,0])}
    mouse(k,-1.55,2.44,3.6,5.56)
    // Hatch and periscopes of the driver, gratings of the engine, exhausts at the sides
    k.hatch(2.2,2.39,-.42,.28);k.equip({scopes:[[2.5,2.39,.2],[2.5,2.39,-.05]],tow:[[4.5,1.35,.8],[-4.5,1.45,.8]],eyes:[[4.0,1.86,1.4],[4.0,1.86,-1.4],[-4.2,2.4,1.4],[-4.2,2.4,-1.4]],cable:[[[-3.9,2.44,1.62],[-2,2.46,1.72],[.2,2.46,1.72],[2,2.44,1.62]]],tools:[[1.2,2.44,-1.6,Math.PI/2]],jack:[[-4.5,1.95,0]]})
    for(const s of mirror){k.grille(.62,1.85,2.4,s*.85,s*1.62,9);k.grille(-4.1,-3.72,2.4,s*.35,s*1.6,4);k.cross([3.05,1.95,s*1.845],.24);k.exhaust(-.2,2.12,s*1.86,.55,.08);box([-4.56,2.05,s*1.1],[.1,.28,.5],P)}
    k.lamp(3.55,2.14,0,.1);k.mg([3.9,1.95,.55],.01)
  }},
  e100:{paint:german,draw(k){
    const {body,box,P}=k
    k.running({z:1.52,wide:1.0,ends:[[3.45,1.0,.42],[-3.55,.95,.4]],road:row(-2.75,2.65,8),r:.45,y:.54,overlap:true,link:.18,thick:.06,style:'steel'})
    body([[-4.05,1.55],[-3.7,.55],[3.35,.55],[4.36,1.2],[2.45,2.05],[-3.95,2.05]],[[.55,.98],[1.32,1.0],[1.34,2.02],[2.05,1.7]])
    // Rounded armour in front of the tracks, in pieces that could be taken off for the railway
    for(const s of mirror)for(let i=0;i<5;i++){
      const a=-3.62+i*1.45,b=a+1.4,low=x=>x<-3.3||x>3.4?1.05:.86
      k.loft([a,b].map(x=>[[x,2.0,s*1.78],[x,1.93,s*2.02],[x,1.62,s*2.2],[x,low(x),s*2.24],[x,low(x),s*2.17],[x,1.58,s*2.12],[x,1.86,s*1.96],[x,1.93,s*1.78]]),P);for(const x of [a+.18,b-.18])for(const y of [1.1,1.5])k.stud([x,y,s*2.225],.028,P,[0,-s*Math.PI/2,0])
      if(i===3)k.cross([(a+b)/2,1.33,s*2.245],.24)
    }
    mouse(k,-.35,2.1,3.33,6.68,{flat:true})
    k.hatch(1.78,2.06,-.62,.26);k.hatch(1.78,2.06,.62,.26);k.mount([3.02,1.72,.72],.16);k.mg([3.1,1.75,.72],.35)
    k.equip({scopes:[[2.2,2.06,.62],[2.2,2.06,-.62]],tow:[[4.2,1.0,.85],[-4.0,1.1,.85]],eyes:[[3.0,1.84,1.2],[3.0,1.84,-1.2]],cable:[[[-3.7,2.1,1.6],[-2.4,2.12,1.66],[.4,2.12,1.66],[2,2.1,1.55]]],tools:[[-3.0,2.1,-1.62,Math.PI/2]],jack:[[-4.05,1.35,0]],masts:[[-3.4,2.05,-1.1]]})
    for(const s of mirror){k.exhaust(-4.15,1.5,s*.42,.8,.11,true);k.grille(-3.8,-2.65,2.07,s*.35,s*1.35,8)}k.grille(-3.75,-2.7,2.07,-.3,.3,5);k.lamp(2.75,1.98,0,.1)
  }},
  ratte:{paint:grey,joint:'none',draw(k){
    const {body,box,P,bar,turned}=k,W=7,deep=2.4
    // Three tracks of 1.2 m beside each other on each side; the inner ones are only seen from the ends
    const ends=[[15.4,2.5,1.15],[-15.6,2.3,1.05]],road=row(-13.6,13.4,14)
    k.running({z:6.05,wide:1.18,ends,road,r:.93,y:1.02,overlap:false,wheelWide:.55,link:.7,thick:.16,style:'steel',arms:false})
    const line=k.hull([...ends,...road.map(x=>[x,1.02,.93])].flatMap(([x,y,r])=>Array.from({length:24},(_,i)=>[x+Math.cos(i/12*Math.PI)*(r+.13),y+Math.sin(i/12*Math.PI)*(r+.13)])))
    for(const z of [4.75,3.45])k.track(line,z,1.18,{link:.9,thick:.16,spud:.05})
    body([[-16.6,3.0],[-15.5,1.25],[14.8,1.25],[17.1,3.3],[16.2,3.9],[-16.6,3.9]],2.7)
    body([[-17.5,4.6],[-16.4,3.72],[16.3,3.72],[17.5,4.5],[14.4,6.5],[-15.6,6.5],[-17.5,5.6]],[[3.72,W],[5.3,W],[6.5,W-.75]])
    for(const s of mirror)for(let i=0;i<9;i++){const x=-13.6+i*3.4;box([x,3.35,s*(W-.12)],[3.28,1.15,.24],P);for(const a of [-1.3,1.3])k.stud([x+a,3.35,s*W],.07,P,[0,-s*Math.PI/2,0])}
    // Naval turret with two guns of 28 cm, after the triple turrets of the Scharnhorst
    const t=3.4;turned([[0,5.0],[.75,5.0],[.75,4.8]],P,{centre:[t,6.45,0],turn:up,n:64})
    k.loft([[7.2,1],[8.55,.98],[10.1,.84]].map(([y,f])=>[[5.0,-3.0],[5.0,3.0],[2.2,4.6],[-3.4,4.7],[-6.2,3.2],[-6.2,-3.2],[-3.4,-4.7],[2.2,-4.6]].map(([x,z])=>[t+x*f-(1-f)*(x>4?3.2:0),y,z*f])),P)
    for(const s of mirror){
      k.shield([t+4.85,8.55,s*1.45],[1.4,1.35,1.5]);k.gun([t+5.1,8.55,s*1.45],12.1,.26,{collar:.18,taper:.82,tilt:.035})
      // Range finder across the back of the turret
      bar([t-4.2,9.35,s*4.3],[t-4.2,9.35,s*5.5],.42,P,.36,24);turned([[0,.3],[.08,.28],[.08,0]],k.glass,{centre:[t-4.0,9.35,s*5.2],n:20})
      k.hatch(t-1.6,10.1,s*1.7,.42,.12);box([t+1.2,10.2,s*2],[.6,.22,.5],P)
    }
    // Gun of 12.8 cm in the back, guns against aircraft on the deck, exhausts
    k.shield([-17.35,5.0,0],[1.1,1.3,1.6],P,[0,Math.PI,0]);k.at([-17.7,5.0,0],[0,Math.PI,0],()=>k.gun([0,0,0],5.2,.12,{collar:.2}))
    const flak=(x,y,z,turn)=>k.at([x,y,z],[0,turn,0],()=>{turned([[0,.95],[.22,.9],[.22,0]],P,{turn:up,n:32});for(const s of mirror){box([0,.75,s*.52],[.5,1.1,.09],P);k.at([.15,1.25,s*.3],[0,0,.5],()=>{k.shield([.1,0,0],[.6,.28,.3]);bar([.3,0,0],[1.75,0,0],.035,k.iron,.026,12);bar([1.75,0,0],[1.98,0,0],.045,k.iron,.035,12);k.muzzle([1.98,0,0],.02,'burst')})}k.loft([[.55,.4],[.62,1.6]].map(([x,y])=>[[x,y,-1.0],[x,y,-.12],[x+.03,y,-.12],[x+.03,y,-1.0]]),P);k.loft([[.55,.4],[.62,1.6]].map(([x,y])=>[[x,y,.12],[x,y,1.0],[x+.03,y,1.0],[x+.03,y,.12]]),P)})
    for(const [x,z,turn] of [[-6.6,4.3,-.4],[-6.6,-4.3,.4],[-13.3,4.3,-2.3],[-13.3,-4.3,2.3]])flak(x,6.5,z,turn)
    for(const s of mirror){for(let i=0;i<3;i++){k.grille(-12.2+i*2.1,-10.6+i*2.1,6.53,s*.7,s*3,8);k.exhaust(-15.7,6.1,s*(1.2+i*1.1),1.5,.24,true)}k.mount([15.5,5.55,s*3.2],.34);k.mg([15.8,5.6,s*3.2],.9);k.cross([-2,4.9,s*(W+.01)],.95)}
    // Hatches, ladders and rails show the size of a man
    for(const s of mirror){for(let i=0;i<11;i++)bar([-9.4,.9+i*.5,s*(W+.14)],[-8.9,.9+i*.5,s*(W+.14)],.022,k.iron,.022,6);for(const x of [-9.4,-8.9])bar([x,.7,s*(W+.14)],[x,6.4,s*(W+.14)],.028,k.iron,.028,6);k.hatch(10.6,6.51,s*2.4,.42,.12);k.lamp(16.2,5.35,s*4.9,.22);k.slit(16.3,5.35,s*1.2,.9);for(let i=0;i<8;i++)bar([-15.3+i*1.1,6.5,s*6],[-15.3+i*1.1,7.5,s*6],.025,k.iron,.025,6);for(const y of [7,7.5])bar([-15.3,y,s*6],[-7.6,y,s*6],.02,k.iron,.02,6)}
  }},
  sdkfz303:{paint:['#a8926a','#6b6a45','#6d4c36'],joint:'rivet',tread:'plate',draw(k){
    const {body,box,P,bar}=k
    // Drawn three times as large and made smaller, so that links and bolts keep their proportion
    k.at([0,0,0],[],()=>k.running({z:1.095,wide:.5,ends:[[1.8,.99,.39],[-1.86,.9,.36]],road:[-1.26,-.42,.42,1.2],r:.255,y:.345,rollers:[-.15],rollerY:1.5,rollerR:.135,link:.2,thick:.06,style:'steel',arms:false}),1/3)
    // Charge in front, motor in the middle, the drum with the wire behind
    body([[-.7,.26],[-.6,.13],[.62,.13],[.74,.3],[.62,.47],[.26,.52],[.2,.6],[-.24,.6],[-.3,.5],[-.7,.46]],.265)
    for(const s of mirror){body([[-.56,.2],[.56,.2],[.62,.34],[.5,.43],[-.55,.42]],.012,P,s*.28);for(let i=0;i<9;i++)k.stud([-.5+i*.12,.4,s*.292],.008,P,[0,-s*Math.PI/2,0]);box([-.02,.585,s*.365],[.92,.008,.18],P)}
    box([.44,.505,0],[.3,.035,.4],P,[0,0,-.12]);k.hatch(.0,.6,0,.1,.02);k.grille(-.2,.14,.605,.12,.23,5);k.grille(-.2,.14,.605,-.23,-.12,5);k.exhaust(-.04,.56,.3,.26,.03)
    k.turned([[-.16,.02],[-.16,.13],[-.15,.13],[-.14,.09],[.14,.09],[.15,.13],[.16,.13],[.16,.02]],k.iron,{centre:[-.52,.5,0],turn:[0,Math.PI/2,0],n:28});k.tube([[-.6,.44,.02],[-.78,.2,.05],[-1.0,.012,.1],[-1.25,.012,-.05],[-1.42,.012,.12]],[.006,.006,.006,.006,.006],k.dark,{n:6,steps:6})
    for(const s of mirror)bar([.7,.36,s*.16],[.8,.36,s*.16],.014,k.iron);k.equip({eyes:[[.3,.6,.2],[.3,.6,-.2]]})
  }}
}
