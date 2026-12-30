// Teaching models after the silhouettes in public/inventions. The paired
// vessels, folds and colours are schematic, not patient-specific anatomy.
import {upright,brass,steel,iron,black,oak} from './tools.js'

const paint=colour=>[colour,'paint']
const bone=paint('#efe2c4'),ivory=['#faf4e5','enamel'],rose=paint('#db9689'),red=paint('#bc4337'),blue=paint('#396a99'),teal=paint('#317e78'),gold=paint('#e9b55b')
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const tau=Math.PI*2
const stand=(k,top,r=.45)=>{
  upright(k,[[0,0],[0,r],[.035,r],[.053,r-.03],[.066,r-.03],[.067,0]],iron)
  upright(k,[[.032,r],[.043,r]],brass)
  if(top)k.bar([0,.058,0],[0,top,0],.024,brass)
}
function tooth(k){
  stand(k,0,.62)
  for(const s of [-1,1]){
    k.tube([[.267*s,.061,0],[.32*s,.14,0],[.344*s,.44,0],[.302*s,.796,0],[.244*s,1.05,0]],
      [.027,.084,[.224,.139],[.323,.204],[.417,.256]],bone,{n:32,steps:6})
    for(const z of [-1,1])k.ball([s*.236,1.38,z*.199],[.327,.344,.302],ivory,{n:32})
  }
  k.loft([[.714,.446,.306],[.84,.5,.397],[1.14,.58,.496],[1.348,.595,.503],[1.503,.534,.453],[1.555,.367,.333]]
    .map(([y,a,b])=>k.oval(0,y,0,a,b,42,2.7)),ivory,{smooth:true})
  // Display the small hand tool next to the molar.
  k.bar([.483,.965,.16],[.722,1.25,.16],.008,steel,.016)
  k.bar([.713,1.242,.16],[.974,1.761,.16],.047,oak,.075,24)
  k.bar([.711,1.235,.16],[.737,1.29,.16],.052,brass)
}
function brain(k){
  stand(k,.63)
  k.tube([[0,.224,-.28],[0,.37,-.246],[0,.61,-.108],[0,.854,-.07]],[.082,.104,.179,.124],bone,{n:24})
  for(const side of [-1,1]){
    // Inferior cerebellar lobes and the finer, horizontal folia.
    for(let i=0;i<12;i++){
      const t=(i-5.5)/6,r=Math.sqrt(1-t*t)
      k.ball([side*.206,.496+t*.216,-.421],[.245*r,.054,.343*r],paint('#bd786d'),{n:20})
    }
    // Generate continuous gyri on an ellipsoidal cortex. The fissure
    // separates the left and right hemispheres even from the top.
    const rings=series(69,j=>{
      const v=(j+.06)/68.12*Math.PI,y=-Math.cos(v),r=Math.sin(v)
      return series(112,i=>{
        const a=i/112*tau,x=r*Math.cos(a),z=r*Math.sin(a)
        const p=18*z+2.7*Math.sin(6*x-3*y)+1.2*Math.sin(8*y+5*z+side)
        const q=14*y+3*Math.sin(5*z+4*x)+1.9*Math.cos(8*x+2*z)
        const depth=.078*Math.exp(-5*(1+Math.cos(p)))+.038*Math.exp(-7*(1+Math.sin(q)))
        const gap=.309+.058*y
        return [side*gap+x*(gap-.009-depth*.7),.987+y*(.592-depth)+.061*z,z*(.893-depth)]
      })
    })
    k.loft(rings,rose,{smooth:true})
  }
}
function heart(k){
  stand(k,.426)
  const muscle=paint('#aa4039'),vein=paint('#465e86')
  k.loft([[.157,.349,.047,.044],[.21,.318,.156,.132],[.402,.18,.39,.315],[.712,.032,.583,.421],[.982,-.036,.594,.459],[1.194,-.04,.512,.357],[1.3,-.069,.287,.224]]
    .map(([y,x,w,d])=>k.oval(x,y,0,w,d,46)),muscle,{smooth:true})
  k.ball([-.442,1.083,.076],[.263,.29,.315],rose,{n:32})
  k.ball([.308,1.168,-.168],[.278,.234,.29],red,{n:32})
  k.tube([[-.43,.67,-.16],[-.486,1.226,-.099],[-.484,1.681,-.068]],.115,vein,{n:24})
  k.tube([[-.092,1.163,.057],[-.151,1.526,.07],[.01,1.676,.034],[.24,1.55,-.076],[.244,1.176,-.275]],.151,red,{n:28})
  for(const x of [-.118,.014,.134])k.bar([x,1.657,.043],[x*1.35,1.916,.013],.053,red,.042,20)
  k.tube([[-.076,.986,.32],[.021,1.287,.274],[.207,1.423,.18],[.632,1.461,-.067]],.115,blue,{n:24})
  k.tube([[.123,1.407,.174],[-.31,1.41,-.203],[-.664,1.374,-.115]],.081,blue,{n:24})
  for(const s of [-1,1])for(const y of [1.046,1.232])k.bar([s*.212,y,-.185],[s*.68,y+.058,-.323],.069,red)
  const vessel=(pts,r=.025,m=gold)=>k.tube(pts,pts.map((_,i)=>r*(1-.79*i/(pts.length-1))),m)
  vessel([[.107,1.338,.314],[.202,1.121,.364],[.218,.836,.446],[.251,.537,.358],[.389,.251,.161]],.039)
  vessel([[-.282,1.26,.322],[-.391,1.088,.395],[-.518,.891,.299],[-.374,.573,.202]],.03)
  vessel([[.212,1.016,.402],[.389,1.071,.328],[.559,1.03,.108]])
  vessel([[.217,.842,.444],[.117,.718,.441],[-.125,.539,.335],[-.206,.443,.197]])
  vessel([[.218,.846,.444],[.371,.769,.351],[.51,.715,.249]])
  vessel([[.25,.53,.346],[.092,.466,.37],[.01,.359,.245]],.016)
}
function eye(k){
  stand(k,.331)
  k.ball([0,.987,0],.754,ivory,{n:54})
  k.tube([[-.043,.992,-.653],[-.16,.979,-.96],[-.064,.833,-1.17]],[.182,.123,.123],bone,{across:[1,0,0]})
  k.ball([0,.987,.631],[.425,.425,.168],teal,{n:56})
  k.ring([0,.987,.645],.399,.021,iron,[],64)
  for(let i=0;i<64;i++){
    const a=i/64*tau,ray=(r,z)=>[r*Math.cos(a),.987+r*Math.sin(a),z]
    k.tube([ray(.161,.786),ray(.25,.773),ray(.373,.712)],[.008,.009,.002],i%4?paint('#63a899'):gold,{n:6,steps:2,across:[.4,0,1]})
    if(i%5===0)k.tube([ray(.688,.314),ray(.621,.433),ray(.556,.513)],[.005,.004,.001],rose,{n:6})
  }
  k.ball([0,.987,.79],[.188,.188,.046],black,{n:32})
  k.ball([-.086,1.089,.821],.032,ivory)
}
function skull(k){
  stand(k,.42)
  k.ball([0,1.179,-.106],[.704,.691,.842],bone,{n:52})
  k.ball([0,.823,.288],[.561,.458,.452],bone,{n:38})
  k.tube([[-.468,.693,.203],[-.411,.302,.384],[0,.2,.624],[.411,.302,.384],[.468,.693,.203]],.103,bone,{n:22,across:[.3,.7,.2]})
  for(const s of [-1,1]){
    k.ball([s*.266,.958,.647],[.202,.202,.081],iron,{n:36})
    k.ring([s*.266,.965,.648],.211,.035,bone,[],40)
    k.ball([s*.406,.744,.509],[.18,.124,.136],bone)
    k.ball([s*.048,.716,.724],[.061,.124,.042],iron,{turn:[0,0,s*.225]})
    for(let i=0;i<5;i++){
      const a=s*(i+.48)*.24
      for(const y of [.35,.474])k.ball([Math.sin(a)*.328,y,.384+.345*Math.cos(a)],[.049,.079,.065],ivory,{turn:[0,a,0],n:12})
    }
  }
  // The healed patch is on the side of the cranium, as on the plate.
  k.at([-.604,1.394,.167],[0,-1.24,-.26],()=>{
    k.ball([0,0,0],[.158,.158,.046],paint('#b88a69'))
    k.ring([0,0,.028],.147,.021,bone)
  })
}
function dna(k){
  stand(k,.316)
  const point=(i,s=0)=>{
    const a=i*tau/10.5+s
    return [.36*Math.cos(a),.25+i*.065,.36*Math.sin(a)]
  }
  for(const s of [0,Math.PI]){
    k.tube(series(97,i=>point(i/4,s)),.046,s?blue:teal,{n:14,steps:1,across:[0,1,0]})
    for(let i=0;i<25;i++)k.ball(point(i,s),.063,s?blue:teal,{n:12})
  }
  // Complementary colours mark pairs, with no sequence encoded.
  for(let i=0;i<25;i++){
    const a=point(i),b=point(i,Math.PI),mid=[0,a[1],0]
    k.bar(a,mid,.028,i%2?rose:gold)
    k.bar(mid,b,.028,i%2?ivory:red)
  }
}
function herbs(k){
  k.at([-.312,0,0],[],()=>{
    upright(k,[[0,0],[0,.24],[.084,.24],[.116,.289],[.214,.427],[.381,.536],[.61,.564],[.655,.574],[.687,.564],[.687,.517],[.517,.486],[.346,.413],[.213,.281],[.18,0]],ivory,[0,0,0],52)
    for(const y of [.511,.585])k.ring([0,y,0],y<.56?.555:.561,.01,teal,[Math.PI/2,0,0],52)
    k.bar([-.122,.276,0],[.583,1.446,0],.115,bone,.075,32)
    k.ball([.583,1.446,0],.075,bone)
    k.ball([-.122,.336,0],.158,bone)
  })
  k.tube([[.683,.02,0],[.621,.633,0],[.724,1.424,0]],[.018,.014,.006],paint('#47683a'))
  for(let i=0;i<6;i++){
    const s=i%2?1:-1,y=.327+i*.186,x=.62+Math.abs(.625-y)*.114
    const spine=t=>[x+t*s*(.363-i*.024),y+t*.265+.046*Math.sin(t*Math.PI),t*Math.sin(i)*.145]
    k.loft(series(20,j=>{
      const t=j/19,[x,y,z]=spine(t),r=.088*Math.sin(Math.PI*t)+.002
      return series(14,h=>[x-.64*s*r*Math.cos(tau*h/14),y+r*Math.cos(tau*h/14),z+.21*r*Math.sin(tau*h/14)])
    }),paint(i%2?'#659145':'#487649'),{smooth:true})
    k.tube(series(6,j=>spine(j/5)),.008,bone,{n:6})
  }
}
function specimen(k,id){
  stand(k,.504)
  k.at([0,.813,0],[.79,0,0],()=>{
    upright(k,[[0,0],[0,.954],[.019,.971],[.136,.971],[.149,.948],[.151,.917],[.039,.917],[.039,0]],steel,[0,0,0],76)
    upright(k,[[.036,.91],[.065,.91],[.065,0]],paint('#cbe2d8'),[0,0,0],76)
    if(id==='ivf'){
      k.ball([0,.151,0],[.486,.196,.486],gold,{n:44})
      for(const s of [-1,1])for(const z of [-1,1]){
        k.ball([.176*s,.269,z*.171],[.194,.118,.181],bone,{n:30})
        k.ball([.173*s,.356,z*.176],.052,rose)
      }
      k.bar([-.471,.159,0],[-1.28,.222,0],.076,steel,.108)
      k.bar([.062,.319,0],[1.51,.419,0],.014,steel,.076,24)
    }else if(id==='mould'){
      for(let i=0;i<18;i++){
        const a=i*tau/18,r=.536+.24*Math.cos(i*13.4)
        k.ball([r*Math.cos(a),.074,r*Math.sin(a)],[.05,.034,.05],gold,{n:12})
      }
      for(let i=0;i<80;i++){
        const a=i*2.4,r=Math.sqrt(i/80)*.373
        k.ball([-.302+r*Math.cos(a),.085,r*Math.sin(a)],[.065,.043,.063],i>62?ivory:i%2?teal:paint('#9eb58d'),{n:10})
      }
    }else{
      for(const [x,z,r] of [[-.342,-.415,.24],[.283,-.564,-.15],[-.195,0,-.268],[.548,.137,.55],[-.302,.537,-.276],[.294,.524,.2]]){
        k.at([x,.143,z],[0,r,0],()=>{
          k.bar([-.127,0,0],[.127,0,0],.078,teal,.078,20)
          for(const s of [-1,1])k.ball([s*.127,0,0],.078,teal)
          k.tube([[-.169,0,0],[-.237,0,.026],[-.28,0,-.015],[-.329,0,.037]],.006,teal)
        })
      }
      for(const [x,z] of [[-.623,.14],[-.561,.232],[.174,-.239],[.274,-.283],[.079,.246]])k.ball([x,.129,z],.073,red)
    }
  })
}
function toothpaste(k){
  k.loft([[-1,.023],[-.684,.148],[-.356,.221],[.303,.224],[.532,.221]].map(([x,r])=>
    series(36,i=>[x,.689+.234*Math.cos(tau*i/36),r*Math.sin(tau*i/36)])),ivory,{smooth:true})
  k.box([-1,.689,0],[.087,.506,.053],steel)
  k.turned([[.531,.224],[.68,.112],[.714,.112],[.714,.074],[.858,.074],[.858,0]],steel,{centre:[0,.689,0]})
  for(const y of [.651,.709])k.box([.02,y,.218],[.696,.036,.014],teal)
  k.tube([[.844,.689,0],[1.051,.674,0],[1.116,.481,0],[1.259,.452,0]],[.062,.063,.053,.008],ivory)
  k.pad([.068,.064,0],[1.815,.123,.212],teal,[],.052)
  for(let i=0;i<11;i++)for(let j=0;j<4;j++)k.bar([-.757+i*.043,.115,j*.046-.069],[-.757+i*.043,.312,j*.046-.069],.017,ivory,.021,8)
}
const organic={tooth,brain,heart,dna,eye,'skull-healed':skull,'healing-herbs':herbs,bacteria:specimen,mould:specimen,ivf:specimen,toothpaste}
export function organicStudy(id,k){
  if(!Object.hasOwn(organic,id))return false
  organic[id](k,id)
  return true
}
