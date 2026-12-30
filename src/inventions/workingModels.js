import {across,black,brass,copper,dark,drum,iron,oak,pale,place,steel,upright} from './tools.js'
import {draw as motor} from './tesla.js'
import {period,passed} from '../engines/clock.js'
import {heightAt as hammerAt,times} from '../engines/hammer.js'
import {heightAt as carAt} from '../engines/elevator.js'
import {tiltAt,stages} from '../engines/bessemer.js'
import {eyeAt,shuttleAt} from '../engines/sewing.js'
import {axle,joints,size,outlet} from '../engines/benz/motion.js'

// Open teaching models of the machines in src/engines. Use the same motions
// as their sections, slowed and scaled for the museum view.
const pi=Math.PI,tau=2*pi,sides=[-1,1]
const enamel=['#365746','enamel'],fire=['#ff8b25','shade'],red=['#a13722','enamel'],grey=['#667079','metal']
function turn(n,draw){for(let i=0;i<n;i++){const a=i*tau/n;draw(a,Math.cos(a),Math.sin(a),i)}}
function wheel(k,r,look,spokes=6,teeth=0){
  const w=r*.092
  across(k,[[-w,r*.82],[-w,r],[w,r],[w,r*.82],[-w,r*.82]],look,[0,0,0],48)
  across(k,drum(-w*2,w*2,r*.193),look)
  turn(spokes,(a,x,y)=>k.bar([0,0,0],[r*x*.86,r*y*.86,0],r*.063,look,r*.045))
  if(teeth)turn(teeth,(a,x,y)=>k.box([x*r,y*r,0],[.12*r,pi*r/teeth,1.76*w],look,[0,0,a]))
}
function pedestal(k,w,d){
  k.pad([0,.045,0],[w,.09,d],dark)
  k.pad([0,.102,0],[w-.054,.041,d-.054],oak)
  for(const s of sides)for(const e of sides)upright(k,drum(.121,.13,.017),brass,[s*(w*.5-.083),0,e*(d*.5-.083)],6)
}
function clock(k){
  pedestal(k,1.06,.512)
  for(const s of sides){
    k.box([s*.368,1.08,-.115],[.078,1.91,.127],dark)
    k.box([s*.368,1.08,-.042],[.021,1.906,.022],pale)
    for(const y of [.205,1.26,1.99])k.box([s*.368,y,-.115],[.119,.07,.155],oak)
  }
  k.pad([0,2.025,-.054],[.942,.106,.315],oak)
  k.wedge([-.466,.466,.142],2.076,[-.39,.39,.116],2.139,dark,.034)
  k.box([0,1.618,-.184],[.728,.718,.061],oak)
  const angle=t=>tau*t/period(980)
  k.moves(t=>place(0,1.766,.261,[0,0,.224*Math.sin(angle(t))]),()=>{
    k.bar([0,0,0],[0,-1.401,0],.014,steel)
    k.ball([0,-1.315,0],[.107,.107,.041],brass)
    upright(k,drum(-1.433,-1.401,.023),brass)
    for(const s of sides)k.bar([0,0,0],[s*.101,.037,0],.011,iron)
  })
  across(k,drum(-.172,.284,.017),brass,[0,1.766,0])
  // Exposed train and pinions in front of the pendulum
  for(const [x,y,r,direction] of [[-.124,1.47,.157,1],[.114,1.612,.117,-1],[-.068,1.799,.142,1]]){
    across(k,drum(-.161,.235,.018),steel,[x,y,0])
    k.moves(t=>place(x,y,.155,[0,0,direction*passed(angle(t))*tau/25*.142/r]),()=>{
      wheel(k,r,brass,5,Math.round(r*180))
      across(k,drum(.015,.056,.031),iron)
    })
  }
  for(const s of sides){
    const x=s*.285
    k.bar([x,1.373,-.051],[x,s>0?.718:.496,-.051],.005,iron)
    k.bar([x,1.373,-.051],[0,1.5,-.1],.005,iron)
    upright(k,[[0,0],[.01,.048],[.173,.048],[.199,.015],[.2,0]],brass,[x,s>0?.52:.298,-.051])
  }
}

