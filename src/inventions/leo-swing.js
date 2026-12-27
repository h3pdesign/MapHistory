import {num,say} from '../labs/bench.js'
import {chain,cord,grass,stone} from './leonardo.js'
import {knock,wake} from './sound.js'
import {dark,iron,oak,pale,place,upright} from './tools.js'
export const look=[-30,30,1.2]
const BANK=.42,PIVOT=-.62,LONG=1.3,TAIL=.44
export function draw(k,o){
  Object.assign(o,{turn:0,load:1,dip:0,boat:-1})
  k.pad([0,.05,0],[2.6,.1,2.1],dark,[],.015)
  // River between two banks with walls
  k.box([.06,.17,0],[1.42,.14,2.04],['#3c7886','shade']);k.box([.06,.245,0],[1.42,.012,2.04],['#7db8c0','lens'])
  for(const [x0,x1] of [[-1.27,-.44],[.56,1.27]]){k.box([(x0+x1)/2,.25,0],[x1-x0,.3,2.04],['#a0674d','shade']);k.box([(x0+x1)/2,BANK-.012,0],[x1-x0+.02,.026,2.06],grass)}
  k.box([.92,BANK+.004,0],[.7,.014,.4],['#b39b6c','shade']);k.box([-1.12,BANK+.004,.0],[.3,.014,.4],['#b39b6c','shade']);k.box([.6,BANK+.01,0],[.09,.03,.42],stone)
  // Round track of stone on which rollers run, and the pivot
  k.ring([PIVOT,BANK+.008,0],.34,.022,stone,[Math.PI/2,0,0],60);upright(k,[[BANK,.1],[BANK+.05,.1],[BANK+.06,.045],[BANK+.2,.035],[BANK+.21,0]],iron,[PIVOT,0,0],24)
  const deck=()=>place(PIVOT,BANK+.09,0,[0,o.turn*Math.PI/2,-o.dip*.12])
  k.moves(deck,()=>{
    // A deck in a flat curve; two great beams that rise towards the pivot carry it from both sides
    const h=x=>.085*Math.sin(Math.PI*Math.max(0,Math.min(1,(x+.1)/(LONG+.1)))),n=26
    for(let i=0;i<n;i++){const x=-TAIL+.02+(LONG+TAIL-.02)*(i+.5)/n;k.at([x,h(x),0],[0,0,Math.atan2(h(x+.02)-h(x-.02),.04)],()=>k.box([0,0,0],[(LONG+TAIL)/n-.004,.024,.4],i%2?pale:['#ad8857','wood']))}
    for(const s of [-1,1]){
      const row=[-TAIL,-.2,0,.2,.45,.7,.95,1.2,LONG];k.tube(row.map(x=>[x,h(x)-.02,s*.17]),[.032,.036,.04,.038,.034,.03,.026,.022,.02],oak,{n:10})
      k.tube(row.map((x,i)=>[x,h(x)+.05+.2*Math.max(0,1-Math.abs(x)/.95)**1.2+(i===8?-.02:0),s*.205]),[.02,.024,.028,.026,.022,.018,.016,.014,.012],dark,{n:10});for(const x of row.slice(1,-1))k.bar([x,h(x)-.02,s*.2],[x,h(x)+.05+.2*Math.max(0,1-Math.abs(x)/.95)**1.2,s*.205],.011,oak)
    }
    for(const x of [-.3,0,.3,.7,1.1])k.bar([x,h(x)-.045,-.2],[x,h(x)-.045,.2],.016,oak)
    for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;if(Math.abs(Math.cos(a)*.34)<.3)k.turned([[-.04,0],[-.04,.032],[.04,.032],[.04,0]],iron,{centre:[Math.cos(a)*.34,-.045,Math.sin(a)*.34],turn:[0,-a,0],n:16})}
    // Box for the counterweight
    for(const s of [-1,1]){k.box([-TAIL-.13,-.0,s*.21],[.27,.17,.018],oak);k.box([-TAIL-.13+s*.13,0,0],[.018,.17,.42],oak)}k.box([-TAIL-.13,-.08,0],[.27,.016,.42],oak);for(const s of [-1,1])k.ring([-TAIL-.13+s*.09,.05,.225],.022,.005,iron,[],14)
  })
  for(let i=0;i<14;i++)k.moves(()=>o.load*14>i+.01?chain(deck(),place(-TAIL-.21+(i%3)*.08,-.045+Math.floor(i/6)*.05,-.14+(Math.floor(i/3)%3+(i%2)*.3)*.115,[],Math.min(1,o.load*14-i))):place(0,0,0,[],1e-5),()=>k.ball([0,0,0],[.047,.038,.052],stone,{n:10}))
  // Two winches on the bank turn it by ropes, one each way
  for(const s of [-1,1]){
    const spool=[PIVOT-.38,BANK,s*.82];k.moves(()=>place(...spool,[0,s*o.turn*9,0]),()=>{upright(k,[[.02,.05],[.03,.05],[.05,.035],[.14,.035],[.16,.05],[.2,.05],[.21,0]],oak,[0,0,0],20);for(let i=0;i<2;i++)k.at([0,.18,0],[0,i*Math.PI/2,0],()=>k.bar([-.15,0,0],[.15,0,0],.01,pale));for(let i=0;i<5;i++)k.ring([0,.06+i*.018,0],.038,.007,['#b79d6c','shade'],[Math.PI/2,0,0],18)})
    k.pad([spool[0],BANK+.012,spool[2]],[.2,.03,.2],dark,[],.008)
    cord(k,()=>[spool[0],BANK+.1,spool[2]],()=>{const e=chain(deck(),place(s>0?-TAIL:.34,.0,s>0?.2:-.2)).elements;return [e[12],e[13],e[14]]},.006)
  }
  // A ship with a mast waits for the passage
  k.moves(t=>place(.12,.215+.006*Math.sin(t*1.8),-o.boat*.0+o.boat*.78,[0,-Math.PI/2,.01*Math.sin(t*1.3)]),()=>{
    const r=(x,w,l,h)=>[[x,l,-w*.35],[x,l,w*.35],[x,h*.6,w*.9],[x,h,w],[x,h,-w],[x,h*.6,-w*.9]];k.loft([r(-.27,.05,.03,.19),r(-.2,.1,0,.15),r(0,.12,-.01,.12),r(.17,.09,0,.13),r(.29,.012,.06,.18)],oak);k.bar([.02,.1,0],[.02,.72,0],.012,pale,.008);k.bar([.02,.5,-.17],[.02,.5,.17],.008,pale);k.tube([[.025,.49,-.15],[.026,.475,0],[.025,.49,.15]],.017,['#e4d8ba','shade'],{n:8});for(const s of [-1,1]){k.bar([-.17,.14,s*.08],[.02,.68,0],.003,dark);k.bar([.17,.13,s*.07],[.02,.68,0],.003,dark)}k.box([.02,.735,.025],[.004,.03,.06],['#b43c2c','shade'])
  })
}
export function use(b,m){
  const {s}=m;let goal=0,load=1,fall=0,side=1
  s.boat=-1
  const angle=b.reading(say('Turned','Gedreht')),weigh=b.reading(say('Counterweight','Gegengewicht'))
  const slider=b.slider(say('Turn the winches','Winden drehen'),{min:0,max:1,step:.02,value:0,show:v=>num(v*90)+'°'},v=>{goal=v;wake()})
  b.slider(say('Stones in the box','Steine im Kasten'),{min:0,max:1,step:.05,value:1,show:v=>num(v*100)+' %'},v=>{load=v;wake()})
  m.spot(()=>[PIVOT-.38,BANK+.2,.82],.22,()=>{wake();goal=slider.value=goal>.5?0:1})
  let tick=0
  return past=>{
    s.load+=(load-s.load)*Math.min(1,past*5)
    const passing=Math.abs(s.boat)<.98&&Math.abs(s.boat)>.0,open=s.turn>.8
    // Without enough stones the free end hangs down once it leaves its rest on the far bank
    const hang=s.turn>.03?Math.max(0,.82-s.load):0;fall+=(hang-fall)*Math.min(1,past*3);if(s.dip<.05&&fall>=.05)knock({f:150,long:.5,loud:.9,q:.6});s.dip=fall
    const held=passing&&goal<s.turn||fall>.06&&goal>s.turn
    if(!held){const d=Math.max(-past*.24,Math.min(past*.24,goal-s.turn));s.turn+=d;if((tick+=Math.abs(d))>.03){tick=0;knock({f:1400,long:.03,loud:.2})}}
    if(open||passing){s.boat+=side*past*.22;if(Math.abs(s.boat)>=1){s.boat=side;if(open){side=-side;if(!open)s.boat=side}}}
    angle(num(s.turn*90)+'°');weigh(num(s.load*100)+' %')
    b.tell(fall>.06?say('Too light at the back: the free end hangs down and the bridge jams. Put the stones back.','Hinten zu leicht: Das freie Ende hängt herab, und die Brücke klemmt. Leg die Steine zurück.')
      :open?say('The river is free for ships. An enemy on the far bank finds no bridge.','Der Fluss ist frei für Schiffe. Ein Feind am anderen Ufer findet keine Brücke.')
      :say('One end rests on a pivot, the box of stones holds the other in balance. Two winches turn the whole bridge.','Ein Ende liegt auf einem Zapfen, der Kasten mit Steinen hält das andere im Gleichgewicht. Zwei Winden drehen die ganze Brücke.'))
    m.at(m.clock+past)
  }
}
