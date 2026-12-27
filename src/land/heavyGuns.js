import {looks} from './greatGuns.js'

// Guns of the 20th century that do not stand on two wheels and a trail: mortars, anti-aircraft guns, guns on a cross or a tripod, rocket launchers, railway guns. All measures in metres. What is estimated is named in docs/armies.md.
const {iron,steel,dark,earth,black,oak}=looks,brass=['#b08d45','metal'],glass=['#2d3a40','metal'],P=c=>[c,'paint'],up=[0,0,Math.PI/2]
const hub=['#3b3e40','iron'],grey=P('#6b7075'),sand=P('#b39a66'),soviet=P('#5c6a44'),khaki=P('#6a6b4a'),ochre=P('#77704a')

/** A round fixed to its case, lying along z. */
const round=(k,p,[x,y,z],cal,long)=>k.stays(()=>k.at([x,y,z-long/2],[0,-Math.PI/2,0],()=>p.kit.cased(cal,long,.62)))
/** A shell that stands on the ground. */
const shell=(k,p,[x,z],cal,long,look)=>k.stays(()=>p.kit.stand([x,0,z],()=>p.kit.shell(cal,long,look)))
/** The barrel with its breech, cradle and recoil cylinders, around the trunnions. b is the part behind them. */
function piece({at,box,bar,slides,loft},p,paint,cal,L,{back=.28,thick=1,low=true,high=true,brake,kind,breech='wedge'}={}){
  const b=-L*back,m=b+L,w=cal*thick,u=cal*(thick>1?1.12:1),{crisp,hex,rivets,crown}=p.kit,x0=b+u*(breech==='screw'?1.7:2.5),q=t=>.5+t*w/cal
  slides(Math.min(cal*8,L*.18),()=>{
    p.kit.breeches[breech](x0,u,paint)
    p.kit.barrel(x0-u*.2,m-x0+u*.2,cal,[[0,q(.64)],[.33,q(.6)],[.335,q(.46)],[.55,q(.38)],[.555,q(.33)],...brake?[[1,q(.2)]]:[[.975,q(.2)],[.98,q(.33)],[1,q(.33)]]],{look:paint,brake,kind,n:36})
  })
  const from=b+u*2.8,front=b+L*.6,top=-cal*1.18,h=cal*1.15,e=cal*1.02
  if(low){
    const ringAt=(x,f=1)=>[[x,top,-e],[x,top,e],[x,top-h*.6*f,e],[x,top-h*f,e*.62],[x,top-h*f,-e*.62],[x,top-h*.6*f,-e]];loft([ringAt(from),ringAt(front)],paint);loft([ringAt(front,1.06),ringAt(front+cal*.16,1.06)],paint)
    for(const s of [-1,1]){box([(from+front)/2,top+.005,s*(e+cal*.06)],[front-from,cal*.14,cal*.26],paint);rivets([from+.05,top-h*.4,s*e],[front-.05,top-h*.4,s*e],[0,0,s],Math.max(.09,cal),Math.max(.007,cal*.06),paint)}
    crisp([[front+cal*.16,cal*.34],[front+cal*.5,cal*.32],[front+cal*.55,cal*.2],[front+cal*.8,cal*.18],[front+cal*.8,0]],iron,{centre:[0,top-h*.5,0],n:18})
  }
  if(high){
    const r=cal*.52,y=cal*1.12+r,x2=b+L*.5;crisp([[from-cal*.2,0],[from-cal*.2,r*.6],[from,r*.95],[from+cal*.1,r],[x2-cal*.4,r],[x2-cal*.4,r*1.12],[x2,r*1.12],[x2+cal*.08,r*.85],[x2+cal*.08,0]],paint,{centre:[0,y,0],n:26});crown(x2+cal*.08,r*.64,6,cal*.05,iron,1,[y,0]);crisp([[x2+cal*.08,r*.35],[x2+cal*.35,r*.3],[x2+cal*.35,0]],iron,{centre:[0,y,0],n:12})
    for(const f of [.2,.82]){const x=from+(x2-from)*f;crisp([[x-cal*.2,r],[x-cal*.2,r*1.12],[x+cal*.2,r*1.12],[x+cal*.2,r]],paint,{centre:[0,y,0],n:26});crisp([[x-cal*.2,cal*.9],[x-cal*.2,cal*1.16],[x+cal*.2,cal*1.16],[x+cal*.2,cal*.9]],paint,{n:30});box([x,cal*1.1,0],[cal*.4,cal*.5,r*1.5],paint)}
  }
  bar([0,0,-cal*2-.1],[0,0,cal*2+.1],cal*.5,steel,cal*.5,20)
  // Toothed arc under the cradle by which it is raised
  const R=Math.max(.3,cal*4.6),teeth=Array.from({length:37},(_,i)=>{const a=-2.5+i/36*1.15,f=R+(i%2?0:.013);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,0,-.011-cal*.5],[],()=>p.kit.sheet([...teeth,...p.kit.circle(R-.05,9,0,0,-2.5,-1.35).toReversed()],.022,iron));for(const a of [-2.5,-1.35])bar([Math.cos(a)*(R-.04),Math.sin(a)*(R-.04),-cal*.5],[Math.cos(a)*R*.4,top-h*.4,-cal*.5],.014,paint,.014,8)
}
/** A screw jack with its foot plate and the wheel on top, y high. */
function jack({ring,bar},p,x,z,y,w=.28){
  const n=Math.max(3,Math.round(y/.05));p.kit.crisp([[0,0],[0,w*.72],[.012,w*.75],[.03,w*.72],[.045,w*.3],[.085,w*.26],[.1,w*.15],...Array.from({length:n},(_,i)=>[[.1+i*(y-.08)/n,w*.13],[.1+(i+.5)*(y-.08)/n,w*.165]]).flat(),[y+w*.75,w*.13],[y+w*.75,0]],iron,{centre:[x,0,z],turn:up,n:20})
  ring([x,y+w*.72,z],w*.34,.012,iron,[Math.PI/2,0,0],22);for(const a of [0,Math.PI/2])bar([x-Math.cos(a)*w*.34,y+w*.72,z-Math.sin(a)*w*.34],[x+Math.cos(a)*w*.34,y+w*.72,z+Math.sin(a)*w*.34],.009,iron,.009,6)
}
/** Four arms with screw jacks, the long ones along x. */
function cross(k,p,paint,{x=2.2,z=1.8,y=.42,w=.28}={}){
  const {at,box,bar,loft}=k,h=w*.85
  for(const [turn,l] of [[0,x],[Math.PI,x],[Math.PI/2,z],[-Math.PI/2,z]])at([0,0,0],[0,turn,0],()=>{
    // A box girder that grows thinner outwards, with ribs, a hinge and a lashing ring
    loft([[.18,h*.62,w*.62],[l*.55,h*.5,w*.5],[l+w*.25,h*.36,w*.42]].map(([a,q,e])=>[[a,y-q,-e],[a,y-q,e],[a,y+q,e],[a,y+q,-e]]),paint)
    for(const f of [.3,.62,.88])for(const s of [-1,1])p.block([l*f,y,s*w*(.62-.2*f)],[.03,h*(1-.35*f),.03],paint)
    for(const s of [-1,1])p.kit.rivets([l*.24,y+h*.36,s*w*.585],[l*.92,y+h*.27,s*w*.445],[0,0,s],.13,.011,paint)
    if(l===z){bar([.5,y+h*.5,-w*.62],[.5,y+h*.5,w*.62],.03,iron,.03,14);for(const s of [-1,1])p.kit.hex([.5,y+h*.5,s*w*.62],[0,0,s],.045,iron,.02)}
    k.ring([l*.76,y,w*.48],.05,.011,iron,[],16);p.kit.crisp([[y-h*.55,w*.3],[y-h*.55,w*.36],[y+h*.62,w*.36],[y+h*.62,w*.2]],paint,{centre:[l,0,0],turn:up,n:22})
    jack(k,p,l,0,y,w)
  })
  p.kit.crisp([[y-h*.8,0],[y-h*.8,w*1.5],[y+h*.7,w*1.5],[y+h*.7,0]],paint,{turn:up,n:40});box([0,y,0],[.02,.02,.02],iron)
}
/** The turning base with two cheeks that hold the trunnions at height H, wheels to lay the gun and two seats. */
function cheeks(k,p,paint,H,{from=.5,z=.26,r=.42,long=.5}={}){
  const {box,bar,at}=k,{crisp,hand,hex,sheet,scope}=p.kit
  crisp([[from,0],[from,r],[from+.07,r],[from+.07,r*.94],[from+.1,r*.94],[from+.1,r*.99],[from+.15,r*.99],[from+.2,r*.8],[from+.26,r*.78],[from+.26,0]],paint,{turn:up,n:44});for(let i=0;i<20;i++){const a=i/20*Math.PI*2;hex([Math.cos(a)*r*.96,from+.07,Math.sin(a)*r*.96],[0,1,0],.013,iron)}
  const y0=from+.22,hole=H-y0>.55?[[[-long*.42,y0+.1],[long*.3,y0+.1],[long*.12,H-.2],[-long*.2,H-.2]]]:[]
  for(const s of [-1,1]){
    p.plate([[long*.7,y0],[long*.62,y0+.1],[long*.32,H+.04],[long*.2,H+.12],[-long*.2,H+.12],[-long*.32,H+.04],[-long*.92,y0+.14],[-long,y0]],s*z,.04,paint,hole);at([0,H,s*(z+.02)],[0,-s*Math.PI/2,0],()=>{crisp([[0,.12],[.03,.12],[.03,.095],[.05,.09],[.05,0]],paint,{n:28});p.kit.crown(.03,.107,8,.009,iron)})
    box([-long*.15,y0+.012,s*(z+.05)],[long*1.6,.024,.1],paint);for(let i=0;i<5;i++)hex([-long*.8+i*long*.33,y0+.024,s*(z+.07)],[0,1,0],.013,iron)
    // Gear box, two wheels for the hands, a dial with pointers, seat and foot rest
    k.pad([-.02,H-.2,s*(z+.08)],[.24,.26,.12],paint,[],.03);hand([.18,H-.17,s*(z+.2)],.13,'x',{spokes:5});bar([.18,H-.17,s*(z+.2)],[-.02,H-.17,s*(z+.1)],.015,iron);hand([-.06,H-.33,s*(z+.21)],.1,'z',{s,spokes:4});bar([-.06,H-.33,s*(z+.2)],[-.06,H-.3,s*z],.014,iron)
    crisp([[0,.075],[.03,.075],[.035,.066]],iron,{centre:[-.03,H-.08,s*(z+.13)],turn:[0,-s*Math.PI/2,0],n:22});crisp([[.029,.066],[.03,0]],['#d8d2bd','paint'],{centre:[-.03,H-.08,s*(z+.13)],turn:[0,-s*Math.PI/2,0],n:22})
    p.seat([-long*.8,from+.36,s*(z+.36)],[-long*.25,from+.14,s*z]);bar([.1,from+.12,s*z],[.16,from+.08,s*(z+.44)],.016,iron,.016,8)
  }
  bar([.05,H+.05,-z-.1],[.05,H+.2,-z-.12],.016,iron);scope([-.12,H+.22,-z-.12],.34)
}
/** Ring sights on both sides, for guns against aircraft. */
const rings=({bar,ring},H,z)=>{for(const s of [-1,1]){bar([-.1,H+.05,s*z],[.3,H+.35,s*z],.013,iron);bar([-.12,H+.08,s*z],[-.14,H+.13,s*z],.01,iron);for(const r of [.125,.08,.035])ring([.32,H+.37,s*z],r,.0045,iron,[0,Math.PI/2,.7],26);hairs(bar,[.32,H+.37,s*z])}}
/** The cross hairs of a ring sight. */
const hairs=(bar,[x,y,z])=>{const u=Math.sin(.7)*.125,v=Math.cos(.7)*.125;bar([x-u,y+v,z],[x+u,y-v,z],.003,iron,.003,6);bar([x,y,z-.125],[x,y,z+.125],.003,iron,.003,6)}
/** A tube on a base plate and two legs. */
function mortar({at,box,bar,ring},p,{cal,L,paint,legs,angle=1.05}){
  const {crisp,hand,chain}=p.kit,x=Math.cos(angle),y=Math.sin(angle),f=.68
  at([0,.06,0],[0,0,angle],()=>{
    p.barrel([[-.02-cal*.55,0],[-.02-cal*.5,cal*.2],[-.02-cal*.3,cal*.28],[-.02-cal*.15,cal*.2],[-.02,cal*.45],[.05,cal*.66],[cal*1.1,cal*.68],[cal*1.1,cal*.59],[L-.05,cal*.585],[L-.045,cal*.66],[L-.01,cal*.66],[L,cal*.62]],cal,paint,32)
    // Clamp of two halves with bolts
    for(const q of [f-.07,f+.03])crisp([[L*q-cal*.14,cal*.58],[L*q-cal*.14,cal*.74],[L*q+cal*.14,cal*.74],[L*q+cal*.14,cal*.58]],iron,{n:30});for(const s of [-1,1])for(const q of [f-.07,f+.03]){box([L*q,0,s*cal*.82],[cal*.26,cal*.3,cal*.2],iron);bar([L*q,-cal*.24,s*cal*.85],[L*q,cal*.24,s*cal*.85],cal*.055,steel,cal*.055,8)}
    for(const s of [-1,1])crisp([[L*(f-.15),0],[L*(f-.15),cal*.16],[L*(f+.02),cal*.16],[L*(f+.02),0]],iron,{centre:[0,-cal*.72,s*cal*.36],n:14})
  })
  const top=[x*L*f,y*L*f+.06,0],foot=s=>[top[0]+legs,0,s*legs*.75],head=s=>[top[0]+cal*.4,top[1]-cal*.9,s*cal*.4],mid=(s,q)=>head(s).map((v,i)=>v+(foot(s)[i]-v)*q)
  for(const s of [-1,1]){bar(head(s),foot(s),cal*.19,paint,cal*.16,16);for(const q of [.04,.5,.94])bar(mid(s,q-.03),mid(s,q+.03),cal*.23,iron,cal*.23,16);const [a,,c]=foot(s);crisp([[0,cal*.5],[.012,cal*.55],[.02,cal*.5],[.02,0]],iron,{centre:[a,0,c],turn:up,n:20});bar([a,.03,c],[a+cal*.1,-.05,c],cal*.09,iron,.004,8)}
  chain(mid(-1,.62),mid(1,.62),iron,.011,.1);box([top[0]+cal*.45,top[1]-cal*.8,0],[cal*.5,cal*.5,cal*1.2],iron)
  // Screws for height and side with their cranks, and the sight
  const n=9;crisp([[0,0],[0,cal*.14],...Array.from({length:n},(_,i)=>[[(i+.2)*cal*.26,cal*.1],[(i+.7)*cal*.26,cal*.13]]).flat(),[cal*2.5,cal*.2],[cal*2.6,0]],steel,{centre:[top[0]+cal*.6,top[1]-cal*2.7,0],turn:up,n:14});hand([top[0]+cal*.6,top[1]-cal*2.75,0],cal*.38,'z',{spokes:3})
  bar([top[0]+cal*.5,top[1]-cal*.3,-cal*1.7],[top[0]+cal*.5,top[1]-cal*.3,cal*1.7],cal*.12,steel);hand([top[0]+cal*.5,top[1]-cal*.3,cal*1.75],cal*.46,'z',{spokes:4})
  bar([top[0]+cal*.3,top[1]-cal*.2,-cal*1.3],[top[0]-.02,top[1]+cal*.5,-cal*1.35],cal*.1,iron);p.kit.panorama([top[0]-.01,top[1]+cal*.6,-cal*1.35],Math.min(1,cal*9))
}
/** A bomb with fins, standing. */
const bomb=(k,p,[x,z],cal,long,look)=>k.stays(()=>{p.kit.crisp([[0,0],[0,cal*.1],[.01,cal*.13],[long*.3,cal*.15],[long*.33,cal*.24]],iron,{centre:[x,0,z],turn:up,n:18});k.turned([[long*.33,cal*.24],[long*.47,cal*.45],[long*.58,cal*.485],[long*.72,cal*.46],[long*.9,cal*.2]],look,{centre:[x,0,z],turn:up,n:24});for(const q of [.56,.585,.61])k.ring([x,long*q,z],cal*.487,cal*.012,iron,[Math.PI/2,0,0],24);p.kit.crisp([[long*.9,cal*.2],[long*.9,cal*.17],[long*.97,cal*.13],[long,cal*.05],[long,0]],brass,{centre:[x,0,z],turn:up,n:14});for(let i=0;i<4;i++)p.block([x,long*.13,z],[cal*.94,long*.2,.004],look,[0,i*Math.PI/4,0]);k.ring([x,long*.04,z],cal*.47,cal*.02,look,[Math.PI/2,0,0],22)})
/** Mudguard above a wheel at x on side s. */
const sheetGuard=({loft},p,x,s,look,r=.52,z=.78,y=.46)=>{const n=7;loft(Array.from({length:n},(_,i)=>{const a=.35+i/(n-1)*2.45,q=r;return [[x+Math.cos(a)*q,y+Math.sin(a)*q,s*(z-.13)],[x+Math.cos(a)*q,y+Math.sin(a)*q,s*(z+.13)],[x+Math.cos(a)*(q+.012),y+Math.sin(a)*(q+.012),s*(z+.13)],[x+Math.cos(a)*(q+.012),y+Math.sin(a)*(q+.012),s*(z-.13)]]}),look)}
/** Railway wheels on both rails, with their frame, springs and axle boxes. rough saves triangles where there are many. */
function bogie(k,p,paint,x0,n,step,gauge,r=.47,z0=0,rough=false){
  const {at,bar,loft}=k,y=r+.11
  for(let i=0;i<n;i++){
    const x=x0+i*step;bar([x,y,z0-gauge],[x,y,z0+gauge],.085,iron,.085,12)
    for(const s of [-1,1])at([x,y,z0+s*gauge],[0,-s*Math.PI/2,0],()=>{p.kit.crisp([[-.09,0],[-.09,r*1.09],[-.06,r*1.09],[-.045,r],[.06,r*.98],[.06,r*.86],[.03,r*.82],[.015,r*.4],[.06,r*.32],[.06,0]],steel,{n:rough?20:36});if(!rough)for(let j=0;j<6;j++){const a=j/6*Math.PI*2;p.kit.hex([.02,Math.cos(a)*r*.6,Math.sin(a)*r*.6],[1,0,0],.05,hub,.012)}})
    for(const s of [-1,1]){const z=z0+s*(gauge+.24);p.block([x,y,z],[.3,.3,.14],iron);p.kit.crisp([[0,.09],[.03,.085],[.03,0]],iron,{centre:[x,y,z+s*.07],turn:[0,-s*Math.PI/2,0],n:rough?10:16});const m=rough?2:5;for(let j=0;j<m;j++)p.block([x,y+.2+j*(rough?.07:.028),z],[step*(.86-j*(rough?.3:.13)),rough?.06:.022,.09],iron);if(!rough)p.block([x,y+.25,z],[.09,.2,.11],iron)}
  }
  const l=(n-1)*step;for(const s of [-1,1]){const z=z0+s*(gauge+.15);loft([[x0-r*1.25,.1,.18],[x0-r*.7,-.06,.26],[x0+l+r*.7,-.06,.26],[x0+l+r*1.25,.1,.18]].map(([x,a,b])=>[[x,y+a,z-.03],[x,y+b,z-.03],[x,y+b,z+.03],[x,y+a,z+.03]]),paint);p.kit.rivets([x0-r*.6,y+.21,z+s*.03],[x0+l+r*.6,y+.21,z+s*.03],[0,0,s],rough?.5:.16,.014,paint)}
  p.block([x0+l/2,r*2+.24,z0],[l+r*2.2,.24,gauge*2+.36],paint)
}

/** Rails with head and foot, on sleepers with plates and screws. */
const track=({loft},p,from,to,gauge,z0=0,step=.75)=>{for(const s of [-1,1]){const z=z0+s*gauge,I=[[-.065,0],[.065,0],[.065,.015],[.012,.03],[.012,.085],[.036,.095],[.036,.125],[-.036,.125],[-.036,.095],[-.012,.085],[-.012,.03],[-.065,.015]];loft([from,to].map(x=>I.map(([a,y])=>[x,y-.015,z+a])),steel)}const n=Math.round((to-from)/step);for(let i=0;i<n;i++){const x=from+.4+i*(to-from-.8)/(n-1);p.block([x,-.06,z0],[.26,.1,gauge*3.3],i%3?dark:['#4f3a26','wood'])
  for(const s of [-1,1]){p.block([x,-.006,z0+s*gauge],[.18,.012,.26],iron);for(const o of [-.09,.09])p.kit.hex([x,.0,z0+s*gauge+o],[0,1,0],.02,iron)}}}
/** The big tyres of a lorry or of a mount for the road. */
const tyres=(p,paint,xs,r,w,z,o)=>{for(const x of xs)for(const s of [-1,1])p.tyre([x,r,s*z],r,w,paint,o)}