function hammer(k){
  const height=.571,{lift,fall,rest}=times(height)
  k.wedge([-.784,.784,.391],0,[-.693,.693,.317],.148,iron,.049)
  k.wedge([-.342,.342,.274],.148,[-.223,.223,.182],.406,grey,.045)
  k.box([0,.442,0],[.523,.079,.394],steel)
  k.bar([-.095,.525,-.686],[-.095,.525,.668],.044,iron)
  k.bar([-.095,.525,-.16],[-.095,.525,.212],.045,fire)
  for(const s of sides){
    k.at([0,0,0],[0,s>0?0:pi],()=>{
      k.wedge([.276,.689,.215],.143,[.254,.386,.134],1.484,enamel,.029)
      for(const z of sides){
        k.bar([.549,.188,z*.197],[.33,1.436,z*.131],.027,iron)
        upright(k,drum(.145,.177,.029),brass,[.633,0,z*.191],6)
      }
    })
    k.box([s*.239,1.025,0],[.038,.946,.188],steel)
  }
  k.pad([0,1.477,0],[.942,.122,.412],iron)
  upright(k,drum(1.528,2.23,.207),enamel)
  for(const y of [1.525,2.19])upright(k,drum(y,y+.058,.248),iron)
  turn(10,(a,x,z)=>upright(k,drum(1.577,2.27,.013),steel,[x*.223,0,z*.223],8))
  k.tube([[.184,2.09,0],[.391,2.07,0],[.439,1.784,0],[.435,1.505,0],[.646,.236,0]],.031,copper)
  k.moves(t=>place(0,.57+hammerAt(t/(lift+fall+rest)%1,height),0),()=>{
    k.box([0,.034,0],[.351,.068,.296],steel)
    k.pad([0,.163,0],[.446,.192,.319],iron)
    upright(k,drum(.233,1.042,.057),steel)
    across(k,drum(.149,.17,.052),brass,[0,.171,0])
  })
}

function sewing(k){
  pedestal(k,1.94,.738)
  k.box([0,.256,-.31],[1.68,.288,.04],dark)
  // Open the bed on the shuttle side so its travel is visible.
  for(const [x,w] of [[-.797,.086],[.304,1.072]])k.box([x,.256,.31],[w,.288,.04],dark)
  k.box([-.498,.286,0],[.75,.033,.206],iron)
  k.pad([0,.423,0],[1.756,.073,.674],black)
  k.pad([-.48,.463,0],[.514,.015,.387],steel)
  k.pad([-.513,.478,0],[.684,.011,.293],['#476489','cloth'],[0,.13,0])
  k.tube([[.523,.452,0],[.523,.88,0],[.425,1.097,0],[.143,1.156,0],[-.531,1.156,0]],[.162,.118,.098,.089,.073],black)
  upright(k,drum(.752,1.307,.087),black,[-.536,0,0])
  for(const y of [.747,1.19,1.298])upright(k,drum(y,y+.018,.093),brass,[-.536,0,0])
  k.turned(drum(.313,.816,.041),steel,{centre:[0,1.12,0]})
  k.at([.728,1.12,0],[0,pi/2,0],()=>k.moves(t=>place(0,0,0,[0,0,-t*tau]),()=>wheel(k,.337,black,8)))
  upright(k,drum(1.203,1.444,.011),steel,[.221,0,0])
  upright(k,drum(1.269,1.419,.061),red,[.221,0,0])
  for(const y of [1.249,1.411])upright(k,drum(y,y+.021,.081),pale,[.221,0,0])
  k.tube([[.22,1.393,.059],[-.21,1.253,.042],[-.552,1.187,.101],[-.536,.657,.029]],.004,red)
  k.bar([-.467,.49,0],[-.467,1,0],.013,steel)
  k.box([-.498,.493,.033],[.09,.017,.127],steel)
  k.moves(t=>place(-.536,.484-eyeAt(t%1)*.0019,0),()=>{
    upright(k,drum(0,.223,.008),steel)
    upright(k,drum(.188,.895,.023),steel)
    upright(k,drum(.199,.237,.037),brass)
  })
  k.moves(t=>place(-.515-.228*(shuttleAt(t%1)-.5),.348,0),()=>{
    k.turned([[-.141,0],[-.06,.041],[.086,.041],[.115,0]],steel)
  })
}

