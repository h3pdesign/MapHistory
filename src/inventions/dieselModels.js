import {across,black,brass,copper,drum,iron,place,steel,upright} from './tools.js'
import {railKit} from '../trains/parts.js'
import {motors} from '../trains/motors.js'

// Teaching models after the plates in public/specials. Dimensions and motion
// are illustrative. Open fronts expose the moving parts of the sections.
const paint=['#34635e','enamel'],red=['#9d362c','enamel'],blue=['#365579','enamel'],ivory=['#e1d7bc','paint']
const pi=Math.PI,sides=[-1,1]
function around(n,draw){
  for(let i=0;i<n;i++){const a=i*2*pi/n;draw(Math.cos(a),Math.sin(a),a)}
}
function bolts(k,x,y,z,r,n=8){
  around(n,(a,b)=>upright(k,drum(y,y+.018,.013),steel,[x+r*a,0,z+r*b],6))
}
function wheel(k,x,y,z,r,colour=red){
  k.moves(t=>place(x,y,z,[0,0,-t*3]),()=>{
    across(k,[[-.1,.88],[-.1,1],[.1,1],[.1,.88],[-.1,.88]].map(([d,w])=>[d*r,w*r]),steel,[0,0,0],52)
    across(k,drum(-r*.16,r*.16,r*.19),colour)
    around(8,(a,b)=>k.bar([0,0,0],[r*.92*a,r*.92*b,0],r*.075,colour,r*.045))
    across(k,drum(r*.16,r*.185,r*.11),brass)
  })
}
// Crank pin and little end share a rigid rod of length l.
function crank(k,y,r,l,h,w,phase=0){
  const angle=t=>3*t+phase,dx=t=>r*Math.sin(angle(t)),rise=t=>Math.sqrt(l*l-dx(t)**2)
  k.moves(t=>place(0,y,0,[0,0,-angle(t)]),()=>{
    for(const s of sides){
      k.bar([0,-r*.55,s*.054],[0,r,s*.054],.052,iron,.033)
      across(k,drum(.06*s,.15*s,.033),steel)
    }
    across(k,drum(-.06,.06,.025),brass,[0,r,0])
  })
  k.moves(t=>place(dx(t),y+r*Math.cos(angle(t)),0,[0,0,Math.asin(dx(t)/l)]),()=>{
    k.bar([0,0,0],[0,l,0],.029,steel,.018)
    for(const a of [0,l]){across(k,drum(-.035,.035,.044),iron,[0,a,0]);across(k,drum(.035,.044,.024),brass,[0,a,0])}
  })
  k.moves(t=>place(0,y+r*Math.cos(angle(t))+rise(t),0),()=>{
    upright(k,drum(0,h,.024),steel)
    upright(k,drum(h-.052,h+.05,w),steel)
    for(let i=0;i<3;i++)upright(k,drum(h+i*.016,h+i*.016+.006,w+.002),iron)
  })
}
// Half-shell facing the visitor, with a machined lip at either end.
function jacket(k,y,h,r,colour){
  for(let i=0;i<18;i++){
    const a=pi*(i+.5)/18
    k.box([r*Math.cos(a),y+h/2,-r*Math.sin(a)],[r*.19,h,.024],colour,[0,a-pi/2,0])
  }
  for(const d of [y,y+h])upright(k,[[d,r-.016],[d,r+.028],[d+.025,r+.028],[d+.025,r-.016],[d,r-.016]],colour)
}
function stationary(k,id){
  const plan=id==='diesel-1893',ship=id==='selandia',width=plan?1.26:.78
  k.pad([0,.045,0],[width,.09,.69],iron)
  k.wedge([-width*.49,width*.49,.32],.09,[-width*.46,width*.46,.27],.15,paint,.03)
  const frame=(x,r)=>{
    for(const s of sides)for(const d of sides){
      const a=[x+s*r,.15,.23*d],b=[x+s*r*.69,1.15,.095*d]
      k.bar(a,b,.042,paint,.026)
      k.box(a,[.11,.05,.115],iron)
      upright(k,drum(.175,.195,.014),brass,[x+s*r,0,.26*d],6)
    }
  }
  if(plan){
    k.at([0,.34,0],[0,pi/2,0],()=>wheel(k,0,0,.72,.33))
    for(const s of sides){
      for(const [a,b] of [[.135,.24],[.49,.73]])k.turned(drum(a*s,b*s,.027),steel,{centre:[0,.34,0]})
      k.box([s*.56,.23,0],[.1,.2,.29],paint)
      k.turned(drum(-.054,.054,.074),iron,{centre:[s*.56,.34,0]})
    }
  }else{
    across(k,drum(-.42,-.125,.042),steel,[0,.34,0])
    across(k,drum(.125,.48,.042),steel,[0,.34,0])
    k.pad([0,.205,.405],[.19,.25,.13],paint)
    across(k,drum(.33,.46,.075),iron,[0,.34,0])
    if(!ship)wheel(k,0,.34,-.42,.335)
    else across(k,drum(.46,.51,.115),steel,[0,.34,0])
  }
  for(const i of plan?[-1,0,1]:[0]){
    const x=i*.37,r=plan?(i?.113:.183):.17
    frame(x,plan?(i?.126:.205):.287)
    k.at([x,0,0],[0,plan?pi/2:0,0],()=>crank(k,.34,.128,.601,.449,r-.033,i*pi))
    if(plan&&i||id==='diesel-1897')upright(k,drum(1.12,1.66,r),paint,[x,0,0])
    else jacket(k,1.12,.54,r,paint)
    for(const h of [1.1,1.63])upright(k,drum(h,h+.05,r+.024),iron,[x,0,0])
    bolts(k,x,1.68,0,r)
    upright(k,drum(1.68,1.725,r*.68),paint,[x,0,0])
    upright(k,[[1.71,.045],[1.76,.045],[1.78,.022],[1.88,.022],[1.88,0]],brass,[x,0,0])
    if(plan&&i)k.tube([[x,1.8,0],[x,1.89,0],[.19*i,1.97,0],[0,1.98,0]],.04,iron)
  }
  if(plan){
    upright(k,[[1.89,.049],[1.95,.05],[2.065,.205],[2.09,.205],[2.09,.19],[2.06,.19],[1.95,.038]],copper)
    k.bar([-.54,.34,0],[-.54,1.57,0],.013,steel)
    k.bar([-.54,1.53,0],[-.36,1.53,0],.022,brass)
    k.moves(t=>place(-.54,1.48,0,[0,t*3]),()=>{
      for(const s of sides){
        const p=[s*.087,-.1,0]
        for(const y of [0,-.2])k.bar([0,y,0],p,.008,steel)
        k.ball(p,[.031,.031,.031],brass)
      }
    })
    return
  }
  // Camshaft, pushrods, valve stems and rockers. Ahead and astern cams on the marine engine.
  const base=ship?1.2:.49
  across(k,drum(-.2,.19,.028),steel,[.255,base,0])
  k.bar([.255,base,0],[.135,base,0],.042,paint)
  for(const z of [-.077,.077]){
    k.bar([.091,1.66,z],[.091,1.866,z],.022,paint)
    across(k,drum(-.029,.029,.026),brass,[.091,1.866,z])
    const a=t=>1.5*t+z*24,lift=t=>.018*(1+Math.cos(a(t)))
    k.moves(t=>place(.255,base,z,[0,0,a(t)]),()=>{
      across(k,drum(-.015,.015,.048),iron,[0,.018,0])
      if(ship)across(k,drum(.02,.044,.048),steel,[0,-.018,0])
    })
    k.moves(t=>place(.255,lift(t),z),()=>k.bar([0,base+.03,0],[-.022,1.848,0],.009,steel))
    k.moves(t=>place(.091,1.866,z,[0,0,(lift(t)-.018)/.142]),()=>k.bar([-.132,0,0],[.142,0,0],.018,iron))
    k.moves(t=>place(-.041,-lift(t)*.93,z),()=>upright(k,drum(1.715,1.883,.014),steel))
  }
  k.tube([[-.1,1.64,0],[-.29,1.64,0],[-.31,1.55,0],[-.31,1.19,0]],.045,iron)
  for(let i=0;i<8;i++)upright(k,drum(1.19+i*.045,1.2+i*.045,.049),steel,[-.31,0,0])
  k.tube([[0,1.83,0],[0,1.92,-.1],[.2,1.9,-.215],[.2,.39,-.216],[0,.34,-.23]],.012,copper)
  for(const s of ship?sides:[1]){
    const h=ship?(s>0?1.54:1.04):.17
    k.box([s*.305,h,0],[.31,.026,.46],paint)
    for(const z of [-.2,.2]){
      k.bar([s*.455,h,z],[s*.455,h+.27,z],.008,iron)
      k.bar([s*.432,h,z],[s*.18,h-.145,z*.63],.012,steel)
    }
    for(const dh of [.13,.26])k.bar([s*.455,h+dh,-.2],[s*.455,h+dh,.2],.009,iron)
  }
  if(!ship){
    for(const z of [-.12,.12])k.bar([.375,.17,z],[.375,1.62,z],.009,iron)
    for(let i=0;i<12;i++)k.bar([.375,.22+i*.121,-.12],[.375,.22+i*.121,.12],.009,iron)
    k.bar([.375,1.62,0],[.145,1.62,0],.018,iron)
  }
}