/** Second wheel of a pair, hidden behind the outer one: a tyre and no more. */
const inner=({at},p,[x,y,z],r,w)=>at([x,y,z],[0,Math.PI/2,0],()=>p.kit.crisp([[-w/2,r*.6],[-w/2,r*.92],[-w*.36,r],[w*.36,r],[w/2,r*.92],[w/2,r*.6]],looks.rubber,{n:36}))
/** The cab of a lorry from x0 to x1, w to each side; the windscreen starts at y1 and leans back by rake up to the roof at y2. */
function cab(k,p,paint,{x0,x1,y0,y1,y2,w,rake=.08,door,split=true}){
  const {at,bar,loft,tube}=k,{sheet,hand,rivets,rounded}=p.kit,h=y2-y1,t=.035,[d0,d1]=door
  for(const s of [-1,1]){
    at([0,0,s*w-(s>0?t:0)],[],()=>sheet([[x0,y0],[x1,y0],[x1,y1],[x1-rake,y2],[x0,y2]],t,paint,[[[d0+.07,y1+.06],[d1-.09,y1+.06],[d1-.09-rake*.7,y2-.12],[d0+.07,y2-.12]]]))
    // Pane, joint of the door, hinges, handle, mirror
    p.block([(d0+d1)/2-.02,(y1+y2)/2-.03,s*(w-.022)],[d1-d0-.12,h-.14,.006],glass);const z=s*(w+.002);for(const [a,b,c,d] of [[d0,y0+.06,d0,y2-.06],[d1,y0+.06,d1-(rake*.75),y2-.06],[d0,y2-.06,d1-rake*.75,y2-.06],[d0,y0+.06,d1,y0+.06]])bar([a,b,z],[c,d,z],.006,black,.006,6)
    for(const y of [y0+.22,y1-.12])bar([d1+.012,y-.04,z],[d1+.012,y+.04,z],.016,paint,.016,8);tube([[d0+.08,y1-.12,z],[d0+.08,y1-.12,s*(w+.045)],[d0+.2,y1-.12,s*(w+.045)]],[.011,.011,.011],steel,{n:7});tube([[d0+.02,y1+.02,z],[d1-.02,y1+.02,z]],[.013,.013],paint,{n:7})
  }
  // Front with two panes, back with a small one, roof with a rounded edge and a gutter
  at([x1,y1,0],[0,0,Math.atan2(rake,h)],()=>at([0,0,0],[0,-Math.PI/2,0],()=>{const o=split?[[-w+.1,-.04],[.04,w-.1]]:[[-w+.1,w-.1]];sheet([[-w,0],[w,0],[w,h],[-w,h]],t,paint,o.map(([a,b])=>[[a,.07],[b,.07],[b,h-.1],[a,h-.1]]));at([0,0,.012],[],()=>sheet([[-w+.08,.05],[w-.08,.05],[w-.08,h-.08],[-w+.08,h-.08]],.006,glass));for(const [a,b] of o)for(const [q,e,u,v] of [[a,.07,b,.07],[a,h-.1,b,h-.1],[a,.07,a,h-.1],[b,.07,b,h-.1]])bar([q,e,-.004],[u,v,-.004],.011,iron,.011,6);for(const [a,b] of o)bar([(a+b)/2,h-.1,-.014],[(a+b)/2+.16,.12,-.014],.006,iron,.005,6)}))
  at([x0+t,y0,0],[0,-Math.PI/2,0],()=>{sheet([[-w,0],[w,0],[w,y2-y0],[-w,y2-y0]],t,paint,[[[-.3,y1-y0+.12],[.3,y1-y0+.12],[.3,y2-y0-.14],[-.3,y2-y0-.14]]]);at([0,0,.014],[],()=>sheet([[-.32,y1-y0+.1],[.32,y1-y0+.1],[.32,y2-y0-.12],[-.32,y2-y0-.12]],.006,glass))})
  const a=x0-.03,b=x1-rake+.06;loft([[a,0],[a+.03,.05],[b-.08,.06],[b,.01]].map(([x,q])=>[[x,y2-.02,-w-.02],[x,y2-.02,w+.02],[x,y2+.01,w+.02],[x,y2+q,w*.86],[x,y2+q*1.4,0],[x,y2+q,-w*.86],[x,y2+.01,-w-.02]]),paint)
  k.box([(x0+x1)/2,y0+.03,0],[x1-x0-.05,.05,w*2-.08],iron);k.pad([x0+.32,y1-.22,0],[.45,.16,w*1.7],['#4a3626','leather'],[],.04);k.pad([x0+.14,y1+.06,0],[.12,.42,w*1.7],['#4a3626','leather'],[],.04);at([x1-.32,y1+.02,-w*.5],[0,0,.5],()=>hand([0,0,0],.2,'x',{grip:false,look:black}));bar([x1-.3,y1,-w*.5],[x1-.05,y1-.25,-w*.5],.02,iron)
}
/** A lamp that looks forward, with its glass and rim. */
const lamp=({at},p,x,y,z,r,look)=>at([x,y,z],[],()=>{p.kit.crisp([[-r*1.1,0],[-r*1.05,r*.3],[-r*.6,r*.8],[0,r],[.012,r],[.012,r*.9]],look,{n:26});p.kit.crisp([[.004,r*.92],[.02,r*.6],[.026,0]],['#d5d8d0','metal'],{n:24})})
/** Longitudinal beams of a lorry with cross pieces and rivets. */
const chassis=(p,x0,x1,y,z,look)=>{for(const s of [-1,1]){p.block([(x0+x1)/2,y,s*z],[x1-x0,.13,.014],look);for(const o of [-1,1])p.block([(x0+x1)/2,y+o*.068,s*(z-.03)],[x1-x0,.012,.075],look);p.kit.rivets([x0+.1,y,s*(z+.007)],[x1-.1,y,s*(z+.007)],[0,0,s],.22,.012,look)}for(let i=0;i<6;i++)p.block([x0+(x1-x0)*(i+.5)/6,y,0],[.07,.1,z*2],look)}
/** Links of a track that runs around wheels: a closed loop of places [x,y], each link with a rib. */
const links=({at},p,loop,z,w,step)=>{
  const d=loop.map(([x,y],i)=>{const [u,v]=loop[(i+1)%loop.length];return [x,y,u,v,Math.hypot(u-x,v-y)]}),all=d.reduce((s,q)=>s+q[4],0),n=Math.round(all/step),q=all/n
  for(let i=0;i<n;i++){let f=(i+.5)*q,j=0;while(f>d[j][4])f-=d[j++][4];const [x,y,u,v,l]=d[j];at([x+(u-x)*f/l,y+(v-y)*f/l,z],[0,0,Math.atan2(v-y,u-x)],()=>{p.block([0,0,0],[q*.9,.035,w],iron);p.block([-q*.3,-.03,0],[q*.16,.035,w],iron);for(const s of [-1,1])p.block([0,.035,s*w*.17],[q*.5,.05,.03],iron)})}
}
/** A plate of armour through three or more corners, t thick towards the back, with bolts along its edges. */
const armour=(k,p,look,list,t=.014,bolts=true)=>{k.loft([0,t].map(d=>list.map(([x,y,z])=>[x-d,y,z])),look);if(bolts)list.forEach((a,i)=>{const b=list[(i+1)%list.length],m=list.reduce((s,q)=>s.map((v,j)=>v+q[j]/list.length),[0,0,0]),e=q=>q.map((v,j)=>v+(m[j]-v)*.09);if(Math.hypot(...a.map((v,j)=>v-b[j]))>.3)p.kit.rivets(e(a),e(b),[1,0,0],.16,.011,look)})}
/** Leaf springs of an axle at x. */
const springs=(p,x,y,z,l)=>{for(const s of [-1,1])for(let i=0;i<5;i++)p.block([x,y-i*.018,s*z],[l*(1-i*.17),.015,.07],iron)}

/** Side of a girder of riveted plates: outline as in plate, t thick, with flanges along its edges and stiffeners at xs. */
function wall(k,p,paint,outline,z,t,{xs=[],lip=t*2.4,holes,step=.3,r=.028,low,top}={}){
  p.plate(outline,z,t,paint,holes);const s=Math.sign(z),n=outline.length
  outline.forEach(([x,y],i)=>{const [u,v]=outline[(i+1)%n];if(Math.abs(u-x)<.3)return;k.loft([[x,y],[u,v]].map(([a,b])=>[[a,b-.02,z-lip/2],[a,b-.02,z+lip/2],[a,b+.02,z+lip/2],[a,b+.02,z-lip/2]]),paint);const d=y>low+.01||v>low+.01?-1:1;p.kit.rivets([x+(u-x)*.03,y+d*.11,z+s*t/2],[x+(u-x)*.97,v+d*.11,z+s*t/2],[0,0,s],step,r,paint)})
  for(const x of xs){const h=top(x);p.block([x,(low+h)/2,z+s*(t/2+.03)],[.05,h-low-.12,.07],paint);for(const q of [-.09,.09])p.kit.rivets([x+q,low+.2,z+s*t/2],[x+q,h-.25,z+s*t/2],[0,0,s],step*1.2,r,paint)}
}
/** Height of a line through places [x,y] at x. */
const along=line=>x=>{const i=Math.max(1,line.findIndex(([a],i)=>i&&(line[i-1][0]-x)*(a-x)<=0)),[a,b]=line[i-1],[c,d]=line[i];return b+(d-b)*(x-a)/(c-a)}
/** Buffers and a coupling at the end x of a railway car, s the way it looks. */
function buffers({at,bar,tube},p,x,y,gauge,s,paint){for(const z of [-gauge*1.2,gauge*1.2])at([x,y,z],[0,s<0?Math.PI:0,0],()=>p.kit.crisp([[-.05,.17],[.03,.17],[.03,.12],[.28,.11],[.28,.07],[.44,.065],[.44,.23],[.48,.235],[.5,.2],[.5,0]],paint,{n:28}));bar([x,y,0],[x+s*.2,y,0],.05,iron);tube([[x+s*.18,y+.06,0],[x+s*.32,y+.05,0],[x+s*.34,y-.08,0],[x+s*.22,y-.1,0]],[.045,.05,.045,.025],iron,{n:8});for(const o of [-.05,.05])bar([x+s*.2,y,o],[x+s*.3,y-.45,o],.022,iron)}
/** A ladder from the ground up to height y at place x on side s. */
const ladder=({bar},x,y0,y1,z,s,lean=.25)=>{const n=Math.round((y1-y0)/.3);for(const o of [-.22,.22])bar([x+o,y0,z+s*lean],[x+o,y1+.15,z-s*lean*.15/(y1-y0)],.025,iron,.025,8);for(let i=0;i<n;i++){const f=(i+.6)/n;bar([x-.22,y0+(y1-y0)*f,z+s*lean*(1-f)],[x+.22,y0+(y1-y0)*f,z+s*lean*(1-f)],.018,iron,.018,7)}}

/** The light gun of Bofors, which the Soviet Union took over with small changes. */
const gun40=(paint,cal)=>({k,p})=>{
  const {at,box,bar,loft,ring,tube}=k,{crisp,sheet,hex,hand,rivets,crown}=p.kit,H=1.38
  // Long girder on four wheels, two arms unfolded at the sides, jacks at all ends
  loft([[-1.75,.62,.06,.09],[-.6,.62,.13,.17],[.6,.62,.13,.17],[1.75,.62,.06,.09]].map(([x,y,h,w])=>[[x,y-h,-w],[x,y-h,w],[x,y+h,w],[x,y+h,-w]]),paint);for(const s of [-1,1]){rivets([-1.6,.64,s*.1],[-.65,.64,s*.165],[0,0,s],.13,.01,paint);rivets([.65,.64,s*.165],[1.6,.64,s*.1],[0,0,s],.13,.01,paint)
    loft([[.12,.09,.12],[1.75,.055,.07]].map(([z,h,w])=>[[-w,.58-h,s*z],[w,.58-h,s*z],[w,.58+h,s*z],[-w,.58+h,s*z]]),paint);bar([-.17,.68,s*.4],[.17,.68,s*.4],.028,iron,.028,14);jack(k,p,0,s*1.72,.56,.24);jack(k,p,s*1.98,0,.6,.22)
    bar([s*1.6,.46,-.78],[s*1.6,.46,.78],.042,iron,.042,14);box([s*1.6,.54,0],[.16,.14,.62],paint);for(const o of [-1,1]){p.tyre([s*1.6,.46,o*.78],.42,.19,paint,{tread:'lug'});for(let i=0;i<4;i++)p.block([s*1.6,.5+i*.02,o*.5],[.62-i*.13,.016,.07],iron);sheetGuard(k,p,s*1.6,o,paint)}}
  bar([1.95,.6,-.1],[3.05,.42,0],.03,paint);bar([1.95,.6,.1],[3.05,.42,0],.03,paint);ring([3.13,.41,0],.06,.018,iron,[Math.PI/2,0,0],22)
  crisp([[.6,0],[.6,.4],[.76,.4],[.76,.44],[.8,.44],[.8,.36],[.96,.34],[.96,0]],paint,{turn:up,n:44});for(let i=0;i<16;i++){const a=i/16*Math.PI*2;hex([Math.cos(a)*.41,.8,Math.sin(a)*.41],[0,1,0],.012,iron)}
  // Platform of ribbed plate with a rail behind
  box([-.42,.97,0],[1.25,.03,1.5],paint);for(let i=0;i<9;i++)p.block([-.95+i*.13,.989,0],[.018,.008,1.42],paint);tube([[-.35,1,-.72],[-.35,1.42,-.72],[-1.0,1.42,-.6],[-1.08,1.42,0],[-1.0,1.42,.6],[-.35,1.42,.72],[-.35,1,.72]],Array(7).fill(.016),iron,{n:7,steps:4});for(const z of [-.55,0,.55])bar([-1.04,.98,z],[-1.05,1.42,z],.013,iron,.013,8)
  for(const s of [-1,1]){
    p.plate([[.36,.96],[.32,1.12],[.18,H+.06],[.1,H+.13],[-.12,H+.13],[-.2,H+.05],[-.45,1.1],[-.45,.96]],s*.23,.04,paint,[[[.2,1.06],[.09,H-.12],[-.12,H-.12],[-.3,1.06]]]);at([0,H,s*.25],[0,-s*Math.PI/2,0],()=>{crisp([[0,.09],[.05,.09],[.05,0]],paint,{n:24});crown(.05,.065,6,.01,iron)})
    k.pad([.1,1.2,s*.36],[.22,.24,.2],paint,[],.03);hand([.3,1.24,s*.52],.13,'x',{spokes:4});hand([.36,1.24,s*.52],.13,'x',{spokes:4});bar([.1,1.24,s*.4],[.36,1.24,s*.52],.017,iron);p.seat([-.22,1.16,s*.62],[.0,1,s*.4]);bar([.2,1.0,s*.5],[.24,.9,s*.72],.015,iron);bar([.24,.9,s*.5],[.24,.9,s*.78],.015,iron)
  }
  at([0,H,0],[0,0,.7],()=>{
    k.slides(.2,()=>{
      p.barrel([[-.2,.05],[-.2,.058],[.25,.06],[.25,.042],[1.1,.04],[1.1,.036],[1.86,.031],[1.86,.036],[1.93,.036],[1.95,.032],[2.03,.05],[2.15,.078]],cal,paint,30,'burst',12)
      // The spring around the barrel
      for(let i=0;i<24;i++)ring([.29+i*.021,0,0],.052,.0058,steel,[0,Math.PI/2,0],16);crisp([[.79,.04],[.79,.062],[.85,.062],[.85,.04]],paint,{n:28})
    })
    loft([[-.95,.1,.1],[-.85,.14,.115],[-.25,.14,.115],[.15,.1,.09],[.28,.075,.075]].map(([x,h,w])=>[[x,-h,-w],[x,-h,w],[x,h*.6,w],[x,h,w*.6],[x,h,-w*.6],[x,h*.6,-w]]),paint);for(const s of [-1,1])rivets([-.8,.02,s*.115],[-.3,.02,s*.115],[0,0,s],.12,.009,paint);bar([-.95,.02,.0],[-1.03,.02,0],.05,iron,.05,16);bar([-.6,.05,.115],[-.6,.05,.17],.02,iron);tube([[-.6,.05,.17],[-.7,.1,.18],[-.78,.05,.18]],[.012,.012,.014],iron,{n:7})
    // Four rounds in their clip stand in the guide on top
    for(const x of [-.62,-.36])for(const s of [-1,1])p.block([x,.31,s*.055],[.03,.38,.02],paint);p.block([-.49,.13,0],[.3,.03,.14],paint);for(let i=0;i<4;i++)at([-.72,.19+i*.058,0],[],()=>p.kit.cased(cal,.45,.66));crisp([[.0,0],[0,.045],[.8,.045],[.82,.03],[.88,.03],[.88,0]],paint,{centre:[0,-.1,0],n:20});bar([0,0,-.24],[0,0,.24],.045,steel,.045,18)
  })
  rings(k,H+.12,.46);bar([-.08,H+.17,-.46],[-.08,H+.17,.46],.012,iron,.012,8)
  k.stays(()=>{for(let j=0;j<2;j++)for(let i=0;i<4;i++)at([-1.45-j*.52,.03,1.32+i*.062],[],()=>p.kit.cased(cal,.45,.66));p.kit.crate([-1.3,0,1.75],[.62,.24,.3],paint)})
  return 1.3
}

