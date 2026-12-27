import {brass,dark,drum,ease,place,upright} from './tools.js'
import {steps} from './panels.js'
export const motion=['Count','Zählen'],look=[18,38,1.02]
const RODS=11,GAP=.15,PACE=.7,bead=['#6d2f1d','lacquer'],frame=['#4a2415','wood']
/** A Chinese suanpan lying flat: two beads above the bar worth five each, five below worth one. */
export function draw(k){
  const W=RODS*GAP+.06,top=-.42,bar=-.13,low=.5,Y=.11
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
    for(let b=0;b<2;b++)k.moves(t=>place(x,Y,mix(t,d=>d>=5&&b===1?bar-.055:top+.035+b*.066)),one)
    for(let b=0;b<5;b++)k.moves(t=>place(x,Y,mix(t,d=>b<d%5?bar+.055+b*.066:low-.035-(4-b)*.066)),one)
  }
  for(const x of [-1,1])for(const z of [top-.04,low+.04])upright(k,drum(0,.035,.03),dark,[x*(W/2),0,z],12)
}
