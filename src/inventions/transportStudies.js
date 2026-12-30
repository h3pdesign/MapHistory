import * as T from 'three'
import {across,black,brass,dark,drum,iron,oak,pale,steel,upright} from './tools.js'
import {draw as balloon} from './balloon.js'
import {draw as sextant} from './sextant.js'
import {rocketModel} from './rocketModels.js'
import {buildEarlyPlane} from '../earlyPlaneModel.js'
import {buildPlane} from '../planeModel.js'
import {buildAirship} from '../airships.js'
import {airliners} from '../planes/airliners.js'
import {builds} from '../planes/more/builds.js'
import {britishOdd} from '../planes/more/britishOdd.js'
import {jets} from '../planes/more/jets.js'

const pi=Math.PI,sides=[1,-1],red=['#a53e2b','enamel'],gold=['#dda13e','paint'],cloth=['#e3d3ac','cloth']
const grey=['#79868b','metal'],blue=['#345879','paint'],sea=['#437989','enamel'],white=['#efebe1','paint'],pane=['#203848','enamel']
const around=(n,fn)=>{for(let i=0;i<n;i++){const a=i*2*pi/n;fn(Math.cos(a),Math.sin(a),a,i)}}
const wire=(k,a,b,r=.004,look=dark)=>k.bar(a,b,r,look,r,6)

// A study can represent several historical events. Pick one corresponding
// aircraft from the gallery rather than attributing its details to each event.
const early={glider:'lilienthal',monoplane:'bleriot',biplane:'bis14'}
const flight={helicopter:builds.fw61,'jet-aircraft':britishOdd.he178,'swept-wing':builds.p1101,'flying-bomb':jets.fi103,airliner:airliners.dc3}
function aircraft(k,id){
  const m=id==='airship'?buildAirship('pl6',false):early[id]?buildEarlyPlane(early[id]):buildPlane(flight[id],{mounted:true})
  try{
    m.group.updateMatrixWorld(true)
    const box=new T.Box3().setFromObject(m.group),size=box.getSize(new T.Vector3()),scale=2.57/Math.max(size.x,size.z),centre=box.getCenter(new T.Vector3())
    k.at([-centre.x*scale,-box.min.y*scale,-centre.z*scale],[],()=>{
      m.group.traverseVisible(mesh=>{
        if(!mesh.isMesh||mesh.material.polygonOffset)return
        const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld),mat=mesh.material
        const colour=mat.color.clone(),attr=g.attributes.color
        if(attr){
          colour.setRGB(0,0,0)
          const rgb=new T.Color()
          for(let i=0;i<attr.count;i++)colour.add(rgb.fromBufferAttribute(attr,i))
          colour.multiplyScalar(1/attr.count)
        }
        if(!g.attributes.normal)g.computeVertexNormals()
        k.add(g,['#'+colour.getHexString(),mat.transparent?'glass':mat.metalness>.38?'metal':'paint'])
      })
    },scale)
  }finally{m.dispose()}
}

