import {drum,place,upright} from '../../inventions/tools.js'
import {arched,bone,ebony,gutString,hole,maple,outline,peg,slab,spread,walnut} from './parts.js'

const violinHalf=[[.0,.03],[.02,.13],[.1,.2],[.2,.208],[.28,.178],[.3,.17],[.315,.15],[.37,.132],[.44,.138],[.485,.168],[.5,.19],[.52,.2],[.62,.246],[.74,.248],[.84,.2],[.89,.1],[.9,.01]]
const fiddle=['#7d3510','lacquer'],front=['#9a4f1a','lacquer']
/** An f-hole as a curved dark line on the front. */
const fHole=(k,s,y)=>{k.tube([[.33,y-.006,s*.07],[.325,y,s*.085],[.345,y+.002,s*.092],[.4,y,s*.098],[.46,y-.002,s*.11],[.48,y-.004,s*.125],[.463,y-.006,s*.135]],[.004,.006,.006,.008,.006,.006,.004],hole,{n:8});k.ball([.333,y,s*.073],[.012,.004,.011],hole,{n:12});k.ball([.47,y-.004,s*.136],[.014,.004,.013],hole,{n:12})}
// A violin with the short neck and the strings of gut of Vivaldi's time, drawn about three times as large. Its bow strokes while it sounds.
export const violin={felt:'#4b2f3a',look:[4,18,1.15],
  draw(k,m){
    for(const x of [-.36,.62]){k.box([x,.21,-.1],[.045,.42,.04],walnut,[-.28,0,0]);k.pad([x,.02,0],[.06,.04,.46],walnut,[],.015);k.box([x,.13,.11],[.045,.24,.03],walnut,[.12,0,0])}
    const nut=-.53,bridge=.4
    m.at([0,.48,0],[1.0,0,0],()=>{
      const shape=outline(violinHalf,4)
      slab(k,shape.map(([x,z])=>[.45+(x-.45)*.975,z*.965]),-.075,.0,fiddle);arched(k,shape,0,.045,front);arched(k,shape,-.075,-.042,fiddle);slab(k,shape,-.005,.005,front);slab(k,shape,-.081,-.072,fiddle)
      // A thin dark inlay follows the edge.
      const inlay=shape.map(([x,z])=>[.45+(x-.45)*.955,.008,z*.935]);k.tube([...inlay,inlay[0]].filter((_,i)=>i%3===0),.002,ebony,{n:5,steps:3})
      for(const s of [-1,1])fHole(k,s,.046)
      k.loft([[.04,.046,.05],[-.15,.032,.042],[nut,.026,.034]].map(([x,w,d])=>[[x,.02,-w],[x,.02,w],[x,.02-d*.7,w*.8],[x,.02-d,0],[x,.02-d*.7,-w*.8]]),maple)
      k.loft([[nut-.01,.026,.022],[.26,.046,.055]].map(([x,w,y])=>[[x,y,-w],[x,y+.012,-w*.5],[x,y+.016,0],[x,y+.012,w*.5],[x,y,w],[x,y-.014,w],[x,y-.014,-w]]),ebony)
      k.box([nut-.008,.03,0],[.012,.03,.054],bone)
      // Pegbox and scroll
      k.loft([[nut,.03,.02,-.02],[nut-.12,.026,.012,-.05],[nut-.24,.02,-.015,-.075]].map(([x,w,a,b])=>[[x,a,-w],[x,a,w],[x,b,w],[x,b,-w]]),maple);k.at([nut-.28,-.04,0],[],()=>{for(const [r,w] of [[.052,.03],[.036,.042],[.02,.052]])k.turned(drum(-w,w,r),maple,{turn:[0,-Math.PI/2,0],n:24})})
      for(let i=0;i<4;i++)peg(k,[nut-.05-i*.05,-.012-i*.007,0],[nut-.05-i*.05,-.012-i*.007,(i%2?1:-1)*.1])
      k.loft([[.385,.052,.05],[.4,.05,.06],[.415,.052,.05]].map(([x,w])=>[[x,.044,-w],[x,.044,w],[x,.088,w*.94],[x,.1,w*.5],[x,.104,0],[x,.1,-w*.5],[x,.088,-w*.94]]),['#c08a48','wood'])
      slab(k,outline([[.56,.022],[.66,.03],[.78,.045],[.83,.04],[.84,.01]]),.06,.078,ebony);k.ball([.915,-.03,0],.02,ebony,{n:14});k.tube([[.83,.064,0],[.895,.03,0],[.912,-.02,0]],.006,gutString,{n:8})
      const z=spread(4,.019,-.019),Z=spread(4,.038,-.038),rise=[0,.011,.011,0]
      m.neck(z.map((a,i)=>[[nut,.049+rise[i]*.3,a],[bridge,.094+rise[i],Z[i]]]),{r:[.0036,.003,.0024,.0019],hit:.026,wide:.016});Z.forEach((q,i)=>k.bar([bridge,.094+rise[i],q],[.6,.078,q*.55],[.0036,.003,.0024,.0019][i],gutString,undefined,6))
      // The bow lies across the strings between bridge and fingerboard.
      m.runs(t=>place(.32,.108,.02+.34*Math.sin(t*2.4),[0,0,0]),()=>{k.box([0,0,0],[.014,.003,1.25],['#f2ead4','enamel']);k.tube([[0,.05,-.66],[0,.035,-.3],[0,.034,.2],[0,.045,.62],[0,.05,.72]],.0075,['#6b2c18','lacquer'],{n:10});k.box([0,.024,-.645],[.014,.055,.03],['#6b2c18','lacquer']);k.box([0,.02,.6],[.022,.045,.08],ebony);k.turned(drum(0,.03,.01),bone,{centre:[0,.05,.72],turn:[0,-Math.PI/2,0],n:12})})
    })
  }}

