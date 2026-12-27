import {across,brass,dark,drum,ease,iron,oak,pale,place,steel,stretch} from './tools.js'
export const motion=['Weave','Weben'],look=[36,16,1]
const thread=['#e7dcc2','cloth'],cord=['#9b8a68','cloth'],card=['#d8c190','shade'],BEAT=1.6
export function draw(k){
  // One pick: a card presses the needles, half of the threads rise, the shuttle flies through, the reed beats.
  const beat=t=>t%BEAT/BEAT,lift=t=>ease(beat(t),.08,.25)-ease(beat(t),.62,.78),reed=t=>ease(beat(t),.6,.76)-ease(beat(t),.8,.98),quarter=t=>(Math.floor(t/BEAT)+ease(beat(t),.8,1))*Math.PI/2
  const W=.42,Y=.82,fell=.42,harness=-.12
  for(const s of [-1,1]){
    const z=s*.56
    for(const x of [-.95,.75])k.pad([x,.62,z],[.085,1.24,.085],oak,[],.008)
    k.pad([harness,1.12,z],[.09,2.24,.09],oak,[],.008);for(const y of [.2,1.2])k.pad([-.1,y,z],[1.8,.085,.07],oak,[],.008)
    k.bar([-.5,1.2,z],[harness,1.7,z],.03,oak,.03,4);k.bar([.3,1.2,z],[harness,1.7,z],.03,oak,.03,4)
  }
  for(const [x,y] of [[-.95,.35],[.75,.35],[harness,1.72],[harness,2.2]])k.pad([x,y,0],[.08,.09,1.12],oak,[],.008)
  // Beams for the threads and for the cloth, with the pattern that grows
  across(k,[[-.5,0],[-.5,.15],[-.47,.15],[-.47,.1],[.47,.1],[.47,.15],[.5,.15],[.5,0]],pale,[-.95,.72,0],32);across(k,drum(-.44,.44,.115),thread,[-.95,.72,0],32)
  across(k,drum(-.52,.52,.05),pale,[.75,.8,0],24);across(k,drum(-.52,.52,.06),pale,[.6,.42,0],24);across(k,drum(-.43,.43,.085),['#8c2f35','cloth'],[.6,.42,0],28)
  k.box([(fell+.76)/2,.852,0],[.76-fell,.006,W*2],['#8c2f35','cloth']);k.at([.72,.64,0],[0,0,1.22],()=>k.box([0,0,0],[.43,.006,W*2],['#8c2f35','cloth']))
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=fell+.05+j*.15,z=-.32+i*.16;for(let q=0;q<8;q++)k.at([x,.857,z],[0,q*Math.PI/4,0],()=>k.box([.028,0,0],[.038,.004,.011],['#e2bd62','cloth']));k.box([x+.075,.857,z+.08],[.018,.004,.018],['#e9dcc0','cloth'])}
  // The warp: one half stays, one half is lifted by the harness.
  const rows=(odd,n=22)=>Array.from({length:n},(_,i)=>-W+.02+(i+(odd?.5:0))*(W*2-.04)/n)
  for(const odd of [0,1]){
    const eye=t=>Y+(odd?.11*lift(t):-.035*lift(t)),lines=()=>{for(const z of rows(odd))k.bar([0,0,z],[1,0,z],.0028,thread,.0028,4)}
    k.moves(t=>stretch([-.95,.835],[harness,eye(t)]),lines);k.moves(t=>stretch([harness,eye(t)],[fell,.852]),lines)
    // Cords, eyes and lead weights
    k.moves(t=>place(harness+(odd?.035:-.035),eye(t)-Y,0),()=>rows(odd).forEach((z,i)=>{k.bar([0,Y-.3,z],[0,1.36,z],.0022,cord,.0022,4);k.bar([(odd?-1:1)*.035,Y,z],[0,Y,z],.0035,brass,.0035,5);k.bar([0,Y-.42,z],[0,Y-.3,z],.006,['#7b8084','metal'],.006,6);k.bar([0,1.36,z],[(odd?-.035:.035)+(i%4-1.5)*.03,1.84,z*.42],.0022,cord,.0022,4)}))
  }
  k.pad([harness,1.36,0],[.2,.022,.98],dark,[],.006)
  // Jacquard's machine: frame, hooks, the knife box that lifts them and the needles
  for(const s of [-1,1]){k.box([harness,2.06,s*.27],[.32,.42,.03],dark);k.box([harness-.24,2.06,s*.27],[.2,.03,.02],iron)}
  k.box([harness,1.86,0],[.32,.022,.54],dark);k.box([harness+.2,2.07,0],[.05,.18,.5],dark)
  for(let i=0;i<4;i++)for(let j=0;j<10;j++){const z=-.22+j*.049,x=harness-.09+i*.06;k.bar([x,1.87,z],[x,2.18,z],.0032,steel,.0032,5);k.bar([harness-.185,1.98+i*.045,z],[harness+.18,1.98+i*.045,z],.0026,steel,.0026,4)}
  k.moves(t=>place(harness,2.2+.09*lift(t),0),()=>{for(const x of [-.12,-.06,0,.06,.12])k.box([x,0,0],[.008,.045,.5],iron);for(const s of [-1,1])k.box([0,0,s*.255],[.3,.05,.018],iron);k.box([0,.045,0],[.05,.04,.56],pale)})
  k.moves(t=>stretch([harness,2.27+.09*lift(t)],[harness+.62,2.31-.09*lift(t)]),()=>k.box([.5,0,.34],[1,.04,.04],oak));k.box([harness+.3,2.24,.34],[.05,.18,.05],oak)
  // The square cylinder draws the chain of cards past the needles.
  const C=[harness-.29-.0,2.045],half=.062
  k.moves(t=>place(...C,0,[0,0,quarter(t)]),()=>{k.box([0,0,0],[half*2,half*2,.52],pale);across(k,drum(-.33,.33,.014),steel,[0,0,0],10);for(const s of [-1,1])k.box([0,0,s*.275],[half*2.2,half*2.2,.016],brass)})
  const leaf=(seed)=>{k.box([0,0,0],[.112,.004,.5],card);for(let i=0;i<3;i++)for(let j=0;j<9;j++)if((i*5+j*3+seed*7+(i*j*seed)%5)%3)k.box([-.032+i*.032,.0,-.2+j*.05],[.013,.0055,.013],['#3a2a1a','shade'])}
  // A loop that hangs down from the cylinder on the far side and comes back up
  const loop=[];for(let i=0;i<8;i++)loop.push([C[0]-.09-.012*i,C[1]-.02-i*.116,Math.PI/2-.1]);const low=C[1]-.02-8*.116
  loop.push([C[0]-.2,low+.03,.5],[C[0]-.3,low+.035,-.45]);for(let i=0;i<8;i++)loop.push([C[0]-.375+.018*i,low+.115+i*.116,-Math.PI/2+.16+3.14]);loop.push([C[0]-.2,C[1]+.075,.35],[C[0]-.1,C[1]+.085,-.1])
  loop.forEach(([x,y,a],i)=>k.at([x,y,0],[0,0,a],()=>leaf(i)));k.bar([C[0]-.24,C[1]+.02,-.3],[C[0]-.24,C[1]+.02,.3],.02,pale);for(const s of [-1,1])k.box([C[0]-.05,C[1]+.02,s*.3],[.5,.03,.02],iron)
  // Batten with the reed, hung from the top of the frame, and the shuttle on its race
  k.moves(t=>place(.12,1.6,0,[0,0,.33*reed(t)-.06]),()=>{for(const s of [-1,1])k.box([0,-.4,s*.5],[.035,.84,.045],oak);k.box([0,-.83,0],[.1,.06,1.28],pale);k.box([0,-.63,0],[.05,.035,1.06],pale);for(let i=0;i<56;i++)k.box([.012,-.73,-W+i*W/27.5],[.012,.17,.003],steel);for(const s of [-1,1])k.box([0,-.785,s*.6],[.1,.03,.09],oak)})
  k.moves(t=>{const n=Math.floor(t/BEAT)%2?-1:1,f=ease(beat(t),.3,.55);return place(.2,.835,n*(.58-1.16*f))},()=>{k.ball([0,0,0],[.022,.02,.085],dark,{n:16});k.ball([0,.008,0],[.012,.017,.04],['#e2bd62','cloth'],{n:12})})
  for(const z of [-.18,.18])k.bar([-.4,.1,z],[.45,.06,z],.022,pale,.022,6)
  k.pad([1.02,.5,0],[.24,.04,1],oak,[],.01);for(const z of [-.42,.42])k.box([1.02,.25,z],[.2,.5,.05],oak)
}
