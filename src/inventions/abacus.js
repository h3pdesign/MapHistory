import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {brass,dark,drum,ease,place,upright} from './tools.js'
import {steps} from './panels.js'
export const motion=['Count','Zählen'],look=[18,38,1.02]
const top=-.42,bar=-.13,low=.5,Y=.11
const RODS=11,GAP=.15,PACE=.7,bead=['#6d2f1d','lacquer'],frame=['#4a2415','wood']
/** A Chinese suanpan lying flat: two beads above the bar worth five each, five below worth one. */
export function draw(k,o){
  const W=RODS*GAP+.06
  for(const z of [top-.04,low+.04])k.pad([0,Y,z],[W+.2,.16,.08],frame,[],.018)
  for(const s of [-1,1])k.pad([s*(W/2+.06),Y,(top+low)/2],[.08,.16,low-top+.16],frame,[],.018)
  k.pad([0,Y,bar],[W+.06,.1,.035],frame,[],.01)
  for(const x of [-1,1])for(const z of [top-.04,low+.04])k.box([x*(W/2+.03),Y+.081,z],[.18,.006,.086],brass)
  for(let i=0;i<RODS;i++){
    const x=(i-(RODS-1)/2)*GAP,power=10**(RODS-1-i),digit=t=>steps(t,PACE,n=>Math.floor((n+1592)/power)%10,ease)
    k.bar([x,Y,top],[x,Y,low],.011,['#8a5a33','wood'],.011,8)
    const one=()=>k.turned([[-.032,.02],[-.028,.048],[-.008,.068],[.008,.068],[.028,.048],[.032,.02]],bead,{turn:[0,-Math.PI/2,0],n:20})
    // Between two figures the beads pass from one place to the other.
    const mix=(t,f)=>{const d=digit(t),a=Math.floor(d+1e-6),q=d-a;return f(a%10)*(1-q)+f((a+(q>0?1:0))%10)*q}
    for(let b=0;b<2;b++)k.moves(t=>place(x,Y,o.using?o.beads[i][b]:mix(t,d=>d>=5&&b===1?bar-.055:top+.035+b*.066)),one)
    for(let b=0;b<5;b++)k.moves(t=>place(x,Y,o.using?o.beads[i][b+2]:mix(t,d=>b<d%5?bar+.055+b*.066:low-.035-(4-b)*.066)),one)
  }
  for(const x of [-1,1])for(const z of [top-.04,low+.04])upright(k,drum(0,.035,.03),dark,[x*(W/2),0,z],12)
}
/** Every bead can be pushed with a finger. For a sum the beads move rod by rod, as one does it by hand. */
export function use(b,m){
  // For each rod how many of the two upper beads are down, and how many of the five lower ones are up
  const rods=Array.from({length:RODS},()=>[0,0]),x=i=>(i-(RODS-1)/2)*GAP
  const goal=(i,b)=>b<2?(b>=2-rods[i][0]?bar-.055-(1-b)*.066:top+.035+b*.066):b-2<rods[i][1]?bar+.055+(b-2)*.066:low-.035-(6-b)*.066
  const beads=m.s.beads=rods.map((_,i)=>[0,1,2,3,4,5,6].map(b=>goal(i,b)));m.s.using=true
  let queue=[],wait=0,amount=274,sign=1
  const shown=b.reading(say('On the abacus','Auf dem Abakus')),value=()=>rods.reduce((sum,[u,d])=>sum*10+u*5+d,0),show=()=>shown(num(value()))
  const set=(i,v)=>{const next=[v>14?2:v>4?1:0,v>14?v-10:v%5];if(String(next)!==String(rods[i])){rods[i]=next;knock({f:1900+Math.random()*500,long:.03,loud:.55,q:3})}show()}
  const push=(i,b)=>{wake();queue=[];const r=rods[i];if(b<2)r[0]=2-b===r[0]?r[0]-1:2-b;else r[1]=b-1===r[1]?r[1]-1:b-1;knock({f:2000,long:.03,loud:.55,q:3});show();b0()}
  const b0=()=>b.tell(say('A bead counts when it touches the bar: the lower ones count one, the upper ones five. Each rod to the left is worth ten times more.','Eine Kugel zählt, wenn sie zum Steg geschoben ist: die unteren eins, die oberen fünf. Jeder Stab weiter links ist zehnmal so viel wert.'))
  const go=s=>{wake();sign=s;queue=[...String(amount)].map((d,n,all)=>[RODS-all.length+n,+d]).filter(([,d])=>d);wait=0}
  for(let i=0;i<RODS;i++)for(let n=0;n<7;n++)m.spot(()=>[x(i),Y+.05,beads[i][n]],.075,()=>push(i,n),{ring:i===RODS-1&&n===2})
  b.slider(say('Number','Zahl'),{min:1,max:9999,value:amount},v=>{amount=v})
  b.button(say('Add','Dazuzählen'),()=>go(1)).classList.add('main')
  b.button(say('Take away','Abziehen'),()=>go(-1))
  b.button(say('Clear','Leeren'),()=>{wake();queue=[];rods.forEach((_,i)=>set(i,0));b0()})
  rods[RODS-3]=[0,1];rods[RODS-2]=[1,2];rods[RODS-1]=[0,4];beads.forEach((row,i)=>row.forEach((_,n)=>{row[n]=goal(i,n)}));show();b0()
  return past=>{
    let moved=false
    beads.forEach((row,i)=>row.forEach((z,n)=>{const to=goal(i,n);if(z!==to){row[n]=Math.abs(to-z)<.002?to:z+(to-z)*Math.min(1,past*16);moved=true}}));if(moved)m.at()
    if(queue.length&&(wait-=past)<0){
      const [i,d]=queue.shift(),[u,e]=rods[i],v=u*5+e+sign*d,over=v>9?1:v<0?-1:0,place=10**(RODS-1-i)
      wait=.75;set(i,v-over*10)
      if(over&&i){queue.unshift([i-1,1])}
      b.tell(over&&i?sign>0?say(`${num(d*place)} added. The rod is full, so ten beads become one on the rod to the left.`,`${num(d*place)} dazu. Der Stab ist voll, also werden zehn Kugeln zu einer auf dem Stab links davon.`):say(`${num(d*place)} taken away. The rod has too few, so it borrows ten from its left neighbour.`,`${num(d*place)} weg. Der Stab hat zu wenige, also borgt er zehn vom linken Nachbarn.`):sign>0?say(`${num(d*place)} added.`,`${num(d*place)} dazu.`):say(`${num(d*place)} taken away.`,`${num(d*place)} weg.`))
      if(!queue.length&&!over)wait=0
    }
  }
}
