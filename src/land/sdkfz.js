import {row,mirror,german,grey} from './tanks.js'
import {tyre,guard} from './newTanks.js'
import {early} from './earlyTanks.js'

// German half-tracks and armoured cars of the Second World War by their Sd.Kfz. numbers. Kinds share one chassis: tractor(), carrier(), light() and eight().
const up=[0,0,Math.PI/2],yellow=['#b09a63','#5f6a44','#6f4a34'],side=s=>[0,-s*Math.PI/2,0]
export const metal=draw=>base=>draw(early(base))

/** Walls of plate, open above: half plans [x,z] from front to back at the foot and at the top, the same number of corners. Each corner may have its own height as [x,z,y]. back: false leaves the rear open. */
export function walls(k,low,high,y0,y1,{thick=.03,floor=y0+.02,back=true}={}){
  const all=h=>[...h,...h.toReversed().filter(p=>p[1]>.001).map(([x,z,y])=>[x,-z,y])],a=all(low),b=all(high),mx=(low[0][0]+low.at(-1)[0])/2,inn=([x,z,y],d)=>[x+Math.sign(mx-x)*thick,d,z-Math.sign(z)*thick]
  a.forEach((p,i)=>{
    if(!back&&i===low.length-1)return
    const j=(i+1)%a.length,q=a[j],P0=p[2]??y0,Q0=q[2]??y0,P1=b[i][2]??y1,Q1=b[j][2]??y1
    k.loft([[[p[0],P0,p[1]],[q[0],Q0,q[1]],inn(q,Q0),inn(p,P0)],[[b[i][0],P1,b[i][1]],[b[j][0],Q1,b[j][1]],inn(b[j],Q1),inn(b[i],P1)]],k.P)
    k.seam([p[0],P0,p[1]],[b[i][0],P1,b[i][1]])
  })
  if(floor!==false)k.tower(low.map(([x,z])=>[mx+(x-mx)*.97,z*.97]),floor-.03,floor,k.dark,{top:1})
}
/** Benches along both sides of an open room, and rifles in their racks. */
export function benches(k,x0,x1,y,z,rifles=0){
  for(const s of mirror){k.box([(x0+x1)/2,y,s*z],[x1-x0,.05,.34],k.wood);k.box([(x0+x1)/2,y+.035,s*z],[x1-x0-.03,.05,.31],k.canvas);for(const x of row(x0+.1,x1-.1,4))k.box([x,y-.12,s*(z-.12)],[.03,.24,.03],k.P)
    for(let i=0;i<rifles;i++){const x=x0+.25+i*.2;k.bar([x,y+.1,s*(z+.2)],[x,y+.42,s*(z+.2)],.018,k.wood);k.bar([x,y+.42,s*(z+.2)],[x,y+.62,s*(z+.2)],.009,k.iron)}}
}
/** Seats side by side: x, height of the cushion, places across. */
export function seats(k,x,y,places,deep=.42){for(const [z,w] of places){k.box([x,y,z],[deep,.12,w],k.canvas);k.box([x-deep*.5,y+.24,z],[.09,.46,w],k.canvas,[0,0,.12]);k.box([x,y-.12,z],[deep*.9,.14,w*.94],k.P)}}
const steering=(k,x,y,z,r=.19)=>k.at([x,y,z],[0,0,-.95],()=>{k.ring([0,0,0],r,.013,k.dark,[Math.PI/2,0,0],26);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;k.bar([0,0,0],[Math.cos(a)*r,0,Math.sin(a)*r],.008,k.iron,.008,6)}k.bar([0,0,0],[0,-.55,0],.018,k.iron)})
/** The long arm with a shield on which a machine gun swings. */
function machineGun(k,[x,y,z],{shield=true,way=1,high=.3}={}){
  k.at([x,y,z],[0,way>0?0:Math.PI,0],()=>{k.bar([-.12,-high,0],[-.05,0,0],.022,k.iron);k.box([-.22,.03,0],[.36,.07,.06],k.iron);k.box([-.5,.0,0],[.24,.09,.035],k.dark,[0,0,.1]);k.bar([-.05,.03,0],[.42,.03,0],.024,k.iron,.024,12);k.bar([.42,.03,0],[.62,.03,0],.011,k.iron);k.bar([.6,.03,0],[.68,.03,0],.02,k.iron,.024,10);k.box([-.12,-.04,.09],[.16,.13,.1],k.iron);k.muzzle([.68,.03,0],.008,'mg')
    if(shield)for(const s of mirror){k.loft([0,.012].map(q=>[[.08+q,-.24,s*.05],[-.1+q,-.24,s*.44],[-.08+q,.26,s*.36],[.08+q,.32,s*.05]]),k.P);k.box([.09,.12,s*.12],[.015,.03,.08],k.dark)}})
}
const number=(k,x,y,z)=>k.box([x,y,z],[.012,.13,.44],['#d9d5c8','paint'])
/** Lamps, the hooded driving light, the width rods and the plate with the number, on the front of a vehicle. */
function front(k,{x,y,z,plate,rods=true}){for(const s of mirror){k.lamp(x,y,s*z,.09);if(rods){k.bar([x+.12,y-.1,s*(z+.2)],[x+.12,y+.38,s*(z+.2)],.008,k.iron);k.ball([x+.12,y+.4,s*(z+.2)],.022,['#d9d5c8','paint'],{n:8})}}if(plate)number(k,...plate,0)}
/** Running gear of a half-track with interleaved wheels, and the two wheels in front. */
export function halfTrack(k,{z,wide,sprocket,idler,road,r,link=.14,fronts:[fx,fz,fr,fw]}){
  k.running({z,wide,ends:[sprocket,idler],road,r,y:r+.05,overlap:true,style:'holes',link,thick:.045})
  for(const s of mirror){tyre(k,fx,s,fz,fr,fw);k.box([fx-.0,fr+.02,s*(fz-fw*.9)],[.2,.12,.12],k.P)}
  k.bar([fx,fr,-fz],[fx,fr,fz],.045,k.iron);for(const s of mirror)for(let i=0;i<4;i++)k.box([fx,fr+.1+i*.018,s*.36],[.9-i*.16,.015,.07],k.steel)
}

