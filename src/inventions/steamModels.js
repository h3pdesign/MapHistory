// Working studies after the steam plates. Dimensions and speeds illustrate the
// mechanisms, especially the coupled rods, rather than a particular scale.
import {oak,dark,pale,brass,iron,steel,copper,black,place,stretch,drum,upright,across,arc} from './tools.js'
const pi=Math.PI,{sin,cos}=Math,green=['#23524a','paint'],red=['#992f20','paint'],water=['#408297','paint']
const around=(n,f)=>{for(let i=0;i<n;i++)f(i*2*pi/n,i)}
const pin=(x,y,r,s=2,phase=0)=>t=>[x+r*cos(t*s+phase),y+r*sin(t*s+phase)]
function rod(k,p,q,z,r=.016,look=steel){
  k.moves(t=>{const m=stretch(p(t),q(t));m.elements[14]=z;return m},()=>k.bar([0,0,0],[1,0,0],r,look))
  for(const end of [p,q])k.moves(t=>place(...end(t),z),()=>across(k,drum(-r*1.35,r*1.35,r*1.65),brass,[0,0,0],12))
}
function wheel(k,x,y,z,r,s,look=iron,n=12,width=.09,paddle=false){
  k.moves(t=>place(x,y,z,[0,0,s*t]),()=>{
    const w=width/2
    for(const d of paddle?[-w,w]:[0]){
      const b=paddle?.012:w
      across(k,[[d-b,r*.9],[d-b,r],[d+b,r],[d+b,r*.9],[d-b,r*.9]],look,[0,0,0],40)
      around(n,a=>k.bar([0,0,d],[r*.94*cos(a),r*.94*sin(a),d],r*.054,look,r*.034,8))
    }
    if(paddle)around(n,a=>k.box([r*cos(a),r*sin(a),0],[.16,.024,width+.05],pale,[0,0,a]))
    else across(k,[[-w,r],[-w,r+.009],[w,r+.009],[w,r],[-w,r]],steel,[0,0,0],40)
    across(k,drum(-w-.025,w+.025,r*.18),look)
    across(k,drum(-w-.04,w+.04,r*.105),brass)
  })
}
function vessel(k,x,y,z,h,r,look=copper){
  upright(k,[[0,0],[0,r*.78],[h*.09,r],[h*.76,r],[h*.87,r*.9],[h*.95,r*.63],[h,r*.22],[h,0]],look,[x,y,z])
  for(const a of [.12,.74])k.ring([x,y+a*h,z],r,.016,brass,[pi/2])
  around(16,a=>k.ball([x+r*cos(a),y+.69*h,z+r*sin(a)],.012,iron,{n:8}))
}
function cylinder(k,x,y,z,h,r,look=green){
  upright(k,drum(0,h,r),look,[x,y,z])
  for(const d of [y,y+h]){
    upright(k,drum(-.022,.022,r+.026),iron,[x,d,z])
    around(10,a=>upright(k,drum(-.032,.032,.011),brass,[x+(r+.009)*cos(a),d,z+(r+.009)*sin(a)],6))
  }
  for(const d of [.14,.86])k.ring([x,y+d*h,z],r,.009,brass,[pi/2])
}
function base(k,w,d,look=dark){
  k.pad([0,.045,0],[w,.09,d],look)
  k.box([0,.096,0],[w-.06,.018,d-.06],look===dark?oak:iron)
}
function governor(k,x,y,z){
  upright(k,[[0,0],[0,.06],[.035,.056],[.06,.02],[.45,.012],[.46,0]],brass,[x,y,z])
  k.moves(t=>place(x,y,z,[0,t*6]),()=>{
    for(const s of [-1,1]){
      k.bar([0,.44,0],[s*.14,.21,0],.009,steel)
      k.bar([0,.17,0],[s*.086,.299,0],.009,steel)
      k.ball([s*.14,.21,0],.041,brass)
    }
  })
}
function sphere(k){
  around(3,a=>k.at([0,0,0],[0,a],()=>{
    k.tube([[.75,.04,0],[.62,.06,0],[.51,.36,0],[.47,.53,0]],.04,brass)
    k.ball([.75,.03,0],[.087,.03,.063],brass)
    k.ring([.605,.58,0],.077,.014,brass,[0,pi/2])
  }))
  upright(k,[[.28,0],[.33,.32],[.46,.51],[.64,.58],[.67,.61],[.71,.61],[.73,.56],[.74,0]],copper)
  around(36,a=>k.ball([.61*cos(a),.69,.61*sin(a)],.017,brass,{n:8}))
  for(const s of [-1,1])k.tube([[0,.74,s*.435],[0,1.3,s*.435],[0,1.39,s*.42],[0,1.4,s*.26]],.026,brass,{across:[1,0,0]})
  k.moves(t=>place(0,1.4,0,[0,0,-4*t]),()=>{
    k.ball([0,0,0],.325,copper,{n:36})
    k.ring([0,0,0],.325,.009,brass,[0,pi/2])
    for(const s of [-1,1])k.tube([[0,s*.3,0],[0,s*.45,0],[s*.024,s*.49,0],[s*.175,s*.49,0]],[.036,.028,.022,.016],brass)
  })
}
function papin(k){
  base(k,1.28,.88)
  const x=-.23,y=t=>1.15+.265*sin(2*t)
  k.at([x,.11,0],[-pi/2],()=>arc(k,[.31,.341],[-.82,pi+.82],[0,.97],copper,36))
  for(const h of [.14,1.07])k.ring([x,h,0],.342,.021,brass,[pi/2])
  upright(k,drum(.104,.2,.31),water,[x,0,0])
  for(const a of [-.11,.38]){
    k.bar([a,.104,-.185],[a,1.954,-.185],.021,iron)
    k.bar([a,1.95,-.2],[a,1.95,.05],.023,brass)
    wheel(k,a,1.95,0,.114,-1.7,oak,6,.05)
  }
  k.bar([-.11,2.07,0],[.38,2.07,0],.01,pale)
  k.moves(t=>place(x,y(t),0),()=>{
    upright(k,drum(-.44,-.38,.305),iron)
    k.box([0,-.17,0],[.06,.45,.06],steel)
    k.ring([0,.063,0],.035,.01,brass)
  })
  k.moves(t=>place(.5,1.91-y(t),0),()=>upright(k,[[0,0],[0,.089],[.14,.089],[.18,.042],[.2,0]],iron))
  for(const [a,f] of [[x,t=>y(t)+.09],[.5,t=>2.1-y(t)]])rod(k,t=>[a,f(t)],()=>[a,1.95],0,.009,pale)
  k.box([x+.14,1.09,0],[.3,.026,.067],iron)
}
function savery(k){
  base(k,2.22,1)
  vessel(k,.54,.35,0,.89,.432)
  for(const s of [-1,1])for(const d of [-1,1])k.tube([[.54+s*.37,.13,d*.19],[.54+s*.45,.18,d*.19],[.54+s*.36,.41,d*.19],[.54+s*.3,.56,d*.19]],.029,iron)
  upright(k,[[1.21,.04],[1.44,.04],[1.69,.16],[1.69,.142],[1.44,.025]],brass,[.54,0,0])
  vessel(k,-.4,.51,0,.75,.19)
  k.tube([[.32,1.13,0],[.31,1.375,0],[-.36,1.38,0],[-.4,1.24,0]],.029,copper)
  k.tube([[-.4,.51,0],[-.43,.41,0],[-.84,.41,0],[-.84,.525,0],[-.84,1.66,0],[-.84,1.77,0],[-1.09,1.81,0]],.04,iron,{steps:10})
  k.bar([-.84,.105,0],[-.84,.59,0],.044,iron)
  for(const [x,y] of [[-.84,.24],[-.84,.58],[0,1.39]]){
    k.ball([x,y,0],.068,brass)
    k.moves(t=>place(x,y,.067,[0,0,(x===0?1:-1)*.72*sin(2*t)]),()=>k.bar([0,0,0],[0,.155,0],.016,iron))
  }
}
function beam(k,id){
  const rotary=id==='watt-rotary',early=id==='newcomen',wood=early?oak:green,angle=t=>.215*sin(2*t)
  base(k,2.4,.98)
  for(const z of [-.19,.19]){
    for(const s of [-1,1])k.bar([s*.324,.105,z],[0,1.68,z],.05,wood,.038)
    k.box([0,.87,z],[.4,.055,.065],wood)
  }
  across(k,drum(-.26,.26,.055),brass,[0,1.68,0])
  k.moves(t=>place(0,1.68,0,[0,0,angle(t)]),()=>{
    for(const s of [-1,1]){
      k.box([s*.4,0,0],[.8,.115,.132],wood)
      k.bar([0,.18,0],[s*.8,0,0],.023,iron)
      if(!rotary)arc(k,[.775,.813],[s===1?-.3:pi-.3,s===1?.3:pi+.3],[-.083,.083],wood)
    }
    k.bar([0,0,0],[0,.19,0],.034,brass)
  })
  cylinder(k,-.8,.16,0,.71,.188,early?copper:oak)
  for(const s of [-1,1]){
    if(s===1&&rotary)continue
    k.moves(t=>place(s*.8,1.68+s*.8*angle(t),0),()=>{
      k.bar([0,-1.14,0],[0,0,0],.021,steel)
      for(let i=1;i<=7;i++)k.ring([0,-i*.04,0],.024,.007,iron,[0,i*pi/2],12)
    })
  }
  if(!rotary)cylinder(k,.8,.148,0,.605,.085,brass)
  if(early){
    vessel(k,-.41,.112,.14,.515,.194)
    k.tube([[-.41,.61,.14],[-.44,.7,.27],[-.76,.7,.272],[-.8,.46,.17]],.021,brass)
  }else{
    k.box([-.305,.205,.28],[.49,.21,.369],oak)
    k.box([-.305,.314,.28],[.447,.014,.327],water)
    vessel(k,-.305,.31,.28,.36,.139)
    k.tube([[-.8,.251,.18],[-.72,.24,.385],[-.48,.455,.385],[-.4,.52,.33]],.025,copper)
  }
  if(rotary){
    wheel(k,.8,.714,-.31,.577,2,iron,8)
    k.bar([.8,.714,-.4],[.8,.714,.17],.04,steel)
    k.pad([.8,.385,0],[.24,.56,.14],green)
    const p=pin(.8,.714,.171,2)
    rod(k,p,()=>[.8,.714],.112,.037,iron)
    rod(k,p,t=>[.8*cos(angle(t)),1.68+.8*sin(angle(t))],.171,.024)
    k.moves(t=>place(.8*cos(angle(t)),1.68+.8*sin(angle(t)),0),()=>across(k,drum(-.035,.23,.041),brass))
    governor(k,-.305,.66,.28)
  }
}
function cart(k){
  wheel(k,-.54,.311,0,.302,2,oak,12,.14)
  for(const s of [-1,1]){
    wheel(k,.657,.399,s*.418,.39,1.55,oak)
    k.box([.184,.445,s*.244],[1.845,.084,.085],oak)
    k.bar([-.54,.31,s*.18],[-.54,.78,s*.18],.035,iron)
    cylinder(k,-.54,.65,s*.18,.29,.088,brass)
    k.tube([[-1,.967,0],[-1,1.084,0],[-.595,1.084,s*.18],[-.54,.936,s*.18]],.019,copper)
    const p=pin(-.54,.311,.105,2,s*pi/2)
    rod(k,p,()=>[-.54,.311],s*.127,.027,iron)
    rod(k,p,t=>[-.54,.711+.105*sin(2*t+s*pi/2)],s*.156)
    k.bar([-.45,.47,s*.252],[-1,.573,s*.252],.038,iron)
  }
  k.bar([.657,.399,-.47],[.657,.399,.47],.05,iron)
  k.bar([-.54,.311,-.22],[-.54,.311,.22],.039,iron)
  vessel(k,-1,.215,0,.777,.345)
  k.ring([-1,.575,0],.348,.027,iron,[pi/2])
  for(let i=0;i<9;i++)k.box([-.205+.145*i,.512,0],[.138,.061,.64],oak)
  k.box([.059,.658,0],[.253,.043,.6],pale)
  for(const s of [-1,1])k.box([.059,.589,s*.2],[.16,.128,.05],dark)
  k.bar([-.178,.53,0],[-.178,.802,0],.026,iron)
  k.bar([-.178,.802,-.215],[-.178,.802,.215],.021,iron)
}
function stack(k,x,y,h){
  upright(k,[[0,0],[0,.109],[.07,.073],[h-.08,.067],[h-.03,.091],[h,.091],[h,.057],[h-.1,.057],[h-.1,0]],black,[x,y,0])
  k.ring([x,y+h-.032,0],.087,.008,brass,[pi/2])
}
function locomotive(k,rocket){
  const y=rocket?.365:.29,r=rocket?.356:.281,b=rocket?.719:.745,body=rocket?['#d49823','paint']:iron
  k.turned(drum(-.793,.58,.247),body,{centre:[0,b,0]})
  for(const x of [-.78,-.51,-.246,.048,.329,.568])k.ring([x,b,0],.247,.013,rocket?black:brass,[0,pi/2])
  stack(k,-.68,b+.166,rocket?.962:.81)
  vessel(k,-.145,b+.222,0,.09,.067,brass)
  k.pad([.684,b,0],[.281,.535,.55],rocket?copper:iron)
  for(let i=0;i<7;i++)k.box([.832,b-.18+i*.06,0],[.018,.023,.34],black)
  k.box([0,.447,0],[1.806,.08,.61],dark)
  for(const [x,h] of [[-.54,y],[.576,rocket?.217:y]])k.bar([x,h,-.469],[x,h,.469],.042,steel)
  for(const s of [-1,1]){
    wheel(k,-.54,y,s*.385,r,2,rocket?oak:iron)
    wheel(k,.576,rocket?.217:y,s*.385,rocket?.208:r,rocket?2*r/.208:2,rocket?oak:iron)
    k.box([0,.445,s*.299],[1.815,.088,.046],iron)
    k.box([.576,.335,s*.299],[.127,.236,.062],iron)
    if(rocket){
      k.at([-.54,y,s*.481],[0,0,.47],()=>{
        cylinderAlong(k,.99,0,0,.42,.076,copper)
        const p=pin(0,0,.128,2,s*pi/4),q=t=>[p(t)[0]+Math.sqrt(.62**2-p(t)[1]**2),0]
        rod(k,p,q,0,.022)
        k.moves(t=>place(...q(t),0),()=>k.bar([0,0,0],[.523,0,0],.019,steel))
        k.tube([[1.286,0,0],[1.33,.12,0],[1.33,.15,-s*.304]],.022,brass)
      })
    }else{
      k.bar([-.68,1.093,0],[.524,1.541,0],.014,iron)
      k.bar([.491,.892,s*.12],[.491,1.603,s*.12],.02,iron)
      const p=pin(.576,y,.125,2),q=t=>[.576,1.346+.125*sin(2*t)]
      rod(k,p,q,s*.47,.019)
      k.moves(t=>place(...q(t),0),()=>{
        k.bar([0,0,-.483],[0,0,.483],.026,steel)
        k.bar([0,0,0],[0,-.528,0],.025,brass)
      })
    }
  }
  if(!rocket)k.tube([[-.686,1.134,0],[.32,1.134,0],[.364,.921,0]],.02,copper)
}
function cylinderAlong(k,x,y,z,h,r,look){
  k.at([x,y,z],[0,0,-pi/2],()=>cylinder(k,0,0,0,h,r,look))
}
function clermont(k){
  base(k,2.52,1.03)
  cylinderAlong(k,-1.172,.38,0,.757,.248,copper)
  stack(k,-1.027,.54,1.04)
  cylinder(k,-.096,.18,0,.591,.161,brass)
  k.tube([[-.602,.587,0],[-.583,.871,0],[-.234,.87,0],[-.23,.618,0]],.025,copper)
  for(const s of [-1,1])k.bar([-.096,.115,s*.259],[-.096,1.625,s*.259],.029,iron)
  const p=pin(.304,.415,.187,2),q=t=>[-.096,1.309+.187*sin(2*t)]
  k.moves(t=>place(...q(t),0),()=>{
    k.bar([0,0,0],[0,-.795,0],.023,steel)
    k.bar([0,0,-.303],[0,0,.303],.035,iron)
  })
  wheel(k,.304,.415,0,.21,2,iron,8)
  wheel(k,.854,.651,0,.386,-1.09,iron,12)
  wheel(k,.854,.651,.58,.443,-1.09,oak,10,.285,true)
  for(const [x,y,z] of [[.304,.415,.31],[.854,.651,.765]]){
    k.bar([x,y,-.235],[x,y,z],.04,brass)
    k.bar([x,.11,-.167],[x,y,-.167],.078,green,.063)
  }
  rod(k,p,()=>[.304,.415],.208,.028,iron)
  rod(k,p,q,.259,.022)
}
function corliss(k){
  base(k,2.46,1.06,green)
  wheel(k,-.78,.74,-.314,.596,2,red,8,.188)
  k.bar([-.78,.74,-.487],[-.78,.74,.3],.042,steel)
  k.pad([-.78,.407,0],[.285,.611,.201],green)
  k.pad([.41,.295,0],[1.546,.382,.48],green)
  cylinderAlong(k,.335,.74,0,.78,.228,green)
  k.tube([[.875,.935,0],[.89,1.084,0],[1.162,1.11,0],[1.19,1.422,0]],.059,iron)
  governor(k,.452,.943,0)
  const p=pin(-.78,.74,.207,2),q=t=>[p(t)[0]+Math.sqrt(.694**2-(p(t)[1]-.74)**2),.74]
  rod(k,p,()=>[-.78,.74],.122,.044,iron)
  rod(k,p,q,.183,.027)
  k.moves(t=>place(...q(t),0),()=>{
    k.pad([0,0,.092],[.107,.11,.21],brass)
    k.bar([0,0,0],[.728,0,0],.033,steel)
  })
  k.moves(t=>place(.725,.74,.271,[0,0,.43*sin(2*t)]),()=>across(k,drum(-.06,.02,.139),brass))
  for(const s of [-1,1])for(const d of [-1,1]){
    const x=.725+.31*s,y=.74+.157*d,a=Math.atan2(d,s)
    across(k,drum(.1,.294,.058),iron,[x,y,0])
    rod(k,t=>[.725+.11*cos(a+.43*sin(2*t)),.74+.11*sin(a+.43*sin(2*t))],()=>[x,y],.309,.011)
  }
}
function marine(k){
  base(k,2.11,1.11,green)
  cylinderAlong(k,-.844,.401,-.291,1.686,.218,copper)
  for(const s of [-1,1]){
    const x=.426*s,r=s===1?.376:.235,phase=s===1?pi/2:0
    cylinder(k,x,1.218,0,.642,r,green)
    for(const d of [-1,1])for(const z of [-1,1])k.bar([x+d*.339,.11,z*.425],[x+d*r*.68,1.205,z*r*.694],.039,iron)
    k.at([x,.372,.23],[0,pi/2],()=>{
      const p=pin(0,0,.188,2,phase),q=t=>[0,p(t)[1]+Math.sqrt(.556**2-p(t)[0]**2)]
      rod(k,p,q,0,.038)
      for(const d of [-1,1])rod(k,p,()=>[0,0],.097*d,.048,iron)
      k.moves(t=>place(...q(t),0),()=>{
        k.pad([.1,0,0],[.294,.096,.173],brass)
        k.bar([.23,0,0],[.23,.567,0],.031,steel)
      })
    })
  }
  k.tube([[-.426,1.86,0],[-.403,2.041,0],[.416,2.04,0],[.426,1.86,0]],.076,copper)
  k.tube([[.69,1.54,-.22],[.913,1.345,-.311],[.904,.415,-.29],[.792,.4,-.29]],.066,copper)
  for(const x of [-.87,0,.87])k.pad([x,.231,.23],[.151,.295,.185],green)
  for(const [x,X] of [[-1.11,-.5],[-.351,.351],[.5,1.11]])k.bar([x,.372,.23],[X,.372,.23],.048,steel)
}
function turbine(k,parsons){
  base(k,2.4,1.12,green)
  const y=.728
  for(const x of [-.965,.965]){
    k.pad([x,.379,0],[.165,.556,.335],green)
    cylinderAlong(k,x-.081,y,0,.162,.126,green)
  }
  k.bar([-1.171,y,0],[1.171,y,0],parsons?.072:.031,steel)
  function blades(x,r,w,n,stator=false){
    k.turned(drum(-w/2,w/2,r),stator?iron:steel,{centre:[x,0,0]})
    around(n,a=>k.at([x,0,0],[a],()=>k.box([0,r+.04,0],[w*.88,.093,.017],stator?steel:brass,[0,stator?-.47:.47])))
    k.ring([x,0,0],r+.087,.01,stator?iron:brass,[0,pi/2],48)
  }
  if(parsons){
    // Sectioned casing and guide vanes show the successive expansion stages.
    k.at([0,y,0],[0,pi/2],()=>{
      for(const [a,b,r] of [[-.83,-.604,.385],[-.604,.115,.318],[.115,.476,.402],[.476,.838,.49]]){
        arc(k,[r,r+.035],[-pi/2,pi/2],[a,b],green,26)
        arc(k,[r,r+.067],[-pi/2,pi/2],[a,a+.024],iron,26)
      }
    })
    k.moves(t=>place(0,y,0,[t*8]),()=>{
      k.turned([[-.82,0],[-.82,.335],[-.744,.335],[-.744,.283],[-.653,.283],[-.653,.21],[.12,.21],[.14,.287],[.48,.287],[.501,.37],[.79,.37],[.79,0]],steel)
      for(let i=0;i<12;i++)blades(-.57+i*.12,i<6?.215:i<9?.292:.381,.063,30)
    })
    k.at([0,y,0],[],()=>{for(let i=0;i<11;i++)blades(-.51+i*.12,i<6?.215:i<9?.292:.381,.045,30,true)})
    for(const x of [-.58,.719])cylinder(k,x,.138,-.27,.345,x<0?.089:.157,green)
  }else{
    k.moves(t=>place(0,y,0,[t*11]),()=>{
      blades(.335,.389,.132,52)
      k.turned(drum(.205,.465,.126),brass)
      around(10,a=>k.bar([.252,.299*cos(a),.299*sin(a)],[.418,.299*cos(a),.299*sin(a)],.019,iron))
      k.turned(drum(-.683,-.573,.045),brass)
      around(8,a=>k.at([-.628,0,0],[a],()=>k.box([0,.046,0],[.103,.012,.014],steel)))
    })
    k.moves(t=>place(-.628,.728,0.495,[-1.1*t]),()=>{
      k.turned(drum(-.051,.051,.445),iron)
      around(80,a=>k.at([0,0,0],[a],()=>k.box([0,.446,0],[.091,.013,.014],steel)))
      around(6,a=>k.bar([-.062,0,0],[-.062,.422*cos(a),.422*sin(a)],.018,green))
    })
    k.bar([-.837,.728,.495],[-.414,.728,.495],.047,steel); k.pad([-.799,.402,.495],[.09,.61,.112],green)
    k.tube([[-.105,.106,-.281],[-.105,.99,-.281],[-.105,1.074,-.281],[.023,1.143,-.187],[.268,1.146,.018]],[.071,.071,.071,.032,.061],copper)
  }
}
export function steamModel(id,k){
  switch(id){
    case 'hero':return sphere(k)
    case 'papin':return papin(k)
    case 'savery':return savery(k)
    case 'newcomen':case 'watt-condenser':case 'watt-rotary':return beam(k,id)
    case 'cugnot':return cart(k)
    case 'trevithick':case 'rocket':return locomotive(k,id==='rocket')
    case 'clermont':return clermont(k)
    case 'corliss':return corliss(k)
    case 'compound':return marine(k)
    case 'laval':case 'parsons':return turbine(k,id==='parsons')
    default:throw new Error('Unknown steam model '+id)
  }
}
