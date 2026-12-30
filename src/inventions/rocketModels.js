import * as T from 'three'
import {rocketForms} from '../moon/rocketForms.js'
import {craftForms} from '../moon/craftForms.js'
import {build} from '../moon/shapes.js'
import {upright,drum,oak,pale,brass,steel,copper,iron,black,paper} from './tools.js'

// Display models at the scale of the inventions table. Early silhouettes follow
// the illustrations in public/specials; finishes and display cradles are illustrative.
const white=['#ebeae3','paint'],grey=['#899198','paint'],red=['#a94432','paint'],navy=['#254663','enamel'],orange=['#ba602f','paint']
const band=(k,y,r,w,m=steel)=>upright(k,drum(y-w/2,y+w/2,r),m)
const hoop=(k,y,r,t,m)=>k.ring([0,y,0],r,t,m,[Math.PI/2,0,0],40)
const circle=(k,n,draw,offset=0)=>{for(let i=0;i<n;i++)k.at([0,0,0],[0,i*2*Math.PI/n+offset,0],()=>draw(i))}
function foot(k,r){
  upright(k,[[0,0],[0,r],[.038,r],[.054,r-.016],[.055,0]],iron,[0,0,0],52)
  band(k,.036,r+.001,.005,brass)
}
function cradle(k,wide,height,post){
  k.box([0,.034,0],[wide,.068,.37],oak)
  for(const s of [-1,1]){
    const x=s*post
    k.bar([x,.061,0],[x,height,0],.014,brass)
    k.box([x,.076,0],[.12,.026,.13],brass)
    k.box([x,height-.01,0],[.035,.035,.086],iron)
  }
}

// Reuse the mission models including their vertex colours. landKit batches
// triangles by paint, so move each colour run to its own geometry first.
const missions={sputnik:'sputnik1',explorer:'explorer1',vostok:'vostok',saturn:'saturnv',falcon:'falcon9'}
function mission(k,name){
  const group=new T.Group(),craft=craftForms[name]
  group.add(...build(true,craft||rocketForms[name][1]))
  const bounds=new T.Box3().setFromObject(group),size=bounds.getSize(new T.Vector3()),scale=2/Math.max(size.x,size.y,size.z)
  const base=craft?.23:.07,centre=bounds.getCenter(new T.Vector3())
  foot(k,craft?.4:.23)
  if(craft)k.bar([0,.045,0],[0,base+size.y*scale*.59,0],.015,brass)
  const paint=new T.Color(),groups=new Map()
  group.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry,{color,position,normal}=g.attributes,indices=g.index.array
    for(let i=0;i<indices.length;i+=3){
      const key=paint.fromBufferAttribute(color,indices[i]).getHex()
      let bin=groups.get(key)
      if(!bin){bin={p:[],n:[]};groups.set(key,bin)}
      for(let j=0;j<3;j++){
        const a=indices[i+j]
        bin.p.push((position.getX(a)-centre.x)*scale,base+(position.getY(a)-bounds.min.y)*scale,(position.getZ(a)-centre.z)*scale)
        bin.n.push(normal.getX(a),normal.getY(a),normal.getZ(a))
      }
    }
    g.dispose()
  })
  for(const [key,{p,n}] of groups){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    k.add(g,[key,name==='sputnik1'?'metal':'enamel'])
  }
}

function fireArrow(k){
  cradle(k,1.56,.36,.61)
  k.at([0,.36,0],[],()=>{
    k.turned([[-1.09,0],[-1.09,.013],[.94,.014],[.96,0]],pale)
    k.loft([-.008,.008].map(z=>[[.904,.04,z],[1.09,0,z],[.904,-.04,z],[.931,0,z]]),iron)
    k.turned([[.045,0],[.045,.04],[.065,.054],[.65,.054],[.661,.044],[.661,0]],paper,{centre:[0,.067,0]})
    for(const x of [.13,.55])for(const d of [-.012,0,.012])k.ring([x+d,.051,0],.07,.005,red,[0,Math.PI/2,0])
    for(const a of [0,2.094,4.189])k.at([0,0,0],[a,0,0],()=>{
      k.loft([-.003,.003].map(z=>[[-1.06,.01,z],[-1.09,.088,z],[-.834,.088,z],[-.76,.01,z]]),white)
      for(let i=0;i<9;i++)k.bar([-.8-i*.029,.013,0],[-.855-i*.028,.085,0],.004,pale,.002,5)
    })
  })
}