/** Unarmoured tractor. L is half the length from the front axle on, the rest follows from the rows of seats. */
function tractor(k,{road,r,z,wide,sprocket,idler,fronts,bonnet:[b0,b1,by,bw],cab:[c0,c1,cw,cy],rows,back,top,link}){
  const {box,bar,P,steel,iron,canvas,glass,tube}=k,[fx,fz,fr,fw]=fronts
  halfTrack(k,{z,wide,sprocket,idler,road,r,fronts,link})
  box([(fx+back)/2,fr+.12,0],[fx-back+.4,.18,.7],P)
  // Radiator with its guard, bonnet with louvres and a hinge along the top
  k.shell([[b1,[[fr+.12,bw*.8],[by-.16,bw*.86],[by-.02,bw*.66]]],[b1-.12,[[fr+.1,bw*.9],[by-.12,bw*.92],[by,bw*.7]]],[b0,[[fr+.1,bw*1.05],[by-.02,bw*1.08],[by+.12,bw*.84]]]],{rivets:false})
  k.louvre([b1+.004,(fr+by)/2+.02,0],[bw*1.45,by-fr-.28],'x',9);k.ring([b1+.03,by-.12,0],.045,.012,steel,[0,Math.PI/2,0],14);bar([b1-.05,by+.005,0],[b0,by+.125,0],.012,iron);for(const s of mirror){k.louvre([(b0+b1)/2,(fr+by)/2+.12,s*bw*1.0],[(b1-b0)*.62,.26],s,7);for(const f of [.3,.75])box([b0+(b1-b0)*f,by-.05,s*bw*1.03],[.04,.09,.02],steel)}
  // Front mudguards swept back to the running boards
  for(const s of mirror){guard(k,fx,s,fz,fr+.12,fw+.14,.35,Math.PI-.75);k.loft([-.5,.5].map(q=>[[fx-(fr+.12)*.73,fr*.86+(fr+.12)*.68],[c0+.05,fr+.28],[c0+.05,fr+.25],[fx-(fr+.12)*.73-.03,fr*.86+(fr+.12)*.68-.03]].map(([x,y])=>[x,y,s*(fz+q*(fw+.14))])),P);box([(c0+back)/2,sprocket[1]+sprocket[2]+.12,s*z],[c0-back,.03,wide+.16],P)}
  bar([b1+.18,fr+.02,-bw*1.3],[b1+.18,fr+.02,bw*1.3],.05,P);for(const s of mirror){k.hook(b1+.2,fr+.1,s*bw*.75);bar([b1-.1,fr+.05,s*bw*.6],[b1+.18,fr+.02,s*bw*.6],.03,P)}front(k,{x:b1-.18,y:fr+fr*.95,z:bw*1.28,plate:[b1+.23,fr+.16]})
  // Open body: scuttle, low sides, seats for the crew of the gun, windscreen and the folded top
  const y0=sprocket[1]+sprocket[2]+.14;walls(k,[[c0,cw*.96],[c1,cw]],[[c0-.02,cw*.96],[c1,cw]],y0,cy);box([c0-.04,cy+.02,0],[.12,.05,cw*1.9],P);for(const s of mirror)for(const x of rows)box([x+.34,(y0+cy)/2,s*(cw+.005)],[.5,cy-y0-.1,.02],P)
  for(const x of rows)seats(k,x,cy-.16,x===rows[0]?[[-cw*.5,cw*.8],[cw*.5,cw*.8]]:[[0,cw*1.8]]);steering(k,c0-.32,cy+.16,-cw*.5)
  box([c0+.02,cy+.22,0],[.02,.4,cw*1.72],glass,[0,0,.1]);for(const [a,b,c,h] of [[0,0,cw*1.8,.035],[0,.4,cw*1.8,.035]])box([c0+.02-b*.1,cy+.02+b,0],[.035,h,c],P);for(const q of [-1,0,1])box([c0+.0,cy+.22,q*cw*.88],[.035,.42,.035],P,[0,0,.1])
  if(top){k.turned([[-cw*1.02,0],[-cw*1.02,.12],[-cw*.9,.15],[cw*.9,.15],[cw*1.02,.12],[cw*1.02,0]],canvas,{centre:[top[0],top[1],0],turn:side(1),n:18});for(const s of mirror){tube([[top[0]+.55,cy-.05,s*cw],[top[0]+.1,top[1]-.02,s*cw*1.03],[top[0],top[1],s*cw*1.0]],[.014,.014,.014],iron,{n:6});box([top[0],top[1],s*cw*.55],[.32,.32,.05],['#4b3521','leather'])}}
}
/** Three-pointed mount and shield of a light flak gun. */
export function flak(k,x,y,{barrels=1,long=1.45,cal=.01,shield}={}){
  const {box,bar,P,iron,steel}=k
  k.at([x,y,0],[],()=>{
    k.turned([[0,.42],[.06,.42],[.08,.3],[.2,.26],[.24,.2],[.24,0]],P,{turn:up,n:30});for(const s of mirror){k.loft([-.02,.02].map(q=>[[-.35,.2],[.3,.2],[.14,.82],[-.12,.82]].map(([a,b])=>[a,b,s*.24+q])),P);k.wheel(-.18,.55,s*.36,.12,.03,'bare')}
    box([-.62,.42,0],[.34,.05,.38],k.canvas);bar([-.62,.4,0],[-.3,.2,0],.03,P)
    const at=barrels===4?[[.18,.72],[.18,1.0],[-.18,.72],[-.18,1.0]]:[[0,.84]]
    for(const [z,h] of at)k.at([0,h,z],[0,0,.32],()=>{box([-.12,0,0],[.75,.11,.1],iron);if(cal<.015)box([-.02,barrels===4?0:.0,barrels===4?Math.sign(z)*.14:.13],[.13,.09,.2],k.dark);else{box([-.15,.12,0],[.3,.16,.12],P);bar([.1,-.09,0],[long*.55,-.09,0],.045,P)}k.slides(.08,()=>{bar([.2,0,0],[long,0,0],cal*2.6,iron,cal*1.7,14);k.turned([[long,cal*1.7],[long+.12,cal*3.4],[long+.14,cal*3.4],[long+.14,cal*1.2]],steel,{n:12});k.muzzle([long+.14,0,0],cal*2,'burst')})})
    if(shield){const [w,h]=shield,gap=barrels===4?.1:.045;for(const s of mirror){k.loft([0,.014].map(q=>[[.52+q,.18,s*gap],[.38+q,.18,s*w],[.3+q,h,s*w*.9],[.44+q,h+.08,s*gap]]),P);k.studs([[.4,.3,s*w*.9],[.33,h-.1,s*w*.82]],[0,0,0],{gap:.16})}k.loft([0,.014].map(q=>[[.52+q,.18,-.1],[.52+q,.18,.1],[.48+q,.5,.1],[.48+q,.5,-.1]]),P)}
  })
}
/** The bed with fold-down sides of a self-propelled flak gun. */
export function platform(k,[x0,x1],y,w){const {box,P,iron}=k;box([(x0+x1)/2,y,0],[x1-x0,.06,w*2],P);for(const s of mirror){box([(x0+x1)/2,y+.17,s*(w+.13)],[x1-x0-.06,.34,.02],P,[s*.72,0,0]);for(const x of row(x0+.3,x1-.3,4))box([x,y+.17,s*(w+.145)],[.05,.34,.02],iron,[s*.72,0,0])}box([x0-.13,y+.17,0],[.02,.34,w*1.9],P,[0,0,.72])}