// Open planked shell. Both the inside of the boat and the upturned ends
// are visible above the waterline. The longitudinal battens follow the ribs.
function canoe(k,long,w,h,look=oak){
  const at=(u,v)=>[u*long,.046+h*(v*v+.69*u**4),w*v*(1-.951*u**4)]
  const ring=(u,q)=>Array.from({length:15},(_,i)=>{const [x,y,z]=at(u,(i-7)/7);return [x,y+q,z*(q?.895:1)]})
  const frames=Array.from({length:25},(_,i)=>i/12-1)
  for(let i=1;i<frames.length;i++)k.loft([frames[i-1],frames[i]].map(u=>[...ring(u,0),...ring(u,.02).reverse()]),look)
  for(const s of sides){
    k.tube(frames.map(u=>at(u,s)),.014,dark,{steps:1,n:7})
    for(const v of [.47,.69,.862])k.tube(frames.map(u=>at(u,v*s)),.005,pale,{steps:1,n:6})
    k.bar(at(s,0),at(s,1),.019,dark)
  }
  for(const u of [-.68,-.35,0,.35,.68]){
    k.tube(ring(u,.024),.011,dark,{across:[1,0,0],steps:1,n:7})
    k.box([u*long,at(u,.81)[1]+.017,0],[.068,.022,w*1.52*(1-.95*u**4)],pale)
  }
}
function sail(k,x,y,h,w){
  const at=(a,b)=>[x+.167*(1-a*a)*Math.sin(pi*b),y+h*b-.037*(1-a*a),a*w*(.83+.17*b)]
  k.bar([x,.239,0],[x,y+h+.112,0],.024,dark,.013)
  for(let i=0;i<14;i++){
    const strip=a=>Array.from({length:9},(_,j)=>at(a,j/8))
    const row=a=>{const edge=strip(a);return [...edge,...edge.toReversed().map(([x,y,z])=>[x-.005,y,z])]}
    k.loft([row(i/7-1),row((i+1)/7-1)],i%4===0?['#cdb888','cloth']:cloth)
  }
  for(const b of [0,1])k.bar(at(-1,b),at(1,b),.014,oak)
  for(const s of sides){
    wire(k,[x,y+h+.104,0],[s*.89,.254,0])
    wire(k,[x,y+h+.089,0],at(s,1))
    wire(k,at(s,0),[x-.361,.264,s*.126])
  }
}
function boats(k,id){
  if(id==='dugout'){
    canoe(k,1.176,.224,.247)
    for(const s of sides){
      k.bar([-.471,.37,s*.051],[.66,.319,s*.118],.011,dark)
      k.ball([.727,.316,s*.123],[.166,.013,.046],pale)
    }
  }else if(id==='star-canoe'){
    for(const s of sides)k.at([0,0,s*.339],[],()=>canoe(k,1.143,.136,.185))
    for(let i=-5;i<=5;i++)k.box([i*.121,.271,0],[.111,.028,.907],oak)
    for(const x of [-.522,.527])for(const s of sides)for(let j=0;j<4;j++)k.ring([x+j*.013,.256,s*.357],.069,.005,dark,[0,pi/2,0])
    sail(k,.046,.483,.873,.512)
    k.tube([[-.86,.239,0],[-.83,.394,0],[-.735,.497,0]],.018,oak)
  }else if(id==='trireme'){
    canoe(k,1.218,.16,.172)
    k.box([0,.233,0],[1.842,.041,.356],dark)
    for(let i=-18;i<=18;i++)k.box([i*.048,.261,0],[.043,.014,.247],pale)
    for(const s of sides){
      k.bar([-.913,.26,s*.204],[.913,.26,s*.204],.018,red)
      for(let j=0;j<3;j++){
        const count=j===2?31:27
        for(let i=0;i<count;i++){
          const x=(i-(count-1)/2)*.054+j*.009,z=.123+j*.044
          const a=[x,.149+j*.051,z*s],b=[x-.096,.057,(z+.242)*s]
          wire(k,a,b,.005,oak)
          k.ball(b,[.011,.005,.051],pale,{turn:[s*.39,-s*.397,0],n:7})
        }
      }
      for(let i=-8;i<=8;i++){
        const x=i*.101
        k.bar([x,.209,s*.12],[x,.266,s*.201],.009,oak)
        across(k,drum(-.009,.009,.038),brass,[x,.294,s*.181],14)
      }
    }
    k.tube([[-1,.227,0],[-1.222,.395,0],[-1.186,.559,0],[-1.089,.58,0]],.022,red)
    k.bar([1.108,.163,0],[1.406,.105,0],.068,brass,.012)
    sail(k,.041,.402,.618,.511)
  }else{
    const reed=id==='reed-boat'
    for(let i=-4;i<=4;i++){
      const l=1.09-.039*Math.abs(i),z=i*.091,h=reed?.455:.046
      const frame=Array.from({length:15},(_,j)=>{const u=j/7-1;return [l*u,.123+h*u**4+.037*Math.abs(i)/4,z*(1-(reed?.88:.03)*u**4)]})
      k.tube(frame,.05,reed?pale:oak,{steps:2,n:10})
      if(reed)for(const d of [-.025,0,.025])k.tube(frame.map(([x,y,z])=>[x,y+.043,z+d]),.007,dark,{steps:1,n:6})
    }
    for(let i=-5;i<=5;i++){
      const x=i*.144,h=.198+(reed?.46:.04)*x**4
      k.bar([x,h,-.421],[x,h,.421],.017,dark)
    }
    k.box([0,.225,0],[.678,.051,.502],oak)
    sail(k,0,.387,.862,.521)
  }
}

