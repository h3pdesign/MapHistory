import * as T from 'three'
import {part} from '../partMarks.js'
import {black,brass,copper,cream,dull,glass,iron,red,soot,steel,white,wood} from './parts.js'

// The steam locomotives, each drawn from its plan of wheels, boiler, cylinders, cab and tender. x = 0 lies near the driving wheels.
const flip=[1,-1],mix=(a,b,k)=>a+(b-a)*k,paint=c=>[c,'enamel']

/** A tender from x1 in front to x0 at the back. axles: places from its middle; pairs: places of its bogies, with axles in each. */
function tender(k,{x1,x0,y0=1.15,y1=2.75,w=1.45,r=.5,axles,pairs,tone=black,coal=.5,coalTo=.55,style='box',wheel=red,line,spokes=10,beam=red,low=.12,american,frame=tone,n,bogie={}}){
  const m=(x0+x1)/2,l=x1-x0
  k.box([m,y0-.1,0],[l,.2,w*1.84],frame)
  if(style==='tub'){
    // A half-round tub of welded sheet with a box for the coal in front
    k.at([m,0,0],[],()=>{const ring=x=>Array.from({length:20},(_,i)=>{const a=Math.PI+i/19*Math.PI;return [x,y0+.95+Math.sin(a)*.95,Math.cos(a)*w]});k.loft([[...ring(-l/2),[-l/2,y1-.35,w],[-l/2,y1-.35,-w]],[...ring(l/2),[l/2,y1-.35,w],[l/2,y1-.35,-w]]],tone)})
    k.wedge([x1-l*coalTo,x1-.05,w*.8],y1-.35,[x1-l*coalTo-.1,x1-.05,w*.93],y1+.18,tone)
  }else if(style==='vat'){
    // The long round tank that Vanderbilt thought of
    k.turned([[x0+.1,.01],[x0+.1,w*.9],[x0+.18,w*.95],[x1-l*coalTo,w*.95],[x1-l*coalTo,.01]],tone,{n:36,centre:[0,y0+w*.9,0]});k.box([x1-l*coalTo/2,(y0+y1)/2,0],[l*coalTo,y1-y0,w*2],tone)
  }else{
    k.pad([m,(y0+y1)/2,0],[l-.06,y1-y0,w*2],tone,[],american?.22:.06)
    for(const s of flip)if(line)for(const y of [y0+.16,y1-.16])k.box([m,y,s*(w+.004)],[l-.4,.018,.006],line)
  }
  const cx=x1-l*coalTo
  if(coal){
    if(style==='box'){for(const s of flip)k.box([(cx+x1)/2,y1+.12,s*(w-.03)],[x1-cx,.3,.04],tone);k.box([cx,y1+.12,0],[.04,.3,w*1.94],tone)}
    k.heap(cx+.04,x1-.04,w*.9,style==='tub'?y1:y1-.05,coal)
  }
  k.vase([[0,.26],[.1,.26],[.12,.01]],tone,[x0+l*.18,style==='vat'?y0+w*1.84:style==='tub'?y1-.36:y1,0])
  for(const a of axles||[]){k.wheelset(m+a,r,{spokes,n,tone:wheel});for(const s of flip){k.box([m+a,r,s*(k.across+.17)],[.26,.28,.16],black);k.bar([m+a-.42,r+.22,s*(k.across+.17)],[m+a+.42,r+.22,s*(k.across+.17)],.035,dull,.035,6)}}
  if(axles)for(const s of flip)k.sheet([[m+Math.min(...axles)-r*1.3,y0-.1],[m+Math.min(...axles)-r*.8,r-.05],[m+Math.max(...axles)+r*.8,r-.05],[m+Math.max(...axles)+r*1.3,y0-.1]],s*(k.across+.13),.035,frame,axles.slice(1).map((a,i)=>k.disc(m+(a+axles[i])/2,r+.16,.18,12)))
  for(const [x,list] of pairs||[])k.bogie(m+x,list,r,{wheel,n,spokes:american?0:spokes,...bogie})
  if(american){k.knuckle(x0-.05,-1);k.lamp(x0+.12,y1+.12,0,.13,tone,-1);k.box([x0-.02,y0-.15,0],[.1,.3,w*1.8],tone)}
  else if(beam)k.buffers(x0-.04,-1,{tone:beam})
  k.ladder(x0-.06,y0+.1,y1,w*.55,1,tone);if(low)k.steps(x1-.35,w*.93,[.45,.8],tone)
}

/** What nearly all of them have: running boards, boiler with its fittings, cab, wheels in front and behind, lamps, buffers. */
function steam(k,o){
  const {boiler:b,board:p,tones:{main=black,frame=black,wheels=red,cab=main,roof=black,line,rods,top=main,fittings=black}={}}=o
  for(const u of [o.unit||[]].flat())k.engine({tone:wheels,rods,paint:frame,...u})
  for(const [group,more] of [[o.lead,{}],[o.trail,{}]])if(group){
    for(const x of group.at)k.wheelset(x,group.r,{spokes:group.spokes??10,n:group.n,tone:wheels,...more})
    if(group.outside)for(const s of flip){k.sheet([[Math.min(...group.at)-group.r*.7,group.r-.2],[Math.max(...group.at)+group.r*.7,group.r-.2],[Math.max(...group.at)+group.r*.9,group.r+.3],[Math.min(...group.at)-group.r*.9,group.r+.3]],s*(k.across+.16),.05,frame);for(const x of group.at)k.box([x,group.r,s*(k.across+.22)],[.24,.26,.1],dull)}
    else if(group.at.length>1)for(const s of flip)k.box([(group.at[0]+group.at[1])/2,group.r+.02,s*(k.across-.16)],[Math.abs(group.at[0]-group.at[1])+group.r*1.2,.26,.05],frame)
  }
  k.boiler({tone:main,...b})
  const {y,r,R=r,front,smoke,back,end}=b
  k.chimney(o.chimney.x,y+r*.93,o.chimney.top,o.chimney.r,...o.chimney.look||[black])
  for(const [x,h,q,style,tone] of o.domes||[])k.dome(x,y+(x<smoke+(back-smoke)*.72?R:r)*.95,h,q,tone||fittings,style)
  if(o.cab)k.cab({tone:cab,top:roof,line,...o.cab})
  // Running boards with their edge
  if(p)for(const s of flip)for(const [x0,x1,h=p.y] of p.parts||[[p.x0,p.x1]]){k.box([(x0+x1)/2,h,s*(p.w+(p.inner??r*.72))/2],[x1-x0,.035,p.w-(p.inner??r*.72)],frame);k.box([(x0+x1)/2,h-.05,s*p.w],[x1-x0,p.edge??.12,.03],p.tone||frame)}
  // Handrails and pipes along the boiler
  if(o.rail!==false)for(const s of flip){
    // Where the boiler grows wider the rail moves out with it.
    const a=smoke+(back-smoke)*.55,c=smoke+(back-smoke)*.72,wide=x=>R===r||x>a?r:x<c?R:r+(R-r)*(x-a)/(c-a),at=x=>[x,y+wide(x)*.52,s*(wide(x)*.9+.09)],line=[front-.12,...R===r?[]:[a,c],end+.1]
    for(let i=1;i<line.length;i++)k.bar(at(line[i-1]),at(line[i]),.018,steel,.018,6)
    for(let i=0;i<6;i++){const p=at(front-.16+(end-front+.3)*i/5);k.bar(p,[p[0],p[1]-.02,s*wide(p[0])*.8],.014,steel,.014,6)}
  }
  // The saddle that carries the smokebox between the cylinders
  if(o.unit?.cyl&&o.unit.cyl.x<front&&o.unit.cyl.x>smoke-.7){const {x,l}=o.unit.cyl,w=Math.min(.62,k.across*.8);k.wedge([x-l*.42,x+l*.42,w],.7,[x-l*.36,x+l*.36,w*.86],y-r*.8,frame)}
  if(o.pipes!==false){
    k.tube([[end+.5,y+R*.55,R*.93],[back,y+R*.35,R*.98],[(smoke+back)/2,y+.02,r*1.05],[smoke-(smoke-back)*.12,y-.05,r*1.05]],[.035,.035,.035,.035],o.pipe||main,{n:8})
    // Sand pipes from the dome to the wheels
    if(o.sand!==undefined)for(const s of flip)for(const x of [-.35,.3])k.tube([[o.sand+x*.3,y+r*.85,s*r*.55],[o.sand+x*.7,y+r*.2,s*(r+.03)],[o.sand+x,y-r*.6,s*(r*.92)],[o.sand+x*1.1,1.2,s*(k.across)]],[.024,.024,.024,.024],o.pipe||main,{n:7})
    if(o.pump)for(const s of [o.pump[1]||1]){k.vase([[-.55,.01],[-.55,.17],[-.1,.17],[-.08,.08],[.05,.08],[.07,.17],[.5,.17],[.52,.01]],fittings,[o.pump[0],y-.15,s*(r+.24)],18);for(const q of [-.45,-.3,.2,.35])k.vase([[-.01,.185],[.01,.185]],fittings,[o.pump[0],y-.15+q,s*(r+.24)],18)}
  }
  if(o.steamPipes)for(const s of flip)for(const u of [o.unit].flat())k.tube([[u.cyl.x,y+.1,s*r*.9],[u.cyl.x,y-r*.5,s*(r*1.05)],[u.cyl.x,u.cyl.y+u.cyl.r+.2,s*(k.across+.1)]],[.16,.17,.17],soot,{n:12})
  // Smoke deflectors
  if(o.shields==='big')for(const s of flip){k.sheet([[front-1.05,p.y],[front+.42,p.y],[front+.42,y+r*.75],[front+.3,y+r*.95],[front-1.05,y+r*.95]],s*(p.w-.06),.02,main);for(const x of [front-.7,front+.1])k.bar([x,y+.35,s*(p.w-.07)],[x,y+.35,s*r*.8],.018,main,.018,6)}
  if(o.shields==='small')for(const s of flip){k.sheet([[front-1.2,y-.05],[front+.3,y-.05],[front+.45,y+.1],[front+.45,y+r*.95],[front-1.2,y+r*.95]],s*(r+.32),.02,main);for(const x of [front-.8,front+.05])k.bar([x,y+.3,s*(r+.32)],[x,y+.3,s*r*.85],.02,main,.02,6)}
  if(o.lamps)for(const [x,h,z,q=.13,tone=black] of o.lamps)for(const s of z?flip:[1]){k.lamp(x,h,s*z,q,tone);k.bar([x-.08,h,s*z],[z?x-.08:front-.08,z?Math.min(h-.2,1.2):y+r*.9,s*z],.02,black,.03,6)}
  if(o.buffers)k.buffers(o.buffers,1,{tone:o.beam||red,...o.buffing})
  const nose=o.nose||o.buffers
  if(o.frame!==false&&nose&&o.unit.at){const a=Math.max(...o.unit.at);for(const s of flip)k.box([(nose+a)/2,1.02,s*.5],[nose-a,.42,.04],frame)}
  if(o.tender)tender(k,{tone:main,wheel:wheels,line,frame,...o.tender})
  k.steam.valve=[mix(back,end,.4),y+R+.06,0];k.steam.whistle=o.whistle?[o.whistle,y+R*.97+.34,.15]:[k.steam.valve[0],y+R+.06,.2]
  if(o.whistle)k.vase([[0,.03],[.16,.03],[.17,.05],[.32,.05],[.35,.01]],brass,[o.whistle,y+R*.97,.15],12)
}
/** Lining: thin rings of colour beside the bands of a boiler. */
const lined=(k,{y,r},xs,look)=>{for(const x of xs)for(const o of [-.045,.045])k.turned([[-.008,r],[-.008,r+.014],[.008,r+.014],[.008,r]],look,{n:40,centre:[x+o,y,0]})}
/** Arches over the driving wheels. */
const splashers=(k,xs,r,y,look,edge,z=k.across,wide=.2)=>{for(const x of xs)for(const s of flip){const R=r+.07,a=Math.asin(Math.min(.98,Math.max(0,(y-r)/R))),pts=Array.from({length:19},(_,i)=>{const q=a+(Math.PI-2*a)*i/18;return [x+Math.cos(q)*R,r+Math.sin(q)*R]});k.sheet(pts,s*z,wide,look);if(edge)k.tube(pts.filter((_,i)=>!(i%3)).map(([p,q])=>[p,q,s*(z+wide/2)]),Array(7).fill(.014),edge,{n:6,steps:3})}}

