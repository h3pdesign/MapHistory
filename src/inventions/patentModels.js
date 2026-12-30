// Interpretive models for the American patent plates. Colours and dimensions
// are illustrative. Mechanisms are opened out where a case would hide them.
import {oak,dark,pale,brass,iron,steel,copper,black,glass,paper,place,drum,upright,across,arc} from './tools.js'
import {workingModel} from './workingModels.js'
import {dieselModel} from './dieselModels.js'
const green=['#2f594f','paint'],red=['#af372a','paint'],blue=['#244e78','cloth'],cream=['#e3cfb2','enamel']
const {sin,cos,PI:pi}=Math,both=[-1,1]
const times=(n,f)=>{for(let i=0;i<n;i++)f(i,i*2*pi/n)}
const spin=(k,x,y,z,f,s=2)=>k.moves(t=>place(x,y,z,[0,0,t*s]),f)
function wheel(k,x,y,z,r,look=iron,n=8){
  k.ring([x,y,z],r-.019,.019,look,[],48)
  k.ring([x,y,z],r-.045,.015,steel,[],48)
  across(k,drum(-.06,.06,.054),brass,[x,y,z])
  times(n,(_,a)=>k.bar([x,y,z],[x+(r-.032)*cos(a),y+(r-.032)*sin(a),z],.016,look,.011,8))
}
function frame(k,x,h,z,look=iron){
  for(const s of both)for(const d of both)k.box([x*s,h/2,z*d],[.064,h,.064],look)
  k.pad([0,h,0],[x*2+.13,.088,z*2+.13],look)
}
function board(k,x,y,z,rows,cols,step,look){
  k.pad([x,y,z],[cols*step+.086,.075,rows*step+.086],iron)
  times(rows,i=>times(cols,j=>{
    const a=x+(j-(cols-1)/2)*step,b=z+(i-(rows-1)/2)*step
    k.bar([a,y,b],[a,y+.09,b],.008,steel,.008,6)
    upright(k,drum(.084,.106,step*.373),i%3===0?look:cream,[a,y,b],10)
  }))
}
function bridge(k){
  times(27,i=>k.box([(i-13)*.092,.161,0],[.088,.055,.739],oak))
  for(const d of both){
    const z=d*.329
    k.box([0,.146,z],[2.65,.093,.069],iron)
    for(const s of both)k.pad([1.197*s,.06,z],[.226,.12,.225],steel)
    const p=(i,lower=false)=>[(i-4)*.303,.193+(lower?0:.55*(1-((i-4)/4)**2)),z]
    times(8,i=>{
      k.bar(p(i),p(i+1),.04,green)
      if(!i)return
      k.bar(p(i),p(i,true),.022,iron)
      k.ball(p(i),.047,brass,{n:10})
      if(i<7)for(const s of [true,false])k.bar(p(i,s),p(i+1,!s),.009,steel)
    })
  }
}
function jar(k){
  upright(k,[[0,0],[0,.476],[.046,.508],[1.227,.508],[1.316,.477],[1.38,.354],[1.611,.354],[1.611,.327],[1.371,.327],[1.296,.448],[1.214,.473],[.064,.473],[.064,0]],glass,[0,0,0],48)
  const thread=Array.from({length:60},(_,i)=>[.36*cos(i*.26),1.405+.003*i,.36*sin(i*.26)])
  k.tube(thread,.015,steel,{across:[0,1,0]})
  upright(k,drum(1.371,1.399,.402),black)
  k.moves(t=>{const f=1-cos(t);return place(0,1.399+.195*f,0,[0,5*f])},()=>{
    upright(k,[[0,.379],[0,.404],[.187,.404],[.219,.383],[.219,0],[.191,0],[.191,.379],[0,.379]],steel)
    times(36,(_,a)=>k.bar([.405*cos(a),.018,.405*sin(a)],[.405*cos(a),.165,.405*sin(a)],.007,iron,.007,6))
  })
}
function henry(k){
  k.loft([[ -1.23,.145,.145,.064],[-1.126,.164,.14,.062],[-.58,.266,.065,.044],[-.481,.274,.068,.045]].map(([x,y,h,w])=>[[x,y-h,-w],[x,y+h,-w],[x,y+h,w],[x,y-h,w]]),oak)
  k.pad([-.355,.277,0],[.291,.164,.115],brass)
  k.bar([-.236,.326,0],[1.253,.326,0],.041,iron,.036,8)
  k.bar([-.235,.252,0],[1.23,.252,0],.032,iron)
  k.tube([[-.245,.205,0],[-.339,.113,0],[-.57,.106,0],[-.618,.149,0],[-.484,.181,0],[-.4,.202,0]],.014,brass)
  k.bar([-.439,.203,0],[-.411,.149,0],.012,iron)
  for(const x of [-.192,1.19])k.box([x,.379,0],[.045,.049,.014],iron)
  k.box([-.501,.352,0],[.04,.101,.029],iron,[0,0,.52])
  times(3,i=>across(k,drum(-.064,.064,.013),iron,[-.438+i*.088,.303,0],12))
}
function cycle(k){
  for(const s of both){
    spin(k,.532*s,.484,0,()=>wheel(k,0,0,0,.484,oak))
    for(const d of both)k.bar([.532*s,.484,.066*d],[s===1?.325:-.532,s===1?.837:1.021,.053*d],.021,iron)
    spin(k,-.532,.484,s*.095,()=>{
      k.bar([0,0,0],[s*.165,0,0],.021,iron)
      k.bar([s*.165,0,0],[s*.165,0,s*.14],.032,oak)
    })
  }
  k.tube([[-.532,1.024,0],[-.343,.985,0],[.033,.826,0],[.316,.847,0]],.031,iron)
  k.bar([-.532,.976,0],[-.532,1.194,0],.026,steel)
  k.tube([[-.64,1.14,-.357],[-.54,1.195,-.159],[-.54,1.195,.159],[-.64,1.14,.357]],.021,oak,{across:[0,1,0]})
  k.bar([.093,.816,0],[.109,.986,0],.02,iron)
  k.ball([.109,.987,0],[.196,.038,.123],dark)
  k.at([.532,.484,0],[],()=>arc(k,[.508,.526],[.33,2.01],[-.05,.05],oak))
}
function jeans(k){
  for(const s of both){
    k.loft([[0,.283,.192,.168],[.066,.283,.192,.168],[.852,.238,.188,.169],[1.314,.219,.217,.227],[1.493,.211,.234,.231]].map(([y,x,w,d])=>k.oval(x*s,y,0,w,d,20,2.8)),blue,{smooth:true})
    k.tube([[.473*s,.025,0],[.426*s,.849,0],[.434*s,1.31,0],[.451*s,1.57,0]],.006,pale)
    k.tube([[.448*s,1.532,.113],[.38*s,1.53,.168],[.224*s,1.558,.223],[.17*s,1.665,.23]],.011,pale)
    for(const [x,y,z] of [[.42,1.527,.15],[.17,1.661,.23]])k.ball([s*x,y,z],.021,copper)
    k.pad([s*.197,1.392,-.222],[.283,.266,.022],blue,[],.009)
    k.box([s*.227,1.731,.223],[.05,.145,.021],blue)
  }
  k.loft([[1.397,.45,.231],[1.595,.451,.236],[1.75,.413,.223],[1.819,.413,.223]].map(([y,w,d])=>k.oval(0,y,0,w,d,28,2.86)),blue,{smooth:true})
  k.tube([[0,1.814,.224],[0,1.542,.24],[.017,1.415,.243]],.009,pale)
  across(k,drum(.223,.248,.032),copper,[.025,1.746,0])
}
function fence(k){
  for(const s of both){
    k.box([s, .59,0],[.122,1.18,.124],oak)
    k.tube(Array.from({length:121},(_,i)=>[(i-60)*.017,.9+s*.016*cos(.61*i),.08+s*.016*sin(.61*i)]),.012,steel,{n:8,steps:2})
  }
  times(7,i=>k.tube(Array.from({length:21},(_,j)=>[(i-3)*.286+(j-10)*.004,.9+(j===0||j===20?.149:.037)*cos(j*.79),.08+.037*sin(j*.79)]),.011,iron,{steps:2,n:7}))
}
function cleaner(k,vacuum){
  k.pad([0,.217,0],[1.115,.225,.687],vacuum?green:oak)
  for(const d of both)for(const s of both)across(k,drum(-.045,.045,.112),black,[s*.412,.112,d*.346])
  if(vacuum){
    across(k,drum(-.233,.233,.264),iron,[0,.519,0])
    across(k,drum(.234,.281,.187),brass,[0,.519,0])
    k.bar([0,.413,0],[.789,1.939,0],.043,pale)
    k.tube([[.08,.567,0],[.367,.691,0],[.723,1.161,0],[.801,1.63,0],[.717,1.744,0]],[.071,.149,.202,.121,.049],['#987450','cloth'])
    k.bar([.789,1.939,-.184],[.789,1.939,.184],.041,black)
  }else{
    for(const s of both)k.bar([0,.244,.388*s],[0,.625,0],.026,iron)
    k.bar([0,.594,0],[.529,1.947,0],.042,oak)
    k.moves(t=>place(0,.101,0,[t*3]),()=>{
      k.turned(drum(-.438,.438,.057),oak)
      times(24,i=>times(6,(_,a)=>k.bar([i*.036-.414,0,0],[i*.036-.414,.098*cos(a+i*.14),.098*sin(a+i*.14)],.013,dark,.018,6)))
    })
  }
}
function pelton(k){
  for(const d of both){
    k.box([0,.04,d*.322],[.861,.08,.102],green)
    for(const s of both)k.bar([s*.336,.076,d*.322],[0,.824,d*.322],.039,green)
  }
  k.bar([0,.824,-.467],[0,.824,.467],.053,steel)
  spin(k,0,.824,0,()=>{
    wheel(k,0,0,0,.571,iron,6)
    times(24,(_,a)=>k.at([0,0,0],[0,0,a],()=>{
      for(const s of both)k.at([.613,0,s*.069],[0,pi/2],()=>arc(k,[.069,.082],[0,pi],[-.092,.092],brass,10))
      k.box([.609,.029,0],[.138,.108,.023],steel)
    }))
  })
  k.bar([-1.083,1.438,0],[-.541,1.438,0],.113,green,.045)
  k.bar([-1.009,0,0],[-1.009,1.442,0],.087,green)
}
function daimler(k){
  k.pad([0,.067,0],[1.018,.134,.951],green)
  across(k,drum(-.275,.237,.392),green,[0,.524,0])
  spin(k,0,.524,.355,()=>wheel(k,0,0,0,.481,iron,6))
  upright(k,drum(.816,1.75,.206),iron)
  times(11,i=>upright(k,drum(1.035+i*.058,1.056+i*.058,.24),steel))
  upright(k,drum(1.731,1.822,.234),brass)
  k.tube([[0,1.807,0],[0,1.935,0],[-.436,1.911,0],[-.471,.903,0]],.039,copper)
  for(const s of both)k.bar([.251*s,.761,0],[.251*s,1.82,0],.018,brass)
}
function lasting(k){
  frame(k,.631,.763,.323,green)
  k.bar([-.537,.772,0],[-.537,1.722,0],.072,green)
  k.bar([-.544,1.695,0],[.41,1.695,0],.076,iron)
  k.bar([.16,1.695,0],[.16,1.208,0],.049,steel)
  k.ball([.108,1.151,0],[.424,.119,.162],pale)
  k.ball([-.102,1.225,0],[.176,.156,.132],oak)
  for(const d of both)times(7,i=>{
    const x=i*.106-.22
    k.bar([x,.77,.31*d],[x,1.094,.157*d],.029,iron,.021)
    k.ball([x,1.094,.157*d],.031,brass)
  })
  spin(k,-.531,1.414,.22,()=>wheel(k,0,0,0,.281,iron))
}
function linotype(k){
  frame(k,.542,.684,.394,green)
  board(k,.12,.781,.441,6,15,.063,red)
  for(const s of both){
    k.bar([s*.49,.686,-.368],[s*.49,1.987,-.55],.044,iron)
    k.bar([s*.49,1.087,.17],[s*.49,1.991,-.552],.038,iron)
  }
  k.pad([0,1.531,-.223],[1.042,.118,1.194],green,[.916])
  times(30,i=>k.bar([i*.032-.465,1.083,.174],[i*.032-.465,2.025,-.536],.011,brass,.011,7))
  k.pad([0,.951,.072],[.954,.257,.244],iron)
  spin(k,-.601,1.184,.224,()=>wheel(k,0,0,0,.278,green))
  upright(k,drum(.756,1.182,.156),iron,[.561,0,-.139])
}
function hall(k){
  upright(k,[[0,0],[0,.524],[.109,.598],[.913,.598],[.913,.534],[.123,.534],[.123,0]],iron)
  upright(k,drum(.124,.728,.532),['#f88b32','enamel'])
  for(const h of [.171,.83])k.ring([0,h,0],.592,.024,copper,[pi/2])
  for(const s of both){
    upright(k,drum(.366,1.272,.151),black,[s*.243,0,0])
    k.bar([s*.243,1.241,0],[s*.243,1.613,0],.044,copper)
    k.box([s*.243,1.308,0],[.252,.08,.133],steel)
  }
  k.bar([-.482,1.608,0],[.643,1.608,0],.061,copper)
  k.tube([[.498,.435,0],[.852,.432,0],[.904,.94,0]],.04,steel)
}
function washer(k){
  upright(k,[[0,0],[0,.499],[.136,.613],[.265,.642],[.265,0]],green)
  k.at([0,.26,0],[-pi/2],()=>arc(k,[.62,.65],[-.31,pi+.31],[0,1.039],copper,36))
  k.ring([0,1.288,0],.64,.025,brass,[pi/2])
  k.moves(t=>place(0,0,0,[0,t]),()=>{
    for(const y of [.398,.484,.694])k.ring([0,y,0],.524,.011,steel,[pi/2])
    times(14,(_,a)=>k.bar([.524*cos(a),.391,.524*sin(a)],[.524*cos(a),.696,.524*sin(a)],.008,steel))
    times(7,i=>k.ball([i*.121-.363,.684,0],[.029,.272,.231],paper,{turn:[0,0,.15]}))
    k.bar([0,.164,0],[0,.428,0],.075,iron)
    for(const s of both)k.bar([-.37,.418,s*.374],[.37,.418,-s*.374],.02,iron)
  })
  k.tube([[.518,.14,0],[.761,.162,0],[.77,1.38,0],[.09,1.431,0],[.028,1.286,0]],.03,brass)
  k.bar([0,1.287,-.326],[0,1.287,.326],.022,steel)
}
function telegraph(k){
  for(const s of both){
    k.box([0,.04,s*.253],[2.54,.08,.059],iron)
    for(const d of both)across(k,drum(-.031,.031,.148),iron,[d*.713,.228,s*.258])
    k.box([0,.42,s*.352],[2.101,.153,.045],oak)
    times(9,i=>k.box([i*.253-.99,.673,s*.352],[.043,.487,.052],oak))
  }
  k.box([0,.373,0],[2.112,.067,.732],dark)
  k.pad([0,.91,0],[2.265,.101,.817],iron)
  for(const s of both)times(5,i=>k.bar([-.898,.972+i*.012,.26*s],[.898,.972+i*.012,.26*s],.006,copper))
  k.box([0,.534,.162],[.618,.22,.295],dark)
  for(const s of both)upright(k,drum(.641,.772,.049),brass,[s*.167,0,.191])
  k.tube([[.169,.761,.182],[.245,.824,0],[.696,.789,0],[.733,1.011,.245]],.009,copper)
  for(const s of both)k.bar([1.197*s,0,0],[1.197*s,1.245,0],.037,oak)
  k.bar([-1.217,1.23,0],[1.217,1.23,0],.009,steel)
}
function kodak(k){
  k.pad([0,.515,0],[1.094,1.03,1.708],black)
  k.pad([0,.515,.853],[1.04,.98,.054],iron)
  for(const s of both){
    times(30,i=>k.bar([.549*s,.056,i*.054-.79],[.549*s,.967,i*.054-.79],.008,iron,.008,6))
    for(const y of [.089,.942])across(k,drum(.867,.892,.022),brass,[.458*s,y,0])
    upright(k,drum(1.026,1.076,.094),brass,[s*.29,0,-.525])
  }
  across(k,drum(.88,.947,.221),black,[0,.519,0])
  k.ring([0,.519,.948],.187,.013,brass)
  k.ball([0,.519,.946],[.161,.161,.032],glass)
  k.tube([[0,1.032,-.385],[0,1.13,-.246],[0,1.13,.231],[0,1.032,.384]],.032,dark,{across:[1,0,0]})
}
function adding(k){
  k.pad([0,.158,0],[1.229,.316,1.463],green)
  board(k,0,.355,.195,9,10,.109,black)
  k.pad([0,.557,-.49],[1.196,.532,.425],iron)
  times(10,i=>k.turned(drum(-.046,.046,.091),cream,{centre:[i*.108-.489,.683,-.299]}))
  k.turned(drum(-.204,.204,.188),paper,{centre:[0,.958,-.56]})
  k.box([0,.888,-.333],[.398,.309,.013],paper,[.41])
  for(const s of both)k.bar([s*.239,.734,-.544],[s*.239,.952,-.544],.021,steel)
  k.bar([-.303,.956,-.558],[.303,.956,-.558],.034,steel)
  k.moves(t=>place(.681,.225,-.16,[.57*sin(2*t)]),()=>{
    k.bar([-.105,0,0],[0,0,0],.04,steel)
    k.bar([0,0,0],[0,.668,0],.03,brass)
    k.bar([0,.668,0],[.217,.668,0],.048,dark)
  })
}
function pen(k,loud){
  const r=loud?.123:.081
  k.turned([[-.782,0],[-.782,.057],[-.583,r],[.879,r],[.957,.056],[.963,0]],loud?oak:green)
  k.turned([[-.934,.035],[-.881,.05],[-.777,.077],[-.718,r+.015],[-.692,r+.015],[-.692,0]],brass)
  k.ball([-.933,0,0],loud?.044:.028,steel)
  if(loud)times(11,i=>k.ring([-.58+i*.033,0,0],r,.009,brass,[0,pi/2]))
  else{
    k.tube([[.887,.052,0],[.778,.124,0],[.432,.102,0],[.372,.093,0]],.014,brass)
    k.ring([.347,0,0],r,.008,brass,[0,pi/2])
  }
}
function kinetoscope(k){
  frame(k,.438,1.64,.333,oak)
  k.box([0,.845,-.328],[.886,1.627,.061],dark)
  k.box([0,.116,0],[.891,.218,.638],oak)
  upright(k,[[1.676,0],[1.676,.159],[1.778,.109],[1.877,.217],[1.906,.217],[1.906,0]],black)
  upright(k,drum(1.901,1.919,.089),glass)
  for(const s of both){
    spin(k,s*.198,1.265,.179,()=>wheel(k,0,0,0,.184,iron,6),4)
    times(6,i=>across(k,drum(-.22,.189,.04),steel,[s*.329,.321+i*.134,0]))
  }
  times(11,i=>k.bar([-.329,.315+i*.066,.078],[.329,.381+i*.066,.078],.017,black))
  k.ball([0,1.291,-.122],.112,cream)
  k.box([0,1.524,0],[.264,.078,.164],brass)
}
function crown(k){
  upright(k,[[0,0],[0,.576],[.455,.576],[.674,.424],[1.343,.424],[1.416,.47],[1.473,.47],[1.473,.384],[.61,.384],[.396,.509],[.083,.509],[.083,0]],['#336045','lens'])
  k.moves(t=>place(0,1.298+.261*(1-cos(t)),0),()=>{
    upright(k,drum(.167,.227,.504),red)
    upright(k,drum(.144,.169,.424),pale)
    const ring=(y,r,ripple)=>Array.from({length:84},(_,i)=>{const a=i*pi/42,d=r+ripple*cos(21*a);return [d*cos(a),y,d*sin(a)]})
    k.loft([ring(0,.554,.044),ring(.134,.499,.009),ring(.196,.493,0)],red,{smooth:true})
  })
}
function stairs(k,steps){
  const h=i=>.232+i*.109
  for(const s of both){
    for(const d of [.14,.658])k.bar([-.927,d,s*.442],[.927,d+1.09,s*.442],.039,d>.4?black:green)
    times(11,i=>k.bar([(i-5)*.185,h(i)-.107,.442*s],[(i-5)*.185,h(i)+.421,.442*s],.017,steel))
    for(const d of both)k.bar([d*.888,0,s*.442],[d*.888,d===1?1.193:.142,s*.442],.048,green)
  }
  times(11,i=>{
    const x=(i-5)*.185,y=h(i)
    k.box([x,y,0],[.185,steps?.123:.044,.811],steps?iron:oak,steps?[]:[0,0,.535])
    if(steps)times(11,j=>k.box([x,y+.065,(j-5)*.072],[.176,.012,.02],steel))
    else k.box([x,y+.027,0],[.027,.023,.803],brass,[0,0,.535])
  })
}
function razor(k){
  upright(k,[[0,0],[0,.139],[.055,.15],[.19,.114],[1.089,.086],[1.264,.145],[1.296,.086],[1.41,.086],[1.41,0]],steel)
  times(22,i=>k.ring([0,.201+i*.039,0],.112-i*.0012,.006,iron,[pi/2]))
  k.pad([0,1.451,0],[1.18,.081,.529],steel)
  for(const s of both)times(23,i=>k.bar([(i-11)*.05,1.466,.235*s],[(i-11)*.05,1.422,.354*s],.018,steel))
  k.moves(t=>place(0,1.492+.101*(1-cos(t)),0),()=>k.box([0,0,0],[1.217,.01,.616],iron))
  k.moves(t=>place(0,1.551+.228*(1-cos(t)),0),()=>k.pad([0,0,0],[1.164,.106,.521],steel,[],.049))
}
function bottles(k){
  upright(k,drum(0,.162,.809),green)
  upright(k,drum(.121,1.832,.159),iron)
  k.moves(t=>place(0,0,0,[0,t*.53]),()=>{
    for(const y of [.262,1.293])upright(k,drum(y,y+.065,.766),green)
    times(8,(_,a)=>k.at([0,0,0],[0,a],()=>{
      k.bar([.158,1.63,0],[.62,1.34,0],.033,iron)
      k.bar([.624,.862,0],[.624,1.366,0],.038,steel)
      upright(k,drum(.828,1.134,.124),brass,[.624,0,0])
      upright(k,[[.334,0],[.334,.093],[.629,.093],[.709,.041],[.835,.041],[.835,0]],glass,[.624,0,0])
      for(const s of both)k.pad([.604,.546,.144*s],[.211,.419,.068],iron)
    }))
  })
}
function garment(k){
  const fabric=['#efe2cf','cloth']
  for(const s of both){
    const layers=[[.17,.094,.069,.032],[.236,.221,.162,.117],[.348,.286,.22,.166],[.524,.265,.228,.146],[.783,.109,.081,.099],[.849,.038,.036,.056]]
    k.loft(layers.map(([y,w,z,d])=>k.oval((.303+y*.112)*s,y,z,w,d,20)),fabric,{smooth:true})
    k.tube([[.405*s,.821,.078],[.531*s,1.283,.022],[.63*s,1.16,-.291],[.688*s,.269,-.378]],[[.036,.009],[.034,.009],[.032,.009],[.032,.009]],fabric,{across:[1,0,0]})
    k.tube([[0,.294,.176],[.346*s,.207,.135],[.656*s,.233,.021],[.717*s,.233,-.337],[.332*s,.183,-.514],[.036*s,.054,-.553]],[[.061,.014],[.056,.014],[.055,.014],[.056,.014],[.032,.014],[.02,.014]],fabric,{across:[0,1,0]})
    k.tube([[.116*s,.303,.202],[.329*s,.424,.381],[.441*s,.679,.3],[.413*s,.826,.12]],.007,pale)
  }
  k.ball([0,.288,.195],[.142,.092,.057],fabric)
}
function signal(k){
  upright(k,[[0,0],[0,.267],[.072,.243],[.125,.099],[.341,.069],[.361,.038],[1.781,.038],[1.781,0]],green)
  k.pad([0,.537,.061],[.203,.248,.18],iron)
  k.bar([0,.549,.131],[.221,.758,.173],.016,steel)
  k.ball([.221,.758,.173],.041,black)
  k.moves(t=>place(0,1.74,0,[0,pi/2*Math.min(1,Math.max(0,2*sin(t))),0]),()=>{
    k.box([0,0,0],[1.423,.109,.079],black)
    for(const s of both){
      k.pad([s*.58,0,0],[.384,.22,.109],red)
      k.box([s*.58,0,.057],[.274,.035,.01],paper)
      k.pad([0,-.212,.516*s],[.106,.151,.324],green)
      k.bar([0,-.212,0],[0,-.212,.411*s],.03,iron)
    }
    upright(k,drum(-.264,.132,.089),iron)
    k.ball([0,.153,0],.068,brass)
  })
}
function lung(k){
  frame(k,.788,.414,.285,steel)
  k.turned([[-.915,.228],[-.915,.411],[.912,.411],[.912,0],[.846,0],[.846,.372],[-.872,.372],[-.872,.228],[-.915,.228]],cream,{centre:[0,.834,0]})
  for(const x of [-.911,-.774,.712,.914])k.ring([x,.834,0],.411,.019,steel,[0,pi/2])
  k.ring([-.921,.834,0],.224,.035,black,[0,pi/2])
  k.pad([-.988,.609,0],[.554,.065,.531],cream)
  for(const s of both)times(3,i=>{
    const x=(i-1)*.477
    k.ring([x,.837,.413*s],.126,.019,steel)
    across(k,drum(-.014,.014,.117),glass,[x,.837,.415*s])
  })
  k.turned(drum(-.146,.146,.114),green,{centre:[.53,.152,0]})
  k.tube([[.645,.155,0],[1.107,.145,0],[1.156,.778,0],[.912,.829,0]],.05,black)
}
function freezer(k){
  frame(k,.768,.591,.481,green)
  for(const s of both){
    k.bar([.767*s,.608,0],[.767*s,1.547,0],.046,steel)
    for(const y of [.786,1.177])k.turned(drum(-.147,.147,.097),iron,{centre:[s*.742,y,0]})
  }
  k.box([0,1.541,0],[1.705,.101,.202],green)
  k.bar([0,1.503,0],[0,1.286,0],.085,brass)
  for(const y of [.764,1.178]){
    k.pad([0,y,0],[1.443,.135,.672],steel)
    times(8,i=>k.bar([i*.155-.542,y,-.432],[i*.155-.542,y,.432],.032,copper))
  }
  for(const s of both)k.pad([s*.289,.968,0],[.516,.262,.438],paper)
}
function cyclotron(k){
  k.pad([0,.152,0],[1.974,.304,1.721],green)
  k.pad([0,.726,-.779],[1.921,1.172,.22],iron)
  for(const y of [.393,1.273]){
    upright(k,drum(-.118,.118,.612),iron,[0,y,0])
    times(6,i=>k.ring([0,y-.098+i*.038,0],.634,.019,copper,[pi/2],48))
  }
  k.box([0,1.464,0],[1.868,.187,1.791],green)
  k.at([0,.804,0],[-pi/2],()=>{
    for(const a of [0,pi])arc(k,[.008,.673],[a+.044,a+pi-.044],[-.069,.069],brass,24)
    k.ring([0,0,0],.718,.042,steel)
  })
  k.moves(t=>{const a=t*7%25;return place(.025*a*cos(a),.901,.025*a*sin(a))},()=>k.ball([0,0,0],.031,red))
  k.bar([.658,.806,0],[1.157,.806,0],.062,steel)
}
function brick(k){
  k.pad([0,.562,0],[1.997,.088,.991],red)
  for(const s of both){
    k.box([0,.262,.456*s],[1.986,.524,.078],red)
    k.box([.956*s,.262,0],[.078,.524,.834],red)
    times(4,i=>upright(k,drum(.599,.72,.148),red,[i*.5-.75,0,.25*s]))
  }
  times(3,i=>upright(k,[[0,.121],[0,.167],[.524,.167],[.524,.121],[0,.121]],red,[(i-1)*.5,0,0]))
}
function meter(k){
  upright(k,[[0,0],[0,.177],[.039,.177],[.113,.065],[1.195,.044],[1.293,.134],[1.293,0]],iron)
  k.pad([0,1.438,0],[.337,.38,.276],green)
  across(k,drum(-.146,.146,.295),green,[0,1.753,0])
  across(k,drum(.146,.159,.249),cream,[0,1.753,0])
  times(15,i=>{const a=pi*i/14;k.bar([.191*cos(a),1.753+.191*sin(a),.165],[.234*cos(a),1.753+.234*sin(a),.165],.007,black)})
  k.bar([0,1.753,.17],[.13,1.891,.17],.011,red)
  k.box([0,1.618,.165],[.237,.022,.021],black)
  across(k,drum(.117,.213,.063),brass,[0,1.443,0])
}
function trolley(k){
  for(const s of both){
    k.bar([s*.544,.102,-.324],[s*.544,.102,.324],.024,iron)
    for(const d of both){
      across(k,drum(-.029,.029,.102),black,[s*.544,.102,d*.336])
      across(k,drum(-.034,.034,.057),steel,[s*.544,.102,d*.336])
      k.bar([s*.544,.102,d*.32],[-s*.59,1.104,d*.32],.023,green)
    }
  }
  for(const h of [.346,1.014]){
    for(const s of both){
      for(const y of [h,h+.264]){
        k.bar([-.586,y,.324*s],[.586,y,.324*s],.018,steel)
        k.bar([.586*s,y,-.324],[.586*s,y,.324],.018,steel)
      }
      times(14,i=>k.bar([i*.09-.585,h,.324*s],[i*.09-.585,h+.264,.324*s],.008,steel))
      times(7,i=>k.bar([.586*s,h,i*.08-.24],[.586*s,h+.264,i*.08-.24],.008,steel))
    }
    times(14,i=>k.bar([i*.09-.585,h,-.324],[i*.09-.585,h,.324],.009,steel))
  }
  for(const s of both)k.bar([.53,.928,.32*s],[.802,1.427,.32*s],.023,green)
  k.bar([.802,1.427,-.352],[.802,1.427,.352],.038,red)
}
function xerography(k){
  k.pad([0,.076,0],[1.932,.152,1.197],dark)
  for(const s of both){
    k.bar([-.709,.145,.466*s],[-.709,1.163,.466*s],.026,steel)
    k.bar([.649,.145,.466*s],[.649,.601,.466*s],.027,steel)
  }
  k.pad([-.709,1.137,0],[.338,.211,1.002],iron)
  across(k,drum(-.441,.441,.06),cream,[-.709,.986,0])
  k.pad([-.709,.532,0],[.351,.079,1.019],green)
  k.pad([0,.182,0],[1.592,.071,.804],steel)
  k.box([.328,.225,0],[.801,.021,.684],paper)
  spin(k,.649,.605,0,()=>{
    across(k,drum(-.412,.412,.362),iron)
    for(const s of both)across(k,drum(-.06,.06,.244),steel,[0,0,.419*s])
    k.bar([0,.227,.486],[0,0,.486],.029,brass)
  })
}
function helicopter(k){
  for(const s of both){
    k.tube([[-.668,.126,.223*s],[-.517,.021,.223*s],[-.443,.02,.223*s],[.315,.02,.223*s],[.348,.021,.223*s],[.432,.054,.223*s]],.02,iron)
    for(const x of [-.462,.148])k.bar([x,.024,.223*s],[x,.364,0],.021,iron)
    k.bar([0,.312,s*.166],[1.119,.53,0],.017,iron)
    k.bar([-.117,.692,0],[1.119,.53,0],.018,iron)
  }
  k.ball([-.218,.401,0],[.426,.217,.196],green)
  k.ball([-.437,.485,0],[.217,.172,.181],glass)
  k.bar([-.15,.512,0],[-.15,.948,0],.042,steel)
  k.moves(t=>place(-.15,.947,0,[0,8*t]),()=>{
    times(3,(_,a)=>k.at([0,0,0],[0,a],()=>{
      k.bar([0,0,0],[.284,0,0],.021,steel)
      k.pad([.614,0,0],[.874,.025,.089],oak,[.107])
    }))
  })
  spin(k,1.119,.53,.061,()=>k.box([0,0,0],[.378,.04,.019],iron),13)
}
function oven(k){
  k.pad([0,.596,-.519],[1.964,1.192,.143],cream)
  for(const h of [.066,1.126])k.pad([0,h,0],[1.964,.132,1.089],cream)
  k.pad([-.911,.599,0],[.142,1.032,1.089],cream)
  k.pad([.709,.599,0],[.54,1.032,1.089],green)
  for(const h of [.446,.82]){
    across(k,drum(.534,.619,.122),black,[.709,h,0])
    k.box([.709,h,.628],[.019,.168,.021],paper,[0,0,.356])
  }
  upright(k,drum(.128,.176,.413),glass,[-.197,0,0])
  k.moves(t=>place(-.879,.601,.589,[0,-.698*(1-cos(t))]),()=>{
    for(const s of both){
      k.box([.646,.432*s,0],[1.289,.149,.073],cream)
      k.box([.646+.59*s,0,0],[.119,.721,.073],cream)
    }
    k.box([.646,0,0],[1.177,.723,.049],glass)
    k.bar([1.182,-.287,.073],[1.182,.287,.073],.049,steel)
  })
}
function robot(k){
  upright(k,[[0,0],[0,.522],[.094,.522],[.153,.404],[.316,.361],[.316,0]],iron)
  k.moves(t=>place(0,.307,0,[0,.696*sin(t)]),()=>{
    upright(k,drum(0,.105,.411),red)
    k.pad([0,.371,0],[.409,.584,.443],red)
    across(k,drum(-.266,.266,.214),steel,[0,.676,0])
    k.pad([.366,.78,0],[1.348,.245,.262],red,[0,0,.251])
    k.bar([.189,.509,0],[.842,.882,0],.078,steel)
    k.bar([.988,.939,0],[1.363,1.028,0],.071,iron)
    k.ball([1.363,1.028,0],.117,brass)
    for(const s of both)k.tube([[1.363,1.028,0],[1.442,.974,.128*s],[1.442,.814,.114*s],[1.435,.757,.075*s]],.029,iron,{across:[1,0,0]})
  })
}
function hooks(k){
  const fabric=['#436579','cloth']
  k.pad([0,.044,0],[1.874,.088,.926],fabric)
  times(11,i=>times(6,j=>{
    const x=i*.157-.785,z=j*.141-.353
    k.tube([[x,.072,z],[x,.287,z],[x+.037,.358,z],[x+.095,.337,z],[x+.093,.282,z]],.012,paper,{n:6,steps:3})
  }))
  k.moves(t=>place(0,.519+.251*(1-cos(t)),0),()=>{
    k.pad([0,0,0],[1.874,.088,.926],dark)
    times(11,i=>times(6,j=>k.ring([i*.157-.735,-.132,j*.141-.317],.094,.011,pale,[0,pi/2],16)))
  })
}
function video(k){
  frame(k,.865,.678,.426,iron)
  k.pad([0,.876,-.231],[1.903,.364,.566],green)
  for(const s of both){
    k.moves(t=>place(.477*s,1.083,-.194,[0,t*2]),()=>{
      upright(k,drum(0,.117,.274+s*.052),black)
      for(const h of [0,.121]){
        k.ring([0,h,0],.366,.017,steel,[pi/2])
        times(6,(_,a)=>k.bar([0,h,0],[.361*cos(a),h,.361*sin(a)],.02,steel))
      }
      upright(k,drum(0,.147,.079),brass)
    })
    upright(k,drum(.71,1.219,.042),steel,[s*.368,0,.272])
    k.tube([[s*.721,1.12,-.12],[s*.597,1.12,.154],[s*.368,1.12,.304],[0,1.12,.363]],[[.043,.005],[.043,.005],[.043,.005],[.043,.005]],dark,{across:[0,1,0]})
    times(4,i=>across(k,drum(.038,.121,.043),i===0?red:cream,[s*(.312+i*.155),.864,0]))
  }
  upright(k,drum(.716,1.205,.125),steel,[0,0,.216])
}
function chip(k){
  k.pad([0,.092,0],[1.755,.184,1.243],black)
  k.pad([0,.199,0],[1.238,.066,.794],['#476577','metal'])
  for(const s of both)times(5,i=>{
    const x=(i-2)*.341
    k.tube([[x,.089,s*.537],[x,.092,s*.717],[x,.023,s*.832]],[[.055,.019],[.055,.019],[.055,.019]],steel,{across:[1,0,0]})
    k.tube([[x,.148,s*.566],[x,.476,s*.518],[x*.681,.264,s*.275]],.012,brass)
    k.box([x*.681,.251,s*.275],[.127,.038,.113],brass)
    k.bar([x*.681,.241,s*.275],[x*.523,.241,s*.095],.016,copper)
  })
  times(4,i=>k.pad([i*.241-.36,.247,0],[.136,.032,.201],green))
  k.box([0,.265,0],[.939,.021,.027],brass)
}
const patents={
  us2064:bridge,us4750:k=>workingModel('sewing-engine',k),us22186:jar,us30446:henry,
  us59915:cycle,us120057:k=>workingModel('dynamo-engine',k),us139121:jeans,us157124:fence,
  us182346:k=>cleaner(k,false),us233692:pelton,us349983:daimler,us274207:lasting,
  us317828:linotype,us400766:hall,us355139:washer,us373915:telegraph,us388850:kodak,
  us388116:adding,us392046:k=>k.at([0,.138,0],[],()=>pen(k,true)),us589168:kinetoscope,us468226:crown,
  us470918:k=>stairs(k,false),us542846:k=>dieselModel('diesel-1897',k),us617788:k=>stairs(k,true),
  us775134:razor,us766768:bottles,us889823:k=>cleaner(k,true),us1115674:k=>k.at([0,-.036,0],[],()=>garment(k)),
  us1475024:signal,us1834580:lung,us1773079:freezer,us1948384:cyclotron,us3005282:brick,
  us2118318:meter,us2196914:trolley,us2390636:k=>k.at([0,.096,0],[],()=>pen(k,false)),us2297691:xerography,
  us1994488:k=>k.at([0,.003,0],[],()=>helicopter(k)),us2495429:oven,us2988237:robot,us2717437:hooks,us2866012:video,us2981877:chip
}
export function patentModel(id,k){
  if(!Object.hasOwn(patents,id))throw new Error('Unknown patent model '+id)
  return patents[id](k)
}
