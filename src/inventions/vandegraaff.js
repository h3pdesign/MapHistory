import {num,say} from '../labs/bench.js'
import {knock,steady,wake} from './sound.js'
import {black,bolt,brass,dark,drum,gone,halo,iron,oak,place,upright} from './tools.js'
export const motion=['Run the belt','Band laufen lassen'],look=[24,8,1]
const Y=1.5,R=.36,aluminium=['#cfd5d8','bright'],STRIPS=12
export function draw(k,o){
  const run=t=>o.using?o.belt:t*.9
  k.pad([.15,.05,0],[1.9,.1,.95],oak,[],.02)
  // Motor and lower roller in an open frame
  k.pad([-.45,.13,0],[.62,.06,.5],iron,[],.01);for(const z of [-.17,.17])k.box([-.45,.3,z],[.2,.3,.03],iron)
  k.turned([[-.12,0],[-.12,.09],[-.1,.115],[.1,.115],[.12,.09],[.12,0]],['#3e5b4c','paint'],{centre:[-.45,.31,.33],turn:[0,-Math.PI/2,0],n:30});k.moves(t=>place(-.45,.31,0,[0,0,-run(t)*9]),()=>{k.turned(drum(-.2,.46,.014),['#b4babd','metal'],{turn:[0,-Math.PI/2,0],n:12});k.turned(drum(-.12,.12,.075),black,{turn:[0,-Math.PI/2,0],n:30})})
  // Two rods of glass, the belt of silk between them, the hollow ball on top, open in front
  for(const z of [-.2,.2])upright(k,drum(.16,Y-.2,.026),['#cfe6e2','lens'],[-.45,0,z],20)
  for(const s of [-1,1])k.box([-.45+s*.072,(Y+.3)/2,0],[.005,Y-.3,.2],['#d9c39a','cloth'])
  for(let i=0;i<14;i++)k.moves(t=>{const f=((run(t)*1.15+i/7*(Y-.3))%(Y-.3)),up=i<7;return i<7?place(-.45-.078,.3+f,(i%3-1)*.05):gone()},()=>k.ball([0,0,0],.014,['#ffd166','gem'],{n:8}))
  upright(k,[[-R,.0],[-R+.012,.12],...Array.from({length:29},(_,i)=>{const a=-Math.PI/2+.36+i/28*(Math.PI-.36);return [Math.sin(a)*R,Math.cos(a)*R]}),[R,0]].map(([h,r])=>[h,Math.max(0,r)]),aluminium,[-.45,Y,0],60);k.ring([-.45,Y-R+.02,0],.13,.018,aluminium,[Math.PI/2,0,0],36)
  // Comb with a small spray of charge at the lower roller
  k.box([-.6,.33,0],[.04,.02,.2],brass);for(let i=0;i<7;i++)k.bar([-.58,.33,-.08+i*.027],[-.535,.33,-.08+i*.027],.003,brass,.001,5);k.tube([[-.62,.33,0],[-.72,.3,0],[-.74,.18,0],[-.74,.1,0]],.01,['#b4683c','bright'],{n:7,steps:5})
  // Strips of paper on the ball rise as their charge pushes them away
  for(let i=0;i<STRIPS;i++){const a=i/STRIPS*Math.PI*2;for(let j=0;j<4;j++)k.moves(()=>{
    const up=o.using?o.charge:.8,b=q=>-1.25+up*(2.6-q*.22),r=R*.5;let x=r,y=R*.87;for(let q=0;q<j;q++){x+=Math.cos(b(q))*.07;y+=Math.sin(b(q))*.07}
    // Hanging strips lie on the ball
    const lie=1-Math.min(1,up*2.2),round=.55+j*.2;x=x*(1-lie)+Math.sin(round)*(R+.006)*lie;y=y*(1-lie)+Math.cos(round)*(R+.006)*lie;const slope=b(j)*(1-lie)-(round+.1)*lie
    return place(-.45,Y,0,[0,a,0]).multiply(place(x,y,0,[0,0,slope]))
  },()=>k.box([.035,0,0],[.074,.004,.034],i%2?['#d8564a','shade']:['#f2ecdc','shade']))}
  // Second ball, joined to the ground, on a foot that slides along a rail
  k.box([.55,.115,0],[1,.03,.07],iron)
  k.moves(()=>place(o.using?o.far:.42,0,0),()=>{k.pad([0,.16,0],[.24,.07,.24],dark,[],.012);upright(k,drum(.19,Y-.12,.022),brass,[0,0,0],18);k.ball([0,Y,0],.14,aluminium,{n:44});k.tube([[.0,.24,.02],[.12,.26,.12],[.16,.14,.24],[.18,.1,.36]],.008,['#b4683c','bright'],{n:6,steps:6})})
  for(let i=0;i<5;i++)k.moves(t=>{const far=(o.using?o.far:.42)-.14+.45-R,lit=o.using?o.flash>.03&&o.turn%5===i:t%1.1<.13&&Math.floor(t/1.1)%5===i;return lit&&far>0?place(-.45+R,Y,0,[i*1.3,0,0],far/.4):gone()},()=>bolt(k,.4,i+20,['#eef3ff','shade'],.008))
}
/** The belt brings charge up, the second ball takes it away with a bang. */
export function use(b,m){
  const {s}=m,whirr=steady({f:600,q:.8,tone:85}),glow=halo('#eef2ff','#a9b8ff','#7f8cff44','#0000')
  Object.assign(s,{using:true,belt:0,charge:0,far:.5,flash:0,turn:0});glow.userData.key='';m.own(glow.material.map);m.own(glow.material);m.group.add(glow)
  // The first model of 1929 reached 80 kilovolts. Dry air holds about three for each millimetre.
  const TOP=80;let on=false,speed=0,volts=0,mm=22,sparks=0
  const high=b.reading(say('Voltage of the ball','Spannung der Kugel')),count=b.reading(say('Sparks','Funken'))
  const tell=()=>b.tell(!on?say('Start the motor.','Starte den Motor.'):mm*3>=TOP-2?say('The other ball is too far away. The charge grows until as much leaks into the air as the belt brings. All of it sits on the outside of the ball, and the strips of paper push each other apart.','Die andere Kugel ist zu weit weg. Die Ladung wächst, bis so viel in die Luft entweicht, wie das Band bringt. Sie sitzt ganz auf der Außenseite der Kugel, und die Papierstreifen stoßen einander ab.'):say('A comb sprays charge onto the silk, the belt carries it up into the hollow ball, and there it moves to the outside. So there is always room for more inside. When the air gives way, everything leaps over.','Ein Kamm sprüht Ladung auf die Seide, das Band trägt sie in die hohle Kugel, und dort wandert sie nach außen. So ist innen immer Platz für mehr. Gibt die Luft nach, springt alles auf einmal über.'))
  const flip=()=>{wake();on=!on;key.textContent=on?say('Stop the motor','Motor anhalten'):say('Start the motor','Motor starten');tell()},key=b.button(say('Start the motor','Motor starten'),flip);key.classList.add('main')
  const set=v=>{mm=v;s.far=-.45+R+.14+v*.009;tell();m.at()}
  b.slider(say('Distance of the second ball','Abstand der zweiten Kugel'),{min:5,max:45,value:mm,show:v=>num(v)+' mm'},set)
  m.spot([-.45,.31,.46],.17,flip);count('0');set(mm);b.onEnd(()=>whirr.stop())
  return past=>{
    speed+=((on?1:0)-speed)*Math.min(1,past*1.5);if(speed<.004&&!on)speed=0
    s.belt+=past*speed*.9;volts+=past*(speed*42*(1-volts/(TOP+2))-(speed<.1?volts*.05:0));volts=Math.max(0,volts);whirr.set(speed*.05,.4+speed*.6)
    if(volts>=mm*3){s.flash=1;s.turn++;sparks++;count(num(sparks));knock({f:3000,long:.1,loud:.5+mm/50,q:.6});knock({f:600,long:.14,loud:mm/40});volts=0}
    high(num(volts)+' kV');const goal=Math.min(1,volts/TOP);s.charge+=(goal-s.charge)*Math.min(1,past*6)
    if(s.flash>.001)s.flash*=Math.exp(-past*9);glow.position.set((-.45+R+s.far-.14)/2,Y,0);glow.scale.setScalar(.3+mm*.018);glow.material.opacity=Math.min(1,s.flash)*.8
    if(speed||s.flash>.01||Math.abs(goal-s.charge)>.002)m.at(m.clock+past)
  }
}