function elevator(k){
  pedestal(k,1.185,.804)
  for(const s of sides){
    k.box([s*.471,1.19,0],[.102,2.156,.128],oak)
    for(const z of sides){
      k.bar([s*.469,.139,z*.288],[s*.469,.647,0],.033,dark)
      k.box([s*.43,1.195,z*.07],[.051,2.139,.034],iron)
      for(let i=0;i<32;i++)k.box([s*.401,.193+i*.063,z*.07],[.039,.028,.058],steel,[0,0,-s*.425])
    }
  }
  k.box([0,2.243,0],[1.133,.118,.262],dark)
  const rise=t=>.164+carAt(t/10%1)*.096
  k.moves(t=>place(0,rise(t),0),()=>{
    k.box([0,.041,0],[.782,.075,.591],oak)
    for(const s of sides){
      k.box([s*.332,.384,0],[.057,.682,.063],dark)
      k.bar([s*.33,.068,.265],[s*.33,.351,0],.017,iron)
      k.box([s*.207,.699,0],[.367,.059,.084],steel)
      k.bar([0,.766,0],[s*.374,.706,0],.018,iron)
      k.bar([s*.368,.706,-.094],[s*.368,.706,.094],.02,brass)
    }
    for(let i=0;i<3;i++)k.pad([0,.15+i*.132,-.068],[.449,.127,.252],pale)
  })
  k.moves(t=>place(0,rise(t)+.751,0).scale({x:1,y:2.33-rise(t)-.751,z:1}),()=>upright(k,drum(0,1,.012),dark))
  k.moves(t=>place(.127,2.33,0,[0,0,-rise(t)/.127]),()=>wheel(k,.127,iron))
  k.bar([.254,2.33,0],[.254,.281,-.27],.012,dark)
  across(k,drum(-.165,.165,.029),brass,[.127,2.33,0])
}

