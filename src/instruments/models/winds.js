import * as T from 'three'
import {across,drum,upright} from '../../inventions/tools.js'
import {gold,hole,silver,spread,walnut} from './parts.js'

const brass=['#d6a63f','bright'],copper=['#9a6540','metal'],skin=['#e6dbc2','shade'],steel=['#9ba0a3','metal']
// The natural trumpet: 2.2 m of tube in one long loop, without valves. Lips and breath alone choose among the whole multiples of its lowest tone.
const course=[[-.98,.56,.05],[-.6,.56,.05],[0,.56,.05],[.62,.56,.05],[.76,.6,.045],[.82,.7,.035],[.76,.8,.02],[.62,.84,.01],[0,.84,0],[-.5,.84,0],[-.64,.8,-.01],[-.7,.7,-.02],[-.64,.6,-.035],[-.5,.56,-.045],[0,.56,-.05],[.5,.56,-.05],[.8,.56,-.05],[.98,.56,-.05]]
const curve=new T.CatmullRomCurve3(course.map(p=>new T.Vector3(...p)),false,'centripetal')
export const trumpet={felt:'#5a2630',look:[-16,14,1.1],glow:.1,
  light:(note,m)=>{const n=m.notes.indexOf(note)+3;return n<3?[]:spread(n,0,1).map((_,i)=>curve.getPointAt((i+.5)/n).toArray())},
  draw(k,m){
    k.tube(course,course.map((_,i)=>i<15?.021:[.024,.034,.05][i-15]),brass,{n:20,steps:8})
    k.turned([[.94,.044],[1.0,.06],[1.06,.095],[1.1,.15],[1.106,.152],[1.1,.145],[1.05,.085],[.98,.05]],brass,{centre:[0,.56,-.05],n:48});k.turned([[1.085,.128],[1.098,.1455],[1.1,.15]],silver,{centre:[0,.56,-.05],n:48});k.turned(drum(.97,.975,.045),hole,{centre:[0,.56,-.05],n:28})
    k.turned([[-1.12,.032],[-1.125,.046],[-1.115,.05],[-1.09,.036],[-1.06,.018],[-.98,.0235],[-.98,0],[-1.06,0],[-1.08,.01]],silver,{centre:[0,.56,.05],n:28})
    for(const [x,y,z] of [[-.42,.56,.05],[.5,.56,.05],[.5,.84,.008],[-.42,.84,0],[.5,.56,-.05]])k.turned([[-.05,.022],[-.045,.029],[.045,.029],[.05,.022]],silver,{centre:[x,y,z],n:24})
    k.ball([.72,.56,-.05],[.05,.052,.052],silver,{n:24})
    // Cord and banner
    k.tube(Array.from({length:73},(_,i)=>{const a=i/12*Math.PI*2;return [-.36+i*.0092,.56+.031*Math.sin(a),.05+.031*Math.cos(a)]}),.009,['#a8322c','cloth'],{n:7,steps:1})
    k.loft(spread(14,0,1).map(u=>{const x=-.34+.62*u,z=.03*Math.sin(u*11);return [[x,.535,z],[x,.13+.03*Math.sin(u*Math.PI),z*1.7],[x,.13+.03*Math.sin(u*Math.PI),z*1.7+.008],[x,.535,z+.008]]}),['#8d2431','cloth']);for(let i=0;i<20;i++)k.bar([-.33+i*.0316,.15,.02],[-.33+i*.0316,.09,.02],.007,brass,.01,6)
    k.ball([-.03,.34,.045],[.1,.12,.01],brass,{n:20})
    for(const x of [-.82,.9]){k.pad([x,.02,0],[.16,.04,.3],walnut,[],.015);k.bar([x,.03,0],[x,.53,0],.013,walnut,.011,10);k.box([x,.535,0],[.03,.012,.15],walnut)}
    m.notes.forEach((n,i)=>{const c=m.notes.length,p=u=>curve.getPointAt(u).toArray();for(let q=0;q<3;q++)m.spot(n,p((i+q/3)/c),p((i+(q+1)/3)/c),.06)})
  }}

// Four kettledrums in the half circle in which they are played
const kettles=[[-.9,.2,.36],[-.32,-.14,.33],[.32,-.14,.31],[.86,.2,.28]]
export const timpani={felt:'#34424f',look:[0,30,1],glow:.28,
  light:(note,m)=>{const p=kettles[m.notes.indexOf(note)];return p?[[p[0],.8,p[1]]]:[]},
  draw(k,m){
    kettles.forEach(([x,z,r],i)=>k.at([x,0,z],[0,0,0],()=>{
      const y=.78
      upright(k,Array.from({length:12},(_,j)=>{const a=j/11*Math.PI/2;return [y-.02-r*1.02*Math.cos(a),r*Math.sin(a)*.985]}).concat([[y-.01,r],[y-.01,r*.97],[y-.05,r*.95]]),copper,[0,0,0],48)
      k.ring([0,y,0],r*1.02,.013,steel,[Math.PI/2,0,0],56)
      m.key(m.notes[i],{pivot:[0,y+.008,0],shift:[0,-.006,0]},()=>{upright(k,drum(-.004,.004,r),skin,[0,0,0],56)})
      upright(k,drum(y+.0125,y+.0135,r*.28),['#d2c4a4','shade'],[0,0,0],32)
      for(let j=0;j<8;j++){const a=j*Math.PI/4+.2,c=Math.cos(a),s=Math.sin(a);k.bar([c*r*1.05,y+.03,s*r*1.05],[c*r*1.05,y-.14,s*r*1.05],.007,steel,.007,8);k.box([c*r*1.05,y+.035,s*r*1.05],[.055,.009,.012],steel,[0,-a+Math.PI/2,0])}
      for(let j=0;j<4;j++){const a=j*Math.PI/2+.6,c=Math.cos(a),s=Math.sin(a);k.tube([[c*r*1.04,y-.12,s*r*1.04],[c*r*.95,y-.34,s*r*.95],[c*r*.55,.16,s*r*.55],[c*r*.7,.03,s*r*.7]],.014,steel,{n:8});k.ball([c*r*.72,.025,s*r*.72],.025,['#1b1b1c','rubber'],{n:12})}
      k.ring([0,.16,0],r*.55,.012,steel,[Math.PI/2,0,0],32);k.pad([0,.06,r*.72],[.1,.02,.2],steel,[.25,0,0],.006)
    }))
    for(const s of [-1,1])k.at([s*.16,.835,.18],[.05,s*.35,0],()=>{k.bar([0,0,.42],[0,0,0],.0085,['#c8964f','lacquer'],.007,10);k.ball([0,0,-.02],[.034,.034,.03],['#eee8da','cloth'],{n:18})})
    k.pad([0,.02,.3],[.24,.04,.24],steel,[],.02);k.bar([0,.03,.3],[0,.78,.3],.012,steel,.012,10);k.pad([0,.79,.34],[.5,.02,.18],['#22262a','cloth'],[],.008)
  }}

