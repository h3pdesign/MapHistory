// The same side view sometimes stands for a whole family of inventions.
// Keep the proportions and wheel layouts of those views, then give each a
// chassis, axles and running gear. Coordinates run forward, up and across.
import {lamp,seat,steering,chrome,rubber,glass} from '../cars/parts.js'
import {railKit,cream} from '../trains/parts.js'
import {oak,dark,pale,brass,iron,steel,copper,black,place,drum,upright,across,arc} from './tools.js'
const green=['#315b47','enamel'],red=['#9d3626','enamel'],navy=['#25495e','lacquer'],hide=['#533223','leather'],olive=['#566343','paint']
const both=[-1,1],{PI:pi,sin,cos}=Math
const count=(n,f)=>{for(let i=0;i<n;i++)f(i,i*2*pi/n)}
function wheel(k,r,look,width=.105,n=10){
  const w=width/2,tyre=look===rubber,rim=tyre?.602:.887
  across(k,[[-w*.79,r*rim],[-w,.83*r],[-w*.83,.976*r],[-w*.57,r],[w*.57,r],[w*.83,.976*r],[w,.83*r],[w*.79,r*rim],[-w*.79,r*rim]],look,[0,0,0],40)
  if(tyre)across(k,drum(-w*.73,w*.73,r*.641),steel)
  else k.ring([0,0,0],r*.981,.019*r,iron,[],40)
  count(n,(_,a)=>{
    if(tyre)across(k,drum(-w*.75,w*.75,r*.061),iron,[cos(a)*r*.465,sin(a)*r*.465,0],8)
    else k.bar([0,0,0],[cos(a)*r*.923,sin(a)*r*.923,0],r*.048,look,r*.031,8)
  })
  across(k,drum(-w*1.17,w*1.17,r*.17),look===oak?dark:chrome)
  across(k,drum(-w*1.39,w*1.39,r*.092),brass)
}
function axle(k,x,r,z,look=oak,w=.092,n=10){
  k.bar([x,r,-z],[x,r,z],.032,iron)
  for(const s of both)k.moves(t=>place(x,r,s*z,[0,0,-.52*t/r]),()=>wheel(k,r,look,w,n))
}
function early(k){
  k.bar([0,.516,-.815],[0,.516,.815],.065,dark)
  for(const s of both){
    across(k,drum(-.053,.053,.516),oak,[0,.516,s*.691],44)
    for(const d of both){
      k.box([.174*d,.516,.745*s],[.011,.965,.005],dark)
      k.box([0,.516+.289*d,.762*s],[.574,.054,.04],pale)
      k.box([.195*d,.516+.289*d,.786*s],[.027,.023,.011],dark)
    }
    k.box([0,.516,.778*s],[.121,.122,.102],dark)
  }
}
function carriage(k,id){
  const wagon=id==='wagon',cab=id==='hansom-cab',rick=id==='rickshaw',r=wagon?.285:.341
  if(wagon)for(const d of both)axle(k,d*.619,r,.464,oak,.092,6)
  else axle(k,0,r,.459,cab?green:oak,.067,rick?18:8)
  k.box([0,r+.069,0],[wagon?1.69:.594,.091,.698],dark)
  for(const s of both){
    if(wagon){
      count(4,i=>k.box([0,.444+i*.077,s*(.342+i*.032)],[1.624+i*.064,.072,.054],oak,[s*.382]))
      for(const x of [-.752,0,.752])k.box([x,.564,.424*s],[.042,.351,.022],iron,[s*.382])
      k.box([.858*s,.561,0],[.063,.31,.748],oak,[0,0,-s*.35])
    }else{
      k.pad([0,.617,.333*s],[.582,.327,.046],cab?green:oak)
      k.bar([.151,.477,.316*s],[1.302,.587,.234*s],.021,oak)
    }
  }
  if(wagon)return k.bar([.741,.363,0],[1.361,.215,0],.035,oak)
  if(!cab&&!rick){
    k.at([0,.437,0],[-pi/2],()=>arc(k,[.309,.355],[-pi/2,pi/2],[0,.482],red))
    for(const y of [.511,.918])k.at([0,y,0],[-pi/2],()=>arc(k,[.348,.368],[-pi/2,pi/2],[0,.027],brass))
    k.tube([[.168,.527,0],[.599,.605,0],[.928,.843,0],[1.327,.879,0]],.031,oak)
    return
  }
  seat(k,[0,.596,0],.576,hide,{back:.329,deep:.373,thick:.079})
  for(const s of both)for(const d of both)k.bar([s*.269,.716,d*.324],[s*.269,1.224,d*.324],.023,iron)
  k.pad([0,1.239,0],[.702,.064,.781],cab?green:black)
  k.box([-.281,.937,0],[.052,.596,.624],cab?green:hide)
  if(cab){
    seat(k,[-.438,.958,0],.517,black,{back:.193,deep:.315,thick:.068})
    for(const s of both)k.box([0,.958,s*.326],[.492,.362,.024],glass)
  }
}
function bike(k,id){
  const motor=id==='motorcycle',running=id==='bicycle-running',r=motor?.27:.326
  for(const s of both){
    k.moves(t=>place(s*.599,r,0,[0,0,-2*t]),()=>wheel(k,r,running?oak:iron,.054,motor?22:9))
    for(const d of both)k.bar([s*.599,r,d*.056],[s*.493,.713,d*.043],.019,running?oak:iron)
  }
  k.bar([-.493,.714,0],[.493,.714,0],running?.046:.022,running?oak:green)
  k.bar([.493,.714,0],[.44,.909,0],.019,iron)
  k.bar([.44,.909,-.245],[.44,.909,.245],.022,oak)
  k.ball([-.245,.789,0],[.171,.053,.106],hide)
  k.bar([-.245,.689,0],[-.245,.782,0],.024,iron)
  if(running)return
  k.bar([-.599,r,0],[.083,.193,0],.018,iron)
  k.bar([.083,.193,0],[.471,.707,0],.018,iron)
  if(id==='bicycle'){
    k.bar([-.245,.713,0],[.083,.193,0],.021,green)
    for(const d of both)k.bar([-.599,r+d*.048,.084],[.083,.193+d*.096,.084],.009,iron)
    k.moves(t=>place(.083,.193,0,[0,0,-t]),()=>{
      k.ring([0,0,.084],.096,.013,chrome)
      for(const s of both){
        k.bar([0,0,s*.094],[.129*s,0,s*.094],.013,steel)
        k.bar([.129*s,0,s*.094],[.129*s,0,s*.186],.022,rubber)
      }
    })
  }else if(motor){
    k.pad([.114,.621,0],[.476,.151,.22],red,[],.056)
    upright(k,drum(.216,.537,.098),iron)
    count(7,i=>upright(k,drum(.29+i*.034,.302+i*.034,.117),steel))
    k.tube([[.084,.491,0],[.201,.393,.107],[.131,.134,.12],[-.695,.139,.114]],.024,chrome)
    lamp(k,[.593,.742,0],.077,{bowl:black})
  }else for(const s of both){
    k.bar([-.606,r,.078*s],[.187,.236,s*.078],.014,iron)
    k.bar([.187,.236,s*.078],[.187,.236,s*.182],.027,oak)
  }
}
function chassis(k,id){
  const early=id==='car-early',steam=id==='steam-carriage',classic=id==='car-classic',lorry=id==='lorry',jeep=id==='jeep'
  const body=jeep?olive:lorry?red:classic?black:early?green:oak,r=lorry?.171:jeep?.209:early||steam?.283:.223
  axle(k,-.601,r,.423,early||steam||classic?oak:rubber,.105)
  axle(k,.624,early||steam?r*.761:r,.423,early||steam||classic?oak:rubber,.105)
  if(lorry)axle(k,-.968,r,.423,rubber,.105)
  const y=r+.073
  k.pad([0,y,0],[2.09,.116,.706],body)
  for(const s of both){
    k.box([0,y-.06,s*.253],[1.97,.071,.066],iron)
    if(!early&&!steam){
      for(const x of [-.601,.624])k.at([x,r,.421*s],[],()=>arc(k,[r+.019,r+.041],[.147,pi-.147],[-.076,.076],body))
      k.box([0,y,.399*s],[.755,.036,.092],black)
    }
  }
  if(lorry){
    k.pad([-.36,y+.334,0],[1.436,.604,.783],cream)
    for(const s of both)count(4,i=>k.box([-.358,y+.106+i*.132,s*.394],[1.425,.028,.016],steel))
    k.pad([.643,y+.228,0],[.551,.356,.716],body)
    k.box([.636,y+.519,0],[.521,.225,.669],glass)
    for(const s of both)for(const d of both)k.bar([.647+.232*d,y+.364,s*.334],[.647+.232*d,y+.654,s*.334],.018,red)
    k.pad([.627,y+.657,0],[.577,.063,.758],red)
  }else{
    k.box([-.446,y+.139,0],[.635,.176,.676],body)
    seat(k,[-.396,y+.252,0],.645,hide,{deep:.311,back:.256,thick:.091})
    steering(k,[-.05,y+.398,-.163],.101,{lean:.966,column:.484,look:oak})
  }
  if(steam){
    upright(k,[[0,0],[0,.226],[.536,.222],[.64,.06],[.834,.068],[.864,.095],[.884,.093],[.884,0]],copper,[-.841,y,0])
    for(const h of [.111,.496])k.ring([-.841,y+h,0],.223,.012,brass,[pi/2])
  }
  if(early||steam){
    k.pad([.661,y+.146,0],[.633,.204,.637],body)
    k.pad([.663,y+.454,0],[.675,.408,.631],glass)
    for(const s of both)for(const d of both)k.bar([.658+.313*d,y+.225,.317*s],[.658+.313*d,y+.661,.317*s],.017,body)
    k.pad([.663,y+.684,0],[.763,.069,.747],black)
    return
  }
  if(!lorry){
    k.pad([.604,y+.177,0],[.842,.265,.641],body)
    if(jeep){
      k.box([-.94,y+.162,0],[.123,.281,.671],body)
      for(const s of both)k.box([-.744,y+.169,s*.344],[.535,.274,.038],body)
      across(k,drum(-.102,.102,.205),rubber,[-1.144,y+.177,0])
    }else{
      k.pad([-.242,y+.783,0],[1.206,.073,.821],black)
      for(const s of both)for(const x of [-.778,.207])k.bar([x,y,.357*s],[x,y+.799,.357*s],.019,black)
    }
    k.box([.171,y+.477,0],[.021,.39,.682],glass,[0,0,.207])
    for(const s of both)k.box([.171,y+.477,s*.345],[.03,.403,.029],body,[0,0,.207])
  }
  k.pad([1.019,y+.162,0],[.076,.287,.593],body)
  count(9,i=>k.box([1.061,y+.157,i*.041-.164],[.014,.218,.019],iron))
  for(const s of both)lamp(k,[1.077,y+.231,.274*s],.065,{bowl:body})
  k.box([1.096,y-.012,0],[.072,.075,.923],steel)
}
function saloon(k,stream){
  const tone=stream?navy:['#99473a','lacquer']
  for(const x of [-.61,.585])axle(k,x,.174,.391,rubber,.114)
  // Stations across the bonnet, cabin and tail. The second skin is glazing.
  const shaper=(sections,colour)=>k.loft(sections.map(([x,low,top,w])=>k.oval(0,0,0,w,(top-low)/2,28,stream?3:5).map(([z,,y])=>[x,y+(top+low)/2,z])),colour,{smooth:stream})
  shaper([[-1.064,.215,stream?.298:.413,.271],[-.885,.144,.461,.383],[-.674,.139,.471,.406],[.348,.128,.471,.408],[.791,.151,.438,.392],[1.028,.208,.371,.298]],tone)
  const stations=stream?[[-.944,.367,.382,.279],[-.491,.441,.674,.351],[-.213,.441,.728,.356],[.145,.441,.714,.355],[.431,.441,.616,.332],[.624,.414,.454,.302]]:[[-.73,.421,.465,.312],[-.426,.446,.719,.338],[.227,.446,.713,.342],[.514,.421,.46,.327]]
  shaper(stations,glass)
  for(const s of both){
    k.tube(stations.map(([x,,h,w])=>[x,h-.028,s*w*.843]),.017,tone)
    k.bar([-.108,.433,s*.392],[-.108,.709,s*.318],.019,tone)
    k.bar([-.106,.149,s*.398],[-.106,.446,s*.402],.006,black)
    k.bar([-.049,.398,.405*s],[.064,.398,.405*s],.011,chrome)
    lamp(k,[1.011,.332,s*.245],.056)
    k.box([-.997,.309,s*.255],[.036,.061,.099],red)
    seat(k,[.084,.476,s*.143],.217,hide,{back:.146,deep:.179,thick:.043,pleats:3})
  }
  k.pad([-.095,.711,0],[stream?.527:.696,.036,.566],tone)
  k.pad([.989,.219,0],[.091,.056,.708],chrome)
  count(4,i=>k.box([1.028,.274+i*.021,0],[.018,.01,.284],steel))
}
function locomotive(k,roller){
  const train=railKit(1.435,1,k)
  k.at([0,roller?.008:.1372,0],[],()=>{
    if(!roller)train.track(-4.3,4.3)
    train.wheelset(-2.086,1.011,{spokes:12,tone:red})
    if(roller){
      across(k,drum(-1.026,1.026,.916),steel,[2.424,.916,0])
      across(k,drum(-1.218,1.218,.593),green,[2.424,.916,0])
      for(const s of both)k.bar([2.424,.916,1.15*s],[2.424,2.073,s*.812],.083,iron)
    }else{
      train.wheelset(.086,1.011,{spokes:12,tone:red})
      train.wheelset(2.36,.651,{spokes:10,tone:red})
      for(const s of both)k.moves(t=>place(-1+.409*cos(t/1.011),1.011-.409*sin(t/1.011),s*.924),()=>k.box([0,0,0],[2.31,.139,.064],steel))
    }
    k.box([0,1.514,0],[6.774,.294,1.387],red)
    train.boiler({y:2.398,r:.843,front:2.857,smoke:1.662,back:-1.002,end:-1.64,tone:green,band:brass})
    train.dome(.1,3.205,.626,.341,brass)
    train.chimney(2.136,3.18,4.612,.263,black,'cap',brass)
    if(roller){
      for(const s of both)for(const d of both)k.bar([-2.317+d*.972,1.613,s*1.034],[-2.317+d*.972,4.148,s*1.034],.046,iron)
      k.pad([-2.317,4.17,0],[2.62,.145,2.494],green)
      k.box([-2.664,2.109,0],[1.239,.946,1.556],green)
    }else train.cab({x0:-3.418,x1:-1.467,y0:1.664,y1:4.188,w:1.108,tone:green,windows:[[-2.247,3.316,.828,.926]]})
  },.28)
}
function coach(k,id){
  const lift=id==='trolleybus'?0:id==='suspension-railway'?.008:.042
  k.at([0,lift,0],[],()=>passengerCar(k,id))
}
function passengerCar(k,id){
  const tram=id==='tram',bus=id==='trolleybus',hanging=id==='suspension-railway',underground=id==='underground',rack=id==='rack-railway',cable=id==='cable-car',grade=rack||cable
  const body=rack||bus?green:tram||cable?red:navy,w=underground?.37:.291,h=hanging?.389:bus?.302:.263
  if(!hanging&&!bus){
    const train=railKit(1.435,1,k)
    k.at([0,.056,0],[],()=>{
      train.track(-5.864,5.864)
      for(const x of tram||grade?[-3,3]:[-3.866,-2.661,2.661,3.866])train.wheelset(x,.504,{pockets:5})
    },.2)
    if(rack){
      k.box([0,.064,0],[2.345,.061,.049],iron)
      count(41,i=>k.box([(i-20)*.056,.111,0],[.025,.038,.045],steel))
      for(const x of [-.6,.6])gear(k,x,.156,0,.052,7)
    }
    if(cable)k.bar([-1.184,.086,0],[1.184,.086,0],.014,steel)
  }
  if(bus)for(const s of both)axle(k,.656*s,.159,.299,rubber,.081)
  k.pad([0,h+.099,0],[1.988,.241,2*w],body)
  k.box([0,h+.41,0],[1.937,.397,w*1.92],glass)
  k.pad([0,h+.608,0],[2.033,.102,w*2.15],cream,[],.049)
  for(const s of both){
    k.box([0,h+.229,w*s],[1.985,.044,.023],cream)
    count(8,i=>k.box([(i-3.5)*.274,h+.396,w*s],[.04,.345,.042],body))
    k.box([.98*s,h+.401,0],[.041,.344,.033],body)
    k.box([.986*s,h+.123,0],[.016,.031,w*2],cream)
    if(bus||tram){
      const z=bus?.131*s:0
      if(bus||s===1){
        k.bar([.207,h+.657,z],[-.948,h+1.079,z],.014,iron)
        k.bar([-1.19,h+1.079,z],[1.193,h+1.079,z],.009,copper)
      }
    }
    if(hanging){
      k.bar([s*.599,h+.603,0],[s*.599,1.231,0],.025,iron)
      across(k,drum(-.057,.057,.085),steel,[s*.599,1.235,0])
      for(const d of both)k.bar([s*1.206,0,d*.36],[s*1.092,1.361,0],.031,green)
    }
    lamp(k,[.999,h+.154,s*.182],.043)
    count(5,i=>k.pad([i*.367-.732,h+.238,s*.169],[.216,.056,.154],hide))
  }
  if(hanging)k.box([0,1.357,0],[2.396,.101,.136],green)
  if(underground)k.at([0,.136,0],[0,pi/2],()=>{
    arc(k,[.975,1.103],[0,pi],[.184,.459],iron,32)
    for(const s of both)k.box([1.039*s,-.068,.321],[.128,.136,.273],iron)
    count(17,i=>arc(k,[.979,1.103],[pi*i/17,pi*(i+.94)/17],[.159,.191],steel))
  })
}
function incline(k,id){
  const angle=id==='cable-car'?.138:.213
  k.at([0,1.1728*sin(angle),0],[0,0,angle],()=>coach(k,id))
}
function ropeway(k){
  for(const s of both){
    const x=s*1.017,y=1.437-.177*x
    for(const d of both)k.bar([x,.009,d*.361],[x,y,0],.029,iron)
    across(k,drum(-.107,.107,.079),green,[x,y,0])
  }
  k.bar([-1.204,1.732,0],[1.204,1.306,0],.019,iron)
  k.moves(t=>{const x=.62*sin(t);return place(x,1.43-.177*x,0)},()=>{
    across(k,drum(-.056,.056,.076),brass)
    k.bar([0,0,.039],[0,-.39,.039],.023,iron)
    k.wedge([-.216,.216,.147],-.756,[-.34,.34,.241],-.389,green)
    k.box([0,-.393,0],[.689,.043,.481],iron)
  })
}
function crawler(k){
  for(const s of both){
    for(const x of [-.721,.721])across(k,drum(-.085,.085,.187),olive,[x,.211,s*.342])
    count(4,i=>across(k,drum(-.075,.075,.121),steel,[(i-1.5)*.306,.142,s*.342]))
    k.at([0,.211,s*.342],[],()=>{
      for(const d of both){
        k.at([d*.721,0,0],[],()=>arc(k,[.184,.211],[-d*pi/2,-d*pi/2+pi],[-.106,.106],iron))
        count(23,i=>k.box([(i-11)*.064,d*.196,0],[.052,.035,.23],black))
      }
    })
  }
  k.pad([0,.509,0],[1.563,.263,.654],olive)
  k.pad([.317,.749,0],[.838,.249,.611],olive)
  upright(k,drum(.844,1.187,.038),black,[.583,0,0])
  seat(k,[-.396,.676,0],.483,hide,{back:.278,deep:.35,thick:.072})
  for(const s of both)count(10,i=>k.box([.122+.054*i,.756,.311*s],[.023,.166,.019],iron))
}
function gear(k,x,y,z,r,n){
  k.moves(t=>place(x,y,z,[0,0,(z>.15?1:-1)*t*15/n]),()=>{
    across(k,drum(-.067,.067,r*.921),steel)
    across(k,drum(-.098,.098,r*.382),brass)
    count(n,(_,a)=>k.box([r*.955*cos(a),r*.955*sin(a),0],[r*.155,pi*r/n,.116],steel,[0,0,a]))
  })
}
function gearbox(k){
  k.pad([0,.076,0],[1.943,.152,1.08],green)
  k.pad([0,.644,-.471],[1.826,1.188,.103],green)
  for(const [x,y,z,r,n] of [[-.58,.452,.177,.231,15],[-.58,.992,.092,.307,20],[0,.992,.177,.269,18],[0,.452,.092,.269,18],[.535,.992,.092,.265,17]]){
    k.bar([x,y,-.492],[x,y,.384],.053,iron)
    gear(k,x,y,z,r,n)
  }
  k.bar([.569,1.075,-.425],[.79,1.566,-.324],.029,steel)
  k.ball([.79,1.566,-.324],.076,black)
}
function chain(k){
  count(7,i=>{
    const x=(i-3)*.338
    across(k,drum(-.186,.186,.121),steel,[x,.161,0])
    across(k,drum(-.243,.243,.071),iron,[x,.161,0])
    if(i===6)return
    for(const s of both){
      const z=s*(i%2?.198:.134)
      k.box([x+.169,.161,z],[.338,.198,.056],green)
      for(const d of [x,x+.338])across(k,drum(-.028,.028,.157),green,[d,.161,z])
    }
  })
}
function brakes(k,disc){
  const x=disc?-.167:-.519,r=disc?.732:.523
  k.moves(t=>place(x,r,0,[0,0,-t]),()=>{
    if(!disc)return wheel(k,r,green,.167)
    across(k,drum(-.068,.068,r),steel)
    across(k,drum(-.177,.177,.318),iron)
    across(k,drum(-.192,.192,.119),brass)
    count(5,(_,a)=>across(k,drum(-.218,.218,.042),chrome,[.216*cos(a),.216*sin(a),0],8))
    count(27,(_,a)=>across(k,drum(-.071,.071,.016),iron,[.621*cos(a),.621*sin(a),0],8))
  })
  if(disc){
    k.pad([.479,.732,0],[.231,.811,.416],red,[],.082)
    for(const s of both)across(k,drum(-.213,.213,.129),red,[.434,.732+s*.153,0])
  }else{
    k.at([x,r,0],[],()=>arc(k,[.538,.609],[-.528,.528],[-.116,.116],iron))
    k.bar([.046,.523,0],[.451,.523,0],.039,steel)
    k.turned(drum(.339,.846,.216),green,{centre:[0,.523,0]})
    k.tube([[.829,.523,0],[1.132,.523,0],[1.163,1.063,0],[.958,1.094,0]],.023,copper)
    upright(k,drum(.911,1.319,.154),green,[.865,0,0])
  }
}
function suspension(k){
  axle(k,0,.371,.815,rubber,.236)
  k.ball([0,.371,0],[.151,.153,.226],iron)
  for(const s of both){
    k.box([0,.693,s*.49],[1.123,.086,.093],green)
    count(4,i=>{
      const w=.471-i*.076
      k.tube([[-w,.641-.052*i,s*.49],[0,.469-.018*i,s*.49],[w,.641-.052*i,s*.49]],[[.044,.009],[.044,.009],[.044,.009]],steel)
    })
  }
}
function coupler(k){
  for(const s of both)k.at([0,.234,0],[0,s===1?0:pi],()=>{
    k.pad([.779,0,0],[.667,.468,.553],green)
    k.box([.384,0,0],[.361,.193,.181],iron)
    k.pad([.137,0,.11],[.273,.34,.422],steel)
    upright(k,drum(-.198,.209,.081),brass,[.096,0,.224])
    k.bar([.827,.201,0],[.827,.691,0],.028,iron)
    k.ring([.827,.71,0],.073,.017,iron)
    k.pad([-.104,0,.205],[.304,.253,.139],iron)
  })
}
function wiper(k){
  k.wedge([-1.024,1.024,.044],0,[-.763,.763,.044],1.118,glass)
  for(const s of both)k.bar([s*1.024,.029,0],[s*.763,1.118,0],.027,iron)
  for(const [x,y] of [[1.047,.024],[.769,1.118]])k.bar([-x,y,0],[x,y,0],.025,iron)
  across(k,drum(-.059,.119,.061),chrome,[0,.099,0])
  k.moves(t=>place(0,.098,.095,[0,0,.931*sin(2*t+.657)]),()=>{
    k.bar([0,0,0],[0,.63,0],.023,chrome)
    k.box([0,.653,-.018],[.639,.039,.037],rubber)
  })
}
function signal(k,rail){
  upright(k,[[0,0],[0,.254],[.061,.254],[.087,.082],[.161,.04],[1.659,.038],[1.659,0]],iron)
  if(rail){
    for(const s of both)count(6,i=>k.bar([0,.237+i*.178,0],[.168*s,.237+i*.178,0],.011,steel))
    k.moves(t=>place(0,1.582,.094,[0,0,-.331*(1-cos(t))]),()=>{
      k.box([.481,0,0],[1.161,.169,.05],red)
      k.box([.817,0,0],[.124,.171,.053],cream)
      across(k,drum(-.071,.071,.088),green)
    })
  }else{
    k.pad([0,1.319,0],[.533,1.371,.332],green,[],.081)
    for(const [y,c] of [[1.762,red],[1.321,['#ec9f29','gem']],[.889,['#4a9654','gem']]]){
      k.ball([0,y,.169],[.166,.166,.048],c)
      k.ring([0,y,.179],.169,.018,black)
      k.at([0,y,.152],[],()=>arc(k,[.176,.192],[.145,pi-.145],[0,.19],iron))
    }
  }
}
function pump(k){
  k.pad([0,.046,0],[1.028,.092,.635],iron)
  k.pad([0,.705,0],[.864,1.316,.556],red,[],.093)
  k.ball([0,1.545,0],.198,cream)
  k.pad([0,1.022,.272],[.642,.352,.052],cream)
  count(15,i=>{const a=i*pi/14;k.bar([.196*cos(a),.942+.143*sin(a),.303],[.233*cos(a),.942+.18*sin(a),.303],.006,black)})
  k.bar([0,.943,.308],[.123,1.063,.308],.011,iron)
  across(k,drum(.271,.302,.109),chrome,[0,.419,0])
  k.tube([[.399,.964,0],[.61,.934,0],[.637,.237,0],[.883,.229,0],[.887,1.055,0]],.028,rubber)
  k.pad([.876,1.126,0],[.134,.221,.104],iron)
  k.bar([.878,1.231,0],[.726,1.338,0],.028,steel)
}
function stud(k){
  k.pad([0,.103,0],[1.881,.206,1.126],iron)
  k.wedge([-.658,.658,.47],.201,[-.496,.496,.318],.571,steel,.067)
  for(const s of both)for(const d of both){
    k.ball([.219*s,.408,d*.391],[.123,.122,.069],cream)
    k.ring([.219*s,.408,d*.399],.119,.018,iron,[d*.386])
  }
}
function roadway(k,motor){
  if(motor){
    k.pad([0,.075,0],[2.452,.15,1.324],iron)
    k.box([0,.168,0],[2.449,.061,.099],green)
    for(const s of both){
      count(6,i=>k.box([(i-2.5)*.406,.151,.323*s],[.211,.008,.021],cream))
      k.box([0,.151,.562*s],[2.414,.008,.021],cream)
      count(9,i=>k.bar([(i-4)*.288,.131,.629*s],[(i-4)*.288,.266,.629*s],.012,iron))
      k.box([0,.243,.629*s],[2.384,.056,.014],steel)
      k.at([-.647*s,.153,.439*s],[0,s>0?pi:0],()=>saloon(k,false),.153)
    }
  }else{
    k.box([0,.083,0],[2.119,.166,.982],dark)
    for(const [n,r,h,c] of [[10,.105,.199,steel],[17,.062,.359,iron],[30,.035,.452,pale]]){
      count(n,i=>count(Math.floor(.49/r),j=>{
        const x=(2*i+1-n)*r
        k.ball([x,h-.092*x*x,.489-(2*j+1)*r],[r,.94*r,r],c,{n:8})
      }))
    }
  }
}
const road={
  'wheel-early':early,wagon:carriage,chariot:carriage,rickshaw:carriage,'hansom-cab':carriage,
  'steam-carriage':chassis,'car-early':chassis,'car-classic':chassis,lorry:chassis,jeep:chassis,
  'car-modern':k=>saloon(k,false),'car-streamlined':k=>saloon(k,true),
  bicycle:bike,'bicycle-running':bike,velocipede:bike,motorcycle:bike,tyre:k=>k.at([0,.786,0],[],()=>wheel(k,.786,rubber,.376)),
  locomotive:k=>locomotive(k,false),'road-roller':k=>locomotive(k,true),'rack-railway':incline,'cable-car':incline,
  'railway-carriage':coach,trolleybus:coach,tram:coach,underground:coach,'suspension-railway':coach,ropeway,
  'tracked-vehicle':crawler,gearbox,chain,brake:k=>brakes(k,false),'disc-brake':k=>brakes(k,true),
  'axle-suspension':suspension,coupler,wiper,'railway-signal':k=>signal(k,true),'traffic-light':k=>signal(k,false),
  'petrol-pump':pump,'road-stud':stud,'road-section':k=>roadway(k,false),motorway:k=>roadway(k,true)
}
export function roadStudy(id,k){
  if(!Object.hasOwn(road,id))return false
  road[id](k,id)
  return true
}