function packard(k){
  k.at([0,.98,0],[],()=>{
    across(k,[[-.39,0],[-.39,.19],[-.26,.24],[-.19,.315],[.135,.315],[.21,.26],[.3,.15],[.3,0]],iron,[0,0,0],54)
    for(const z of [-.16,.11])across(k,drum(z,z+.026,.335),steel)
    around(9,(a,b,angle)=>k.at([0,0,0],[0,0,angle],()=>{
      upright(k,[[.28,0],[.28,.116],[.34,.116],[.36,.096],[.715,.115],[.745,.13],[.792,.13],[.792,0]],iron)
      for(let i=0;i<17;i++){
        const y=.368+.023*i
        upright(k,drum(y,y+.009,.123+.0013*i),steel,[0,0,0],20)
      }
      k.pad([0,.82,0],[.21,.107,.276],black,[],.035)
      k.pad([0,.878,.027],[.158,.048,.193],iron)
      for(const s of sides){
        k.bar([s*.048,.291,-.16],[s*.071,.83,-.158],.011,steel)
        upright(k,drum(.866,.888,.012),brass,[s*.072,0,-.078],6)
      }
      k.tube([[0,.749,.08],[0,.749,.215],[0,.65,.262],[0,.42,.252],[0,.2,.17]],.039,iron)
      k.tube([[0,.3,-.24],[.08,.46,-.22],[.1,.787,-.19],[.04,.843,-.086]],.009,copper)
      across(k,drum(.195,.22,.015),brass,[0,.246,0],6)
    }))
    for(const s of sides)k.ring([0,0,s*.105],.808,.014,steel,[],72)
    across(k,drum(-.44,-.38,.135),steel)
    k.moves(t=>place(0,0,0,[0,0,-t*5]),()=>{
      across(k,[[.27,0],[.27,.079],[.37,.079],[.38,.146],[.414,.146],[.42,.057],[.5,.044],[.515,0]],steel)
      around(8,(a,b)=>across(k,drum(.41,.44,.014),brass,[.114*a,.114*b,0],6))
    })
  })
}