function bessemer(k){
  k.pad([0,.045,0],[1.271,.09,1.321],iron)
  for(const s of sides)k.at([0,0,s*.532],[],()=>{
    k.wedge([-.431,.431,.11],.09,[-.112,.112,.082],1.107,grey,.037)
    across(k,drum(-.106,.106,.127),iron,[0,1.1,0])
    across(k,drum(-.142,.142,.089),brass,[0,1.1,0])
  })
  k.tube([[-.546,.103,-.525],[-.562,.91,-.525],[-.491,1.091,-.55],[0,1.1,-.619]],.052,iron)
  const minute=t=>(t*1.72+6)%stages.end
  k.moves(t=>place(0,1.1,0,[0,0,-tiltAt(minute(t))]),()=>{
    across(k,drum(-.536,.536,.07),steel)
    // An eccentric neck and a lining that can be seen inside the mouth.
    const shell=[[-.62,.216,0],[-.566,.346,0],[-.394,.409,0],[.191,.409,0],[.389,.377,.021],[.62,.239,.133],[.811,.171,.189]]
    const rings=shell.map(([y,r,x])=>k.oval(x,y,0,r,r,44))
    for(let i=1;i<rings.length;i++)for(let j=0;j<44;j++){
      const side=r=>[r[j],r[(j+1)%44]]
      const face=r=>[...side(r),...side(r).reverse().map(([x,y,z])=>[x*.937,y,z*.937])]
      k.loft([face(rings[i-1]),face(rings[i])],grey)
    }
    upright(k,drum(-.701,-.576,.249),iron)
    upright(k,drum(.709,.72,.171),fire,[.16,0,0])
    for(const [h,r,x] of [[-.448,.399,0],[-.109,.416,0],[.039,.416,0],[.269,.408,.008],[.782,.185,.182]]){
      upright(k,[[h,r-.02],[h,r+.017],[h+.032,r+.017],[h+.032,r-.02],[h,r-.02]],iron,[x,0,0])
      turn(18,(a,u,v)=>k.ball([x+(r+.015)*u,h+.016,(r+.015)*v],[.012,.012,.012],steel,{n:8}))
    }
    for(const s of sides)k.tube([[0,0,s*.473],[0,-.446,s*.454],[0,-.631,s*.313],[0,-.642,s*.2]],.036,iron)
  })
  k.moves(t=>place(.188,1.842,0,[],minute(t)>4&&minute(t)<18.5?.92+.09*Math.sin(t*21):.0001),()=>{
    turn(9,(a,x,z,i)=>k.bar([x*.097,0,z*.097],[x*.128,.198+i%4*.077,z*.124],.054,fire,.002))
  })
}
function dynamo(k){
  pedestal(k,1.582,1.253)
  for(const s of sides){
    const x=s*.511
    k.pad([x,.516,0],[.164,.804,.377],iron)
    for(let i=0;i<17;i++)k.ring([x,.247+i*.028,0],.204,.014,copper,[pi/2,0,0])
    for(const h of [.189,.727])upright(k,drum(h,h+.058,.226),black,[x,0,0])
    k.pad([s*.435,.943,0],[.337,.349,.447],iron,[],.067)
    k.box([0,.151,s*.463],[.42,.062,.197],enamel)
    k.at([0,0,s*.462],[],()=>k.wedge([-.162,.162,.072],.169,[-.051,.051,.056],.934,enamel,.029))
    across(k,drum(-.069,.069,.086),brass,[0,.929,s*.462])
    k.bar([x,.529,.19],[s*.131,.921,.318],.014,copper)
    k.box([s*.119,.929,.32],[.061,.04,.131],black)
  }
  k.box([0,.165,0],[1.225,.07,.37],iron)
  k.moves(t=>place(0,.929,0,[0,0,t*5]),()=>{
    across(k,drum(-.667,.58,.039),steel)
    across(k,drum(-.194,.194,.211),grey)
    for(const s of sides)for(let i=0;i<8;i++){
      const x=s*(.038+i*.02),h=Math.sqrt(.216**2-x*x)
      k.tube([[x,h,-.201],[x,h,.201],[x,0,.228],[x,-h,.201],[x,-h,-.201],[x,0,-.228],[x,h,-.201]],.01,copper,{across:[1,0,0],n:8})
    }
    across(k,drum(.251,.404,.091),black)
    turn(12,a=>k.at([0,0,0],[0,0,a],()=>k.box([.092,0,.324],[.014,.042,.149],copper)))
    k.at([0,0,-.594],[],()=>wheel(k,.286,iron))
  })
}

