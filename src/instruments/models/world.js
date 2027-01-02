import {drum,place,upright} from '../../inventions/tools.js'
import {bone,bronze,ebony,gold,gutString,hole,slab,spread,walnut} from './parts.js'

const lacquer=['#3a1a12','enamel'],red=['#8c2f2a','cloth'],cane=['#c9a45c','lacquer'],iron=['#5f6265','metal']
// The qin lies on a table: seven strings along a board, and thirteen dots of shell where the string is divided by whole numbers
export const qin={felt:'#3f4a3a',look:[-10,40,1],
  draw(k,m){
    const nut=.84,bridge=-.84,top=.5
    for(const x of [-.72,.72])for(const z of [-.14,.14])k.box([x,.2,z],[.05,.4,.05],walnut);k.pad([0,.4,0],[1.86,.04,.4],walnut,[],.01);for(const x of [-.72,.72])k.box([x,.1,0],[.04,.04,.3],walnut)
    m.at([0,top,0],[.16,0,0],()=>{
      const half=[[-.98,.13],[-.9,.135],[-.7,.13],[-.45,.13],[-.4,.112],[-.3,.112],[-.25,.13],[.1,.14],[.5,.148],[.62,.13],[.7,.13],[.76,.15],[.96,.145]],edge=[...half,...half.slice().reverse().map(([x,w])=>[x,-w])]
      k.loft([[-.06,.94],[-.03,1],[0,1],[.018,.86],[.026,.5],[.028,.1]].map(([y,s])=>edge.map(([x,z])=>[x,y,z*s])),lacquer)
      k.box([nut,.032,0],[.022,.022,.22],ebony);k.box([bridge,.03,0],[.02,.018,.2],ebony)
      // The thirteen dots
      for(const u of [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8])upright(k,drum(0,.0018,.0075*(u===.5?1.4:1)),bone,[bridge+(nut-bridge)*u,.0235,.099],16)
      const z=spread(7,.075,-.075),looks=z.map(()=>gutString);m.neck(z.map(a=>[[bridge,.042,a],[nut,.046,a]]),{r:[.0036,.0033,.003,.0027,.0024,.0021,.0019],look:looks,hit:.024,wide:.016})
      z.forEach((a,i)=>{k.tube([[nut+.04,-.06,a],[nut+.05,-.12,a+.004],[nut+.045,-.2,a]],[.006,.005,.008],red,{n:6});k.bar([bridge,.04,a],[-.985,.0,a*.6],.0016,gutString,.0016,5);void i})
      for(const x of [-.62,.66])k.box([x,-.055,0],[.03,.03,.14],walnut)
    })
  }}

// A mbira of twenty-two keys in the half shell of a calabash, which makes it louder
export const mbira={felt:'#6a4a33',look:[0,34,1],
  draw(k,m){
    upright(k,[[.06,.3],[.03,.42],[.0,.3],[-.0,0]].reverse(),walnut,[0,0,0],36)
    m.at([0,.56,0],[.62,0,0],()=>{
      // The calabash: an open bowl behind the board
      k.turned([[-.44,0],[-.42,.24],[-.3,.5],[-.12,.63],[.04,.67],[.05,.64],[-.1,.6],[-.27,.47],[-.38,.22],[-.4,0]],['#c98e42','lacquer'],{turn:[0,0,Math.PI/2],n:56})
      for(let i=0;i<26;i++){const a=i/26*Math.PI*2;k.ball([Math.cos(a)*.64,.05,Math.sin(a)*.64],[.035,.014,.028],i%2?bone:['#b7714b','enamel'],{n:10,turn:[0,-a,0]})}
      k.pad([0,.1,.02],[.86,.07,.78],['#7a4a28','wood'],[],.03);k.box([0,.145,-.19],[.8,.03,.035],walnut);k.bar([-.41,.165,-.1],[.41,.165,-.1],.013,iron,.013,10);k.bar([-.41,.15,-.26],[.41,.15,-.26],.011,iron,.011,10)
      for(const x of spread(7,-.38,.38))k.ring([x,.15,-.145],.026,.004,iron,[0,Math.PI/2,0],14)
      k.turned(drum(-.03,.04,.045),hole,{centre:[.33,.12,.3],turn:[0,0,Math.PI/2],n:20});k.box([-.2,.137,.34],[.28,.006,.07],iron);for(let i=0;i<4;i++)k.ball([-.3+i*.07,.15,.34],[.03,.014,.03],bone,{n:12})
      // Bass keys on the left below, the next above them, the high ones on the right
      m.notes.forEach((n,i)=>{
        const [x,long,up]=i<7?[-.36+[3,2,1,0,4,5,6][i]*.052,.43-Math.abs([3,2,1,0,4,5,6][i]-3)*.022,0]:i<13?[-.345+(i-7)*.053,.26-.012*(i-7),.022]:[.035+(i-13)*.043,.37-.017*(i-13),0],w=i<7?.042:i<13?.034:.032
        m.key(n,{pivot:[x,.155+up,-.1],rest:[-.07,0,0],turn:[.1,0,0]},()=>{k.box([0,0,-.09],[w*.62,.011,.2],iron);k.pad([0,0,long/2],[w*.8,.011,long],iron,[],.004);k.pad([0,.002,long-.02],[w,.014,.07],['#85898b','metal'],[],.006)})
      })
    })
  }}