function propeller(k,x,y,z,r,look=brass){
  k.turned(drum(-r*.21,r*.21,r*.187),look,{centre:[x,y,z]})
  around(3,(u,v,a)=>k.at([x,y,z],[a,0,0],()=>{
    const rings=[[.086,.034],[.246,.124],[.544,.249],[.819,.237],[.97,.124],[1,.016]]
    k.loft(rings.map(([h,w])=>Array.from({length:14},(_,i)=>{
      const q=i*pi/7,s=.96-.68*h,b=w*Math.sin(q),d=.031*Math.cos(q)
      return [r*(b*Math.sin(s)+d*Math.cos(s)),r*h,r*(b*Math.cos(s)-d*Math.sin(s)+h*h*.16)]
    })),look,{smooth:true})
  }))
}
function hull(k,paint,screw=true){
  const levels=[[.074,.985,.136],[.116,1.085,.183],[.21,1.153,.214],[.358,1.205,.231]]
  const deck=([y,l,w])=>Array.from({length:56},(_,i)=>{
    const a=pi*i/28,x=Math.cos(a)
    return [l*x,y,w*Math.sin(a)*(1+.35*x*x)*(1-.777*x**6)]
  })
  k.loft(levels.map(deck),paint,{smooth:true})
  k.loft([deck([.356,1.21,.233]),deck([.38,1.212,.233])],oak)
  for(const s of sides)for(let i=-9;i<=9;i++){
    const x=i*.098
    across(k,drum(-.003,.003,.012),pane,[x,.315,s*deck([.36,1.21,.233])[Math.round(Math.acos(x/1.21)*28/pi)][2]],10)
  }
  if(!screw)return
  k.bar([-.775,.12,0],[-1.171,.122,0],.014,steel)
  propeller(k,-1.152,.122,0,.104)
}
function steamer(k,id){
  const paddle=id==='paddle-steamer'
  hull(k,black,!paddle)
  k.pad([0,.45,0],[.906,.153,.319],white)
  for(const s of sides){
    for(let i=-6;i<=6;i++)k.box([i*.068,.461,s*.161],[.034,.058,.009],pane)
    if(paddle){
      k.bar([0,.272,0],[0,.272,s*.411],.031,steel)
      for(const z of [.274,.409])k.ring([0,.272,s*z],.208,.013,red)
      around(12,(x,y,a)=>{
        for(const z of [.274,.409])wire(k,[0,.272,s*z],[.22*x,.272+.22*y,s*z],.009,red)
        k.box([x*.214,.272+y*.214,s*.34],[.063,.014,.169],oak,[0,0,a])
      })
    }
  }
  for(const x of paddle?[-.194,.197]:[.058]){
    upright(k,drum(.521,.886,.059),paddle?black:gold,[x,0,0])
    upright(k,drum(.816,.901,.063),iron,[x,0,0])
    upright(k,drum(.901,.904,.052),black,[x,0,0])
  }
  for(const x of paddle?[-.694,.698]:[-.846,-.577,-.27,.286,.586,.846]){
    const h=1.537-Math.abs(x)*.536
    k.bar([x,.38,0],[x,h,0],.018,dark,.008)
    for(const s of sides)wire(k,[x,h,0],[x-s*.154,.38,s*.118])
    for(const y of [h-.088,h-.265])k.bar([x,y,-.211],[x,y,.211],.008,oak)
  }
}

function container(k){
  hull(k,blue)
  k.pad([-.823,.542,0],[.212,.36,.349],white)
  k.box([-.823,.741,0],[.248,.064,.427],pane)
  k.box([-.823,.783,0],[.268,.021,.443],white)
  upright(k,drum(.771,.97,.009),iron,[-.823,0,0])
  k.bar([-.823,.931,-.092],[-.823,.931,.092],.007,steel)
  k.box([-.989,.57,0],[.085,.377,.142],red)
  const paints=[blue,gold,red,sea,white,iron]
  for(let x=0;x<8;x++)for(let y=0;y<(x===7?2:x%3===0?3:4);y++)for(let z=-2;z<=2;z++){
    const a=x*.209-.576,b=.426+y*.085,c=z*.079
    k.box([a,b,c],[.204,.082,.075],paints[(x*17+y*7+z+3)%paints.length])
    if(Math.abs(z)===2)for(let i=-4;i<=4;i++)k.box([a+i*.022,b,c+Math.sign(z)*.038],[.003,.071,.003],iron)
  }
}