function pump(k){
  k.pad([0,.048,0],[.86,.096,.68],iron)
  for(const z of [-.24,.24])k.at([0,0,z],[],()=>k.wedge([-.32,.32,.052],.092,[-.11,.11,.052],.3,paint,.02))
  across(k,drum(-.31,.31,.06),steel,[0,.259,0])
  // Eccentric, roller follower and return spring
  k.moves(t=>place(0,.259,0,[0,0,3*t]),()=>across(k,drum(-.128,.128,.145),iron,[0,.055,0]))
  const y=t=>.259+.055*Math.cos(3*t)+Math.sqrt(.2**2-(.055*Math.sin(3*t))**2)
  k.moves(t=>place(0,y(t),0,[0,0,-7.9*t]),()=>{
    across(k,drum(-.093,.093,.055),steel)
    across(k,drum(.093,.108,.023),brass)
  })
  k.moves(t=>place(0,y(t),0),()=>{
    upright(k,drum(.048,.092,.158),steel)
    upright(k,drum(.08,.967,.057),brass)
    // Metering helix on the plunger
    k.tube(Array.from({length:28},(_,i)=>[.056*Math.cos(i*.22),.788+.004*i,.056*Math.sin(i*.22)]),.009,iron,{steps:2,n:7,across:[0,1,0]})
  })
  k.moves(t=>place(0,.916,0).scale({x:1,y:.824-y(t),z:1}),()=>{
    k.tube(Array.from({length:103},(_,i)=>[.115*Math.sin(i*.37),-i/102,.115*Math.cos(i*.37)]),Array(103).fill([.014,.033]),steel,{n:8,steps:1,across:[0,1,0]})
  })
  for(const s of sides){
    k.bar([s*.304,.09,-.12],[s*.206,.955,-.12],.033,paint)
    k.bar([s*.18,1.34,0],[s*.398,1.34,0],.066,copper)
    k.bar([s*.31,1.34,0],[s*.36,1.34,0],.088,brass,.088,6)
    k.bar([s*.06,1.34,0],[s*.21,1.34,0],.022,black)
    k.box([s*.131,1.28,0],[.129,.666,.244],paint)
  }
  k.box([0,.923,-.062],[.56,.055,.21],iron)
  k.box([0,.998,.19],[1,.09,.062],steel)
  for(let i=-8;i<=8;i++)k.box([i*.053,.998,.146],[.024,.09,.031],brass)
  upright(k,drum(.934,1.056,.139),brass)
  upright(k,drum(1.605,1.665,.223),iron)
  bolts(k,0,1.665,0,.187)
  upright(k,drum(1.665,1.778,.13),brass,[0,0,0],6)
  upright(k,drum(1.778,1.945,.065),steel)
  upright(k,drum(1.945,1.952,.04),black)
}

