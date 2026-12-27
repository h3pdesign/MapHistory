import {num,say} from '../labs/bench.js'
import {steady,wake} from './sound.js'
import {brass,copper,drum,iron,steel,upright} from './tools.js'
export const look=[26,14,1.02]
const plastic=['#e8e2cf','lens'],gold=['#e2b44a','bright'],germanium=['#7c8287','metal'],base=['#8f8a80','metal']
/** The first transistor, with its wedge of plastic drawn about thirty times as large as it was. The stand around it is simplified. */
export function draw(k){
  k.pad([0,.05,0],[1.5,.1,.9],['#c9c2b0','enamel'],[],.03);k.pad([0,.13,0],[.8,.07,.5],base,[],.015)
  // The crystal of germanium on its metal plate
  k.loft([[[-.27,.165,-.13],[.25,.165,-.15],[.29,.165,.12],[-.23,.165,.16]],[[-.25,.265,-.11],[.23,.265,-.13],[.26,.265,.1],[-.21,.265,.14]]],germanium);k.box([0,.168,0],[.7,.012,.4],copper)
  // A wedge of plastic stands on its point. Gold foil runs down both sides and is slit at the point.
  const T=1.2,B=.27,H=.5,z=.05
  k.loft([-z,z].map(d=>[[-H,T,d],[H,T,d],[.012,B,d],[-.012,B,d]]),plastic)
  for(const s of [-1,1]){
    k.loft([-z*.8,z*.8].map(d=>[[s*(H+.004),T+.004,d],[s*(H+.016),T+.004,d],[s*.022,B-.004,d],[s*.012,B-.004,d]]),gold)
    k.pad([s*(H-.1),T+.012,0],[.22,.016,.082],gold,[],.004);upright(k,[[0,.026],[.03,.026],[.05,.014],[.06,0]],['#c8ccd0','metal'],[s*(H-.1),T+.018,0],16)
    k.tube([[s*(H-.1),T+.05,0],[s*(H+.02),T+.2,.02],[s*(H+.16),T+.02,.05],[s*.68,.6,.12],[s*.66,.22,.2]],.011,copper,{n:8,steps:8})
    upright(k,[[0,.045],[.07,.045],[.08,.025],[.13,.025],[.14,.036],[.17,.036],[.18,0]],brass,[s*.66,.1,.2],18)
  }
  // The spring presses the wedge onto the crystal.
  const coil=[];for(let i=0;i<=120;i++){const a=i/120*2*Math.PI*6;coil.push([Math.cos(a)*.075,T+.03+i/120*.34,Math.sin(a)*.075])}
  k.tube(coil,.011,steel,{n:7,steps:1})
  k.box([0,T+.4,-.16],[.16,.05,.52],base);k.box([0,.72,-.4],[.16,1.24,.05],base);upright(k,[[0,.03],[.12,.03],[.13,.07],[.2,.07],[.21,0]],brass,[0,T+.4,0],22);k.pad([0,.12,-.4],[.36,.05,.16],iron,[],.01)
  k.tube([[-.3,.172,.14],[-.42,.24,.26],[-.3,.14,.36],[0,.12,.4]],.011,copper,{n:8,steps:7});upright(k,[[0,.045],[.05,.045],[.06,.025],[.1,.025],[.11,0]],brass,[0,.1,.4],16)
}
/** A weak current at one gold contact steers a strong one at the other, if both are close enough. */
export function use(b,m){
  const tones=[1,2].map(n=>steady({tone:330*n,f:1100,q:.8}));let loud=.4,gap=50,power=true,listen='out',on=false,now=0,time=0
  const gain=()=>power?18*Math.exp(-(((gap-50)/110)**2)):0,strength=b.reading(say('Stronger','Verstärkt')),reach=b.reading(say('Charges that arrive','Ladungen, die ankommen'))
  const view=m.inset(say('In and out','Hinein und heraus'),(c,z)=>{
    c.fillStyle='#0a1512';c.fillRect(0,0,z,z);c.strokeStyle='#28473c';c.lineWidth=1.5;for(let i=1;i<6;i++){c.beginPath();c.moveTo(0,i*z/6);c.lineTo(z,i*z/6);c.moveTo(i*z/6,0);c.lineTo(i*z/6,z);c.stroke()}
    for(const [y0,a,colour] of [[.17,.022,'#5cc8ff'],[.62,.022*Math.sqrt(gain()),'#ffb35c']]){c.strokeStyle=colour;c.lineWidth=4;c.beginPath();for(let x=0;x<=z;x+=3){const y=z*(y0-Math.max(-.33,Math.min(.33,a*now*2.4*Math.sin(x/z*18+time*4))));x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
  },{round:false})
  // Charges wander through the crystal from the left contact to the right one, on a sheet that stands across it.
  const flow=m.lights([0,.255,.108],[.62,.16],900),show=()=>{strength(gain()<1?say('weaker than before','schwächer als zuvor'):num(gain())+'×');reach(num(gain()/18*100)+' %')}
  const tell=()=>b.tell(!power?say('Without the battery at the right contact nothing is made stronger. The power comes from there, the weak current only steers it.','Ohne die Batterie am rechten Kontakt wird nichts verstärkt. Von dort kommt die Kraft, der schwache Strom steuert sie nur.'):gap>140?say('Too far apart: the charges are lost in the crystal before they reach the other contact.','Zu weit auseinander: Die Ladungen gehen im Kristall verloren, bevor sie den anderen Kontakt erreichen.'):gap<25?say('Too close: the foil touches, and both currents run together.','Zu nah: Die Folien berühren sich, und beide Ströme laufen ineinander.'):say('On 23 December 1947 Brattain and Bardeen spoke into this crystal, and the voice came out about 18 times as strong. The trick was the narrow gap: Brattain slit the gold foil with a razor blade.','Am 23. Dezember 1947 sprachen Brattain und Bardeen in diesen Kristall, und die Stimme kam rund 18-mal so stark heraus. Der Kniff war der schmale Spalt: Brattain schlitzte die Goldfolie mit einer Rasierklinge.'))
  const press=()=>{wake();on=true},release=()=>{on=false}
  b.slider(say('Tone at the left contact','Ton am linken Kontakt'),{min:.1,max:1,step:.1,value:loud,show:v=>num(v*100)+' %'},v=>{loud=v})
  b.slider(say('Gap between the contacts','Abstand der Kontakte'),{min:10,max:300,step:10,value:gap,show:v=>num(v/1000,2)+' mm'},v=>{gap=v;show();tell()})
  b.choice(say('Listen','Hören'),[['in',say('Listen before','Davor hören')],['out',say('Listen behind','Dahinter hören')]],listen,id=>{listen=id})
  m.hold(say('Send a tone','Ton senden'),press,release).classList.add('main')
  const cell=b.button(say('Battery off','Batterie aus'),()=>{power=!power;cell.textContent=power?say('Battery off','Batterie aus'):say('Battery on','Batterie an');show();tell()})
  m.spot([-.66,.25,.2],.14,press,{release});b.onEnd(()=>tones.forEach(t=>t.stop()));show();tell()
  return past=>{
    time+=past;now+=((on?loud:0)-now)*Math.min(1,past*12);if(!on&&now<.004)now=0
    const out=listen==='in'?now*.006:now*.006*gain();tones.forEach((tone,i)=>tone.set(Math.min(.11,out)*(i?.4:1),1));view()
    flow.clear();const spread=.03+gap/300*.2,arrive=gain()/18
    if(now)for(let i=0;i<26;i++){const f=(time*.55+i*.618)%1,lost=(i*.37)%1>arrive,x=-spread+f*2*spread,y=-.045+.075*Math.sin(f*Math.PI)*(.4+(i%5)*.15);flow.dot(x,lost?y+f*.05:y,.0055,'#ffe08a',lost?1-f*1.7:1)}
    flow.changed()
  }
}