/** Armoured personnel carrier. The 251 with six road wheels or the 250 with four; open: room for the crew without a roof. */
function carrier(k,{small,open=true,crew=true,gunFront=true,gunBack=true,frame}={}){
  const {box,bar,P,iron,seam}=k,o=small?{z:.76,wide:.24,road:row(-.95,.5,4),r:.33,sprocket:[1.0,.6,.28],idler:[-1.42,.48,.24],fronts:[1.62,.74,.43,.19],nose:2.12,wind:.82,back:-2.0,top:1.66}:{z:.84,wide:.28,road:row(-1.6,.62,6),r:.36,sprocket:[1.15,.62,.31],idler:[-2.08,.5,.27],fronts:[2.05,.82,.46,.2],nose:2.72,wind:.98,back:-2.45,top:1.75}
  const {z,nose,wind,back,top}=o,w=small?.92:.98,mid=small?1.08:1.12,low=.62
  halfTrack(k,o)
  // Lower hull between the tracks, the nose of sloping plates and the bonnet
  k.body([[back+.1,.5],[nose-.45,.46],[nose-.2,.66],[wind,.95],[back+.05,.95]],z-o.wide*.75)
  const plates=(list)=>k.shell(list,{rivets:false}),edge=(a,b)=>{for(const s of mirror)seam([a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]])}
  plates([[nose,[[.7,.36],[.86,.42],[.98,.34]]],[nose-.1,[[.58,.42],[.9,.5],[1.08,.38]]],[wind+.05,[[.62,w*.82],[mid,w*.92],[mid+.24,w*.66]]]]);edge([nose-.1,.9,.5],[wind+.05,mid,w*.92]);edge([nose-.1,1.08,.38],[wind+.05,mid+.24,w*.66]);seam([nose-.1,1.08,-.38],[nose-.1,1.08,.38])
  k.grille(nose-.85,nose-.3,1.13,-.26,.26,7);k.door([(nose+wind)/2+.1,mid+.14,0],[.75,.8],'top',-.19);for(const s of mirror){k.hook(nose+.0,.74,s*.24);k.louvre([(nose+wind)/2,.95,s*w*.78],[.55,.2],s,4);guard(k,o.fronts[0],s,o.fronts[1]+.02,o.fronts[2]+.1,.34,.3,Math.PI-.7);box([(wind+o.fronts[0]-.42)/2-.1,o.fronts[2]+.28,s*(z+.03)],[o.fronts[0]-wind-.2,.025,.34],P)}
  front(k,{x:nose-.45,y:1.02,z:w*.72,plate:[nose+.02,.62]});bar([nose-.05,.5,-.5],[nose-.05,.5,.5],.07,P)
  // Upper hull: the sides lean out up to the shoulder and in above it, the back sticks out
  const shoulder=[[wind+.06,w*.9],[wind-.3,w*1.04],[back-.08,w*1.04]],foot=[[wind+.06,z-o.wide*.5],[wind-.3,z-o.wide*.5],[back+.1,z-o.wide*.5]],rim=[[wind-.32,w*.74],[wind-.42,w*.8],[back+.22,w*.8]],inner=mid+.02
  k.loft([foot,shoulder].map((h,i)=>[...h,...h.toReversed().map(([x,q])=>[x,-q])].map(([x,q])=>[x,i?mid:low,q])),P);shoulder.slice(1).forEach((p,i)=>edge([shoulder[i][0],mid,shoulder[i][1]],[p[0],mid,p[1]]));seam([back-.08,mid,-w],[back-.08,mid,w])
  if(open){walls(k,shoulder,rim,mid,top,{floor:inner});rim.slice(1).forEach((p,i)=>edge([rim[i][0],top,rim[i][1]],[p[0],top,p[1]]))}
  else k.loft([[shoulder,mid],[rim,top]].map(([h,y])=>[...h,...h.toReversed().map(([x,q])=>[x,-q])].map(([x,q])=>[x,y,q])),P)
  // Roof over driver and commander, their flaps in front and on the sides
  if(open)box([wind-.68,top-.012,0],[.72,.025,w*1.58],P)
  const tilt=Math.atan2(.38,top-mid);for(const s of mirror){k.flap([wind-.13,(mid+top)/2+.04,s*w*.42],[.46,.22],'x',tilt);k.flap([wind-.62,(mid+top)/2+.1,s*w*.915],[.3,.15],s,.38)}
  // Boxes over the tracks and tools on the mudguards
  for(const s of mirror){const a=wind-.35,b=back+.25;box([(a+b)/2,.93,s*(z+.02)],[a-b,.03,o.wide+.12],P);for(const x of small?[-.2,-1.1]:[.1,-.75,-1.6]){box([x,1.0,s*(w+.03)],[small?.72:.74,.18,.2],P);for(const e of [-.2,.2])box([x+e,1.05,s*(w+.135)],[.05,.07,.015],iron)}}
  if(!small)for(const s of mirror)k.door([back+.08,(mid+top)/2,s*.37],[.7,.52],'back',.42);else k.door([back+.08,(mid+top)/2-.02,.1],[.7,.46],'back',.42)
  for(const s of mirror)k.cross([small?-.45:-.6,1.42,s*w*.945],small?.14:.16,[-s*.33,0,0]);number(k,back-.1,.86,-.5);k.hook(back-.02,.66,0)
  if(open&&crew){benches(k,back+.3,wind-1.15,mid+.2,w*.62,small?2:5);seats(k,wind-.72,mid+.12,[[-.42,.42],[.42,.42]],.36)}
  if(gunFront)machineGun(k,[wind-1.05,top+.24,0]);if(gunBack)machineGun(k,[back+.35,top+.12,0],{shield:false,way:-1})
  k.equip({tools:[[wind-.9,.98,w+.12,1.57]],rolls:[[back+.1,top-.1,0,w*1.1,.09]],masts:[[wind-.9,top,-w*.72,1.1]],cans:[[wind+.1,1.05,w*.98]]})
  if(frame){for(const s of mirror){for(const x of [wind-.9,back+.3])bar([x,top,s*w*.8],[x,top+.42,s*w*.86],.014,iron);bar([wind-.6,top+.42,s*w*.86],[back+.1,top+.42,s*w*.86],.016,iron)}for(const x of row(back+.1,wind-.6,7))bar([x,top+.42,-w*.86],[x,top+.42,w*.86],.011,iron)}
  return {...o,w,mid,inner}
}

/** The light four-wheeled cars from 221 to 261. */
function light(k,{turret,frame,closed=false}){
  const {box,bar,P,iron,seam}=k
  for(const x of [1.4,-1.4])for(const s of mirror){tyre(k,x,s,.82,.45,.23);guard(k,x,s,.84,.57,.29,x>0?.1:.12,x>0?Math.PI-.45:Math.PI-.05);k.arm(x,.46,.62,s,[-.3*Math.sign(x),.1]);k.spring(x-.02,.5,.92,s*.6,.055,6)}
  const rows=[[2.38,[[.86,.34],[.98,.42],[1.06,.34]]],[1.95,[[.56,.5],[1.0,.62],[1.2,.42]]],[.98,[[.52,.56],[1.02,.86],[1.5,.52]]],[-.75,[[.52,.56],[1.02,.9],[1.5,.56]]],[-1.2,[[.52,.56],[1.02,.78],[1.36,.5]]],[-2.05,[[.58,.5],[1.0,.6],[1.24,.44]]],[-2.38,[[.8,.4],[1.0,.46],[1.08,.36]]]]
  k.shell(rows,{rivets:false});for(let i=1;i<rows.length;i++)for(const s of mirror)for(const j of [1,2]){const [[xa,a],[xb,b]]=[rows[i-1],rows[i]];seam([xa,a[j][0],s*a[j][1]],[xb,b[j][0],s*b[j][1]])}for(const [x,h] of rows)for(const s of mirror)seam([x,h[1][0],s*h[1][1]],[x,h[2][0],s*h[2][1]])
  const face=Math.atan2(.97,.3);for(const s of mirror){k.flap([1.14,1.46,s*.24],[.32,.15],'x',.95);k.flap([.55,1.3,s*.73],[.26,.13],s,.62);k.door([-.05,.82,s*.79],[.62,.56],s,-.55);k.flap([-.55,1.3,s*.75],[.22,.12],s,.62);k.hook(2.36,.92,s*.22);k.cross([.18,1.27,s*.735],.12,[-s*.62,0,0]);k.louvre([-1.65,1.12,s*.63],[.5,.18],s,4)}
  front(k,{x:1.95,y:1.24,z:.52,plate:[2.28,.7]});k.louvre([-1.62,1.31,0],[.62,.6],'top',7,.14);k.hatch(1.58,1.35,0,.01,.01);k.exhaust(-1.9,.72,.78,.8,.055);k.wheel(-.05,.82,-1.0,.36,.16,'disc')
  if(closed){k.door([.35,1.515,0],[.7,.8],'top');k.door([-.45,1.515,0],[.6,.8],'top')}
  if(turret)turret()
  if(frame){for(const x of [.5,-1.05])for(const s of mirror)bar([x,x>0?1.5:1.36,s*.42],[x,frame,s*.5],.013,iron);for(const s of mirror)bar([1.0,frame,s*.52],[-1.5,frame,s*.52],.015,iron);for(const x of row(-1.5,1.0,7))bar([x,frame,-.52],[x,frame,.52],.011,iron)}
  k.equip({cans:[[-1.02,1.35,.78],[-1.02,1.35,-.78]],tools:[[.1,.98,.92,1.2]],masts:frame?[]:[[-.65,1.5,-.4,1.1]],bins:[[-2.46,1.0,0,.16,.22,.66]],jack:[[-1.9,1.14,-.62]]})
}
/** Flat open turret with folding mesh against hand grenades. */
function meshTurret(k,x,y,{big=1,mesh=true,high=.38}={}){
  const plan=[[.55,.26],[.32,.52],[-.42,.52],[-.62,.26]].map(([a,b])=>[x+a*big,b*big]),top=plan.map(([a,b])=>[x+(a-x)*.78,b*.74]);walls(k,plan,top,y,y+high,{thick:.02})
  if(mesh)for(const s of mirror)k.at([x,y+high+.01,0],[-s*.24,0,0],()=>{for(const q of row(-.42*big,.36*big,8))k.bar([q,0,s*.01],[q,0,s*.4*big],.005,k.iron,.005,4);for(const q of row(.02,.39*big,5))k.bar([-.42*big,0,s*q],[.36*big,0,s*q],.005,k.iron,.005,4)})
}
/** 2 cm gun with a machine gun beside it. */
const twenty=(k,x,y,long=1.25)=>{k.shield([x,y,0],[.12,.22,.4]);k.at([x+.04,y,.05],[],()=>{k.turned([[0,.035],[.3,.032],[.32,.022],[long,.016],[long,.009],[long-.05,.009]],k.iron,{n:14});k.turned([[long,.018],[long+.1,.03],[long+.12,.03],[long+.12,.012]],k.steel,{n:12});k.muzzle([long+.12,0,0],.02,'burst')});k.mg([x+.04,y,-.12],.42)}