const carved=['#7c2f22','lacquer']
/** A gong with a boss, hanging with its face to +z. */
const gong=(k,r)=>{k.turned([[-r*.3,r*.82],[-r*.02,r],[.0,r*.96],[r*.06,r*.72],[r*.08,r*.42],[r*.1,r*.24],[r*.2,r*.17],[r*.24,r*.08],[r*.25,0]],bronze,{turn:[0,-Math.PI/2,0],n:56});for(const q of [.3,.45])k.ring([0,0,r*.085],r*q,r*.012,gold,[],48)}
// From a gamelan of Java: a saron with seven bars, the great gong and a smaller one
export const gamelan={felt:'#5b2a2a',look:[16,16,1.1],
  draw(k,m){
    const [deep,small,...bars]=m.notes
    k.at([0,0,-.3],[],()=>{
      for(const x of [-1,.3,1]){k.box([x,.72,0],[.075,1.36,.08],carved);k.pad([x,.04,0],[.13,.08,.46],carved,[],.03);for(const y of [.25,.7,1.15])k.box([x,y,.043],[.045,.15,.006],gold)}
      k.box([0,1.42,0],[2.28,.1,.09],carved);for(let i=0;i<14;i++)k.ball([-.98+i*.151,1.42,.046],[.05,.026,.01],gold,{n:10})
      for(const s of [-1,1])k.tube([[s*1.1,1.42,0],[s*1.2,1.5,0],[s*1.16,1.62,0],[s*1.07,1.6,0]],[.045,.04,.028,.012],gold,{n:12})
      for(const [n,x,y,r] of [[deep,-.35,.72,.5],[small,.65,.84,.27]]){for(const s of [-1,1])k.bar([x+s*r*.55,1.38,0],[x+s*r*.5,y+r*.8,-.03],.01,red,.01,8);m.key(n,{pivot:[x,1.38,0],turn:[-.05,0,0]},()=>k.at([0,y-1.38,0],[],()=>gong(k,r)))}
    })
    // The saron: a hollow trough, its bars held by pins
    k.at([-.08,0,.46],[],()=>{
      k.loft([[.06,.58,.13],[.16,.6,.15],[.24,.56,.11],[.3,.6,.13]].map(([y,w,d])=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]),carved);for(const s of [-1,1]){k.pad([s*.52,.04,0],[.12,.08,.34],carved,[],.02);k.tube([[s*.58,.27,0],[s*.68,.3,0],[s*.7,.38,0],[s*.63,.42,0]],[[.03,.12],[.028,.12],[.024,.11],[.012,.1]],carved,{n:12})}
      for(let i=0;i<5;i++)k.ball([-.36+i*.18,.17,.147],[.065,.035,.01],gold,{n:12})
      bars.forEach((n,i)=>{const x=-.47+i*.157,w=.136-.005*i,d=.34-.016*i;for(const z of [-.1,.1])k.bar([x+.0785,.3,z],[x+.0785,.385,z],.007,iron,.007,8);m.key(n,{pivot:[x,.335,0],shift:[0,-.009,0]},()=>k.loft([[-.012,1],[.008,1],[.03,.72],[.035,.4]].map(([y,s])=>[[-w/2,y,-d/2*s],[w/2,y,-d/2*s],[w/2,y,d/2*s],[-w/2,y,d/2*s]]),gold))})
      k.at([.5,.42,.2],[0,.5,-.16],()=>{k.turned(drum(-.055,.055,.03),walnut,{turn:[0,Math.PI/2,0],n:18});k.bar([0,0,0],[.34,.04,0],.011,walnut,.011,10)})
    })
  }}

const tubeAt=i=>({x:-.32+Math.floor(i/2)*.107+(i%2?.03:0),row:i%2})
// A siku of thirteen pipes in two rows. Two players share the scale, each with every second note.
export const siku={felt:'#7a3b2c',look:[10,8,1],glow:.1,
  light:(note,m)=>{const i=m.notes.indexOf(note),{x,row}=tubeAt(i);return i<0?[]:[[x,row?1.62:1.42,row?-.06:.17]]},
  draw(k,m){
    k.pad([0,.03,.05],[.9,.06,.44],walnut,[],.02);for(const x of [-.2,.26])k.bar([x,.05,.03],[x,1.2,.03],.014,walnut,.014,10)
    m.notes.forEach((n,i)=>{
      const {x,row}=tubeAt(i),r=.0515-.0007*i,top=row?1.56:1.36,z=row?-.08:.15,h=1.16*2**(-(n-64)/12)+.03
      // Each pipe is closed below by the knot of the cane.
      upright(k,[[top-h,0],[top-h,r*.9],[top-h+.01,r*1.06],[top-h+.03,r*1.06],[top-h+.04,r],[top,r],[top,r*.8],[top-.04,r*.8],[top-.05,0]],cane,[x,0,z],22);upright(k,drum(top-.05,top-.045,r*.8),hole,[x,0,z],20)
      m.spot(n,[x,row?1.4:top-h,z+r],[x,top,z+r],.053)
    })
    for(const [row,top,z] of [[0,1.36,.15],[1,1.56,-.08]])for(const [y,tilt] of [[.17,0],[.4,.33]])for(const s of [-1,1]){
      k.at([0,top-y,z+s*.056],[0,0,0],()=>{k.box([0,0,0],[.8-(tilt?.3:0),.045,.01],red);for(let i=0;i<(tilt?6:10);i++)k.box([-.34+(tilt?.15:0)+i*.072,0,s*.006],[.022,.022,.004],i%2?['#e3b23c','cloth']:['#2f6b5e','cloth'],[0,0,.78])});void row
    }
    for(let i=0;i<4;i++)k.tube([[.4,1.39+i*.008,-.08],[.46,1.3,-.06+i*.02],[.45+i*.012,1.1,-.05+i*.02]],.006,[red,['#e3b23c','cloth'],['#2f6b5e','cloth'],red][i],{n:6})
  }}