function engraving(k,congreve){
  // Separate museum examples from the same plate, with no cutaway.
  k.box([0,.035,0],[1.32,.07,.45],oak)
  const rows=congreve?[1,.86,.72,.56,.45]:[.86,1,.92]
  rows.forEach((s,i)=>k.at([(i-(rows.length-1)/2)*(congreve?.245:.41),.07,0],[],()=>{
    const r=congreve?.075:.137,base=congreve?1.27:.54
    upright(k,drum(0,.084,.093),brass)
    k.bar([0,0,0],[0,base+.14,0],.021,pale)
    upright(k,[[base,0],[base,r*.92],[base+.03,r],[1.77,r],[1.82,r*.92],[1.84,0]],congreve?iron:paper)
    const head=congreve&&i%2===0?red:congreve?steel:copper
    upright(k,[[1.79,0],[1.79,r],[1.84,r*.9],[2.08,.005]],head)
    for(const y of [base+.05,1.72,1.8])band(k,y,r+.005,.022,brass)
    if(!congreve){
      for(const y of [.68,1.04,1.4]){band(k,y,r+.004,.036,iron);hoop(k,y+.038,r,.007,copper)}
      circle(k,8,()=>k.bar([r,.59,0],[r,1.76,0],.006,oak))
    }else circle(k,8,()=>k.ball([r,1.32,0],.008,steel))
  },s))
}

function tsiolkovsky(k){
  cradle(k,1.75,.54,.67)
  k.at([0,.54,0],[],()=>{
    k.turned([[-1.06,.13],[-.95,.16],[-.4,.267],[.11,.326],[.39,.33],[.63,.285],[.83,.21],[1,.104],[1.07,0]],steel,{n:56})
    for(const [x,r] of [[-.95,.161],[-.4,.267],[.11,.326],[.39,.33],[.63,.285]])k.ring([x,0,0],r,.012,brass,[0,Math.PI/2,0])
    k.turned([[-1.07,.136],[-1.07,.112],[-.88,.078],[-.88,0]],iron)
    for(let i=0;i<12;i++)k.at([0,0,0],[i*Math.PI/6,0,0],()=>{
      k.tube([[-1.05,.133,0],[-.4,.27,0],[.11,.326,0],[.39,.33,0],[.63,.285,0],[1,.105,0]],.005,grey,{n:6})
      if(i%2===0){k.ring([.257,.328,0],.053,.009,brass,[Math.PI/2,0,0]);k.ball([.257,.327,0],[.049,.011,.049],navy)}
      k.ball([.12,.329,0],.009,iron)
    })
  })
}

function goddard(k){
  // The open test stand in the 1926 photograph, seen from outside.
  k.box([0,.037,0],[.93,.074,.79],oak)
  for(const s of [-1,1])for(const t of [-1,1]){
    k.bar([s*.406,.07,t*.32],[s*.14,1.49,t*.12],.012,iron)
    k.bar([s*.14,1.49,t*.12],[-s*.14,1.49,t*.12],.011,steel)
    k.bar([s*.14,1.49,t*.12],[s*.14,1.49,-t*.12],.011,steel)
    k.bar([s*.351,.36,t*.273],[s*.14,1.49,-t*.12],.005,grey)
    k.bar([s*.325,.5,t*.245],[-s*.325,.5,t*.245],.009,iron)
  }
  upright(k,[[.09,0],[.14,.032],[.4,.032],[.43,.07],[.68,.07],[.71,.105],[.93,.105],[.963,0]],steel)
  upright(k,[[.955,0],[.975,.159],[.994,.16],[1.014,.06],[1.025,0]],iron)
  for(const y of [.51,.65,.73,.89])band(k,y,y<.68?.075:.11,.015,copper)
  for(const s of [-1,1])k.tube([[s*.067,.79,0],[s*.086,1,0],[s*.093,1.47,0],[s*.09,1.93,0],[s*.035,2.022,0]],.009,steel)
  upright(k,[[1.8,.044],[1.8,.051],[1.935,.02],[1.958,.036],[2.048,.036],[2.066,0]],iron)
  for(const y of [1.813,1.961,2.044])hoop(k,y,y<1.9?.049:.037,.005,copper)
  k.bar([0,2.048,0],[0,2.137,0],.009,steel)
}

function fourFins(k,r,y,w,h,look){
  circle(k,4,()=>k.loft([-.008,.008].map(z=>[[r*.76,y,z],[r+w,y-.014,z],[r+w*.9,y+h*.33,z],[r*.89,y+h,z]]),look),Math.PI/4)
}

function a4(k){
  foot(k,.355)
  circle(k,4,()=>k.bar([.3,.055,0],[.135,.3,0],.014,steel),Math.PI/4)
  const greyGreen=['#414844','paint']
  upright(k,[[.22,0],[.22,.087],[.31,.102],[.58,.129],[1.18,.13],[1.53,.125],[1.76,.093],[2,.032],[2.105,0]],greyGreen,[0,0,0],56)
  fourFins(k,.11,.217,.132,.52,iron)
  for(const [y,r] of [[.28,.099],[.58,.13],[1.18,.131],[1.53,.126],[1.76,.094]])hoop(k,y,r,.0035,grey)
  circle(k,4,()=>{k.box([.129,.89,0],[.011,.54,.027],iron);k.box([.132,.66,0],[.014,.06,.044],grey)})
  circle(k,14,()=>k.ball([.13,.599,0],.0045,steel))
}