// A hurdy-gurdy: a crank turns a wheel with rosin that rubs all strings at once, and keys shorten the melody string
export const hurdygurdy={felt:'#4a5536',look:[6,26,1],
  draw(k,m){
    const body=['#854a1e','lacquer'],top=.0,wheel=.34
    for(const x of [-.5,.5]){k.pad([x,.03,0],[.08,.06,.5],walnut,[],.02);k.box([x,.17,0],[.05,.24,.3],walnut)}
    m.at([0,.45,0],[.5,0,0],()=>{
      const shape=outline([[-.72,.14],[-.6,.19],[-.3,.235],[-.05,.225],[.12,.235],[.35,.3],[.6,.29],[.76,.2],[.82,.06]],5)
      slab(k,shape,-.2,top,body);slab(k,shape.map(([x,z])=>[x*1.008,z*1.02]),-.012,.008,walnut);slab(k,shape.map(([x,z])=>[x*.985,z*.96]),.0,.014,['#ab7434','wood'])
      for(const s of [-1,1])for(let i=0;i<3;i++)k.ring([.57+i*.0,.016,s*.16],.05-.016*i,.004,walnut,[Math.PI/2,0,0],24)
      // The box with the keys, and the head with pegs
      for(const z of [-.085,.085])k.box([-.27,.07,z],[.92,.115,.014],walnut);k.box([-.735,.06,0],[.02,.13,.184],walnut);k.box([.185,.05,0],[.014,.07,.18],walnut)
      k.loft([[-.73,.07,.1],[-.98,.055,.07]].map(([x,w,y])=>[[x,-.1,-w],[x,-.1,w],[x,y,w],[x,y,-w]]),body);for(let i=0;i<4;i++){const x=-.79-.05*i;upright(k,[[.06,.01],[.15,.011],[.16,.024],[.19,.026],[.2,0]],ebony,[x,0,i%2?.03:-.03],14)}
      m.notes.forEach((n,i)=>{
        const low=![1,3,6,8,10].includes(n%12),x=-.69+i*.0385
        // A key slides inwards, and a small flag on it touches the string.
        m.key(n,{pivot:[x,low?.045:.085,.1],shift:[0,0,-.034]},()=>{k.box([0,0,-.07],[.014,.014,.24],walnut);k.pad([0,0,.065],[.03,.026,.05],low?bone:ebony,[],.006);k.box([0,.045,-.075],[.014,.04,.006],bone)});m.spot(n,[x,low?.045:.085,.16],[x,low?.045:.085,.2],.022)
      })
      m.runs(t=>place(wheel,.02,0,[t*5,0,0]),()=>{k.turned(drum(-.02,.02,.125),['#94602c','wood'],{n:44});k.turned(drum(-.023,.023,.02),walnut,{n:16})})
      m.runs(t=>place(.82,-.04,0,[t*5,0,0]),()=>{k.bar([-.02,0,0],[.12,0,0],.013,['#8b8d8c','metal'],.013,10);k.tube([[.12,0,0],[.13,.06,0],[.13,.13,0]],.011,['#8b8d8c','metal'],{n:8});k.turned([[0,0],[0,.016],[.03,.03],[.08,.03],[.1,.016],[.1,0]],walnut,{centre:[.13,.13,0],n:16})})
      
      k.box([.5,.05,0],[.022,.075,.1],walnut);for(const s of [-1,1])k.box([.47,.035,s*.14],[.02,.05,.05],walnut);k.box([.72,.03,0],[.04,.03,.24],ebony)
      for(const n of m.notes){const x=-.69+m.notes.indexOf(n)*.0385;m.string(n,[x,.096,.018],[.5,.1,.012],{draw:false,wide:.014})}
      for(const z of [-.012,.012])k.bar([-.78,.092,z],[.7,.098,z],.0028,gutString,.0028,6);for(const [s,n] of [[-1,0],[1,0]]){k.bar([-.72,.03,s*.1],[.47,.062,s*.142],.0036,gutString,.0036,6);k.bar([.47,.062,s*.142],[.71,.045,s*.1],.0036,gutString,.0036,6);void n}
    })
  }}