/** Eight-wheeled car. late: the 234 with one mudguard along the whole side. */
function eight(k,{late=false,turret,high}={}){
  const {box,bar,P,iron,seam}=k,xs=late?[2.0,.7,-.7,-2.0]:[2.02,.68,-.68,-2.02],z=late?.98:.92,r=late?.49:.46,w=late?.3:.24
  for(const x of xs)for(const s of mirror){tyre(k,x,s,z,r,w);k.arm(x,r+.03,z-.24,s,[0,.18]);for(let i=0;i<4;i++)box([x,.38-i*.018,s*.6],[.9-i*.18,.015,.07],k.steel)}
  const rows=late?[[2.93,[[.95,.38],[1.08,.48],[1.18,.38]]],[2.35,[[.62,.56],[1.12,.72],[1.42,.52]]],[1.35,[[.56,.6],[1.16,.92],[1.64,.6]]],[-1.0,[[.56,.6],[1.16,.95],[1.64,.64]]],[-2.4,[[.62,.58],[1.12,.8],[1.46,.56]]],[-2.93,[[.9,.44],[1.1,.56],[1.26,.44]]]]:[[2.92,[[.9,.36],[1.02,.46],[1.12,.36]]],[2.2,[[.58,.52],[1.06,.72],[1.4,.5]]],[1.3,[[.54,.56],[1.1,.9],[1.72,.56]]],[-.75,[[.54,.56],[1.1,.95],[1.72,.62]]],[-1.5,[[.54,.56],[1.1,.88],[1.5,.58]]],[-2.5,[[.6,.52],[1.06,.72],[1.42,.52]]],[-2.92,[[.85,.4],[1.04,.52],[1.22,.42]]]]
  k.shell(rows,{rivets:false});for(let i=1;i<rows.length;i++)for(const s of mirror)for(const j of [1,2]){const [[xa,a],[xb,b]]=[rows[i-1],rows[i]];seam([xa,a[j][0],s*a[j][1]],[xb,b[j][0],s*b[j][1]])}for(const [x,h] of rows.slice(1,-1))for(const s of mirror)seam([x,h[1][0],s*h[1][1]],[x,h[2][0],s*h[2][1]])
  // Mudguards: a pair on each side, or one with boxes between the wheels
  for(const s of mirror){
    const arc=(x0,x1)=>{const y=r*2+.1,l=[[x0+.52,y-.42],[x0+.38,y-.12],[x0+.18,y],[x1-.18,y],[x1-.38,y-.12],[x1-.52,y-.42]];k.loft([-.5,.5].map(q=>[...l,...l.toReversed().map(([a,b])=>[a,b-.022])].map(([a,b])=>[a,b,s*(z+q*(w+.12))])),P);for(let i=1;i<l.length;i++)box([(l[i-1][0]+l[i][0])/2,(l[i-1][1]+l[i][1])/2-.03,s*(z+(w+.12)/2)],[Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]),.07,.014],P,[0,0,Math.atan2(l[i][1]-l[i-1][1],l[i][0]-l[i-1][0])])}
    if(late){arc(2.05,-2.05);for(const x of [1.35,-1.35])k.door([x,.8,s*(z+.1)],[.36,.34],s);k.door([0,.8,s*(z+.1)],[.62,.36],s);box([0,.8,s*(z+.05)],[.8,.42,.1],P);for(const x of [1.35,-1.35])box([x,.82,s*(z+.05)],[.3,.38,.1],P)}else{arc(2.05,.65);arc(-.65,-2.05);k.door([0,.92,s*.82],[.55,.62],s,-.5)}
    k.flap([late?1.0:.95,1.42,s*(late?.8:.78)],[.3,.15],s,.6);k.flap([late?-.6:-.5,1.42,s*(late?.82:.8)],[.26,.14],s,.6);k.hook(2.92,.98,s*.24);k.hook(-2.9,1.0,s*.24,Math.PI);k.exhaust(late?-2.2:-2.35,late?1.24:1.2,s*(late?.94:.9),.75,.075)
  }
  for(const s of mirror){k.flap(late?[1.86,1.55,s*.27]:[1.74,1.58,s*.26],[.36,.17],'x',late?1.35:1.22);k.cross([late?-.25:-.2,1.38,s*(late?.82:.8)],.14,[-s*.55,0,0])}
  front(k,{x:2.42,y:late?1.38:1.36,z:.62,plate:[2.94,.8]});k.louvre([late?-1.75:-2.0,late?1.565:1.475,0],[1.0,.85],'top',9,late?.128:.08);k.door([late?-1.3:-1.15,late?1.62:1.62,0],[.4,.6],'top',late?.12:.28)
  k.equip({jack:[[-1.2,late?1.2:1.14,.92]],tools:[[1.35,late?1.12:1.06,z+.05,1.57],[-1.35,late?1.12:1.06,-z-.05,1.57]],cans:late?[[2.1,1.3,-.72]]:[[-2.72,1.38,-.32],[-2.72,1.38,.0]],bins:late?[[.5,1.2,z,.8,.16,.3],[.5,1.2,-z,.8,.16,.3]]:[[-1.9,1.14,-.93,.7,.18,.26]]})
  if(!late){k.box([3.12,.92,0],[.02,.5,1.5],P,[0,0,-.18]);for(const s of mirror)k.bar([2.85,.95,s*.4],[3.12,.92,s*.4],.022,P)}
  turret?.()
  if(high)high()
}
/** Bed-frame aerial over a car: height, front and back end, half width. */
function bedframe(k,y,x0,x1,w,posts){for(const s of mirror){k.tube([[x1,y-.02,s*w*.6],[x1-.15,y,s*w],[(x0+x1)/2,y,s*w],[x0+.15,y,s*w],[x0,y-.02,s*w*.6]],[.018,.018,.018,.018,.018],k.iron,{n:8});for(const [x,y0,z] of posts)k.bar([x,y0,s*z],[x,y,s*w*.98],.016,k.iron)}for(const x of row(x0+.12,x1-.12,8))k.bar([x,y,-w],[x,y,w],.012,k.iron);k.bar([x0,y-.02,-w*.6],[x0,y-.02,w*.6],.018,k.iron);k.bar([x1,y-.02,-w*.6],[x1,y-.02,w*.6],.018,k.iron)}
const eightTurret=k=>{k.tower([[.78,.36],[.42,.7],[-.62,.7],[-.95,.4]].map(([x,z])=>[x+.15,z]),1.7,2.3,k.P,{top:.78});twenty(k,.86,1.98);k.hatch(.02,2.3,.26,.22);k.hatch(.02,2.3,-.26,.22);for(const s of mirror)k.flap([.05,2.02,s*.64],[.26,.13],s,.25);k.equip({scopes:[[.42,2.3,.2]]})}
const short75=(k,x,y,z)=>{k.at([x,y,z],[],()=>{k.shield([0,0,0],[.3,.44,.56]);k.gun([.12,0,0],1.05,.058,{collar:.42,tilt:0,taper:.9})})}
/** The 7.5 cm Pak 40 without its wheels. */
export function pak(k,x,y,{shield=true}={}){k.at([x,y,0],[],()=>{for(const s of mirror){k.loft([-.02,.02].map(q=>[[-.35,-.3],[.3,-.3],[.18,.08],[-.2,.08]].map(([a,b])=>[a,b,s*.2+q])),k.P);if(shield){k.loft([0,.014].map(q=>[[.42+q,-.28,s*.09],[.18+q,-.28,s*.82],[.02+q,.32,s*.7],[.26+q,.42,s*.09]]),k.P);k.studs([[.17,-.15,s*.75],[.05,.25,s*.68]],[0,0,0],{gap:.14})}}k.box([-.35,0,0],[.6,.2,.2],k.steel);k.box([.2,-.13,0],[.9,.14,.18],k.P);k.gun([-.1,0,0],3.0,.047,{brake:true,collar:.2,tilt:.015})})}
const drill=(k,x,y)=>{k.bar([x,y-.6,0],[x,y-.15,0],.09,k.P,.06,18);for(const s of mirror)k.loft([-.015,.015].map(q=>[[-.3,-.25],[.25,-.25],[.18,.12],[-.22,.12]].map(([a,b])=>[x+a,y+b,s*.27+q])),k.P);k.at([x,y,0],[0,0,.18],()=>{for(const z of [-.17,0,.17]){k.box([-.25,z?0:.05,z],[.75,.12,.1],k.iron);k.slides(.05,()=>{k.bar([.1,z?0:.05,z],[1.25,z?0:.05,z],.026,k.iron,.018,12);k.muzzle([1.25,z?0:.05,z],.02,'burst')})}k.box([-.5,-.12,0],[.3,.06,.36],k.canvas)});for(const s of mirror)k.loft([0,.014].map(q=>[[x+.42+q,y-.3,s*.02],[x+.3+q,y-.3,s*.55],[x+.16+q,y+.24,s*.46],[x+.3+q,y+.28,s*.02]]),k.P)}

