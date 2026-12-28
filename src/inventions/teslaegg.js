import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
import {black,brass,copper,dark,drum,oak,place,post,upright} from './tools.js'
export const motion=['Turn the field','Feld drehen'],look=[26,26,1]
const Y=.72,A=.3
export function draw(k,o){
  // Table on turned legs
  upright(k,[[.44,0],[.44,.86],[.46,.89],[.49,.89],[.51,.86],[.51,0]],oak,[0,0,0],64);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;upright(k,[[0,.05],[.03,.055],[.08,.035],[.2,.055],[.3,.035],[.44,.05]],dark,[Math.cos(a)*.66,0,Math.sin(a)*.66],20)}
  // Ring of iron wire with four coils under the plate
  k.ring([0,.58,0],.55,.062,['#4a5054','iron'],[Math.PI/2,0,0],72)
  for(let q=0;q<4;q++)for(let i=0;i<13;i++){const a=q*Math.PI/2+(i-6)*.082;k.ring([Math.cos(a)*.55,.58,Math.sin(a)*.55],.072,.0145,q%2?['#3f7d56','cloth']:copper,[0,-a,0],22)}
  upright(k,[[.665,0],[.665,.4],[.69,.43],[.7,.43],[.7,.4],[.69,.36],[Y-.035,0]],['#efe6cf','enamel'],[0,0,0],64)
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;upright(k,drum(.51,.67,.018),brass,[Math.cos(a)*.4,0,Math.sin(a)*.4],12);post(k,Math.cos(a)*.78,.51,Math.sin(a)*.78,.7)}
  // Switchboard with two circuits
  k.at([.0,.44,.95],[],()=>{k.pad([0,.02,0],[.5,.05,.2],black,[],.01);for(const x of [-.14,.14]){k.box([x,.055,0],[.04,.02,.12],brass);post(k,x-.07,.045,.05,.5)}})
  // Copper egg: it lies, spins and stands up
  k.moves(t=>{
    const up=o.using?o.up:Math.min(1,Math.max(0,(t%9-1.2)/2.2)),spin=o.using?o.spin:t*11,lean=(1-up)*Math.PI/2+up*(1-up)*.25*Math.sin(spin*.5),low=A*(1-up)+(A*1.34)*up-.02
    const wander=(1-up)*.05;return place(Math.sin(spin*.13)*wander,Y-.03+low*.62,Math.cos(spin*.13)*wander,[0,spin,0],.62).multiply(place(0,0,0,[0,0,lean]))
  },()=>{
    upright(k,Array.from({length:33},(_,i)=>{const u=-1+i/16;return [u*A*1.34,Math.sqrt(Math.max(0,1-u*u))*A*(1-u*.13)]}),['#c9763e','bright'],[0,0,0],56)
    k.box([.0,.05,A*.985],[.025,.18,.012],['#f3e3c8','paint'])
  })
}
/** Two alternating currents, a quarter of a beat apart, make the field go round. */
export function use(b,m){
  const {s}=m,hum=steady({f:200,q:1,tone:50})
  Object.assign(s,{using:true,up:0,spin:0})
  let f=0,both=true,speed=0,time=0
  // The egg turns well at 35 to 40 swings a second. At a fast change the field cannot take hold of it.
  const pull=()=>both&&f?Math.min(1,f/25)*Math.min(1,60/f):0,turns=b.reading(say('Field turns','Feld dreht sich')),egg=b.reading(say('Egg','Ei'))
  const field=m.inset(say('Field in the ring','Feld im Ring'),(c,q)=>{
    c.fillStyle='#0e191d';c.fillRect(0,0,q,q);c.translate(q/2,q/2);c.strokeStyle='#59646a';c.lineWidth=26;c.beginPath();c.arc(0,0,112,0,7);c.stroke()
    const a=time*2.6,x=f?Math.cos(a):0,y=f&&both?Math.sin(a):0
    for(let i=0;i<4;i++){const w=i*Math.PI/2,v=i%2?y:x;c.save();c.rotate(w);c.globalAlpha=.25+.75*Math.abs(v);c.fillStyle=i%2?'#6fce8c':'#e39a60';c.fillRect(92,-30,40,60);c.restore()}
    c.globalAlpha=1;c.strokeStyle=c.fillStyle='#5cc8ff';c.lineWidth=9;c.lineCap='round';const l=Math.hypot(x,y);if(l>.08){c.beginPath();c.moveTo(-x*62,-y*62);c.lineTo(x*62,y*62);c.stroke();c.save();c.rotate(Math.atan2(y,x));c.beginPath();c.moveTo(80*l,0);c.lineTo(56*l,-15);c.lineTo(56*l,15);c.fill();c.restore()}
  })
  const tell=()=>b.tell(!f?say('Raise the frequency. The egg is of solid copper, and no magnet sticks to it.','Erhöhe die Frequenz. Das Ei ist aus massivem Kupfer, kein Magnet haftet daran.'):!both?say('With one current the field only swings to and fro. The egg trembles, but it does not know which way to turn.','Mit nur einem Strom schwingt das Feld bloß hin und her. Das Ei zittert, weiß aber nicht, wohin es sich drehen soll.'):pull()<.75?say('The field takes too weak a hold of the egg. Try 35 to 40 swings a second.','Das Feld fasst das Ei zu schwach. Versuch es mit 35 bis 40 Schwingungen je Sekunde.'):say('The field goes round and drives currents in the copper, and these are dragged along with it. Spinning fast, the egg rises onto its tip like a top. Tesla’s motor turns in the same way.','Das Feld läuft um und treibt Ströme durch das Kupfer, die es mit sich zieht. Schnell gedreht richtet sich das Ei wie ein Kreisel auf die Spitze auf. Genauso dreht sich Teslas Motor.'))
  const show=()=>{turns(f?both?num(f)+say(' times a second','-mal je Sekunde'):say('not at all','gar nicht'):'—');tell()}
  const slide=b.slider(say('Frequency','Frequenz'),{min:0,max:200,step:5,value:0,show:v=>num(v)+' Hz'},v=>{wake();f=v;show()})
  b.choice(say('Currents','Ströme'),[[true,say('Two currents','Zwei Ströme')],[false,say('Only one','Nur einer')]],both,v=>{both=v;show()})
  m.spot([0,Y+.2,0],.3,()=>{wake();f=slide.value=f?0:40;show()})
  b.onEnd(()=>hum.stop());show()
  return past=>{
    time+=past;const p=pull();speed+=(p*15-speed)*Math.min(1,past*(p?.7:.45));if(speed<.03&&!p)speed=0
    const before=s.up;s.up+=((speed>8.5?1:0)-s.up)*Math.min(1,past*1.6);if(s.up<.002)s.up=0
    s.spin+=past*speed;hum.set(f?.05:0,Math.max(.4,f/50));egg(s.up>.9?say('stands on its tip','steht auf der Spitze'):speed>.3?say('spins','dreht sich'):!both&&f?say('trembles','zittert'):say('lies','liegt'))
    if(!both&&f){s.spin+=Math.sin(time*50)*.006}
    if(speed||before!==s.up||f)m.at(m.clock+past)
    if(f||time<.2)field()
  }
}