function benz(k){
  pedestal(k,2.139,1.288)
  // Drawing coordinates from the horizontal section of the 1886 Benz.
  const scale=.0036,origin=-.468,axis=origin+scale*axle,r=size.bore/2*scale
  const p=t=>joints(4*t),X=x=>origin+scale*x
  k.pad([0,.221,0],[1.816,.19,.429],enamel)
  for(const x of [-.419,-.098,axis])upright(k,drum(.29,.544,.065),iron,[x,0,0])
  k.turned(drum(-.136,.032,r+.045),iron,{centre:[origin,.591,0]})
  for(const z of sides){
    k.bar([-.51,.537,z*.118],[axis,.537,z*.118],.019,steel)
    k.bar([axis,.537,z*.118],[axis,.517,0],.019,steel)
  }
  // Sectioned water jacket and piston
  for(let i=0;i<16;i++){
    const a=pi*(i+.5)/16
    k.box([origin+.248,.591+.11*Math.cos(a),-.11*Math.sin(a)],[.478,.023,.023],enamel,[-a,0,0])
  }
  for(const x of [origin,origin+.465])k.turned([[-.021,.096],[-.021,.14],[.021,.14],[.021,.096],[-.021,.096]],iron,{centre:[x,.591,0]})
  k.moves(t=>place(X(p(t).face),.591,0),()=>{
    k.turned(drum(0,size.pistonLong*scale,r),steel)
    for(const x of [.013,.028,.043])k.turned(drum(x,x+.007,r+.002),iron)
    upright(k,drum(-.091,.091,.022),brass,[scale*size.pinBack,0,0])
  })
  k.moves(t=>{
    const {wrist,pin:[x,z]}=p(t)
    return place(X(wrist),.591,0,[0,-Math.atan2(z,x-wrist),0])
  },()=>k.turned(drum(0,size.rod*scale,.019),steel))
  k.moves(t=>place(axis,.591,0,[0,4*t,0]),()=>{
    upright(k,drum(-.291,.296,.037),iron)
    k.bar([0,.078,0],[-.135,.078,0],.032,iron)
    upright(k,drum(-.041,.091,.033),brass,[-.135,0,0])
    k.at([0,.261,0],[pi/2,0,0],()=>wheel(k,size.wheel*scale,iron,8))
  })
  upright(k,drum(.311,.649,.108),brass,[-.774,0,0])
  k.tube([[-.774,.622,0],[-.773,.761,0],[-.561,.774,0],[-.561,.657,0]],.02,copper)
  k.tube([[-.51,.585,.093],[-.575,.493,.234],[-.691,.344,.261],[-.938,.345,.258]],.032,iron)
  k.moves(t=>place(-.536,.681+.035*outlet(4*t),0),()=>upright(k,drum(0,.149,.014),steel))
}

function jet(k){
  // Double-entry centrifugal impeller, reverse-flow cans and a single turbine
  // on the same shaft. Two near-side cans omitted to expose the rotors.
  k.at([-.345,.702,0],[],()=>{
    const shell=(rows,look)=>k.turned([...rows,...rows.toReversed().map(([x,r])=>[x,r-.015]),rows[0]],look,{n:56})
    shell([[-.634,.286],[-.611,.3],[-.291,.28],[-.138,.231],[-.117,.39]],steel)
    shell([[.732,.304],[.855,.296],[1.03,.283],[1.414,.217],[1.445,.226]],grey)
    k.turned([[.723,0],[.723,.141],[.851,.132],[1.173,.005]],iron)
    for(const x of [-.097,.097])k.ring([x,0,0],.411,.024,iron,[0,pi/2,0],64)
    k.moves(t=>place(0,0,0,[t*4.5]),()=>{
      k.turned(drum(-.485,.739,.052),steel)
      k.turned([[-.55,0],[-.414,.081],[-.037,.091],[-.02,.37],[.02,.37],[.037,.091],[.221,.056]],grey)
      turn(19,a=>k.at([0,0,0],[a,0,0],()=>{
        for(const s of sides)k.bar([s*.079,.093,0],[s*.039,.363,.041],.034,steel,.016,8)
      }))
      k.turned(drum(.612,.717,.194),iron)
      turn(34,a=>k.at([0,0,0],[a,0,0],()=>k.box([.671,.232,0],[.087,.108,.018],steel,[0,.36,0])))
    })
    turn(10,(a,x,z)=>{
      if(z>.79)return
      k.at([0,0,0],[a,0,0],()=>{
        k.tube([[0,.357,0],[.035,.52,0],[.181,.588,0],[.739,.588,0],[.913,.565,0],[.924,.506,0],[.865,.465,0],[.416,.463,0],[.346,.369,0],[.411,.258,0],[.579,.244,0]],.065,grey,{steps:4})
        k.turned(drum(.388,.942,.084),steel,{centre:[0,.495,0]})
        for(const u of [.432,.853])k.turned(drum(u,u+.034,.092),iron,{centre:[0,.495,0]})
        k.tube([[.871,.335,0],[1.013,.395,0],[1.021,.486,0],[.926,.495,0]],.012,copper)
      })
    })
    k.ring([.866,0,0],.334,.019,copper,[0,pi/2,0],52)
  })
}