export function transportStudy(id,k){
  if(Object.hasOwn(early,id)||Object.hasOwn(flight,id)||id==='airship')aircraft(k,id)
  else switch(id){
    case 'dugout':case 'star-canoe':case 'trireme':case 'reed-boat':case 'balsa-raft':boats(k,id);break
    case 'paddle-steamer':case 'screw-ship':steamer(k,id);break
    case 'container-ship':container(k);break
    case 'balloon':balloon(k,{});break
    case 'sextant':sextant(k,{});break
    case 'rocket-early':rocketModel('fire-arrow',k);break
    case 'rocket':rocketModel('a4',k);break
    case 'satellite':rocketModel('sputnik',k);break
    case 'submarine':submarine(k);break
    case 'hydrofoil':case 'hovercraft':fastBoat(k,id==='hovercraft');break
    case 'parachute':parachute(k);break
    case 'box-kite':kite(k);break
    case 'wooden-dove':dove(k);break
    case 'autogiro':case 'flight-simulator':cockpit(k,id==='autogiro');break
    case 'satellite-panels':orbiter(k);break
    case 'outboard-motor':outboard(k);break
    case 'ship-propeller':k.turned(drum(-.27,.639,.109),steel);propeller(k,0,0,0,.867);break
    case 'compass':compass(k);break
    case 'fresnel-lens':lens(k);break
    case 'lighthouse':light(k);break
    case 'sonar':case 'aerial-survey':sounder(k,id==='aerial-survey');break
    default:return accessory(k,id)
  }
  return true
}