export const heavyGuns={
  'de-flak36':({k,p})=>{
    const {at,box,bar,loft,ring,tube}=k,{crisp,sheet,hex,crown,hand,rivets,chain,circle}=p.kit,paint=grey,H=1.58,cal=.088
    // A cross of four arms that slope to the ground; the two at the sides fold up for the road
    for(const [turn,l] of [[0,2.7],[Math.PI,2.7],[Math.PI/2,2.45],[-Math.PI/2,2.45]])at([0,0,0],[0,turn,0],()=>{
      const y=x=>.44-.27*(x/l),S=[[.25,.13,.2],[.7,.12,.17],[l*.7,.085,.13],[l,.07,.13]];loft(S.map(([x,h,w])=>[[x,y(x)-h,-w],[x,y(x)-h,w],[x,y(x)+h*.7,w],[x,y(x)+h,w*.7],[x,y(x)+h,-w*.7],[x,y(x)+h*.7,-w]]),paint)
      for(const s of [-1,1]){rivets([.75,y(.75)+.05,s*.168],[l*.95,y(l)+.03,s*.13],[0,0,s],.16,.011,paint);p.block([l*.5,y(l*.5)-.02,s*.15],[.16,.1,.03],paint);tube([[l*.62,y(l*.62)+.03,s*.13],[l*.62,y(l*.62)+.05,s*.2],[l*.72,y(l*.72)+.05,s*.2],[l*.72,y(l*.72)+.03,s*.13]],[.011,.011,.011,.011],paint,{n:6})}
      if(l<2.6){bar([.62,y(.62)+.1,-.21],[.62,y(.62)+.1,.21],.045,iron,.045,18);for(const s of [-1,1])hand([.62,y(.62)-.0,s*.24],.09,'z',{s,spokes:5})}else{bar([.5,y(.5)-.13,0],[.5,y(.5)-.2,0],.05,iron);k.ring([l*.4,y(l*.4)+.12,0],.05,.013,iron,[],18)}
      // Foot with its screw, and a spike driven into the earth
      crisp([[0,0],[0,.23],[.03,.24],[.06,.2],[.07,.1],[.3,.1],[.31,.13],[.36,.13],[.37,.07],[.44,.065],[.45,0]],paint,{centre:[l+.05,0,0],turn:up,n:26});for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;bar([l+.05,.41,0],[l+.05+Math.cos(a)*.11,.41,Math.sin(a)*.11],.012,iron,.012,8)}
      for(const s of [-1,1]){bar([l-.12,-.02,s*.19],[l-.12,.32,s*.19],.018,iron,.018,8);p.block([l-.12,.14,s*.17],[.07,.06,.08],paint)}
    })
    // Pedestal, bolted together, with the turning ring
    crisp([[.3,0],[.3,.42],[.5,.42],[.5,.5],[.53,.5],[.53,.44],[.62,.37],[.92,.29],[.95,.4],[1.02,.4],[1.02,.44],[1.08,.44],[1.08,0]],paint,{turn:up,n:44});for(let i=0;i<18;i++){const a=i/18*Math.PI*2;hex([Math.cos(a)*.47,.53,Math.sin(a)*.47],[0,1,0],.014,iron);hex([Math.cos(a)*.42,1.08,Math.sin(a)*.42],[0,1,0],.01,iron)}
    for(let i=0;i<6;i++)at([0,0,0],[0,i*Math.PI/3+.5,0],()=>at([0,0,-.012],[],()=>sheet([[.27,.53],[.45,.53],[.31,.92],[.27,.92]],.024,paint)))
    const curve=[[.4,1.05],[.42,1.25],[.3,H-.1],[.16,H+.13],[-.16,H+.13],[-.34,H-.02],[-.48,H-.25],[-.5,1.05]]
    for(const s of [-1,1]){
      p.plate(curve,s*.27,.05,paint,[[[.26,1.14],[.24,1.28],[-.0,1.3],[-.3,1.24],[-.32,1.14]]]);for(let i=1;i<curve.length;i++)loft([curve[i-1],curve[i]].map(([x,y])=>[[x,y-.008,s*.295-.045],[x,y-.008,s*.295+.045],[x,y+.008,s*.295+.045],[x,y+.008,s*.295-.045]]),paint)
      at([0,H,s*.29],[0,-s*Math.PI/2,0],()=>{crisp([[0,.13],[.05,.13],[.05,.1],[.07,.09],[.07,0]],paint,{n:28});crown(.05,.115,8,.01,iron)})
    }
    // On the right the dials that showed the crew the figures of the director, on both sides the wheels for the hands
    for(const [s,x0] of [[1,.1],[1,-.2]]){k.pad([x0,H-.23,.42],[.26,.17,.12],paint,[],.03);for(const o of [-.06,.06])at([x0+o,H-.23,.48],[0,-Math.PI/2,0],()=>{crisp([[0,.055],[.018,.055],[.018,.047]],iron,{n:22});crisp([[.012,.047],[.013,0]],['#d8d2bd','paint'],{n:22});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;p.block([.0145,Math.cos(a)*.037,Math.sin(a)*.037],[.002,.009,.004],black,[a,0,0])}})}
    for(const [x,z,s] of [[.24,.62,1],[-.3,.62,1]]){hand([x,1.22,z],.14,'z',{s,spokes:5});bar([x,1.22,z],[x,1.22,.28],.02,iron);k.pad([x,1.22,.4],[.16,.18,.2],paint,[],.03)}k.pad([-.03,1.17,-.4],[.42,.42,.2],paint,[],.03);box([-.03,1.42,-.39],[.3,.1,.16],paint);hand([-.03,1.2,-.6],.15,'z',{s:-1,spokes:5});bar([-.03,1.2,-.6],[-.03,1.2,-.48],.02,iron);chain([.16,H-.05,-.33],[.16,1.0,-.45],iron,.013,.0)
    p.seat([-.12,.93,.72],[.0,.7,.3]);p.seat([-.55,.93,-.62],[-.2,.7,-.3]);bar([.0,.62,.3],[.12,.55,.72],.018,iron)
    at([0,H,0],[0,0,.45],()=>{
      const b=-1.05,m=3.72
      k.slides(.85,()=>{
        p.kit.breeches.wedge(b+.26,cal*1.12,paint)
        p.kit.barrel(b+.24,m-b-.24,cal,[[0,1.28],[.2,1.28],[.202,1.4],[.225,1.4],[.227,1.22],[.44,1.12],[.442,1.2],[.46,1.2],[.462,1.0],[.76,.86],[.762,.93],[.775,.93],[.777,.78],[.985,.72],[.987,.86],[1,.86]],{look:paint,n:38})
        // Rings of white for the tanks and aircraft it shot down
        for(const x of [2.55,2.62,2.69,2.83])crisp([[x-.016,.0785],[x-.016,.0795],[x+.016,.0793],[x+.016,.0785]],['#d9d6ca','paint'],{n:32})
      })
      // The cylinder that pushes the barrel forward lies above, the brake below
      const cyl=(x0,x1,r,y,bands)=>{crisp([[x0-.05,0],[x0-.05,r*.5],[x0,r*.9],[x0+.02,r],[x1-.08,r],[x1-.08,r*1.08],[x1,r*1.08],[x1+.02,r*.8],[x1+.02,0]],paint,{centre:[0,y,0],n:32});crown(x1+.02,r*.6,8,.01,iron,1,[y,0]);crisp([[x1+.02,r*.3],[x1+.06,r*.28],[x1+.06,0]],iron,{centre:[0,y,0],n:16});for(const x of bands)crisp([[x-.03,r],[x-.03,r*1.12],[x+.03,r*1.12],[x+.03,r]],paint,{centre:[0,y,0],n:32})}
      cyl(-.55,1.0,.092,.27,[-.3,.7]);cyl(-.45,1.55,.085,-.25,[-.2,.6,1.2]);for(const x of [-.3,.7]){box([x,.15,0],[.07,.16,.16],paint);crisp([[x-.035,.11],[x-.035,.135],[x+.035,.135],[x+.035,.11]],paint,{n:36})}
      loft([[-.72,.1,.13],[1.5,.075,.105]].map(([x,h,w])=>[[x,-.13,-w],[x,-.13,w],[x,-.13-h,w],[x,-.13-h,-w]]),paint);for(const s of [-1,1])rivets([-.65,-.17,s*.127],[1.45,-.17,s*.105],[0,0,s],.12,.01,paint)
      bar([0,0,-.33],[0,0,.33],.06,steel,.06,22)
      // Toothed arc, with a yellow scale beside it
      const teeth=Array.from({length:57},(_,i)=>{const a=-2.9+i/56*1.75,f=.56+(i%2?0:.014);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.02,.15],[],()=>sheet([...teeth,...circle(.49,14,0,0,-2.9,-1.15).toReversed()],.03,iron));at([0,-.02,.19],[],()=>sheet([...circle(.48,14,0,0,-2.8,-1.7),...circle(.44,14,0,0,-2.8,-1.7).toReversed()],.006,['#c9ad45','paint']));for(const a of [-2.85,-1.25])bar([Math.cos(a)*.52,Math.sin(a)*.52,.16],[Math.cos(a)*.2,-.14,.12],.018,paint)
      // Tray with the arm that rams the round home
      loft([-1.95,-1.12].map(x=>[[x,-.1,.18],[x,-.12,.24],[x,-.12,.36],[x,-.1,.42],[x,-.085,.42],[x,-.105,.36],[x,-.105,.24],[x,-.085,.18]]),paint);bar([-1.95,.06,-.2],[-.7,.06,-.2],.022,steel,.022,12);k.pad([-1.35,.06,-.2],[.3,.13,.12],paint,[],.02);bar([-1.75,.06,-.2],[-1.8,.22,-.08],.014,iron)
    })
    k.stays(()=>{p.kit.crate([-1.75,0,1.45],[1.05,.14,.5]);for(let i=0;i<3;i++)at([-2.2,.2,1.29+i*.16],[],()=>p.kit.cased(cal,.93,.62));for(let i=0;i<4;i++)p.kit.stand([-1.0-i*.15,0,1.95-(i%2)*.08],()=>p.kit.cased(cal,.93,.62))})
    return 1
  },
  'se-bofors':gun40(P('#5f6748'),.04),
  'ru-katyusha':({k,p})=>{
    const {at,box,bar,turned,loft,tube,ring}=k,{sheet,crisp,hand}=p.kit,green=soviet,rail=P('#4c5839')
    chassis(p,-2.95,2.55,.8,.42,iron)
    for(const s of [-1,1]){
      p.tyre([2.05,.47,s*.84],.47,.2,green);for(const x of [-1.05,-2.15]){inner(k,p,[x,.47,s*.7],.47,.2);p.tyre([x,.47,s*.95],.47,.2,green)}
      // Swept mudguards and the running board of chequered plate
      const W=[[2.86,.72],[2.83,.9],[2.68,1.04],[2.45,1.12],[2.2,1.13],[1.95,1.07],[1.7,.92],[1.5,.72],[1.36,.6],[1.2,.55]];loft(W.map(([x,y],i)=>{const o=i<2?.12:0;return [[x,y-.05,s*(.53+o)],[x,y,s*(.56+o)],[x,y+.03,s*.78],[x,y,s*(1.03-o)],[x,y-.07,s*(1.08-o)],[x,y-.075,s*(1.065-o)],[x,y-.02,s*(1.01-o)],[x,y+.012,s*.78],[x,y-.02,s*(.57+o)]]}),green)
      p.block([.72,.53,s*.93],[1.08,.03,.28],green);for(let i=0;i<9;i++)p.block([.26+i*.115,.548,s*.93],[.02,.006,.26],iron)
      // Mudguards over the pairs behind
      const B=Array.from({length:9},(_,i)=>i/8).map(f=>[-2.86+f*2.52,1.05-Math.max(0,Math.abs(f-.5)-.34)*1.7]);loft(B.map(([x,y])=>[[x,y,s*.56],[x,y,s*1.08],[x,y-.05,s*1.1],[x,y-.05,s*1.088],[x,y-.015,s*1.06],[x,y-.015,s*.56]]),green)
      lamp(k,p,2.62,1.2,s*.6,.14,iron);tube([[2.56,1.1,s*.6],[2.56,1.04,s*.55],[2.5,.98,s*.45]],[.02,.02,.02],iron,{n:8});ring([2.95,.68,s*.52],.045,.014,iron,[0,0,0],16)
      box([.05,.68,s*.72],[.6,.26,.36],green);for(const x of [-.1,.2])p.block([x,.68,s*.902],[.03,.27,.006],iron)
    }
    bar([2.56,1.09,-.6],[2.56,1.09,.6],.016,iron);for(const x of [2.05,-1.05,-2.15]){bar([x,.47,-.8],[x,.47,.8],.06,iron,.06,16);k.ball([x,.47,x>2?0:.0],x>2?.08:.17,iron,{n:18})}springs(p,2.05,.68,.42,1.1);springs(p,-1.6,.66,.42,1.3);bar([1.4,.5,0],[-2.15,.5,0],.035,iron,.035,12)
    // Bonnet, radiator with its bright frame
    loft([[1.2,1.5,.56],[1.9,1.46,.48],[2.56,1.4,.39]].map(([x,y,w])=>[[x,.84,-w],[x,y-.17,-w],[x,y-.06,-w*.86],[x,y,-w*.4],[x,y,w*.4],[x,y-.06,w*.86],[x,y-.17,w],[x,.84,w]]),green);bar([1.2,1.51,0],[2.56,1.41,0],.012,iron,.012,8);for(const s of [-1,1]){bar([1.22,1.31,s*.56],[2.55,1.22,s*.39],.008,iron,.008,6);for(let i=0;i<12;i++){const x=1.5+i*.075;p.block([x,1.12,s*(.545-(x-1.5)*.125)],[.022,.26,.02],iron,[0,s*.13,0])}tube([[1.9,1.3,s*.485],[1.9,1.27,s*.53],[2,1.265,s*.52],[2,1.29,s*.47]],[.008,.008,.008,.008],steel,{n:6})}
    at([2.6,0,0],[0,-Math.PI/2,0],()=>{const o=[[-.36,.76],[.36,.76],[.4,.9],[.4,1.3],[.34,1.41],[.12,1.46],[-.12,1.46],[-.34,1.41],[-.4,1.3],[-.4,.9]];at([0,0,-.03],[],()=>sheet(o,.09,green,[[[-.31,.82],[.31,.82],[.31,1.33],[-.31,1.33]]]));at([0,0,.0],[],()=>sheet([[-.32,.81],[.32,.81],[.32,1.34],[-.32,1.34]],.02,black))});for(let i=0;i<20;i++)p.block([2.606,1.075,-.295+i*.031],[.012,.51,.012],iron);for(let i=0;i<4;i++)p.block([2.613,.9+i*.12,0],[.006,.01,.61],iron);crisp([[1.45,0],[1.45,.05],[1.5,.05],[1.52,.03],[1.52,0]],iron,{centre:[2.56,0,0],turn:up,n:16})
    p.block([2.96,.66,0],[.05,.13,1.5],green);for(const s of [-1,1])p.block([2.75,.7,s*.42],[.45,.09,.05],iron);bar([2.9,.55,0],[3.02,.55,0],.03,iron)
    cab(k,p,green,{x0:.1,x1:1.24,y0:.62,y1:1.42,y2:2.06,w:.84,rake:.05,door:[.22,1.1]})
    // Shutters that fold down over the windscreen against the fire of the rockets
    for(const s of [-1,1])p.block([1.38,2.09,s*.42],[.42,.02,.74],green,[0,0,-.12]);for(const z of [-.7,-.14,.14,.7])bar([1.17,2.1,z-.05],[1.17,2.1,z+.05],.014,iron,.014,8)
    // Turning frame of tubes, the wheels that lay it, struts
    box([-1.55,1.12,0],[2.3,.06,1.2],green);for(const s of [-1,1]){tube([[-2.6,1.17,s*.5],[-.45,1.17,s*.5]],[.05,.05],green,{n:14});tube([[-2.45,1.17,s*.5],[-2.18,1.6,s*.48]],[.045,.045],green,{n:14});tube([[-.75,1.17,s*.5],[-.62,2.13,s*.46]],[.04,.04],green,{n:14});tube([[-1.7,1.17,s*.5],[-.66,2.0,s*.47]],[.034,.034],green,{n:12});for(const [x,y] of [[-2.45,1.19],[-.75,1.19],[-1.7,1.19]])k.ball([x,y,s*.5],.065,green,{n:14});tube([[-2.7,.98,s*.46],[-2.7,.35,s*.55]],[.035,.035],iron,{n:12});crisp([[.05,0],[.05,.1],[.07,.11],[.09,.05],[.35,.05],[.35,0]],iron,{centre:[-2.7,0,s*.55],turn:up,n:20})}
    bar([-.62,2.13,-.46],[-.62,2.13,.46],.035,green,.035,14);tube([[-1.3,1.2,0],[-.8,2.05,0]],[.06,.035],steel,{n:14});hand([-2.35,1.42,-.86],.16,'z',{s:-1,spokes:5});hand([-2.0,1.32,-.86],.13,'z',{s:-1,spokes:4});bar([-2.35,1.42,-.86],[-2.35,1.42,-.5],.018,iron);bar([-2.0,1.32,-.86],[-2.0,1.32,-.5],.018,iron);p.kit.panorama([-2.2,1.7,-.95]);bar([-2.2,1.65,-.95],[-2.2,1.55,-.5],.02,iron)
    at([-2.2,1.62,0],[0,0,.36],()=>{
      for(const x of [.1,1.7,3.4])bar([x,0,-1.06],[x,0,1.06],.045,green,.045,16)
      const holes=Array.from({length:17},(_,i)=>[.28+i*.278,.065,.045])
      for(let i=0;i<8;i++){
        // Each rail is a girder with round holes; a rocket hangs above and one below
        const z=-.98+i*.28;at([-.6,.065,z-.006],[],()=>sheet([[0,0],[5,0],[5,.13],[0,.13]],.012,rail,holes,6));for(const y of [.062,.198]){p.block([1.9,y,z],[5,.012,.075],rail);for(const s of [-1,1])p.block([1.9,y+(y>.1?.009:-.009),z+s*.032],[5,.018,.008],rail)}for(const x of [.1,1.7,3.4])p.block([x,.075,z],[.12,.06,.05],green)
        for(const y of [.29,-.03])at([.25,y,z],[],()=>k.flies(()=>{k.muzzle([1.46,0,0],.132,'rocket');turned([[-.02,.03],[-.05,.05],[.93,.052],[.98,.066],[1.22,.066],[1.33,.052],[1.42,.02],[1.46,0]],['#69705a','paint'],{n:14});crisp([[-.05,.05],[-.05,.036],[.02,.02]],iron,{n:12});for(const a of [.785,2.356])box([.06,0,0],[.2,.004,.3],['#69705a','paint'],[a,0,0]);p.block([.3,y>0?-.055:.055,0],[.03,.03,.02],iron)}))
      }
    })
    return .85
  },
  'de-paris':({k,p})=>{
    const {at,bar,loft,tube,ring}=k,{rivets,hex,crown,crisp,sheet,hand,circle}=p.kit,g=P('#6f7570'),H=3.1,cal=.21,plank=['#8c7a5a','wood'],top=[[5.6,1.5],[2.6,2.1],[1.1,H+.35],[-1.1,H+.35],[-3,2.1],[-6.4,1.7]]
    // Bed of concrete with the ring of steel on which the carriage turns
    crisp([[0,6.6],[.33,6.6],[.36,6.55],[.36,5.55],[.3,5.5],[.3,4.9],[.36,4.85],[.36,0]],earth,{turn:up,n:80});ring([0,.36,0],5.2,.08,steel,[Math.PI/2,0,0],80);for(let i=0;i<48;i++){const a=i/48*Math.PI*2;for(const r of [5.02,5.38])p.block([Math.cos(a)*r,.315,Math.sin(a)*r],[.12,.03,.09],iron,[0,-a,0])}
    for(const s of [-1,1]){
      wall(k,p,g,[[5.6,.75],...top,[-6.4,.75]],s*1.05,.1,{xs:[-5.8,-4.9,-4,-3.1,-2.1,2.1,3.1,4,4.9],low:.75,top:along(top),lip:.24,step:.19,r:.022})
      at([0,H,s*1.1],[0,-s*Math.PI/2,0],()=>{crisp([[0,.5],[.07,.5],[.07,.38],[.17,.34],[.17,0]],g,{n:36});crown(.07,.44,12,.028,iron)})
      for(const x of [-5,-4.3,4.3,5])at([x,.71,s*1.0],[0,-s*Math.PI/2,0],()=>{crisp([[-.14,0],[-.14,.3],[-.1,.3],[-.08,.27],[.22,.27],[.22,.22],[.17,.2],[.17,.1],[.26,.09],[.26,0]],steel,{n:30})});for(const x of [-4.65,4.65])p.block([x,.95,s*1.24],[1.5,.24,.07],g)
      for(let i=0;i<5;i++)p.block([-3.2,2.27,s*(1.32+i*.2)],[5.3,.05,.19],plank);p.railing(-5.8,-.6,2.3,s*2.27,6,.95,.02);for(let i=0;i<5;i++)loft([-.03,.03].map(d=>[[-5.6+i*1.2+d,2.23,s*1.1],[-5.6+i*1.2+d,2.23,s*2.27],[-5.6+i*1.2+d,2.15,s*2.27],[-5.6+i*1.2+d,1.6,s*1.1]]),g);ladder(k,-5.2,.36,2.27,s*2.3,s)
      hand([1.6,1.7,s*1.5],.26,'z',{s,spokes:6});bar([1.6,1.7,s*1.1],[1.6,1.7,s*1.5],.03,iron)
    }
    for(const x of [5.2,2.6,-3,-5.9])p.block([x,1.15,0],[.5,.72,2.05],g);p.block([3.9,1.62,0],[2.8,.05,2.05],g,[0,0,-.2]);p.block([-4.7,1.85,0],[3.2,.05,2.05],g,[0,0,.12]);crisp([[.36,.9],[.6,.9],[.6,.6],[.85,.55],[.85,0]],g,{turn:up,n:40})
    at([0,H,0],[0,0,.5],()=>{
      const b=-5.2,L=34
      k.slides(.9,()=>{
        // Old barrel of 38 cm with a long tube of 21 cm set into it
        p.barrel([[b,.6],[b+.1,.66],[b+1.1,.66],[b+1.1,.57],[b+6,.55],[b+6,.49],[b+11,.43],[b+11,.41],[b+16.5,.34],[b+16.5,.38],[b+16.9,.38],[b+16.9,.27],[b+27.8,.22],[b+27.8,.26],[b+28.2,.26],[b+28.2,.215],[b+L,.185]],cal,g,44,undefined,12);crown(b+16.901,.33,12,.025,iron)
        k.pad([b+.0,0,0],[1.2,1.4,1.4],g,[],.14);k.pad([b-.05,.0,.1],[.5,.72,1.9],steel,[],.06);crisp([[b-.605,0],[b-.59,.24],[b-.6,.28]],black,{n:28});for(const s of [-1,1])for(const y of [-.52,.52])hex([b-.6,y,s*.52],[-1,0,0],.055,iron,.05);bar([b-.05,0,1.0],[b-.05,0,1.3],.05,iron);tube([[b-.05,0,1.25],[b-.3,.3,1.28],[b-.4,.6,1.3]],[.04,.035,.04],iron,{n:8})
      })
      loft([[-2,.42,.62],[4.2,.42,.62],[4.7,.26,.5]].map(([x,h,w])=>[[x,-.58,-w],[x,-.58,w],[x,-.58-h,w],[x,-.66-h,w*.7],[x,-.66-h,-w*.7],[x,-.58-h,-w]]),g);for(const s of [-1,1]){rivets([-1.9,-.72,s*.62],[4,-.72,s*.62],[0,0,s],.2,.022,g);crisp([[-2.7,0],[-2.6,.16],[3.5,.16],[3.5,.19],[3.7,.19],[3.73,.13],[3.73,0]],g,{centre:[0,-1.12,s*.34],n:26});bar([3.7,-1.12,s*.34],[4.1,-1.12,s*.34],.06,steel,.06,14)}bar([0,0,-1.05],[0,0,1.05],.2,steel,.2,24)
      const c=Array.from({length:40},(_,i)=>{const a=-2.75+i/39*1.1,f=2.1+(i%2?0:.04);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.1,-.07],[],()=>sheet([...c,...circle(1.9,14,0,0,-2.75,-1.65).toReversed()],.14,iron))
      // Rods over two posts kept the long tube from bending
      const y=[1.75,1.55];for(const [i,x] of [11.2,17.6].entries()){for(const s of [-1,1]){loft([[.1,.3,.07],[y[i],.13,.05]].map(([h,z,w])=>[[x-w,h,s*z-w*.6],[x+w,h,s*z-w*.6],[x+w,h,s*z+w*.6],[x-w,h,s*z+w*.6]]),g);for(const h of [.6,1.0,1.35])if(s>0)p.block([x,h,0],[.05,.05,.5-h*.12],g)}k.pad([x,y[i],0],[.2,.17,.52],g,[],.03);crisp([[x-.14,.34],[x-.14,.44],[x+.14,.44],[x+.14,.34]],g,{n:32});for(const s of [-1,1])p.block([x,0,s*.47],[.2,.24,.1],g)}
      for(const s of [-1,1])for(const [a,c] of [[[3.4,.52,.2],[11.2,y[0],.16]],[[11.2,y[0],.16],[17.6,y[1],.16]],[[17.6,y[1],.16],[25.6,.24,.08]]]){const m=a.map((v,i)=>(v+c[i])/2),q=a.map((v,i)=>m[i]+(c[i]-v)*.025),r=a.map((v,i)=>m[i]-(c[i]-v)*.025);bar([a[0],a[1],s*a[2]],[c[0],c[1],s*c[2]],.032,iron,.032,8);bar([r[0],r[1],s*r[2]],[q[0],q[1],s*q[2]],.06,steel,.06,6)}for(const [x,r] of [[25.6,.22],[3.4,.55]])crisp([[x-.12,r-.02],[x-.12,r+.06],[x+.12,r+.06],[x+.12,r-.02]],g,{n:30})
    })
    k.stays(()=>{for(let i=0;i<3;i++)at([-4.8,2.42,-.55+i*.0+i*.42],[],()=>p.kit.shell(cal,.95));p.block([-4.4,2.3,-.13],[.9,.05,1.2],plank);tube([[-5.9,2.3,-1.9],[-5.9,4.6,-1.9],[-5.8,4.85,-1.8],[-4.6,5.1,-.9]],[.07,.06,.055,.04],g,{n:14,steps:3});bar([-4.62,5.08,-.92],[-4.62,3.7,-.92],.012,iron,.012,7);tube([[-4.62,3.7,-.92],[-4.55,3.6,-.92],[-4.62,3.5,-.92],[-4.7,3.57,-.92]],[.024,.024,.02,.012],iron,{n:8})})
    return .16
  },
  'de-bertha':({k,p})=>{
    const {at,box,bar,loft,tube,ring}=k,{sheet,rivets,hex,crown,crisp,hand}=p.kit,paint=P('#747a72'),cal=.42,H=2.15,R=.92,plank=['#8c7a5a','wood']
    at([0,H,0],[0,0,.88],()=>{
      k.slides(.8,()=>{
        // Short barrel in steps, with the horizontal wedge of Krupp behind
        p.barrel([[-1.05,.34],[-1.05,.42],[-.4,.42],[-.4,.405],[.3,.4],[.3,.37],[1.5,.35],[1.5,.335],[3.05,.315],[3.05,.345],[3.32,.345],[3.34,.33],[3.4,.33]],cal,paint,56,undefined,44)
        at([-1.45,0,0],[0,Math.PI/2,0],()=>at([0,0,-.42],[],()=>sheet([[-.6,-.3],[-.48,-.46],[.48,-.46],[.6,-.3],[.6,.3],[.48,.46],[-.48,.46],[-.6,.3]],.84,paint)));k.pad([-1.52,0,.06],[.4,.56,1.34],steel,[],.05);crisp([[-1.88,0],[-1.86,.235],[-1.87,.27]],black,{n:30});for(const s of [-1,1])for(const y of [-.36,.36])hex([-1.875,y,s*.42],[-1,0,0],.05,iron,.04)
        hand([-1.5,.05,.98],.2,'z',{spokes:4});bar([-1.5,.05,.7],[-1.5,.05,.98],.05,iron);for(const s of [-1,1])rivets([-1.8,.4,s*.52],[-1.1,.4,s*.52],[0,1,0],.17,.025,paint)
      })
      // Cradle below, two brake cylinders above
      loft([[-1.05,.2,.4],[1.6,.2,.4],[1.9,.12,.34]].map(([x,h,w])=>[[x,-.39,-w],[x,-.39,w],[x,-.39-h,w],[x,-.45-h,w*.7],[x,-.45-h,-w*.7],[x,-.39-h,-w]]),paint);for(const s of [-1,1]){rivets([-1,-.44,s*.4],[1.55,-.44,s*.4],[0,0,s],.15,.018,paint);box([.35,-.37,s*.4],[2.7,.06,.1],paint)}
      for(const s of [-1,1]){crisp([[-.95,0],[-.95,.08],[-.9,.13],[-.6,.13],[-.6,.145],[-.5,.145],[-.5,.13],[1.55,.13],[1.55,.145],[1.7,.145],[1.72,.1],[1.72,0]],paint,{centre:[0,.52,s*.2],n:32});crown(1.72,.075,6,.015,iron,1,[.52,s*.2]);bar([1.72,.52,s*.2],[2.1,.52,s*.2],.05,steel,.05,16)}for(const x of [-.5,1.6])k.pad([x,.46,0],[.14,.26,.6],paint,[],.03)
      bar([0,-.3,-.95],[0,-.3,.95],.17,iron,.17,32);const c=Array.from({length:40},(_,i)=>{const a=-2.7+i/39*1.3,f=1.3+(i%2?0:.035);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.1,-.05],[],()=>sheet([...c,...p.kit.circle(1.16,14,0,0,-2.7,-1.4).toReversed()],.1,iron));for(const a of [-2.7,-1.5])bar([Math.cos(a)*1.2,-.1+Math.sin(a)*1.2,0],[Math.cos(a)*.6,-.45,0],.05,paint)
    })
    for(const s of [-1,1]){
      p.plate([[.75,.75],[.62,1.2],[.32,H+.02],[.2,H+.16],[-.35,H+.16],[-.5,H],[-1.2,1.35],[-4.7,.5],[-5.6,.42],[-5.6,.05],[-4.6,.05],[-1.4,.62],[0,.62]],s*.72,.07,paint);const line=(a,b,z=.755)=>rivets([...a,s*z],[...b,s*z],[0,0,s],.15,.022,paint)
      line([.55,1.2],[.28,H]);line([-.4,H],[-1.2,1.24]);line([-1.3,1.22],[-4.7,.42]);line([-1.4,.7],[-4.6,.13]);line([-4.8,.4],[-5.5,.35])
      for(const [a,b] of [[[-1.2,1.35],[-4.7,.5]],[[-1.4,.62],[-4.6,.05]]])loft([a,b].map(([x,y])=>[[x,y-.02,s*.64],[x,y-.02,s*.82],[x,y+.015,s*.82],[x,y+.015,s*.64]]),paint);for(const x of [-2.2,-3.2,-4.2])p.block([x,.78-(-x-2.2)*.215,s*.765],[.09,.62-(-x-2.2)*.06,.03],paint)
      at([-.07,H-.05,s*.755],[0,-s*Math.PI/2,0],()=>{crisp([[0,.27],[.06,.27],[.06,.2],[.12,.18],[.12,0]],paint,{n:36});crown(.06,.235,10,.022,iron)})
      // Wheels with broad plates that kept the gun from sinking in
      for(const o of [1.22,1.44])p.kit.wheel([0,R+.13,s*o],s,{kind:'wood',r:R,n:10,w:.12,look:paint,tyre:iron,free:true});for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2-Math.PI/2;at([Math.cos(a)*(R+.06),R+.13+Math.sin(a)*(R+.06),s*1.33],[0,0,a],()=>{box([0,0,0],[.07,.44,.58],iron);for(const q of [-.14,0,.14])p.block([.045,q,0],[.025,.03,.56],iron);for(const q of [-1,1])p.block([-.06,0,q*.2],[.1,.16,.07],paint);for(const y of [-1,1]){p.block([-.055,y*.2,0],[.06,.05,.16],iron);bar([-.06,y*.2,-.09],[-.06,y*.2,.09],.018,steel,.018,8)}})}
      k.pad([-1.0,1.55,s*.92],[.5,.5,.3],paint,[],.04);hand([-1.0,1.6,s*1.2],.28,'z',{s,spokes:6});bar([-1.0,1.6,s*.9],[-1.0,1.6,s*1.2],.03,iron);p.seat([-1.85,1.5,s*.98],[-1.6,1.05,s*.75])
    }
    bar([0,R+.13,-1.66],[0,R+.13,1.66],.11,iron,.11,24);for(const x of [-1.2,-2.4,-3.6,-4.8])box([x,.93-(-x-1.2)*.19,0],[.26,.3,1.4],paint);loft([[-3.7,.7],[-5.5,.42]].map(([x,y])=>[[x,y-.0,-.7],[x,y,.7],[x,y+.02,.7],[x,y+.02,-.7]]),paint)
    k.pad([-5.5,.28,0],[.5,.5,2.2],paint,[],.03);for(const s of [-1,1])rivets([-5.24,.45,s*1.0],[-5.24,.45,s*.1],[1,0,0],.2,.02,paint);box([-5.79,.04,0],[.08,.62,2.6],iron);for(const z of [-1.1,-.4,.4,1.1])p.block([-5.9,.1,z],[.22,.4,.05],iron);ring([-5.5,.6,0],.13,.035,iron,[],24)
    // Platform of planks for the crew, with a ladder
    for(let i=0;i<9;i++)p.block([-2.5-.88+i*.22,1.14,0],[.21,.04,2.1],plank);for(const s of [-1,1]){box([-2.5,1.09,s*.95],[1.98,.07,.07],paint);for(const x of [-3.35,-2.5,-1.65]){bar([x,.5,s*.76],[x,1.08,s*.95],.03,iron);bar([x,1.1,s*1.03],[x,1.95,s*1.03],.02,iron,.02,8)}for(const y of [1.55,1.95])bar([-3.35,y,s*1.03],[-1.65,y,s*1.03],.017,iron,.017,8)}
    for(const o of [-.2,.2])bar([-3.45+o,1.12,1.06],[-3.45+o,.0,1.5],.024,oak,.024,8);for(let i=0;i<4;i++)bar([-3.65,.22+i*.25,1.41-i*.1],[-3.25,.22+i*.25,1.41-i*.1],.02,oak,.02,8)
    // The curved shield in three parts with its flaps
    const curve=[-1.85,-1.5,-1.0,-.54].map(z=>[z,.95-Math.abs(z)*.22]);for(const s of [-1,1]){for(let i=0;i<3;i++){const [z,x]=curve[i],[Z,X]=curve[i+1];loft([0,.03].map(d=>[[x+d,.95,s*z],[X+d,.95,s*Z],[X+d-.3,3.05,s*Z],[x+d-.3,i?2.98:2.8,s*z]]),paint);rivets([x+.035-.02,1.05,s*z],[x-.265,2.75,s*z],[1,0,0],.2,.02,paint)}const [z,x]=curve[1];loft([0,.02].map(d=>[[x-.17+d+.04,2.1,s*(z+.12)],[x-.12+.1*.22+d+.06,2.1,s*(z+.38)],[x-.17+d+.02,2.3,s*(z+.38)],[x-.2+d+.02,2.3,s*(z+.12)]]),paint);bar([.5,1.5,s*1.2],[.05,1.5,s*.8],.03,paint)}
    // Crane with its winch, and a shell on its barrow
    tube([[-2.2,1.1,-.86],[-2.2,3.0,-.86],[-2.1,3.2,-.8],[-1.3,3.5,-.35]],[.07,.06,.055,.04],paint,{n:14,steps:3});bar([-2.2,2.4,-.86],[-1.55,3.38,-.5],.025,iron);bar([-1.32,3.48,-.36],[-1.32,2.5,-.36],.012,iron,.012,7);tube([[-1.32,2.5,-.36],[-1.24,2.4,-.36],[-1.32,2.3,-.36],[-1.4,2.37,-.36]],[.024,.024,.02,.012],iron,{n:8});crisp([[-.12,0],[-.12,.11],[.12,.11],[.12,0]],iron,{centre:[-2.2,1.7,-1.0],turn:[0,Math.PI/2,0],n:20});hand([-2.2,1.7,-1.22],.18,'z',{s:-1,spokes:4});bar([-2.2,1.7,-1.22],[-2.2,1.7,-.86],.03,iron)
    k.stays(()=>{at([-4.0,.46,1.72],[],()=>p.kit.shell(cal,1.35,['#8a6a36','paint']));for(const s of [-1,1])box([-3.35,.21,1.72+s*.16],[1.35,.07,.08],oak);for(const x of [-3.85,-2.95]){box([x,.23,1.72],[.09,.1,.44],oak);bar([x,.15,1.48],[x,.15,1.96],.022,iron);for(const z of [1.5,1.94])at([x,.15,z],[0,Math.PI/2,0],()=>{crisp([[-.025,0],[-.025,.15],[.025,.15],[.025,0]],iron,{n:24})})}tube([[-2.7,.24,1.72],[-2.1,.55,1.72]],[.025,.02],iron,{n:8});bar([-2.1,.55,1.56],[-2.1,.55,1.88],.02,oak);for(let i=0;i<2;i++)p.kit.crate([-4.75,0,1.5+i*.0],[.6,.45,.5])})
    return .62
  },
  'at-305':({k,p})=>{
    const {at,box,bar,loft,tube,ring}=k,{sheet,rivets,hex,crown,crisp,hand}=p.kit,paint=P('#7d8268'),cal=.305,H=1.75
    // Bed of steel, let into the ground, with the ring on which the mount turns
    k.pad([-.3,.16,0],[4.4,.32,2.7],paint,[],.03);for(const s of [-1,1]){rivets([1.8,.32,s*1.24],[-2.4,.32,s*1.24],[0,1,0],.2,.024,paint);rivets([1.8,.16,s*1.35],[-2.4,.16,s*1.35],[0,0,s],.2,.02,paint);for(const x of [1.55,-.35,-2.15]){k.pad([x,.38,s*1.02],[.34,.12,.22],iron,[],.02);for(const o of [-.1,.1])hex([x+o,.44,s*1.02],[0,1,0],.035,iron,.03)}for(const x of [.9,-1.5])tube([[x-.14,.2,s*1.35],[x-.1,.2,s*1.45],[x+.1,.2,s*1.45],[x+.14,.2,s*1.35]],[.025,.025,.025,.025],iron,{n:8,across:[0,1,0]})}rivets([1.86,.32,-1.15],[1.86,.32,1.15],[0,1,0],.2,.024,paint);rivets([1.9,.16,-1.2],[1.9,.16,1.2],[1,0,0],.2,.02,paint);for(const x of [.95,-1.55])p.block([x,.325,0],[.02,.01,2.66],iron)
    crisp([[.3,1.24],[.36,1.24],[.36,1.14],[.42,1.13],[.42,1.18],[.5,1.18],[.5,0]],paint,{centre:[-.1,0,0],turn:up,n:64});for(let i=0;i<28;i++){const a=i/28*Math.PI*2;hex([-.1+Math.cos(a)*1.19,.36,Math.sin(a)*1.19],[0,1,0],.022,iron)}
    for(const s of [-1,1]){
      p.plate([[1.05,.5],[.82,1.05],[.42,H+.1],[.3,H+.24],[-.3,H+.24],[-.45,H+.12],[-1.05,1.15],[-1.75,.95],[-1.8,.5]],s*.62,.07,paint,[[[.72,.68],[.52,1.12],[.2,1.3],[.2,.68]],[[.02,.68],[.02,1.34],[-.3,1.34],[-.62,1.12],[-.62,.68]],[[-.82,.68],[-.82,.98],[-1.1,.96],[-1.55,.82],[-1.55,.68]]]);const line=(a,b)=>rivets([...a,s*.655],[...b,s*.655],[0,0,s],.13,.02,paint);line([.92,.62],[.4,H]);line([-.46,H],[-1.05,1.06]);line([-1.1,1.05],[-1.68,.88]);line([.85,.56],[-1.7,.56])
      loft([[1.05,.5],[.82,1.05],[.42,H+.1],[.3,H+.24],[-.3,H+.24],[-.45,H+.12],[-1.05,1.15],[-1.75,.95]].map(([x,y])=>[[x,y-.02,s*.56],[x,y-.02,s*.7],[x,y+.015,s*.7],[x,y+.015,s*.56]]),paint)
      at([-.05,H,s*.655],[0,-s*Math.PI/2,0],()=>{crisp([[0,.24],[.05,.24],[.05,.19],[.12,.17],[.12,0]],paint,{n:36});crown(.05,.215,10,.018,iron)})
      k.pad([-.7,1.4,s*.76],[.34,.36,.2],paint,[],.03);hand([-.7,1.45,s*.98],.25,'z',{s,spokes:6});bar([-.7,1.45,s*.8],[-.7,1.45,s*.98],.028,iron);hand([-1.2,.95,s*.92],.19,'z',{s,spokes:5});bar([-1.2,.95,s*.65],[-1.2,.95,s*.92],.025,iron);p.block([.2,.525,s*.9],[1.5,.03,.45],paint);for(let i=0;i<6;i++)p.block([-.4+i*.24,.545,s*.9],[.025,.01,.42],paint)
    }
    p.block([.8,.72,0],[.12,.4,1.2],paint);p.block([-1.7,.74,0],[.1,.4,1.2],paint)
    at([-.05,H,0],[0,0,1],()=>{
      k.slides(.6,()=>{
        p.barrel([[-1.05,.3],[-1.05,.345],[.4,.34],[.4,.305],[.95,.29],[.95,.275],[1.6,.25],[1.6,.275],[1.82,.275],[1.85,.26]],cal,paint,52,undefined,40)
        at([-1.28,0,0],[0,Math.PI/2,0],()=>at([0,0,-.25],[],()=>sheet([[-.46,-.24],[-.36,-.37],[.36,-.37],[.46,-.24],[.46,.24],[.36,.37],[-.36,.37],[-.46,.24]],.5,paint)));k.pad([-1.32,0,.05],[.26,.42,1.02],steel,[],.04);crisp([[-1.54,0],[-1.53,.17],[-1.535,.2]],black,{n:28});for(const s of [-1,1])for(const y of [-.29,.29])hex([-1.53,y,s*.3],[-1,0,0],.035,iron,.03);bar([-1.32,.05,.55],[-1.32,.05,.68],.035,iron);tube([[-1.32,.05,.66],[-1.5,.2,.7],[-1.62,.36,.72]],[.03,.026,.03],iron,{n:8})
      })
      loft([[-1.0,.14,.35],[.95,.14,.33],[1.1,.08,.3]].map(([x,h,w])=>[[x,-.31,-w],[x,-.31,w],[x,-.31-h,w],[x,-.35-h,w*.7],[x,-.35-h,-w*.7],[x,-.31-h,-w]]),paint);for(const s of [-1,1]){rivets([-.95,-.38,s*.35],[.9,-.38,s*.335],[0,0,s],.13,.016,paint);box([0,-.3,s*.34],[1.9,.05,.08],paint)}
      const cyl=(y,z,r,x0,x1)=>{crisp([[x0-.05,0],[x0,r],[x0+.25,r],[x0+.25,r*1.12],[x0+.33,r*1.12],[x0+.33,r],[x1-.12,r],[x1-.12,r*1.12],[x1,r*1.12],[x1+.02,r*.8],[x1+.02,0]],paint,{centre:[0,y,z],n:30});crown(x1+.02,r*.6,6,.013,iron,1,[y,z]);bar([x1,y,z],[x1+.22,y,z],r*.35,steel,r*.35,14)}
      for(const s of [-1,1])cyl(.46,s*.17,.112,-.95,1.05);cyl(-.56,0,.12,-.85,.95);for(const x of [-.6,.98])k.pad([x,.38,0],[.11,.2,.5],paint,[],.02)
      bar([0,0,-.64],[0,0,.64],.13,steel,.13,24);const c=Array.from({length:36},(_,i)=>{const a=-2.75+i/35*1.3,f=.98+(i%2?0:.03);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.05,.38],[],()=>sheet([...c,...p.kit.circle(.86,14,0,0,-2.75,-1.45).toReversed()],.06,iron))
    })
    // The crane that lifted the shells, and one on its barrow
    tube([[-2.15,.32,-.85],[-2.15,2.05,-.85],[-2.08,2.22,-.8],[-1.35,2.6,-.33]],[.06,.052,.048,.035],paint,{n:14,steps:3});bar([-2.15,1.6,-.85],[-1.6,2.5,-.47],.022,iron);bar([-1.37,2.58,-.34],[-1.37,1.9,-.34],.009,iron,.009,6);tube([[-1.37,1.9,-.34],[-1.31,1.82,-.34],[-1.37,1.75,-.34],[-1.43,1.8,-.34]],[.018,.018,.015,.009],iron,{n:7});crisp([[.32,.13],[.38,.13],[.4,.08],[.55,.07],[.55,0]],paint,{centre:[-2.15,0,-.85],turn:up,n:24});hand([-2.15,1.1,-1.08],.15,'z',{s:-1,spokes:4});bar([-2.15,1.1,-1.08],[-2.15,1.1,-.85],.025,iron)
    k.stays(()=>{at([-2.25,.68,.78],[],()=>p.kit.shell(cal,1.2,['#2f3233','iron']));for(const s of [-1,1])box([-1.7,.5,.78+s*.11],[1.0,.05,.06],oak);for(const x of [-2.05,-1.35]){box([x,.51,.78],[.07,.07,.32],oak);bar([x,.44,.6],[x,.44,.96],.018,iron);for(const z of [.62,.94])at([x,.44,z],[0,Math.PI/2,0],()=>crisp([[-.018,0],[-.018,.11],[.018,.11],[.018,0]],iron,{n:22}))}});return .92
  },
  'gb-stokes':({k,p})=>{
    k.box([-.03,.03,0],[.42,.05,.5],iron,[0,0,.12]);mortar(k,p,{cal:.0813,L:1.295,paint:khaki,legs:.42})
    for(let i=0;i<4;i++){const c=[-.05+i*.13,.05,.62];k.turned([[-.05,0],[-.05,.03],[.05,.03],[.05,.039],[.24,.039],[.24,.03],[.3,.03],[.3,0]],['#4b4f3d','paint'],{centre:c,turn:up,n:16})};return 2.3
  },
  'ru-120mortar':({k,p})=>{
    k.turned([[0,.5],[.03,.5],[.07,.2],[.1,.12],[.1,0]],iron,{turn:up,n:36});for(let i=0;i<6;i++)k.box([0,.05,0],[.92,.05,.03],iron,[0,i*Math.PI/6,0])
    mortar(k,p,{cal:.12,L:1.86,paint:soviet,legs:.55});for(let i=0;i<3;i++)bomb(k,p,[.05+i*.26,.85],.12,.62,P('#4d5a3c'));return 1.9
  },
  'de-minenwerfer':({k,p})=>{
    const {at,box,bar,tube,loft}=k,{crisp,hex,hand,crown,rivets,sheet}=p.kit,g=P('#6f7a70')
    // A round base, on it a cradle that turns; two wheels were put on to move it
    crisp([[0,0],[0,.55],[.045,.55],[.05,.535],[.05,.45],[.09,.42],[.09,0]],g,{turn:up,n:60});for(let i=0;i<8;i++)at([0,0,0],[0,i*Math.PI/4,0],()=>at([0,0,-.008],[],()=>sheet([[.4,.05],[.53,.05],[.4,.088]],.016,g)));for(let i=0;i<20;i++){const a=i/20*Math.PI*2+.1;hex([Math.cos(a)*.5,.05,Math.sin(a)*.5],[0,1,0],.01,iron)}for(const s of [-1,1])tube([[-.1,.05,s*.52],[-.08,.1,s*.55],[.08,.1,s*.55],[.1,.05,s*.52]],[.012,.012,.012,.012],iron,{n:7})
    crisp([[.09,0],[.09,.31],[.115,.31],[.115,.29],[.14,.28],[.14,0]],iron,{turn:up,n:44});for(let i=0;i<24;i++){const a=i/24*Math.PI*2;p.block([Math.cos(a)*.3,.117,Math.sin(a)*.3],[.022,.004,.004],P('#d8d2bd'),[0,-a,0])}
    for(const s of [-1,1]){
      p.plate([[.24,.12],[.2,.26],[.09,.48],[.04,.52],[-.05,.52],[-.12,.47],[-.24,.26],[-.3,.12]],s*.13,.022,g,[[[.12,.18],[.02,.38],[-.05,.38],[-.17,.18]]]);at([0,.46,s*.141],[0,-s*Math.PI/2,0],()=>{crisp([[0,.05],[.02,.05],[.02,0]],g,{n:20});crown(.02,.035,6,.006,iron)});p.block([-.03,.145,s*.16],[.46,.012,.05],g);for(let i=0;i<4;i++)hex([-.2+i*.11,.15,s*.165],[0,1,0],.008,iron)
      p.kit.wheel([0,.33,s*.62],s,{kind:'wood',r:.33,n:10,w:.05,look:g,tyre:iron,free:true})
    }
    bar([0,.33,-.72],[0,.33,-.42],.02,iron,.02,14);bar([0,.33,.42],[0,.33,.72],.02,iron,.02,14);for(const s of [-1,1])tube([[0,.33,s*.5],[0,.24,s*.4],[0,.12,s*.36]],[.02,.02,.02],iron,{n:8})
    at([0,.46,0],[0,0,.8],()=>{
      k.slides(.1,()=>p.barrel([[-.19,0],[-.19,.05],[-.17,.064],[-.03,.066],[-.03,.056],[.05,.054],[.05,.051],[.22,.048],[.22,.056],[.25,.056]],.0758,g,36,undefined,18));loft([[-.17,.05],[.2,.045]].map(([x,w])=>[[x,-.055,-.085],[x,-.055,.085],[x,-.055-w,.085],[x,-.075-w,.06],[x,-.075-w,-.06],[x,-.055-w,-.085]]),g)
      for(const s of [-1,1]){crisp([[-.16,0],[-.15,.024],[.18,.024],[.18,.028],[.21,.028],[.215,0]],g,{centre:[0,.075,s*.045],n:20});bar([.21,.075,s*.045],[.25,.075,s*.045],.009,steel,.009,10);rivets([-.14,-.08,s*.085],[.17,-.08,s*.085],[0,0,s],.07,.005,g)}for(const x of [-.1,.13])box([x,.05,0],[.03,.05,.13],g);bar([0,0,-.16],[0,0,.16],.024,steel,.024,18)
    })
    k.pad([-.1,.33,-.19],[.1,.12,.08],g,[],.012);hand([-.12,.36,-.27],.075,'z',{s:-1});bar([-.12,.36,-.27],[-.12,.36,-.2],.009,iron);hand([-.27,.2,-.2],.06,'x',{s:-1});bar([-.27,.2,-.2],[-.18,.2,-.14],.008,iron);bar([.02,.5,.16],[.02,.64,.18],.011,iron);at([.02,.68,.18],[],()=>p.kit.panorama([0,0,0],.7))
    for(const s of [-1,1])tube([[-.4,.08,s*.2],[-.7,.1,s*.16],[-1.05,.05,s*.1]],[.018,.018,.018],oak,{n:10});bar([-1.05,.05,-.2],[-1.05,.05,.2],.018,oak,.018,12);for(const s of [-1,1])crisp([[0,.021],[.06,.021]],iron,{centre:[-.44,.085,s*.2],n:12})
    for(let i=0;i<4;i++)shell(k,p,[-.1+i*.12,1.02],.075,.29,['#2f3233','iron']);k.stays(()=>p.kit.crate([-.55,0,1.0],[.42,.2,.26]));return 2.6
  },
  'gb-2pdr':({k,p})=>{
    const {at,box,bar,loft,tube}=k,{crisp,hex,rivets,hand,crown,scope}=p.kit,H=.82
    // Three legs on the ground, the wheels are taken off for firing
    for(const a of [0,2.1,-2.1])at([0,0,0],[0,a,0],()=>{loft([[.12,.34,.075],[.9,.2,.06],[1.45,.1,.045]].map(([x,y,w])=>[[x,y-w,-w],[x,y-w,w],[x,y+w,w],[x,y+w,-w]]),khaki);for(const s of [-1,1])rivets([.25,.32,s*.074],[1.35,.12,s*.047],[0,0,s],.13,.009,khaki);bar([.3,.31,-.09],[.3,.31,.09],.03,iron,.03,14);crisp([[0,0],[0,.16],[.02,.17],[.04,.16],[.05,.06],[.12,.05],[.12,0]],iron,{centre:[1.5,0,0],turn:up,n:26});p.block([1.55,.0,0],[.03,.14,.16],iron);tube([[.75,.27,-.05],[.75,.32,-.03],[.75,.32,.03],[.75,.27,.05]],[.009,.009,.009,.009],iron,{n:6,across:[1,0,0]})})
    crisp([[.26,0],[.26,.31],[.34,.31],[.34,.29],[.44,.29],[.44,.32],[.5,.32],[.5,.24],[.6,.22],[.6,0]],khaki,{turn:up,n:44});for(let i=0;i<16;i++){const a=i/16*Math.PI*2;hex([Math.cos(a)*.27,.5,Math.sin(a)*.27],[0,1,0],.012,iron)}
    for(const s of [-1,1]){p.plate([[.25,.55],[.12,H+.02],[.07,H+.08],[-.07,H+.08],[-.12,H+.02],[-.35,.55]],s*.13,.028,khaki,[[[.13,.6],[.03,H-.09],[-.07,H-.09],[-.2,.6]]]);at([0,H,s*.144],[0,-s*Math.PI/2,0],()=>{crisp([[0,.06],[.03,.06],[.03,0]],khaki,{n:22});crown(.03,.042,6,.007,iron)})}
    at([0,H,0],[0,0,.02],()=>piece(k,p,khaki,.04,2.08,{thick:1.3,high:false}))
    // Gears on the left with two wheels, telescope through the shield, seats for the crew
    k.pad([-.08,.72,-.24],[.24,.2,.14],khaki,[],.02);hand([-.16,.72,-.37],.12,'z',{s:-1,spokes:4});bar([-.16,.72,-.37],[-.16,.72,-.3],.014,iron);hand([-.33,.66,-.26],.1,'x',{s:-1,spokes:4});bar([-.33,.66,-.26],[-.18,.7,-.24],.012,iron);at([0,0,0],[],()=>scope([-.35,1.0,-.2],.52));bar([-.1,.97,-.2],[-.05,.86,-.14],.014,iron)
    p.seat([-.62,.6,-.34],[-.15,.5,-.12]);p.seat([-.55,.6,.42],[-.15,.5,.14])
    // A high shield on three sides with a flap over the sight, a box of rounds behind it
    for(const s of [-1,1]){
      armour(k,p,khaki,[[.42,.45,s*.09],[.42,.45,s*.62],[.22,1.45,s*.62],[.22,1.45,s*.09]]);
      at([0,0,s*.62],[],()=>{});loft([0,.012].map(d=>[[.42,.45,s*(.62-d)],[-.25,.5,s*(.78-d)],[-.3,1.25,s*(.78-d)],[.22,1.45,s*(.62-d)]]),khaki);rivets([.36,.5,s*.635],[-.2,.55,s*.769],[0,0,s],.12,.011,khaki);rivets([.17,1.38,s*.635],[-.25,1.22,s*.769],[0,0,s],.12,.011,khaki);rivets([.36,.58,s*.634],[.2,1.36,s*.634],[0,0,s],.12,.011,khaki)
      bar([.3,1.05,s*.6],[-.05,.72,s*.15],.014,iron);bar([.4,.55,s*.55],[.0,.55,s*.18],.014,iron)
    }
    armour(k,p,khaki,[[.42,.45,-.09],[.42,.45,.09],[.37,.7,.09],[.37,.7,-.09]],.014,false);armour(k,p,khaki,[[.32,.95,-.09],[.32,.95,.09],[.22,1.45,.09],[.22,1.45,-.09]],.014,false);at([.315,1.02,-.33],[0,0,Math.atan2(.2,1)],()=>{p.block([.012,0,0],[.012,.13,.16],khaki);for(const z of [-.05,.05])bar([.018,.066,z-.02],[.018,.066,z+.02],.008,iron,.008,8);p.block([.02,-.02,.0],[.006,.02,.09],black)})
    k.pad([-.47,.8,.62],[.4,.34,.15],khaki,[],.012);for(let i=0;i<6;i++)crisp([[.0,.026],[.012,.026],[.012,0]],brass,{centre:[-.62+i*.06,.97,.62],turn:up,n:14});for(let i=0;i<4;i++)round(k,p,[-1.1,.05,.6+i*.1],.04,.34)
    for(const s of [-1,1]){p.tyre([-1.45,.36,s*.85],.36,.15,khaki);crisp([[0,.045],[.16,.04],[.16,0]],iron,{centre:[-1.45,.36,s*.85],turn:[0,s*Math.PI/2,0],n:16})}k.stays(()=>p.kit.crate([-1.45,0,-.1],[.5,.24,.32],khaki));return 1.9
  },
  'de-pak43':({k,p})=>{
    const {at,bar,loft,tube}=k,{rivets}=p.kit,H=1.18,q=[['#b39a66','#6e6a43','#7a4e33'],'paint']
    cross(k,p,sand,{x:2.35,z:1.75,y:.36,w:.26});cheeks(k,p,sand,H,{from:.45,z:.27,long:.55})
    at([0,H,0],[0,0,.03],()=>piece(k,p,q,.088,6.35,{back:.24,thick:.95,brake:'two'}))
    // A wide shield, sloped and hardly higher than the gun, with folded edges, struts and a flap for the sight
    for(const s of [-1,1]){
      armour(k,p,q,[[.95,.6,s*.2],[.78,.6,s*.86],[.3,1.62,s*.72],[.42,1.68,s*.2]]);loft([0,.014].map(d=>[[.78-d,.6,s*.86],[.4-d,.62,s*1.22],[.0-d,1.5,s*1.02],[.3-d,1.62,s*.72]]),q);rivets([.7,.66,s*.92],[.42,.68,s*1.16],[1,0,0],.12,.012,q);rivets([.27,1.54,s*.76],[.04,1.44,s*.99],[1,0,0],.12,.012,q)
      bar([.55,1.1,s*.7],[-.1,.9,s*.28],.02,iron);bar([.72,.75,s*.6],[.1,.66,s*.3],.02,iron);tube([[.62,.95,s*.5],[.66,.97,s*.5],[.62,1.07,s*.5],[.57,1.07,s*.5]],[.01,.01,.01,.01],iron,{n:6,across:[0,0,1]})
    }
    armour(k,p,q,[[.95,.6,-.2],[.95,.6,.2],[.84,.86,.2],[.84,.86,-.2]],.014,false);armour(k,p,q,[[.56,1.42,-.2],[.56,1.42,.2],[.42,1.68,.2],[.42,1.68,-.2]],.014,false);at([.555,1.38,-.5],[0,0,Math.atan2(.53,1.08)],()=>{p.block([.02,0,0],[.014,.16,.2],q);for(const z of [-.07,.07])bar([.026,.08,z-.025],[.026,.08,z+.025],.01,iron,.01,8)})
    k.stays(()=>{for(let i=0;i<4;i++)at([-2.2,.07,1.2+i*.15],[],()=>p.kit.cased(.088,1.2,.68));p.kit.crate([-1.55,0,-1.35],[1.3,.2,.42])});return 1
  },
  'de-flakvierling':({k,p})=>{
    const {at,bar,loft,ring,tube}=k,{crisp,hex,rivets,hand,crown}=p.kit,H=1.18,dull=['#4c5054','iron']
    // A triangle of steel as base, with three jacks
    const c=[0,1,2].map(i=>[Math.cos(i*2.094)*1.05,Math.sin(i*2.094)*1.05]);c.forEach(([x,z],i)=>{
      const [u,v]=c[(i+1)%3],l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x);at([(x+u)/2,.21,(z+v)/2],[0,a,0],()=>{k.pad([0,0,0],[l*.96,.1,.09],grey,[],.02);for(const s of [-1,1])rivets([-l*.4,.02,s*.045],[l*.4,.02,s*.045],[0,0,s],.17,.01,grey)});at([0,0,0],[0,-i*2.094,0],()=>loft([[.25,.3,.1],[1.0,.22,.06]].map(([q,y,w])=>[[q,y-.07,-w],[q,y-.07,w],[q,y+.05,w],[q,y+.05,-w]]),grey))
      crisp([[.1,0],[.1,.1],[.32,.1],[.34,.08],[.34,0]],grey,{centre:[x,0,z],turn:up,n:24});jack(k,p,x,z,.36,.24)
    })
    crisp([[.2,0],[.2,.52],[.26,.53],[.3,.5],[.34,.5],[.34,.44],[.4,.42],[.4,.46],[.46,.46],[.46,0]],grey,{turn:up,n:48});for(let i=0;i<22;i++){const a=i/22*Math.PI*2;hex([Math.cos(a)*.475,.34,Math.sin(a)*.475],[0,1,0],.012,iron)}
    for(const s of [-1,1]){p.plate([[.32,.45],[.2,H-.05],[.13,H+.13],[-.13,H+.13],[-.24,H-.05],[-.42,.45]],s*.2,.045,grey,[[[.18,.55],[.1,H-.18],[-.12,H-.18],[-.26,.55]]]);at([0,H,s*.222],[0,-s*Math.PI/2,0],()=>{crisp([[0,.1],[.03,.1],[.03,.07],[.16,.06],[.16,0]],grey,{n:24});crown(.03,.085,8,.009,iron)})}k.pad([0,H-.02,0],[.3,.34,.3],grey,[],.03)
    // Seat with a back, foot pedals that fire, wheels for the hands
    p.seat([-.72,.66,0],[-.22,.46,0]);k.pad([-.95,.95,0],[.04,.26,.36],['#4a3626','leather'],[],.015);tube([[-.86,.66,-.12],[-.96,.85,-.14],[-.97,1.05,-.14]],[.014,.014,.014],iron,{n:7});tube([[-.86,.66,.12],[-.96,.85,.14],[-.97,1.05,.14]],[.014,.014,.014],iron,{n:7});for(const s of [-1,1]){tube([[-.2,.52,s*.16],[-.34,.5,s*.2],[-.46,.54,s*.2]],[.016,.014,.014],iron,{n:7});p.block([-.47,.57,s*.2],[.02,.12,.09],iron,[0,0,.4])}
    k.pad([-.3,.92,.0],[.16,.2,.3],grey,[],.02);hand([-.46,.98,.2],.13,'x',{s:-1,spokes:4});hand([-.46,.9,-.14],.11,'x',{s:-1,spokes:4});for(const [y,z] of [[.98,.2],[.9,-.14]])bar([-.46,y,z],[-.32,y,z*.6],.014,iron)
    for(const s of [-1,1])for(const y of [-.17,.17])at([0,H+y,s*.42],[0,0,.45],()=>{
      k.slides(.08,()=>{p.barrel([[-.1,0],[-.1,.034],[.3,.034],[.3,.027],[.45,.027],[.45,.021],[.98,.0165]],.02,iron,20,'burst')
        // Cone against the flash, with its holes, and the heavy spring on the barrel
        crisp([[.9,.0165],[.9,.024],[.95,.026],[1.09,.036],[1.09,.03],[1.0,.012]],iron,{n:20});for(let i=0;i<6;i++){const a=i/6*Math.PI*2;hex([1.0,Math.cos(a)*.029,Math.sin(a)*.029],[0,Math.cos(a),Math.sin(a)],.006,black,.001)}for(let i=0;i<9;i++)ring([.32+i*.013,0,0],.03,.0035,steel,[0,Math.PI/2,0],12)})
      loft([[-.8,.03,.028],[-.74,.045,.036],[-.12,.045,.04],[.12,.04,.036]].map(([x,h,w])=>[[x,-h,-w],[x,-h,w],[x,h*.7,w],[x,h,w*.6],[x,h,-w*.6],[x,h*.7,-w]]),dull);p.block([-.35,.0,-s*.042],[.3,.03,.006],black);p.block([-.5,.05,0],[.12,.014,.05],dull);bar([-.45,.01,-s*.04],[-.45,.01,-s*.09],.01,iron);p.block([.12,-.055,0],[.62,.03,.07],grey);for(const x of [-.1,.35])p.block([x,-.035,0],[.06,.06,.085],grey)
      // Each gun has its magazine of 20 rounds at the outer side
      loft([0,.09,.18,.27,.34].map((z,i)=>[[-.1,-.03-i*i*.004,s*(z+.04)],[.09,-.03-i*i*.004,s*(z+.04)],[.09,.03-i*i*.004,s*(z+.04)],[-.1,.03-i*i*.004,s*(z+.04)]]),iron);for(let i=1;i<4;i++)p.block([0,.032-i*i*.004,s*(.04+i*.09)],[.17,.006,.012],dull)
    })
    for(const s of [-1,1]){bar([0,H,s*.17],[0,H,s*.38],.05,grey,.05,20);k.pad([-.02,H,s*.36],[.16,.46,.07],grey,[],.02)}
    // Shield in three parts and the sight above on its arms
    for(const s of [-1,1]){armour(k,p,grey,[[.42,.62,s*.14],[.37,.62,s*.72],[.2,1.72,s*.72],[.25,1.72,s*.14]],.012);loft([0,.012].map(d=>[[.37-d,.62,s*.72],[.25-d,.7,s*.98],[.12-d,1.6,s*.94],[.2-d,1.72,s*.72]]),grey);bar([.33,.9,s*.5],[.05,.8,s*.22],.016,iron);bar([.24,1.45,s*.5],[.05,1.25,s*.22],.016,iron)}armour(k,p,grey,[[.43,.6,-.14],[.43,.6,.14],[.39,.95,.14],[.39,.95,-.14]],.012)
    for(const s of [-1,1])tube([[-.05,H+.18,s*.1],[-.12,1.7,s*.09],[-.12,1.86,s*.06]],[.016,.014,.012],iron,{n:8});k.pad([-.12,1.9,0],[.17,.1,.17],dull,[],.015);p.block([-.02,1.96,0],[.08,.05,.07],looks.glass||glass);bar([-.2,1.9,0],[-.25,1.9,0],.022,iron);bar([-.05,1.9,.0],[.14,1.9,0],.008,iron);ring([.14,1.9,0],.11,.006,iron,[0,Math.PI/2,0],28);ring([.14,1.9,0],.05,.004,iron,[0,Math.PI/2,0],20);bar([.14,1.79,0],[.14,2.01,0],.003,iron,.003,6);bar([.14,1.9,-.11],[.14,1.9,.11],.003,iron,.003,6)
    k.stays(()=>{for(let i=0;i<3;i++){k.pad([-1+i*.2,.11,1.35],[.13,.22,.36],grey,[],.01);tube([[-1+i*.2,.22,1.27],[-1+i*.2,.26,1.29],[-1+i*.2,.26,1.41],[-1+i*.2,.22,1.43]],[.007,.007,.007,.007],iron,{n:6,across:[1,0,0]});p.block([-1+i*.2,.2,1.35],[.136,.012,.366],iron)}for(let i=0;i<14;i++)at([-.3+i%5*.13+.03*(i%2),.013,1.2+Math.floor(i/5)*.16],[0,i*1.3,0],()=>crisp([[0,0],[0,.013],[.13,.012],[.13,0]],brass,{n:9}))})
    return 1.9
  },
  'de-nebelwerfer':({k,p})=>{
    const {at,bar,turned,loft,tube}=k,{crisp,rivets,hand,crown,sheet}=p.kit,H=1.05,R=.48,cal=.158,g=grey,rocket=P('#4d5546')
    for(const s of [-1,1]){
      p.tyre([0,R,s*.72],R,.17,g);loft([[-.02,R+.07,.24,.07],[-1.0,.33,.46,.055],[-1.95,.13,.7,.045]].map(([x,y,z,w])=>[[x,y-w,s*z-w],[x,y-w,s*z+w],[x,y+w,s*z+w],[x,y+w,s*z-w]]),g);rivets([-.2,R+.09,s*.35],[-1.8,.2,s*.72],[0,1,0],.2,.011,g)
      loft([0,.025].map(d=>[[-1.93,.28,s*.58],[-1.93,.28,s*.88],[-2.1+d,-.02,s*.95],[-2.1+d,-.02,s*.55]]),g);p.block([-1.99,.12,s*.74],[.12,.16,.025],g);tube([[-1.4,.27,s*.6],[-1.4,.34,s*.6],[-1.6,.31,s*.64],[-1.6,.24,s*.65]],[.012,.012,.012,.012],iron,{n:7});bar([-1.95,.13,s*.66],[-2.05,.12,s*.62],.04,iron,.05,14)
      p.plate([[.24,R-.04],[.2,R+.2],[.1,H-.02],[.05,H+.05],[-.09,H+.05],[-.16,H-.02],[-.38,R]],s*.25,.03,g,[[[.1,R+.1],[.02,H-.14],[-.08,H-.14],[-.22,R+.1]]]);at([-.02,H,s*.265],[0,-s*Math.PI/2,0],()=>{crisp([[0,.065],[.03,.065],[.03,0]],g,{n:22});crown(.03,.045,6,.008,iron)})
    }
    bar([0,R,-.8],[0,R,.8],.045,iron,.045,20);k.pad([0,R,0],[.18,.14,.9],g,[],.03);tube([[.2,R,0],[.5,.3,0],[.75,.1,0]],[.045,.04,.036],g,{n:14});crisp([[0,0],[0,.15],[.02,.16],[.04,.14],[.05,.05],[.14,.045],[.14,0]],iron,{centre:[.75,0,0],turn:up,n:24})
    at([0,H,0],[0,0,.6],()=>{
      for(const x of [-.42,.02,.46]){crisp([[x-.025,.262],[x-.025,.278],[x+.025,.278],[x+.025,.262],[x-.025,.262]],g,{n:44});for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;p.block([x,Math.cos(a)*.215,Math.sin(a)*.215],[.05,.1,.014],g,[a,0,0])}crisp([[x-.02,.07],[x+.02,.07]],g,{n:20})}
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,y=Math.cos(a)*.185,z=Math.sin(a)*.185;turned([[-.6,cal/2],[-.6,cal/2+.006],[.68,cal/2+.006],[.68,cal/2],[-.6,cal/2]],g,{centre:[0,y,z],n:30});for(const x of [-.59,.66])crisp([[x,cal/2+.005],[x,cal/2+.012],[x+.014,cal/2+.012],[x+.014,cal/2+.005]],g,{centre:[0,y,z],n:28})
        k.flies(()=>{k.muzzle([.75,y,z],cal,'rocket');if(i%2)turned([[.1,.07],[.5,.07],[.66,.05],[.74,.02],[.75,0]],rocket,{centre:[0,y,z],n:20})});if(!(i%2))turned([[.3,0],[.3,cal/2]],black,{centre:[0,y,z],n:20});turned([[-.5,0],[-.5,cal/2]],black,{centre:[0,y,z],n:20})
        // Contacts for the electric firing with their wire, catches that hold the rockets
        for(let j=0;j<5;j++)p.block([-.2+j*.17,y*1.435,z*1.435],[.07,.008,.012],black,[a,0,0]);p.block([-.52,y*1.47,z*1.47],[.08,.03,.03],iron,[a,0,0]);tube([[-.5,y*1.5,z*1.5],[-.62,y*1.2,z*1.2],[-.66,0,0]],[.006,.006,.006],black,{n:5,steps:3})
      }
      bar([-.62,0,0],[.6,0,0],.03,iron,.03,16);bar([0,0,-.26],[0,0,.26],.03,steel);const c=Array.from({length:30},(_,i)=>{const a=-2.6+i/29*1.2,f=.4+(i%2?0:.012);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,0,-.012],[],()=>sheet([...c,...p.kit.circle(.35,10,0,0,-2.6,-1.4).toReversed()],.024,iron))
    })
    k.pad([-.18,.86,-.31],[.2,.2,.1],g,[],.02);hand([-.2,.9,-.44],.12,'z',{s:-1,spokes:4});bar([-.2,.9,-.44],[-.2,.9,-.3],.014,iron);hand([-.36,.76,-.34],.1,'x',{s:-1,spokes:4});bar([-.36,.76,-.34],[-.2,.82,-.3],.012,iron);bar([-.1,.95,-.33],[-.1,H+.12,-.36],.016,iron);p.kit.panorama([-.1,H+.18,-.36],.85)
    // Box from which it was fired at a distance, with the cable
    k.stays(()=>{k.pad([-1.6,.1,-1.35],[.2,.2,.16],iron,[],.015);hand([-1.6,.13,-1.45],.04,'z',{spokes:3,s:-1});tube([[-1.55,.03,-1.28],[-1.2,.015,-1.05],[-.9,.015,-.9],[-.5,.02,-.5],[-.3,.5,-.3]],[.009,.009,.009,.009,.009],black,{n:6,steps:4})
      for(let i=0;i<4;i++)at([-.35-i*.19,.079,1.25],[0,Math.PI/2,0],()=>{turned([[-.48,.05],[-.48,.079],[-.02,.079],[-.02,.072],[.0,.079],[.24,.079],[.36,.055],[.44,.03]],rocket,{n:24});crisp([[.44,.03],[.47,.022],[.48,0]],brass,{n:14});turned([[-.4,0],[-.4,.05]],black,{n:20});for(const x of [-.3,-.06])crisp([[x-.008,.079],[x-.008,.081],[x+.008,.081],[x+.008,.079]],P('#a88b2e'),{n:24})})})
    return 1.75
  },
  'gb-37aa':({k,p})=>{
    const {at,box,bar,tube,loft}=k,{crisp,hex,hand,rivets}=p.kit
    cross(k,p,khaki,{x:2.3,z:2.1,y:.5,w:.3});cheeks(k,p,khaki,1.65,{from:.6,z:.33,r:.6,long:.6})
    // Platform of ribbed plate with a rail for the crew
    box([-.4,.92,0],[1.6,.04,1.9],khaki);for(let i=0;i<12;i++)p.block([-1.13+i*.13,.944,0],[.02,.01,1.84],khaki);for(const s of [-1,1])rivets([-1.15,.92,s*.95],[.35,.92,s*.95],[0,0,s],.14,.01,iron);tube([[-.5,.94,-.93],[-.5,1.5,-.93],[-1.15,1.5,-.86],[-1.18,1.5,.2]],[.018,.018,.018,.018],iron,{n:8,steps:3});bar([-1.17,.94,.2],[-1.18,1.5,.2],.016,iron,.016,8);bar([-1.17,.94,-.4],[-1.18,1.5,-.4],.016,iron,.016,8)
    at([0,1.65,0],[0,0,.75],()=>{
      piece(k,p,khaki,.094,4.956,{back:.3,thick:1.1});
      // Balance weight on the breech and the setter that turned the fuse of each round
      k.pad([-1.38,.23,0],[.5,.2,.34],khaki,[],.03);for(const s of [-1,1])for(const x of [-1.55,-1.2])hex([x,.33,s*.1],[0,1,0],.02,iron)
    })
    // The round went into a tray that swung behind the breech
    at([-1.2,1.05,.42],[0,0,.75],()=>{loft([-.5,.55].map(x=>[[x,.03,-.13],[x,-.03,-.06],[x,-.03,.06],[x,.03,.13],[x,.045,.12],[x,-.012,.05],[x,-.012,-.05],[x,.045,-.12]]),iron);at([-.45,.045,0],[],()=>p.kit.cased(.094,1.1,.62));bar([.2,-.03,0],[.5,-.1,-.12],.03,iron)});k.pad([-.62,1.25,.55],[.3,.34,.26],khaki,[],.03);hand([-.7,1.25,.74],.12,'z',{spokes:4});bar([-.7,1.25,.6],[-.7,1.25,.74],.014,iron)
    // Dials that showed what the predictor had worked out
    for(const [x,y] of [[.12,1.42],[-.14,1.3]])at([x,y,.47],[0,-Math.PI/2,0],()=>{crisp([[-.05,.12],[.02,.13],[.025,.115]],iron,{n:30});crisp([[.018,.115],[.019,0]],['#d8d2bd','paint'],{n:30});for(let i=0;i<12;i++){const a=i/6*Math.PI;p.block([.0205,Math.cos(a)*.095,Math.sin(a)*.095],[.002,.018,.006],black,[a,0,0])}p.block([.022,.035,.01],[.002,.09,.01],['#a33426','paint'],[.3,0,0])})
    k.stays(()=>{for(let i=0;i<5;i++)at([-2.3,.07+(i>2?.12:0),1.35+(i%3)*.15+(i>2?.075:0)],[],()=>p.kit.cased(.094,1.1,.62));p.kit.crate([-1.75,0,-1.5],[1.2,.3,.45],khaki)});return 1.05
  },
  'ru-37aa':gun40(soviet,.037),
  'ru-85aa':({k,p})=>{
    const {box,bar,at,tube,ring}=k,{crisp,rivets}=p.kit;cross(k,p,soviet,{x:2.3,z:1.9,y:.58,w:.28});for(const s of [-1,1]){tyres(p,soviet,[s*1.65],.46,.2,.8,{tread:'rib'});bar([s*1.65,.46,-.8],[s*1.65,.46,.8],.045,iron,.045,16);k.pad([s*1.65,.46,0],[.18,.14,.7],soviet,[],.03);springs(p,s*1.65,.4,.42,.6);for(const z of [-1,1])sheetGuard(k,p,s*1.65,z,soviet,.56,.8,.46)}cheeks(k,p,soviet,1.55,{from:.68,z:.3,r:.5,long:.55})
    box([-.35,.95,0],[1.4,.04,1.6],soviet);for(let i=0;i<10;i++)p.block([-.97+i*.135,.975,0],[.02,.01,1.54],soviet);for(const s of [-1,1])rivets([-1,.95,s*.8],[.3,.95,s*.8],[0,0,s],.14,.01,iron)
    tube([[2.45,.58,-.08],[3.2,.42,0]],[.04,.035],soviet,{n:12});tube([[2.45,.58,.08],[3.2,.42,0]],[.04,.035],soviet,{n:12});ring([3.27,.41,0],.06,.018,iron,[Math.PI/2,0,0],22)
    at([0,1.55,0],[0,0,.7],()=>piece(k,p,soviet,.085,4.7,{back:.28,brake:'two'}))
    // Shield in two halves with folded edges and flaps, braced from behind
    for(const s of [-1,1]){armour(k,p,soviet,[[.62,1.0,s*.2],[.5,1.0,s*.95],[.36,1.82,s*.9],[.38,1.9,s*.78],[.48,1.9,s*.2]]);bar([.46,1.5,s*.7],[.05,1.3,s*.34],.018,iron);bar([.55,1.1,s*.7],[.05,1.05,s*.34],.018,iron);at([.505,1.55,s*.42],[0,0,.16],()=>{p.block([.02,0,0],[.012,.14,.2],soviet);for(const z of [-.07,.07])bar([.026,.07,z-.025],[.026,.07,z+.025],.009,iron,.009,8)})}
    for(const [x,y] of [[.1,1.32],[-.12,1.22]])at([x,y,.44],[0,-Math.PI/2,0],()=>{crisp([[-.04,.095],[.02,.1],[.024,.09]],iron,{n:26});crisp([[.018,.09],[.019,0]],['#d8d2bd','paint'],{n:26});p.block([.021,.025,.01],[.002,.07,.008],black,[.4,0,0])})
    k.stays(()=>{for(let i=0;i<5;i++)at([-1.95,.06+(i>2?.105:0),1.3+(i%3)*.135+(i>2?.067:0)],[],()=>p.kit.cased(.085,1,.63));p.kit.crate([-1.4,0,-1.45],[1.1,.2,.45])});return 1.1
  },
  'jp-88aa':({k,p})=>{
    const {at,bar,tube,ring}=k,{crisp,hex}=p.kit,H=1.5
    // Five legs spread like a star, each with a screw at its end
    for(let i=0;i<5;i++)at([0,0,0],[0,i*Math.PI*.4+.63,0],()=>{
      crisp([[.1,0],[.1,.09],[.45,.085],[.45,.1],[.52,.1],[.52,.08],[1.85,.055],[1.85,0]],ochre,{centre:[0,.42,0],turn:[0,0,-.115],n:24});k.pad([1.9,.21,0],[.14,.16,.15],ochre,[],.02);jack(k,p,1.9,0,.3,.24);tube([[1.15,.35,-.05],[1.15,.42,-.04],[1.15,.42,.04],[1.15,.35,.05]],[.011,.011,.011,.011],iron,{n:7,across:[1,0,0]});bar([.36,.4,-.12],[.36,.4,.12],.022,iron,.022,12);at([0,0,-.01],[],()=>p.kit.sheet([[.15,.5],[.42,.47],[.17,.85]],.02,ochre))
    })
    crisp([[.25,0],[.25,.3],[.5,.3],[.55,.21],[.75,.18],[1.02,.175],[1.05,.3],[1.08,.31],[1.16,.31],[1.16,0]],ochre,{turn:up,n:44});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;hex([Math.cos(a)*.26,.5,Math.sin(a)*.26],[0,1,0],.012,iron)}cheeks(k,p,ochre,H,{from:.9,z:.24,r:.3,long:.4})
    at([0,H,0],[0,0,.75],()=>piece(k,p,ochre,.075,3.315,{back:.32}));rings({bar,ring},H+.1,-.42*0+.44)
    k.stays(()=>{for(let i=0;i<5;i++)at([-1.6,.055+(i>2?.095:0),1.35+(i%3)*.12+(i>2?.06:0)],[],()=>p.kit.cased(.075,.75,.62));p.kit.crate([-1.35,0,-1.5],[.85,.22,.4])});return 1.4
  },
  'it-90':({k,p})=>{
    const {at,box,bar,tube}=k,{crisp}=p.kit,g=P('#8a8456');cross(k,p,g,{x:2.4,z:2.2,y:.42,w:.32});cheeks(k,p,g,1.5,{from:.55,z:.32,r:.55,long:.55})
    box([-.35,.83,0],[1.3,.035,1.7],g);for(let i=0;i<10;i++)p.block([-.93+i*.13,.852,0],[.02,.01,1.64],g);for(const s of [-1,1])tube([[-.35,.85,s*.83],[-.35,1.3,s*.83],[-.95,1.3,s*.8],[-.95,.85,s*.8]],[.015,.015,.015,.015],iron,{n:7,steps:2})
    at([0,1.5,0],[0,0,.6],()=>{piece(k,p,g,.09,4.736,{back:.26,brake:undefined});k.pad([-1.1,.0,.24],[.5,.08,.12],iron,[],.01)})
    // Rammer and tray beside the breech, dials for the figures of the central post
    at([-1.05,1.0,.4],[0,0,.6],()=>{k.loft([-.45,.5].map(x=>[[x,.03,-.12],[x,-.03,-.05],[x,-.03,.05],[x,.03,.12],[x,.045,.11],[x,-.012,.04],[x,-.012,-.04],[x,.045,-.11]]),iron);bar([.1,-.03,0],[.35,-.1,-.1],.03,iron)});for(const [x,y] of [[.1,1.27],[-.14,1.17]])at([x,y,.46],[0,-Math.PI/2,0],()=>{crisp([[-.05,.105],[.02,.115],[.025,.1]],iron,{n:28});crisp([[.018,.1],[.019,0]],['#d8d2bd','paint'],{n:28});for(let i=0;i<12;i++){const a=i/6*Math.PI;p.block([.0205,Math.cos(a)*.085,Math.sin(a)*.085],[.002,.015,.005],black,[a,0,0])}p.block([.022,.03,.01],[.002,.075,.009],['#a33426','paint'],[.5,0,0])})
    k.stays(()=>{for(let i=0;i<5;i++)at([-2.05,.065+(i>2?.112:0),1.45+(i%3)*.145+(i>2?.072:0)],[],()=>p.kit.cased(.09,1.05,.64));p.kit.crate([-1.55,0,-1.6],[1.15,.24,.42],g)});return 1.05
  },
  'ru-b4':({k,p})=>{
    const {at,box,bar,loft,tube,ring}=k,{rivets,crown,crisp,hand,circle}=p.kit,H=2.05
    // Tracks like those of a tractor carry it: driving wheel, guide wheel, rollers below and above
    const loop=[...circle(.5,12,1.75,.56,Math.PI/2,-Math.PI/2),...circle(.5,12,-1.75,.56,-Math.PI/2,-Math.PI*1.5)].map(([x,y])=>[x,y]).toReversed()
    for(const s of [-1,1]){const z=s*1.05
      links(k,p,loop,z,.46,.17)
      for(const [x,r,n] of [[1.75,.43,8],[-1.75,.43,8]])at([x,.56,z],[0,-s*Math.PI/2,0],()=>{crisp([[-.12,0],[-.12,r],[.12,r],[.12,r*.8],[.05,r*.74],[.05,r*.32],[.15,r*.26],[.15,0]],soviet,{n:36});crown(.05,r*.55,n,.03,iron);crown(.15,r*.17,6,.014,iron)})
      for(let i=0;i<6;i++)at([-1.12+i*.45,.27,z],[0,-s*Math.PI/2,0],()=>{crisp([[-.14,0],[-.14,.19],[.14,.19],[.14,.13],[.09,.12],[.09,.07],[.14,.06],[.14,0]],soviet,{n:26});crown(.09,.095,6,.01,iron)});for(const x of [-.75,.75])at([x,.93,z],[0,-s*Math.PI/2,0],()=>crisp([[-.1,0],[-.1,.09],[.1,.09],[.1,0]],soviet,{n:20}))
      p.plate([[1.55,.5],[1.4,.72],[.5,.8],[-.5,.8],[-1.4,.72],[-1.55,.5],[-1.35,.36],[1.35,.36]],s*1.0,.22,soviet);rivets([1.2,.66,s*1.11],[-1.2,.66,s*1.11],[0,0,s],.2,.018,iron);rivets([1.2,.44,s*1.11],[-1.2,.44,s*1.11],[0,0,s],.2,.018,iron)
      box([.2,1.12,s*.95],[1.6,.03,.7],soviet);for(let i=0;i<7;i++)p.block([-.5+i*.23,1.14,s*.95],[.03,.012,.64],soviet);for(const x of [-.5,.9])bar([x,.8,s*.95],[x,1.12,s*.95],.03,soviet)
    }
    bar([0,.75,-1],[0,.75,1],.14,iron,.14,24)
    // Trail of riveted plates with its cross pieces and spade
    for(const s of [-1,1]){p.plate([[.95,.7],[.85,1.15],[.38,H],[.25,H+.14],[-.25,H+.14],[-.38,H],[-1.6,1.25],[-4.6,.5],[-4.75,.3],[-4.7,.06],[-4.2,.06],[-1.4,.7]],s*.5,.05,soviet,[[.42,1.25,.14],[-1.05,1.1,.13],[-1.75,.93,.11],[-2.4,.78,.09]]);const line=(a,b)=>rivets([...a,s*.525],[...b,s*.525],[0,0,s],.13,.016,soviet);line([.82,1.05],[.38,H-.08]);line([-.42,H-.1],[-1.58,1.18]);line([-1.65,1.16],[-4.55,.45]);line([-1.4,.77],[-4.2,.13]);line([.85,.77],[-1.3,.77])
      loft([[-1.6,1.25],[-4.6,.5]].map(([x,y])=>[[x,y-.01,s*.44],[x,y-.01,s*.58],[x,y+.015,s*.58],[x,y+.015,s*.44]]),soviet);loft([[-1.4,.7],[-4.2,.06]].map(([x,y])=>[[x,y-.015,s*.44],[x,y-.015,s*.58],[x,y+.01,s*.58],[x,y+.01,s*.44]]),soviet)
      at([0,H,s*.525],[0,-s*Math.PI/2,0],()=>{crisp([[0,.2],[.05,.2],[.05,.16],[.09,.15],[.09,0]],soviet,{n:32});crown(.05,.18,10,.014,iron)});for(const x of [-3.4,-4.3])tube([[x-.12,.55+(x+4.3)*.22,s*.53],[x-.1,.57+(x+4.3)*.22,s*.62],[x+.1,.61+(x+4.3)*.22,s*.62],[x+.12,.6+(x+4.3)*.22,s*.53]],[.018,.018,.018,.018],iron,{n:8})
      k.pad([-.65,1.45,s*.62],[.34,.36,.2],soviet,[],.03);hand([-.65,1.45,s*.86],.22,'z',{s,spokes:6});bar([-.65,1.45,s*.7],[-.65,1.45,s*.86],.025,iron);p.seat([-1.45,1.35,s*.85],[-1.1,1.12,s*.55]);tube([[-.35,1.14,s*1.28],[-.35,1.75,s*1.28],[.95,1.75,s*1.28],[.95,1.14,s*1.28]],[.018,.018,.018,.018],iron,{n:8,steps:2})
    }
    for(const x of [.6,-1.4,-2.4,-3.4,-4.2])p.block([x,x>-1?.9:.98+(x+1.4)*.24,0],[.14,.22,.98],soviet);loft([[-1.7,1.2],[-4.4,.52]].map(([x,y])=>[[x,y,-.48],[x,y,.48],[x,y+.012,.48],[x,y+.012,-.48]]),soviet)
    loft([0,.05].map(d=>[[-4.45,.6,-.78],[-4.45,.6,.78],[-4.95+d,-.02,.85],[-4.95+d,-.02,-.85]]),soviet);for(const z of [-.6,0,.6])p.block([-4.66,.3,z],[.34,.3,.03],soviet);ring([-4.62,.55,0],.1,.03,iron,[Math.PI/2,0,0],24)
    at([0,H,0],[0,0,.7],()=>{piece(k,p,soviet,.203,4.89,{back:.32,thick:.95,breech:'screw'})})
    for(let i=0;i<4;i++)shell(k,p,[-1.9-i*.32,1.7+(i%2)*.12],.203,.9);
    // Crane with its winch, and the tray for the shell
    tube([[-3.0,.85,.3],[-3.0,2.3,.3],[-2.85,2.45,.3],[-2.2,2.6,.2]],[.045,.04,.035,.03],iron,{n:12,steps:3});bar([-3.0,1.6,.3],[-2.5,2.52,.25],.02,iron);bar([-2.22,2.58,.2],[-2.22,1.75,.2],.008,iron,.008,6);tube([[-2.22,1.75,.2],[-2.17,1.68,.2],[-2.22,1.62,.2],[-2.27,1.67,.2]],[.014,.014,.012,.008],iron,{n:7});hand([-3.0,1.3,.48],.15,'z',{spokes:4});bar([-3,1.3,.3],[-3,1.3,.48],.03,iron)
    return .8
  },
  'ru-d30':({k,p})=>{
    const {at,bar,loft,tube,ring}=k,{crisp,hex,crown,hand}=p.kit,H=1.05,g=P('#59663f')
    // Three trails spread evenly, the wheels are lifted, so that it turns all round
    for(const [i,a] of [0,2.094,-2.094].entries())at([0,0,0],[0,a+Math.PI,0],()=>{
      crisp([[.18,0],[.18,.1],[.5,.1],[.5,.085],[2.2,.068],[2.2,.076],[2.32,.076],[2.32,.064],[2.9,.06],[2.9,0]],g,{centre:[0,.42,0],turn:[0,0,-.096],n:26});for(const x of [1.0,1.7])tube([[x-.1,.44-x*.09,.075],[x-.08,.45-x*.09,.13],[x+.08,.435-x*.09,.13],[x+.1,.42-x*.09,.07]],[.013,.013,.013,.013],iron,{n:8,across:[0,1,0]})
      loft([0,.025].map(d=>[[2.78,.27,-.17],[2.78,.27,.17],[2.98-d,-.04,.21],[2.98-d,-.04,-.21]]),g);for(const s of [-1,1])p.block([2.82,.13,s*.12],[.16,.22,.02],g);bar([2.98,.02,-.12],[2.98,.36,-.12],.018,iron,.018,8);k.pad([2.98,.38,-.12],[.05,.05,.05],iron,[],.01);bar([.36,.38,-.13],[.36,.38,.13],.035,iron,.035,14);if(!i)ring([2.5,.27,0],.055,.014,iron,[],18)
    })
    crisp([[0,0],[0,.36],[.03,.36],[.06,.3],[.1,.3],[.1,.45],[.13,.45],[.18,.3],[.42,.27],[.46,.35],[.56,.35],[.56,.3],[.62,.3],[.62,0]],g,{turn:up,n:48});for(let i=0;i<16;i++){const a=i/16*Math.PI*2;hex([Math.cos(a)*.32,.56,Math.sin(a)*.32],[0,1,0],.012,iron)}
    for(const s of [-1,1]){
      p.plate([[.3,.58],[.24,.85],[.18,H+.04],[.1,H+.13],[-.12,H+.13],[-.2,H+.04],[-.3,.85],[-.42,.58]],s*.23,.035,g,[[[.15,.66],[.06,.88],[-.14,.88],[-.25,.66]]]);at([-.01,H,s*.248],[0,-s*Math.PI/2,0],()=>{crisp([[0,.09],[.03,.09],[.04,.06],[.04,0]],g,{n:24});crown(.03,.075,8,.009,iron)})
      p.tyre([.1,.72,s*.98],.44,.24,g,{tread:'lug'});loft([[.98,.72,.1],[.6,.68,.05],[.25,.58,-.1]].map(([z,y,x])=>[[x-.05,y-.05,s*z],[x+.05,y-.05,s*z],[x+.05,y+.05,s*z],[x-.05,y+.05,s*z]]),g);tube([[.1,.72,s*.8],[.3,.95,s*.6],[.2,1.0,s*.28]],[.025,.025,.025],iron,{n:10})
      armour(k,p,g,[[.42,.62,s*.2],[.36,.68,s*.78],[.22,1.52,s*.74],[.24,1.62,s*.6],[.26,1.62,s*.2]]);bar([.3,1.15,s*.6],[0,.9,s*.26],.014,iron)
    }
    at([0,H,0],[0,0,.35],()=>piece(k,p,g,.122,4.875,{back:.25,low:false,brake:'slots',breech:'drop'}))
    // Gears, seat and sights on the left, winch below the barrel
    k.pad([-.12,.95,-.33],[.26,.24,.13],g,[],.025);hand([-.16,1.0,-.48],.14,'z',{s:-1,spokes:4});bar([-.16,1.0,-.48],[-.16,1.0,-.36],.016,iron);hand([-.36,.82,-.36],.12,'x',{s:-1,spokes:4});bar([-.36,.82,-.36],[-.2,.88,-.33],.014,iron);bar([-.05,1.1,-.35],[-.05,1.3,-.38],.018,iron);p.kit.panorama([-.05,1.36,-.38]);p.kit.scope([-.12,1.24,-.46],.3);p.seat([-.68,.72,-.42],[-.25,.6,-.2])
    for(let i=0;i<4;i++)shell(k,p,[-.6-i*.2,1.6],.122,.55);k.stays(()=>{for(let i=0;i<3;i++)crisp([[0,0],[0,.068],[.012,.068],[.013,.063],[.4,.06],[.4,.05]],brass,{centre:[-1.45,.064+(i>1?.108:0),1.45+(i%2)*.135+(i>1?.068:0)],turn:[0,Math.PI,0],n:22})});return 1.15
  },
  'ru-zu23':({k,p})=>{
    const {at,bar,ring,loft,tube}=k,{crisp,hex,rivets,hand}=p.kit,H=.95,g=P('#59663f'),dull=['#4c5054','iron']
    // The wheels lie flat at the sides when it fires
    for(const a of [0,2.094,-2.094])at([0,0,0],[0,a,0],()=>{loft([[.1,.24,.08],[1.05,.13,.05]].map(([x,y,w])=>[[x,y-w,-w],[x,y-w,w],[x,y+w,w],[x,y+w,-w]]),g);for(const s of [-1,1])rivets([.25,.24,s*.075],[.95,.15,s*.053],[0,0,s],.12,.008,g);jack(k,p,1.08,0,.2,.2)})
    for(const s of [-1,1]){at([-.05,.2,s*1.0],[Math.PI/2*.92,0,0],()=>p.kit.wheel([0,0,0],-s,{kind:'air',r:.33,w:.17,n:6,size:.07,tread:'lug',look:g,free:true}));tube([[0,.27,s*.25],[-.02,.3,s*.6],[-.05,.24,s*.94]],[.04,.035,.03],g,{n:12})}
    tube([[-.2,.25,0],[-1.4,.2,0]],[.04,.032],g,{n:12});ring([-1.46,.2,0],.055,.015,iron,[Math.PI/2,0,0],20)
    crisp([[.12,0],[.12,.33],[.18,.33],[.3,.31],[.3,.34],[.35,.34],[.35,.27],[.44,.26],[.44,0]],g,{turn:up,n:44});for(let i=0;i<16;i++){const a=i/16*Math.PI*2;hex([Math.cos(a)*.32,.35,Math.sin(a)*.32],[0,1,0],.01,iron)}
    for(const s of [-1,1]){p.plate([[.22,.42],[.17,.7],[.12,H+.02],[.07,H+.08],[-.07,H+.08],[-.12,H+.02],[-.2,.7],[-.3,.42]],s*.12,.025,g,[[[.1,.5],[.04,H-.14],[-.06,H-.14],[-.16,.5]]]);tube([[-.32,.5,s*.42],[-.32,.62,s*.42],[.1,.62,s*.42],[.1,.5,s*.42]],[.012,.012,.012,.012],iron,{n:7,steps:2})}bar([0,H,-.4],[0,H,.4],.04,iron,.04,20)
    for(const s of [-1,1])at([0,H,s*.2],[0,0,.5],()=>{
      k.slides(.1,()=>{p.barrel([[-.05,0],[-.05,.042],[.45,.042],[.45,.034],[.52,.034],[.52,.028],[1.68,.0225]],.023,iron,24,'burst',8);crisp([[1.62,.0225],[1.62,.034],[1.68,.036],[1.9,.056],[1.9,.05],[1.74,.016]],iron,{n:24});for(let i=0;i<10;i++)crisp([[.54+i*.02,.026],[.548+i*.02,.035],[.556+i*.02,.026]],iron,{n:16});tube([[.95,.028,0],[.97,.075,0],[1.12,.075,0],[1.14,.026,0]],[.01,.011,.011,.01],iron,{n:8})})
      loft([[-.78,.045,.04],[-.72,.07,.058],[-.2,.07,.06],[-.02,.058,.05]].map(([x,h,w])=>[[x,-h,-w],[x,-h,w],[x,h*.75,w],[x,h,w*.7],[x,h,-w*.7],[x,h*.75,-w]]),dull);p.block([-.35,.073,0],[.26,.012,.09],iron);rivets([-.7,.0,s*.0585],[-.25,.0,s*.0605],[0,0,s],.09,.006,iron);k.pad([.1,-.055,0],[.6,.035,.09],g,[],.008);bar([-.6,-.03,-s*.055],[-.6,-.03,-s*.11],.01,iron)
    })
    for(const s of [-1,1]){
      // Boxes for 50 rounds, the belt runs over a guide into the gun
      k.pad([-.1,.86,s*.55],[.46,.34,.22],g,[],.012);for(const x of [-.25,.05])p.block([x,.86,s*.663],[.03,.32,.008],g);p.block([-.1,.94,s*.664],[.44,.02,.008],g);tube([[-.2,1.03,s*.55],[-.2,1.07,s*.55],[0,1.07,s*.55],[0,1.03,s*.55]],[.008,.008,.008,.008],iron,{n:6});k.pad([-.1,.67,s*.42],[.4,.03,.5],g,[],.008)
      for(let i=0;i<9;i++)at([-.17,1.04+Math.sin(i/8*Math.PI)*.045,s*(.26+i*.027)],[s*(-.6+i*.15),0,0],()=>{crisp([[0,0],[0,.0165],[.006,.0165],[.007,.015],[.12,.0145],[.13,.012]],brass,{n:12});crisp([[.13,.0115],[.17,.009],[.2,0]],steel,{n:10});p.block([.05,0,0],[.05,.012,.031],iron)})
    }
    // Two seats, wheels and pedal of the gunner, sight with its rings
    p.seat([-.75,.55,.2],[-.15,.4,.08]);k.pad([-.98,.84,.2],[.035,.2,.28],['#4a3626','leather'],[],.012);for(const o of [-.1,.1])tube([[-.87,.55,.2+o],[-.98,.7,.2+o],[-.985,.9,.2+o]],[.011,.011,.011],iron,{n:7});p.seat([-.7,.5,-.32],[-.15,.4,-.08]);k.pad([-.28,.72,.0],[.14,.16,.2],g,[],.02);hand([-.42,.78,.12],.11,'x',{s:-1,spokes:4});hand([-.42,.72,-.14],.1,'x',{s:-1,spokes:4});for(const [y,z] of [[.78,.12],[.72,-.14]])bar([-.42,y,z],[-.3,y,z*.6],.012,iron);p.block([-.4,.34,.2],[.12,.015,.08],iron,[0,0,.4]);bar([-.2,.36,.12],[-.4,.34,.2],.012,iron)
    tube([[-.05,H+.04,.02],[-.22,1.2,.02],[-.35,1.3,.02]],[.018,.016,.016],iron,{n:9});k.pad([-.35,1.35,.02],[.15,.1,.12],dull,[],.015);p.block([-.27,1.37,.02],[.006,.05,.07],glass);bar([-.42,1.36,.02],[-.47,1.36,.02],.022,black,.026,14);bar([-.28,1.42,.02],[-.05,1.42,.02],.006,iron,.006,6);for(const r of [.08,.045])ring([-.05,1.42,.02],r,.004,iron,[0,Math.PI/2,0],24);bar([-.05,1.34,.02],[-.05,1.5,.02],.003,iron,.003,6);bar([-.05,1.42,-.06],[-.05,1.42,.1],.003,iron,.003,6)
    k.stays(()=>{for(let i=0;i<10;i++)at([.55+(i%4)*.1,.017,.5+Math.floor(i/4)*.13],[0,i*1.7,0],()=>crisp([[0,0],[0,.0165],[.006,.0165],[.007,.015],[.13,.0125],[.13,0]],brass,{n:9}))});return 1.8
  },
  'ru-s60':({k,p})=>{
    const {at,box,bar,ring,tube}=k,{crisp,rivets}=p.kit,H=1.4,g=P('#59663f');cross(k,p,g,{x:2.1,z:1.9,y:.55,w:.26});for(const s of [-1,1]){tyres(p,g,[s*1.5],.45,.2,.85,{tread:'rib'});bar([s*1.5,.45,-.85],[s*1.5,.45,.85],.045,iron,.045,16);k.pad([s*1.5,.45,0],[.18,.14,.8],g,[],.03)};cheeks(k,p,g,H,{from:.64,z:.28,r:.5,long:.5})
    box([-.35,.9,0],[1.2,.04,1.6],g);for(let i=0;i<9;i++)p.block([-.88+i*.13,.925,0],[.02,.01,1.54],g);for(const s of [-1,1])rivets([-.9,.9,s*.8],[.2,.9,s*.8],[0,0,s],.14,.01,iron);for(const z of [-.08,.08])tube([[2.25,.55,z],[3.0,.4,0]],[.038,.032],g,{n:12});ring([3.07,.39,0],.055,.016,iron,[Math.PI/2,0,0],22)
    at([0,H,0],[0,0,.65],()=>{
      piece(k,p,g,.057,4.39,{back:.26,thick:1.1,high:false,kind:'burst'})
      k.slides(.7,()=>{for(let i=0;i<20;i++)ring([.35+i*.032,0,0],.072,.0075,iron,[0,Math.PI/2,0],16);crisp([[3.22,.03],[3.22,.075],[3.36,.075],[3.37,.045],[3.44,.045],[3.45,.075],[3.56,.07],[3.56,.03]],iron,{n:30});for(let i=0;i<6;i++){const a=i/6*Math.PI*2;for(const x of [3.29,3.5])p.kit.hex([x,Math.cos(a)*.072,Math.sin(a)*.072],[0,Math.cos(a),Math.sin(a)],.012,black,.002)}})
      // Four rounds in their clip slide in from the left over a tray
      for(let i=0;i<4;i++)at([-.95,.05,-.2-i*.078],[],()=>p.kit.cased(.057,.54,.64));k.pad([-.72,-.01,-.32],[.46,.035,.42],g,[],.01);for(const x of [-.86,-.62])p.block([x,.1,-.32],[.03,.012,.34],iron);k.pad([-.72,.14,0],[.5,.1,.2],g,[],.02)
    })
    for(const s of [-1,1]){armour(k,p,g,[[.62,.95,s*.18],[.45,.95,s*1.0],[.31,1.77,s*.95],[.33,1.85,s*.83],[.47,1.85,s*.18]]);bar([.42,1.45,s*.7],[.05,1.2,s*.32],.018,iron);bar([.52,1.05,s*.7],[.05,1.0,s*.32],.018,iron)}rings(k,H+.35,.55)
    k.stays(()=>{for(let i=0;i<4;i++)at([-1.75,.045,1.3+i*.1],[],()=>p.kit.cased(.057,.54,.64));p.kit.crate([-1.45,0,-1.45],[.8,.22,.42],g)});return 1.15
  },
  'ru-grad':({k,p})=>{
    const {at,box,bar,turned,loft,tube,ring}=k,{rivets,hex,crown,crisp,hand}=p.kit,g=P('#59663f')
    chassis(p,-3.7,3.5,.98,.45,iron)
    for(const s of [-1,1]){
      for(const x of [2.55,-1.25,-2.65])p.tyre([x,.6,s*1.02],.6,.36,g,x>0?{tread:'lug'}:{});
      // Angular wing with the lamp set into it, step, tank, tool box
      loft([[3.62,.98,1.34],[3.58,1.3,1.44],[3.3,1.42,1.5],[2.2,1.4,1.5],[1.98,1.2,1.42],[1.84,.86,1.2]].map(([x,y,t])=>[[x,y,s*.64],[x,y,s*1.28],[x-.02,y-.09,s*1.31],[x-.02,y-.09,s*1.295],[x,y-.02,s*1.26],[x,y-.02,s*.64]]),g)
      crisp([[-.02,.15],[.035,.15],[.04,.125],[.02,.12]],g,{centre:[3.6,1.17,s*.98],n:26});lamp(k,p,3.6,1.17,s*.98,.115,iron);k.ball([3.45,1.47,s*1.15],[.05,.045,.045],['#b5702c','paint'],{n:12});p.block([1.5,.82,s*1.1],[.5,.04,.3],iron);for(let i=0;i<4;i++)p.block([1.32+i*.12,.845,s*1.1],[.03,.012,.28],iron);p.block([1.5,1.0,s*.98],[.5,.32,.03],g)
      for(const x of [-.65,-3.3])p.block([x,.72,s*1.02],[.02,.5,.4],looks.rubber)
      tube([[1.98,2.05,s*1.12],[2.25,2.1,s*1.32],[2.25,2.3,s*1.34]],[.012,.012,.012],iron,{n:7});k.pad([2.25,2.32,s*1.34],[.03,.3,.17],iron,[],.01)
    }
    // Fuel tank on the right, box on the left, spare wheel behind the cab
    crisp([[-.45,0],[-.45,.24],[-.43,.26],[.43,.26],[.45,.24],[.45,0]],g,{centre:[.35,.9,.95],n:34});for(const x of [.1,.6])crisp([[x-.025,.26],[x-.025,.268],[x+.025,.268],[x+.025,.26]],iron,{centre:[0,.9,.95],n:34});k.pad([.35,.9,-.95],[.9,.46,.44],g,[],.03);for(const x of [.05,.65])p.block([x,1,-1.175],[.05,.09,.02],iron);at([.27,1.78,.35],[0,Math.PI/2,0],()=>p.tyre([0,0,.001],.6,.34,g,{tread:'lug'}));bar([.2,1.15,.0],[.2,2.4,.0],.03,iron)
    for(const x of [2.55,-1.25,-2.65]){bar([x,.6,-.95],[x,.6,.95],.08,iron,.08,16);k.ball([x,.6,x>0?.22:0],.19,iron,{n:20})}springs(p,2.55,.86,.5,1.2);springs(p,-1.95,.84,.5,1.5);bar([1.9,.75,0],[-2.65,.62,0],.045,iron,.045,12)
    // Bumper with hooks, bonnet with its louvres, grille
    k.pad([3.72,.9,0],[.1,.2,2.5],g,[],.03);for(const s of [-1,1])tube([[3.77,.9,s*.55],[3.88,.9,s*.55],[3.9,.98,s*.55],[3.84,1.02,s*.55]],[.025,.025,.022,.016],iron,{n:8})
    loft([[1.98,1.96,.74],[2.9,1.88,.68],[3.48,1.78,.62]].map(([x,y,w])=>[[x,1.08,-w],[x,y-.2,-w],[x,y-.05,-w*.86],[x,y,-w*.5],[x,y,w*.5],[x,y-.05,w*.86],[x,y-.2,w],[x,1.08,w]]),g);for(const s of [-1,1]){bar([2,1.75,s*.745],[3.47,1.57,s*.625],.008,black,.008,6);for(let i=0;i<9;i++){const x=2.3+i*.1;p.block([x,1.48,s*(.712-(x-2.3)*.075)],[.045,.2,.02],iron,[0,s*.08,0])}bar([2.55,1.71,s*.71],[2.7,1.69,s*.7],.015,iron)}p.block([2.75,1.92,0],[1.2,.02,.5],g,[0,0,-.1])
    k.pad([3.5,1.4,0],[.06,.66,1.22],g,[],.03);for(let i=0;i<13;i++)p.block([3.535,1.4,-.48+i*.08],[.02,.5,.04],black);for(let i=0;i<3;i++)p.block([3.55,1.24+i*.16,0],[.012,.025,1.02],g)
    cab(k,p,g,{x0:.62,x1:2.05,y0:1.0,y1:1.98,y2:2.66,w:1.1,rake:.2,door:[1.02,1.92]});for(const s of [-1,1])p.block([.82,2.27,s*1.103],[.24,.36,.008],glass)
    // Bed with the turning ring
    p.block([-1.9,1.14,0],[3.3,.06,2.2],g);for(const s of [-1,1]){p.block([-1.9,1.17,s*1.1],[3.3,.14,.03],g);rivets([-3.4,1.17,s*1.115],[-.4,1.17,s*1.115],[0,0,s],.2,.012,g)}for(let i=0;i<14;i++)p.block([-3.4+i*.23,1.175,0],[.03,.01,2.1],g);crisp([[1.17,.78],[1.27,.78],[1.27,.72],[1.34,.72],[1.34,.76],[1.46,.76],[1.46,0]],g,{centre:[-2.3,0,0],turn:up,n:44});for(let i=0;i<20;i++){const a=i/20*Math.PI*2;hex([-2.3+Math.cos(a)*.75,1.27,Math.sin(a)*.75],[0,1,0],.016,iron)}
    for(const s of [-1,1])tube([[-3.6,1.0,s*.8],[-3.6,.5,s*.85]],[.05,.05],iron,{n:12});for(const s of [-1,1])crisp([[.0,0],[0,.16],[.03,.17],[.05,.06],[.5,.06],[.5,0]],iron,{centre:[-3.6,0,s*.85],turn:up,n:20})
    // Four rows of ten tubes, the lower two parted in the middle
    at([-2.3,1.46,0],[],()=>{
      for(const s of [-1,1]){p.plate([[.5,0],[.42,.1],[.1,.64],[0,.7],[-.45,.7],[-.6,.6],[-.85,.1],[-.9,0]],s*.8,.05,g,[[[.24,.1],[.0,.48],[-.4,.48],[-.62,.1]]]);rivets([.42,.05,s*.826],[-.8,.05,s*.826],[0,0,s],.16,.013,iron);at([-.35,.62,s*.826],[0,-s*Math.PI/2,0],()=>{crisp([[0,.1],[.04,.1],[.05,.07],[.05,0]],g,{n:24});crown(.04,.085,6,.012,iron)});tube([[.6,.06,s*.5],[.95,1.1,s*.5]],[.05,.035],steel,{n:14});tube([[-.1,.05,s*.5],[.2,.5,s*.5]],[.03,.03],steel,{n:10})}
      k.pad([-.1,.38,.98],[.36,.3,.22],g,[],.02);hand([-.2,.36,1.12],.15,'z',{s:1,spokes:5});hand([.1,.3,1.12],.12,'z',{s:1,spokes:4});p.kit.panorama([-.1,.6,1.0]);p.seat([-.75,.2,1.05],[-.5,.05,.75])
      at([-.35,.62,0],[0,0,.38],()=>{
        for(let r=0;r<4;r++)for(let c=0;c<10;c++){const y=.12+r*.155,z=-.72+c*.16
          turned([[-.75,.061],[-.75,.071],[2.25,.071],[2.25,.061],[-.75,.061]],g,{centre:[0,y,z],n:14});turned([[2.17,.071],[2.17,.076],[2.21,.076],[2.21,.071]],g,{centre:[0,y,z],n:12})
          if((r+c)%3)k.flies(()=>{k.muzzle([2.24,y,z],.122,'rocket');turned([[1.98,.058],[2.12,.052],[2.2,.03],[2.24,.012],[2.245,0]],P('#74785c'),{centre:[0,y,z],n:12})});else turned([[2.0,0],[2.0,.061]],black,{centre:[0,y,z],n:10});crisp([[-.752,.058],[-.7,.04],[-.7,0]],iron,{centre:[0,y,z],n:10})
        }
        for(const x of [-.6,-.2,.7,1.55,2.05]){for(const s of [-1,1])p.block([x,.35,s*.83],[.06,.7,.03],g);for(const y of [.0,.7])p.block([x,y,0],[.06,.03,1.69],g);for(const s of [-1,1])for(const y of [.06,.35,.64])hex([x,y,s*.846],[0,0,s],.014,iron)}
        for(const s of [-1,1])p.block([.7,-.04,s*.5],[2.9,.08,.07],g)
      })
    })
    return .75
  },
  'de-k5':({k,p})=>{
    const {at,bar,box,loft,tube}=k,{rivets,hex,crown,crisp,hand,sheet,circle}=p.kit,g=grey,H=4.0,X=-4.2,top=[[13,2.25],[10.4,2.25],[9.7,3.05],[-1.5,3.15],[-2.6,H+.28],[-5.6,H+.28],[-6.8,3.15],[-9.4,3.05],[-10.2,2.25],[-13,2.25]]
    track(k,p,-13.6,13.6,.72);bogie(k,p,g,-12.2,6,1.35,.72,.47);bogie(k,p,g,5.4,6,1.35,.72,.47)
    // A deep girder of riveted plates between two bogies carries the gun, the trunnions lie behind its middle
    for(const s of [-1,1]){
      wall(k,p,g,[[13,1.6],...top,[-13,1.6],[-5.3,1.6],[-4.5,1.05],[3.4,1.05],[4.2,1.6]],s*1,.1,{xs:[-11.6,-8.4,-7.2,-5.9,1.4,4.3,5.9,7.4,8.9,11.6],low:1.6,top:along(top),lip:.26,step:.24,r:.024});for(const x of [-3,-1.4,.0,2.6])p.block([x,2.05,s*1.08],[.05,1.9,.07],g)
      at([X,H,s*1.05],[0,-s*Math.PI/2,0],()=>{crisp([[0,.52],[.07,.52],[.07,.4],[.16,.36],[.16,.2],[.2,.18],[.2,0]],g,{n:40});crown(.07,.46,14,.03,iron)})
      // Walks at the back with their railings, ladders, boxes
      box([-9.6,3.12,s*1.44],[6.2,.05,.8],iron);p.railing(-12.6,-6.6,3.14,s*1.8,7,.95,.02);for(let i=0;i<7;i++)loft([-.03,.03].map(d=>[[-12.5+i*.98+d,3.09,s*1.06],[-12.5+i*.98+d,3.09,s*1.8],[-12.5+i*.98+d,3.01,s*1.8],[-12.5+i*.98+d,2.6,s*1.06]]),g);for(let i=0;i<20;i++)p.block([-12.6+i*.31,3.15,s*1.44],[.03,.012,.76],g)
      ladder(k,-6.2,.35,3.12,s*1.62,s);for(const x of [-1.8,3.0])k.pad([x,1.75,s*1.2],[.8,.55,.3],g,[],.04);hand([-7.2,3.75,s*1.3],.24,'z',{s,spokes:6});bar([-7.2,3.75,s*.9],[-7.2,3.75,s*1.3],.03,iron);k.pad([-7.2,3.5,s*.95],[.4,.75,.2],g,[],.04)
    }
    for(const x of [12.7,-12.7])p.block([x,1.92,0],[.5,.62,2],g);for(const x of [9,5,1,-7.6])p.block([x,2.2,0],[.3,1.3,1.95],g);loft([[-1.4,3.05],[9.7,2.98]].map(([x,y])=>[[x,y,-.97],[x,y,.97],[x,y+.03,.97],[x,y+.03,-.97]]),g);for(const [x0,x1,y] of [[10.35,13,2.2],[-13,-10.2,2.2],[-13,-6.8,3.08]])p.block([(x0+x1)/2,y,0],[x1-x0,.04,1.94],g);for(let i=0;i<9;i++)p.block([-.8+i*1.25,3.1-i*.009,0],[.05,.04,1.8],g);for(const s of [-1,1])for(const x of [-12.6,-11])bar([x,2.2,s*.8],[x,3.08,s*.8],.05,g,.05,8);buffers(k,p,12.95,1.85,.72,1,g);buffers(k,p,-12.95,1.85,.72,-1,g)
    at([X,H,0],[0,0,.5],()=>{
      const b=-4.2
      k.slides(1,()=>{
        p.barrel([[b,.52],[b+.2,.55],[b+1.2,.55],[b+1.2,.52],[b+4.5,.51],[b+4.5,.45],[b+6.4,.43],[b+6.4,.4],[b+9,.375],[b+9,.36],[b+15,.29],[b+15,.275],[b+21.1,.225],[b+21.1,.25],[b+21.5,.25],[b+21.54,.235]],.283,g,44,undefined,12)
        k.pad([b-.35,0,0],[1.1,1.2,1.2],g,[],.12);k.pad([b-.42,.0,.08],[.44,.62,1.62],steel,[],.05);crisp([[b-.905,0],[b-.89,.22],[b-.9,.26]],black,{n:28});for(const s of [-1,1])for(const y of [-.45,.45])hex([b-.9,y,s*.45],[-1,0,0],.05,iron,.05);bar([b-.42,.0,.9],[b-.42,.0,1.15],.05,iron);tube([[b-.42,0,1.1],[b-.7,.25,1.14],[b-.85,.55,1.16]],[.045,.04,.045],iron,{n:8})
      })
      loft([[-3,.42,.5],[2,.42,.5],[2.4,.28,.42]].map(([x,h,w])=>[[x,-.53,-w],[x,-.53,w],[x,-.53-h,w],[x,-.6-h,w*.7],[x,-.6-h,-w*.7],[x,-.53-h,-w]]),g);for(const s of [-1,1]){rivets([-2.9,-.68,s*.5],[1.9,-.68,s*.5],[0,0,s],.2,.022,g)
        const cyl=(y,z,r,x0,x1)=>{crisp([[x0-.08,0],[x0,r],[x1-.2,r],[x1-.2,r*1.14],[x1,r*1.14],[x1+.03,r*.8],[x1+.03,0]],g,{centre:[0,y,z],n:26});crown(x1+.03,r*.6,6,.02,iron,1,[y,z]);bar([x1,y,z],[x1+.35,y,z],r*.36,steel,r*.36,14)}
        cyl(.72,s*.3,.17,-3,2.6);cyl(-.95,s*.28,.13,-2.4,1.8)}for(const x of [-1.8,.1,1.9]){k.pad([x,.62,0],[.2,.34,.95],g,[],.04)}
      bar([0,0,-1],[0,0,1],.2,steel,.2,22);const c=Array.from({length:40},(_,i)=>{const a=-2.8+i/39*1.2,f=1.9+(i%2?0:.04);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.1,-.06],[],()=>sheet([...c,...circle(1.7,14,0,0,-2.8,-1.6).toReversed()],.12,iron))
    })
    // Crane for the shells, with two on their rests
    tube([[-12.6,3.1,-.6],[-12.6,5.1,-.6],[-12.4,5.4,-.55],[-10.8,5.7,-.1]],[.08,.07,.06,.045],g,{n:14,steps:3});bar([-12.6,4.3,-.6],[-11.5,5.55,-.3],.03,iron);bar([-10.85,5.68,-.11],[-10.85,4.35,-.11],.012,iron,.012,7);tube([[-10.85,4.35,-.11],[-10.77,4.25,-.11],[-10.85,4.15,-.11],[-10.93,4.22,-.11]],[.024,.024,.02,.012],iron,{n:8});hand([-12.6,3.9,-.9],.17,'z',{s:-1});bar([-12.6,3.9,-.6],[-12.6,3.9,-.9],.03,iron)
    k.stays(()=>{for(const z of [-.45,.45]){at([-11.6,3.38,z],[],()=>p.kit.shell(.283,1.25));for(const x of [-11.4,-10.7])p.block([x,3.17,z],[.1,.13,.4],oak)}});return .2
  },
  'de-dora':({k,p})=>{
    const {at,box,bar,loft,tube}=k,{rivets,hex,crown,crisp,sheet,circle}=p.kit,g=grey,H=7.9,top=[[20.5,2.5],[15,3.4],[8,3.4],[3,5.6],[1.8,H+.8],[-1.8,H+.8],[-4,5.6],[-8,4.4],[-20.5,4.4]];for(const s of [-1,1])track(k,p,-21,21,.72,s*2.4,1.2)
    // Two double tracks carry it: ten axles in each of the four trucks
    for(const s of [-1,1])for(const x of [-18.9,3.6])bogie(k,p,g,x,10,1.7,.72,.47,s*2.4,true)
    for(const s of [-1,1]){
      wall(k,p,g,[[20.5,1.5],...top,[-20.5,1.5]],s*2.45,.3,{xs:[...Array.from({length:7},(_,i)=>-19.6+i*1.8),-6.6,-5,-3.4,3.4,5,6.6,8.4,10.2,12,13.8,15.6,17.4,19.2],low:1.5,top:along(top),lip:.6,step:.6,r:.045})
      at([0,H,s*2.6],[0,-s*Math.PI/2,0],()=>{crisp([[0,1.15],[.12,1.15],[.12,.9],[.3,.82],[.3,.45],[.4,.42],[.4,0]],g,{n:44});crown(.12,1.03,18,.06,iron)})
      box([-13,4.45,s*3.35],[14.5,.08,1.4],iron);for(let i=0;i<30;i++)p.block([-20+i*.48,4.5,s*3.35],[.05,.02,1.36],g);p.railing(-20.1,-5.9,4.5,s*4.02,12,1.1,.03);for(let i=0;i<10;i++)loft([-.05,.05].map(d=>[[-19.8+i*1.5+d,4.4,s*2.62],[-19.8+i*1.5+d,4.4,s*4],[-19.8+i*1.5+d,4.28,s*4],[-19.8+i*1.5+d,3.6,s*2.62]]),g)
      // Stairs up to the walk beside the gun, and the walk with its railing
      for(let i=0;i<9;i++)p.block([8.0-i*.42,3.5+i*.24,s*2.95],[.4,.05,.8],iron);tube([[8.2,3.4,s*3.35],[4.3,5.65,s*3.35]],[.05,.05],iron,{n:8});tube([[8.2,4.5,s*3.35],[4.3,6.75,s*3.35]],[.03,.03],iron,{n:8});for(let i=0;i<4;i++)bar([8.0-i*1.15,3.5+i*.66,s*3.35],[8.0-i*1.15,4.6+i*.66,s*3.35],.028,iron,.028,8);box([11.8,3.44,s*3.0],[7.4,.07,.9],iron);p.railing(8.4,15.3,3.48,s*3.42,7,1.1,.028);ladder(k,16.2,.6,3.4,s*2.9,s,.5);ladder(k,-5.2,.6,4.4,s*3.7,s,.6)
      // Gantry with the cranes that lift shell and charge to the breech
      for(const x of [-19,-15.5]){loft([[4.4,.2],[8.6,.15]].map(([y,w])=>[[x-w,y,s*2-w],[x+w,y,s*2-w],[x+w,y,s*2+w],[x-w,y,s*2+w]]),g);for(const q of [-.21,.21])rivets([x+q*.6,4.6,s*(2.2)],[x+q*.45,8.4,s*2.16],[0,0,s],.4,.03,g)}for(const y of [4.6,6.5])for(const o of [0,1])bar([o?-19:-15.5,y,s*2],[o?-15.5:-19,y+1.9,s*2],.05,g,.05,8);loft([-19.5,-15].map(x=>[[x,8.55,s*2-.16],[x,8.55,s*2+.16],[x,8.9,s*2+.16],[x,8.9,s*2-.16]]),g);k.pad([-9.3,5.0,s*1.55],[1.6,1.1,1.1],g,[],.06)
    }
    p.block([-17.2,8.98,0],[.7,.16,4.6],g);for(const q of [-.32,.32])p.block([-17.2+q,9.1,0],[.06,.3,4.6],g);k.pad([-17.2,9.25,1.1],[1.1,.6,.9],g,[],.06);crisp([[-.4,0],[-.4,.24],[.4,.24],[.4,0]],iron,{centre:[-17.2,8.75,1.1],turn:[0,Math.PI/2,0],n:24});for(const o of [-.1,.1])bar([-17.2+o,8.7,1.1],[-17.2,6.6,1.1],.02,iron,.02,7);tube([[-17.2,6.6,1.1],[-17.05,6.4,1.1],[-17.2,6.2,1.1],[-17.35,6.35,1.1]],[.06,.06,.05,.025],iron,{n:8})
    for(const x of [20.2,-20.2])p.block([x,2.2,0],[.5,1.3,4.9],g);for(const x of [13,-6,-12])p.block([x,3,0],[.8,1.2,4.6],g);loft([[8.1,3.3],[15,3.3],[20.4,2.42]].map(([x,y])=>[[x,y,-2.3],[x,y,2.3],[x,y+.06,2.3],[x,y+.06,-2.3]]),g);for(let i=0;i<8;i++)p.block([9+i*1.4,3.39-(i>4?(i-4.3)*.225:0),0],[.1,.07,4.5],g);box([-13,4.4,0],[14.6,.14,4.6],iron);for(const s of [-1,1])for(const x of [20.4,-20.4])at([0,0,s*2.4],[],()=>buffers(k,p,x,1.75,.72,Math.sign(x),g))
    at([0,H,0],[0,0,.62],()=>{
      const b=-7.6,L=32.48
      k.slides(2.4,()=>{
        p.barrel([[b,1.4],[b+.3,1.5],[b+2.6,1.5],[b+2.6,1.43],[b+8,1.43],[b+8,1.25],[b+12,1.18],[b+12,1.12],[b+16,1.05],[b+16,.96],[b+26,.74],[b+26,.7],[b+L-.7,.64],[b+L-.7,.72],[b+L-.05,.72],[b+L,.68]],.8,g,56,undefined,48);crown(b+8.001,1.34,24,.05,iron)
        k.pad([b-.6,0,0],[2.6,3.1,3.1],g,[],.25);k.pad([b-.8,.05,.15],[1.1,1.7,4.1],steel,[],.1);crisp([[b-1.91,0],[b-1.88,.55],[b-1.9,.62]],black,{n:36});for(const s of [-1,1])for(const y of [-1.2,1.2])hex([b-1.9,y,s*1.2],[-1,0,0],.12,iron,.1)
      })
      loft([[-5,.85,1.3],[3.6,.85,1.3],[4.6,.5,1.1]].map(([x,h,w])=>[[x,-1.45,-w],[x,-1.45,w],[x,-1.45-h,w],[x,-1.65-h,w*.7],[x,-1.65-h,-w*.7],[x,-1.45-h,-w]]),g);for(const s of [-1,1]){rivets([-4.8,-1.7,s*1.3],[3.4,-1.7,s*1.3],[0,0,s],.4,.05,g);for(const y of [-1.75,1.78]){const x1=4.6;crisp([[-5.2,0],[-5,.36],[x1-.4,.36],[x1-.4,.42],[x1,.42],[x1+.06,.3],[x1+.06,0]],g,{centre:[0,y,s*.8],n:28});crown(x1+.06,.24,8,.035,iron,1,[y,s*.8]);bar([x1,y,s*.8],[x1+.8,y,s*.8],.13,steel,.13,16)}}for(const x of [-3.6,0,3.4])k.pad([x,1.5,0],[.4,.7,2.5],g,[],.08);bar([0,0,-2.4],[0,0,2.4],.5,steel,.5,28)
      const c=Array.from({length:50},(_,i)=>{const a=-2.8+i/49*1.15,f=4.1+(i%2?0:.09);return [Math.cos(a)*f,Math.sin(a)*f]});at([0,-.2,-.2],[],()=>sheet([...c,...circle(3.7,16,0,0,-2.8,-1.65).toReversed()],.4,iron))
    })
    k.stays(()=>{for(let i=0;i<2;i++){at([-14.8,4.98,-1+i*1.5],[],()=>p.kit.shell(.8,3.6));for(const x of [-14.2,-12.4])p.block([x,4.55,-1+i*1.5],[.25,.2,.95],oak)}crisp([[0,0],[0,.4],[.06,.42],[.06,.38],[2.2,.38],[2.25,.3],[2.25,0]],brass,{centre:[-19,4.88,.2],n:30})});return .11
  }
}