// Niépce brothers' boat. The original is lost. The chamber, bellows,
// wick and water jet illustrate the cycle, with an inferred deck layout.
function pyreolophore(k){
  k.loft([[.097,.814,.136],[.221,1.067,.312],[.407,1.237,.44]].map(([y,w,r])=>k.oval(0,y,0,w,r,48,3)),dark)
  for(let i=-6;i<=6;i++){
    const z=i*.062,l=1.219*(1-((Math.abs(z)+.031)/.44)**3)**(1/3)
    k.box([0,.413,z],[l*2,.021,.059],oak)
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const y=.224+j*.081
    k.tube(Array.from({length:35},(_,i)=>{
      const x=(i-17)/17*.997
      return [x*(1.063+j*.088),y,s*(.317+j*.065)*(1-Math.abs(x)**3)**(1/3)]
    }),.011,pale)
  }
  k.pad([0,.462,0],[1.754,.08,.54],dark)
  for(const z of sides)k.box([0,.52,z*.23],[1.77,.061,.041],iron)
  upright(k,[[.492,0],[.492,.259],[.541,.26],[.629,.222],[1.064,.222],[1.14,.186],[1.189,.081],[1.189,0]],copper,[-.194,0,0])
  for(const y of [.586,.711,1.029])upright(k,drum(y,y+.029,.236),iron,[-.194,0,0])
  upright(k,[[1.136,.055],[1.278,.052],[1.385,.141],[1.413,.141],[1.413,.128],[1.295,.038],[1.171,.038]],brass,[-.194,0,0])
  k.tube([[-.381,.927,0],[-.652,.932,0],[-.812,.815,0],[-.81,.171,0],[-.882,.078,0],[-1.235,.078,0]],.069,copper)
  for(const x of [-.627,-.521])k.turned(drum(-.016,.016,.083),iron,{centre:[x,.929,0]})
  k.turned(drum(-1.266,-1.226,.075),iron,{centre:[0,.078,0]})
  k.bar([.419,.721,0],[.02,.721,0],.043,brass)
  k.box([.564,.583,0],[.586,.164,.35],dark)
  k.moves(t=>place(.565,.659,0).scale({x:1,y:.198+.098*Math.cos(t*tau/5),z:1}),()=>{
    k.loft(Array.from({length:11},(_,i)=>k.rect(i%2?-.289:-.238,i%2?.289:.238,i%2?.202:.176,i/10,.023)),['#724333','leather'])
  })
  k.moves(t=>place(.565,.858+.098*Math.cos(t*tau/5),0),()=>{
    k.box([0,0,0],[.588,.043,.376],oak)
    k.bar([.202,.017,0],[.478,.094,0],.019,iron)
  })
  across(k,drum(.195,.32,.034),brass,[-.197,.84,0])
  k.moves(t=>place(-.197,.84,.285,[0,0,-tau*t/5]),()=>wheel(k,.119,iron,4))
  k.moves(t=>place(-1.267,.078,0,[],Math.max(.0001,Math.sin(t*tau/5-pi*.49)**3)),()=>{
    turn(7,(a,x,z)=>k.bar([0,.046*x,.046*z],[-.317,.054*x,.099*z],.014,['#7db8d3','glass'],.007))
  })
}

const models={
  'clock-engine':clock,'hammer-engine':hammer,'sewing-engine':sewing,'elevator-engine':elevator,
  'bessemer-engine':bessemer,'dynamo-engine':dynamo,'benz-engine':benz,
  'motor-engine':k=>motor(k,{}),'jet-engine':jet,pyreolophore
}
export function workingModel(id,k){
  if(!Object.hasOwn(models,id))throw new Error('Unknown working machine '+id)
  models[id](k)
}