// The alto saxophone of Adolphe Sax: a wide cone of brass with a reed
const axis=[[-.5,1.56,0],[-.44,1.62,0],[-.33,1.63,0],[-.22,1.57,0],[-.16,1.46,0],[-.13,1.2,0],[-.09,.9,0],[-.05,.6,0],[-.02,.36,0],[.05,.2,0],[.2,.13,0],[.35,.2,0],[.43,.38,0],[.47,.6,0],[.52,.82,0]],radii=[.014,.018,.022,.026,.03,.042,.056,.07,.08,.087,.094,.104,.118,.142,.18]
const cone=new T.CatmullRomCurve3(axis.map(p=>new T.Vector3(...p)),false,'centripetal')
const along=i=>.3+.47*(1-i/31)
export const saxophone={felt:'#2f3a55',look:[26,8,1.15],glow:.1,
  light:(note,m)=>{const i=m.notes.indexOf(note);if(i<0)return [];const p=cone.getPoint(along(i));return [[p.x,p.y,.17]]},
  draw(k,m){
    k.tube(axis,radii,brass,{n:36,steps:7})
    const end=axis.at(-1),d=cone.getTangent(1);k.frame(end,d.toArray(),[0,0,1],()=>{k.turned([[-.02,.176],[.03,.2],[.07,.25],[.085,.262],[.078,.246],[.02,.188]],brass,{n:56});k.turned(drum(-.03,-.02,.172),hole,{n:36});k.ring([.082,0,0],.256,.006,gold,[0,Math.PI/2,0],56)})
    // Mouthpiece of ebonite with reed and clamp
    k.tube([[-.5,1.56,0],[-.56,1.5,0],[-.64,1.42,0],[-.69,1.375,0]],[[.03,.03],[.033,.033],[.026,.03],[.008,.026]],['#17171a','lacquer'],{n:18});for(const u of [.3,.55])k.ring([-.5-.14*u,1.56-.14*u,0],.034,.005,silver,[Math.PI/2,-.0,0].map((v,i)=>i===0?v:i===1?.78:0),24)
    k.ring([-.155,1.43,0],.036,.008,gold,[Math.PI/2,0,0],28);k.ring([-.02,.36,0],.084,.007,gold,[Math.PI/2,0,0],36)
    // Each note of the scale has its key here. On the real instrument several fingers close the holes together.
    m.notes.forEach((n,i)=>{const u=along(i),p=cone.getPoint(u),j=Math.min(radii.length-2,Math.floor(u*14)),r=radii[j]+(radii[j+1]-radii[j])*(u*14-j),low=![1,3,6,8,10].includes(n%12),s=low?0:i%2?.62:-.62,out=[Math.sin(s),0,Math.cos(s)],q=(low?.042:.026)*(1.2-.42*i/31)
      k.frame([p.x,p.y,p.z],out,[0,1,0],()=>k.turned(drum(r*.9,r+.02,q*.86),brass,{n:20}))
      m.key(n,{pivot:[p.x+out[0]*(r+.045),p.y,out[2]*(r+.045)],rest:[0,s,0],shift:[0,0,-.02]},()=>{across(k,[[-.006,0],[-.006,q],[.006,q*.96],[.008,q*.6],[.008,0]],gold,[0,0,0],24);across(k,[[.007,0],[.007,q*.55],[.011,q*.5],[.011,0]],['#f0ead9','enamel'],[0,0,0],18)})
      m.spot(n,[p.x,p.y,r+.03],[p.x,p.y,r+.09],low?.08:.05)})
    {const A=cone.getPoint(.34),B=cone.getPoint(.53);k.bar([B.x+.08,B.y,.05],[A.x+.055,A.y,.03],.0075,silver,.0065,8)}
    k.pad([0,.025,0],[.62,.05,.44],walnut,[],.02);k.bar([.2,.03,0],[.2,.06,0],.05,walnut,.04,16);k.bar([-.16,.04,-.1],[-.16,1,-.1],.012,steel,.012,10);k.tube([[-.16,.98,-.1],[-.16,1,-.04],[-.14,1,0]],.01,steel,{n:8})
  }}