function rail(k){
  // Tank, filter and cam-driven high-pressure pump at the supply end.
  k.pad([-.88,.26,-.04],[.48,.52,.436],paint,[],.05)
  for(const x of [-1.028,-.732])k.pad([x,.261,-.04],[.041,.53,.45],iron)
  upright(k,drum(.51,.57,.073),steel,[-.91,0,-.051])
  k.bar([-.8,.45,0],[-.51,.45,0],.021,copper)
  upright(k,drum(.22,.526,.081),ivory,[-.561,0,0])
  for(const h of [.22,.48])upright(k,drum(h,h+.05,.093),iron,[-.561,0,0])
  k.pad([-.37,.56,0],[.256,.259,.26],steel)
  wheel(k,-.37,.556,.162,.148,black)
  upright(k,drum(.68,.791,.067),brass,[-.37,0,0],6)
  k.tube([[-.37,.774,0],[-.37,1.115,0],[-.331,1.152,0],[-.18,1.152,0]],.02,steel)
  k.turned(drum(-.213,1.095,.056),steel,{centre:[0,1.152,0]})
  for(const x of [-.215,1.1])k.turned(drum(-.04,.04,.076),brass,{centre:[x,1.152,0],n:6})
  for(const x of [-.182,1.068]){
    k.bar([x,.124,-.255],[x,1.15,-.255],.018,iron)
    k.bar([x,1.15,-.255],[x,1.15,0],.018,iron)
  }
  k.bar([-.802,.082,-.195],[-.213,.082,-.239],.029,iron)
  k.pad([.452,.127,-.256],[1.37,.25,.25],iron)
  for(let i=0;i<12;i++)k.box([-.144+i*.108,.134,-.126],[.029,.184,.023],steel)
  for(let i=0;i<4;i++){
    const x=-.063+i*.34
    k.at([x,0,0],[],()=>{
      upright(k,drum(1.046,1.118,.049),brass,[0,0,0],6)
      k.tube([[0,1.066,0],[0,.985,0],[0,.962,.16],[0,.859,.16]],.016,steel,{across:[1,0,0]})
      upright(k,[[.326,0],[.326,.014],[.397,.03],[.497,.03],[.513,.053],[.686,.053],[.711,.068],[.785,.068],[.785,0]],steel,[0,0,.16])
      upright(k,drum(.747,.867,.075),blue,[0,0,.16])
      upright(k,drum(.861,.903,.047),brass,[0,0,.16],6)
      k.tube([[0,.804,.16],[.09,.801,.074],[.09,.63,-.21],[.09,.207,-.21]],.013,black)
      k.moves(t=>place(0,.326,.16,[],Math.sin(5*t-i*pi/2)>.78?1:.0001),()=>{
        around(6,(a,b)=>k.bar([0,0,0],[a*.072,-.146,b*.072],.003,copper,.009,6))
      })
    })
  }
  k.tube([[1.1,1.15,0],[1.213,1.12,-.1],[1.213,.072,-.276],[.68,.04,-.379],[-.713,.083,-.334],[-.81,.09,-.211]],.016,copper)
}