function submarine(k){
  // Early torpedo-shaped hull, low conning tower and external diving planes.
  k.turned([[-1.171,0],[-1.161,.031],[-.918,.117],[-.6,.19],[-.223,.232],[.173,.243],[.619,.216],[.91,.158],[1.056,.087],[1.105,0]],iron,{n:48,centre:[0,.311,0]})
  k.loft([k.oval(-.087,.461,0,.756,.132),k.oval(-.083,.591,0,.59,.071)],black)
  upright(k,[[.561,.117],[.696,.117],[.711,.132],[.731,.132],[.74,0]],iron,[.091,0,0])
  around(10,(x,z,a)=>k.bar([.091+x*.111,.673,z*.111],[.091+x*.122,.673,z*.122],.018,brass))
  upright(k,drum(.732,.751,.079),brass,[.09,0,0])
  k.tube([[.027,.738,0],[.027,.916,0],[.042,.942,0],[.091,.942,0]],.013,steel)
  for(const s of sides){
    for(const x of [-.9,.794])k.ball([x,.32,s*.203],[.122,.013,.141],iron)
    k.bar([-.24,.077,s*.095],[.44,.093,s*.095],.011,steel)
    k.ball([-.979,.318+s*.133,0],[.123,.128,.016],black)
  }
  propeller(k,-1.167,.311,0,.123)
}
function fastBoat(k,hover){
  if(hover){
    k.loft([[.033,1.083,.49],[.107,1.205,.563],[.281,1.196,.545],[.365,1.072,.476]].map(([y,l,r])=>k.oval(0,y,0,l,r,76,3.8)),black,{smooth:true})
    k.loft([k.oval(0,.348,0,1.119,.512,60,4),k.oval(0,.403,0,1.112,.507,60,4)],red)
    for(const s of sides){
      k.ring([-.814,.649,s*.271],.244,.031,white, [0,pi/2,0],48)
      k.box([-.812,.536,s*.27],[.11,.275,.051],iron)
      propeller(k,-.812,.648,s*.271,.214,steel)
      k.box([-1.045,.639,s*.27],[.136,.449,.011],blue)
    }
  }else{
    k.at([0,.27,0],[],()=>hull(k,blue,false))
    for(const x of [-.839,.645])for(const s of sides){
      k.bar([x,.536,s*.136],[x+.038,.061,s*.371],.027,steel)
      k.ball([x+.038,.061,s*.203],[.081,.014,.261],iron)
    }
    for(const s of sides){
      k.bar([-.471,.439,s*.11],[-1.039,.202,s*.245],.015,steel)
      propeller(k,-1.041,.2,s*.245,.083)
    }
  }
  const h=hover?.397:.642,w=hover?.341:.191
  for(const [a,b,c] of [[0,.143,white],[.143,.317,pane],[.317,.341,white]]){
    const row=y=>k.oval(.145-y*.3,h+y,0,.734-y*.348,w-y*.098,44,4)
    k.loft([row(a),row(b)],c)
  }
  for(const s of sides)for(let i=-3;i<=3;i++)k.bar([i*.147+.11,h+.14,s*(w-.019)],[i*.147+.07,h+.317,s*(w-.034)],.009,white)
  k.bar([.151,h+.341,0],[.151,h+.57,0],.011,steel)
  k.box([.151,h+.57,0],[.043,.031,.198],white)
}
function parachute(k){
  const at=(a,t,r=0)=>[(.072+.918*Math.sin(t*1.52)+r)*Math.cos(a),1.999-.626*(1-Math.cos(t*1.52)),(.072+.918*Math.sin(t*1.52)+r)*Math.sin(a)]
  around(20,(x,z,a,i)=>{
    const row=t=>{
      const rib=Array.from({length:6},(_,j)=>at(a+j*pi/50,t,.043*t*Math.sin(j*pi/5)))
      return [...rib,...rib.toReversed().map(([x,y,z])=>[x,y-.008,z])]
    }
    k.loft(Array.from({length:11},(_,j)=>row(j/10)),i%4?cloth:red,{smooth:true})
    wire(k,at(a,1),[.14*x,.221,.14*z],.0035)
  })
  upright(k,[[0,0],[0,.109],[.224,.145],[.224,.131],[.019,.096],[.019,0]],oak)
  for(let i=0;i<8;i++)k.ring([0,.025+i*.028,0],.116+i*.004,.007,pale,[pi/2,0,0])
}
function kite(k){
  k.at([0,1,0],[.21,.38,-.27],()=>{
    for(const s of sides)for(const e of sides){
      wire(k,[s*.374,-.872,e*.374],[s*.374,.872,e*.374],.012,oak)
      wire(k,[s*.374,e*.51,.374],[-s*.374,e*.51,-.374],.01,oak)
      for(const y of [-.679,.679]){
        k.box([.374*s,y,0],[.007,.375,.748],cloth)
        k.box([0,y,.374*s],[.748,.375,.007],s===1?red:cloth)
      }
      wire(k,[s*.374,e*.501,.374],[0,.145,.791])
    }
    wire(k,[0,.145,.791],[0,-.771,1.139])
  })
}
function dove(k){
  k.ball([.073,.651,0],[.539,.229,.181],oak)
  k.ball([.471,.804,0],[.171,.169,.149],pale)
  k.bar([.613,.817,0],[.817,.795,0],.057,dark,.003)
  for(const s of sides){
    k.ball([.531,.856,s*.121],[.022,.022,.022],black)
    for(let i=0;i<12;i++){
      const a=i/11
      k.ball([.128-.505*a,.733+.167*a,s*(.528-.129*a)],[.104,.035,.616-.176*a],i%2?pale:oak,{turn:[-.2*s,-a*.59*s,0]})
    }
    for(let i=0;i<4;i++)k.ball([-.631,.626,s*i*.046],[.315,.026,.057],pale,{turn:[0,i*s*.118,.115]})
  }
  upright(k,drum(0,.061,.302),dark)
  upright(k,drum(.061,.464,.018),brass)
}
function cockpit(k,rotor){
  const y=rotor?.382:.742
  const frames=[[-1.123,.026,.04,.078],[-.813,.069,.075,.052],[-.246,.155,.171,0],[.314,.172,.177,0],[.584,.141,.144,0],[.619,.042,.053,0]]
  k.loft(frames.map(([x,w,h,v])=>Array.from({length:24},(_,i)=>[x,y+v+h*Math.cos(i*pi/12),w*Math.sin(i*pi/12)])),rotor?gold:blue,{smooth:true})
  k.ball([-.061,y+.142,0],[.197,.038,.115],black)
  k.ball([-.139,y+.157,0],[.039,.102,.093],dark)
  k.ball([.089,y+.184,0],[.037,.091,.11],pane)
  k.ball([-.938,y+.082,0],[.189,.017,.427],cloth)
  k.ball([-.993,y+.186,0],[.136,.217,.015],red)
  for(const s of sides)k.ball([.102,y-.098,s*.365],[.188,.037,.387],rotor?gold:blue)
  if(rotor){
    propeller(k,.624,y,0,.311,dark)
    for(const s of sides){
      for(const x of [-.191,.225])k.bar([x,y+.086,s*.136],[.011,y+.565,0],.013,steel)
      k.bar([.069,y-.123,s*.087],[.185,.104,s*.254],.021,iron)
      across(k,drum(-.038,.038,.104),black,[.185,.104,s*.254])
      across(k,drum(-.04,.04,.056),steel,[.185,.104,s*.254])
    }
    k.bar([-.918,y+.03,0],[-1.061,.012,0],.014,iron)
    upright(k,drum(y+.543,y+.61,.063),iron)
    around(4,(a,b,q)=>k.at([0,y+.569,0],[0,q+.337,0],()=>{
      k.bar([0,0,0],[.227,0,0],.018,iron)
      k.ball([.686,.047,0],[.563,.016,.067],grey,{turn:[.152,0,.084]})
    }))
  }else{
    k.box([-.062,y+.242,0],[.435,.222,.298],blue)
    k.pad([0,.055,0],[1.588,.11,1.101],dark)
    for(const s of sides)for(const e of sides){
      const x=s*.367,z=e*.244
      for(let j=0;j<7;j++)k.box([x,.172+j*.053,z],[.212-j*.008,.038,.142],oak)
      k.bar([x,.496,z],[x*.65,y-.098,z*.387],.044,iron)
    }
  }
}
function orbiter(k){
  upright(k,[[.164,0],[.222,.362],[.691,.362],[.786,.246],[.786,0]],gold,[0,0,0],10)
  for(const y of [.227,.683])upright(k,drum(y,y+.029,.373),steel,[0,0,0],10)
  for(const s of sides){
    k.bar([s*.281,.485,0],[1.291*s,.485,0],.026,steel)
    k.box([s*.893,.485,0],[.858,.616,.039],steel)
    for(let i=0;i<9;i++)for(let j=0;j<6;j++)for(const d of sides)k.box([s*(.519+i*.094),.235+j*.101,.023*d],[.088,.095,.009],blue)
    k.bar([.178*s,.675,0],[.373*s,1.334,0],.008,iron)
  }
  upright(k,[[.789,.06],[.991,.064],[1.11,.255],[1.109,.228],[1.016,.031]],white)
  upright(k,drum(0,.191,.043),steel)
}
function outboard(k){
  k.pad([0,1.53,0],[.793,.436,.43],red,[],.121)
  k.pad([0,1.336,0],[.784,.108,.445],white)
  for(const s of sides){
    for(let i=-3;i<=3;i++)k.box([i*.039-.14,1.536,s*.216],[.018,.085,.011],black)
    k.bar([.112,1.202,.116*s],[.381,1.212,.116*s],.035,steel)
    upright(k,drum(.831,1.258,.033),iron,[.381,0,.116*s])
  }
  k.loft([[.29,.194],[.474,.136],[1.259,.227],[1.307,.306]].map(([y,w])=>k.oval(0,y,0,w,.117,26,3)),grey)
  k.turned([[-.218,0],[-.217,.107],[.135,.108],[.285,.007]],iron,{centre:[0,.318,0]})
  k.ball([-.041,.484,0],[.349,.014,.198],steel)
  propeller(k,-.288,.318,0,.271)
  k.bar([.205,1.292,.161],[.914,1.462,.161],.024,iron)
  k.bar([.745,1.42,.161],[.928,1.465,.161],.043,black)
}