export const steamers={
  locomotion(k){
    const r=.61,at=[.6,-.6],y=1.62,R=.61,rods=steel,wheels=iron
    k.wheelset(at[0],r,{spokes:10,tone:wheels,rim:dull,crank:.3,weight:0,phase:[0,0]});k.wheelset(at[1],r,{spokes:10,tone:wheels,rim:dull,crank:.3,weight:0,phase:[Math.PI/2,Math.PI/2]})
    k.turned([[-1.55,.01],[-1.6,.2],[-1.5,R],[1.5,R],[1.6,.2],[1.55,.01]],black,{n:36,centre:[0,y,0]})
    for(let i=0;i<7;i++)k.turned([[-.02,R],[-.02,R+.012],[.02,R+.012],[.02,R]],iron,{n:36,centre:[-1.44+i*.48,y,0]})
    const Z=k.across+.16
    at.forEach((x,i)=>{
      const pin=d=>{const a=-d/r+(i?Math.PI/2:0);return [x+Math.cos(a)*.3,r+Math.sin(a)*.3]},L=2.35,top=d=>{const [px,py]=pin(d);return py+Math.sqrt(L*L-(px-x)**2)}
      // The cylinder stands in the boiler, its rod carries a beam across, from which two rods reach down to the wheels.
      k.vase([[y+.3,.2],[y+.8,.2],[y+.8,.25],[y+.86,.25],[y+.88,.02]],black,[x,0,0],24)
      k.moves(d=>new T.Matrix4().makeTranslation(x,top(d),0),()=>{k.box([0,0,0],[.09,.13,Z*2+.1],iron);k.bar([0,0,0],[0,-.85,0],.028,steel);for(const s of flip)k.bar([0,0,s*.33],[0,-.28,s*.33],.02,steel)})
      for(const s of flip)k.moves(d=>{const [px,py]=pin(d),h=top(d);return new T.Matrix4().makeRotationZ(Math.atan2(px-x,h-py)).setPosition(px,py,s*Z)},()=>{k.bar([0,0,0],[0,L,0],.028,rods,.028,10);k.bar([0,.2,0],[0,L-.3,0],.04,rods,.03,10);k.spun([[-.05,.01],[-.05,.07],[.05,.07],[.05,.01]],rods,14)})
      // Parallel motion: guide posts beside the cylinder
      for(const s of flip)for(const o of [-.24,.24])k.bar([x+o,y+.5,s*.3],[x+o,y+1.85,s*.3],.02,iron,.02,8)
    })
    for(const s of flip)k.box([0,y+1.86,s*.3],[1.75,.06,.05],iron)
    // Coupling rods, on pins a quarter of a turn from the front crank
    for(const s of flip)k.moves(d=>{const a=-d/r+Math.PI/2;return new T.Matrix4().makeTranslation(Math.cos(a)*.3,r+Math.sin(a)*.3,s*(Z+.1))},()=>{k.box([0,0,0],[1.2,.07,.035],rods);for(const x of at)k.spun([[-.03,.01],[-.03,.07],[.03,.07],[.03,.01]],rods,14,[x,0,0])})
    k.moves(d=>new T.Matrix4().makeRotationZ(-d/r).setPosition(at[0],r,0),()=>{for(const s of flip)k.bar([.3,0,s*(Z+.04)],[0,.3,s*(Z+.06)],.03,iron,.03,8)})
    for(const s of flip){k.box([0,1.02,s*.62],[2.9,.16,.09],black);k.box([0,1.13,s*.78],[2.7,.04,.3],wood)}
    k.tube([[1.45,y+.25,0],[1.85,y+.42,0],[2,y+.8,0],[2,y+1.1,0]],[.24,.24,.22,.21],black,{n:18});k.vase([[y+.9,.21],[4.15,.19],[4.15,.25],[4.22,.25],[4.22,.16],[4,.15]],black,[2,0,0])
    k.vase([[y+R-.05,.12],[y+R+.18,.12],[y+R+.2,.02]],brass,[0,0,0],16);k.box([-1.75,y-.55,0],[.06,.5,.6],iron);k.bar([-1.63,y+.1,0],[-1.75,y+.1,0],.2,iron)
    // Tender: a wooden cart with an iron water butt
    const m=-4.05;for(const x of [.8,-.8])k.wheelset(m+x,.38,{spokes:8,tone:wheels,rim:dull})
    k.box([m,.86,0],[3.6,.16,1.3],wood);for(const s of flip){k.box([m,1.12,s*.72],[3.5,.36,.05],wood);k.box([m,.7,s*.86],[2.8,.12,.08],wood)}k.box([m-1.76,1.12,0],[.05,.36,1.44],wood);k.box([m+1.76,1.05,0],[.05,.24,1.44],wood)
    k.turned([[-.75,.01],[-.75,.42],[.75,.42],[.75,.01]],iron,{n:28,centre:[m-.35,1.36,0]});k.heap(m+.6,m+1.7,.6,.98,.3)
    Object.assign(k.steam,{chimneys:[[2,4.22,.19]],valve:[0,y+R+.2,0],driver:r})
    k.track(-6.5,2.8,{gap:.9})
  },
  adler(k){
    // Colours, boards on the boiler, dome, valve and chimney after a photograph of the replica in Nuremberg
    const green=paint('#2c6a2c'),yellow=paint('#b5281f'),b={y:1.52,r:.5,front:1.55,smoke:1.0,back:-1.0,end:-1.65,R:.5}
    k.wheelset(0,.686,{spokes:16,tone:red,rim:dull});for(const x of [1.14,-1.14])k.wheelset(x,.457,{spokes:12,tone:red,rim:dull})
    // Outside frame of wood between iron plates
    for(const s of flip){k.box([0,.98,s*.98],[4,.17,.1],yellow);for(const x of [0,1.14,-1.14]){k.sheet([[x-.12,.9],[x+.12,.9],[x+.1,(x?.457:.686)-.12],[x-.1,(x?.457:.686)-.12]],s*.98,.09,yellow);k.bar([x-.4,1.12,s*.98],[x+.4,1.12,s*.98],.03,black,.03,6)}k.box([.2,1.1,s*.84],[3.6,.03,.4],wood)}
    for(const x of [1.95,-1.95])k.box([x,.98,0],[.16,.26,2.25],yellow)
    for(const s of flip)for(const e of flip)k.turned([[0,.14],[.32*e,.17],[.36*e,.01]],['#4a2c1c','leather'],{n:16,centre:[2*e,.98,s*.78]})
    k.boiler({...b,style:'round',bands:4,tone:green,band:brass,box:black,low:.75})
    k.box([1.28,b.y-.55,0],[.55,.35,.9],black)
    k.chimney(1.28,b.y+.45,4.1,.19,black);k.vase([[3.82,.2],[3.84,.21],[4.05,.24],[4.24,.31],[4.27,.32],[4.27,.27],[4.0,.17]],brass,[1.28,0,0]);for(const y of [2.55,3.2])k.vase([[y,.2],[y+.02,.21],[y+.04,.2]],brass,[1.28,0,0])
    k.vase([[b.y+.42,.2],[b.y+.45,.19],[b.y+.82,.19],[b.y+.83,.21],[b.y+.86,.2],[b.y+.97,.15],[b.y+1.03,.07],[b.y+1.05,.01]],copper,[.62,0,0]);k.vase([[b.y+.45,.1],[b.y+.5,.05],[b.y+.66,.05],[b.y+.7,.1],[b.y+.82,.1],[b.y+.84,.045],[b.y+1.35,.045],[b.y+1.37,.07],[b.y+1.39,.01]],brass,[.12,0,0]);k.vase([[b.y+.45,.07],[b.y+.8,.035],[b.y+.95,.02]],brass,[-1.35,0,0])
    for(let i=0;i<22;i++){const a=i/22*Math.PI*2;k.bar([-.98,b.y+Math.cos(a)*(b.r+.001),Math.sin(a)*(b.r+.001)],[.98,b.y+Math.cos(a)*(b.r+.001),Math.sin(a)*(b.r+.001)],.006,black,.006,4)}
    for(const s of flip){k.sheet([...Array.from({length:15},(_,i)=>{const a=.35+i/14*(Math.PI-.7);return [Math.cos(a)*.8,.686+Math.sin(a)*.8]}),...Array.from({length:15},(_,i)=>{const a=Math.PI-.35-i/14*(Math.PI-.7);return [Math.cos(a)*.73,.686+Math.sin(a)*.73]})],s*.88,.16,brass);k.sign(-.2,b.y+.2,s*.53,.55,.13);k.lamp(1.5,b.y+.12,s*.6,.13,brass)}
    k.turned([[-1.68,.01],[-1.67,.42],[-1.6,.53],[-1.02,.53],[-1.02,.5]],black,{n:32,centre:[0,b.y,0]})
    // The driver stood in the open behind the firebox.
    k.box([-1.72,1.12,0],[.6,.05,1.9],wood);for(const s of flip){k.bar([-1.97,1.12,s*.92],[-1.97,2.05,s*.92],.02,steel);k.bar([-1.48,1.12,s*.92],[-1.48,2.05,s*.92],.02,steel);k.bar([-1.48,2.05,s*.92],[-1.97,2.05,s*.92],.02,steel)}
    const m=-3.6;for(const x of [.72,-.72])k.wheelset(m+x,.457,{spokes:12,tone:red,rim:dull})
    for(const s of flip){k.box([m,.9,s*.98],[2.7,.16,.1],yellow);for(const x of [.72,-.72])k.box([m+x,.6,s*.98],[.22,.45,.1],yellow)}
    k.box([m,1.02,0],[2.7,.06,2],wood);k.pad([m-.28,1.45,0],[2.05,.8,1.9],green,[],.12);k.box([m-.28,1.82,0],[2.09,.05,1.95],black);for(const s of flip)k.box([m+1.0,1.35,s*.93],[.7,.6,.05],green);k.heap(m+.72,m+1.3,.88,1.1,.45)
    for(const s of flip)k.turned([[0,.14],[-.32,.17],[-.36,.01]],['#4a2c1c','leather'],{n:16,centre:[m-1.35,.98,s*.78]})
    Object.assign(k.steam,{valve:[.12,b.y+1.39,0],whistle:[-1.35,b.y+.95,0],driver:.686})
    k.track(-6.4,3.2,{gap:.85})
  },
  crampton(k){
    const green=paint('#23573a'),b={y:1.58,r:.62,front:4.75,smoke:3.95,back:.95,end:.25,R:.62}
    steam(k,{unit:{at:[0],r:1.05,c:.275,cyl:{x:2.75,y:1.05,r:.24,l:.72,z:1.14,rod:1.7},gear:false,spokes:20,chest:'slide',tone:green},lead:{at:[4.89,2.95],r:.62,spokes:12,outside:true},boiler:{...b,box:green,band:brass,bands:4,low:.7},
      chimney:{x:4.35,top:3.95,r:.23,look:[black,'cap',copper]},domes:[[1.6,.62,.3,'round',brass]],tones:{main:green,frame:black,wheels:green},board:{y:1.42,w:1.25,inner:.6,parts:[[.98,5.0]],edge:.16,tone:green},buffers:5.45,beam:red,pipes:false,whistle:.6,
      tender:{x1:-1.75,x0:-6.2,y1:2.05,w:1.2,r:.6,axles:[1.2,-1.2],coal:.45}})
    splashers(k,[0],1.05,1.45,green,brass,k.across,.24)
    for(const s of flip){k.box([2.05,.98,s*1.02],[6.7,.24,.05],green);k.sheet([[-1.35,1.42],[-.2,1.42],[-.2,2.35],[-.7,2.35],[-1.1,1.9],[-1.35,1.9]],s*1.16,.03,green)}
    k.box([-.8,1.4,0],[1.3,.06,2.3],wood);k.box([.2,2.55,0],[.03,.75,1.7],green);for(const s of flip)k.turned([[0,.17],[.012,.17]],glass,{n:18,centre:[.22,2.66,s*.5]})
    k.track(-7.2,6)
  },
  jupiter(k){
    const blue=paint('#1d3d7a'),crimson=paint('#8d1b22'),b={y:2.05,r:.62,front:4.35,smoke:3.45,back:.35,end:-.75,R:.72}
    steam(k,{unit:{at:[1.2,-1.2],r:.787,c:.305,main:0,cyl:{x:3.75,y:.92,r:.26,l:.82,z:1.12},gear:false,spokes:14,chest:'slide',paint:crimson},lead:{at:[4.45,3.05],r:.36,spokes:9},boiler:{...b,tone:['#48535c','metal'],box:black,band:brass,bands:4,style:'round',low:1.1},
      chimney:{x:3.95,top:4.45,r:.24,look:[black,'balloon']},domes:[[2.45,.72,.3,'bell',crimson],[-.05,.9,.34,'bell',crimson]],tones:{main:crimson,frame:black,wheels:crimson,cab:crimson,roof:blue,line:brass},
      cab:{x0:-2.25,x1:-.72,y0:1.35,y1:3.25,w:1.32,rise:.26,windows:[[-1.1,2.6,.5,.8],[-1.75,2.6,.5,.8]]},board:{y:1.62,w:1.2,inner:.6,x0:-.7,x1:4.1,tone:brass,edge:.05},pipes:false,whistle:.3,
      tender:{x1:-2.75,x0:-7.1,y1:2.05,w:1.28,r:.36,pairs:[[1.25,[.7,-.7]],[-1.25,[.7,-.7]]],american:true,tone:crimson,coal:0,line:brass,wheel:crimson,frame:blue}})
    for(const x of [2.45,-.05])for(const y of [.12,.5])k.vase([[y,.335],[y+.03,.335]],brass,[x,b.y+.6,0])
    // The bell in its frame, the great lamp in front, wood for the fire
    k.box([1.35,b.y+.72,0],[.24,.1,.5],blue);for(const s of flip)k.bar([1.35,b.y+.72,s*.24],[1.35,b.y+1.15,s*.24],.025,brass);k.vase([[b.y+.78,.19],[b.y+.86,.15],[b.y+1.05,.1],[b.y+1.12,.02]],brass,[1.35,0,0])
    k.box([4.55,b.y+.75,0],[.5,.08,.6],blue);k.box([4.55,b.y+1.05,0],[.5,.52,.5],crimson);k.lamp(4.8,b.y+1.05,0,.21,brass);for(const s of flip)k.bar([4.35,b.y+.35,s*.3],[4.75,b.y+.72,s*.25],.022,brass)
    k.pilot(4.95,{tone:crimson,long:1.25,half:1.2,y:.8});k.box([4.6,1.3,0],[.8,.1,1.5],crimson)
    let s=3;const roll=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<58;i++){const x=-3.05-(i%15)*.21,h=2.1+Math.floor(i/15)*.15;k.bar([x,h,-.95+roll()*.12],[x+(roll()-.5)*.06,h+roll()*.03,.95-roll()*.12],.075,['#8c6a45','wood'],.07,7)}
    k.track(-8.2,7)
  },
  stirling(k){
    const green=paint('#2f6b3b'),dark=paint('#16331f'),b={y:2.2,r:.6,front:4.7,smoke:3.9,back:.72,end:-.8,R:.62}
    steam(k,{unit:{at:[0],r:1.232,c:.355,cyl:{x:3.55,y:1.12,r:.27,l:.85,z:.97},gear:false,spokes:22,tone:green,chest:'none'},lead:{at:[4.5,2.55],r:.6,spokes:12},trail:{at:[-2.45],r:.62,spokes:12},boiler:{...b,tone:green,box:black,band:black,bands:3,door:'dome',low:1.1},
      chimney:{x:4.35,top:4.05,r:.23,look:[black,'cap']},domes:[],tones:{main:green,frame:dark,wheels:green,line:white},board:{y:1.35,w:1.17,inner:.6,x0:-3.3,x1:5.15,edge:.1,tone:dark},buffers:5.35,
      cab:{x0:-2.35,x1:-.85,y0:1.35,y1:3.2,w:1.15,rise:.28,windows:[[-1.45,2.65,.55,.6]],notch:.5,round:0},pipes:false,lamps:[[5.05,1.62,.85,.1]],
      tender:{x1:-3.55,x0:-8.97,y1:2.1,w:1.2,r:.6,axles:[2,0,-2],coal:.5,line:white}})
    lined(k,b,[2.85,1.8],white);splashers(k,[0],1.232,1.35,green,brass,k.across+.02,.26);splashers(k,[-2.45],.62,1.35,green)
    // Openings in the great splasher
    for(const s of flip)for(let i=0;i<9;i++){const a=.35+i*(Math.PI-.7)/8;k.at([Math.cos(a)*1.02,1.232+Math.sin(a)*1.02,s*(k.across+.155)],[0,0,a],()=>k.box([0,0,0],[.26,.1,.012],black))}
    k.vase([[b.y+.55,.16],[b.y+.8,.13],[b.y+1.0,.16],[b.y+1.02,.01]],brass,[-.35,0,0])
    k.track(-10.2,6.4)
  },
  t3(k){
    const green=paint('#2b4d36'),b={y:1.95,r:.58,front:2.95,smoke:2.2,back:-.35,end:-1.45,R:.58}
    steam(k,{unit:{at:[1.5,0,-1.5],r:.55,c:.275,main:1,cyl:{x:2.75,y:.62,r:.2,l:.68,z:1.13},spokes:10,chest:'slide',wide:.13,gear:false},boiler:{...b,tone:green,band:green,box:black,low:1.05},chimney:{x:2.55,top:3.85,r:.17,look:[black,'cap']},domes:[[1.05,.75,.3,'round',green],[.1,.42,.2,'flat',green]],
      tones:{main:green,frame:black,wheels:red,roof:black},cab:{x0:-3.05,x1:-1.4,y0:1.2,y1:2.95,w:1.32,rise:.22,windows:[[-2.05,2.45,.55,.55]],open:false},board:{y:1.22,w:1.32,inner:.5,x0:-1.4,x1:3.3,tone:red},buffers:3.48,sand:.1,whistle:-1,lamps:[[3.45,1.42,.9,.12],[3.2,2.85,0,.13]],frame:false})
    // Water tanks at the sides, coal behind, buffers there as well
    for(const s of flip)k.pad([-.35,1.62,s*1.08],[2.05,.78,.44],green,[],.03)
    k.box([-3.35,1.75,0],[.6,1.1,2.5],green);k.heap(-3.62,-3.08,1.1,2.25,.3);k.buffers(-3.63,-1);for(const s of flip)k.box([-.2,.85,s*.5],[7.3,.4,.04],black)
    k.vase([[0,.1],[.45,.1],[.47,.01]],brass,[-.75,b.y+.55,0],14);k.track(-4.9,4.7)
  },
  darjeeling(k){
    const blue=paint('#1e4f86'),b={y:1.42,r:.42,front:1.95,smoke:1.4,back:-.35,end:-1.0,R:.42}
    steam(k,{unit:{at:[.84,-.84],r:.33,c:.17,main:1,cyl:{x:1.75,y:.42,r:.15,l:.42,z:.66,rod:1.6},gear:false,spokes:8,wide:.1,chest:'slide',tone:black},boiler:{...b,tone:blue,band:brass,bands:3,box:black,low:.7},chimney:{x:1.7,top:2.62,r:.12,look:[black,'cap',brass]},domes:[[.3,.55,.2,'bell',brass]],
      tones:{main:blue,frame:black,wheels:black,roof:black,line:white},cab:{x0:-1.95,x1:-.95,y0:.75,y1:2.25,w:.95,rise:.16,windows:[[-1.4,1.82,.5,.55]],over:.12},board:{y:.75,w:.95,inner:.3,x0:-.95,x1:2.3,tone:red,edge:.08},pipes:false,rail:false,lamps:[[2.1,1.75,0,.16]]})
    // The saddle tank over the boiler, coal in front of the cab, the sand boys' seat before the smokebox
    k.loft([-.3,.95].map(x=>[...Array.from({length:15},(_,i)=>{const a=i/14*Math.PI;return [x,b.y+.02+Math.sin(a)*.6,Math.cos(a)*.66]}),[x,b.y-.32,-.66],[x,b.y-.32,.66]]),blue)
    k.box([-.72,b.y+.25,0],[.4,.75,1.3],blue);k.heap(-.9,-.52,.6,b.y+.6,.2)
    for(const e of flip){const x=e>0?2.35:-2;k.box([x,.62,0],[.07,.28,1.6],red);k.turned([[0,.08],[.18*e,.08],[.2*e,.17],[.24*e,.17],[.25*e,.01]],black,{n:18,centre:[x,.62,0]})}
    k.box([2.15,.8,0],[.4,.04,1.5],wood);k.track(-2.9,3.2,{gap:.55,long:1.35})
  },
  p8(k){
    const b={y:2.75,r:.8,front:6.15,smoke:4.65,back:-1.25,end:-3.15,R:.8}
    steam(k,{unit:{at:[2.29,0,-2.29],r:.875,c:.315,main:0,cyl:{x:4.96,y:.95,r:.32,l:.9,z:1.13},spokes:15},lead:{at:[6.06,3.86],r:.5},boiler:{...b,style:'belpaire',low:1.5},chimney:{x:5.45,top:4.5,r:.24,look:[black,'cap']},domes:[[3.35,.62,.36,'round'],[1.5,.55,.32,'round'],[.05,.42,.3,'flat']],sand:1.5,pump:[4.15,1],
      cab:{x0:-4.45,x1:-3.1,y0:1.6,y1:3.45,w:1.45,rise:.42,windows:[[-3.55,2.85,.42,.75],[-4.05,2.85,.42,.75]]},board:{y:1.95,w:1.42,parts:[[-3.1,4.3],[4.3,6.15,1.62]]},buffers:6.25,lamps:[[6.2,1.52,.88],[6.1,4,0]],shields:'small',steamPipes:true,whistle:-1.6,
      tender:{x1:-4.75,x0:-11.1,y1:2.75,pairs:[[1.85,[.88,-.88]],[-1.85,[.88,-.88]]]}})
    k.track(-12.6,7.9)
  },
  s36(k){
    const green=paint('#234b34'),b={y:2.85,r:.86,front:6.7,smoke:4.9,back:-1.6,end:-3.6,R:.86}
    steam(k,{unit:{at:[2.08,0,-2.08],r:.935,c:.335,main:1,cyl:{x:4.95,y:.98,r:.33,l:.95,z:1.13},spokes:16},lead:{at:[6.05,3.85],r:.475},trail:{at:[-5.33],r:.6,outside:true},boiler:{...b,tone:green,band:brass,box:black,door:'dome',low:1.5},chimney:{x:5.75,top:4.55,r:.27,look:[black,'cap',brass]},domes:[[3.05,.6,.4,'round',green],[.75,.5,.34,'flat',green]],sand:.75,pump:[2,-1],
      tones:{main:green,frame:black,wheels:red,cab:green,roof:black,line:brass},cab:{x0:-5.15,x1:-3.55,y0:1.65,y1:3.5,w:1.48,rise:.42,windows:[[-4.05,2.9,.5,.75],[-4.65,2.9,.5,.75]]},board:{y:2.02,w:1.45,parts:[[-3.55,6.05]]},buffers:7.15,lamps:[[7,1.55,.88],[6.75,4.05,0]],steamPipes:true,whistle:-2,
      tender:{x1:-5.55,x0:-12.91,y1:2.75,pairs:[[1.95,[1,-1]],[-1.95,[1,-1]]],line:brass}})
    k.track(-15,8.4)
  },
  russianE(k){
    const green=paint('#2b5136'),b={y:3.05,r:.86,front:5.75,smoke:4.2,back:-1.7,end:-3.6,R:.86}
    steam(k,{unit:{at:[2.88,1.44,0,-1.44,-2.88],r:.66,c:.35,main:2,cyl:{x:4.3,y:.95,r:.325,l:.95,z:1.2,rod:2.75},spokes:12},boiler:{...b,tone:green,band:green,box:black,style:'belpaire',low:1.4},chimney:{x:5,top:5.1,r:.25,look:[black,'cap']},domes:[[2.8,.7,.4,'round',green],[.6,.6,.36,'round',green]],sand:.6,pump:[4.3,1],
      tones:{main:green,frame:black,wheels:red,cab:green,roof:black,line:cream},cab:{x0:-5.35,x1:-3.55,y0:1.7,y1:3.95,w:1.6,rise:.45,windows:[[-4.1,3.2,.55,.8],[-4.8,3.2,.55,.8]],open:false},board:{y:1.9,w:1.6,x0:-3.55,x1:5.7,tone:red},buffers:6.1,lamps:[[5.95,1.6,.95,.12],[5.9,4.35,0,.2]],whistle:-1.2,
      tender:{x1:-5.7,x0:-13.2,y1:2.85,w:1.6,pairs:[[1.95,[.9,-.9]],[-1.95,[.9,-.9]]],line:cream}})
    for(const s of flip){k.bar([-3.5,2.85,s*1.58],[5.6,2.85,s*1.58],.02,steel,.02,6);for(let i=0;i<8;i++)k.bar([-3.4+i*1.27,1.9,s*1.58],[-3.4+i*1.27,2.85,s*1.58],.016,steel,.016,6)}
    k.track(-14.5,7.4)
  },
  a3(k){
    const green=paint('#3f7a3a'),b={y:2.86,r:.83,front:6.85,smoke:5.2,back:-1.2,end:-3.4,R:.97}
    steam(k,{unit:{at:[2.21,0,-2.21],r:1.016,c:.33,main:1,cyl:{x:4.95,y:1.1,r:.29,l:.9,z:1.1},spokes:20,tone:green},lead:{at:[6.02,4.1],r:.483},trail:{at:[-4.88],r:.559,outside:true},boiler:{...b,tone:green,band:black,box:black,bands:6,door:'dome',low:1.5},chimney:{x:5.95,top:3.98,r:.27,look:[black,'cap']},domes:[[1.7,.12,.36,'round',green]],
      tones:{main:green,frame:black,wheels:green,cab:green,roof:black,line:white},cab:{x0:-5.4,x1:-3.35,y0:1.55,y1:3.25,w:1.37,rise:.46,windows:[[-4.0,2.72,.5,.62],[-4.6,2.72,.5,.62]]},board:{y:1.62,w:1.36,x0:-3.35,x1:6.95,tone:green,edge:.1},buffers:7.07,lamps:[[7.0,1.75,.9,.1]],whistle:-2.2,pipes:false,
      tender:{x1:-5.9,x0:-13.09,y1:2.85,w:1.32,r:.635,axles:[1.83,.23,-1.45,-3.05],line:white,spokes:12}})
    lined(k,{y:b.y,r:b.r},[4.0,2.9],white);splashers(k,[2.21,0,-2.21],1.016,1.62,green,brass,k.across+.02,.22)
    k.track(-15,8.9)
  },
  br01(k){
    const b={y:3.1,r:.9,front:8.35,smoke:5.9,back:-1.25,end:-3.6,R:.9}
    steam(k,{unit:{at:[2.35,0,-2.35],r:1,c:.33,main:1,cyl:{x:5.55,y:1.05,r:.325,l:.98,z:1.14},spokes:18},lead:{at:[6.65,4.45],r:.5},trail:{at:[-5.35],r:.625,outside:true},boiler:{...b,box:black,low:1.5,bands:6},chimney:{x:7.0,top:4.55,r:.3,look:[black,'low']},domes:[[4.3,.42,.34,'flat'],[2.6,.38,.4,'round'],[1,.42,.34,'flat']],sand:1,pump:[3.45,1],
      cab:{x0:-5.3,x1:-3.55,y0:1.75,y1:3.55,w:1.5,rise:.42,windows:[[-4.1,2.95,.5,.72],[-4.75,2.95,.5,.72]]},board:{y:2.2,w:1.48,parts:[[-3.55,7.1]]},buffers:8.95,lamps:[[8.75,1.6,.88],[8.35,4.1,0]],shields:'big',steamPipes:true,whistle:-1.7,
      tender:{x1:-5.7,x0:-13.85,y1:3.05,w:1.47,pairs:[[2.1,[.95,-.95]],[-2.1,[.95,-.95]]]}})
    // The feed-water heater across the smokebox
    k.at([7.75,b.y+.83,0],[0,Math.PI/2,0],()=>k.turned([[-1.05,.01],[-1.05,.2],[1.05,.2],[1.05,.01]],black,{n:20}))
    k.box([8.55,1.33,0],[.75,.04,2.6],black)
    k.track(-15.2,10.3)
  },
  d51(k){
    const b={y:2.5,r:.78,front:5.9,smoke:4.25,back:-1.55,end:-3.3,R:.8}
    steam(k,{unit:{at:[2.33,.78,-.78,-2.33],r:.7,c:.33,main:1,cyl:{x:4.25,y:.86,r:.3,l:.88,z:.98,rod:2.35},spokes:0,pockets:8},lead:{at:[5],r:.43,spokes:0},trail:{at:[-4.35],r:.43,outside:true,spokes:0},boiler:{...b,box:black,low:1.3},chimney:{x:5.15,top:3.98,r:.23,look:[black,'cap']},tones:{main:black,wheels:black},sand:2.4,
      cab:{x0:-5.05,x1:-3.25,y0:1.35,y1:3.3,w:1.35,rise:.38,windows:[[-3.8,2.75,.5,.62],[-4.4,2.75,.5,.62]]},board:{y:1.95,w:1.36,x0:-3.25,x1:5.4,tone:white,edge:.04},nose:6.35,lamps:[[6,3.5,0,.2,brass]],shields:'big',steamPipes:true,whistle:-1.6,
      tender:{x1:-5.35,x0:-12.4,y1:2.6,w:1.32,r:.43,pairs:[[2,[.85,-.85]],[-2,[.85,-.85]]],beam:null,spokes:0}})
    // One long cover for steam dome and sand box, the pre-heater in front of the chimney
    k.loft([.5,.75,3.2,3.45].map((x,i)=>{const h=i%3?.52:.36,w=i%3?.42:.36;return k.oval(0,0,0,1,1,24,3).map(([a,,c])=>[x,b.y+.55+(c>0?c*(h+.18):c*.2),a*w])}),black)
    k.at([5.62,b.y+.78,0],[0,Math.PI/2,0],()=>k.turned([[-1,.01],[-1,.19],[1,.19],[1,.01]],black,{n:20}))
    // Holes of the box wheels, the plate with the number
    k.box([6.35,1.0,0],[.12,.4,2.4],black);k.knuckle(6.38);k.knuckle(-12.4,-1);k.box([6.2,1.3,0],[.5,.05,2.4],black);k.sign(6.02,b.y,0,.02,.02);k.box([6.05,b.y,0],[.02,.17,.62],brass)
    for(const s of flip)k.ladder(6.3,.3,1.3,1.05,s);k.track(-13.5,7.7)
  },
  // No. 4000 as delivered in 1941. The axles follow the published wheelbases (engine 22.09 m, all driving wheels 14.4 m, each group 5.56 m, with the tender 35.84 m), the rest a photograph of that year.
  bigboy(k){
    const b={y:3.2,r:1.2,R:1.353,front:11,smoke:7.9,back:-.5,end:-6.9},grey=paint('#56595c'),pale=paint('#d9d5c8'),pipe=paint('#2b2c2e'),front=[9.286,7.432,5.578,3.724],back=[.447,-1.407,-3.261,-5.115]
    const around=(x,a,r)=>[x,b.y+Math.sin(a)*r,Math.cos(a)*r]
    steam(k,{unit:[[front,11.05],[back,2.1]].map(([at,x])=>({at,r:.864,c:.406,main:2,cyl:{x,y:1.08,r:.42,l:1.25,z:1.3},spokes:0,pockets:8,wide:.14})),
      trail:{at:[-6.735,-8.84],r:.533,n:32,outside:true,spokes:0},boiler:{...b,box:grey,low:1.8,bands:8,door:'flat'},chimney:{x:9.2,top:4.93,r:.33,look:[soot,'plain']},tones:{main:black,wheels:black},rail:false,pipes:false,
      cab:{x0:-9.3,x1:-6.9,y0:2.05,y1:4.3,w:1.6,rise:.34,windows:[[-7.65,3.68,.66,.7],[-8.45,3.68,.6,.7]],open:false,over:.45},board:{y:2.98,w:1.6,inner:1.16,x0:-6.9,x1:10.7},buffers:false,
      tender:{x1:-10.35,x0:-23.95,y0:1.3,y1:4.2,w:1.6,r:.533,axles:[1.475,-.252,-1.979,-3.706,-5.433],pairs:[[5.065,[.99,-.99]]],american:true,coalTo:.4,spokes:0,coal:.6,wheel:black,n:32}})
    for(const x of [13.25,10.786])k.wheelset(x,.457,{tone:black,n:32})
    // Two chimneys in one casing
    k.chimney(8.25,b.y+1.1,4.93,.33,soot,'plain')
    part('chimney',()=>k.loft([[4.2,.52],[4.8,.47],[4.86,.5],[4.9,.5]].map(([y,w])=>k.oval(8.72,y,0,w+.5,w,28,3)),black))
    // Low sand boxes that follow the boiler, the steam dome between them, the cover of the valves before the cab
    const hump=(x0,x1,r,h,wide)=>part('dome',()=>k.loft([[x0,.02],[x0-.1,h*.8],[x0-.22,h],[x1+.22,h],[x1+.1,h*.8],[x1,.02]].map(([x,q])=>[...Array.from({length:11},(_,i)=>around(x,Math.PI/2+(i/5-1)*wide,r+q*(1-Math.abs(i/5-1)**6*.6))),around(x,Math.PI/2+wide,r-.1),around(x,Math.PI/2-wide,r-.1)]),black,{smooth:true}))
    hump(6.3,3.6,b.r,.32,.62);hump(.5,-2.2,b.R,.27,.56);hump(-4.3,-6.5,b.R,.17,.4);k.dome(1.35,b.y+b.R-.03,.24,.42,black,'flat')
    for(const [x,h] of [[5.5,b.r+.3],[4.4,b.r+.3],[-.4,b.R+.25],[-1.4,b.R+.25]])k.vase([[0,.2],[.06,.2],[.08,.02]],black,[x,b.y+h,0],16)
    for(const s of flip)for(const [from,list,r] of [[4.95,[8.36,6.5,4.65,2.75],b.r],[-.85,[1.35,-.48,-2.33,-4.18],b.R]])for(const x of list){const x0=from+(x-from)*.3,h=x=>x>3.3?b.r:x>1.85?b.r+(3.3-x)/1.45*(b.R-b.r):b.R;part('dome',()=>k.tube([[x0,.95],[x0+(x-x0)*.35,.62],[x0+(x-x0)*.8,.3],[x,-.05]].map(([x,a])=>{const [,y,z]=around(x,a,h(x)+.03);return [x,y,s*z]}).concat([[x,1.5,s*k.across]]),.022,pipe,{n:4,steps:2}))}
    // Safety valves and the whistle, which lies flat so that it stays below the bridges
    for(const z of [-.16,.16])k.vase([[0,.07],[.2,.07],[.24,.03],[.25,.01]],dull,[7.1,b.y+b.r-.03,z],10);k.bar([6.75,4.52,.42],[7.35,4.52,.42],.055,dull,.055,10);k.bar([7.05,4.2,.42],[7.05,4.5,.42],.03,dull,.03,6)
    // Boards with the number, the bell and two lamps on the front of the smokebox, and its ring of bolts
    k.vase([[4.36,.21],[4.42,.18],[4.62,.11],[4.7,.02]],brass,[11.2,0,0],18);part('trainbell',()=>{for(const s of flip)k.bar([11.2,4.2,s*.26],[11.2,4.74,s*.22],.03,black,.03,6);k.bar([11.2,4.72,-.24],[11.2,4.72,.24],.03,black,.03,6);k.box([11.1,4.2,0],[.34,.08,.6],black)})
    for(const s of flip){k.box([10.35,4.6,s*.52],[1,.34,.12],black);k.letters('4000',10.35,4.6,s*.59,.2,pale);k.box([10.35,4.35,s*.5],[.6,.3,.05],black);k.lamp(11.1,4.12,s*.92,.1,black)}
    part('boiler',()=>{for(let i=0;i<24;i++){const [,y,z]=around(0,i/24*Math.PI*2,1.06);k.bar([11,y,z],[11.05,y,z],.024,dull,.024,5)}})
    for(const s of flip){
      // Handrails from the cab over the whole boiler and down its front
      part('handrail',()=>{const line=x=>{const [,y,z]=around(x,1.02,(x>3.3?b.r:x<1.85?b.R:b.r+(3.3-x)/1.45*(b.R-b.r))+.1);return [x,y,s*z]};k.tube([line(-6.85),line(-3),line(1.6),line(3.5),line(7),line(10.7),[11.1,3.95,s*1.08],[11.1,3.35,s*1.3],[10.7,3,s*1.4]],.02,steel,{n:6,steps:3});for(let i=0;i<12;i++){const [x,y,z]=line(-6.4+i*1.5);k.bar([x,y,z],[x,y-.1,z*.9],.015,steel,.015,5)}})
      // Steam for the rear cylinders runs outside, below the air tanks. The front ones get it through joints that can swing.
      part('steampipe',()=>{k.tube([[8.3,3.05,s*.95],[7.2,2.82,s*1.36],[5.9,2.45,s*1.46],[4.4,2.3,s*1.46],[2.8,2.28,s*1.42],[2.15,2.05,s*1.36],[2.1,1.6,s*1.3]],.165,black,{n:14});k.tube([[9.5,2.55,s*.7],[10.4,2.15,s*1.2],[11,2,s*1.3],[11.05,1.6,s*1.3]],.15,black,{n:12})})
      part('airpump',()=>{for(const [x0,x1] of [[4.6,1.5],[1.1,-1.7]])k.turned([[x0-.06,.02],[x0-.02,.14],[x0-.1,.2],[x1+.1,.2],[x1+.02,.14],[x1+.06,.02]].map(([x,r])=>[-x,r]),black,{n:18,centre:[0,2.7,s*1.42],turn:[0,Math.PI,0]})})
      for(const [y,z,x0,x1] of [[2.86,1.56,10.6,-6.8],[2.8,1.5,10.4,5]])k.bar([x0,y,s*z],[x1,y,s*z],.028,pipe,.028,6)
      k.tube([[-1.9,2.7,s*1.42],[-3.4,2.55,s*1.42],[-5.6,2.4,s*1.42],[-6.7,1.95,s*1.4],[-7.6,1.7,s*1.35]],.045,pipe,{n:7})
      // Carriers of the links of the valve gear
      for(const x of [7.328,-1.511])part('drivewheel',()=>{k.box([x,1.98,s*.84],[.16,.12,.64],black);k.box([x,1.62,s*.55],[.16,.8,.08],black)})
      // Injectors: on the right below the cab, on the left behind the smokebox
      k.at(s>0?[-7.6,1.72,1.35]:[9.3,2.62,-1.4],[],()=>{k.turned([[-.5,.05],[-.42,.12],[-.1,.12],[0,.19],[.2,.19],[.26,.1],[.5,.07]],black,{n:14});k.bar([.1,0,0],[.1,.5,0],.05,pipe,.05,8)})
      // Frames of both engines, the carriers of cylinders and boiler
      k.box([8.65,1.02,s*.5],[12.6,.44,.06],black);k.box([-3.9,1.02,s*.5],[12.6,.44,.06],black);k.box([-9.5,1.15,s*1.2],[1.3,.2,.2],black)
      k.letters('4000',-8,2.72,s*1.625,.3,pale);k.letters('UNION PACIFIC',-17.15,3.05,s*1.605,.42,pale);k.letters('4000',-22.9,2.1,s*1.605,.22,pale)
      k.ladder(-9.55,.75,2.2,1.5,s)
    }
    for(const x of [11.05,2.1])k.wedge([x-.6,x+.6,1.05],.75,[x-.5,x+.5,.8],2.25,black)
    k.box([6.5,1.75,0],[.7,.7,1.5],black);k.box([-9.6,1.35,0],[1.2,.3,2.2],black)
    // The deck in front: air pumps behind two shields, above it the coils that cool the air, the headlight, rails and steps
    k.box([13.05,2.3,0],[3.7,.05,2.9],black);k.box([13.4,1.32,0],[3.3,.12,2],black);k.box([15.15,1.24,0],[.2,.3,3],black)
    for(const s of flip){
      part('airpump',()=>k.vase([[1.36,.01],[1.36,.24],[1.72,.24],[1.74,.12],[1.84,.12],[1.86,.25],[2.24,.25],[2.26,.01]],pipe,[14.3,0,s*.72],18))
      k.loft([1.38,2.36].map(y=>[[14.4,y,s*1.46],[14.72,y,s*1.4],[14.93,y,s*1.22],[14.98,y,s*.98],[14.98,y,s*.3],[14.94,y,s*.3],[14.94,y,s*.96],[14.89,y,s*1.19],[14.69,y,s*1.36],[14.4,y,s*1.42]]),black)
      part('aircooler',()=>{for(let i=0;i<7;i++)for(const z of [1.3,1.4])k.bar([11.9,2.55+i*.13,s*z],[13.2,2.55+i*.13,s*z],.032,pipe,.032,6);for(const x of [11.95,13.15])k.box([x,2.88,s*1.35],[.05,1.1,.2],black)})
      part('handrail',()=>{k.tube([[14.85,2.36,s*1.28],[14.8,2.9,s*1.28],[14.5,3.2,s*1.3],[13.9,3.22,s*1.34],[13.2,3.22,s*1.35]],.022,steel,{n:6});k.tube([[13,2.33,s*.75],[12.5,2.95,s*.75],[11.6,3.95,s*.72],[11.15,4.1,s*.7]],.022,steel,{n:6})})
      k.ladder(14.1,.62,2.3,1.52,s)
      part('frame',()=>k.wedge([12.1,14.9,.06],1.3,[11.6,14.6,.06],2.3,black))
    }
    k.box([14.35,2.6,0],[.4,.5,.3],black);k.lamp(14.6,2.86,0,.2,black)
    for(const s of flip)k.at([14.62,2.47,s*.56],[0,Math.PI/2,0],()=>{k.box([0,0,0],[.62,.24,.04],black);k.letters('4000',0,0,.03,.14,pale)})
    part('lettering',()=>k.at([15.02,2.02,0],[0,Math.PI/2,0],()=>{const shield=q=>[[-.24,.3],[-.12,.25],[0,.3],[.12,.25],[.24,.3],[.26,.05],[.17,-.18],[0,-.31],[-.17,-.18],[-.26,.05]].map(([x,y])=>[x*q,y*q]);k.sheet(shield(1.1),0,.03,pale);k.sheet(shield(1).filter(([,y])=>y<=.05),.02,.02,red);k.sheet([...shield(1).slice(0,5),[.255,.09],[-.255,.09]],.02,.02,paint('#1d3d7a'));for(const x of [-.11,0,.11])k.box([x,-.06,.035],[.05,.22,.01],pale)}))
    // Upright bars of the pilot, rounded as seen from above, and the coupling
    part('pilot',()=>{const out=z=>.5*(1-(Math.abs(z)/1.45)**2.2);for(let i=-9;i<=9;i++){const z=i*.15;k.box([15.23+out(z)/2,.64,z],[1,.05,.07],black,[0,0,-Math.atan2(.95,out(z)+.02)])}k.tube([-1.45,-1,-.5,0,.5,1,1.45].map(z=>[15.24+out(z),.17,z]),.045,black,{n:7,steps:3});k.box([15.2,.65,0],[.06,.9,2.8],soot)});k.knuckle(15.46)
    // Sides that hold more coal, and the back of the bunker
    for(const s of flip)k.loft([-10.45,-15.75].map(x=>[[x,4.1,s*1.6],[x,4.42,s*1.57],[x,4.62,s*1.42],[x,4.59,s*1.38],[x,4.4,s*1.53],[x,4.1,s*1.55]]),black)
    Object.assign(k.steam,{valve:[7.1,b.y+b.r+.22,.16],whistle:[7.05,4.58,.42]})
    k.track(-25.6,17.2,{gap:.6})
  },
  br52(k){
    const grey=paint('#3a3d3f'),b={y:3.05,r:.86,front:7.05,smoke:5.1,back:-1.75,end:-3.8,R:.86}
    steam(k,{unit:{at:[3.3,1.65,0,-1.65,-3.3],r:.7,c:.33,main:2,cyl:{x:4.75,y:.9,r:.32,l:.92,z:1.14,rod:3},spokes:0},lead:{at:[5.9],r:.425,spokes:0},boiler:{...b,tone:grey,band:grey,box:grey,low:1.4},chimney:{x:6.1,top:4.35,r:.27,look:[grey,'low']},domes:[[3.5,.5,.38,'round'],[1.6,.5,.38,'round']],sand:1.6,pump:[4.6,1],pipe:grey,
      tones:{main:grey,frame:grey,wheels:red,cab:grey,roof:grey,fittings:grey},cab:{x0:-5.6,x1:-3.75,y0:1.65,y1:3.5,w:1.48,rise:.42,windows:[[-4.5,2.95,.55,.65]],open:false},board:{y:2.15,w:1.42,x0:-3.75,x1:5.9},buffers:7.4,lamps:[[7.25,1.55,.88],[7,4.0,0]],shields:'small',steamPipes:true,
      tender:{x1:-5.95,x0:-14.34,y1:3.15,w:1.42,style:'tub',pairs:[[2.15,[.9,-.9]],[-2.15,[.9,-.9]]],spokes:0,coal:.4}})
    k.track(-16.4,8.8)
  },
  r141(k){
    const green=paint('#28503f'),b={y:2.845,r:.9,front:7.15,smoke:5.15,back:-1.75,end:-3.7,R:1}
    steam(k,{unit:{at:[2.59,.863,-.863,-2.59],r:.8255,c:.356,main:1,cyl:{x:4.85,y:.98,r:.36,l:1,z:1.18,rod:2.85},spokes:0},lead:{at:[5.95],r:.457,spokes:0},trail:{at:[-4.77],r:.533,outside:true,spokes:0},boiler:{...b,tone:green,band:green,box:black,low:1.5},chimney:{x:6.3,top:4.267,r:.33,look:[black,'low']},domes:[[3.1,.4,.5,'round',green],[.9,.42,.5,'round',green]],sand:3.1,pump:[4.3,1],
      tones:{main:green,frame:black,wheels:black,cab:green,roof:black,line:red},cab:{x0:-6,x1:-3.65,y0:1.85,y1:3.65,w:1.5,rise:.32,windows:[[-4.35,3.1,.5,.65],[-5,3.1,.5,.65]],open:false},board:{y:2.3,w:1.5,parts:[[-3.65,6.1]],tone:red,edge:.05},buffers:7.75,lamps:[[7.55,1.62,.8,.17],[7.2,3.95,0,.17]],shields:'big',steamPipes:true,whistle:-1.4,
      tender:{x1:-6.4,x0:-15.14,y1:3.35,w:1.5,pairs:[[1.71,[.9,-.9]],[-2.71,[.9,-.9]]],spokes:0,line:red}})
    k.box([7.35,1.35,0],[.8,.05,2.7],black);k.track(-17.4,9.2)
  },
  garratt(k){
    const maroon=paint('#6b1d22'),b={y:2.75,r:1.12,front:4.85,smoke:2.85,back:-2.2,end:-4.4,R:1.12},wheels=black
    // Boiler and cab hang between two engines that look the same, one turned round.
    for(const e of flip){
      const X=x=>e*x
      k.engine({at:[7.0,8.52,10.04,11.56].map(X),r:.686,c:.33,main:2,cyl:{x:X(13.35),y:.86,r:.3,l:.85,z:.98,rod:2.75},spokes:0,tone:wheels})
      for(const x of [4.35,5.2,12.95,14.1])k.wheelset(X(x),.36,{tone:wheels})
      for(const s of flip)k.box([X(4.8),.42,s*.68],[1.7,.24,.12],black)
      for(const s of flip)k.box([X(9.6),1.32,s*.42],[11,.35,.06],black)
      k.box([X(9.7),1.5,0],[10.4,.05,2.7],maroon)
      const [f,h]=e>0?[6.0,14.6]:[6.4,14.8]
      k.pad([X((f+h)/2),2.45,0],[h-f,1.85,2.72],maroon,[],.28);for(const s of flip)for(const y of [1.75,3.15])k.box([X((f+h)/2),y,s*1.363],[h-f-.7,.02,.006],cream)
      k.vase([[0,.28],[.1,.28],[.12,.01]],maroon,[X(12.6),3.36,0]);if(e<0)k.heap(-9.6,-6.5,1.15,3.3,.55)
      k.box([X(15.1),1.15,0],[.1,.5,2.6],red);k.knuckle(X(15.15),e,.9);k.lamp(X(14.72),3.05,0,.22,black,e);k.ladder(X(15.12),.4,1.5,1.1,1);k.ladder(X(15.12),.4,1.5,1.1,-1)
    }
    k.boiler({...b,style:'belpaire',tone:maroon,box:black,band:maroon,low:1.35});k.chimney(4,b.y+1,4.05,.4,black,'low');k.dome(1.1,b.y+1.06,.26,.42,maroon);k.dome(-.6,b.y+1.06,.24,.36,maroon,'flat')
    k.cab({x0:-6.15,x1:-4.35,y0:1.45,y1:3.55,w:1.42,rise:.36,windows:[[-4.9,2.95,.5,.62],[-5.6,2.95,.5,.62]],tone:maroon,top:cream,line:cream})
    for(const s of flip){k.box([.2,1.3,s*.62],[11.2,.6,.09],black);k.box([.2,1.75,s*1.2],[9,.04,.4],maroon);k.tube([[4.4,3.2,s*1.1],[4.9,2,s*1.1],[6.2,1.6,s*.9],[7.4,1.35,s*.55]],[.12,.12,.12,.12],black,{n:10});k.bar([-4.3,3.4,s*1.1],[4.6,3.4,s*1.1],.02,steel,.02,6)}
    Object.assign(k.steam,{valve:[-3.2,b.y+1.18,0],whistle:[-4,b.y+1.18,.25]})
    k.track(-16.8,16.8,{gap:.65})
  },
  qj(k){
    const b={y:3.181,r:1,front:8.1,smoke:5.7,back:-1.7,end:-4.2,R:1.1}
    steam(k,{unit:{at:[3.2,1.6,0,-1.6,-3.2],r:.75,c:.4,main:2,cyl:{x:5.0,y:.98,r:.36,l:1,z:1.25,rod:3.05},spokes:0,tone:red},lead:{at:[6.35],r:.457,spokes:0},trail:{at:[-5.55],r:.533,outside:true,spokes:0},boiler:{...b,box:black,style:'belpaire',low:1.55},chimney:{x:7.2,top:4.791,r:.36,look:[black,'low']},tones:{main:black,wheels:red},sand:3.6,
      cab:{x0:-6.6,x1:-4.15,y0:1.85,y1:3.95,w:1.6,rise:.4,windows:[[-4.85,3.3,.55,.7],[-5.6,3.3,.55,.7]],open:false},board:{y:2.35,w:1.6,x0:-4.15,x1:7.3,tone:red,edge:.05},nose:8.8,shields:'big',steamPipes:true,whistle:-2.2,
      tender:{x1:-7,x0:-16.05,y1:3.4,w:1.55,pairs:[[2.4,[.9,-.9]],[-2.4,[.9,-.9]]],spokes:0,american:true,wheel:red}})
    k.loft([1.4,1.75,4.6,4.95].map((x,i)=>{const h=i%3?.5:.32,w=i%3?.5:.4;return k.oval(0,0,0,1,1,24,3).map(([a,,c])=>[x,b.y+.78+(c>0?c*(h+.12):c*.2),a*w])}),black)
    k.lamp(8.3,b.y+.95,0,.24,black);k.box([8.45,1.45,0],[.9,.05,2.9],black);k.box([8.8,1.1,0],[.12,.75,3],red);k.knuckle(8.85);k.pilot(8.75,{y:.7,long:.55,half:1.4,tone:red})
    k.box([8.25,b.y,0],[.02,.5,.5],red);k.track(-18.8,10.6)
  },
  // Three in a smooth skin
  br05(k){
    const wine=paint('#6e1420')
    k.engine({at:[2.55,0,-2.55],r:1.15,c:.33,main:1,cyl:{x:5.95,y:1.18,r:.29,l:.92,z:1.12},spokes:18});for(const x of [7.1,4.85])k.wheelset(x,.55,{spokes:10});for(const x of [-4.95,-6.8])k.wheelset(x,.55,{spokes:10})
    const form=x=>{const d=Math.max(0,(x-7.6)/2.2),q=Math.sqrt(Math.max(.003,1-d*d));return {w:1.52*(.2+.8*q),y0:x>6.9?.45:x<-3.9&&x>-7.7?1.35:1.95,ys:1.2+2.1*q,y1:1.6+2.75*q,p:2.6,tuck:x>6.9?.18:0}}
    const xs=[...k.span(-8.05,6.85,18),6.95,...k.tip(9.8,2.75,12)],s=k.skin(form,xs,wine)
    s.windows([-6.2,-7],.55,2.9,3.55);s.side(-8.05,9.2,2.72,2.78,brass);k.box([7.25,4.28,0],[1.1,.24,.75],black)
    for(const q of flip)k.lamp(9.45,1.9,q*.75,.16,wine)
    for(const q of flip)k.turned([[0,.17],[.5,.2],[.52,.01]],steel,{n:20,centre:[9.25,1.02,q*.86]})
    for(const q of flip)for(let i=0;i<7;i++)s.side(-3.4+i*1.35-.02,-3.4+i*1.35+.02,2.0,2.6,black,.008)
    // The tender goes on in the same line.
    const t=k.skin(x=>({w:1.52,y0:.62,ys:3.3,y1:4.35-(x<-14.8?(x+14.8)**2*.12:0),p:2.6,tuck:.12}),k.span(-15.87,-8.25,10),wine);t.side(-15.87,-8.25,2.72,2.78,brass);k.box([-10.6,4.33,0],[3.2,.08,1.6],black)
    for(const x of [-9.6,-10.95,-12.3,-13.65,-14.97])k.wheelset(x,.5,{spokes:10});k.buffers(-15.87,-1);k.box([-8.15,2.4,0],[.3,3.2,2.7],black)
    Object.assign(k.steam,{chimneys:[[7.25,4.42,.3]],valve:[-5.2,4.38,0],whistle:[-5.6,4.38,.2]})
    k.track(-18,11.2)
  },
  mallard(k){
    const blue=paint('#1f4e8c'),wheels=paint('#8e1c22')
    k.engine({at:[2.21,0,-2.21],r:1.016,c:.33,main:1,cyl:{x:4.95,y:1.1,r:.27,l:.9,z:1.1},spokes:20,tone:wheels});for(const x of [6.02,4.1])k.wheelset(x,.483,{tone:wheels,spokes:10});k.wheelset(-4.88,.559,{tone:wheels,spokes:10})
    // A wedge that falls from the chimney to the rail in front
    const form=x=>{const a=Math.max(0,(x-5.3)/2.45),w=x>5.6?1.36*Math.sqrt(Math.max(.02,1-((x-5.6)/2.42)**4)):1.36;return {w,y0:x>5.75?.72:2.0,ys:x>5.3?Math.max(.95,2.75-1.95*a**1.7):2.75,y1:x>5.3?Math.max(1.1,3.93-2.85*a**1.45):3.93,p:x>5.3?2.6+a*2.5:2.3}}
    const s=k.skin(form,[...k.span(-3.4,5.2,12),5.3,5.5,5.74,5.78,6,6.3,6.6,6.9,7.15,7.35,7.5,7.62,7.72,7.78],blue)
    // Its front is black, bounded by a parabola that rises to the chimney.
    s.patch(4.35,7.76,x=>s.level(x,Math.min(form(x).y1-.004,3.93-3.1*Math.max(0,(x-4.35)/3.4)**.62)),1,black,.03,true)
    // Curved covers over the wheels
    for(const q of flip){const top=x=>x>2.6?1.96-.34*((x-2.6)/3.1)**2:1.96-.3*((2.6-x)/6)**2,bottom=x=>x>4?1.62-.5*((x-4)/1.8)**1.5:1.6,xs=k.span(-3.35,5.75,20);k.sheet([...xs.map(x=>[x,Math.min(top(x)-.1,bottom(x))]),...xs.toReversed().map(x=>[x,2.05])],q*1.37,.03,blue)
      k.tube(k.span(-3.35,5.75,10).map(x=>[x,Math.min(top(x)-.1,bottom(x)),q*1.39]),Array(11).fill(.013),steel,{n:6,steps:2})}
    k.vase([[3.75,.36],[4.05,.3],[4.08,.32],[4.1,.24]],black,[5.35,0,0]);k.vase([[3.75,.36],[4.05,.3],[4.08,.32],[4.1,.24]],black,[4.75,0,0])
    k.cab({x0:-5.4,x1:-3.35,y0:1.55,y1:3.25,w:1.37,rise:.62,windows:[[-3.95,2.72,.52,.62],[-4.6,2.72,.52,.62]],tone:blue,top:black});k.box([6.7,.92,0],[.9,.3,2.2],black);k.buffers(7.27,1,{tone:black})
    s.side(-3.35,4.2,2.66,2.68,steel,.006);for(const q of flip){k.sign(1.3,2.75,q*1.375,1.6,.17,['#8e1c22','enamel'],steel);k.lamp(7.35,1.62,q*.75,.09,black)}
    tender(k,{x1:-5.7,x0:-13.14,y1:2.95,w:1.32,r:.635,axles:[1.76,.16,-1.52,-3.12],tone:blue,wheel:wheels,spokes:12,coal:.4,frame:black,line:steel})
    Object.assign(k.steam,{chimneys:[[5.35,4.1,.24],[4.75,4.1,.24]],valve:[-2.2,3.95,0],whistle:[4.2,3.98,.1]})
    k.track(-15.1,9)
  },
  j611(k){
    const stripe=paint('#7c1a24'),gold=paint('#d6a93a')
    k.engine({at:[2.857,.952,-.952,-2.857],r:.889,c:.406,main:1,cyl:{x:5.95,y:1.0,r:.34,l:1.05,z:1.2,rod:2.95},spokes:0,tone:black});for(const x of [7.35,4.75])k.wheelset(x,.457,{tone:black});for(const x of [-5.3,-7.06])k.wheelset(x,.533,{tone:black});for(const q of flip)k.box([-6.18,.62,q*(k.across+.16)],[3,.35,.1],black)
    const form=x=>{const d=Math.max(0,(x-7.4)/1.65),q=Math.sqrt(Math.max(.002,1-d*d));return {w:x>6.2?1.2*(.1+.9*q)+.12*(x<7.4?1:q):1.32,y0:x>6.2?3.15-1.25*q:2.0,ys:3.1+.15*q,y1:3.1+1.45*q,p:2.15,tuck:x>6.2?.35:.05}}
    const s=k.skin(form,[...k.span(-5.35,6.1,14),6.3,...k.tip(9.05,2.6,12)],black);s.side(-5.35,7.6,2.3,2.72,stripe);for(const y of [2.27,2.75])s.side(-5.35,7.6,y-.018,y+.018,gold,.016)
    k.lamp(9.1,3.3,0,.2,black);k.box([1.2,4.55,0],[8.6,.18,.7],black);k.box([6.35,4.55,0],[1.3,.2,.85],black);for(const x of [6.05,6.65])k.vase([[4.5,.2],[4.7,.2],[4.7,.14]],soot,[x,0,0])
    k.cab({x0:-7.6,x1:-5.35,y0:1.9,y1:3.85,w:1.55,rise:.5,windows:[[-6,3.35,.6,.6],[-6.75,3.35,.6,.6]],open:false});for(const q of flip){k.box([-6.45,2.5,q*1.575],[2.2,.42,.006],stripe);for(const y of [2.27,2.75])k.box([-6.45,y,q*1.576],[2.2,.036,.006],gold)}
    // Front platform and pilot in one sheet
    k.loft([[[6.9,.3],[1.3,1.35]],[[8.4,.3],[1.3,1.3]],[[9.15,.35],[1.2,1]],[[9.55,.45],[1.05,.55]]].map(([[x,lo],[h,w]])=>[[x,lo,-w],[x,h+.25,-w],[x,h+.25,w],[x,lo,w]]),black);k.knuckle(9.5);k.loft([[6.4,1.15],[8.5,.95]].map(([x,w])=>[[x,1.2,-w],[x,2.25,-w*.8],[x,2.25,w*.8],[x,1.2,w]]),black)
    for(const q of flip)k.box([.6,2.02,q*1.42],[11.8,.05,.3],black)
    tender(k,{x1:-8,x0:-22.75,y0:1.2,y1:3.95,w:1.55,r:.457,pairs:[[4.4,[1.8,0,-1.8]],[-4.5,[1.8,0,-1.8]]],american:true,coalTo:.36,coal:.4,wheel:black});for(const q of flip){k.box([-15.375,2.5,q*1.556],[14.2,.42,.006],stripe);for(const y of [2.27,2.75])k.box([-15.375,y,q*1.557],[14.2,.036,.006],gold)}
    Object.assign(k.steam,{chimneys:[[6.05,4.7,.18],[6.65,4.7,.18]],valve:[-4,4.6,0],whistle:[5.2,4.66,.2]})
    k.track(-24.5,11.2,{gap:.6})
  },
  puffingbilly(k){
    const r=.4955,at=[.955,-.955],y=1.5,R=.6,c=.2285,G=.239,ash=['#6b4b2c','wood'],pivot=[1.12,2.72],long=2.17
    for(const x of at)k.wheelset(x,r,{spokes:10,tone:iron,rim:dull,weight:0})
    // Boiler of wrought iron. Fire door and chimney are at the same end, as the flue turns round inside.
    k.turned([[-1.4,R-.02],[1.3,R-.02]],ash,{n:36,centre:[0,y,0]});k.turned([[1.3,.01],[1.3,R+.03],[1.45,R+.03],[1.45,.01]],black,{n:36,centre:[0,y,0]});k.turned([[-1.45,.01],[-1.45,R],[-1.4,R],[-1.4,.01]],black,{n:36,centre:[0,y,0]});for(let i=0;i<7;i++)k.turned([[-.025,R],[-.025,R+.014],[.025,R+.014],[.025,R]],iron,{n:36,centre:[-1.4+i*.466,y,0]})
    k.box([1.5,y-.12,.26],[.05,.34,.34],iron);k.tube([[1.4,y+.1,-.24],[1.68,y+.3,-.24],[1.75,y+.7,-.24]],[.2,.2,.18],black,{n:16});k.chimney(1.75,y+.62,4.572,.17,black,'cap');k.steam.chimneys=[[1.75,4.572,.17]]
    // Five gears in a row pass the turn of the crank on to both axles.
    for(let i=-2;i<=2;i++)k.moves(d=>new T.Matrix4().makeRotationZ((i%2?1:-1)*d/r+(i%2?Math.PI/18:0)).setPosition(i*.4775,r,0),()=>{k.spun([[-.05,.02],[-.05,G-.015],[.05,G-.015],[.05,.02]],iron,28);for(let j=0;j<18;j++){const a=j/18*Math.PI*2;k.at([Math.cos(a)*G,Math.sin(a)*G,0],[0,0,a],()=>k.box([0,0,0],[.05,.04,.1],iron))}})
    const Z=k.across+.12,pin=(d,s)=>{const a=-d/r+(s>0?0:Math.PI/2);return [Math.cos(a)*c,r+Math.sin(a)*c]},L=2.2
    // The great beams swing about the chimney end; the pistons lift their other end.
    const beam=(d,s)=>{const [px,py]=pin(d,s);let a=Math.PI;for(let i=0;i<6;i++){const x=pivot[0]+Math.cos(a)*long/2,h=py+Math.sqrt(L*L-(px-x)**2);a=Math.PI-Math.asin(Math.max(-1,Math.min(1,(h-pivot[1])/(long/2))))}return a}
    for(const s of flip){
      k.moves(d=>new T.Matrix4().makeRotationZ(-d/r+(s>0?0:Math.PI/2)).setPosition(0,r,s*Z),()=>{k.bar([0,0,0],[c,0,0],.05,iron,.05,8);k.spun([[-.06,.01],[-.06,.08],[.06,.08],[.06,.01]],iron,14);k.spun([[-.05,.01],[-.05,.05],[.09,.05],[.09,.01]],steel,14,[c,0,0])})
      k.moves(d=>new T.Matrix4().makeRotationZ(beam(d,s)).setPosition(pivot[0],pivot[1],s*Z),()=>{k.loft([[0,.06],[long/2,.11],[long,.05]].map(([x,h])=>[[x,-h,-.05],[x,h,-.05],[x,h,.05],[x,-h,.05]]),ash);for(const x of [0,long/2,long])k.spun([[-.08,.01],[-.08,.06],[.08,.06],[.08,.01]],iron,12,[x,0,0])})
      k.moves(d=>{const [px,py]=pin(d,s),a=beam(d,s),x=pivot[0]+Math.cos(a)*long/2,h=pivot[1]+Math.sin(a)*long/2;return new T.Matrix4().makeRotationZ(Math.atan2(px-x,h-py)).setPosition(px,py,s*Z)},()=>k.bar([0,0,0],[0,L,0],.032,steel,.032,8))
      const X=pivot[0]-long
      k.moves(d=>new T.Matrix4().makeTranslation(X,pivot[1]+Math.sin(beam(d,s))*long,s*Z),()=>k.bar([0,0,0],[0,-1.35,0],.026,steel,.026,8))
      k.vase([[1.0,.02],[1.0,.135],[1.05,.135],[1.06,.12],[2.0,.12],[2.01,.138],[2.08,.138],[2.1,.05],[2.16,.05]],black,[X,0,s*Z],20);k.tube([[X+.1,1.95,s*(Z-.1)],[-.6,2.2,s*.5],[-.2,2.08,s*.2]],[.05,.05,.05],copper,{n:8});k.tube([[X+.12,1.2,s*(Z-.05)],[-.2,1.75,s*(R+.12)],[1.2,1.95,s*(R+.05)],[1.7,2.15,s*.02-.1]],[.055,.055,.055,.055],black,{n:8})
      for(const o of [0,.32])k.bar([pivot[0]+o*.9,.95,s*(Z+.02)],[pivot[0],pivot[1],s*(Z+.02)],.03,iron,.03,7);k.bar([X+.32,.95,s*(Z+.08)],[X+.32,3.1,s*(Z+.08)],.022,iron,.022,7);k.bar([X-.3,.95,s*(Z+.08)],[X-.3,3.1,s*(Z+.08)],.022,iron,.022,7);k.bar([X-.3,3.1,s*(Z+.08)],[X+.32,3.1,s*(Z+.08)],.022,iron,.022,7)
      k.box([0,.88,s*.74],[4.2,.2,.14],ash);k.box([0,1,s*.87],[3.6,.04,.42],ash)
    }
    for(const e of flip)k.box([e*2.05,.88,0],[.16,.22,1.9],ash);k.bar([pivot[0],pivot[1],-Z-.05],[pivot[0],pivot[1],Z+.05],.035,iron);k.box([-1.95,1.02,0],[.6,.05,1.9],ash)
    k.vase([[y+R-.05,.13],[y+R+.2,.13],[y+R+.22,.02]],brass,[-.1,0,0],16)
    // Tender, coupled to the chimney end where the fire is: a frame of beams, an iron tank in front, room for coal and the fireman behind it
    const m=3.66;for(const x of [.72,-.72])k.wheelset(m+x,.43,{spokes:12,tone:iron,rim:dull,weight:0})
    for(const s of flip){k.box([m,.8,s*.62],[2.76,.3,.1],ash);k.box([m-.1,1.02,s*.6],[2.5,.12,.2],ash);for(const x of [-1.05,0,1.05])k.box([m+x,.8,s*.68],[.07,.34,.03],iron)}
    for(const x of [-1.3,-.4,.5,1.3])k.box([m+x,.86,0],[.12,.16,1.2],ash);k.box([m,1.1,0],[2.5,.04,1.36],ash)
    k.box([m+.7,1.2,0],[1.36,.2,1.2],black);k.box([m+.7,1.77,0],[1.36,.96,1.42],black)
    for(const y of [1.33,1.78,2.21])k.box([m+.7,y,0],[1.385,.05,1.445],iron);for(const x of [.03,1.37])for(const s of flip)k.box([m+x,1.77,s*.7],[.05,.96,.05],iron)
    k.heap(m-1.05,m-.2,.5,1.1,.3)
    Object.assign(k.steam,{valve:[-.1,y+R+.22,0],driver:r});k.track(-3,5.9,{gap:.9})
  },
  saxonia(k){
    const green=paint('#24543b'),b={y:1.62,r:.52,front:2.35,smoke:1.75,back:-.55,end:-1.3,R:.52},lag=['#7a4f2b','wood']
    steam(k,{unit:{at:[1.25,-.3],r:.708,c:.2,spokes:16,tone:red,gear:false},trail:{at:[-1.8],r:.46,spokes:12},boiler:{...b,tone:lag,box:black,band:brass,bands:4,low:.75},chimney:{x:2.05,top:3.95,r:.2,look:[black,'cap',brass]},domes:[[.75,.55,.2,'round',brass]],
      tones:{main:green,frame:green,wheels:red},buffers:2.48,buffing:{tone:lag,wide:2.2,apart:.78,y:.98},pipes:false,whistle:-.4,rail:false,frame:false,tender:{x1:-2.62,x0:-5.05,y0:1.05,y1:1.75,w:1.05,r:.46,axles:[.7,-.7],coal:.35,low:0,beam:lag,spokes:12}})
    // High firebox with a round top of copper sheet, outside frame, open place for the driver
    k.vase([[1.6,.6],[2.2,.6],[2.5,.48],[2.68,.26],[2.74,.01]],copper,[-.95,0,0],32);k.box([-.95,1.3,0],[1.1,1.1,1.15],green)
    for(const s of flip){k.box([.1,.98,s*1.0],[4.9,.2,.08],green);for(const x of [1.25,-.3,-1.8])k.sheet([[x-.16,.9],[x+.16,.9],[x+.11,x<-1?.36:.6],[x-.11,x<-1?.36:.6]],s*1.0,.07,green);k.box([-.1,1.13,s*.95],[4.7,.04,.5],lag)
      k.bar([-2.3,1.1,s*1.05],[-2.3,2.05,s*1.05],.02,brass);k.bar([-1.55,1.1,s*1.05],[-1.55,2.05,s*1.05],.02,brass);k.bar([-2.3,2.05,s*1.05],[-1.55,2.05,s*1.05],.02,brass);k.sign(.1,1.62,s*.545,.8,.16,black,brass)}
    splashers(k,[1.25,-.3],.708,1.13,green,brass,k.across,.2);k.box([-2.05,1.08,0],[1.05,.05,2],lag);k.track(-6.6,3.9,{gap:.85})
  },
  general(k){
    const crimson=paint('#8e2420'),oak=['#7a3f22','wood'],b={y:1.98,r:.58,front:5.1,smoke:4.3,back:.25,end:-.95,R:.68}
    steam(k,{unit:{at:[1.07,-1.07],r:.762,c:.28,main:0,cyl:{x:4.45,y:.9,r:.25,l:.8,z:1.1},gear:false,spokes:14,chest:'slide',tone:crimson,paint:black},lead:{at:[5.18,3.72],r:.36,spokes:9},boiler:{...b,tone:['#54606a','metal'],box:black,band:brass,bands:4,low:1.05},chimney:{x:4.7,top:4.35,r:.23,look:[black,'balloon']},domes:[[1.45,.85,.3,'bell',brass]],
      tones:{main:crimson,frame:black,wheels:crimson,cab:oak,roof:black,line:brass},cab:{x0:-2.35,x1:-.9,y0:1.3,y1:3.15,w:1.3,rise:.24,windows:[[-1.25,2.55,.45,.75],[-1.9,2.55,.45,.75]]},board:{y:1.55,w:1.18,inner:.58,x0:-.9,x1:4.85,tone:brass,edge:.05},pipes:false,whistle:-.1,
      tender:{x1:-2.85,x0:-7.05,y1:1.95,w:1.22,r:.36,pairs:[[1.2,[.7,-.7]],[-1.2,[.7,-.7]]],american:true,tone:paint('#23462f'),coal:0,line:brass,wheel:crimson,frame:crimson}})
    k.vase([[b.y+.5,.24],[b.y+.95,.22],[b.y+1.08,.02]],crimson,[3.35,0,0]);for(const s of flip)k.bar([2.4,b.y+.55,s*.2],[2.4,b.y+1.02,s*.2],.022,brass);k.vase([[b.y+.68,.17],[b.y+.75,.13],[b.y+.92,.09],[b.y+.98,.02]],brass,[2.4,0,0])
    k.box([5.25,b.y+.72,0],[.48,.07,.55],crimson);k.box([5.25,b.y+1,0],[.46,.48,.46],crimson);k.lamp(5.48,b.y+1,0,.19,brass);for(const s of flip)k.bar([5.05,b.y+.3,s*.28],[5.42,b.y+.7,s*.22],.02,brass)
    k.pilot(5.65,{tone:crimson,long:1.2,half:1.15,y:.78});k.box([5.35,1.25,0],[.75,.1,1.45],black)
    for(const s of flip){k.letters('GENERAL',-1.6,1.78,s*1.325,.2,paint('#e2c068'));k.box([-4.95,1.5,s*1.226],[2.4,.36,.006],crimson)}
    let s=7;const roll=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<52;i++){const x=-3.15-(i%13)*.22,h=2.0+Math.floor(i/13)*.15;k.bar([x,h,-.9+roll()*.12],[x+(roll()-.5)*.06,h+roll()*.03,.9-roll()*.12],.075,['#8c6a45','wood'],.07,7)}
    k.track(-8.2,7.7)
  },
  metropolitan(k){
    const green=paint('#3d5a34'),b={y:1.98,r:.6,front:4.75,smoke:3.85,back:-.15,end:-1.45,R:.62}
    steam(k,{unit:{at:[1.2,-1.49],r:.889,c:.305,main:0,cyl:{x:4.17,y:1.02,r:.25,l:.78,z:1.12,rod:2.0},gear:false,spokes:16,tone:green,chest:'slide',tilt:.1},lead:{at:[4.84,3.5],r:.457,spokes:10},boiler:{...b,tone:green,box:black,band:black,bands:3,low:1,door:'dome'},chimney:{x:4.3,top:3.8,r:.2,look:[black,'cap',copper]},domes:[[1.95,.72,.29,'round',brass]],
      tones:{main:green,frame:black,wheels:green},board:{y:1.5,w:1.2,inner:.55,x0:-3.3,x1:5.2,tone:green},buffers:5.35,pipes:false,whistle:-.8,lamps:[[5.15,1.68,.8,.1],[4.9,2.92,0,.1]],frame:false})
    splashers(k,[1.2,-1.49],.889,1.5,green,brass,k.across+.02,.22)
    // Water tanks, bunker, and only a sheet with two round windows against the wind: in the tunnel a cab would have been too hot.
    for(const s of flip){k.pad([-.25,2.02,s*.96],[2.9,.96,.5],green,[],.04);for(const y of [1.68,2.36])k.box([-.25,y,s*1.214],[2.6,.016,.006],cream);k.box([.8,.98,s*.52],[9.0,.42,.05],black)
      k.box([-3.02,1.95,s*1.16],[1.05,.86,.05],green);k.turned([[-.02,.19],[-.02,.17],[.02,.17],[.02,.19]],brass,{n:20,centre:[-1.48,2.86,s*.5]});k.turned([[0,.17],[.012,.01]],glass,{n:20,centre:[-1.49,2.86,s*.5]})
      // The used steam does not leave by the chimney here: these pipes lead it into the water.
      k.tube([[4.17,1.5,s*.98],[4.1,2.05,s*.86],[3.3,2.42,s*.78],[1.6,2.5,s*.85],[1.1,2.46,s*.95]],[.1,.11,.11,.11,.1],green,{n:12});k.bar([-3.5,1.55,s*1.2],[-3.5,2.4,s*1.2],.018,steel);k.steps(-2.1,1.12,[.5,.9])}
    k.box([-1.5,2.55,0],[.04,1.5,2.3],green);k.box([-2.4,1.52,0],[1.9,.05,2.3],wood);k.box([-3.52,1.95,0],[.06,.86,2.36],green);k.heap(-3.45,-2.75,1.05,2.1,.32);k.buffers(-3.75,-1);k.track(-5,6.6)
  },
  fairlie(k){
    const maroon=paint('#6d1f24'),y=1.36,Z=.61
    for(const e of flip){
      const X=x=>e*x
      k.engine({at:[3.05,1.63].map(X),r:.406,c:.178,main:1,cyl:{x:X(4.0),y:.5,r:.16,l:.46,z:Z+.02},spokes:8,tone:maroon,wide:.1,gear:false,chest:'slide',box:false})
      for(const s of flip){k.box([X(2.75),.62,s*.24],[3.7,.22,.04],black);k.pad([X(1.98),1.2,s*.72],[2.5,.86,.46],maroon,[],.05);for(const h of [.86,1.54])k.box([X(1.98),h,s*.952],[2.25,.012,.006],cream);k.bar([X(.9),1.86,s*.46],[X(4),1.86,s*.46],.014,steel,.014,6)}
      k.at([0,0,0],e>0?[]:[0,Math.PI,0],()=>{k.boiler({y,r:.42,front:4.2,smoke:3.6,back:.75,end:.55,tone:maroon,band:brass,bands:4,box:black,low:.95});k.dome(2.35,y+.4,.42,.17,brass,'bell');k.lamp(4.35,1.95,0,.11,black);k.bar([4.25,1.86,0],[4.05,1.76,0],.02,black)})
      k.chimney(X(3.9),y+.38,2.55,.13,black,'cap',brass)
      k.box([X(4.63),.62,0],[.1,.34,1.5],red);k.turned([[0,.07],[.2,.07],[.22,.16],[.27,.16],[.28,.01]].map(([a,b])=>[a*e,b]),black,{n:18,centre:[X(4.68),.62,0]});k.box([X(4.25),.82,0],[.6,.04,1.5],black);for(const s of flip)k.bar([X(4.5),.8,s*.62],[X(4.5),1.15,s*.62],.014,steel,.014,6)
    }
    // The fire is in the middle: the driver stands on one side of it, the fireman on the other.
    k.box([0,1.35,0],[1.5,1.1,.82],black);k.dome(.35,1.88,.24,.13,brass,'round');k.dome(-.35,1.88,.24,.13,brass,'round');k.box([0,.76,0],[1.7,.06,1.9],wood)
    for(const e of flip){k.box([e*.8,1.95,0],[.035,.75,1.9],maroon);for(const s of flip)k.turned([[-.012,.12],[.012,.12]],glass,{n:16,centre:[e*.82,2.08,s*.62]}),k.turned([[-.012,.12],[-.012,.14],[.012,.14],[.012,.12]],brass,{n:16,centre:[e*.822,2.08,s*.62]})}
    for(const s of flip){k.box([0,1.2,s*.94],[.72,.86,.03],maroon);k.sign(0,1.32,s*.96,.5,.12);for(const e of flip)k.box([e*.8,1.55,s*.93],[.05,1.5,.05],maroon)}
    k.roof(-1.05,1.05,1.0,2.34,.18,black,.035)
    Object.assign(k.steam,{valve:[.35,2.12,0],whistle:[-.35,2.2,.1]});k.track(-5.7,5.7,{gap:.6,long:1.3})
  },
  rigi(k){
    const green=paint('#2d5240'),r=.32,R=.31,deck=.95,hx=.35,hy=.86,c=.2
    for(const x of [1.5,-1.5])k.wheelset(x,r,{spokes:8,tone:red})
    // The wheel with cogs climbs on the ladder between the rails, another one drives it.
    const cog=(x,y,q,n,turn)=>k.moves(d=>new T.Matrix4().makeRotationZ(turn*d/R).setPosition(x,y,0),()=>{k.spun([[-.07,.02],[-.07,q-.03],[.07,q-.03],[.07,.02]],iron,30);for(let j=0;j<n;j++){const a=(j+.5)/n*Math.PI*2;k.at([Math.cos(a)*q,Math.sin(a)*q,0],[0,0,a],()=>k.box([0,0,0],[.09,.05,.13],steel))}k.bar([0,0,-.55],[0,0,.55],.05,dull)})
    cog(-1.5,R+.05,R,18,-1);cog(-1.5+Math.sqrt(.62**2-.5**2)+.55,R+.35,.3,18,1)
    for(const s of flip){
      k.box([0,.72,s*.62],[5.6,.24,.06],red);k.box([0,.42,s*.62],[3.7,.12,.05],red);for(const x of [1.5,-1.5])k.box([x,.45,s*.66],[.3,.4,.08],red)
      const Z=s*.98,pin=d=>{const a=d/R+(s>0?0:Math.PI/2);return [-.65+Math.cos(a)*c,.68+Math.sin(a)*c]},L=1.35,head=d=>{const [px,py]=pin(d);return px+Math.sqrt(L*L-(py-.8)**2)}
      k.moves(d=>new T.Matrix4().makeRotationZ(d/R+(s>0?0:Math.PI/2)).setPosition(-.65,.68,Z-s*.1),()=>{k.spun([[-.04,.01],[-.04,.3],[.04,.3],[.04,.01]],iron,26);k.spun([[-.04,.01],[-.04,.05],[.13,.05],[.13,.01]].map(([a,b])=>[a*s,b]),steel,12,[c,0,0])})
      k.moves(d=>{const [px,py]=pin(d);return new T.Matrix4().makeRotationZ(Math.atan2(.8-py,head(d)-px)).setPosition(px,py,Z)},()=>{k.box([L/2,0,0],[L,.07,.035],steel);for(const x of [0,L])k.spun([[-.03,.01],[-.03,.07],[.03,.07],[.03,.01]],steel,14,[x,0,0])})
      k.moves(d=>new T.Matrix4().makeTranslation(head(d),.8,Z),()=>{k.box([0,0,0],[.16,.14,.08],steel);k.bar([0,0,0],[.75,0,0],.024,steel)});for(const q of [-.12,.12])k.box([.75,.8+q,Z],[.75,.03,.08],steel)
      k.cylinder(1.55,.8,Z,.16,.56,green,{chest:'slide',s});k.steam.cocks.push([1.55,.6,Z,.56])
      for(const x of [2.7,.55])k.bar([x,deck,s*1.12],[x,3.05,s*1.12],.028,green,.028,8);for(const h of [1.4,1.85])k.bar([.55,h,s*1.12],[2.7,h,s*1.12],.018,steel);k.box([1.62,1.2,s*1.12],[2.15,.5,.03],green)
    }
    k.box([0,deck-.04,0],[5.85,.08,2.35],wood);for(const e of flip)k.box([e*2.92,.76,0],[.1,.3,2.2],red);for(const e of flip)k.turned([[0,.09],[.16*e,.09],[.17*e,.19],[.24*e,.19],[.25*e,.01]],iron,{n:20,centre:[e*2.95,.78,0]})
    // The boiler leans down the hill. On the slope of the Rigi it stands upright, so that the fire tubes stay under water.
    k.at([-1.55,deck,0],[0,0,.17],()=>{k.vase([[0,.62],[.75,.62],[.78,.56],[2.0,.56],[2.03,.6],[2.1,.6],[2.3,.3],[2.35,.02]],green,[0,0,0],36);for(const h of [.05,.76,1.15,1.6,2.02])k.vase([[h,.6],[h,.64],[h+.04,.64],[h+.04,.6]],brass,[0,0,0],36);k.box([.6,.35,0],[.08,.34,.4],iron);k.vase([[2.2,.2],[3.05,.17],[3.05,.22],[3.12,.22],[3.12,.14],[2.9,.13]],black,[0,0,0],24)
      k.turned([[0,.09],[.04,.09],[.05,.01]],brass,{n:14,centre:[.58,1.5,.15]});k.bar([.62,.9,-.2],[.62,1.35,-.2],.02,glass);k.vase([[1.9,.07],[2.45,.07],[2.5,.02]],brass,[.42,0,.2],12)})
    k.tube([[-1.55,2.5,.5],[-1.0,2.35,.8],[-.5,1.3,1.0],[1.2,1.05,1.0],[1.5,.95,.98]],[.035,.035,.035,.035,.035],copper,{n:8});k.tube([[-1.55,2.5,-.5],[-1.0,2.35,-.8],[-.5,1.3,-1.0],[1.2,1.05,-1.0],[1.5,.95,-.98]],[.035,.035,.035,.035,.035],copper,{n:8})
    k.pad([1.9,1.35,0],[1.1,.75,1.5],green,[],.04);k.heap(-.55,.25,.7,deck+.05,.4);k.box([.3,deck+.2,0],[.05,.45,1.6],green);k.box([-.6,deck+.2,0],[.05,.4,1.6],green)
    for(const s of flip)k.bar([1.1,deck,s*.4],[1.1,2,s*.4],.025,iron);k.turned([[-.02,.24],[-.02,.27],[.02,.27],[.02,.24]],brass,{n:24,centre:[1.0,2.0,.4]});k.roof(.35,2.95,1.28,3.05,.22,black,.04)
    const tip=[-1.55-Math.sin(.17)*3.12,deck+Math.cos(.17)*3.12];Object.assign(k.steam,{chimneys:[[tip[0],tip[1],.17]],valve:[-1.55,deck+2.45,.2],whistle:[-1.5,deck+2.5,.2],driver:R})
    k.track(-3.9,3.9,{gap:.75});for(const s of flip)k.box([0,.0,s*.075],[7.8,.1,.02],iron);for(let i=0;i<78;i++)k.bar([-3.85+i*.1,.0,-.07],[-3.85+i*.1,.0,.07],.017,steel,.017,6)
  },
  harz(k){
    const b={y:2.35,r:.68,front:4.35,smoke:2.95,back:-1.35,end:-2.55,R:.68}
    steam(k,{unit:{at:[2.4,1.2,0,-1.2,-2.4],r:.5,c:.275,main:2,cyl:{x:3.35,y:.72,r:.25,l:.68,z:.95,rod:2.2},spokes:10,wide:.12},lead:{at:[4.15],r:.275,spokes:8},trail:{at:[-3.95],r:.275,spokes:8},boiler:{...b,low:1.35,bands:4},chimney:{x:3.65,top:3.65,r:.2,look:[black,'cap']},domes:[[2.05,.5,.32,'round'],[.55,.45,.32,'round'],[-.7,.34,.26,'flat']],sand:.55,pump:[3.55,1],
      cab:{x0:-4.45,x1:-2.6,y0:1.2,y1:3.0,w:1.27,rise:.4,windows:[[-3.1,2.5,.5,.6],[-3.85,2.5,.5,.6]],open:false},board:{y:1.32,w:1.27,inner:.55,x0:-2.6,x1:5.3,tone:black},buffers:false,lamps:[[5.8,1.5,.72,.13],[4.65,3.12,0,.13]],steamPipes:true,whistle:-1.6,frame:false})
    for(const s of flip){k.pad([.55,1.88,s*1.0],[5.4,1.08,.52],black,[],.04);k.box([0,.82,s*.36],[11.6,.4,.05],red);k.sign(-3.45,1.75,s*1.3,.8,.17);k.sign(3.9,1.0,s*.62,.02,.02);k.ladder(-4.75,.45,1.2,1.05,s)}
    k.pad([-5.05,1.95,0],[1.25,1.45,2.4],black,[],.04);k.heap(-5.6,-4.5,1.05,2.6,.32)
    for(const e of flip){const x=e*5.84;k.box([x,.85,0],[.1,.42,2.2],red);k.turned([[0,.1],[.3*e,.1],[.32*e,.2],[.4*e,.21],[.41*e,.01]],black,{n:22,centre:[x,.72,0]});for(const s of flip)k.lamp(x-e*.05,e>0?1.5:1.35,s*.72,.12,black,e)}
    k.steps(5.1,1.05,[.4,.75]);k.track(-7.2,7.2,{gap:.65})
  },
  p36(k){
    // From a dimensioned drawing: 16.661 m without tender, 3.208 m wide, chimney 5.115 m, middle of the boiler 3.35 m above the rails, drivers 1.95 m apart
    const green=paint('#1f5a3a'),stripe=paint('#c0281f'),pale=paint('#e5e2d6'),b={y:3.35,r:.98,front:6.96,smoke:3.6,back:-3.4,end:-6.65,R:.98}
    steam(k,{unit:{at:[2.925,.975,-.975,-2.925],r:.925,c:.4,main:1,cyl:{x:5.63,y:1.0,r:.32,l:1.05,z:1.24},spokes:0,pockets:9,tone:red,rim:pale},lead:{at:[6.775,4.475],r:.45,spokes:0},trail:{at:[-5.075,-6.675],r:.525,outside:true,spokes:0},boiler:{...b,tone:green,band:green,box:black,low:1.75,bands:6},chimney:{x:5.63,top:5.115,r:.3,look:[black,'low']},
      tones:{main:green,frame:black,wheels:red,cab:green,roof:black,line:pale},cab:{x0:-9.05,x1:-6.63,y0:2.06,y1:4.28,w:1.6,rise:.55,windows:[[-7.1,3.57,.7,.68],[-7.9,3.57,.7,.68]],open:false},board:{y:2.76,w:1.6,x0:-6.63,x1:6.9,tone:stripe,edge:.16},nose:8.0,steamPipes:true,whistle:-5.2,pipes:false,
      tender:{x1:-9.2,x0:-21.05,y0:1.25,y1:3.75,w:1.6,r:.525,pairs:[[3.1,[1.65,0,-1.65]],[-3.1,[1.65,0,-1.65]]],spokes:0,coalTo:.42,coal:.35,line:pale,low:0,beam:null}})
    // The steam dome lies low with its drier behind it, a sandbox stands before the chimney.
    k.turned([[-.42,.01],[-.4,.24],[-.3,.35],[.3,.35],[.4,.24],[.42,.01]],green,{n:28,centre:[-.55,4.6,0]});k.turned([[-1,.16],[1,.16]],green,{n:18,centre:[1.2,4.62,0]});k.pad([1.15,4.68,0],[1.15,.76,.9],green,[],.08);k.pad([3.03,4.55,0],[.56,.66,.9],green,[],.08);for(const s of flip)k.box([3.6,2.72,s*1.6],[6.6,.08,.02],black)
    for(const s of flip){k.box([-7.84,2.76,s*1.63],[2.4,.16,.01],stripe);k.box([-15.1,2.6,s*1.61],[11.7,.16,.012],stripe);k.box([7.45,1.62,s*.95],[1.0,.05,1.0],black);k.lamp(7.9,1.75,s*1.05,.13,black);k.ladder(-8.75,.55,2.0,1.45,s)
      for(let i=0;i<5;i++)k.box([7.05+i*.16,2.55-i*.2,s*1.32],[.2,.03,.4],black);for(const q of [1.13,1.51])k.sheet([[6.9,2.7],[7.05,2.7],[7.95,1.6],[7.8,1.6]],s*q,.02,black)}
    k.box([7.9,1.15,0],[.12,.5,3.0],stripe);k.pilot(7.85,{y:.75,long:.5,half:1.35,tone:stripe});k.knuckle(7.85);k.knuckle(-21.05,-1);k.lamp(7.3,b.y+.98,0,.22,black);k.box([7.05,b.y+.86,0],[.5,.08,.4],black);k.turned([[0,.3],[.02,.3],[.03,.01]],stripe,{n:5,centre:[7.06,b.y,0]})
    k.track(-22.3,9.6)
  },
  eveningstar(k){
    const green=paint('#2b4a30'),orange=paint('#d8772c'),b={y:2.93,r:.8,front:6.95,smoke:5.1,back:-1.6,end:-3.75,R:.91}
    steam(k,{unit:{at:[3.3,1.65,0,-1.65,-3.3],r:.762,c:.356,main:2,cyl:{x:4.95,y:1.0,r:.29,l:.95,z:1.14,rod:3.1},spokes:15,tone:black},lead:{at:[5.9],r:.457,spokes:10},boiler:{...b,tone:green,band:green,box:black,style:'belpaire',low:1.6,bands:4},chimney:{x:6.2,top:3.97,r:.24,look:[black,'low',copper]},domes:[[2.55,.2,.38,'round',green]],
      tones:{main:green,frame:black,wheels:black,cab:green,roof:black,line:orange},cab:{x0:-5.4,x1:-3.7,y0:1.75,y1:3.25,w:1.346,rise:.55,windows:[[-4.25,2.75,.5,.6],[-4.9,2.75,.45,.6]]},board:{y:2.2,w:1.346,x0:-3.7,x1:6.5,tone:green,edge:.14},buffers:7.14,lamps:[[7.2,1.65,.85,.09]],shields:'small',steamPipes:true,whistle:-1.4,
      tender:{x1:-5.75,x0:-11.8,y1:2.95,w:1.32,r:.5,axles:[1.9,0,-1.9],spokes:0,line:orange,wheel:black,coal:.45}})
    lined(k,{y:b.y,r:b.r},[4.2,3.1],orange);k.chimney(5.75,b.y+.75,3.97,.24,black,'low',copper);k.box([6.95,1.3,0],[.6,.05,2.5],black);k.tube([[6.5,2.2,1.25],[6.9,1.75,1.25],[7.25,1.35,1.25]],[.02,.02,.02],black,{n:6})
    for(const s of flip){k.letters('92220',-4.55,2.1,s*1.371,.2,cream);k.sign(6.3,2.75,s*1.145,1.1,.16,black,brass)}
    k.box([7.1,b.y+.35,0],[.02,.13,.55],black);k.track(-13.2,8.7)
  },
  br18201(k){
    const green=paint('#1e5b45'),pale=paint('#e6e2d2'),b={y:3.1,r:.9,front:8.7,smoke:6.3,back:-1.3,end:-3.8,R:.95}
    steam(k,{unit:{at:[2.55,0,-2.55],r:1.15,c:.33,main:1,cyl:{x:5.75,y:1.15,r:.28,l:.95,z:1.14},spokes:18},lead:{at:[6.95,4.55],r:.55,spokes:10},trail:{at:[-6.43],r:.625,outside:true,spokes:10},boiler:{...b,tone:green,band:green,box:green,low:1.6,bands:5,door:'dome'},chimney:{x:7.45,top:4.5,r:.33,look:[black,'low']},
      tones:{main:green,frame:black,wheels:red,cab:green,roof:black,rods:steel},cab:{x0:-6.35,x1:-3.75,y0:1.8,y1:3.65,w:1.5,rise:.42,windows:[[-4.45,3.05,.6,.7],[-5.3,3.05,.6,.7]],open:false},board:{y:2.5,w:1.48,x0:-3.75,x1:8.6,tone:green,edge:.5},buffers:9.04,lamps:[],shields:'big',steamPipes:false,whistle:-2,pipes:false,
      tender:{x1:-6.75,x0:-14.88,y1:3.4,w:1.48,r:.5,pairs:[[2.15,[.95,-.95]],[-2.15,[.95,-.95]]],coal:0,spokes:10}})
    // Half streamlined: a pointed door, a smooth cover on the boiler, an apron below
    k.turned([[0,.88],[.25,.78],[.6,.42],[.78,.02]],green,{n:36,centre:[8.72,b.y,0]});part('dome',()=>k.loft([-3.7,-3.2,6.5,6.95].map((x,i)=>{const h=i%3?.34:.14;return k.oval(0,0,0,1,1,24,3).map(([a,,q])=>[x,b.y+.75+(q>0?q*(h+.16):q*.2),a*.46])}),green))
    k.loft([[7.6,.75,1.45],[8.7,.8,1.4],[9.15,.95,1.1]].map(([x,y0,w])=>[[x,y0,-w],[x,1.9+(9.15-x)*.4,-w],[x,1.9+(9.15-x)*.4,w],[x,y0,w]]),green)
    for(const s of flip){k.box([2.4,2.5,s*1.5],[12.3,.05,.012],pale);k.box([-5.05,2.5,s*1.525],[2.6,.05,.012],pale);k.box([-10.95,2.5,s*1.485],[8.3,.05,.012],pale);k.lamp(9.05,1.72,s*.82,.14,green);k.letters('18 201',-5.05,2.15,s*1.53,.24,pale)}
    k.lamp(9.2,b.y+.72,0,.13,green);k.bar([8.6,b.y+.7,0],[9.1,b.y+.7,0],.03,green);k.track(-16.6,10.7)
  },
  duchess(k){
    const blue=paint('#1c4a86'),silver=paint('#ccd2d6')
    k.engine({at:[2.21,0,-2.21],r:1.0285,c:.3555,main:1,cyl:{x:4.75,y:1.12,r:.27,l:.9,z:1.12},spokes:20,tone:blue});for(const x of [6.3,4.0])k.wheelset(x,.457,{tone:blue,spokes:10});k.wheelset(-4.98,.572,{tone:blue,spokes:10})
    // A round, upright nose; four bright lines meet at its lowest point and run on to the end of the train.
    const E=8.15,nose=x=>Math.sqrt(Math.max(.002,1-Math.max(0,(x-6.2)/(E-6.2))**2.3)),form=x=>{const q=nose(x);return {w:1.35*(.06+.94*q),y0:x>5.62?.78+.75*(1-q):2.0,ys:1.6+1.45*q,y1:1.75+2.05*q,p:2.35,tuck:x>5.62?.1:0}}
    const s=k.skin(form,[...k.span(-3.4,5.3,12),5.6,5.64,5.9,6.2,...k.tip(E-.01,1.8,13)],blue)
    const line=i=>x=>2.62-i*.2-(x>5?((x-5)/(E-5))**1.7*(1.06-i*.2):0);for(let i=0;i<4;i++)s.side(-3.4,E-.05,x=>line(i)(x)-.035,x=>line(i)(x)+.035,silver,.014)
    for(const q of flip){const top=1.98,xs=k.span(-3.35,5.62,18);k.sheet([...xs.map(x=>[x,x>3.7?1.45+.25*Math.max(0,(4.6-x)):1.7]),...xs.toReversed().map(x=>[x,top+.06])],q*1.35,.03,blue);k.lamp(7.55,1.18,q*.72,.09,blue);k.letters('6220',-4.45,2.05,q*1.385,.22,silver);for(let i=0;i<4;i++){k.box([-4.45,2.62-i*.2,q*1.386],[2.1,.07,.006],silver)}}
    k.vase([[3.68,.34],[3.85,.3],[3.886,.22]],black,[5.6,0,0]);k.vase([[3.68,.34],[3.85,.3],[3.886,.22]],black,[5.05,0,0]);k.cab({x0:-5.5,x1:-3.4,y0:1.6,y1:3.25,w:1.36,rise:.56,windows:[[-3.95,3.0,.5,.5],[-4.7,3.0,.5,.5]],tone:blue,top:blue});k.buffers(7.66,1,{tone:blue,y:1.05,wide:1.7,high:.24})
    tender(k,{x1:-5.85,x0:-13.62,y1:3.05,w:1.33,r:.648,axles:[2.3,0,-2.3],tone:blue,wheel:blue,spokes:12,coal:.4,frame:black,low:0});for(const q of flip)for(let i=0;i<4;i++)k.box([-9.8,2.62-i*.2,q*1.34],[7.8,.07,.008],silver)
    Object.assign(k.steam,{chimneys:[[5.6,3.886,.22],[5.05,3.886,.22]],valve:[-2.3,3.82,0],whistle:[-2.7,3.82,.2]});k.track(-15.1,9.5)
  },
  hudson(k){
    const grey=paint('#868d92'),dark=paint('#4c5358'),silver=['#d4d8da','bright'],E=9.0
    k.engine({at:[2.134,0,-2.134],r:1.0035,c:.368,main:1,cyl:{x:5.2,y:1.08,r:.33,l:1.0,z:1.22},spokes:0,pockets:12,tone:silver,centre:dark});for(const x of [6.45,4.4])k.wheelset(x,.457,{tone:silver});k.wheelset(-4.35,.457,{tone:silver});k.wheelset(-5.84,.648,{tone:silver});for(const q of flip)k.box([-5.1,.72,q*(k.across+.16)],[3.1,.35,.1],dark)
    // Boiler and nose in one skin, by Henry Dreyfuss, with a crest that runs over the front like that of a helmet
    const q0=x=>Math.sqrt(Math.max(.002,1-Math.max(0,(x-7.55)/(E-7.55))**2.05)),form=x=>{const q=q0(x),c=3.1;return {w:1.28*(.03+.97*q),y0:c-1.05*(.03+.97*q),ys:c+.12*q,y1:c+1.38*(.02+.98*q),p:2.05,tuck:.3*Math.min(1,Math.max(0,x-4))}}
    const s=k.skin(form,[...k.span(-4.8,7.3,14),...k.tip(E-.01,1.5,13)],grey);s.side(-4.8,6.9,2.95,3.0,silver,.012)
    const arc=(o)=>Array.from({length:17},(_,i)=>{const a=1.95-i/16*3.1;return [7.55+Math.cos(a)*(1.45+o),3.1+Math.sin(a)*(a>0?1.38+o:1.05+o)]});k.sheet([...arc(.13),...arc(-.12).reverse()],0,.09,silver);k.lamp(E+.02,3.3,0,.21,silver)
    // The panel along the wheels and the round shield in front
    for(const q of flip){k.box([.5,2.16,q*1.45],[11.2,.44,.05],dark);k.box([.5,2.4,q*1.3],[11.2,.05,.34],grey);for(const h of [2.02,2.3])k.box([.5,h,q*1.478],[11.2,.035,.008],silver);k.letters('5445',-5.95,2.62,q*1.565,.3,silver);k.box([-5.95,2.16,q*1.565],[2.2,.44,.012],dark);for(const h of [2.02,2.3])k.box([-5.95,h,q*1.572],[2.2,.035,.008],silver)}
    k.loft([[6.1,.55,1.47,2.38],[7.9,.4,1.42,2.38],[8.9,.35,1.12,2.2],[9.45,.38,.55,1.7]].map(([x,a,w,h])=>[[x,a,-w],[x,h-.25,-w],[x,h,-w*.82],[x,h,w*.82],[x,h-.25,w],[x,a,w]]),grey);for(const h of [.8,1.05,1.3])k.tube([[8.0,h,1.44],[8.92,h,1.16],[9.46,h,.4],[9.46,h,-.4],[8.92,h,-1.16],[8.0,h,-1.44]],Array(6).fill(.022),silver,{n:6});k.knuckle(9.35,1,.95)
    k.box([5.9,4.45,0],[1.5,.22,.8],dark);for(const x of [6.2,5.6])k.vase([[4.4,.24],[4.66,.24],[4.66,.17]],soot,[x,0,0]);k.cab({x0:-7.1,x1:-4.8,y0:1.95,y1:3.85,w:1.54,rise:.5,windows:[[-5.4,3.3,.6,.62],[-6.2,3.3,.6,.62]],open:false,tone:grey,top:dark})
    tender(k,{x1:-7.45,x0:-20.6,y0:1.15,y1:4.0,w:1.54,r:.457,pairs:[[3.9,[1.6,0,-1.6]],[-3.9,[1.6,0,-1.6]]],american:true,coalTo:.5,coal:.35,wheel:silver,tone:grey,frame:dark});for(const q of flip){k.box([-14.05,2.16,q*1.548],[12.9,.44,.008],dark);for(const h of [2.02,2.3])k.box([-14.05,h,q*1.553],[12.9,.035,.008],silver)}
    Object.assign(k.steam,{chimneys:[[6.2,4.66,.17],[5.6,4.66,.17]],valve:[-3.4,4.5,0],whistle:[3.5,4.5,.2]});k.track(-22,11,{gap:.6})
  },
  daylight(k){
    const orange=paint('#dd6a1f'),scarlet=paint('#b3261e'),silver=paint('#d5d8d8'),b={y:3.3,r:1.1,R:1.22,front:9.7,smoke:7.2,back:-1.2,end:-5.2}
    steam(k,{unit:{at:[3.27,1.09,-1.09,-3.27],r:1.016,c:.4065,main:1,cyl:{x:6.0,y:1.08,r:.35,l:1.1,z:1.25,rod:3.3},spokes:0,pockets:11,tone:black},lead:{at:[7.45,5.3],r:.457,spokes:0},trail:{at:[-5.38,-7.08],r:.52,outside:true,spokes:0},boiler:{...b,low:1.9,bands:6},chimney:{x:8.35,top:4.88,r:.34,look:[black,'low']},tones:{main:black,wheels:black},rail:false,pipes:false,steamPipes:true,
      cab:{x0:-7.75,x1:-5.2,y0:2.0,y1:4.2,w:1.52,rise:.42,windows:[[-5.9,3.62,.66,.66],[-6.75,3.62,.66,.66]],open:false},board:{y:3.02,w:1.525,inner:.95,x0:-5.2,x1:8.9,edge:.04},buffers:false,nose:9.9,
      tender:{x1:-8.2,x0:-21.75,y0:1.25,y1:4.3,w:1.52,r:.53,pairs:[[4.2,[1.68,0,-1.68]],[-4.2,[1.68,0,-1.68]]],american:true,coal:0,spokes:0,wheel:black,n:32}})
    // The long cover on the boiler, the silver front with two lamps, and the colours that run through the whole train
    part('dome',()=>k.loft([-5.0,-4.5,8.9,9.35].map((x,i)=>{const h=i%3?.4:.18;return k.oval(0,0,0,1,1,24,3).map(([a,,q])=>[x,b.y+.95+(q>0?q*(h+.2):q*.25),a*.62])}),black))
    k.turned([[0,1.12],[.05,1.1],[.16,.86],[.24,.5],[.27,.01]],silver,{n:40,centre:[9.74,b.y,0]});k.box([10.0,b.y+.02,0],[.12,.95,.42],silver);k.lamp(10.12,b.y+.24,0,.18,silver);k.lamp(10.12,b.y-.2,0,.15,silver)
    for(const s of flip){
      k.sheet([[-5.2,2.14],[-5.2,3.0],[8.1,3.0],[8.6,2.94],[9.0,2.76],[9.4,2.42],[9.8,1.9],[10.15,1.62],[10.3,1.55],[10.3,.42],[9.3,.42],[9.05,.95],[8.7,1.5],[8.3,1.9],[7.8,2.1],[7.3,2.14]],s*1.5,.04,orange)
      const band=(a,b,o)=>[...Array.from({length:7},(_,i)=>[a+(b-a)*i/6,o]),...Array.from({length:7},(_,i)=>[b-(b-a)*i/6,-.02])];k.loft([-5.15,6.6].map(x=>band(-.22,.33,.014).map(([t,o])=>[x,b.y+Math.sin(t)*(b.R+o),s*Math.cos(t)*(b.R+o)])),scarlet);k.loft([-5.15,6.6].map(x=>band(.33,.36,.018).map(([t,o])=>[x,b.y+Math.sin(t)*(b.R+o),s*Math.cos(t)*(b.R+o)])),silver)
      k.box([-6.48,2.57,s*1.545],[2.55,.86,.012],orange);k.box([-5.38,3.35,s*1.545],[.3,.7,.012],scarlet);k.box([-7.4,3.35,s*1.545],[.6,.7,.012],scarlet)
      k.box([-14.98,3.3,s*1.526],[13.35,.62,.012],scarlet);k.box([-14.98,2.56,s*1.526],[13.35,.86,.012],orange);k.box([-15.8,1.72,s*1.526],[11.7,.8,.012],scarlet)
      k.box([1.3,2.15,s*1.524],[13,.03,.01],silver);k.box([1.4,2.985,s*1.524],[13.2,.03,.01],silver);k.box([-6.48,2.15,s*1.553],[2.55,.03,.01],silver);for(const y of [3.62,2.99,2.13])k.box([-14.98,y,s*1.534],[13.35,.035,.01],silver);k.box([-15.8,1.32,s*1.534],[11.7,.035,.01],silver)
      k.letters('4449',-6.45,2.62,s*1.55,.3,silver);k.box([8.75,b.y+1.28,s*.7],[1.0,.3,.03],black);k.letters('4449',8.75,b.y+1.28,s*.72,.2,silver)
    }
    k.loft([[9.2,.45,1.55,1.75],[10.2,.35,1.45,1.75],[10.9,.32,1.0,1.55],[11.1,.35,.5,1.3]].map(([x,a,w,h])=>[[x,a,-w],[x,h,-w],[x,h,w],[x,a,w]]),orange);for(const h of [.55,.68,.81,.94])k.tube([[10.2,h,1.47],[10.92,h,1.02],[11.22,h,.4],[11.22,h,-.4],[10.92,h,-1.02],[10.2,h,-1.47]],Array(6).fill(.022),silver,{n:6});k.knuckle(10.62,1,.95);k.box([9.9,1.85,0],[1.2,.05,2.6],black)
    k.track(-23.7,12.9,{gap:.6})
  },
  p241(k){
    // 27.12 m long, the engine 17.17 m of it, 13.46 m from its first axle to the last, drivers of 2.02 m
    const green=paint('#24493a'),line=paint('#b8362a'),b={y:3.05,r:.93,front:8.15,smoke:5.9,back:-2.1,end:-4.5,R:1}
    steam(k,{unit:{at:[3.18,1.06,-1.06,-3.18],r:1.01,c:.35,main:1,cyl:{x:5.95,y:1.05,r:.34,l:.95,z:1.16,rod:3.2},spokes:20,tone:green},lead:{at:[7.05,4.85],r:.5,spokes:10},trail:{at:[-6.41],r:.665,outside:true,spokes:10},boiler:{...b,tone:green,band:green,box:green,style:'belpaire',low:1.6,bands:6},chimney:{x:7.05,top:4.28,r:.36,look:[black,'low']},domes:[[2.6,.22,.42,'round',green]],sand:3.4,pump:[4.6,1],
      tones:{main:green,frame:black,wheels:green,cab:green,roof:black,line},cab:{x0:-7.6,x1:-4.55,y0:1.8,y1:3.6,w:1.5,rise:.42,windows:[[-5.35,3.05,.55,.66],[-6.15,3.05,.55,.66]],open:false},board:{y:2.35,w:1.48,x0:-4.55,x1:7.6,tone:line,edge:.05},buffers:8.62,lamps:[[8.4,1.6,.85,.16],[8.2,4.0,0,.15]],shields:'big',steamPipes:true,whistle:-2.6,
      tender:{x1:-8.15,x0:-17.6,y1:3.45,w:1.5,r:.6235,pairs:[[2.25,[1.025,-1.025]],[-2.25,[1.025,-1.025]]],spokes:10,line,frame:black,beam:line}})
    for(const s of flip)k.letters('241 P 17',-6,2.32,s*1.525,.2,line);k.box([8.1,1.35,0],[.9,.05,2.7],black);k.track(-19.2,10.2)
  }
}