// Open side like the supplied section. Direct drive below the frame, auxiliary
// engine and compressor at the left, air receiver at the right.
function sulzer(k){
  k.track(-6.3,6.3)
  for(const s of sides){
    k.engine({at:[2.59*s,4.35*s],r:.709,c:.245,spokes:12,gear:false})
    k.buffers(5.18*s,s)
    k.wedge([3.43*s-.823,3.43*s+.823,1.09],1.53,[3.2*s-.594,3.2*s+.594,1.03],2.08,paint,.09)
    k.box([s*4.74,1.724,0],[.8,.414,2.1],paint)
    k.box([s*3.48,3.084,0],[.074,2.91,2.21],paint)
    for(const z of sides){
      k.box([s*3.525,3.63,z*.56],[.046,1.12,.789],black)
      k.lamp(s*5,1.89,z*.78,.116,paint,s)
      k.box([s*3.239,3.12,z*1.127],[.554,2.758,.071],paint)
      k.box([s*3.239,3.63,z*1.172],[.447,1.113,.036],black)
    }
  }
  k.box([0,1.478,0],[10.37,.28,2.34],iron)
  k.pad([0,4.532,0],[7.34,.319,2.37],iron,[],.14)
  k.box([0,3,-1.097],[6.98,2.758,.08],paint)
  for(const x of [-2.7,-1.86,-1.02]){
    upright(k,drum(2.07,3.353,.326),paint,[x,0,0])
    for(const h of [2.089,3.33])upright(k,drum(h,h+.106,.376),iron,[x,0,0])
    k.wedge([x-.406,x+.406,.451],1.598,[x-.26,x+.26,.36],2.136,steel,.064)
    k.tube([[x,3.429,0],[x,3.88,-.03],[x+.249,3.94,0]],.052,copper)
  }
  k.bar([-2.63,3.94,0],[2.143,3.94,0],.055,copper)
  upright(k,[[1.576,.02],[1.64,.369],[1.86,.456],[3.77,.456],[3.92,.369],[4.02,0]],iron,[2.121,0,0])
  for(const h of [1.971,3.53])upright(k,drum(h,h+.093,.47),brass,[2.121,0,0])
  k.turned(drum(-.41,1.001,.386),blue,{centre:[0,2.173,0]})
  k.turned(drum(-.94,.76,.327),paint,{centre:[0,.825,0]})
  for(const z of sides)k.moves(d=>{
    const a=-d/.709+(z>0?0:-pi/2)
    return place(.245*Math.cos(a),.709+.245*Math.sin(a),z*.954)
  },()=>{
    k.bar([0,0,0],[2.59,0,0],.052,steel)
    k.bar([0,0,0],[0,0,-.96*z],.085,steel)
    k.bar([0,0,0],[-2.59,0,0],.052,steel)
  })
}

export function dieselModel(id,k){
  switch(id){
    case 'diesel-1893':case 'diesel-1897':case 'selandia':return stationary(k,id)
    case 'injection-pump':return pump(k)
    case 'packard':return packard(k)
    case 'common-rail':return rail(k)
    case 'sulzer':case 'flying-hamburger':
      return k.at([0,0,0],[],()=>{const kit=railKit(1.435,k.fine,k);if(id==='sulzer')sulzer(kit);else motors.hamburger(kit)},id==='sulzer'?.19:.06)
    default:throw new Error('Unknown diesel model '+id)
  }
}
