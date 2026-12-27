import {num,say} from '../labs/bench.js'
import {knock,wake} from './sound.js'
import {black,brass,dark,drum,ease,place,steel,upright} from './tools.js'
import {steps,words} from './panels.js'
export const motion=['Count and carry','Zählen und übertragen'],look=[14,46,1.02]
const plate=['#c9a552','bright'],rim=['#a87f34','bright'],ivory=['#efe7d2','shade'],inkOf=['#241c14','shade'],PACE=.85
/** From left to right six wheels for livres, one for the twenty sous and one for the twelve deniers. */
const teeth=[10,10,10,10,10,10,20,12],GAP=.228,TOP=.44,X=i=>(i-3.5)*GAP
export function draw(k,o){
  const windows=-.245
  k.pad([0,.03,0],[2.02,.06,.8],dark,[],.02);k.box([0,.24,.33],[1.94,.37,.02],plate);k.box([0,.24,-.35],[1.94,.37,.02],plate)
  for(const s of [-1,1]){k.box([s*.965,.24,-.01],[.02,.37,.68],plate);k.pad([s*1.0,.2,-.01],[.03,.09,.3],rim,[],.01)}
  // The lid leaves a slit, through which one sees the drums.
  k.box([0,TOP-.01,.075],[1.94,.02,.53],plate);k.box([0,TOP-.01,-.33],[1.94,.02,.06],plate)
  k.box([0,TOP-.03,windows],[1.9,.012,.115],black)
  for(let i=0;i<=8;i++)k.box([(i-4)*GAP,TOP-.008,windows],[GAP-.115,.022,.13],plate)
  // The bar that covers the figures for adding or those for subtracting
  k.pad([0,TOP+.012,windows-.062],[1.86,.018,.045],rim,[],.006);for(const s of [-1,1])upright(k,drum(0,.03,.016),steel,[s*.85,TOP+.015,windows-.062],14)
  for(let i=0;i<8;i++){
    const n=teeth[i],x=X(i),weight=i<6?10**(5-i):0,turns=t=>o.using?o.turns[i]:i<6?steps(t,PACE,v=>Math.floor((v+1995)/weight),ease):[0,0][i-6]
    // Drum with the figures
    k.moves(t=>place(x,TOP-.118,windows,[-turns(t)/n*2*Math.PI,0,0]),()=>{
      k.turned(drum(-.052,.052,.1),ivory,{n:40})
      for(let d=0;d<n;d++)k.at([0,0,0],[d/n*2*Math.PI,0,0],()=>words(k,d,[0,.101,0],n>12?.03:.047,inkOf))
    })
    // Dial: a fixed ring with figures, inside it the wheel with spokes, and the stop
    const z=.09
    upright(k,[[0,.108],[.012,.108],[.014,.104],[.014,.082],[0,.082]],rim,[x,TOP,z],44);upright(k,drum(-.012,.002,.082),black,[x,TOP,z],36)
    for(let d=0;d<n;d++){const a=(d+.5)/n*2*Math.PI;k.at([x+Math.sin(a)*.094,TOP+.0145,z+Math.cos(a)*.094],[0,a,0],()=>words(k,d,[0,0,0],n>12?.013:.017,inkOf))}
    k.moves(t=>place(x,TOP+.004,z,[0,-turns(t)/n*2*Math.PI,0]),()=>{upright(k,[[0,0],[0,.02],[.012,.02],[.017,.012],[.018,0]],steel,[0,0,0],18);for(let d=0;d<n;d++){const a=d/n*2*Math.PI;k.box([Math.sin(a)*.048,.004,Math.cos(a)*.048],[.007,.008,.068],plate,[0,a,0])}k.ring([0,.004,0],.079,.004,plate,[Math.PI/2,0,0],36)})
    k.tube([[x+.03,TOP+.012,z+.112],[x+.026,TOP+.028,z+.095],[x+.02,TOP+.02,z+.066]],.005,steel,{n:7})
  }
  for(const y of [.09,.39])k.box([0,y,.342],[1.9,.012,.006],rim)
  // The pen that turns the wheels
  k.bar([.63,TOP+.02,.3],[.95,TOP+.02,.22],.01,steel,.004,12)
}
/** Every wheel that passes its last figure takes the next one along. Twelve deniers are a sou, twenty sous a livre. */
export function use(b,m){
  const digits=teeth.map(()=>0),turns=m.s.turns=digits.slice(),queue=[];m.s.using=true
  let job=null,carries=0,sum=[128,15,9]
  const total=b.reading(say('In the windows','In den Fenstern')),passed=b.reading(say('Carried over','Übertragen'))
  const show=()=>{total(num(digits.slice(0,6).reduce((n,d)=>n*10+d,0))+' livres '+digits[6]+' sous '+digits[7]+' deniers');passed(num(carries))}
  const words=()=>b.tell(say('Press a wheel to turn it by one tooth. When it passes its last figure, a falling weight pushes the next wheel on. Pascal built the machine for his father, who had to reckon taxes.','Drücke auf ein Rad, um es einen Zahn weiterzudrehen. Geht es über seine letzte Ziffer, schiebt ein fallendes Gewicht das nächste Rad weiter. Pascal baute die Maschine für seinen Vater, der Steuern berechnen musste.'))
  const turn=(i,times)=>{if(times)queue.push([i,times])},set=list=>{queue.length=0;job=null;list.forEach((d,i)=>{digits[i]=turns[i]=d});m.at();show()}
  teeth.forEach((_,i)=>m.spot([X(i),TOP+.02,.09],.105,()=>{wake();turn(i,1)},{ring:i===7}))
  ;[[say('Livres','Livres'),2000],['Sous',19],['Deniers',11]].forEach(([name,max],i)=>b.slider(name,{min:0,max,value:sum[i]},v=>{sum[i]=v}))
  b.button(say('Add','Dazuzählen'),()=>{wake();turn(7,sum[2]);turn(6,sum[1]);[...String(sum[0]).padStart(6,'0')].reverse().forEach((d,i)=>turn(5-i,+d))}).classList.add('main')
  b.button(say('All full, then one denier','Alles voll, dann ein Denier'),()=>{wake();set(teeth.map(n=>n-1));turn(7,1);b.tell(say('Every wheel stands at its last figure. One more denier has to move all eight, and each weight lifts the next.','Jedes Rad steht auf seiner letzten Ziffer. Ein Denier mehr muss alle acht bewegen, und jedes Gewicht stößt das nächste an.'))})
  b.button(say('Back to zero','Auf null'),()=>{carries=0;set(teeth.map(()=>0));words()})
  set([0,0,0,0,2,4,10,6]);words()
  return past=>{
    if(!job){const next=queue.shift();if(!next)return;job={i:next[0],left:next[1],done:0}}
    if(!job.wheels){let i=job.i;job.wheels=[i];while(digits[i]===teeth[i]-1&&i)job.wheels.push(--i);knock({f:1500,long:.03,loud:.5,q:3})}
    // The weights fall one after the other.
    const last=job.wheels.length-1,part=n=>Math.min(1,Math.max(0,job.done*(1+last*.45)-n*.45))
    job.done+=past/(.16+last*.11)
    job.wheels.forEach((i,n)=>{turns[i]=digits[i]+ease(part(n),0,1)})
    if(job.done>=1){job.wheels.forEach((i,n)=>{digits[i]=turns[i]=(digits[i]+1)%teeth[i];if(n)knock({f:900+n*60,long:.06,loud:.6,delay:n*.04})});carries+=last;show();job.done=0;job.wheels=null;if(!--job.left)job=null}
    m.at()
  }
}