function ariane(k){
  foot(k,.26)
  // Trace the white fairing and tapered shoulders in the museum's Ariane 1 drawing.
  upright(k,[[.146,0],[.146,.079],[.742,.079],[.804,.054],[1.655,.054],[1.706,.067],[1.88,.067],[1.952,.047],[2.016,.005]],white,[0,0,0],52)
  fourFins(k,.079,.13,.076,.16,white)
  circle(k,4,()=>upright(k,[[.055,.028],[.055,.032],[.148,.016],[.156,0]],iron,[.049,0,0]))
  for(const y of [.158,.18,.696,.733,.817,1.03,1.264,1.42,1.65,1.714,1.876])band(k,y,y<.8?.08:y<1.7?.055:.068,.007,grey)
  for(const y of [.25,.648,1.25,1.796])band(k,y,y<.8?.08:y<1.7?.055:.068,y<.8?.043:.032,y===.648?red:navy)
  circle(k,4,()=>{k.bar([.079,.208,0],[.079,.727,0],.004,steel);k.bar([.054,.81,0],[.054,1.641,0],.0035,steel)})
}

function shuttle(k){
  foot(k,.33)
  // External tank, with the centre band and faceted foam finish.
  upright(k,[[.135,0],[.155,.09],[.196,.13],[.241,.149],[1.618,.149],[1.716,.14],[1.847,.11],[1.97,.057],[2.033,.017],[2.042,0]],orange,[0,0,0],64)
  for(const y of [.253,.59,.878,1.173,1.596])hoop(k,y,.149,.003,copper)
  band(k,1.378,.15,.166,copper)
  circle(k,52,()=>k.bar([.15,1.294,0],[.15,1.463,0],.0025,orange))
  for(const s of [-1,1]){
    k.at([s*.212,0,0],[0,0,0],()=>{
      upright(k,[[.055,0],[.055,.071],[.165,.071],[.19,.061],[1.528,.061],[1.569,.059],[1.69,.019],[1.733,0]],white)
      for(const y of [.073,.144,.235,.337,.44,.536,.644,.743,.839,.937,1.038,1.139,1.236,1.335,1.443,1.518])
        band(k,y,y<.16?.072:.062,y===.235||y===1.443?.015:.005,y===.235||y===1.443?iron:grey)
      k.box([0,.825,.061],[.013,1.265,.008],white)
    })
    for(const y of [.28,1.41])k.box([s*.144,y,0],[.05,.043,.051],steel)
    k.bar([s*.067,.34,.083],[s*.078,.381,.237],.013,grey)
    k.bar([s*.063,1.14,.11],[0,1.163,.199],.012,white)
  }
  // Orbiter, with swept double-delta wings and a dark thermal-tile outline.
  const body=[[.237,.102,.091],[.47,.098,.096],[1.124,.097,.097],[1.294,.096,.082],[1.411,.075,.056],[1.489,.04,.031],[1.514,.004,.004]]
  k.loft(body.map(([y,w,h])=>k.oval(0,y,.263,w,h)),white,{smooth:true})
  for(const s of [-1,1]){
    const wing=[[.073,.269],[.449,.29],[.449,.392],[.175,.811],[.104,1.152],[.077,1.156]]
    k.loft([.18,.207].map(z=>wing.map(([x,y])=>[s*x,y,z])),white)
    for(const i of [1,2,3]){
      const [x,y]=wing[i],[u,v]=wing[i+1]
      k.bar([s*x,y,.196],[s*u,v,.196],.013,black)
    }
    for(const x of [.224,.336])k.box([s*x,.336,.208],[.106,.084,.004],grey)
    k.ball([s*.101,.384,.319],[.046,.164,.063],white)
    k.box([s*.097,.83,.261],[.005,.668,.012],grey)
    for(const y of [.57,1.109])k.box([s*.051,y,.346],[.05,.007,.006],grey)
  }
  k.bar([0,.424,.36],[0,1.154,.36],.0024,grey)
  k.loft([-.009,.009].map(x=>[[x,.187,.546],[x,.293,.546],[x,.638,.349],[x,.305,.349]]),white)
  k.bar([0,.293,.546],[0,.638,.349],.01,iron)
  k.bar([0,.232,.546],[0,.354,.35],.005,grey)
  for(const [x,z] of [[-.052,.234],[.052,.234],[0,.303]])
    upright(k,[[.162,.038],[.162,.044],[.21,.036],[.249,.021]],iron,[x,0,z])
  k.ball([0,1.244,.312],[.087,.152,.073],white)
  for(const s of [-1,1])for(const a of [.23,.7,1.17])
    k.ball([s*.084*Math.sin(a),1.322,.312+.065*Math.cos(a)],[.022,.03,.008],black,{turn:[.3,s*a,0]})
  k.ball([0,1.491,.263],[.048,.03,.034],black)
}

const models={'fire-arrow':fireArrow,siemienowicz:k=>engraving(k,false),congreve:k=>engraving(k,true),tsiolkovsky,goddard,a4,ariane,shuttle}
export function rocketModel(id,kit){
  if(missions[id])mission(kit,missions[id])
  else models[id](kit)
}
export const rocketLook=id=>id==='shuttle'?[24,10,1]:id==='fire-arrow'||id==='congreve'?[13,13,1]:[23,8,1]