function compass(k){
  upright(k,[[0,0],[0,.746],[.059,.787],[.125,.748],[.25,.737],[.282,.76],[.312,.76],[.312,.67],[.182,.67],[.182,0]],brass,[0,0,0],80)
  upright(k,drum(.18,.191,.672),cloth,[0,0,0],80)
  around(72,(x,z,a,i)=>k.box([x*.609,.194,z*.609],[i%9?i%3?.039:.078:.109,.006,.009],iron,[0,-a,0]))
  around(16,(x,z,a,i)=>k.at([0,.197,0],[0,-a,0],()=>{
    for(const s of sides)k.loft([0,.005].map(y=>[[0,y,0],[.123,y,.064*s],[i%2?.334:.544,y,0]]),s>0?blue:gold)
  }))
  k.at([0,.244,0],[0,.415,0],()=>{
    for(const s of sides)k.bar([0,0,0],[.632*s,0,0],.061,s>0?red:iron,.002,4)
  })
  upright(k,drum(.202,.325,.043),brass)
  k.ring([-.838,.122,0],.11,.023,brass,[pi/2,0,0])
}
function lens(k){
  const crystal=['#a2dfea','glass']
  upright(k,drum(.065,1.688,.391),crystal)
  for(let i=-6;i<=6;i++){
    const y=.851+i*.116
    upright(k,[[y-.054,.388],[y-.054,.477],[y+.044,.442],[y+.051,.388]],crystal)
  }
  for(const y of [.062,.574,1.147,1.667])upright(k,[[y,.388],[y,.486],[y+.031,.486],[y+.031,.388],[y,.388]],brass)
  around(6,(x,z)=>k.bar([x*.476,.078,z*.476],[x*.476,1.677,z*.476],.013,brass))
  k.ball([0,.824,0],[.171,.292,.171],gold)
  upright(k,drum(0,.122,.481),iron)
  upright(k,drum(0,.728,.043),iron)
}
function light(k){
  upright(k,[[0,0],[0,.447],[.137,.451],[.159,.402],[.258,.389],[1.505,.207],[1.561,.299],[1.61,.306],[1.619,0]],white,[0,0,0],48)
  for(const [a,b,r,w] of [[.358,.595,.383,.348],[1.016,1.259,.288,.251]])upright(k,[[a,r],[b,w]],red,[0,0,0],48)
  k.pad([0,.168,.416],[.173,.334,.041],dark)
  for(let i=0;i<4;i++)k.box([0,.475+i*.299,.366-i*.044],[.081,.118,.043],pane)
  k.at([0,1.609,0],[],()=>lens(k),.317)
  upright(k,[[2.139,0],[2.139,.221],[2.236,.051],[2.277,.027],[2.277,0]],iron)
  k.ring([0,1.794,0],.291,.009,black,[pi/2,0,0])
  around(14,(x,z)=>wire(k,[x*.291,1.608,z*.291],[x*.291,1.794,z*.291],.005,black))
}
function sounder(k,air){
  if(air){
    k.at([0,1.22,0],[],()=>aircraft(k,'airliner'),.71)
    upright(k,drum(1.165,1.24,.072),iron)
  }else{
    k.at([0,1.2,0],[],()=>hull(k,grey),.77)
    k.pad([.031,1.575,0],[.521,.178,.281],white)
    k.box([.031,1.616,0],[.529,.041,.289],pane)
    upright(k,drum(1.662,1.89,.041),iron,[-.144,0,0])
    k.ball([0,1.239,0],[.119,.081,.099],brass)
  }
  k.pad([0,.042,0],[2.17,.084,1.328],air?['#737d42','paint']:sea)
  for(const x of sides)for(const z of sides)wire(k,[0,1.177,0],[x*.759,.089,z*.5],.006,gold)
  if(air)for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
    k.box([i*.212,.118+(i+j)%3*.011,j*.207],[.148,.09,.121],i%2?cloth:red)
  }
  else for(let i=1;i<=5;i++)k.ring([0,1.179-.18*i,0],i*.129,.009,white,[pi/2,0,0])
}
function accessory(k,id){
  switch(id){
    case 'gyroscope':
      k.ring([0,.934,0],.839,.043,brass,[],64)
      k.ring([0,.934,0],.709,.031,iron,[.73,0,0],64)
      k.bar([-.895,.934,0],[.895,.934,0],.029,steel)
      k.at([0,.934,0],[.73,0,0],()=>{
        upright(k,drum(-.738,.738,.036),steel)
        upright(k,[[-.183,0],[-.183,.108],[-.054,.211],[-.083,.491],[-.113,.558],[.113,.558],[.083,.491],[.054,.211],[.183,.108],[.183,0]],brass)
        k.ring([0,0,0],.561,.016,iron,[pi/2,0,0])
      })
      upright(k,drum(0,.114,.34),dark)
      break
    case 'aircraft-control':
      k.wedge([-.47,.47,.357],0,[-.325,.325,.261],.303,iron,.05)
      across(k,drum(-.35,.35,.163),black,[0,.314,0])
      k.at([0,.312,0],[0,0,-.236],()=>{
        upright(k,drum(.119,1.314,.046),steel)
        upright(k,[[1.138,.061],[1.154,.093],[1.468,.085],[1.527,.044],[1.527,0]],black)
        for(let i=0;i<8;i++)upright(k,drum(1.176+i*.037,1.184+i*.037,.095),iron)
        upright(k,drum(1.514,1.554,.027),red)
      })
      for(const s of sides)wire(k,[s*.063,.319,.307],[.691*s,.122,.311],.009,steel)
      break
    case 'flare':
      k.at([-.489,.072,0],[0,0,-.52],()=>{
        upright(k,drum(0,1.227,.049),oak)
        upright(k,drum(1.171,1.427,.141),red)
        upright(k,drum(1.421,1.47,.157),brass)
        around(14,(x,z,a,i)=>k.bar([x*.088,1.47,z*.088],[x*.19,1.734+i%5*.103,z*.19],.047,i%2?gold:red,.002))
      })
      break
    case 'plimsoll':
      k.loft([[0,1.124,.197],[.431,1.209,.271],[1.269,1.209,.271]].map(([y,l,r])=>k.rect(-l,l,r,y,.081)),iron)
      k.box([0,.156,0],[2.249,.312,.526],red)
      for(const s of sides){
        k.ring([-.226,.692,.276*s],.226,.016,white)
        k.box([-.226,.692,.276*s],[.676,.029,.012],white)
        k.box([.375,.692,.276*s],[.022,.679,.012],white)
        for(let i=-2;i<=2;i++)k.box([.497,.692+i*.162,.276*s],[.251,.019,.012],white)
        for(let i=-4;i<=4;i++)across(k,drum(-.012,.012,.057),brass,[i*.249,1.136,s*.271])
      }
      break
    case 'pitot-tube':
      k.pad([0,.076,0],[2.042,.151,.616],oak)
      k.tube([[-.969,.889,0],[-.56,.889,0],[-.517,.829,0],[-.517,.352,0],[-.397,.278,0],[.124,.278,0],[.217,.351,0],[.217,1.564,0]],.04,brass)
      k.turned(drum(-.991,-.968,.026),black,{centre:[0,.889,0]})
      for(const x of [.217,.44]){
        upright(k,drum(.152,1.555,.055),['#a7d8ee','glass'],[x,0,0])
        upright(k,drum(.153,x>.31?.88:1.173,.032),sea,[x,0,0])
      }
      k.box([.677,.883,0],[.298,1.494,.052],pale)
      for(let i=0;i<42;i++)k.box([.61,.216+i*.033,.029],[i%5?.092:.153,.007,.006],iron)
      break
    case 'diving-lung':
      for(const s of sides){
        upright(k,[[.016,0],[.016,.131],[.052,.171],[.127,.189],[1.357,.189],[1.425,.148],[1.484,.052],[1.484,0]],steel,[s*.199,0,0])
        for(const y of [.194,1.201])upright(k,drum(y,y+.074,.199),black,[s*.199,0,0])
        upright(k,drum(1.478,1.594,.046),brass,[s*.199,0,0],6)
        k.tube([[.07*s,1.437,.202],[.49*s,1.516,.264],[.628*s,.862,.459],[.417*s,.728,.611],[.044*s,.843,.658]],.041,black,{relief:u=>.006*Math.sin(u*392),steps:42,n:9})
      }
      k.bar([-.25,1.55,0],[.25,1.55,0],.038,brass)
      across(k,drum(.01,.215,.159),grey,[0,1.422,0])
      k.pad([0,.854,.673],[.239,.091,.119],iron)
      break
    case 'canal':
      k.box([0,.071,0],[2.47,.142,1.13],dark)
      for(const s of sides){
        k.box([s*.61,s<0?.321:.193,0],[1.218,s<0?.368:.112,.811],sea)
        for(const e of sides)for(let i=0;i<7;i++)k.box([.181*s*(i+.5),.353,.482*e],[.174,.463,.151],grey)
        k.box([-.107,.411,s*.196],[.047,.62,.413],oak,[0,-s*.371,0])
        k.bar([0,.141,s*.408],[0,.787,s*.408],.022,iron)
      }
      k.at([-.654,.461,0],[],()=>canoe(k,1,.273,.295),.476)
      break
    default:return false
  }
  return true
}