export const sdkfz={
  sdkfz2:{tread:'rubber',paint:yellow,draw:metal(k=>{
    const {box,bar,P,iron,dark,steel,canvas,tube}=k
    k.running({z:.4,wide:.17,ends:[[.42,.34,.17],[-1.05,.3,.15]],road:row(-.82,.18,4),r:.19,y:.23,overlap:true,style:'holes',link:.075,thick:.028})
    // Tub with the engine behind the rider and a seat for two that look back
    k.body([[-1.2,.42],[-1.05,.26],[.3,.26],[.62,.42],[.62,.6],[.3,.66],[-1.2,.66]],.3);for(const s of mirror){box([-.35,.6,s*.41],[1.55,.025,.21],P);box([.5,.55,s*.41],[.24,.025,.21],P,[0,0,-.45]);k.louvre([-.35,.5,s*.302],[.45,.16],s,4);k.exhaust(-.5,.68,s*.5,.6,.035)}
    box([-.42,.74,0],[.5,.18,.44],P);k.louvre([-.42,.835,0],[.4,.32],'top',6);box([-.88,.76,0],[.3,.1,.74],canvas);box([-.7,.92,0],[.07,.3,.74],canvas,[0,0,-.1]);for(const s of mirror){box([-.95,.8,s*.42],[.45,.28,.02],P);tube([[-1.15,.82,s*.42],[-1.15,.98,s*.42],[-.75,.98,s*.42],[-.7,.82,s*.42]],[.012,.012,.012,.012],iron,{n:7})}
    k.turned([[-.17,0],[-.17,.1],[-.1,.15],[.12,.14],[.16,.08],[.16,0]],dark,{centre:[-.02,.76,0],turn:[0,0,.12],n:20});bar([-.05,.55,0],[-.03,.68,0],.05,P);box([.28,.72,0],[.34,.16,.34],P)
    // Motorcycle fork and front wheel
    k.wheel(1.02,.32,.001,.31,.11,'holes');k.bar([1.02,.32,-.11],[1.02,.32,.11],.03,iron);for(const s of mirror){bar([1.02,.32,s*.1],[.72,.9,s*.1],.022,P,.024,10);bar([.72,.9,s*.08],[.56,1.0,s*.36],.014,iron);bar([.56,1.0,s*.3],[.46,1.0,s*.4],.02,dark)}guard(k,1.02,1,0,.36,.17,.45,Math.PI-.15);k.lamp(.92,.86,0,.09);box([1.03,.74,0],[.012,.09,.26],['#d9d5c8','paint']);bar([.72,.66,-.1],[.72,.66,.1],.05,P);bar([.72,.55,0],[.3,.42,0],.06,P)
    k.hook(-1.24,.42,0);k.equip({cans:[[-1.1,.8,0]],rolls:[[-1.28,.98,0,.6,.07]]});for(const s of mirror)box([.5,.7,s*.24],[.34,.2,.14],['#5a4028','leather'])
  })},
  sdkfz10:{tread:'rubber',paint:yellow,draw:metal(k=>{
    tractor(k,{road:row(-1.35,.4,5),r:.35,z:.76,wide:.24,sprocket:[.9,.55,.27],idler:[-1.88,.48,.23],fronts:[1.62,.76,.41,.18],bonnet:[.78,2.05,1.16,.42],cab:[.74,-1.75,.82,1.2],rows:[.1,-.75],back:-2.2,top:[-1.72,1.32]})
    k.box([-1.95,1.02,0],[.42,.36,1.5],k.P);k.wheel(-.2,.98,-1.03,.38,.16,'disc');k.hook(-2.34,.6,0);k.equip({tools:[[-.6,.99,.98,1.57]],cans:[[.8,1.0,.92]]})
  })},
  'sdkfz10-4':{tread:'rubber',paint:grey,draw:metal(k=>{
    tractor(k,{road:row(-1.35,.4,5),r:.35,z:.76,wide:.24,sprocket:[.9,.55,.27],idler:[-1.88,.48,.23],fronts:[1.62,.76,.41,.18],bonnet:[.78,2.05,1.16,.42],cab:[.74,-.35,.82,1.2],rows:[.1],back:-2.2});platform(k,[-2.35,-.4],1.02,.82);flak(k,-1.35,1.05,{long:1.35,shield:[.62,.95]});for(const s of mirror){k.box([-.62,1.17,s*.6],[.22,.24,.36],k.P);for(let i=0;i<4;i++){k.bar([1.5+i*.08,1.0,s*.76],[1.5+i*.08,1.55,s*.74],.014,k.wood);k.bar([1.5+i*.08,1.55,s*.74],[1.5+i*.08,1.85,s*.73],.008,k.iron)}k.box([1.62,1.05,s*.76],[.42,.1,.14],k.P)}k.hook(-2.38,.6,0)
  })},
  sdkfz11:{tread:'rubber',paint:yellow,draw:metal(k=>{
    tractor(k,{road:row(-1.75,.5,6),r:.38,z:.82,wide:.28,sprocket:[1.05,.6,.3],idler:[-2.3,.52,.26],fronts:[1.95,.8,.45,.2],bonnet:[.95,2.45,1.32,.45],cab:[.9,-.3,.88,1.36],rows:[.3],back:-2.6,top:[-.35,1.52]})
    walls(k,[[-.4,.95],[-2.55,.95]],[[-.4,.95],[-2.55,.95]],1.06,1.5);benches(k,-2.45,-.55,1.32,.72,4);for(const s of mirror)for(const x of row(-2.3,-.6,4))k.box([x,1.28,s*.965],[.05,.42,.02],k.iron);k.hook(-2.7,.66,0);k.wheel(.25,1.0,-1.1,.4,.17,'disc');k.equip({tools:[[-1.4,1.1,1.0,1.57]],cans:[[.95,1.1,.98]],rolls:[[-2.6,1.6,0,1.5,.1]]})
  })},
  sdkfz7:{tread:'rubber',paint:grey,draw:metal(k=>{
    tractor(k,{road:row(-2.1,.45,7),r:.42,z:.92,wide:.36,sprocket:[1.1,.72,.36],idler:[-2.72,.62,.3],fronts:[2.35,.92,.51,.24],bonnet:[1.15,2.98,1.52,.5],cab:[1.1,-2.0,1.05,1.6],rows:[.35,-.6,-1.5],back:-3.15,top:[-2.0,1.8],link:.17})
    k.box([-2.6,1.4,0],[.95,.55,2.0],k.P);for(const s of mirror)k.door([-2.6,1.42,s*1.0],[.7,.42],s);k.hook(-3.3,.75,0);k.wheel(-2.6,1.84,0,.0001,.0001,'steel');k.equip({tools:[[-1.0,1.28,1.2,1.57]],cans:[[1.2,1.32,1.12]],rolls:[[-2.6,1.8,0,1.7,.13]]})
  })},
  'sdkfz7-1':{tread:'rubber',paint:yellow,draw:metal(k=>{
    tractor(k,{road:row(-2.1,.45,7),r:.42,z:.92,wide:.36,sprocket:[1.1,.72,.36],idler:[-2.72,.62,.3],fronts:[2.35,.92,.51,.24],bonnet:[1.15,2.98,1.52,.5],cab:[1.1,-.35,1.05,1.6],rows:[.35],back:-3.15,link:.17});platform(k,[-3.2,-.45],1.32,1.05);flak(k,-1.85,1.35,{barrels:4,long:1.4,shield:[.95,1.35]});for(const s of mirror)k.box([-.68,1.55,s*.62],[.32,.4,.62],k.P);k.hook(-3.3,.75,0);k.equip({cans:[[1.2,1.32,1.12],[1.2,1.32,-1.12]]})
  })},
  'sdkfz7-2':{tread:'rubber',paint:yellow,draw:metal(k=>{
    // The later kind with an armoured cab and nose
    tractor(k,{road:row(-2.1,.45,7),r:.42,z:.92,wide:.36,sprocket:[1.1,.72,.36],idler:[-2.72,.62,.3],fronts:[2.35,.92,.51,.24],bonnet:[1.15,2.98,1.52,.5],cab:[1.1,-.35,1.05,1.5],rows:[],back:-3.15,link:.17})
    k.shell([[3.02,[[.72,.46],[1.36,.5],[1.5,.36]]],[1.6,[[.72,.56],[1.54,.6],[1.7,.46]]]],{rivets:false});k.shell([[1.62,[[1.2,.9],[1.72,1.02],[1.76,1.0]]],[1.15,[[1.2,1.08],[1.72,1.08],[2.36,.92]]],[-.35,[[1.2,1.08],[1.72,1.08],[2.36,.92]]]]);for(const s of mirror){k.flap([1.36,2.05,s*.48],[.5,.2],'x',.65);k.door([.35,1.75,s*1.055],[.72,.8],s,.12)}
    platform(k,[-3.2,-.45],1.32,1.05);flak(k,-1.85,1.35,{long:2.4,cal:.0185,shield:[.95,1.3]});for(const s of mirror)k.box([-.68,1.55,s*.62],[.32,.4,.62],k.P);k.hook(-3.3,.75,0)
  })},
  sdkfz9:{tread:'rubber',paint:grey,draw:metal(k=>{
    tractor(k,{road:row(-2.45,.55,6),r:.5,z:1.02,wide:.44,sprocket:[1.35,.85,.42],idler:[-3.2,.72,.36],fronts:[2.85,1.0,.56,.28],bonnet:[1.35,3.7,1.72,.54],cab:[1.3,-.55,1.12,1.8],rows:[.55,-.3],back:-3.7,top:[-.65,2.0],link:.22})
    walls(k,[[-.85,1.2],[-3.9,1.2]],[[-.85,1.2],[-3.9,1.2]],1.5,2.1);for(const s of mirror){for(const x of row(-3.7,-1.05,6))k.box([x,1.8,s*1.215],[.07,.58,.025],k.iron);k.box([-2.4,2.1,s*1.2],[3.0,.05,.06],k.wood)}
    // Winch, ropes and beams for the recovery of tanks
    k.turned([[-.5,0],[-.5,.3],[-.44,.3],[-.44,.2],[.44,.2],[.44,.3],[.5,.3],[.5,0]],k.steel,{centre:[-1.5,1.85,0],turn:side(1),n:24});for(let i=0;i<9;i++)k.ring([-1.5,1.85,-.38+i*.095],.225,.04,k.steel,[],22);for(let i=0;i<3;i++)k.box([-2.9,1.6+i*.13,-.6+i*.12],[1.7,.12,.24],k.wood);k.hook(-4.05,.9,0);k.equip({cans:[[1.4,1.5,1.18],[1.4,1.5,-1.18]],jack:[[-3.4,1.65,.5]],tools:[[-.4,1.45,1.3,1.57]]})
  })},
  'sdkfz4-1':{tread:'plate',paint:yellow,draw:metal(k=>{
    const {box,bar,P,iron}=k
    // Opel lorry with tracks after Carden-Loyd in place of the rear wheels
    k.running({z:.86,wide:.26,ends:[[.05,.55,.27],[-2.2,.5,.25]],road:row(-1.75,-.4,4),r:.24,style:'spoke',link:.12,thick:.04});for(const s of mirror){box([-1.08,.42,s*1.02],[1.5,.1,.04],P);tyre(k,1.9,s,.84,.44,.2);guard(k,1.9,s,.86,.56,.32,.2,Math.PI-.5);box([-1.05,.98,s*.88],[2.75,.03,.36],P);box([.75,.72,s*.9],[1.0,.3,.26],P)}bar([1.9,.44,-.84],[1.9,.44,.84],.045,iron)
    k.shell([[2.85,[[.72,.4],[1.2,.46],[1.32,.34]]],[1.55,[[.62,.56],[1.42,.66],[1.52,.52]]],[1.45,[[.62,.7],[1.45,.98],[1.56,.92]]],[1.0,[[.62,.72],[1.45,1.05],[2.0,.84]]],[-1.9,[[.62,.72],[1.45,1.05],[2.0,.84]]],[-2.95,[[.8,.72],[1.4,.98],[1.62,.86]]]],{rivets:false});k.louvre([2.86,1.0,0],[.66,.36],'x',5);front(k,{x:2.3,y:1.2,z:.74,plate:[2.9,.62]})
    for(const s of mirror){k.flap([1.24,1.82,s*.42],[.46,.2],'x',.78);k.door([.6,1.35,s*1.02],[.62,.95],s,.0);k.flap([.6,1.74,s*.95],[.3,.14],s,.36);k.cross([-.6,1.72,s*.955],.16,[-s*.36,0,0]);k.hook(2.84,.74,s*.25);k.door([-2.86,1.25,s*.38],[.6,.6],'back',-.1)}
    // Ten launching tubes in two rows on a ring that turns
    k.turned([[0,.55],[.12,.55],[.14,.4],[.14,0]],P,{centre:[-1.3,2.0,0],turn:up,n:36});k.at([-1.3,2.42,0],[0,0,.12],()=>{box([-.1,-.2,0],[.5,.1,1.0],P);for(const y of [-.1,.1])for(const z of [-.4,-.2,0,.2,.4]){k.turned([[-.65,.088],[.65,.088],[.65,.079],[.5,.079]],P,{centre:[0,y,z],n:20});k.turned([[-.65,.088],[-.65,0]],k.dark,{centre:[0,y,z],n:16});k.flies(()=>{k.muzzle([.65,y,z],.15,'rocket');k.turned([[-.5,0],[-.5,.07],[.4,.07],[.52,.045],[.6,0]],k.steel,{centre:[0,y,z],n:16})})}for(const x of [-.35,.35])box([x,0,0],[.05,.42,1.0],P)});machineGun(k,[.75,2.3,0],{high:.28});k.hatch(.2,2.0,0,.3);k.equip({tools:[[-1.2,1.03,1.0,1.57]]})
  })},
  sdkfz253:{tread:'rubber',paint:grey,draw:metal(k=>{
    carrier(k,{small:true,open:false,gunFront:false,gunBack:false});k.hatch(-.15,1.66,0,.42,.06);k.door([-1.1,1.67,0],[.55,.6],'top');k.equip({scopes:[[.3,1.66,-.4],[-.6,1.66,.4]],masts:[[-1.4,1.66,.5,1.1]]})
  })},
  'sdkfz250-1':{tread:'rubber',paint:yellow,draw:metal(k=>{carrier(k,{small:true})})},
  'sdkfz250-9':{tread:'rubber',paint:yellow,draw:metal(k=>{
    carrier(k,{small:true,open:false,gunFront:false,gunBack:false});meshTurret(k,-.55,1.66,{big:1.15,high:.42});twenty(k,.0,1.9)
  })},
  'sdkfz251-1':{tread:'rubber',paint:grey,draw:metal(k=>{carrier(k)})},
  'sdkfz251-9':{tread:'rubber',paint:yellow,draw:metal(k=>{
    carrier(k,{gunFront:false});short75(k,.42,1.86,.28);for(const s of mirror)k.loft([0,.016].map(q=>[[.55+q,1.72,s>0?.6:-.0],[.45+q,1.72,s>0?.76:-.02],[.32+q,2.1,s>0?.7:-.02],[.42+q,2.1,s>0?.6:-.0]]),k.P);for(let i=0;i<8;i++)k.bar([-1.9+i*.13,1.36,-.42],[-1.9+i*.13,1.82,-.42],.05,['#a5823f','metal'],.034,12)
  })},
  'sdkfz251-16':{tread:'rubber',paint:yellow,draw:metal(k=>{
    carrier(k,{crew:false,gunBack:false});for(const s of mirror){k.turned([[-.75,0],[-.75,.2],[-.68,.26],[.68,.26],[.75,.2],[.75,0]],k.P,{centre:[-1.45,1.42,s*.4],n:24});for(const x of [-1.9,-1.0])k.ring([x,1.42,s*.4],.265,.014,k.iron,[0,Math.PI/2,0],24)
      const x=s>0?-.55:-1.35;k.bar([x,1.7,s*.74],[x,1.96,s*.8],.03,k.iron);k.at([x,2.0,s*.82],[0,-s*.5,.04],()=>{k.bar([-.45,0,0],[.75,0,0],.026,k.iron,.02,12);k.turned([[.75,.02],[.8,.045],[.95,.045],[.95,.02]],k.steel,{n:14});k.box([-.35,-.08,0],[.12,.14,.05],k.iron);for(const e of mirror)k.loft([0,.012].map(q=>[[.12+q,-.2,e*.03],[-.02+q,-.2,e*.36],[-.02+q,.24,e*.3],[.12+q,.28,e*.03]]),k.P)});k.tube([[x-.4,1.98,s*.62],[x-.7,1.8,s*.4],[-1.7,1.7,s*.4]],[.022,.022,.022],k.dark,{n:8})}
  })},
  'sdkfz251-21':{tread:'rubber',paint:yellow,draw:metal(k=>{carrier(k,{crew:false,gunFront:false,gunBack:false});drill(k,-.95,1.95);for(const s of mirror)k.box([-1.9,1.4,s*.55],[.8,.4,.36],k.P)})},
  'sdkfz251-22':{tread:'rubber',paint:yellow,draw:metal(k=>{carrier(k,{crew:false,gunFront:false,gunBack:false});pak(k,-.35,2.12);k.box([-.6,1.5,0],[1.3,.6,.4],k.P);for(let i=0;i<6;i++)k.bar([-2.1+i*.14,1.36,.6],[-2.1+i*.14,1.95,.6],.05,['#a5823f','metal'],.034,12)})},
  sdkfz221:{paint:grey,draw:metal(k=>{light(k,{turret(){
    const plan=[[.48,.2],[.3,.44],[-.3,.44],[-.48,.2]].map(([x,z])=>[x-.05,z]);walls(k,plan,plan.map(([x,z])=>[-.05+(x+.05)*.76,z*.74]),1.5,1.8,{thick:.018});for(const s of mirror)k.at([-.05,1.81,0],[-s*.24,0,0],()=>{for(const q of row(-.32,.3,7))k.bar([q,0,.0],[q,0,s*.32],.005,k.iron,.005,4);for(const q of row(.03,.31,4))k.bar([-.33,0,s*q],[.31,0,s*q],.005,k.iron,.005,4)});k.box([.4,1.66,0],[.04,.16,.22],k.P);k.mg([.36,1.68,0],.68)
  }})})},
  sdkfz222:{paint:grey,draw:metal(k=>{light(k,{turret(){meshTurret(k,-.05,1.5,{big:1.12,high:.4});twenty(k,.5,1.76,1.2);k.equip({sight:[[.5,1.86,.2]]})}})})},
  sdkfz223:{paint:grey,draw:metal(k=>{light(k,{frame:2.02,turret(){const plan=[[.4,.18],[.24,.36],[-.24,.36],[-.4,.18]].map(([x,z])=>[x-.05,z]);walls(k,plan,plan.map(([x,z])=>[-.05+(x+.05)*.78,z*.76]),1.5,1.74,{thick:.018});k.mg([.28,1.64,0],.66)}})})},
  sdkfz261:{paint:grey,draw:metal(k=>{light(k,{frame:2.02,closed:true})})},
  'sdkfz231-6':{joint:'rivet',paint:grey,draw:metal(k=>{
    const {box,bar,P,iron,seam}=k
    for(const s of mirror){tyre(k,1.72,s,.74,.42,.19);guard(k,1.72,s,.77,.54,.28,.1,Math.PI-.5);for(const x of [-.72,-1.62]){tyre(k,x,s,.68,.42,.17);tyre(k,x,s,.87,.42,.17);guard(k,x,s,.79,.53,.42,.12,Math.PI-.12)}for(let i=0;i<5;i++)box([-1.17,.52-i*.02,s*.5],[1.2-i*.2,.017,.08],k.steel);box([.35,.52,s*.78],[1.2,.03,.26],P)}bar([1.72,.42,-.74],[1.72,.42,.74],.045,iron);for(const x of [-.72,-1.62])bar([x,.42,-.9],[x,.42,.9],.05,iron)
    // Long bonnet in front, the fighting room over the rear axles with a second driver's place at the back
    k.shell([[2.78,[[.72,.3],[1.08,.36],[1.2,.26]]],[1.2,[[.6,.44],[1.16,.62],[1.42,.42]]],[.62,[[.58,.5],[1.18,.86],[1.72,.56]]],[-1.7,[[.58,.5],[1.18,.88],[1.72,.62]]],[-2.55,[[.66,.48],[1.12,.72],[1.4,.5]]],[-2.78,[[.85,.4],[1.1,.56],[1.22,.42]]]]);k.louvre([2.8,.98,0],[.5,.26],'x',5);front(k,{x:2.1,y:1.12,z:.56,plate:[2.84,.74]})
    for(const s of mirror){k.louvre([1.9,1.06,s*.5],[.75,.22],s,5);k.flap([.95,1.58,s*.26],[.34,.16],'x',1.05);k.flap([.15,1.46,s*.74],[.26,.14],s,.5);k.door([-.1,.88,s*.7],[.6,.56],s,-.5);k.cross([-.95,1.44,s*.75],.14,[-s*.5,0,0]);k.hook(2.76,.84,s*.2);k.exhaust(-2.2,.66,s*.62,.6,.05)}
    k.tower([[.62,.3],[.36,.6],[-.5,.6],[-.78,.34]].map(([x,z])=>[x-.55,z]),1.72,2.22,P,{top:.82});k.box([-.0,1.98,.0],[.12,.26,.46],P);twenty(k,.04,1.98,1.15);k.hatch(-.72,2.22,0,.3);for(const s of mirror)k.flap([-.6,2.0,s*.555],[.24,.12],s,.2);k.wheel(-2.86,1.08,0,.0001,.0001,'steel');k.equip({tools:[[-1.2,1.02,.86,1.57]],bins:[[.3,.72,.88,.6,.3,.16],[.3,.72,-.88,.6,.3,.16]],masts:[[-1.4,1.72,-.5,1.1]],cans:[[-2.62,1.3,.0]]})
  })},
  'sdkfz231-8':{paint:grey,draw:metal(k=>{eight(k,{turret:()=>eightTurret(k)});k.equip({masts:[[-1.1,1.62,.5,1.1]]})})},
  'sdkfz232-8':{paint:grey,draw:metal(k=>{eight(k,{turret:()=>eightTurret(k)});bedframe(k,2.75,-2.4,1.5,.78,[[-1.6,1.5,.5]]);k.bar([.1,2.3,0],[.1,2.76,0],.035,k.iron);k.bar([.1,2.72,-.78],[.1,2.72,.78],.016,k.iron);k.ball([.1,2.72,0],.06,k.P)})},
  sdkfz233:{paint:yellow,draw:metal(k=>{eight(k,{turret(){walls(k,[[1.18,.5],[.95,.56],[-1.05,.62]],[[1.0,.48],[.85,.54],[-1.05,.6]],1.7,2.06);short75(k,.72,1.98,.22);machineGun(k,[-.2,2.32,-.3],{shield:false,high:.3});for(let i=0;i<5;i++)k.bar([-.85+i*.13,1.74,-.44],[-.85+i*.13,2.12,-.44],.05,['#a5823f','metal'],.034,12);k.equip({masts:[[-1.1,1.62,.5,1.1]]})}})})},
  'sdkfz234-1':{paint:yellow,draw:metal(k=>{eight(k,{late:true,turret(){meshTurret(k,-.1,1.62,{big:1.3,high:.46});twenty(k,.55,1.92,1.25);k.equip({masts:[[-1.2,1.6,.5,1.1]]})}})})},
  puma:{paint:german,draw:metal(k=>{eight(k,{late:true,turret(){
    k.tower([[.85,.4],[.3,.76],[-.72,.7],[-1.05,.38]],1.6,2.24,k.P,{top:.78});k.turned([[-.15,.29],[.15,.27],[.5,.14],[.56,.085],[.56,0]],k.P,{centre:[.74,1.92,0],n:30});k.gun([1.2,1.92,0],2.65,.042,{brake:true,collar:.1});k.mg([.95,1.98,.24],.34)
    k.hatch(-.25,2.24,.27,.23);k.hatch(-.25,2.24,-.29,.23);for(const s of mirror)k.cross([-.3,1.92,s*.655],.13,[-s*.24,0,0]);k.equip({pots:[[.05,1.95,.72],[.05,1.95,-.72]],masts:[[-1.35,1.58,.45,1.1]],scopes:[[.2,2.24,.25]],eyes:[[.4,2.27,.4],[-.75,2.27,0]]})
  }})})},
  'sdkfz234-3':{paint:yellow,draw:metal(k=>{eight(k,{late:true,turret(){walls(k,[[1.1,.54],[.9,.6],[-1.15,.64]],[[.92,.52],[.8,.58],[-1.15,.62]],1.62,2.0);short75(k,.68,1.94,.16);machineGun(k,[-.35,2.28,-.35],{shield:false,high:.3});for(let i=0;i<6;i++)k.bar([-1.0+i*.13,1.66,-.48],[-1.0+i*.13,2.04,-.48],.05,['#a5823f','metal'],.034,12);k.equip({masts:[[-1.25,1.6,.5,1.1]]})}})})},
  'sdkfz234-4':{paint:yellow,draw:metal(k=>{eight(k,{late:true,turret(){walls(k,[[1.0,.56],[.8,.62],[-1.15,.64]],[[.85,.54],[.7,.6],[-1.15,.62]],1.62,1.88);pak(k,.1,2.08);machineGun(k,[-1.0,2.2,.42],{shield:false,way:-1,high:.3});k.equip({masts:[[-1.25,1.6,.5,1.1]]})}})})},
  sdkfz247:{paint:grey,draw:metal(k=>{
    const {P,box}=k;for(const x of [1.5,-1.5])for(const s of mirror){tyre(k,x,s,.83,.46,.23);guard(k,x,s,.85,.58,.29,.1,Math.PI-.12);k.arm(x,.47,.62,s,[-.3*Math.sign(x),.1])}
    k.shell([[2.48,[[.74,.4],[1.08,.48],[1.2,.36]]],[1.2,[[.54,.6],[1.12,.86],[1.4,.56]]],[1.1,[[.52,.6],[1.12,.94],[1.3,.88]]],[-1.9,[[.52,.6],[1.12,.94],[1.3,.88]]],[-2.45,[[.72,.56],[1.1,.8],[1.2,.74]]]],{rivets:false});walls(k,[[1.12,.86],[.85,.9],[-2.1,.9]],[[.75,.68],[.55,.72],[-1.95,.72]],1.28,1.78);box([.32,1.775,0],[.68,.022,1.4],P)
    k.louvre([2.49,.98,0],[.62,.28],'x',5);for(const s of mirror){k.flap([.96,1.56,s*.38],[.4,.18],'x',.72);k.flap([.3,1.54,s*.82],[.3,.14],s,.36);k.flap([-1.2,1.54,s*.82],[.3,.14],s,.36);k.door([-.3,1.0,s*.86],[.62,.72],s,-.3);k.cross([-.75,1.54,s*.825],.13,[-s*.36,0,0]);k.hook(2.46,.86,s*.24);k.louvre([1.75,1.04,s*.7],[.55,.2],s,4)}front(k,{x:1.95,y:1.26,z:.58,plate:[2.52,.7]});seats(k,-.55,1.42,[[-.42,.5],[.42,.5]]);seats(k,-1.35,1.42,[[0,1.3]]);machineGun(k,[-1.0,2.05,0],{shield:false,high:.4});k.wheel(-.1,.9,-1.06,.36,.15,'disc');k.equip({rolls:[[-2.05,1.84,0,1.3,.1]],tools:[[0,1.1,.98,1.57]],cans:[[-2.55,1.0,.3]],masts:[[-1.8,1.76,-.6,1.1]]})
  })},
  sdkfz263:{paint:grey,draw:metal(k=>{eight(k,{turret(){
    k.shell([[1.2,[[1.6,.56],[1.72,.6],[2.12,.46]]],[.95,[[1.6,.6],[1.74,.64],[2.32,.48]]],[-1.1,[[1.6,.64],[1.74,.66],[2.32,.5]]],[-1.35,[[1.5,.6],[1.72,.62],[2.1,.5]]]],{rivets:false});for(const s of mirror){k.flap([1.12,2.05,s*.24],[.3,.14],'x',.5);for(const x of [.4,-.6])k.flap([x,2.05,s*.57],[.26,.14],s,.28)}k.ballGun([1.14,1.96,0],'x',{r:.1});k.door([.2,2.33,0],[.6,.6],'top');k.hatch(-.7,2.32,0,.26)
  }});bedframe(k,2.85,-2.4,1.6,.8,[[.9,2.3,.45],[-1.6,1.5,.5]]);k.bar([-1.25,2.3,0],[-1.25,2.85,0],.03,k.iron,.02)})}
}
